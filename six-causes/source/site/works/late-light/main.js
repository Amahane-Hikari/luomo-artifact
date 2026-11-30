// 《迟光》：光速只有几米每秒的厅堂。
// 灯的位置、强度、颜色按 120 Hz 记入历史；每个像素反求"此刻抵达的光发自何时"。
import { createGL, program, floatTexture, FULLSCREEN_VS, fullscreen } from '../../shared/gl.js';
import { createLoop, fitCanvas, adaptiveScale, prefersReducedMotion, isTouchPrimary, explainUnsupported, bindAudioLifecycle } from '../../shared/stage.js';
import { trackPointers } from '../../shared/pointer.js';
import { v3, clamp, lerp, damp, smoothstep } from '../../shared/math.js';
import { raycast, sceneSDF, normalAt, RESONATORS, ROOM } from './scene.js';
import { createBells } from './audio.js';
import { FS } from './shader.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const gl = createGL(canvas);
if (!gl) {
  explainUnsupported('这件作品需要 WebGL 2。请换用较新版本的 Chrome、Edge、Safari 或 Firefox。');
  throw new Error('no webgl2');
}

// ── 常量 ─────────────────────────────────────────────
const N = 4096;
const RATE = 120;
const C_MIN = 0.8;
const C_MAX = 80;
const C_DEFAULT = 3;
const SIGMA = 0.075;            // 闪光的时间宽度（秒）
const PALETTE = [              // 线性空间
  [1.0, 0.40, 0.10], [1.0, 0.13, 0.30], [0.40, 0.20, 1.0],
  [0.08, 0.50, 1.0], [0.16, 0.92, 0.60], [1.0, 0.70, 0.16],
];
const COLOR_PERIOD = 2.6;
const LAMP_HOME = [0.0, 1.9, -3.2];
const CENTER = [0, 2.5, -9];

// ── 状态 ─────────────────────────────────────────────
const reduced = prefersReducedMotion();
const touch = isTouchPrimary();
let worldTime = 0;
let frozen = false;
let eyeDelay = 0;
let cTarget = C_DEFAULT;
let c = C_DEFAULT;
let lampOn = false;
let lampHeight = LAMP_HOME[1];
const lamp = { pos: [...LAMP_HOME], target: [...LAMP_HOME], prev: [...LAMP_HOME] };
let flashes = [];
let events = [];
let waves = [];          // 超光速时的子波
let waveClock = 0;
let scan = false;
let fill = 0;            // 背光面间接补光的强度（超光速前后）
let maxSpeed = 0;
let fastFrom = 0;
let fastTo = 0;
let frameCount = 0;
let introDone = false;
const seen = { drag: false, flash: false, faster: false, off: false, freeze: false };

// ── 灯的历史 ─────────────────────────────────────────
const hist = new Float32Array(N * 2 * 4);
const speeds = new Float32Array(N);
let head = 0;
let histTime = 0;
let phase = 0;
let dirtyFrom = 0;
let dirtyCount = 0;

function colorAt(t) {
  const k = Math.max(0, t) / COLOR_PERIOD;
  const i = Math.floor(k);
  const f = smoothstep(0.62, 1.0, k - i);
  const a = PALETTE[i % PALETTE.length];
  const b = PALETTE[(i + 1) % PALETTE.length];
  // 略向白靠拢，保住材质细节
  return [0, 1, 2].map((j) => lerp(lerp(a[j], b[j], f), 0.9, 0.12));
}

function writeSample(i, p, intensity, col, speed) {
  hist.set([p[0], p[1], p[2], intensity], i * 4);
  hist.set([col[0], col[1], col[2], 0], (N + i) * 4);
  speeds[i] = speed;
}

function resetHistory() {
  for (let i = 0; i < N; i++) writeSample(i, LAMP_HOME, 0, [0, 0, 0], 0);
  head = N - 1;
  histTime = worldTime;
  phase = 0;
  uploadAll = true;
}
let uploadAll = true;

const lampIntensity = () => (lampOn ? 2.2 : 0);

