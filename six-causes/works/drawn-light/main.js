// 《引光》：只编辑结果（纸上的光），玻璃这个"原因"由后台线程实时求出。
import { createGL } from '../../shared/gl.js';
import { createLoop, fitCanvas, prefersReducedMotion, isTouchPrimary, explainUnsupported, bindAudioLifecycle } from '../../shared/stage.js';
import { trackPointers } from '../../shared/pointer.js';
import { m4, v3, clamp, damp, lerp } from '../../shared/math.js';
import { createRenderer, insetCamera, N, LENS_Z, RELIEF } from './render.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const gl = createGL(canvas, { antialias: true });
if (!gl || !gl.getExtension('OES_texture_float_linear')) {
  explainUnsupported('这件作品需要支持浮点纹理过滤的 WebGL 2。请换用较新版本的浏览器。');
  throw new Error('unsupported');
}
const reduced = prefersReducedMotion();
const touch = isTouchPrimary();
const renderer = createRenderer(gl, touch ? { mesh: 360, fbo: 768 } : { mesh: 512, fbo: 1024 });

// ── 墨稿（目标） ─────────────────────────────────────
const ink = document.createElement('canvas');
ink.width = ink.height = N;
const ictx = ink.getContext('2d', { willReadFrequently: true });
ictx.fillStyle = '#000';
ictx.fillRect(0, 0, N, N);
let inkDirty = false;
let inkClock = 0;
const BRUSH = [4.5, 9, 17];
let brush = 1;
let tool = 'draw';

function stroke(a, b, { erase = tool === 'erase', width = BRUSH[brush] } = {}) {
  ictx.strokeStyle = erase ? '#000' : '#fff';
  ictx.lineWidth = erase ? width * 2.2 : width;
  ictx.lineCap = 'round';
  ictx.lineJoin = 'round';
  ictx.beginPath();
  ictx.moveTo(a[0] * N, (1 - a[1]) * N);
  ictx.lineTo(b[0] * N, (1 - b[1]) * N + 0.01);
  ictx.stroke();
  inkDirty = true;
}

function sendInk() {
  const data = ictx.getImageData(0, 0, N, N).data;
  const out = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) {
    const row = (N - 1 - j) * N;           // 求解器的 y 向上
    for (let i = 0; i < N; i++) out[j * N + i] = data[(row + i) * 4];
  }
  worker.postMessage({ type: 'ink', ink: out, base: 0.22 }, [out.buffer]);
  renderer.setInk(ink);
  inkDirty = false;
}

// ── 求解线程 ─────────────────────────────────────────
const worker = new Worker(new URL('./solver-worker.js', import.meta.url), { type: 'module' });
let field = null;
let solverErr = 0;
let settled = true;
let reliefPct = 0;
let lastSlope = 0;
let ready = false;
worker.onmessage = (e) => {
  const m = e.data;
  if (m.type === 'ready') { ready = true; return; }
  if (m.type === 'settled') { settled = true; updateReadout(); return; }
  if (m.type === 'field') {
    settled = false;
    if (field) worker.postMessage({ type: 'recycle', field }, [field.buffer]);
    field = m.field;
    solverErr = m.err;
    renderer.setField(field);
    let lo = Infinity, hi = -Infinity, slope = 0;
    for (let k = 0; k < field.length; k += 4 * 7) {
      lo = Math.min(lo, field[k + 2]);
      hi = Math.max(hi, field[k + 2]);
      slope = Math.max(slope, Math.hypot(field[k], field[k + 1]));
    }
    reliefPct = (hi - lo) * RELIEF * 100;
    lastSlope = slope;
  }
};
worker.onerror = (e) => {
  console.error('solver worker', e.message);
  say('求解线程启动失败，请换用较新版本的浏览器。', 10);
};

function updateReadout() {
  $('relief').textContent = reliefPct.toFixed(2);
  $('err').textContent = solverErr.toFixed(3);
  const s = reliefPct < 0.05 ? '玻璃平整' : settled ? '已成形' : '正在弯曲…';
  if ($('status').textContent !== s) $('status').textContent = s;
}

// ── 视角 ─────────────────────────────────────────────
const insetEl = $('inset');
const view = { bench: 0, benchTarget: 0, yaw: 1.05, pitch: 0.24, insetYaw: 0.34, insetPitch: 0.32, iyT: 0.34, ipT: 0.32 };
let distance = 1;
let distanceTarget = 1;

