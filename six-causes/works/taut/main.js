// 《张弦》：张拉整体乐器。索的长度与张力就是音高——形状即和声。
import { createGL } from '../../shared/gl.js';
import { createLoop, fitCanvas, prefersReducedMotion, isTouchPrimary, explainUnsupported, bindAudioLifecycle } from '../../shared/stage.js';
import { trackPointers } from '../../shared/pointer.js';
import { m4, v3, clamp, damp, lerp } from '../../shared/math.js';
import { createStructure, STRUCTURES } from './physics.js';
import { createScene } from './render.js';
import { createInstrument } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const gl = createGL(canvas, { antialias: true });
if (!gl) {
  explainUnsupported('这件作品需要 WebGL 2。请换用较新版本的浏览器。');
  throw new Error('no webgl2');
}
const reduced = prefersReducedMotion();
const touch = isTouchPrimary();
const scene = createScene(gl);
const instrument = createInstrument();

let kind = 'icosa';
let sim = null;
let eqPos = null;
let vib = [];
let order = [];           // 弦按平衡音高排序
let cutMode = false;
let soundOn = true;
let restoring = null;
// 换结构后，之前排队的延时拨弦一律作废
let generation = 0;
const later = (fn, ms) => {
  const born = generation;
  setTimeout(() => { if (born === generation) fn(); }, ms);
};
let view = { yaw: 0.62, pitch: 0.3, yawT: 0.62, pitchT: 0.3, idle: 0, height: 1.2 };
let cam = null;
let time = 0;
const seen = { strum: false, grab: false, cut: false };

// ── 结构 ─────────────────────────────────────────────
function load(k, drop = true) {
  generation++;
  kind = k;
  sim = createStructure(k);
  sim.settle(4);
  eqPos = sim.pos.slice();
  let top = 0;
  for (let i = 0; i < sim.n; i++) top = Math.max(top, sim.pos[i * 3 + 1]);
  view.height = top;
  vib = sim.cables.map(() => ({ amp: 0, glow: 0, last: -1e9, phase: Math.random() * 6 }));
  order = sim.cables.map((c, i) => i).sort((a, b) => sim.frequency(sim.cables[a]) - sim.frequency(sim.cables[b]));
  restoring = null;
  if (drop && !reduced) {
    for (let i = 0; i < sim.n; i++) sim.pos[i * 3 + 1] += 0.32;
  }
  document.querySelectorAll('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === k)));
  instrument.setup(sim.cables.map((c) => {
    const near = sim.cables.filter((d) => d.id !== c.id && (d.a === c.a || d.b === c.a || d.a === c.b || d.b === c.b)).map((d) => d.id);
    return { freq: sim.frequency(c), t60: clamp(5.4 - (c.note - 43) * 0.08, 1.6, 5.4), pan: 0, near };
  }));
  $('score-info').textContent = `${sim.cables.length} 弦 · ${sim.struts.length} 杆`;
}

// ── 声音 ─────────────────────────────────────────────
async function ensureSound() {
  if (!soundOn || instrument.running) return;
  try {
    await instrument.enable();
    instrument.setup(sim.cables.map((c) => ({
      freq: sim.frequency(c),
      t60: clamp(5.4 - (c.note - 43) * 0.08, 1.6, 5.4),
      pan: 0,
      near: sim.cables.filter((d) => d.id !== c.id && (d.a === c.a || d.b === c.a || d.a === c.b || d.b === c.b)).map((d) => d.id),
    })));
  } catch (e) {
    console.warn('audio unavailable', e.message);
  }
}

function pluck(i, strength = 0.6, pos = 0.22) {
  const c = sim.cables[i];
  if (!c || c.cut) return;
  const f = sim.frequency(c);
  vib[i].amp = Math.min(1, vib[i].amp + strength);
  vib[i].glow = Math.min(1, 0.4 + strength * 0.8);
  vib[i].last = performance.now();
  if (f > 0 && soundOn) instrument.pluck(i, 0.25 + strength * 0.55, clamp(pos, 0.08, 0.5), clamp(0.25 + strength * 0.5, 0, 1));
}

// ── 剪与接 ───────────────────────────────────────────
function cut(i) {
  const c = sim.cables[i];
  if (c.cut) return;
  c.cut = true;
  instrument.mute(i);
  if (soundOn) instrument.snap();
  // 剪断时，与之相连的弦被猛地一扯
  sim.cables.forEach((d, j) => {
    if (j !== i && (d.a === c.a || d.b === c.a || d.a === c.b || d.b === c.b)) later(() => pluck(j, 0.35, 0.3), 30 + j * 4);
  });
  if (!seen.cut) { seen.cut = true; say('结构在寻找新的平衡。按"接回"复原。', 5); }
}

function mend() {
  if (!sim.cables.some((c) => c.cut) && sim.energy() < 1e-3) {
    say('没有剪断的弦。', 2);
  }
  restoring = { from: sim.pos.slice(), t: 0 };
}

// ── 相机与投影 ───────────────────────────────────────
function camera() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const aspect = w / h;
  const portrait = h > w * 1.05;
  const fov = (32 * Math.PI) / 180;
  const halfH = view.height * 0.5;
  // 让结构与石台占据画面主体
  const short = !portrait && h < 520;
  const need = portrait ? Math.max(1.3 / aspect, 2.05) : short ? 1.55 : 1.36;
  const dist = clamp(need / Math.tan(fov / 2), 3.4, 12);
  const target = [0, halfH * 0.56 - 0.08, 0];
  const cp = Math.cos(view.pitch);
  const eye = [target[0] + dist * cp * Math.sin(view.yaw), target[1] + dist * Math.sin(view.pitch), target[2] + dist * cp * Math.cos(view.yaw)];
  const viewM = m4.lookAt(eye, target, [0, 1, 0]);
  const proj = m4.perspective(fov, aspect, 0.1, 50);
  // 竖屏上移，给弦表让位；横屏略左移
  proj[9] = portrait ? -0.03 : short ? -0.08 : 0;
  proj[8] = portrait ? 0 : 0.1;
  return { eye, target, viewProj: m4.multiply(proj, viewM), w, h, dist };
}