function record(prevTime) {
  let steps = Math.floor((worldTime - histTime) * RATE);
  if (steps <= 0) { phase = (worldTime - histTime) * RATE; return; }
  if (steps > 240) { histTime = worldTime - 240 / RATE; steps = 240; }
  const span = Math.max(worldTime - prevTime, 1e-5);
  for (let s = 1; s <= steps; s++) {
    const t = histTime + s / RATE;
    const a = clamp((t - prevTime) / span, 0, 1);
    const p = v3.lerp(lamp.prev, lamp.pos, a);
    const i = (head + 1) % N;
    const q = [hist[head * 4], hist[head * 4 + 1], hist[head * 4 + 2]];
    const speed = lampOn && hist[head * 4 + 3] > 0 ? v3.dist(p, q) * RATE : 0;
    writeSample(i, p, lampIntensity(), colorAt(t), speed);
    if (speed > c * 1.05 && t - waveClock > 0.028) {
      waveClock = t;
      waves.push({ pos: p, t0: t, color: colorAt(t) });
      if (waves.length > 24) waves.shift();
    }
    head = i;
    if (dirtyCount === 0) dirtyFrom = i;
    dirtyCount = Math.min(N, dirtyCount + 1);
  }
  histTime += steps / RATE;
  phase = (worldTime - histTime) * RATE;
}

// 与着色器中 lampAt 一致
function lampAt(age) {
  const back = Math.max(age * RATE - phase, 0);
  const k = Math.floor(back);
  const f = back - k;
  if (k + 1 >= N) {
    const i = (head - (N - 1)) & (N - 1);
    return { p: [hist[i * 4], hist[i * 4 + 1], hist[i * 4 + 2]], I: 0, col: [0, 0, 0] };
  }
  const i0 = (head - k) & (N - 1);
  const i1 = (head - k - 1) & (N - 1);
  const mix = (o) => hist[i0 * 4 + o] + (hist[i1 * 4 + o] - hist[i0 * 4 + o]) * f;
  const mixC = (o) => hist[(N + i0) * 4 + o] + (hist[(N + i1) * 4 + o] - hist[(N + i0) * 4 + o]) * f;
  return { p: [mix(0), mix(1), mix(2)], I: mix(3), col: [mixC(0), mixC(1), mixC(2)] };
}

// 求 F(age) = |p - L(age)|/c - (age - base) 的前几个零点
function arrivals(p, base, speedOfLight, limit = 3, step = 1 / 90) {
  const W = Math.min(34 / speedOfLight + 0.3, (N - 2) / RATE - base);
  const roots = [];
  let prevA = base;
  let prevF = v3.dist(p, lampAt(base).p) / speedOfLight;
  for (let a = base + step; a <= base + W && roots.length < limit; a += step) {
    const F = v3.dist(p, lampAt(a).p) / speedOfLight - (a - base);
    if ((F <= 0) !== (prevF <= 0)) roots.push(prevA + (prevF / (prevF - F)) * (a - prevA));
    prevF = F;
    prevA = a;
  }
  return roots;
}

// ── GL 资源 ──────────────────────────────────────────
const prog = program(gl, FULLSCREEN_VS, FS, 'late-light');
const histTex = floatTexture(gl, N, 2);

function upload() {
  gl.bindTexture(gl.TEXTURE_2D, histTex);
  if (uploadAll) {
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, 2, gl.RGBA, gl.FLOAT, hist);
    uploadAll = false;
    dirtyCount = 0;
    return;
  }
  if (!dirtyCount) return;
  const runs = dirtyFrom + dirtyCount <= N
    ? [[dirtyFrom, dirtyCount]]
    : [[dirtyFrom, N - dirtyFrom], [0, dirtyCount - (N - dirtyFrom)]];
  for (const [x, w] of runs) {
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, 0, w, 1, gl.RGBA, gl.FLOAT, hist, x * 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, 1, w, 1, gl.RGBA, gl.FLOAT, hist, (N + x) * 4);
  }
  dirtyCount = 0;
}

// ── 相机 ─────────────────────────────────────────────
const cam = { pos: [0, 3, 5.4], target: [0, 2.1, -8], fov: 52, R: [1, 0, 0], U: [0, 1, 0], F: [0, 0, -1] };
const view = { yaw: 0, pitch: 0, dist: 1, yawT: 0, pitchT: 0, distT: 1, hoverX: 0, hoverY: 0, hx: 0, hy: 0, blend: 0 };

