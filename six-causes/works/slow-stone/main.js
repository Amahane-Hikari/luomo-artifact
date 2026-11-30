// 《缓水急石》：同一团物质，缓则为水，急则为石。
import { createLoop, fitCanvas, prefersReducedMotion, isTouchPrimary, explainUnsupported, bindAudioLifecycle } from '../../shared/stage.js';
import { trackPointers } from '../../shared/pointer.js';
import { m4, v3, clamp, damp, lerp, smoothstep } from '../../shared/math.js';
import { createMPM, GRID, MAX_BALLS, PARTICLE_BYTES } from './mpm.js';
import { createRenderer, toWorld, toGrid, SCALE } from './render.js';
import { createSplash } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const reduced = prefersReducedMotion();
const touch = isTouchPrimary();

async function init() {
  if (!navigator.gpu) return null;
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter) return null;
  const device = await adapter.requestDevice();
  return device;
}

const device = await init().catch(() => null);
if (!device) {
  explainUnsupported('《缓水急石》用到 WebGPU 计算（数万颗粒子的物质点法）。当前浏览器不支持。请换用新版 Chrome、Edge，或 Safari 26 以上。本作品没有提供简化版本。');
  throw new Error('no webgpu');
}
let lost = false;
device.lost.then((info) => {
  lost = true;
  console.warn('device lost', info.message);
  if (info.reason !== 'destroyed') explainUnsupported('图形设备中断了。刷新页面重试。');
});
device.addEventListener('uncapturederror', (e) => console.error('webgpu', e.error.message));

const small = Math.min(window.innerWidth, window.innerHeight) < 600;
const COUNT = small || touch ? 38000 : 64000;
const SUBSTEPS = 5;
const DT = 0.13;
const UNITS_PER_SECOND = SUBSTEPS * DT * 60;
const GRAVITY = 0.26;
const SURFACE_G = 3 + (COUNT === 64000 ? 9.6 : 5.8);   // 静置后的液面高度（格）
// 触屏版液层更浅：指头小一些、探得浅一些，避免在指与盆底之间挤出凝实
const PROBE_R = COUNT === 64000 ? 3.0 : 2.5;
const DIP = COUNT === 64000 ? 2.2 : 1.0;
const BALL_R = 3.5;

const mpm = createMPM(device, { count: COUNT });
const format = navigator.gpu.getPreferredCanvasFormat();
const renderer = createRenderer(device, canvas, mpm, format);
const splash = createSplash();
mpm.reset();

// ── 状态 ─────────────────────────────────────────────
let tool = 'finger';
let soundOn = false;
let time = 0;
const view = { yaw: 0.0, yawT: 0.0, pitch: 0.92, pitchT: 0.92 };
const probe = { on: false, pos: [GRID[0] / 2, SURFACE_G + 6, GRID[2] / 2], target: [GRID[0] / 2, SURFACE_G - DIP, GRID[2] / 2], vel: [0, 0, 0], speed: 0, lift: 0, pace: 0 };   // pace：手速（格/秒）
let balls = [];            // {slot, born}
let nextSlot = 0;
let charge = null;         // {x, z, start}
let tilt = 0;              // 倾盆剩余时间
let tiltDir = 0;
let gaugeValue = 0;
const seen = { slow: false, fast: false, ball: false };
const keys = new Set();

// ── 相机 ─────────────────────────────────────────────
let cam = null;
function camera() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const aspect = w / h;
  const portrait = h > w * 1.05;
  const fov = (30 * Math.PI) / 180;
  const half = !portrait && h < 520 ? 1.62 : 1.4;
  const dist = Math.max(half / (Math.tan(fov / 2) * Math.min(aspect, 1.1)), 5.7);
  const target = [0, 0.12, 0.08];
  const cp = Math.cos(view.pitch);
  const eye = [target[0] + dist * cp * Math.sin(view.yaw), target[1] + dist * Math.sin(view.pitch), target[2] + dist * cp * Math.cos(view.yaw)];
  const viewM = m4.lookAt(eye, target, [0, 1, 0]);
  const proj = m4.perspectiveZO(fov, aspect, 0.2, 40);
  const lift = portrait ? 0.08 : h < 520 ? 0.12 : 0.06;
  proj[9] = -lift;
  const viewProj = m4.multiply(proj, viewM);
  return { eye, view: viewM, invView: m4.invert(viewM), viewProj, fov, aspect, lift, w, h };
}