function project(p) {
  const q = m4.transformPoint(cam.viewProj, p);
  return { x: ((q[0] + 1) / 2) * cam.w, y: ((1 - q[1]) / 2) * cam.h, z: q[2] };
}
const node = (i) => [sim.pos[i * 3], sim.pos[i * 3 + 1], sim.pos[i * 3 + 2]];

function rayFrom(x, y) {
  const inv = m4.invert(cam.viewProj);
  const nx = (x / cam.w) * 2 - 1, ny = 1 - (y / cam.h) * 2;
  const a = m4.transformPoint(inv, [nx, ny, -1]);
  const b = m4.transformPoint(inv, [nx, ny, 1]);
  return { o: a, d: v3.norm(v3.sub(b, a)) };
}

function nearestNode(x, y, radius) {
  let best = -1, bd = radius;
  for (let i = 0; i < sim.n; i++) {
    const s = project(node(i));
    const d = Math.hypot(s.x - x, s.y - y) - (1 - s.z) * 6;
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}

function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return { d: Math.hypot(px - ax - dx * t, py - ay - dy * t), t };
}

function nearestCable(x, y, radius) {
  let best = null, bd = radius;
  sim.cables.forEach((c, i) => {
    if (c.cut) return;
    const a = project(node(c.a)), b = project(node(c.b));
    const r = segDist(x, y, a.x, a.y, b.x, b.y);
    const score = r.d + (a.z + b.z) * 2;
    if (r.d < radius && score < bd + (best ? (best.z) : 1e9)) {
      if (!best || r.d < bd) { bd = r.d; best = { i, t: r.t, z: (a.z + b.z) * 0.5 }; }
    }
  });
  return best;
}