function baseCamera() {
  const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  const portrait = clamp((1.15 - aspect) / 0.7, 0, 1);
  return {
    pos: [0, lerp(3.05, 3.6, portrait), lerp(5.5, 7.4, portrait)],
    target: [0, lerp(2.15, 2.0, portrait), -8],
    fov: lerp(50, 74, portrait),
  };
}

function updateCamera(dt) {
  const base = baseCamera();
  view.hx = damp(view.hx, reduced ? 0 : view.hoverX, 2.2, dt);
  view.hy = damp(view.hy, reduced ? 0 : view.hoverY, 2.2, dt);
  view.blend = damp(view.blend, frozen ? 1 : 0, 2.6, dt);
  view.yaw = damp(view.yaw, frozen ? view.yawT : 0, 5, dt);
  view.pitch = damp(view.pitch, frozen ? view.pitchT : 0, 5, dt);
  view.dist = damp(view.dist, frozen ? view.distT : 1, 4, dt);
  const live = v3.add(base.pos, [view.hx * 0.28, -view.hy * 0.14, 0]);
  // 凝固时绕厅堂中心环视
  const off = v3.sub(base.pos, CENTER);
  const r = v3.len(off) * view.dist;
  const yaw0 = Math.atan2(off[0], off[2]);
  const pitch0 = Math.asin(off[1] / v3.len(off));
  const yaw = yaw0 + view.yaw;
  const pitch = clamp(pitch0 + view.pitch, -0.05, 1.42);
  const orb = [
    CENTER[0] + r * Math.cos(pitch) * Math.sin(yaw),
    CENTER[1] + r * Math.sin(pitch),
    CENTER[2] + r * Math.cos(pitch) * Math.cos(yaw),
  ];
  const pos = v3.lerp(live, orb, view.blend);
  pos[1] = Math.max(pos[1], 0.45);
  cam.pos = pos;
  cam.target = v3.lerp(base.target, CENTER, view.blend * 0.85);
  cam.fov = base.fov;
  cam.F = v3.norm(v3.sub(cam.target, cam.pos));
  cam.R = v3.norm(v3.cross(cam.F, [0, 1, 0]));
  cam.U = v3.cross(cam.R, cam.F);
}

const tanHalf = () => Math.tan((cam.fov * Math.PI) / 360);

function rayFrom(px, py) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const u = (2 * px - w) / h;
  const v = (h - 2 * py) / h;
  const t = tanHalf();
  return v3.norm(v3.add(cam.F, v3.add(v3.scale(cam.R, u * t), v3.scale(cam.U, v * t))));
}

function project(p) {
  const q = v3.sub(p, cam.pos);
  const z = v3.dot(q, cam.F);
  if (z <= 0.05) return null;
  const t = tanHalf();
  const u = v3.dot(q, cam.R) / (z * t);
  const v = v3.dot(q, cam.U) / (z * t);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  return { x: (u * h + w) / 2, y: (h - v * h) / 2, z, scale: h / (2 * z * t) };
}

// 指针 → 灯应在的地面位置（灯悬在指尖上方）
function floorTarget(px, py) {
  const d = rayFrom(px, py);
  const t = d[1] < -0.012 ? -cam.pos[1] / d[1] : 60;
  const p = v3.madd(cam.pos, d, t);
  return [clamp(p[0], -5.9, 5.9), lampHeight, clamp(p[2], -20.8, 2.6)];
}

// 别让灯钻进实体（否则整间屋子会突然熄灭）
function pushOut(p) {
  const q = [...p];
  for (let i = 0; i < 6; i++) {
    const d = sceneSDF(...q);
    if (d >= 0.28) break;
    const n = normalAt(q);
    q[0] += n[0] * (0.3 - d);
    q[1] += n[1] * (0.3 - d);
    q[2] += n[2] * (0.3 - d);
  }
  return q;
}

// ── 动作 ─────────────────────────────────────────────
const bells = createBells();
let soundOn = false;

function scheduleArrivals(origin, gain, octave = 0) {
  for (const r of RESONATORS) {
    const d = v3.dist(origin, r.pos);
    const t = worldTime + d / c + (eyeDelay ? v3.dist(r.pos, cam.pos) / c : 0);
    events.push({ t, note: r.note + octave, gain: gain / (1 + d * 0.13), pan: (r.pos[0] - cam.pos[0]) / 6 });
  }
  events.sort((a, b) => a.t - b.t);
  if (events.length > 400) events.length = 400;
}