// 指针射线与某一高度平面的交点（网格坐标）
function planeHit(px, py, yGrid) {
  const inv = m4.invert(cam.viewProj);
  const nx = (px / cam.w) * 2 - 1, ny = 1 - (py / cam.h) * 2;
  const a = m4.transformPoint(inv, [nx, ny, 0]);
  const b = m4.transformPoint(inv, [nx, ny, 1]);
  const d = v3.sub(b, a);
  const wy = (yGrid - 3) * SCALE;
  if (Math.abs(d[1]) < 1e-6) return null;
  const t = (wy - a[1]) / d[1];
  if (t < 0) return null;
  return toGrid(v3.madd(a, d, t));
}
const inBasin = (g, margin = 0) => g && g[0] > 2 - margin && g[0] < GRID[0] - 3 + margin && g[2] > 2 - margin && g[2] < GRID[2] - 3 + margin;
const clampBasin = (g, r) => [clamp(g[0], 3 + r * 0.6, GRID[0] - 4 - r * 0.6), g[1], clamp(g[2], 3 + r * 0.6, GRID[2] - 4 - r * 0.6)];

// ── 球 ───────────────────────────────────────────────
const chargeHeight = (seconds) => 1.2 + 16.8 * Math.min(1, seconds / 1.4) ** 1.2;
const impactSpeed = (h) => Math.sqrt(2 * GRAVITY * h);