function layout() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const portrait = h > w * 1.05;
  return { w, h, portrait };
}

function camera() {
  const { w, h, portrait } = layout();
  const aspect = w / h;
  const fov = (34 * Math.PI) / 180;
  const t = Math.tan(fov / 2);
  // 画图视角：纸占画面主体
  let dist, target;
  if (portrait) {
    // 纸放在标题与玻璃片之间的空档里
    const top = 150;
    const bottom = insetEl.getBoundingClientRect().top - 34;
    const avail = Math.max(200, bottom - top);
    dist = Math.max((1.12 * h) / (avail * 2 * t), 1.12 / (2 * t * aspect * 0.94));
    const ndcY = 1 - (2 * (top + avail / 2)) / h;
    target = [0, -ndcY * dist * t, 0];
  } else if (h < 520) {
    // 横屏矮屏：纸留在工具栏上方
    const avail = h - 64;
    dist = (1.12 * h) / (avail * 2 * t);
    const ndcY = 1 - (2 * (10 + avail / 2)) / h;
    target = [-0.12 * aspect, -ndcY * dist * t, 0];
  } else {
    dist = 0.56 / (0.81 * t);
    target = [-Math.min(0.36, 0.15 * aspect), -0.035, 0];
  }
  const drawEye = v3.add(target, [0, -0.08 * dist, dist]);
  // 光路视角：从侧面看太阳 → 玻璃 → 纸
  const center = [0, 0, 0.5];
  const r = portrait ? 3.4 / Math.max(aspect, 0.45) * 0.9 : 3.25;
  const cp = Math.cos(view.pitch);
  const benchEye = [center[0] + r * cp * Math.sin(view.yaw), center[1] + r * Math.sin(view.pitch), center[2] + r * cp * Math.cos(view.yaw)];
  const b = view.bench;
  const s = b * b * (3 - 2 * b);
  const eye = v3.lerp(drawEye, benchEye, s);
  const tgt = v3.lerp(target, center, s);
  const viewM = m4.lookAt(eye, tgt, [0, 1, 0]);
  const proj = m4.perspective(fov, aspect, 0.05, 30);
  return { eye, target: tgt, viewProj: m4.multiply(proj, viewM), fov, aspect };
}

let cam = null;

// 指针 → 纸面坐标 [0,1]
function paperPoint(px, py) {
  const { w, h } = layout();
  const inv = m4.invert(cam.viewProj);
  const nx = (px / w) * 2 - 1;
  const ny = 1 - (py / h) * 2;
  const a = m4.transformPoint(inv, [nx, ny, -1]);
  const b = m4.transformPoint(inv, [nx, ny, 1]);
  const d = v3.sub(b, a);
  if (Math.abs(d[2]) < 1e-6) return null;
  const t = -a[2] / d[2];
  if (t < 0) return null;
  const p = v3.madd(a, d, t);
  return [p[0] + 0.5, p[1] + 0.5];
}

// ── 观察片 ───────────────────────────────────────────
function insetRect() {
  const r = insetEl.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}