// 两条屏幕线段是否相交，返回在弦上的参数
function cross(p1, p2, a, b) {
  const d = (p2.x - p1.x) * (b.y - a.y) - (p2.y - p1.y) * (b.x - a.x);
  if (Math.abs(d) < 1e-6) return null;
  const s = ((a.x - p1.x) * (b.y - a.y) - (a.y - p1.y) * (b.x - a.x)) / d;
  const t = ((a.x - p1.x) * (p2.y - p1.y) - (a.y - p1.y) * (p2.x - p1.x)) / d;
  return s >= 0 && s <= 1 && t >= 0 && t <= 1 ? t : null;
}

function structureRadius() {
  const c = project(cam.target);
  let r = 0;
  for (let i = 0; i < sim.n; i++) {
    const s = project(node(i));
    r = Math.max(r, Math.hypot(s.x - c.x, s.y - c.y));
  }
  return { c, r };
}

// ── 指针 ─────────────────────────────────────────────
let gesture = null;
trackPointers(canvas, {
  down(s) {
    ensureSound();
    view.idle = 0;
    if (restoring) return;
    const nodeHit = nearestNode(s.x, s.y, s.type === 'touch' ? 30 : 18);
    if (nodeHit >= 0 && !cutMode) {
      const p = node(nodeHit);
      const n = v3.norm(v3.sub(cam.eye, cam.target));
      gesture = { mode: 'grab', node: nodeHit, normal: n, origin: p, moved: 0 };
      sim.grab = { node: nodeHit, target: [...p] };
      canvas.style.cursor = 'grabbing';
      return;
    }
    const { c, r } = structureRadius();
    const inside = Math.hypot(s.x - c.x, s.y - c.y) < r * 1.18;
    gesture = { mode: inside ? 'strum' : 'orbit', prev: { x: s.x, y: s.y } };
  },
  move(s) {
    if (!gesture) return;
    view.idle = 0;
    if (gesture.mode === 'grab') {
      const { o, d } = rayFrom(s.x, s.y);
      const den = v3.dot(d, gesture.normal);
      if (Math.abs(den) < 1e-5) return;
      const t = v3.dot(v3.sub(gesture.origin, o), gesture.normal) / den;
      const p = v3.madd(o, d, t);
      const off = v3.sub(p, gesture.origin);
      const l = v3.len(off);
      if (l > 0.5) Object.assign(off, v3.scale(off, 0.5 / l));
      sim.grab.target = [gesture.origin[0] + off[0], Math.max(0.05, gesture.origin[1] + off[1]), gesture.origin[2] + off[2]];
      gesture.moved = l;
      if (!seen.grab && l > 0.15) { seen.grab = true; say('听：每根弦都在跟着形状改变音高。', 5); }
    } else if (gesture.mode === 'strum') {
      const cur = { x: s.x, y: s.y };
      const prev = gesture.prev;
      const speed = Math.hypot(s.vx, s.vy);
      const now = performance.now();
      if (!cutMode) {
        sim.cables.forEach((c, i) => {
          if (c.cut || now - vib[i].last < 110) return;
          const t = cross(prev, cur, project(node(c.a)), project(node(c.b)));
          if (t !== null) {
            pluck(i, clamp(0.18 + speed / 2600, 0.18, 1), Math.min(t, 1 - t));
            if (!seen.strum) { seen.strum = true; say('再抓住一个铜节点拉一拉。', 5); }
          }
        });
      }
      gesture.prev = cur;
    } else if (gesture.mode === 'orbit') {
      view.yawT -= s.dx * 0.0065;
      view.pitchT = clamp(view.pitchT + s.dy * 0.004, -0.02, 1.15);
      canvas.style.cursor = 'grabbing';
    }
  },
  up(s) {
    canvas.style.cursor = '';
    if (gesture?.mode === 'grab') {
      const i = gesture.node;
      const amount = clamp(gesture.moved * 2.2, 0, 1);
      sim.grab = null;
      if (amount > 0.1) {
        checkPose = time + 3;
        sim.cables.forEach((c, j) => { if (c.a === i || c.b === i) pluck(j, amount * 0.75, 0.35); });
      }
    }
    gesture = null;
  },
  tap(s) {
    if (restoring) return;
    const hit = nearestCable(s.x, s.y, s.type === 'touch' ? 22 : 12);
    if (!hit) return;
    if (cutMode) cut(hit.i);
    else pluck(hit.i, 0.7, Math.min(hit.t, 1 - hit.t));
  },
  longPress(s) {
    if (gesture?.mode === 'grab' && gesture.moved > 0.05) return;
    const hit = nearestCable(s.x, s.y, s.type === 'touch' ? 22 : 10);
    if (hit) cut(hit.i);
  },
  hover(p) {
    if (!cam) return;
    if (nearestNode(p.x, p.y, 18) >= 0 && !cutMode) canvas.style.cursor = 'grab';
    else if (nearestCable(p.x, p.y, 10)) canvas.style.cursor = cutMode ? 'crosshair' : 'pointer';
    else canvas.style.cursor = cutMode ? 'crosshair' : 'default';
  },
});