function flashAt(pos) {
  const p = pushOut(pos);
  const col = colorAt(worldTime).map((x) => lerp(x, 1, 0.35));
  flashes.push({ pos: p, t0: worldTime, color: col, energy: 1.35 });
  if (flashes.length > 12) flashes.shift();
  scheduleArrivals(p, 0.85);
  if (!seen.flash) { seen.flash = true; say('闪光正在房间里赶路。光速调慢些，看得更清楚。', 5); }
}

function flashFromPointer(px, py) {
  const d = rayFrom(px, py);
  const hit = raycast(cam.pos, d, 40);
  let p;
  if (hit) {
    const n = normalAt(hit.p);
    p = v3.madd(v3.madd(hit.p, n, 0.55), d, -0.35);
  } else {
    p = v3.madd(cam.pos, d, 10);
  }
  p[0] = clamp(p[0], -6.6, 6.6);
  p[1] = clamp(p[1], 0.25, 7.0);
  p[2] = clamp(p[2], -22.5, 4);
  flashAt(p);
}

function setLamp(on, byUser = false) {
  if (byUser) introLit = true;
  if (on === lampOn) return;
  lampOn = on;
  $('b-lamp').textContent = on ? '灯 亮' : '灯 灭';
  $('b-lamp').setAttribute('aria-pressed', String(on));
  scheduleArrivals(lamp.pos, on ? 0.45 : 0.3, on ? 0 : -12);
  if (!on && introDone && !seen.off) { seen.off = true; say('黑暗也在赶路：它从灯的位置向外扩散。', 5); }
}

function setFrozen(v) {
  frozen = v;
  if (v) { view.yawT = 0.62; view.pitchT = 0.46; view.distT = 1.38; }
  document.body.classList.toggle('frozen', v);
  $('b-freeze').textContent = v ? '继续' : '凝固';
  $('b-freeze').setAttribute('aria-pressed', String(v));
  if (v && !seen.freeze) { seen.freeze = true; say(touch ? '时间停住了。单指拖动，绕到光的侧面看。' : '时间停住了。拖动环视，滚轮远近。', 6); }
}

function setEye(v) {
  eyeDelay = v ? 1 : 0;
  $('b-eye').setAttribute('aria-pressed', String(v));
  say(v ? '现在连"物体到眼睛"的路程也要时间：你看见的灯，在它刚刚离开的地方。' : '只计算灯到物体的路程。', 5);
}

async function setSound(v) {
  soundOn = v;
  $('b-sound').setAttribute('aria-pressed', String(v));
  $('b-sound').textContent = v ? '声 开' : '声 关';
  if (v) { await bells.enable(); say('光的前沿碰到柱、球、环时，会敲响它们。', 4); } else bells.disable();
}

function setC(v) {
  cTarget = clamp(v, C_MIN, C_MAX);
  const s = Math.log(cTarget / C_MIN) / Math.log(C_MAX / C_MIN);
  $('speed').value = String(Math.round(s * 1000));
}

function reset() {
  worldTime = 0;
  lampOn = true;
  setLamp(false);
  events = [];
  flashes = [];
  waves = [];
  waveClock = 0;
  lamp.pos = [...LAMP_HOME];
  lamp.target = [...LAMP_HOME];
  lamp.prev = [...LAMP_HOME];
  lampHeight = LAMP_HOME[1];
  resetHistory();
  setFrozen(false);
  setEye(false);
  setC(C_DEFAULT);
  c = C_DEFAULT;
  introDone = false;
  introLit = false;
  Object.keys(seen).forEach((k) => (seen[k] = false));
  say('这间厅堂里，光每秒只走 3 米。', 4.5);
}

// ── 提示 ─────────────────────────────────────────────
let hintTimer = 0;
function say(text, seconds = 4) {
  const el = $('hint');
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => el.classList.remove('on'), seconds * 1000);
}

let introLit = false;
function intro() {
  if (introDone) return;
  if (!introLit && worldTime > (reduced ? 0.05 : 1.1)) {
    introLit = true;
    if (!lampOn) setLamp(true);
  }
  if (worldTime > 7.5) {
    introDone = true;
    if (!seen.drag) say(touch ? '拖动地面移灯 · 点按任意处闪一下' : '拖动地面移灯 · 点击任意处闪一下 · 滚轮调灯高', 7);
  }
}