function dropBall(x, z, h) {
  const slot = nextSlot % MAX_BALLS;
  nextSlot++;
  const pos = clampBasin([x, SURFACE_G + h + BALL_R * 0.6, z], BALL_R);
  const mass = 620;
  mpm.writeBall(slot, pos, BALL_R, [0, 0, 0], mass);
  balls = balls.filter((b) => b.slot !== slot);
  balls.push({ slot, born: time });
  const v = impactSpeed(h);
  gaugeValue = Math.max(gaugeValue, v);
  const delay = Math.sqrt((2 * h) / GRAVITY) / UNITS_PER_SECOND;
  if (soundOn) setTimeout(() => splash.impact(v, (pos[0] / GRID[0] - 0.5) * 1.4), delay * 1000);
  if (!seen.ball) {
    seen.ball = true;
    say(v > 2.4 ? '高处落下：液面在撞击处变成了石头。' : '低处放下：它慢慢陷了进去。按得久一些，落得更高。', 5);
  }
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

// ── 控件 ─────────────────────────────────────────────
function setTool(t) {
  tool = t;
  $('t-finger').setAttribute('aria-pressed', String(t === 'finger'));
  $('t-ball').setAttribute('aria-pressed', String(t === 'ball'));
  if (t === 'ball') say('按住盆中蓄高，松手落下。', 3.5);
}
$('t-finger').addEventListener('click', () => setTool('finger'));
$('t-ball').addEventListener('click', () => setTool('ball'));
function doTilt() {
  tilt = 1.15;
  tiltDir = view.yaw + Math.PI / 2 + (Math.random() > 0.5 ? 0 : Math.PI);
  say('盆一斜，缓流的部分涌过去，撞得急的地方仍是硬的。', 3.5);
}
$('b-tilt').addEventListener('click', doTilt);
$('b-sound').addEventListener('click', async () => {
  soundOn = !soundOn;
  $('b-sound').textContent = soundOn ? '声 开' : '声 关';
  $('b-sound').setAttribute('aria-pressed', String(soundOn));
  if (soundOn) await splash.enable();
  else splash.disable();
});
function reset() {
  mpm.reset();
  balls = [];
  nextSlot = 0;
  probe.on = false;
  charge = null;
  tilt = 0;
}
$('b-reset').addEventListener('click', () => { reset(); say('重新注满。', 2); });

// ── 指针 ─────────────────────────────────────────────
let gesture = null;
trackPointers(canvas, {
  down(s, pointers, e) {
    const hit = planeHit(s.x, s.y, SURFACE_G);
    if (!inBasin(hit, 1)) { gesture = { mode: 'orbit' }; canvas.style.cursor = 'grabbing'; return; }
    const useBall = tool === 'ball' || s.button === 2;
    if (useBall) {
      gesture = { mode: 'ball' };
      charge = { x: hit[0], z: hit[2], start: performance.now() };
    } else {
      gesture = { mode: 'finger', stamp: e.timeStamp };
      probe.on = true;
      probe.pace = 0;
      probe.pos = clampBasin([hit[0], SURFACE_G + PROBE_R + 0.8, hit[2]], PROBE_R);
      probe.target = clampBasin([hit[0], SURFACE_G - DIP, hit[2]], PROBE_R);
      probe.vel = [0, 0, 0];
    }
  },
  move(s, pointers, e) {
    if (!gesture) return;
    if (gesture.mode === 'orbit') {
      view.yawT -= s.dx * 0.006;
      view.pitchT = clamp(view.pitchT + s.dy * 0.004, 0.42, 1.35);
      return;
    }
    const hit = planeHit(s.x, s.y, SURFACE_G);
    if (!hit) return;
    if (gesture.mode === 'ball' && charge) { charge.x = hit[0]; charge.z = hit[2]; }
    else if (gesture.mode === 'finger') {
      const next = clampBasin([hit[0], SURFACE_G - DIP, hit[2]], PROBE_R);
      // 用事件自身的时间戳算手速：页面卡顿时事件会迟到，但时间戳仍是手真正移动的时刻
      const secs = Math.max(8, e.timeStamp - gesture.stamp) / 1000;
      const speed = Math.hypot(next[0] - probe.target[0], next[2] - probe.target[2]) / secs;
      probe.pace = probe.pace * 0.2 + speed * 0.8;
      gesture.stamp = e.timeStamp;
      probe.target = next;
    }
  },
  up() {
    canvas.style.cursor = 'pointer';
    if (gesture?.mode === 'ball' && charge) {
      const h = chargeHeight((performance.now() - charge.start) / 1000);
      dropBall(charge.x, charge.z, h);
      charge = null;
    }
    if (gesture?.mode === 'finger') probe.on = false;
    gesture = null;
  },
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { location.href = '../../'; return; }
  const onButton = e.target.matches?.('button, a');
  if (e.key.startsWith('Arrow')) {
    keys.add(e.key);
    if (!probe.on) {
      probe.on = true;
      probe.pos = [probe.target[0], SURFACE_G + PROBE_R + 0.8, probe.target[2]];
    }
    keys.shift = e.shiftKey;
  } else if (e.key === ' ' && !onButton) {
    if (!charge) charge = { x: probe.target[0], z: probe.target[2], start: performance.now() };
  } else if (e.key === 'q' || e.key === 'Q') setTool('finger');
  else if (e.key === 'w' || e.key === 'W') setTool('ball');
  else if (e.key === 't' || e.key === 'T') doTilt();
  else if (e.key === 'r' || e.key === 'R') reset();
  else return;
  e.preventDefault();
});
window.addEventListener('keyup', (e) => {
  if (e.key.startsWith('Arrow')) {
    keys.delete(e.key);
    if (![...keys].some((k) => k.startsWith?.('Arrow'))) probe.on = false;
  } else if (e.key === ' ' && charge && !gesture) {
    dropBall(charge.x, charge.z, chargeHeight((performance.now() - charge.start) / 1000));
    charge = null;
  }
  keys.shift = e.shiftKey;
});

function keyboardProbe(dt) {
  if (!probe.on || gesture) return;
  probe.pace = keys.shift ? 110 : 12;
  const speed = probe.pace * dt;
  let dx = 0, dz = 0;
  if (keys.has('ArrowLeft')) dx -= speed;
  if (keys.has('ArrowRight')) dx += speed;
  if (keys.has('ArrowUp')) dz -= speed;
  if (keys.has('ArrowDown')) dz += speed;
  probe.target = clampBasin([probe.target[0] + dx, SURFACE_G - DIP, probe.target[2] + dz], PROBE_R);
}

// ── 主循环 ───────────────────────────────────────────
let introTime = 0;
let stage = 0;
let owed = 0;          // 还没模拟的子步数：按经过的时间分配，高刷屏上不会跑得更快

function frame(dt) {
  if (lost) return;
  time += dt;
  introTime += dt;
  view.yaw = damp(view.yaw, view.yawT, 8, dt);
  view.pitch = damp(view.pitch, view.pitchT, 8, dt);
  if (fitCanvas(canvas, { maxDpr: touch ? 1.4 : 1.25, maxPixels: 1.6e6 })) { /* 尺寸变化 */ }
  renderer.resize(canvas.width, canvas.height);
  cam = camera();
  keyboardProbe(dt);

  // 指：跟随目标。速度以格/时间单位计。
  // 每帧按经过的时间分配子步（最多 5 步，卡顿时宁可慢放）；指头最多走"手在这段模拟时间里
  // 走过的距离"。否则一次卡顿会把攒下的位移当成一记猛击，缓搅也凝成石。
  owed = Math.min(owed + dt * 60 * SUBSTEPS, SUBSTEPS);   // 60 帧时每帧 5 步；更慢的设备上是慢动作
  const substeps = Math.max(0, Math.floor(owed + 0.05));
  owed -= substeps;
  const simSeconds = substeps / (SUBSTEPS * 60);
  probe.pace *= Math.pow(0.9, dt * 60);              // 手停下后手速很快归零
  const before = [...probe.pos];
  // 水平跟手要灵敏（猛划就是猛划），垂直入水与提起要轻缓（否则每次触碰都是一记重击）
  const kh = 1 - Math.exp(-26 * simSeconds);
  const kv = 1 - Math.exp(-4 * simSeconds);
  if (probe.on) {
    let sx = (probe.target[0] - probe.pos[0]) * kh;
    let sz = (probe.target[2] - probe.pos[2]) * kh;
    const len = Math.hypot(sx, sz);
    // 慢搅时不比手快（手停下后仍缓缓跟到位）；手本来就快时放开限制，猛划照样是猛划
    const limit = Math.max(probe.pace / 60, 0.12) * (simSeconds * 60) * (1 + 3 * smoothstep(20, 60, probe.pace));
    if (len > limit) { sx *= limit / len; sz *= limit / len; }
    probe.pos = [probe.pos[0] + sx, lerp(probe.pos[1], probe.target[1], kv), probe.pos[2] + sz];
  } else {
    probe.pos = [probe.pos[0], lerp(probe.pos[1], SURFACE_G + 9, kv * 0.8), probe.pos[2]];
  }
  if (substeps) {
    let vel = v3.scale(v3.sub(probe.pos, before), 1 / (substeps * DT));
    const speed = v3.len(vel);
    if (speed > 4.5) vel = v3.scale(vel, 4.5 / speed);
    probe.vel = vel;
  }
  const horizontal = Math.hypot(probe.vel[0], probe.vel[2]);
  probe.speed = damp(probe.speed, probe.on ? horizontal : 0, 14, dt);
  if (probe.on) {
    gaugeValue = Math.max(gaugeValue, probe.speed);
    if (probe.speed > 0.08 && probe.speed < 0.6 && !seen.slow && time > 2) { seen.slow = true; say('缓缓搅动，它是水。现在猛地一划。', 4); }
    if (probe.speed > 2.0 && !seen.fast) { seen.fast = true; say('急了就成石：裂纹里还透着群青。停手，它会化回水。', 5); }
  }
  gaugeValue = damp(gaugeValue, 0, 2.2, dt);
  let shown = gaugeValue;
  if (charge) shown = impactSpeed(chargeHeight((performance.now() - charge.start) / 1000));
  $('needle').style.bottom = `${clamp(shown / 4.0, 0, 1) * 100}%`;
  splash.stir(soundOn && probe.on ? probe.speed : 0);

  // 倾盆
  let gx = 0, gz = 0;
  if (tilt > 0) {
    tilt -= dt;
    const a = Math.sin(Math.min(1, (1.15 - tilt) / 0.5) * Math.PI * 0.5) * (tilt < 0.4 ? tilt / 0.4 : 1) * 0.16;
    gx = Math.cos(tiltDir) * a;
    gz = -Math.sin(tiltDir) * a;
  }

  const nBalls = Math.min(MAX_BALLS, nextSlot);
  mpm.setParams({
    gravity: [gx, -GRAVITY, gz],
    dt: DT,
    probePos: probe.pos,
    probeR: PROBE_R,
    probeVel: probe.vel,
    probeOn: probe.on && probe.pos[1] < SURFACE_G + 3 ? 1 : 0,
    rho0: 3.4,
    stiffness: 7.5,
    viscosity: 0.22,
    mu: 15,
    lambda: 17,
    // 触屏版液层浅，指与盆底之间的挤压会抬高剪切率，阈值相应提高
    jamLo: COUNT === 64000 ? 0.5 : 0.72,
    jamHi: COUNT === 64000 ? 0.98 : 1.3,
    jamDecay: 0.07,
    // 桌面版液层深，单靠剪切率划痕处常只是变稠；撞击凝实的范围放宽，猛划才清楚成石
    reach: COUNT === 64000 ? 6.0 : 2.6,
    nBalls,
    time,
    surface: SURFACE_G - 0.8,
  });

  const encoder = device.createCommandEncoder();
  mpm.step(encoder, substeps, nBalls);

  // 场景里的附加球：指、蓄高中的球与高度线
  const extras = [];
  if (probe.pos[1] < SURFACE_G + 8) {
    const p = toWorld(probe.pos);
    extras.push({ pos: p, r: PROBE_R * SCALE - 0.012, color: [0.025, 0.024, 0.026], kind: 0 });
    for (let k = 0; k <= 16; k++) extras.push({ pos: [p[0], p[1] + PROBE_R * SCALE + k * 0.022, p[2]], r: 0.019, color: [0.03, 0.028, 0.03], kind: 0 });
  }
  if (charge) {
    const h = chargeHeight((performance.now() - charge.start) / 1000);
    const pos = clampBasin([charge.x, SURFACE_G + h + BALL_R * 0.6, charge.z], BALL_R);
    extras.push({ pos: toWorld(pos), r: BALL_R * SCALE - 0.012, color: [0.62, 0.055, 0.018], kind: 0 });
    for (let k = 1; k < 10; k++) {
      const y = SURFACE_G + (h * k) / 10;
      extras.push({ pos: toWorld([pos[0], y, pos[2]]), r: 0.01, color: [0.45, 0.06, 0.03], kind: 1 });
    }
  }

  renderer.render({
    encoder,
    viewProj: cam.viewProj,
    view: cam.view,
    invView: cam.invView,
    eye: cam.eye,
    radius: SCALE * 0.66,
    tanHalf: Math.tan(cam.fov / 2),
    aspect: cam.aspect,
    lift: cam.lift,
    time,
    extras,
  });
  device.queue.submit([encoder.finish()]);

  if (stage === 0 && introTime > 0.8) { stage = 1; say(touch ? '手指在盆里慢慢画圈。' : '按住盆中，慢慢画圈。', 6); }
  if (stage === 1 && introTime > 16 && !seen.ball) { stage = 2; say('换成"球"：按住蓄高，松手落下。', 5); }
}

const loop = createLoop(frame);
loop.start();
bindAudioLifecycle({ pause: () => splash.disable(), unpause: () => { if (soundOn) splash.enable(); } });

// 测试用：读回粒子与球的状态
async function sample() {
  const size = COUNT * PARTICLE_BYTES;
  const staging = device.createBuffer({ size, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
  const ballsStaging = device.createBuffer({ size: MAX_BALLS * 48, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
  const enc = device.createCommandEncoder();
  enc.copyBufferToBuffer(mpm.particles, 0, staging, 0, size);
  enc.copyBufferToBuffer(mpm.balls, 0, ballsStaging, 0, MAX_BALLS * 48);
  device.queue.submit([enc.finish()]);
  await Promise.all([staging.mapAsync(GPUMapMode.READ), ballsStaging.mapAsync(GPUMapMode.READ)]);
  const f = new Float32Array(staging.getMappedRange());
  let jammed = 0, stiff = 0, nan = 0, maxY = 0, sumY = 0, speed = 0;
  for (let i = 0; i < COUNT; i++) {
    const o = i * 32;
    const y = f[o + 1];
    if (!Number.isFinite(y) || !Number.isFinite(f[o + 4])) { nan++; continue; }
    if (f[o + 3] > 0.5) jammed++;
    if (f[o + 3] > 0.3) stiff++;          // 画面开始呈石色的阈值
    if (y > maxY) maxY = y;
    sumY += y;
    speed += Math.hypot(f[o + 4], f[o + 5], f[o + 6]);
  }
  const b = new Float32Array(ballsStaging.getMappedRange());
  const ballsOut = [];
  for (let i = 0; i < Math.min(MAX_BALLS, nextSlot); i++) ballsOut.push({ y: +b[i * 12 + 1].toFixed(2), vy: +b[i * 12 + 5].toFixed(2) });
  staging.destroy();
  ballsStaging.destroy();
  return { jammed, stiff, nan, maxY: +maxY.toFixed(2), meanY: +(sumY / COUNT).toFixed(2), meanSpeed: +(speed / COUNT).toFixed(3), balls: ballsOut, surface: SURFACE_G };
}

window.__work = {
  ready: true,
  stats: () => ({ ...loop.stats(), width: canvas.width, height: canvas.height, particles: COUNT }),
  sample,
  drop: (x, z, h) => dropBall(x, z, h),
  setTool,
  reset,
  tilt: doTilt,
  gridToScreen: (g) => {
    const p = m4.transformPoint(cam.viewProj, toWorld(g));
    return [((p[0] + 1) / 2) * cam.w, ((1 - p[1]) / 2) * cam.h];
  },
  surface: SURFACE_G,
};