canvas.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });

// ── 控件与键盘 ───────────────────────────────────────
document.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => {
  ensureSound();
  load(b.dataset.kind);
  say(`${STRUCTURES[b.dataset.kind].name}落下。`, 2.5);
}));
function setCutMode(v) {
  cutMode = v;
  $('b-cut').setAttribute('aria-pressed', String(v));
  canvas.style.cursor = v ? 'crosshair' : '';
  if (v) say('剪刀模式：点一根弦剪断它。', 4);
}
$('b-cut').addEventListener('click', () => setCutMode(!cutMode));
$('b-mend').addEventListener('click', mend);
$('b-sound').addEventListener('click', async () => {
  soundOn = !soundOn;
  $('b-sound').setAttribute('aria-pressed', String(soundOn));
  $('b-sound').textContent = soundOn ? '声 开' : '声 关';
  if (soundOn) await ensureSound().then(() => instrument.enable());
  else instrument.suspend();
});
$('b-reset').addEventListener('click', () => { ensureSound(); load(kind); });

function strumAll() {
  order.forEach((i, k) => later(() => pluck(i, 0.5, 0.2), k * 55));
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { location.href = '../../'; return; }
  const onButton = e.target.matches?.('button, a');
  ensureSound();
  view.idle = 0;
  if (/^[0-9]$/.test(e.key)) {
    const k = e.key === '0' ? 9 : Number(e.key) - 1;
    pluck(order[Math.min(order.length - 1, Math.floor((k / 10) * order.length))], 0.65);
  } else if (e.key === ' ' && !onButton) strumAll();
  else if (e.key === 'ArrowLeft') view.yawT += 0.16;
  else if (e.key === 'ArrowRight') view.yawT -= 0.16;
  else if (e.key === 'ArrowUp') view.pitchT = clamp(view.pitchT + 0.1, -0.02, 1.15);
  else if (e.key === 'ArrowDown') view.pitchT = clamp(view.pitchT - 0.1, -0.02, 1.15);
  else if (e.key === '[' || e.key === ']') {
    const keys = Object.keys(STRUCTURES);
    const i = (keys.indexOf(kind) + (e.key === ']' ? 1 : keys.length - 1)) % keys.length;
    load(keys[i]);
  } else if (e.key === 'c' || e.key === 'C') {
    const alive = sim.cables.map((c, i) => [c, i]).filter(([c]) => !c.cut);
    if (alive.length) cut(alive[Math.floor(Math.random() * alive.length)][1]);
  } else if (e.key === 'm' || e.key === 'M') mend();
  else if (e.key === 'r' || e.key === 'R') load(kind);
  else return;
  e.preventDefault();
});