function inInset(x, y) {
  const r = insetRect();
  return view.bench < 0.5 && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
// 指针 → 玻璃片上的位置
function lensPoint(x, y) {
  const r = insetRect();
  const c = insetCamera(view.insetYaw, view.insetPitch, r.w / r.h);
  const inv = m4.invert(c.viewProj);
  const nx = ((x - r.x) / r.w) * 2 - 1;
  const ny = 1 - ((y - r.y) / r.h) * 2;
  const a = m4.transformPoint(inv, [nx, ny, -1]);
  const b = m4.transformPoint(inv, [nx, ny, 1]);
  const d = v3.sub(b, a);
  const t = -a[2] / d[2];
  const p = v3.madd(a, d, t);
  const u = p[0] + 0.5, v = p[1] + 0.5;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? [u, v] : null;
}

let pressing = null;
let pressClock = 0;
let pressDepth = 0;
function press(dt) {
  if (!pressing) return;
  pressDepth = Math.min(1, pressDepth + dt * 2.6);
  pressClock += dt;
  if (pressClock < 0.033) return;
  pressClock = 0;
  worker.postMessage({ type: 'press', x: pressing[0], y: pressing[1], radius: 0.085, depth: pressDepth });
  if (!seen.press) { seen.press = true; say('玻璃被按凹了：凹处把光推开。松手，它自己长回去。', 5); }
}
function releasePress() {
  if (!pressing) return;
  pressing = null;
  pressDepth = 0;
  worker.postMessage({ type: 'release' });
}

// ── 示例笔画 ─────────────────────────────────────────
const bez = (p0, p1, p2, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n;
  const a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t;
  return [a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]];
});
// 坐标为纸面 [0,1]，y 向上
const PRESETS = {
  moon() {
    const outer = Array.from({ length: 41 }, (_, i) => {
      const a = (0.38 + (i / 40) * 1.32) * Math.PI;
      return [0.47 + 0.23 * Math.cos(a), 0.5 + 0.23 * Math.sin(a)];
    });
    const tip0 = outer[0], tip1 = outer[outer.length - 1];
    const inner = bez(tip1, [0.36, 0.47], tip0, 40);
    const strokes = [{ pts: outer, w: 8 }, { pts: inner, w: 8 }];
    // 月身用细笔排线填实
    for (let k = 1; k < 10; k++) {
      const s = k / 10;
      const line = outer.map((p, i) => {
        const q = inner[inner.length - 1 - i];
        return [lerp(p[0], q[0], s), lerp(p[1], q[1], s)];
      });
      strokes.push({ pts: line, w: 9 });
    }
    for (const [x, y, w] of [[0.73, 0.71, 12], [0.79, 0.47, 8], [0.68, 0.31, 10]]) strokes.push({ pts: [[x, y], [x + 0.001, y]], w });
    return strokes;
  },
  light() {
    const s = (pts) => ({ pts, w: 10 });
    return [
      s([[0.5, 0.84], [0.5, 0.56]]),
      s(bez([0.3, 0.78], [0.35, 0.72], [0.39, 0.62])),
      s(bez([0.72, 0.79], [0.66, 0.68], [0.6, 0.62])),
      s([[0.18, 0.53], [0.82, 0.53]]),
      s(bez([0.42, 0.53], [0.4, 0.27], [0.17, 0.16])),
      s([[0.585, 0.53], [0.585, 0.24]]),
      s(bez([0.585, 0.24], [0.59, 0.17], [0.7, 0.17])),
      s([[0.7, 0.17], [0.81, 0.18]]),
      s(bez([0.81, 0.18], [0.84, 0.22], [0.84, 0.31])),
    ];
  },
  swallow() {
    const s = (pts, w = 8) => ({ pts, w });
    return [
      s(bez([0.08, 0.58], [0.25, 0.72], [0.47, 0.53]), 10),
      s(bez([0.08, 0.58], [0.27, 0.6], [0.42, 0.45]), 7),
      s(bez([0.53, 0.55], [0.7, 0.82], [0.93, 0.78]), 10),
      s(bez([0.93, 0.78], [0.74, 0.66], [0.6, 0.47]), 7),
      s(bez([0.47, 0.53], [0.52, 0.66], [0.53, 0.55]), 12),
      s(bez([0.42, 0.45], [0.5, 0.37], [0.55, 0.28]), 10),
      s(bez([0.6, 0.47], [0.57, 0.36], [0.55, 0.28]), 10),
      s(bez([0.55, 0.28], [0.64, 0.2], [0.72, 0.1]), 6),
      s(bez([0.55, 0.28], [0.55, 0.18], [0.52, 0.08]), 6),
      s([[0.5, 0.5], [0.54, 0.38]], 22),
    ];
  },
};

let animation = null;
function playPreset(name) {
  clearInk(false);
  const strokes = PRESETS[name]();
  const segments = [];
  for (const st of strokes) for (let i = 1; i < st.pts.length; i++) segments.push([st.pts[i - 1], st.pts[i], st.w]);
  if (reduced) {
    for (const [a, b, w] of segments) stroke(a, b, { erase: false, width: w });
    return;
  }
  animation = { segments, i: 0, perSecond: segments.length / 1.8, acc: 0 };
}