// ── 输入 ─────────────────────────────────────────────
let dragMode = null;
let probePoint = null;

trackPointers(canvas, {
  down(s, all) {
    if (all.size === 2) { dragMode = 'height'; return; }
    dragMode = frozen ? 'orbit' : s.button === 2 ? 'height' : 'lamp';
  },
  move(s, all) {
    if (!s.moved) return;
    if (dragMode === 'orbit') {
      view.yawT = clamp(view.yawT - s.dx * 0.005, -2.2, 2.2);
      view.pitchT = clamp(view.pitchT + s.dy * 0.004, -0.15, 1.35);
    } else if (dragMode === 'height') {
      lampHeight = clamp(lampHeight - s.dy * 0.012 / (all.size || 1), 0.35, 5.6);
      lamp.target[1] = lampHeight;
    } else if (dragMode === 'lamp') {
      lamp.target = floorTarget(s.x, s.y);
      probePoint = null;
      if (!lampOn) setLamp(true);
      if (!seen.drag) { seen.drag = true; say('墙上的颜色是过去：越远的地方，停在越早的时刻。', 5.5); }
    }
  },
  up() { dragMode = null; },
  tap(s) {
    if (frozen) return;
    flashFromPointer(s.x, s.y);
  },
  longPress(s) { probePoint = { x: s.x, y: s.y, until: performance.now() + 3500 }; },
  hover(p) {
    view.hoverX = (p.x / p.w) * 2 - 1;
    view.hoverY = (p.y / p.h) * 2 - 1;
    if (p.type === 'mouse') probePoint = { x: p.x, y: p.y, until: Infinity };
  },
  leave() { probePoint = null; view.hoverX = 0; view.hoverY = 0; },
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (frozen) view.distT = clamp(view.distT * Math.exp(e.deltaY * 0.001), 0.5, 1.9);
  else {
    lampHeight = clamp(lampHeight - e.deltaY * 0.004, 0.35, 5.6);
    lamp.target[1] = lampHeight;
  }
}, { passive: false });

$('speed').addEventListener('input', (e) => {
  const s = e.target.value / 1000;
  cTarget = C_MIN * Math.pow(C_MAX / C_MIN, s);
});
$('b-lamp').addEventListener('click', () => setLamp(!lampOn, true));
$('b-flash').addEventListener('click', () => flashAt([lamp.pos[0], lamp.pos[1], lamp.pos[2]]));
$('b-freeze').addEventListener('click', () => setFrozen(!frozen));
$('b-eye').addEventListener('click', () => setEye(!eyeDelay));
$('b-sound').addEventListener('click', () => setSound(!soundOn));
$('b-reset').addEventListener('click', reset);

window.addEventListener('keydown', (e) => {
  const onControl = e.target.matches?.('button, input, a');
  const step = e.shiftKey ? 1.4 : 0.45;
  const move = (dx, dz) => {
    lamp.target = [clamp(lamp.target[0] + dx, -5.9, 5.9), lampHeight, clamp(lamp.target[2] + dz, -20.8, 2.6)];
    if (!lampOn) setLamp(true);
  };
  if (e.key === 'Escape') { location.href = '../../'; return; }
  if (e.target.matches?.('input')) return;
  switch (e.key) {
    case 'ArrowLeft': move(-step, 0); break;
    case 'ArrowRight': move(step, 0); break;
    case 'ArrowUp': move(0, -step); break;
    case 'ArrowDown': move(0, step); break;
    case 'PageUp': lampHeight = clamp(lampHeight + 0.3, 0.35, 5.6); lamp.target[1] = lampHeight; break;
    case 'PageDown': lampHeight = clamp(lampHeight - 0.3, 0.35, 5.6); lamp.target[1] = lampHeight; break;
    case ' ': if (onControl) return; setLamp(!lampOn, true); break;
    case 'Enter': if (onControl) return; flashAt([...lamp.pos]); break;
    case 'f': case 'F': setFrozen(!frozen); break;
    case 'e': case 'E': setEye(!eyeDelay); break;
    case 's': case 'S': setSound(!soundOn); break;
    case 'r': case 'R': reset(); break;
    case '[': setC(cTarget / 1.25); break;
    case ']': setC(cTarget * 1.25); break;
    default: return;
  }
  e.preventDefault();
});