// ── 提示 ─────────────────────────────────────────────
let hintTimer = 0;
function say(text, seconds = 4) {
  const el = $('hint');
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => el.classList.remove('on'), seconds * 1000);
}

// ── 弦表 ─────────────────────────────────────────────
const score = $('score');
const sctx = score.getContext('2d');
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const midiOf = (f) => 69 + 12 * Math.log2(f / 440);

function drawScore() {
  const r = score.getBoundingClientRect();
  const k = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.round(r.width * k), H = Math.round(r.height * k);
  if (score.width !== W || score.height !== H) { score.width = W; score.height = H; }
  sctx.clearRect(0, 0, W, H);
  const lo = 36, hi = 96;
  const left = 28 * k, top = 6 * k, bottom = H - 6 * k;
  const y = (m) => bottom - ((clamp(m, lo, hi) - lo) / (hi - lo)) * (bottom - top);
  sctx.font = `${10 * k}px "Hoefler Text", serif`;
  sctx.textBaseline = 'middle';
  for (let m = 36; m <= 96; m += 12) {
    sctx.strokeStyle = 'rgba(43,36,30,0.16)';
    sctx.beginPath();
    sctx.moveTo(left, y(m));
    sctx.lineTo(W, y(m));
    sctx.stroke();
    sctx.fillStyle = 'rgba(43,36,30,0.45)';
    sctx.fillText(`${NAMES[m % 12]}${Math.floor(m / 12) - 1}`, 2 * k, y(m));
  }
  const now = performance.now();
  const col = (W - left - 4 * k) / order.length;
  order.forEach((i, slot) => {
    const c = sim.cables[i];
    const x = left + slot * col + col * 0.12;
    const w = Math.max(2 * k, col * 0.76);
    if (c.cut) {
      sctx.strokeStyle = 'rgba(43,36,30,0.4)';
      sctx.lineWidth = 1.2 * k;
      const cx = x + w / 2, cy = bottom - 4 * k;
      sctx.beginPath();
      sctx.moveTo(cx - 3 * k, cy - 3 * k); sctx.lineTo(cx + 3 * k, cy + 3 * k);
      sctx.moveTo(cx + 3 * k, cy - 3 * k); sctx.lineTo(cx - 3 * k, cy + 3 * k);
      sctx.stroke();
      return;
    }
    const f = sim.frequency(c);
    const home = y(c.note);
    sctx.fillStyle = 'rgba(43,36,30,0.14)';
    sctx.fillRect(x, home - 0.5 * k, w, 1 * k);
    if (f <= 0) {
      sctx.strokeStyle = 'rgba(43,36,30,0.45)';
      sctx.beginPath();
      sctx.arc(x + w / 2, bottom - 4 * k, 3 * k, 0, 7);
      sctx.stroke();
      return;
    }
    const yy = y(midiOf(f));
    const age = (now - vib[i].last) / 1000;
    const hot = Math.max(0, 1 - age / 1.4);
    if (Math.abs(yy - home) > 1.5 * k) {
      sctx.fillStyle = 'rgba(184,50,28,0.25)';
      sctx.fillRect(x + w / 2 - 0.5 * k, Math.min(yy, home), 1 * k, Math.abs(yy - home));
    }
    sctx.fillStyle = hot > 0 ? `rgba(184,50,28,${0.55 + 0.45 * hot})` : 'rgba(43,36,30,0.75)';
    const th = (2.2 + 3.5 * hot) * k;
    sctx.fillRect(x, yy - th / 2, w, th);
  });
}

// ── 实例数据 ─────────────────────────────────────────
const rodData = new Float32Array(160 * 12);
const wireData = new Float32Array(120 * 12);
const ballData = new Float32Array(64 * 5);

