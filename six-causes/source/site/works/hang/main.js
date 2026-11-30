// 《倒悬》：悬挂找形 → 翻转为石拱 → 走进日光。
import { createGL } from '../../shared/gl.js';
import { createLoop, fitCanvas, prefersReducedMotion, isTouchPrimary, explainUnsupported, bindAudioLifecycle } from '../../shared/stage.js';
import { trackPointers } from '../../shared/pointer.js';
import { m4, v3, clamp, damp, lerp, smoothstep, orbit } from '../../shared/math.js';
import { createNet, RINGS, SPOKES, R_OUTER, PRESETS, nodeId, cellId } from './net.js';
import { buildStone, obstacles } from './geometry.js';
import { createRenderer } from './render.js';
import { createWind } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const gl = createGL(canvas, { antialias: true });
if (!gl || !gl.getExtension('EXT_color_buffer_float')) {
  explainUnsupported('这件作品需要支持浮点渲染的 WebGL 2。请换用较新版本的浏览器。');
  throw new Error('unsupported');
}
const reduced = prefersReducedMotion();
const touch = isTouchPrimary();
const renderer = createRenderer(gl, touch ? { shadowSize: 1536, aoSize: 512 } : {});
const wind = createWind();

const net = createNet();
net.reset();
net.setPreset('six');
// 开场从平铺状态垂下
let phase = 'hang';          // hang | flip | stand | unflip
let flipT = 0;
let netOwed = 0;     // 链网按 60 Hz 步进，高刷屏上不会找形得更快
let soundOn = false;
let hour = 10.6;
let hourTouched = false;
let viewMode = 'walk';
let obstacleList = [];
let walkTarget = null;
let entering = 0;
const keys = new Set();
let holdForward = false;
let time = 0;
let frame = 0;
let exposure = 1;

const hangCam = { yaw: 0.6, yawT: 0.6, pitch: 0.2, pitchT: 0.2 };
const walk = { x: 0.7, z: 3.3, yaw: Math.PI + 0.2, pitch: 0.12 };
const orbitCam = { yaw: 0.7, pitch: 0.17, yawT: 0.7, pitchT: 0.17 };

// ── 太阳 ─────────────────────────────────────────────
function sun() {
  const d = clamp((hour - 6) / 12, 0.01, 0.99);
  const el = Math.max(0.07, Math.sin(Math.PI * d) * 1.12);
  const az = 0.5 + (hour - 12) * 0.27;
  const dir = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
  const s = smoothstep(0.05, 0.75, Math.sin(el));
  const mix = (a, b) => a.map((x, i) => lerp(x, b[i], s));
  return {
    dir,
    color: mix([1.0, 0.48, 0.2], [1.0, 0.88, 0.7]).map((x) => x * 2.6),
    sky: mix([0.24, 0.2, 0.3], [0.24, 0.34, 0.56]),
    horizon: mix([0.7, 0.38, 0.24], [0.56, 0.61, 0.68]),
  };
}

// ── 链珠 ─────────────────────────────────────────────
const beads = new Float32Array(9000 * 5);
function buildBeads() {
  let n = 0;
  const put = (x, y, z, r, kind) => {
    if (n >= 8990) return;
    beads.set([x, y, z, r, kind], n * 5);
    n++;
  };
  const P = net.pos;
  for (const l of net.links) {
    const a = l.a * 3, b = l.b * 3;
    const len = Math.hypot(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]);
    const k = Math.min(7, Math.max(1, Math.round(len / 0.105)));
    for (let i = 1; i < k; i++) {
      const t = i / k;
      put(lerp(P[a], P[b], t), lerp(P[a + 1], P[b + 1], t), lerp(P[a + 2], P[b + 2], t), 0.027, 0);
    }
  }
  for (let id = 0; id < net.n; id++) {
    put(P[id * 3], P[id * 3 + 1], P[id * 3 + 2], net.fixed[id] ? 0.11 : 0.036, net.fixed[id] ? 2 : 0);
  }
  for (const w of net.state.weights) {
    const x = P[w * 3], y = P[w * 3 + 1], z = P[w * 3 + 2];
    for (let k = 1; k <= 5; k++) put(x, y - k * 0.07, z, 0.014, 0);
    put(x, y - 0.5, z, 0.15, 1);
    put(x, y - 0.37, z, 0.05, 1);
  }
  for (const c of net.state.windows) {
    const i = Math.floor(c / SPOKES), j = c % SPOKES;
    const ids = [nodeId(i, j), nodeId(i + 1, j), nodeId(i + 1, j + 1), nodeId(i, j + 1)];
    const m = [0, 1, 2].map((k) => ids.reduce((s, id) => s + P[id * 3 + k], 0) / 4);
    put(m[0], m[1], m[2], 0.045, 1);
  }
  // 悬挂框架（木环）
  const R = R_OUTER + 0.06;
  for (let k = 0; k < 520; k++) {
    const a = (k / 520) * Math.PI * 2;
    put(R * Math.cos(a), 0.05, R * Math.sin(a), 0.07, 0);
  }
  return n;
}