// ── 叠加层：灯的手柄、时间尺、读光龄 ───────────────────
const handLine = $('hand-line');
const handFloor = $('hand-floor');
const handRing = $('hand-ring');

function drawHand() {
  const p = project(lamp.pos);
  const f = project([lamp.pos[0], 0.01, lamp.pos[2]]);
  const vis = p && f && view.blend < 0.5;
  for (const el of [handLine, handFloor, handRing]) el.style.display = vis ? '' : 'none';
  if (!vis) return;
  handLine.setAttribute('x1', p.x);
  handLine.setAttribute('y1', p.y + 12);
  handLine.setAttribute('x2', f.x);
  handLine.setAttribute('y2', f.y);
  handFloor.setAttribute('cx', f.x);
  handFloor.setAttribute('cy', f.y);
  const r = 0.3 * f.scale;
  handFloor.setAttribute('rx', r);
  handFloor.setAttribute('ry', r * clamp(cam.pos[1] / Math.max(1, f.z), 0.08, 0.6));
  handRing.setAttribute('cx', p.x);
  handRing.setAttribute('cy', p.y);
  handRing.setAttribute('r', lampOn && !eyeDelay ? 13 : 9);
  handRing.style.opacity = dragMode === 'lamp' || !lampOn || eyeDelay ? 1 : 0.35;
}

const ruler = $('ruler');
const rctx = ruler.getContext('2d');
let probeDistance = null;

function drawRuler() {
  const W = ruler.width;
  const H = ruler.height;
  rctx.clearRect(0, 0, W, H);
  rctx.fillStyle = 'rgba(235,228,216,0.07)';
  rctx.fillRect(0, H * 0.25, W, H * 0.5);
  const step = 4;
  for (let x = 0; x < W; x += step) {
    const d = (x / W) * 24;
    const s = lampAt(d / c);
    if (s.I <= 0.01) continue;
    const [r, g, b] = s.col.map((v) => Math.round(255 * Math.pow(clamp(v, 0, 1), 0.4545)));
    rctx.fillStyle = `rgb(${r},${g},${b})`;
    rctx.globalAlpha = clamp(s.I / 2.2, 0, 1) * (1 - 0.45 * (d / 24));
    rctx.fillRect(x, H * 0.25, step + 0.5, H * 0.5);
  }
  rctx.globalAlpha = 1;
  for (const f of flashes) {
    const d = c * (worldTime - f.t0);
    if (d > 24) continue;
    const x = (d / 24) * W;
    const [r, g, b] = f.color.map((v) => Math.round(255 * Math.pow(clamp(v, 0, 1), 0.4545)));
    rctx.fillStyle = `rgb(${r},${g},${b})`;
    rctx.fillRect(x - 3, 0, 6, H);
  }
  if (probeDistance !== null && probeDistance <= 24) {
    const x = (probeDistance / 24) * W;
    rctx.fillStyle = '#fff';
    rctx.beginPath();
    rctx.moveTo(x - 9, 0);
    rctx.lineTo(x + 9, 0);
    rctx.lineTo(x, H * 0.25);
    rctx.fill();
  }
}

const probeEl = $('probe');
let probeClock = 0;
let probeSuppressedByHint = false;

function updateProbe() {
  if (!probePoint || dragMode || performance.now() > probePoint.until) {
    probeEl.style.transform = 'translate(-300px,-300px)';
    probeDistance = null;
    return;
  }
  const d = rayFrom(probePoint.x, probePoint.y);
  const hit = raycast(cam.pos, d, 40);
  if (!hit) { probeEl.style.transform = 'translate(-300px,-300px)'; probeDistance = null; return; }
  const base = eyeDelay ? hit.t / c : 0;
  const roots = arrivals(hit.p, base, c, 3);
  let html;
  probeDistance = null;
  if (!roots.length) html = '灯光还没到过这里';
  else {
    const s = lampAt(roots[0]);
    const age = roots[0];
    probeDistance = c * (age - base);
    if (s.I <= 0.05) html = `<i style="background:#000;border:1px solid #776"></i>抵达这里的是 <span class="num">${age.toFixed(1)}</span> 秒前的黑暗`;
    else {
      const rgb = s.col.map((v) => Math.round(255 * Math.pow(clamp(v, 0, 1), 0.4545))).join(',');
      html = `<i style="background:rgb(${rgb})"></i>这里的光发于 <span class="num">${age.toFixed(1)}</span> 秒前`;
      if (roots.length > 1) html += `（另有 ${roots.length - 1} 束同时抵达）`;
    }
  }
  probeEl.innerHTML = html;
  const w = canvas.clientWidth;
  const x = Math.min(probePoint.x, w - probeEl.offsetWidth - 8);
  probeEl.style.transform = `translate(${x}px, ${probePoint.y + 8}px)`;
}