function build() {
  let r = 0, w = 0, b = 0;
  const rod = (arr, n, a, bb, radius, mat, amp = 0, phase = 0, glow = 0, skip = -1) => {
    arr.set([a[0], a[1], a[2], bb[0], bb[1], bb[2], radius, mat, amp, phase, glow, skip], n * 12);
  };
  const caps = [];
  sim.struts.forEach((s, si) => {
    const a = node(s.a), bb = node(s.b);
    const d = v3.norm(v3.sub(bb, a));
    rod(rodData, r++, v3.madd(a, d, 0.1), v3.madd(bb, d, -0.1), 0.036, 0, 0, 0, 0, si);
    rod(rodData, r++, v3.madd(a, d, 0.015), v3.madd(a, d, 0.115), 0.044, 1, 0, 0, 0, si);
    rod(rodData, r++, v3.madd(bb, d, -0.015), v3.madd(bb, d, -0.115), 0.044, 1, 0, 0, 0, si);
    rod(rodData, r++, v3.madd(a, d, 0.112), v3.madd(a, d, 0.124), 0.047, 1, 0, 0, 0, si);
    rod(rodData, r++, v3.madd(bb, d, -0.112), v3.madd(bb, d, -0.124), 0.047, 1, 0, 0, 0, si);
    caps.push({ a, b: bb, r: 0.042, strut: true });
  });
  sim.cables.forEach((c, i) => {
    const a = node(c.a), bb = node(c.b);
    if (c.cut) {
      // 断弦从两端垂下
      for (const [p, q] of [[a, bb], [bb, a]]) {
        const d = v3.norm(v3.sub(q, p));
        const mid = v3.add(p, [d[0] * 0.08, -0.12, d[2] * 0.08]);
        const end = v3.add(mid, [d[0] * 0.02, -0.12, d[2] * 0.02]);
        mid[1] = Math.max(0.006, mid[1]);
        end[1] = Math.max(0.006, end[1]);
        rod(wireData, w++, p, mid, 0.0048, 3);
        rod(wireData, w++, mid, end, 0.0048, 3);
      }
      return;
    }
    const v = vib[i];
    const f = sim.frequency(c);
    const slack = f <= 0;
    const amp = v.amp * 0.048 * clamp(c.length, 0.3, 1.4);
    const visualHz = 9 + clamp((midiOf(f || 50) - 40) * 0.35, 0, 14);
    v.hz = visualHz;
    rod(wireData, w++, a, bb, slack ? 0.0042 : 0.0056, slack ? 3 : 2, amp, v.phase, v.glow * 0.55);
    caps.push({ a, b: bb, r: 0.0058, strut: false });
  });
  for (let i = 0; i < sim.n; i++) {
    const p = node(i);
    ballData.set([p[0], p[1], p[2], 0.036, gesture?.mode === 'grab' && gesture.node === i ? 0.4 : 0], b++ * 5);
  }
  scene.capsules(caps);
  return { r, w, b };
}

// ── 主循环 ───────────────────────────────────────────
let paramClock = 0;
let panClock = 0;
let scoreClock = 0;
let introTime = 0;
let hinted = false;
let impactCooldown = 0;
let checkPose = 0;