function stepAnimation(dt) {
  if (!animation) return;
  animation.acc += dt * animation.perSecond;
  while (animation.acc >= 1 && animation.i < animation.segments.length) {
    const [a, b, w] = animation.segments[animation.i++];
    stroke(a, b, { erase: false, width: w });
    animation.acc -= 1;
  }
  if (animation.i >= animation.segments.length) animation = null;
}

function clearInk(resetLens = true) {
  animation = null;
  ictx.fillStyle = '#000';
  ictx.fillRect(0, 0, N, N);
  inkDirty = true;
  if (resetLens) {
    worker.postMessage({ type: 'reset' });
    renderer.setInk(ink);
    inkDirty = false;
  }
}

// ── 提示 ─────────────────────────────────────────────
const seen = { draw: false, distance: false, press: false, bench: false };
let hintTimer = 0;
function say(text, seconds = 4.5) {
  const el = $('hint');
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => el.classList.remove('on'), seconds * 1000);
}

// ── 声音：玻璃在改变时低鸣，成形即静 ──────────────────
let audio = null;
let soundOn = false;
function setSound(v) {
  soundOn = v;
  $('b-sound').setAttribute('aria-pressed', String(v));
  $('b-sound').textContent = v ? '声 开' : '声 关';
  if (v && !audio) {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(ctx.destination);
    const oscs = [[523.25, 1], [784.9, 0.45], [1318.5, 0.18]].map(([f, a]) => {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = a;
      o.connect(g).connect(out);
      o.start();
      return o;
    });
    // 轻微拍频，像湿手指摩擦杯沿
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 3.1;
    const depth = ctx.createGain();
    depth.gain.value = 2.2;
    lfo.connect(depth).connect(oscs[0].frequency);
    lfo.start();
    audio = { ctx, out };
  }
  if (audio) {
    if (v) audio.ctx.resume();
    else audio.ctx.suspend();
  }
}
function updateSound() {
  if (!audio || !soundOn) return;
  const level = settled ? 0 : clamp(Math.sqrt(solverErr) * 0.16, 0, 0.06);
  audio.out.gain.setTargetAtTime(level, audio.ctx.currentTime, 0.12);
}

// ── 动作 ─────────────────────────────────────────────
function setTool(t) {
  tool = t;
  $('t-draw').setAttribute('aria-pressed', String(t === 'draw'));
  $('t-erase').setAttribute('aria-pressed', String(t === 'erase'));
}
function setBrush(i) {
  brush = i;
  document.querySelectorAll('[data-size]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.size === i)));
}
function setDistance(v) {
  distanceTarget = clamp(v, 0, 1.8);
  $('distance').value = String(Math.round(distanceTarget * 1000));
  if (!seen.distance && Math.abs(distanceTarget - 1) > 0.15) {
    seen.distance = true;
    say('只有在设计的距离上，光才拼成你画的样子。', 5);
  }
}
function setBench(v) {
  view.benchTarget = v ? 1 : 0;
  document.body.classList.toggle('bench', v);
  $('b-bench').setAttribute('aria-pressed', String(v));
  $('b-bench').textContent = v ? '回到纸面' : '看光路';
  if (v && !seen.bench) { seen.bench = true; say('平行日光穿过玻璃，被起伏折向各处。拖动可环视。', 6); }
}

$('t-draw').addEventListener('click', () => setTool('draw'));
$('t-erase').addEventListener('click', () => setTool('erase'));
document.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => setBrush(+b.dataset.size)));
document.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => { setBench(false); playPreset(b.dataset.preset); }));
$('b-clear').addEventListener('click', () => { clearInk(); say('熔平了：均匀的光。', 3); });
$('distance').addEventListener('input', (e) => setDistance(e.target.value / 1000));
$('b-bench').addEventListener('click', () => setBench(view.benchTarget < 0.5));
$('b-sound').addEventListener('click', () => setSound(!soundOn));