// ── 主循环 ───────────────────────────────────────────
const quality = adaptiveScale({
  initial: touch ? 0.66 : 0.85,
  min: 0.4,
  max: touch ? 0.85 : 1,
  budgetMs: 19,
});

function resize() {
  fitCanvas(canvas, { maxDpr: touch ? 1.5 : 1.25, maxPixels: 1.5e6, scale: quality.value });
}

function uniforms() {
  prog.use();
  prog.tex('uHist', histTex);
  prog.i('uHead', head);
  prog.i('uCount', N);
  prog.f('uPhase', phase);
  prog.f('uRes', canvas.width, canvas.height);
  prog.v('uCamPos', cam.pos);
  prog.v('uCamR', cam.R);
  prog.v('uCamU', cam.U);
  prog.v('uCamF', cam.F);
  prog.f('uTanFov', tanHalf());
  prog.f('uC', c);
  prog.f('uEye', eyeDelay);
  prog.f('uScan', scan ? 1 : 0);
  prog.f('uVmax', maxSpeed);
  prog.f('uFill', fill);
  prog.f('uFast', Math.min(fastFrom, 1e4), fastTo);
  prog.f('uSigma', SIGMA * clamp(Math.sqrt(3 / c), 0.35, 1.4));
  prog.f('uFrame', frameCount);
  prog.f('uExposure', 1.0);

  const P = new Float32Array(48);
  const C = new Float32Array(48);
  flashes.forEach((f, i) => {
    P.set([...f.pos, worldTime - f.t0], i * 4);
    C.set([...f.color, f.energy], i * 4);
  });
  const WP = new Float32Array(96);
  const WC = new Float32Array(72);
  waves.forEach((w, i) => {
    WP.set([...w.pos, worldTime - w.t0], i * 4);
    WC.set(w.color, i * 3);
  });
  prog.i('uWaveN', waves.length);
  prog.arr('uWave', WP, 4);
  prog.arr('uWaveC', WC, 3);
  prog.i('uFlashN', flashes.length);
  prog.arr('uFlashP', P, 4);
  prog.arr('uFlashC', C, 4);

  // 漫反射的"回响"：用几米之后的历史光近似多次反射
  const amb = [0, 0, 0];
  let wsum = 0;
  for (let i = 0; i < 14; i++) {
    const s = lampAt((5 + i * 1.7) / c);
    const w = Math.exp(-i / 6);
    for (let j = 0; j < 3; j++) amb[j] += s.col[j] * (s.I / 2.2) * w;
    wsum += w;
  }
  for (let j = 0; j < 3; j++) amb[j] = (amb[j] / wsum) * 0.11;
  for (const f of flashes) {
    const x = (c * (worldTime - f.t0) - 15) / 8;
    const e = Math.exp(-x * x) * 0.035;
    for (let j = 0; j < 3; j++) amb[j] += f.color[j] * e;
  }
  // 凝固后从厅外看模型时，给结构一层极淡的轮廓光，否则熄灯时读不出空间
  for (let j = 0; j < 3; j++) amb[j] += view.blend * [0.012, 0.013, 0.017][j];
  prog.v('uAmbient', amb);

  // 灯的影像（"眼也等光"时可能不止一个）
  const glyph = new Float32Array(16);
  const gcol = new Float32Array(12);
  let n = 0;
  const push = (p, I, col) => {
    if (n >= 4 || I <= 0.01) return;
    glyph.set([...p, I / 2.2], n * 4);
    gcol.set(col.map((v) => lerp(v, 1, 0.45)), n * 3);
    n++;
  };
  if (!eyeDelay) push(lamp.pos, lampIntensity(), colorAt(worldTime));
  else {
    for (const a of arrivals(cam.pos, 0, c, 3, 1 / 120)) {
      const s = lampAt(a);
      push(s.p, s.I, s.col);
    }
  }
  prog.i('uGlyphN', n);
  prog.arr('uGlyph', glyph, 4);
  prog.arr('uGlyphC', gcol, 3);
}