const loop = createLoop((dt) => {
  time += dt;
  introTime += dt;
  fitCanvas(canvas, { maxDpr: touch ? 1.75 : 2, maxPixels: 3.6e6 });
  if (restoring) {
    restoring.t += dt / 1.1;
    const u = Math.min(1, restoring.t);
    const e = u * u * (3 - 2 * u);
    for (let i = 0; i < sim.n * 3; i++) {
      sim.pos[i] = lerp(restoring.from[i], eqPos[i], e);
      sim.vel[i] = 0;
    }
    if (u >= 1) {
      restoring = null;
      sim.cables.forEach((c) => { c.cut = false; });
      sim.step(1 / 60);
      order.forEach((i, k) => later(() => pluck(i, 0.28), k * 40));
    }
  } else {
    sim.impact = 0;
    sim.step(Math.min(dt, 1 / 40), 26);
    impactCooldown -= dt;
    if (sim.impact > 0.45 && impactCooldown <= 0) {
      impactCooldown = 0.15;
      const strength = clamp(sim.impact * 0.25, 0.1, 0.55);
      for (let k = 0; k < 6; k++) {
        const i = Math.floor(Math.random() * sim.cables.length);
        pluck(i, strength * (0.4 + Math.random() * 0.6), 0.3);
      }
    }
  }
  if (checkPose && time > checkPose) {
    checkPose = 0;
    const off = sim.cables.some((c) => {
      const f = sim.frequency(c);
      return !c.cut && (f <= 0 || Math.abs(12 * Math.log2(f / (440 * 2 ** ((c.note - 69) / 12)))) > 1.5);
    });
    if (off && !sim.grab) say('它换了一面着地，和声跟着变了。按"重放下"扶正。', 5);
  }
  for (const v of vib) {
    v.phase += dt * (v.hz || 12) * 6.283;   // 按时间推进，高刷屏上不会抖得更快
    v.amp *= Math.exp(-dt / 0.75);
    v.glow *= Math.exp(-dt / 0.45);
  }
  // 拖动中，弦持续轻鸣
  if (gesture?.mode === 'grab' && gesture.moved > 0.05) {
    sim.cables.forEach((c) => {
      if (c.a === gesture.node || c.b === gesture.node) vib[c.id].amp = Math.max(vib[c.id].amp, 0.06);
    });
  }

  paramClock += dt;
  if (paramClock > 1 / 40) {
    paramClock = 0;
    instrument.params(sim.cables.map((c) => sim.frequency(c)));
  }
  view.idle += dt;
  if (!reduced && view.idle > 4 && !gesture) view.yawT += dt * 0.05;
  view.yaw = damp(view.yaw, view.yawT, 6, dt);
  view.pitch = damp(view.pitch, view.pitchT, 6, dt);
  cam = camera();
  panClock += dt;
  if (panClock > 0.2) {
    panClock = 0;
    instrument.pans(sim.cables.map((c) => {
      const a = project(node(c.a)), b = project(node(c.b));
      return clamp(((a.x + b.x) / 2 / cam.w - 0.5) * 1.6, -0.8, 0.8);
    }));
  }
  const counts = build();
  scene.draw({
    width: canvas.width,
    height: canvas.height,
    viewProj: cam.viewProj,
    eye: cam.eye,
    rodData,
    rodCount: counts.r,
    wireData,
    wireCount: counts.w,
    ballData,
    ballCount: counts.b,
    envelope: true,
  });
  scoreClock += dt;
  if (scoreClock > 1 / 30) { scoreClock = 0; drawScore(); }
  if (!hinted && introTime > 1.2) {
    hinted = true;
    say(touch ? '轻触开启声音 · 划过琴弦，像拨一张竖琴' : '点一下开启声音 · 划过琴弦，像拨一张竖琴', 7);
  }
});

canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); console.warn('webgl context lost'); loop.stop(); });
canvas.addEventListener('webglcontextrestored', () => location.reload());
bindAudioLifecycle({ pause: () => instrument.suspend(), unpause: () => { if (soundOn && sim && !instrument.running) instrument.enable().catch(() => {}); } });

load('icosa');
loop.start();

window.__work = {
  ready: true,
  stats: () => ({ ...loop.stats(), width: canvas.width, height: canvas.height }),
  state: () => ({
    kind,
    freqs: sim.cables.map((c) => +sim.frequency(c).toFixed(1)),
    cut: sim.cables.filter((c) => c.cut).length,
    energy: +sim.energy().toExponential(2),
    sound: instrument.running,
    vib: vib.filter((v) => v.amp > 0.05).length,
  }),
  nodeScreen: (i) => project(node(i)),
  cableScreen: (i) => { const c = sim.cables[i]; return [project(node(c.a)), project(node(c.b))]; },
  pluck: (i, s) => pluck(i, s),
  cut,
  mend,
  load,
};