// ── 指针 ─────────────────────────────────────────────
let mode = null;
let last = null;
trackPointers(canvas, {
  down(s) {
    if (inInset(s.x, s.y)) {
      mode = 'press';
      pressing = lensPoint(s.x, s.y);
      pressClock = 1;
      pressDepth = 0.25;
      return;
    }
    if (view.benchTarget > 0.5) { mode = 'orbit'; return; }
    const p = paperPoint(s.x, s.y);
    if (!p || p[0] < -0.04 || p[0] > 1.04 || p[1] < -0.04 || p[1] > 1.04) { mode = null; return; }
    mode = 'draw';
    animation = null;
    last = p;
    stroke(p, p, { erase: tool === 'erase' || s.button === 2 });
    if (!seen.draw) { seen.draw = true; setTimeout(() => say('看左下角：玻璃正在为你的笔迹改变形状。', 5), 700); }
  },
  move(s) {
    if (mode === 'draw') {
      const p = paperPoint(s.x, s.y);
      if (p) { stroke(last, p, { erase: tool === 'erase' || s.button === 2 }); last = p; }
    } else if (mode === 'press') {
      pressing = lensPoint(s.x, s.y) || pressing;
    } else if (mode === 'orbit') {
      view.yaw = clamp(view.yaw - s.dx * 0.006, -1.45, 1.45);
      view.pitch = clamp(view.pitch + s.dy * 0.005, -0.2, 1.1);
    }
  },
  up() { releasePress(); mode = null; },
  hover(p) {
    const r = insetRect();
    if (inInset(p.x, p.y)) {
      canvas.style.cursor = 'grab';
      view.iyT = 0.34 + ((p.x - r.x) / r.w - 0.5) * 0.7;
      view.ipT = 0.32 - ((p.y - r.y) / r.h - 0.5) * 0.5;
    } else {
      canvas.style.cursor = view.benchTarget > 0.5 ? 'grab' : 'crosshair';
      view.iyT = 0.34;
      view.ipT = 0.32;
    }
  },
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  setDistance(distanceTarget + e.deltaY * 0.0008);
}, { passive: false });

// 键盘笔：方向键移动，空格落笔/抬笔
const pen = { x: 0.5, y: 0.5, down: false, visible: false };
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { location.href = '../../'; return; }
  const onControl = e.target.matches?.('button, input, a');
  if (e.target.matches?.('input')) return;
  const step = e.shiftKey ? 0.06 : 0.02;
  const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
  if (moves[e.key]) {
    pen.visible = true;
    const from = [pen.x, pen.y];
    pen.x = clamp(pen.x + moves[e.key][0], 0.03, 0.97);
    pen.y = clamp(pen.y + moves[e.key][1], 0.03, 0.97);
    if (pen.down) stroke(from, [pen.x, pen.y]);
  } else if (e.key === ' ' && !onControl) {
    pen.visible = true;
    pen.down = !pen.down;
    if (pen.down) stroke([pen.x, pen.y], [pen.x, pen.y]);
    say(pen.down ? '落笔' : '抬笔', 1.2);
  } else if (e.key === '1') playPreset('moon');
  else if (e.key === '2') playPreset('light');
  else if (e.key === '3') playPreset('swallow');
  else if (e.key === 'c' || e.key === 'C') clearInk();
  else if (e.key === 'b' || e.key === 'B') setBench(view.benchTarget < 0.5);
  else if (e.key === 'e' || e.key === 'E') setTool(tool === 'draw' ? 'erase' : 'draw');
  else if (e.key === '[') setDistance(distanceTarget - 0.1);
  else if (e.key === ']') setDistance(distanceTarget + 0.1);
  else return;
  e.preventDefault();
});

// 键盘笔的光标
const cursor = document.createElement('div');
cursor.style.cssText = 'position:fixed;width:14px;height:14px;margin:-7px 0 0 -7px;border:1.5px solid #c9a169;border-radius:50%;pointer-events:none;display:none';
document.body.appendChild(cursor);
function drawCursor() {
  if (!pen.visible || view.bench > 0.5) { cursor.style.display = 'none'; return; }
  const { w, h } = layout();
  const p = m4.transformPoint(cam.viewProj, [pen.x - 0.5, pen.y - 0.5, 0]);
  cursor.style.display = '';
  cursor.style.left = `${((p[0] + 1) / 2) * w}px`;
  cursor.style.top = `${((1 - p[1]) / 2) * h}px`;
  cursor.style.background = pen.down ? 'rgba(201,161,105,.6)' : 'transparent';
}

// ── 主循环 ───────────────────────────────────────────
let readoutClock = 0;
let introTime = 0;
let introDone = false;
let needsDraw = true;