function updateSuperluminal() {
  const W = Math.min(N - 1, Math.ceil((34 / c + 0.3) * RATE));
  let m = 0;
  let from = 1e9;
  let to = 0;
  for (let k = 0; k < W; k++) {
    const v = speeds[(head - k) & (N - 1)];
    m = Math.max(m, v);
    if (v > c * 0.62) {
      from = Math.min(from, k / RATE);
      to = Math.max(to, (k + 1) / RATE);
    }
  }
  maxSpeed = m;
  fastFrom = from;
  fastTo = to;
  const wasScan = scan;
  scan = m > c * (scan ? 0.62 : 0.72);
  if (scan && !wasScan && m > c * 1.05 && introDone && !seen.faster) {
    seen.faster = true;
    say('你比光走得快了：叠在一起的亮边，是光的冲击锥。', 5.5);
  }
}

function step(dt) {
  const prevTime = worldTime;
  if (!frozen) worldTime += dt;
  c = Math.exp(damp(Math.log(c), Math.log(cTarget), 5, dt));
  $('c-value').textContent = c < 10 ? c.toFixed(1) : c.toFixed(0);
  if (!frozen) {
    lamp.prev = [...lamp.pos];
    const k = 1 - Math.exp(-dt * 18);
    let next = v3.lerp(lamp.pos, lamp.target, k);
    const hop = v3.dist(next, lamp.pos);
    const limit = Math.max(9, 3.6 * c) * dt;   // 提灯的手速上限：最快约 3.6 倍光速
    if (hop > limit) next = v3.lerp(lamp.pos, next, limit / hop);
    lamp.pos = pushOut(next);
    intro();
    record(prevTime);
    flashes = flashes.filter((f) => (worldTime - f.t0) * c < 60 || worldTime - f.t0 < 4);
    waves = waves.filter((w) => (worldTime - w.t0) * c < 28);
    while (events.length && events[0].t <= worldTime) {
      const e = events.shift();
      if (soundOn) bells.play(e.note, e.gain, e.pan);
    }
  }
  updateSuperluminal();
}

let rulerClock = 0;
const loop = createLoop((dt) => {
  frameCount++;
  quality.sample(dt * 1000);
  resize();
  updateCamera(dt);
  step(dt);
  fill = damp(fill, scan ? 1 : 0, scan ? 6 : 0.8, dt);
  upload();
  gl.viewport(0, 0, canvas.width, canvas.height);
  uniforms();
  fullscreen(gl);
  drawHand();
  rulerClock += dt;
  if (rulerClock > 1 / 30) { rulerClock = 0; drawRuler(); }
  probeClock += dt;
  if (probeClock > 1 / 15) { probeClock = 0; updateProbe(); }
});

canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); console.warn('webgl context lost'); loop.stop(); });
canvas.addEventListener('webglcontextrestored', () => location.reload());
bindAudioLifecycle({ pause: () => bells.disable(), unpause: () => { if (soundOn) bells.enable(); } });

resetHistory();
setC(C_DEFAULT);
say('这间厅堂里，光每秒只走 3 米。', 4.5);
loop.start();

// 供自动化检查使用
window.__work = {
  ready: true,
  stats: () => ({ ...loop.stats(), scale: quality.value, width: canvas.width, height: canvas.height }),
  state: () => ({
    worldTime: +worldTime.toFixed(2), c: +c.toFixed(2), lampOn, frozen, eyeDelay,
    flashes: flashes.length, scan, maxSpeed: +maxSpeed.toFixed(2), lamp: lamp.pos.map((x) => +x.toFixed(2)),
  }),
  flash: (x, y, z) => flashAt([x, y, z]),
  setC,
  setLamp,
  setFrozen,
  arrivalAt: (x, y, z) => arrivals([x, y, z], 0, c, 3),
};