// ── 平面图 ───────────────────────────────────────────
const plan = $('plan');
const cellPaths = [];
const supportPaths = [];
function arcPath(r0, r1, a0, a1) {
  const p = (r, a) => `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
  return `M${p(r0, a0)} L${p(r1, a0)} A${r1},${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0},${r0} 0 0 0 ${p(r0, a0)}Z`;
}
function buildPlan() {
  const NS = 'http://www.w3.org/2000/svg';
  const rad = (i) => 16 + (i / (RINGS - 1)) * 78;
  const step = (Math.PI * 2) / SPOKES;
  for (let i = 0; i < RINGS - 1; i++) {
    for (let j = 0; j < SPOKES; j++) {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', arcPath(rad(i), rad(i + 1), j * step, (j + 1) * step));
      path.dataset.i = i;
      path.dataset.j = j;
      plan.appendChild(path);
      cellPaths.push(path);
    }
  }
  for (let j = 0; j < SPOKES; j++) {
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', arcPath(97, 110, (j - 0.46) * step, (j + 0.46) * step));
    path.dataset.s = j;
    plan.appendChild(path);
    supportPaths.push(path);
  }
  plan.addEventListener('click', (e) => {
    if (phase !== 'hang') return;
    const t = e.target;
    if (t.dataset.s !== undefined) toggleSupport(+t.dataset.s);
    else if (t.dataset.i !== undefined) toggleWindow(+t.dataset.i, +t.dataset.j);
  });
}
function paintPlan() {
  const ink = getComputedStyle(document.body).getPropertyValue('--ink').trim() || '#1f2a36';
  for (const p of cellPaths) {
    const i = +p.dataset.i, j = +p.dataset.j;
    const open = net.state.windows.has(cellId(i, j));
    p.setAttribute('fill', open ? 'rgba(201,138,60,0.85)' : 'rgba(255,255,255,0.18)');
    p.setAttribute('stroke', 'rgba(31,42,54,0.22)');
    p.setAttribute('stroke-width', '0.35');
  }
  for (const p of supportPaths) {
    const on = net.state.supports.has(+p.dataset.s);
    p.setAttribute('fill', on ? ink : 'rgba(31,42,54,0.07)');
  }
}

function toggleSupport(j) {
  const s = net.state.supports;
  const group = [j, (j + 1) % SPOKES];
  const on = group.some((k) => s.has(k));
  if (on) {
    // 至少保留三处支点
    const next = new Set(s);
    group.forEach((k) => next.delete(k));
    if (clusters(next) < 3) { say('至少要三处支点，链网才撑得起来。', 3); return; }
    group.forEach((k) => s.delete(k));
  } else group.forEach((k) => s.add(k));
  net.applySupports();
  markPreset(null);
  paintPlan();
}
function clusters(set) {
  let n = 0;
  for (const s of set) if (!set.has((s - 1 + SPOKES) % SPOKES)) n++;
  return n;
}
function toggleWindow(i, j) {
  if (i >= RINGS - 2) return;
  const cells = [];
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) cells.push(cellId(Math.min(RINGS - 3, i) + a, j + b));
  const open = net.state.windows.has(cellId(i, j));
  cells.forEach((c) => (open ? net.state.windows.delete(c) : net.state.windows.add(c)));
  if (!seen.window) { seen.window = true; say('开了一扇窗：翻转后，那里会透进日光。', 3.5); }
  paintPlan();
}
function markPreset(key) {
  document.querySelectorAll('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === key)));
}
function applyPreset(key) {
  net.setPreset(key);
  $('slack').value = String(Math.round(PRESETS[key].slack * 1000));
  markPreset(key);
  paintPlan();
}

// ── 提示 ─────────────────────────────────────────────
const seen = { window: false, weight: false, walk: false, sun: false };
let hintTimer = 0;
function say(text, seconds = 4.5) {
  const el = $('hint');
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => el.classList.remove('on'), seconds * 1000);
}

// ── 翻转 ─────────────────────────────────────────────
function startFlip() {
  if (phase !== 'hang') return;
  // 找形稳定后固化
  net.settle(60);
  const data = buildStone(net);
  renderer.setStone(data);
  obstacleList = obstacles(net);
  phase = 'flip';
  flipT = 0;
  document.body.classList.add('flipping');
  $('hint').classList.remove('on');
  if (soundOn) wind.rumble(reduced ? 1 : 4.2);
}

function finishFlip() {
  phase = 'stand';
  renderer.bakeAO();
  document.body.classList.remove('flipping');
  document.body.classList.add('standing');
  viewMode = 'walk';
  $('b-view').setAttribute('aria-pressed', 'false');
  $('b-view').textContent = '远观';
  entering = reduced ? 1 : 0.001;
  walk.x = 0.7;
  walk.z = 3.3;
  walk.yaw = Math.PI + 0.2;
  walk.pitch = 0.12;
  walkTarget = null;
  say(touch ? '链网已成石拱。拖动环顾，点地面走过去。拨动"时辰"，让光移动。' : '链网已成石拱。拖动环顾，点地面或用 WASD 走动。拨动"时辰"，让光移动。', 7);
  if (soundOn) wind.thud();
}

function backToHang() {
  if (phase !== 'stand') return;
  phase = 'unflip';
  flipT = 1;
  document.body.classList.remove('standing');
  document.body.classList.add('flipping');
  paintPlan();
}

// ── 相机 ─────────────────────────────────────────────
function aspect() { return canvas.clientWidth / Math.max(1, canvas.clientHeight); }

// 按视口宽度反算相机距离，保证整圈支点（半径约 6 米）都在画面里
const fitDistance = (halfWidth, fov, least) => Math.max(least, halfWidth / (Math.tan((fov * Math.PI) / 360) * aspect()));
let hangShift = 0.18;

function hangView() {
  const portrait = aspect() < 0.9;
  const target = [0, -1.5, 0];
  // 横屏矮屏时左下有面板，镜头稍远并右移链网
  const short = !portrait && canvas.clientHeight < 520;
  const dist = fitDistance(6.5, 34, short ? 21 : 18);
  if (portrait) {
    // 链网放在标题与平面图面板之间（面板隐藏时沿用上一次的值）
    const panel = $('plan-panel').getBoundingClientRect();
    if (panel.height) hangShift = 1 - (96 + panel.top - 8) / canvas.clientHeight;
  }
  const eye = orbit(target, hangCam.yaw, hangCam.pitch, dist);
  return { eye, target, fov: 34, shiftY: portrait ? hangShift : short ? 0.06 : 0, shiftX: portrait ? 0 : short ? 0.2 : 0.04 };
}

function orbitView() {
  const target = [0, 1.5, 0];
  const dist = fitDistance(7.2, 36, 17.5);
  const eye = orbit(target, orbitCam.yaw, Math.max(0.03, orbitCam.pitch), dist);
  return { eye, target, fov: 36, shiftY: 0, shiftX: 0 };
}

function walkView() {
  const a = aspect();
  const eye = [walk.x, 1.62, walk.z];
  const dir = [Math.sin(walk.yaw) * Math.cos(walk.pitch), Math.sin(walk.pitch), Math.cos(walk.yaw) * Math.cos(walk.pitch)];
  return { eye, target: v3.add(eye, dir), fov: a < 0.9 ? 82 : 66, shiftY: 0, shiftX: 0 };
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function mixView(a, b, t) {
  return {
    eye: v3.lerp(a.eye, b.eye, t),
    target: v3.lerp(a.target, b.target, t),
    fov: lerp(a.fov, b.fov, t),
    shiftY: lerp(a.shiftY, b.shiftY, t),
    shiftX: lerp(a.shiftX, b.shiftX, t),
  };
}

function matrices(view) {
  const viewM = m4.lookAt(view.eye, view.target, [0, 1, 0]);
  const proj = m4.perspective((view.fov * Math.PI) / 180, aspect(), 0.08, 220);
  proj[8] = -view.shiftX;
  proj[9] = -view.shiftY;
  const viewProj = m4.multiply(proj, viewM);
  return { viewProj, invViewProj: m4.invert(viewProj), eye: view.eye };
}

let current = null;

// ── 输入 ─────────────────────────────────────────────
let gesture = null;
function nearestNode(x, y, radius) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  let best = -1, bd = radius;
  for (let id = 0; id < net.n; id++) {
    if (net.fixed[id]) continue;
    const q = m4.transformPoint(current.viewProj, [net.pos[id * 3], net.pos[id * 3 + 1], net.pos[id * 3 + 2]]);
    const d = Math.hypot(((q[0] + 1) / 2) * w - x, ((1 - q[1]) / 2) * h - y) + q[2] * 2;
    if (d < bd) { bd = d; best = id; }
  }
  return best;
}

function groundHit(x, y) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const nx = (x / w) * 2 - 1, ny = 1 - (y / h) * 2;
  const a = m4.transformPoint(current.invViewProj, [nx, ny, -1]);
  const b = m4.transformPoint(current.invViewProj, [nx, ny, 1]);
  const d = v3.sub(b, a);
  if (d[1] > -1e-4) return null;
  const t = -a[1] / d[1];
  const p = v3.madd(a, d, t);
  return Math.hypot(p[0], p[2]) < 16 ? p : null;
}

trackPointers(canvas, {
  down(s) {
    canvas.style.cursor = 'grabbing';
    gesture = { mode: phase === 'hang' ? 'rotate' : 'look' };
    if (phase === 'hang') {
      const id = nearestNode(s.x, s.y, s.type === 'touch' ? 18 : 10);
      if (id >= 0) gesture = { mode: 'node', id, startY: s.y, base: net.pos[id * 3 + 1], dragged: false };
    }
  },
  move(s) {
    if (!gesture) return;
    if (gesture.mode === 'node') {
      if (!s.moved) return;
      gesture.dragged = true;
      const view = hangView();
      const scale = (2 * v3.dist(view.eye, view.target) * Math.tan((view.fov * Math.PI) / 360)) / canvas.clientHeight;
      const y = gesture.base - (s.y - gesture.startY) * scale;
      net.fixed[gesture.id] = 1;
      net.pos[gesture.id * 3 + 1] = clamp(y, -6.5, -0.2);
      net.prev[gesture.id * 3 + 1] = net.pos[gesture.id * 3 + 1];
      return;
    }
    if (phase === 'hang') {
      hangCam.yawT -= s.dx * 0.006;
      hangCam.pitchT = clamp(hangCam.pitchT + s.dy * 0.004, -0.35, 0.95);
    } else if (phase === 'stand') {
      if (viewMode === 'walk') {
        walk.yaw += s.dx * 0.0045 * (canvas.clientWidth < 600 ? 1.4 : 1);
        walk.pitch = clamp(walk.pitch + s.dy * 0.0035, -0.6, 1.35);
        entering = 1;
      } else {
        orbitCam.yawT -= s.dx * 0.005;
        orbitCam.pitchT = clamp(orbitCam.pitchT + s.dy * 0.004, 0.02, 1.4);
      }
    }
  },
  up(s) {
    canvas.style.cursor = 'grab';
    if (gesture?.mode === 'node') {
      const id = gesture.id;
      if (gesture.dragged) {
        net.fixed[id] = 0;
        net.state.weights.add(id);
        net.applySupports();
        if (!seen.weight) { seen.weight = true; say('拖过的节点挂上了铅坠。翻转后，那里会尖起来。', 4); }
      }
    }
    gesture = null;
  },
  tap(s) {
    if (phase === 'hang') {
      const id = nearestNode(s.x, s.y, s.type === 'touch' ? 18 : 10);
      if (id >= 0) {
        if (net.state.weights.has(id)) net.state.weights.delete(id);
        else net.state.weights.add(id);
        net.applySupports();
        if (!seen.weight) { seen.weight = true; say('挂了一块铅坠。再点一次取下。', 3.5); }
      }
    } else if (phase === 'stand' && viewMode === 'walk') {
      const p = groundHit(s.x, s.y);
      if (p) {
        walkTarget = [p[0], p[2]];
        entering = 1;
        if (!seen.walk) { seen.walk = true; say('抬头看天窗；走到拱门边，看外面的远山。', 4); }
      }
    }
  },
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (phase === 'stand' && viewMode === 'walk') {
    const step = -e.deltaY * 0.004;
    walk.x += Math.sin(walk.yaw) * step;
    walk.z += Math.cos(walk.yaw) * step;
    collide();
  }
}, { passive: false });

function collide() {
  for (const o of obstacleList) {
    const dx = walk.x - o.x, dz = walk.z - o.z;
    const d = Math.hypot(dx, dz);
    const min = o.r + 0.25;
    if (d < min && d > 1e-4) {
      walk.x = o.x + (dx / d) * min;
      walk.z = o.z + (dz / d) * min;
    }
  }
  const r = Math.hypot(walk.x, walk.z);
  if (r > 15) { walk.x *= 15 / r; walk.z *= 15 / r; }
}

let stepClock = 0;
function moveWalker(dt) {
  if (phase !== 'stand' || viewMode !== 'walk') return;
  let f = 0, s = 0;
  if (keys.has('w') || keys.has('arrowup') || holdForward) f += 1;
  if (keys.has('s') || keys.has('arrowdown')) f -= 1;
  if (keys.has('a')) s += 1;
  if (keys.has('d')) s -= 1;
  if (keys.has('arrowleft') || keys.has('q')) walk.yaw += dt * 1.5;
  if (keys.has('arrowright') || keys.has('e')) walk.yaw -= dt * 1.5;
  const speed = 2.1;
  let moved = false;
  if (f || s) {
    walkTarget = null;
    entering = 1;
    walk.x += (Math.sin(walk.yaw) * f + Math.cos(walk.yaw) * s) * speed * dt;
    walk.z += (Math.cos(walk.yaw) * f - Math.sin(walk.yaw) * s) * speed * dt;
    moved = true;
  } else if (walkTarget) {
    const dx = walkTarget[0] - walk.x, dz = walkTarget[1] - walk.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.08) walkTarget = null;
    else {
      const k = Math.min(d, speed * dt) / d;
      walk.x += dx * k;
      walk.z += dz * k;
      moved = true;
    }
  }
  collide();
  if (moved && soundOn) {
    stepClock += dt;
    if (stepClock > 0.52) { stepClock = 0; wind.step(); }
  }
}

// ── 控件 ─────────────────────────────────────────────
document.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => applyPreset(b.dataset.preset)));
$('slack').addEventListener('input', (e) => { net.state.slack = e.target.value / 1000; markPreset(null); });
$('b-clear-weights').addEventListener('click', () => { net.state.weights.clear(); net.applySupports(); });
$('flip').addEventListener('click', startFlip);
$('b-back').addEventListener('click', backToHang);
$('hour').addEventListener('input', (e) => {
  hour = e.target.value / 100;
  hourTouched = true;
});
function setViewMode(v) {
  viewMode = v;
  $('b-view').setAttribute('aria-pressed', String(v === 'orbit'));
  $('b-view').textContent = v === 'orbit' ? '走进' : '远观';
  entering = 1;
}
$('b-view').addEventListener('click', () => setViewMode(viewMode === 'walk' ? 'orbit' : 'walk'));
const fwd = $('forward');
fwd.addEventListener('pointerdown', (e) => { fwd.setPointerCapture(e.pointerId); holdForward = true; });
fwd.addEventListener('pointerup', () => { holdForward = false; });
fwd.addEventListener('pointercancel', () => { holdForward = false; });
async function toggleSound() {
  soundOn = !soundOn;
  for (const id of ['b-sound-h', 'b-sound-s']) {
    $(id).textContent = soundOn ? '声 开' : '声 关';
    $(id).setAttribute('aria-pressed', String(soundOn));
  }
  if (soundOn) await wind.enable();
  else wind.disable();
}
$('b-sound-h').addEventListener('click', toggleSound);
$('b-sound-s').addEventListener('click', toggleSound);

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { location.href = '../../'; return; }
  if (e.target.matches?.('input')) return;
  const k = e.key.toLowerCase();
  if (phase === 'hang') {
    if (k === 'f' || (k === 'enter' && !e.target.matches?.('button, a'))) startFlip();
    else if (k === 'arrowleft') hangCam.yawT += 0.2;
    else if (k === 'arrowright') hangCam.yawT -= 0.2;
    else if (k === '1') applyPreset('six');
    else if (k === '2') applyPreset('four');
    else if (k === '3') applyPreset('three');
    else return;
  } else if (phase === 'stand') {
    if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) keys.add(k);
    else if (k === 'v') setViewMode(viewMode === 'walk' ? 'orbit' : 'walk');
    else if (k === 'b') backToHang();
    else if (k === '[') { hour = clamp(hour - 0.5, 6.5, 17.5); hourTouched = true; }
    else if (k === ']') { hour = clamp(hour + 0.5, 6.5, 17.5); hourTouched = true; }
    else if (k === 'pageup') walk.pitch = clamp(walk.pitch + 0.1, -0.6, 1.35);
    else if (k === 'pagedown') walk.pitch = clamp(walk.pitch - 0.1, -0.6, 1.35);
    else return;
  } else return;
  e.preventDefault();
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());

// ── 主循环 ───────────────────────────────────────────
const rotX = (a) => {
  const m = m4.identity();
  m[5] = Math.cos(a); m[6] = Math.sin(a); m[9] = -Math.sin(a); m[10] = Math.cos(a);
  return m;
};

let introHint = false;
const loop = createLoop((dt) => {
  time += dt;
  frame++;
  fitCanvas(canvas, { maxDpr: touch ? 1.5 : 1.5, maxPixels: touch ? 1.4e6 : 2.6e6 });
  hangCam.yaw = damp(hangCam.yaw, hangCam.yawT, 6, dt);
  hangCam.pitch = damp(hangCam.pitch, hangCam.pitchT, 6, dt);
  orbitCam.yaw = damp(orbitCam.yaw, orbitCam.yawT, 5, dt);
  orbitCam.pitch = damp(orbitCam.pitch, orbitCam.pitchT, 5, dt);
  const W = canvas.width, H = canvas.height;

  if (phase === 'hang') {
    for (netOwed = Math.min(netOwed + dt * 60, 3); netOwed > 0.95; netOwed -= 1) net.step(28, 9.8, 1 / 60, 0.975);
    if (!reduced && !gesture) hangCam.yawT += dt * 0.025;
    current = matrices(hangView());
    const n = buildBeads();
    renderer.renderHang({ width: W, height: H, viewProj: current.viewProj, eye: current.eye, beads, count: n, ghostCount: n, model: m4.identity() });
    if (!introHint && time > 1.4) {
      introHint = true;
      say('链网在下垂找形；上方淡蓝的影子，是它翻过来的样子。改好了就按"翻转"。', 7);
    }
  } else if (phase === 'flip' || phase === 'unflip') {
    const dur = reduced ? 1.0 : 4.6;
    flipT = phase === 'flip' ? Math.min(1, flipT + dt / dur) : Math.max(0, flipT - dt / (dur * 0.55));
    const u = flipT;
    const theta = Math.PI * ease(clamp(u / 0.72, 0, 1));
    const build = clamp((u - 0.3) / 0.68, 0, 1);
    const view = mixView(hangView(), orbitView(), ease(clamp((u - 0.05) / 0.9, 0, 1)));
    current = matrices(view);
    const paper = 1 - smoothstep(0.18, 0.62, u);
    const chains = 1 - smoothstep(0.55, 0.9, u);
    const s = sun();
    const stoneModel = rotX(theta - Math.PI);
    if (paper < 0.999) {
      renderer.renderStone({ width: W, height: H, viewProj: current.viewProj, invViewProj: current.invViewProj, eye: current.eye, sun: s, build, model: stoneModel, exposure: 0.85, time, frame, density: 0.05 * build, haze: v3.dist(current.eye, [0, 1.5, 0]) + 4 });
    }
    const n = buildBeads();
    renderer.renderHang({ width: W, height: H, viewProj: current.viewProj, eye: current.eye, beads, count: n, ghostCount: paper > 0.5 ? n : 0, model: rotX(theta), paperAlpha: paper, chainAlpha: chains, clear: paper >= 0.999 });
    if (phase === 'flip' && u >= 1) finishFlip();
    if (phase === 'unflip' && u <= 0) {
      phase = 'hang';
      document.body.classList.remove('flipping');
      say('又垂下来了。改一改支点和铅坠，再翻一次。', 4);
    }
  } else {
    if (!hourTouched && !reduced) {
      hour += dt * 0.06;
      if (hour > 16.5) hour = 8;
      $('hour').value = String(Math.round(hour * 100));
    }
    moveWalker(dt);
    let view;
    if (viewMode === 'orbit') {
      if (!reduced && !gesture) orbitCam.yawT += dt * 0.03;
      view = orbitView();
    } else if (entering < 1) {
      entering = Math.min(1, entering + dt / 3.8);
      view = mixView(orbitView(), walkView(), ease(entering));
    } else view = walkView();
    current = matrices(view);
    const inside = viewMode === 'walk' && Math.hypot(current.eye[0], current.eye[2]) < 5.2 && current.eye[1] < 3.5;
    exposure = damp(exposure, inside ? 0.96 : 0.76, 1.4, dt);
    renderer.renderStone({ width: W, height: H, viewProj: current.viewProj, invViewProj: current.invViewProj, eye: current.eye, sun: sun(), build: 1, model: m4.identity(), exposure, time, frame, density: inside ? 0.22 : 0.045, haze: Math.max(14, v3.dist(current.eye, [0, 1.5, 0]) + 4) });
  }
  const h = Math.floor(hour);
  const label = `${h}:${String(Math.floor((hour - h) * 60)).padStart(2, '0')}`;
  if ($('hour-value').textContent !== label) $('hour-value').textContent = label;
});

canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); console.warn('webgl context lost'); loop.stop(); });
canvas.addEventListener('webglcontextrestored', () => location.reload());
bindAudioLifecycle({ pause: () => wind.disable(), unpause: () => { if (soundOn) wind.enable(); } });

buildPlan();
paintPlan();
loop.start();

window.__work = {
  ready: true,
  stats: () => ({ ...loop.stats(), width: canvas.width, height: canvas.height }),
  state: () => ({ phase, hour: +hour.toFixed(2), viewMode, supports: net.state.supports.size, weights: net.state.weights.size, windows: net.state.windows.size, height: +net.height().toFixed(2), walk: [+walk.x.toFixed(2), +walk.z.toFixed(2)], energy: +net.energy().toExponential(1) }),
  flip: startFlip,
  back: backToHang,
  preset: applyPreset,
  window: toggleWindow,
  setHour: (h) => { hour = h; hourTouched = true; $('hour').value = String(h * 100); },
  setWalk: (x, z, yaw, pitch) => { walk.x = x; walk.z = z; walk.yaw = yaw; walk.pitch = pitch; entering = 1; walkTarget = null; },
  setViewMode,
};