const loop = createLoop((dt) => {
  introTime += dt;
  if (!introDone && introTime > 0.9 && ready) {
    introDone = true;
    playPreset('moon');
    say('示范：画一弯月。看玻璃怎样把光搬过去。', 4.5);
    setTimeout(() => { if (!seen.draw) say('现在轮到你：在纸上画。画的是光要去的地方。', 6); }, 5200);
  }
  if (fitCanvas(canvas, { maxDpr: touch ? 1.75 : 2, maxPixels: 3.2e6 })) needsDraw = true;
  stepAnimation(dt);
  inkClock += dt;
  if (inkDirty && inkClock > 0.06) { inkClock = 0; sendInk(); }
  press(dt);
  view.bench = damp(view.bench, view.benchTarget, reduced ? 20 : 3.2, dt);
  view.insetYaw = damp(view.insetYaw, view.iyT, 5, dt);
  view.insetPitch = damp(view.insetPitch, view.ipT, 5, dt);
  distance = damp(distance, distanceTarget, 7, dt);
  $('d-value').textContent = distance.toFixed(2);
  cam = camera();
  renderer.caustics(Math.abs(distance - distanceTarget) < 1e-3 ? distanceTarget : distance);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0.0627, 0.051, 0.043, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  renderer.scene({ viewProj: cam.viewProj, eye: cam.eye, bench: view.bench });
  if (view.bench < 0.5) {
    const r = insetRect();
    const k = canvas.width / canvas.clientWidth;
    const rect = [Math.round(r.x * k), Math.round(canvas.height - (r.y + r.h) * k), Math.round(r.w * k), Math.round(r.h * k)];
    renderer.inset({ rect, yaw: view.insetYaw, pitch: view.insetPitch });
  }
  drawCursor();
  readoutClock += dt;
  if (readoutClock > 0.15) { readoutClock = 0; updateReadout(); updateSound(); }
});

canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); console.warn('webgl context lost'); loop.stop(); });
canvas.addEventListener('webglcontextrestored', () => location.reload());
bindAudioLifecycle({ pause: () => audio?.ctx.suspend(), unpause: () => { if (soundOn) audio?.ctx.resume(); } });

renderer.setInk(ink);
worker.postMessage({ type: 'reset' });
loop.start();

window.__work = {
  ready: true,
  stats: () => ({ ...loop.stats(), width: canvas.width, height: canvas.height }),
  state: () => ({ err: +solverErr.toFixed(4), settled, reliefPct: +reliefPct.toFixed(3), slope: +lastSlope.toFixed(3), distance: +distance.toFixed(2), bench: +view.bench.toFixed(2), worker: ready }),
  preset: playPreset,
  clear: () => clearInk(),
  setDistance,
  setBench,
  paperToScreen: (x, y) => {
    const { w, h } = layout();
    const p = m4.transformPoint(cam.viewProj, [x - 0.5, y - 0.5, 0]);
    return [((p[0] + 1) / 2) * w, ((1 - p[1]) / 2) * h];
  },
  // 读取焦散纹理与墨稿的相关系数（画面是否真的拼出了目标）
  correlation() {
    const size = renderer.fbo;
    const buf = new Float32Array(size * size * 4);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, renderer.causticFramebuffer());
    gl.readPixels(0, 0, size, size, gl.RGBA, gl.FLOAT, buf);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    const data = ictx.getImageData(0, 0, N, N).data;
    const span = 1.3;
    const xs = [], ys = [];
    for (let j = 4; j < N - 4; j += 2) {
      for (let i = 4; i < N - 4; i += 2) {
        const u = (i + 0.5) / N, v = (j + 0.5) / N;
        // 模糊后的目标
        let t = 0;
        for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) t += data[((N - 1 - (j + a)) * N + i + b) * 4] / 255;
        t = 0.22 + t / 25;
        const px = Math.floor(((u + 0.15) / span) * size), py = Math.floor(((v + 0.15) / span) * size);
        xs.push(t);
        ys.push(buf[(py * size + px) * 4 + 1]);
      }
    }
    const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
    const mx = mean(xs), my = mean(ys);
    let num = 0, dx = 0, dy = 0;
    for (let k = 0; k < xs.length; k++) { num += (xs[k] - mx) * (ys[k] - my); dx += (xs[k] - mx) ** 2; dy += (ys[k] - my) ** 2; }
    return +(num / Math.sqrt(dx * dy)).toFixed(3);
  },
};
