// 《雪笺》：一片雪是一封信。天气由你决定，冰按格点规则生长，半径即时间。
import { createGL, framebuffer, texture } from '../../shared/gl.js';
import { createLoop, fitCanvas, prefersReducedMotion, isTouchPrimary, explainUnsupported, bindAudioLifecycle } from '../../shared/stage.js';
import { trackPointers } from '../../shared/pointer.js';
import { m4, v3, clamp, damp, rng } from '../../shared/math.js';
import { createSnowSim } from './sim.js';
import { createIce, iceView, SPAN } from './ice.js';
import { ANCHORS, RELAX, paramsAt, describe, glyphPath } from './weather.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view');
const gl = createGL(canvas, { antialias: true });
if (!gl || !gl.getExtension('EXT_color_buffer_float')) {
  explainUnsupported('这件作品需要支持浮点渲染的 WebGL 2。请换用较新版本的浏览器。');
  throw new Error('unsupported');
}
const reduced = prefersReducedMotion();
const touch = isTouchPrimary();
const small = Math.min(window.innerWidth, window.innerHeight) < 600;
const N = small ? 400 : 560;
const R_MAX = Math.round(N * 0.41);
const GROW_SECONDS = 62;
const MAX_SPF = small ? 30 : 56;

const sim = createSnowSim(gl, N);
const ice = createIce(gl, sim, { size: small ? 640 : 900, mesh: small ? 300 : 460 });

// ── 状态 ─────────────────────────────────────────────
const marker = { x: 0.32, y: 0.3, tx: 0.32, ty: 0.3 };
let phase = 'growing';       // growing | done | reading | replay
let paused = false;
let spf = 6;          // 每 1/60 秒的生长步数（自适应）
let owedSteps = 0;    // 按经过的时间分配步数，高刷屏上不会长得更快
let stepCap = MAX_SPF; // 每帧步数上限，随帧时间收放：干冷天气长得慢时宁可多长几秒，不掉帧
let frameAvg = 1 / 60;  // 平滑的帧间隔，单次卡顿不算
let radius = 0;
let cells = 1;
let digest = '';
let growClock = 0;
let lastRho = null;
let path = [];               // 每帧一条：[步数, x, y, 秒, 呵气增湿]
let rho0 = 0;                // 冰核时的水汽浓度（照旧信重长时要一致）
let breath = 0;
let breathing = false;
let touched = false;
let reveal = 1e9;
let readTime = 0;
let dirty = true;
let regrow = null;
let finalStats = false;
const tilt = { x: -0.12, y: 0, tx: -0.12, ty: 0 };
let zoom = 3;
// 镜头随晶体长大缓缓拉远
const zoomFor = (r) => clamp((0.84 * N * SPAN) / Math.max(r * 1.02, 34), 1, 3.4);
const random = rng((Date.now() & 0xffff) + 7);
let windPhase = random() * 10;

// ── 天气图 ───────────────────────────────────────────
const chart = $('chart');
const cctx = chart.getContext('2d');
let chartGhost = null;

function chartSize() {
  const r = chart.getBoundingClientRect();
  const k = Math.min(2, window.devicePixelRatio || 1);
  if (chart.width !== Math.round(r.width * k)) {
    chart.width = Math.round(r.width * k);
    chart.height = Math.round(r.height * k);
  }
  return { w: chart.width, k };
}

const PADC = 0.07;
const toChart = (x, y, w) => [(PADC + x * (1 - 2 * PADC)) * w, (1 - PADC - y * (1 - 2 * PADC)) * w];

function drawChart() {
  const { w, k } = chartSize();
  cctx.clearRect(0, 0, w, w);
  const g = cctx.createLinearGradient(0, w, w, 0);
  g.addColorStop(0, 'rgba(60,90,160,0.16)');
  g.addColorStop(1, 'rgba(160,190,255,0.05)');
  cctx.fillStyle = g;
  cctx.fillRect(0, 0, w, w);
  cctx.strokeStyle = 'rgba(190,212,255,0.25)';
  cctx.lineWidth = k;
  cctx.strokeRect(k / 2, k / 2, w - k, w - k);
  // 形态区图形
  cctx.strokeStyle = 'rgba(214,228,255,0.42)';
  cctx.fillStyle = 'rgba(214,228,255,0.5)';
  cctx.font = `${11 * k}px "Kaiti SC", serif`;
  cctx.textAlign = 'center';
  for (const a of ANCHORS) {
    const [px, py] = toChart(a.x, a.y, w);
    cctx.save();
    cctx.translate(px, py);
    cctx.scale(k * 0.95, k * 0.95);
    cctx.lineWidth = 0.9;
    const p = new Path2D(glyphPath(a.glyph));
    cctx.stroke(p);
    if (a.glyph === 'plate' || a.glyph === 'broad') {
      cctx.globalAlpha = 0.18;
      cctx.fill(p);
    }
    cctx.restore();
    cctx.fillText(a.name, px, py + 22 * k);
  }
  cctx.fillStyle = 'rgba(214,228,255,0.45)';
  cctx.textAlign = 'left';
  cctx.fillText('冷', 4 * k, w - 4 * k);
  cctx.textAlign = 'right';
  cctx.fillText('暖', w - 4 * k, w - 4 * k);
  cctx.textAlign = 'left';
  cctx.fillText('湿', 4 * k, 13 * k);
  // 走过的路 = 信
  const upto = phase === 'reading' || phase === 'replay' ? readTime : Infinity;
  if (path.length > 1) {
    cctx.lineCap = 'round';
    const tEnd = path[path.length - 1][3] || 1;
    for (let i = 1; i < path.length; i += 1) {
      const a = path[i - 1], b = path[i];
      if (b[0] > upto) break;
      const u = b[3] / tEnd;
      cctx.strokeStyle = `rgba(${Math.round(120 + 135 * u)},${Math.round(180 + 30 * u)},${Math.round(255 - 105 * u)},0.85)`;
      cctx.lineWidth = (1.4 + 1.2 * u) * k;
      const [ax, ay] = toChart(a[1], a[2], w);
      const [bx, by] = toChart(b[1], b[2], w);
      cctx.beginPath();
      cctx.moveTo(ax, ay);
      cctx.lineTo(bx, by);
      cctx.stroke();
    }
    const [sx, sy] = toChart(path[0][1], path[0][2], w);
    cctx.fillStyle = '#9cc4ff';
    cctx.beginPath();
    cctx.arc(sx, sy, 3 * k, 0, 7);
    cctx.fill();
  }
  if (chartGhost) {
    const [gx, gy] = toChart(chartGhost[0], chartGhost[1], w);
    cctx.strokeStyle = '#ffd29a';
    cctx.lineWidth = 1.5 * k;
    cctx.beginPath();
    cctx.arc(gx, gy, 9 * k, 0, 7);
    cctx.stroke();
  }
  // 当前天气
  let mx = marker.x, my = marker.y;
  if (phase === 'reading' || phase === 'replay') {
    const p = pathAt(readTime);
    if (p) { mx = p[1]; my = p[2]; }
  }
  const [px, py] = toChart(mx, my, w);
  cctx.strokeStyle = '#ffffff';
  cctx.lineWidth = 1.5 * k;
  cctx.beginPath();
  cctx.arc(px, py, 7 * k, 0, 7);
  cctx.stroke();
  cctx.fillStyle = 'rgba(255,255,255,0.9)';
  cctx.beginPath();
  cctx.arc(px, py, 2.4 * k, 0, 7);
  cctx.fill();
  if (breath > 0.02) {
    const [bx, by] = toChart(mx, Math.min(1, my + 0.35 * breath), w);
    cctx.strokeStyle = 'rgba(200,220,255,0.7)';
    cctx.setLineDash([3 * k, 3 * k]);
    cctx.beginPath();
    cctx.moveTo(px, py);
    cctx.lineTo(bx, by);
    cctx.stroke();
    cctx.setLineDash([]);
    cctx.beginPath();
    cctx.arc(bx, by, 5 * k, 0, 7);
    cctx.stroke();
  }
  const d = describe(mx, Math.min(1, my + 0.35 * breath));
  const text = `${d.air} · 倾向${d.form}`;
  if ($('weather').textContent !== text) $('weather').textContent = text;
}

function setMarker(x, y, byUser = true) {
  marker.tx = clamp(x, 0, 1);
  marker.ty = clamp(y, 0, 1);
  if (byUser && !touched) {
    touched = true;
    say('从现在起长出的部分，按这里的天气成形。', 4.5);
  }
}

function chartEvent(e) {
  const r = chart.getBoundingClientRect();
  const u = (e.clientX - r.left) / r.width;
  const v = (e.clientY - r.top) / r.height;
  setMarker((u - PADC) / (1 - 2 * PADC), (1 - v - PADC) / (1 - 2 * PADC));
}
let chartDrag = false;
chart.addEventListener('pointerdown', (e) => {
  if (phase !== 'growing') { say('这片雪已经落定。另起一片，再走一遍天气。', 3); return; }
  chartDrag = true;
  chart.setPointerCapture(e.pointerId);
  chartEvent(e);
});
chart.addEventListener('pointermove', (e) => { if (chartDrag) chartEvent(e); });
chart.addEventListener('pointerup', () => { chartDrag = false; });
chart.addEventListener('pointercancel', () => { chartDrag = false; });

// ── 生长 ─────────────────────────────────────────────
function currentWeather() {
  return [marker.x, Math.min(1, marker.y + 0.35 * breath)];
}

function growBatch(steps, wx, wy, extraRho) {
  const p = paramsAt(wx, wy);
  p.rho += extraRho;
  const scale = lastRho ? p.rho / lastRho : 1;
  lastRho = p.rho;
  sim.step(steps, { ...p, scale, relax: RELAX, noise: 0.0012, far: N / 2 - 4 }, [wx, wy]);
}

function newCrystal(startPath = null, startRho = null) {
  rho0 = startRho ?? paramsAt(startPath ? startPath[0][1] : marker.x, startPath ? startPath[0][2] : marker.y).rho;
  sim.reset(rho0);
  lastRho = rho0;
  phase = startPath ? 'regrow' : 'growing';
  paused = false;
  radius = 0;
  cells = 1;
  growClock = 0;
  spf = 6;
  reveal = 1e9;
  chartGhost = null;
  path = startPath ? startPath : [];
  regrow = startPath ? { i: 0 } : null;
  document.body.classList.remove('reading');
  $('b-read').hidden = true;
  $('b-land').hidden = !!startPath;
  $('b-pause').hidden = false;
  $('b-pause').setAttribute('aria-pressed', 'false');
  $('b-pause').textContent = '停一停';
  dirty = true;
}

function pathAt(step) {
  if (!path.length) return null;
  let lo = 0, hi = path.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (path[mid][0] < step) lo = mid + 1;
    else hi = mid;
  }
  return path[lo];
}

const finalStep = () => (path.length ? path[path.length - 1][0] : sim.steps);

function land(auto = false) {
  if (phase !== 'growing' && phase !== 'regrow') return;
  const wasRegrow = phase === 'regrow';
  // 记下最后一批之后的步数，重长时才能一步不差
  if (!wasRegrow) path.push([sim.steps, marker.x, marker.y, growClock, 0]);
  phase = 'done';
  $('b-read').hidden = false;
  $('b-land').hidden = true;
  $('b-pause').hidden = true;
  readTime = finalStep();
  finalStats = true;          // 落定后再读一次最终的半径与格点数
  if (!wasRegrow) saveLetter();
  say(auto ? '落定了。按"读信"看它一路经过的天气；指着任一处，也能读出那时的天气。' : '你让它落下了。现在可以读信。', 7);
}

// ── 读信 ─────────────────────────────────────────────
let replayStart = 0;
function startReading() {
  if (!path.length) return;
  phase = 'replay';
  replayStart = performance.now();
  document.body.classList.add('reading');
  say('信从第一颗冰核读起。', 3);
}

$('scrub').addEventListener('input', (e) => {
  if (phase !== 'reading' && phase !== 'replay') return;
  phase = 'reading';
  readTime = (e.target.value / 1000) * finalStep();
  dirty = true;
});

// ── 指尖读一处 ───────────────────────────────────────
const tip = $('tip');
let hoverPoint = null;
let hoverClock = 0;

function viewParams() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const aspect = w / h;
  const portrait = h > w * 1.05;
  let scale, shift;
  if (portrait) {
    // 晶体占上半部
    const top = 92, bottom = h - (Math.min(w * 0.46, h * 0.34, 260) + 170);
    const areaH = Math.max(160, bottom - top);
    const size = Math.min(w * 0.94, areaH);
    scale = size / h;
    shift = [0, 1 - (2 * (top + areaH / 2)) / h];
  } else {
    // 天气图占用的右侧宽度
    const panel = w - $('chart').getBoundingClientRect().left + 12;
    const size = Math.min(h * (h < 520 ? 0.8 : 0.86), (w - panel - 60) * 0.92);
    scale = size / h;
    shift = [-(panel / w), 0.04];
  }
  return { aspect, scale, shift };
}

let view = null;
function pickCell(px, py) {
  if (!view) return null;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const inv = m4.invert(m4.multiply(view.viewProj, view.model));
  const nx = (px / w) * 2 - 1, ny = 1 - (py / h) * 2;
  const a = m4.transformPoint(inv, [nx, ny, -1]);
  const b = m4.transformPoint(inv, [nx, ny, 1]);
  const d = v3.sub(b, a);
  const t = (0.02 - a[2]) / d[2];
  const p = v3.madd(a, d, t);
  if (Math.abs(p[0]) > 1 || Math.abs(p[1]) > 1) return null;
  const cx = p[0] * N * SPAN, cy = p[1] * N * SPAN;
  const j = cy * 1.1547005, i = cx - j * 0.5;
  // 六角取整
  let x = i, z = j, y = -x - z;
  let rx = Math.round(x), ry = Math.round(y), rz = Math.round(z);
  const dx = Math.abs(rx - x), dy = Math.abs(ry - y), dz = Math.abs(rz - z);
  if (dx > dy && dx > dz) rx = -ry - rz;
  else if (dy <= dz) rz = -rx - ry;
  return [rx + Math.floor(N / 2), rz + Math.floor(N / 2)];
}

function readHover() {
  if (!hoverPoint || phase === 'growing' || phase === 'regrow') { tip.style.transform = 'translate(-400px,-400px)'; chartGhost = null; return; }
  const c = pickCell(hoverPoint.x, hoverPoint.y);
  let found = null;
  if (c) {
    for (const [di, dj] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, -1], [-2, 1]]) {
      const v = sim.readCell(c[0] + di, c[1] + dj);
      if (v && v[0]) { found = v; break; }
    }
  }
  if (!found) { tip.style.transform = 'translate(-400px,-400px)'; chartGhost = null; return; }
  const [, step, wx, wy] = found;
  const p = pathAt(step);
  const sec = p ? p[3] : 0;
  const d = describe(wx, wy);
  chartGhost = [wx, wy];
  tip.innerHTML = `长成于第 <span class="it">${sec.toFixed(0)}</span> 秒<br>那时${d.air}`;
  const tw = tip.offsetWidth;
  tip.style.transform = `translate(${Math.min(hoverPoint.x + 16, canvas.clientWidth - tw - 8)}px, ${hoverPoint.y - 22}px)`;
}

// ── 信匣 ─────────────────────────────────────────────
const KEY = 'six-causes.snow.letters';
let letters = [];
try { letters = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { letters = []; }

const thumbTex = texture(gl, 320, 320);
const thumbFb = framebuffer(gl, thumbTex);

function snapshot() {
  ice.update(1e9);
  const v = iceView({ aspect: 1, tiltX: -0.1, tiltY: 0, scale: 0.98 * zoomFor(radius), shift: [0, 0] });
  ice.draw({ target: thumbFb, width: 320, height: 320, time: 3, clock: 1e9, view: v });
  const buf = new Uint8Array(320 * 320 * 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, thumbFb);
  gl.readPixels(0, 0, 320, 320, gl.RGBA, gl.UNSIGNED_BYTE, buf);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const c = document.createElement('canvas');
  c.width = c.height = 320;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(320, 320);
  for (let y = 0; y < 320; y++) img.data.set(buf.subarray((319 - y) * 1280, (320 - y) * 1280), y * 1280);
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/jpeg', 0.86);
}

function saveLetter() {
  if (path.length < 5) return;
  // 天气值不做舍入：舍入后的参数会让个别格点的结冰判定翻转
  const copy = path.map(([s, x, y, t, e]) => [s, x, y, Math.round(t * 10) / 10, e]);
  letters.unshift({ thumb: snapshot(), path: copy, rho0, N, seconds: Math.round(growClock), radius });
  letters = letters.slice(0, 6);
  try { localStorage.setItem(KEY, JSON.stringify(letters)); } catch { /* 无法写入时只保留本次 */ }
  renderShelf();
}

function renderShelf() {
  const shelf = $('shelf');
  shelf.querySelectorAll('button').forEach((b) => b.remove());
  letters.forEach((l, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `第 ${i + 1} 封旧信`);
    const img = document.createElement('img');
    img.src = l.thumb;
    img.alt = '';
    b.appendChild(img);
    b.addEventListener('click', () => openLetter(i));
    shelf.appendChild(b);
  });
  shelf.style.display = letters.length ? '' : 'none';
}

let openIndex = -1;
function openLetter(i) {
  openIndex = i;
  const l = letters[i];
  $('letter-img').src = l.thumb;
  const first = describe(l.path[0][1], l.path[0][2]);
  const last = describe(l.path[l.path.length - 1][1], l.path[l.path.length - 1][2]);
  $('letter-text').textContent = `走了 ${l.seconds} 秒：起初${first.air}，末了${last.air}。`;
  $('letter').showModal();
}
$('letter-close').addEventListener('click', () => $('letter').close());
$('letter-again').addEventListener('click', () => {
  const l = letters[openIndex];
  $('letter').close();
  if (!l || l.N !== N) { say('这封信写在另一种尺寸的屏幕上，无法原样重长。', 4); return; }
  marker.x = marker.tx = l.path[0][1];
  marker.y = marker.ty = l.path[0][2];
  newCrystal(l.path.map((p) => [...p]), l.rho0 ?? null);
  say('照着旧信里的天气，一步不差地再长一次。', 4);
});

// ── 声音：结晶的细响 ─────────────────────────────────
let audio = null;
let soundOn = false;
let prevCells = 1;
function setSound(v) {
  soundOn = v;
  $('b-sound').textContent = v ? '声 开' : '声 关';
  $('b-sound').setAttribute('aria-pressed', String(v));
  if (v && !audio) {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const out = ctx.createGain();
    out.gain.value = 0.5;
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.23;
    const fb = ctx.createGain();
    fb.gain.value = 0.35;
    delay.connect(fb).connect(delay);
    out.connect(ctx.destination);
    out.connect(delay);
    delay.connect(ctx.destination);
    audio = { ctx, out };
  }
  if (audio) v ? audio.ctx.resume() : audio.ctx.suspend();
}
function tick(grown, wy) {
  if (!soundOn || !audio || grown < 30) return;
  const { ctx, out } = audio;
  const scale = [0, 2, 4, 7, 9];
  const n = Math.min(5, Math.ceil(grown / 400));
  for (let i = 0; i < n; i++) {
    const t = ctx.currentTime + random() * 0.4;
    const midi = 84 + scale[Math.floor(random() * 5)] + (random() < wy ? 12 : 0);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.07, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.55);
  }
}

// ── 提示与状态 ───────────────────────────────────────
let hintTimer = 0;
function say(text, seconds = 4) {
  const el = $('hint');
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => el.classList.remove('on'), seconds * 1000);
}

function updateStatus() {
  const pct = Math.round((radius / R_MAX) * 100);
  let html;
  if (phase === 'growing') html = paused ? `<b>停住了。</b>天气仍可挪动。` : `正在生长 · <b class="it">${pct}</b>%`;
  else if (phase === 'regrow') html = `照旧信重长 · <b class="it">${pct}</b>%`;
  else if (phase === 'done') html = `<b>落定。</b>历时 <span class="it">${Math.round(growClock)}</span> 秒。`;
  else {
    const p = pathAt(readTime);
    html = `读信 · 第 <b class="it">${p ? p[3].toFixed(0) : 0}</b> 秒`;
  }
  if ($('status').innerHTML !== html) $('status').innerHTML = html;
}

// ── 控件与键盘 ───────────────────────────────────────
const setBreath = (v) => {
  breathing = v;
  if (v && phase === 'growing' && !touched) touched = true;
};
const bb = $('b-breath');
bb.addEventListener('pointerdown', (e) => { bb.setPointerCapture(e.pointerId); setBreath(true); });
bb.addEventListener('pointerup', () => setBreath(false));
bb.addEventListener('pointercancel', () => setBreath(false));
bb.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setBreath(true); } });
bb.addEventListener('keyup', () => setBreath(false));
function setPaused(v) {
  paused = v;
  $('b-pause').setAttribute('aria-pressed', String(v));
  $('b-pause').textContent = v ? '继续长' : '停一停';
}
$('b-pause').addEventListener('click', () => setPaused(!paused));
$('b-land').addEventListener('click', () => land(false));
$('b-read').addEventListener('click', startReading);
$('b-new').addEventListener('click', () => { newCrystal(); say('一颗新的冰核。', 3); });
$('b-sound').addEventListener('click', () => setSound(!soundOn));

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if ($('letter').open) return; location.href = '../../'; return; }
  if (e.target.matches?.('input')) return;
  const onButton = e.target.matches?.('button, a');
  const step = e.shiftKey ? 0.1 : 0.035;
  if (e.key.startsWith('Arrow') && phase === 'growing') {
    setMarker(marker.tx + (e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0), marker.ty + (e.key === 'ArrowUp' ? step : e.key === 'ArrowDown' ? -step : 0));
  } else if (e.key === ' ' && !onButton) setPaused(!paused);
  else if (e.key === 'h' || e.key === 'H') setBreath(true);
  else if (e.key === 'l' || e.key === 'L') land(false);
  else if ((e.key === 'r' || e.key === 'R') && phase !== 'growing') startReading();
  else if (e.key === 'n' || e.key === 'N') newCrystal();
  else return;
  e.preventDefault();
});
window.addEventListener('keyup', (e) => { if (e.key === 'h' || e.key === 'H') setBreath(false); });

// 晶体区：拖动倾斜，悬停读信
trackPointers(canvas, {
  move(s) {
    tilt.ty = clamp(tilt.ty + s.dx * 0.004, -0.75, 0.75);
    tilt.tx = clamp(tilt.tx + s.dy * 0.004, -0.75, 0.6);
    hoverPoint = phase === 'growing' ? null : { x: s.x, y: s.y };
  },
  down(s) { hoverPoint = { x: s.x, y: s.y }; canvas.style.cursor = 'grabbing'; },
  up() { canvas.style.cursor = 'grab'; },
  hover(p) {
    hoverPoint = { x: p.x, y: p.y };
    if (!reduced) {
      tilt.ty = ((p.x / p.w) - 0.5) * 0.28;
      tilt.tx = -0.12 + ((p.y / p.h) - 0.5) * 0.22;
    }
  },
  leave() { hoverPoint = null; },
});

// ── 主循环 ───────────────────────────────────────────
let statsClock = 0;
let lastStats = { radius: 0, t: 0 };
let hintStage = 0;
let time = 0;
let sinceStart = 0;

const loop = createLoop((dt) => {
  time += dt;
  sinceStart += dt;
  if (fitCanvas(canvas, { maxDpr: touch ? 1.6 : 2, maxPixels: 3.2e6 })) dirty = true;
  breath = damp(breath, breathing ? 1 : 0, breathing ? 2.5 : 1.2, dt);
  $('breathfog').style.opacity = (breath * 0.9).toFixed(3);

  // 没人动天气时，风让它缓慢游走
  if (phase === 'growing' && !touched && !paused) {
    windPhase += dt * 0.11;
    marker.tx = 0.5 + 0.34 * Math.sin(windPhase * 1.3) * Math.cos(windPhase * 0.4);
    marker.ty = clamp(0.3 + 0.36 * (1 - Math.cos(windPhase * 1.7)) * 0.5, 0, 1);
  }
  marker.x = damp(marker.x, marker.tx, 6, dt);
  marker.y = damp(marker.y, marker.ty, 6, dt);

  // 读回半径，调节步速，让生长时长稳定。放在本帧发出模拟之前：读回会等已排队的 GPU 指令做完
  statsClock += dt;
  const st = sim.pollStats();
  if (st) {
    tick(st.cells - prevCells, marker.y);
    prevCells = st.cells;
    radius = st.radius;
    cells = st.cells;
    digest = st.digest;
    const span = growClock - lastStats.t;
    if (phase === 'growing' && span > 0.5) {
      const rate = (st.radius - lastStats.radius) / span;
      const target = R_MAX / GROW_SECONDS;
      if (rate < target * 0.85) spf = Math.min(MAX_SPF, spf * 1.18 + 0.5);
      else if (rate > target * 1.2) spf = Math.max(1, spf * 0.84);
      lastStats = { radius: st.radius, t: growClock };
    }
    if (st.radius >= R_MAX && phase === 'growing') land(true);
  }
  if (phase === 'growing' && !paused && radius < R_MAX) {
    growClock += dt;
    frameAvg += (dt - frameAvg) * 0.05;
    if (frameAvg > 1 / 50) stepCap = Math.max(8, stepCap * 0.97);
    else stepCap = Math.min(MAX_SPF, stepCap + 0.25);
    owedSteps = Math.min(owedSteps + Math.max(1, spf) * dt * 60, Math.floor(stepCap));
    const k = Math.floor(owedSteps);
    if (k > 0) {
      owedSteps -= k;
      const [wx, wy] = currentWeather();
      const extra = 0.06 * breath;
      path.push([sim.steps, wx, wy, growClock, extra]);
      growBatch(k, wx, wy, extra);
      dirty = true;
    }
  } else if (phase === 'regrow' && !paused) {
    // 按旧信逐批重放（步数与天气完全一致）
    let budget = MAX_SPF * 2 * dt * 60;
    while (regrow.i < path.length - 1 && budget > 0) {
      const a = path[regrow.i], b = path[regrow.i + 1];
      const k = b[0] - a[0];
      if (k > 0) growBatch(k, a[1], a[2], a[4] || 0);
      budget -= Math.max(1, k);
      regrow.i++;
      growClock = b[3];
      marker.x = marker.tx = a[1];
      marker.y = marker.ty = a[2];
    }
    dirty = true;
    if (regrow.i >= path.length - 1) land(false);
  }

  if (statsClock > 0.35 && (phase === 'growing' || phase === 'regrow')) { statsClock = 0; sim.requestStats(); }
  else if (finalStats && sim.requestStats()) finalStats = false;
  if (growClock < lastStats.t) lastStats = { radius: 0, t: 0 };

  // 读信回放
  if (phase === 'replay') {
    const u = Math.min(1, (performance.now() - replayStart) / (reduced ? 2500 : 11000));
    readTime = u * finalStep();
    $('scrub').value = String(Math.round(u * 1000));
    dirty = true;
    if (u >= 1) { phase = 'reading'; say('读完了。拖动时间尺，或指着任一处细看。', 4); }
  }
  reveal = phase === 'replay' || phase === 'reading' ? readTime : 1e9;

  if (dirty) { ice.update(reveal); dirty = false; }
  tilt.x = damp(tilt.x, tilt.tx + (reduced ? 0 : Math.sin(time * 0.31) * 0.035), 3, dt);
  tilt.y = damp(tilt.y, tilt.ty + (reduced ? 0 : Math.cos(time * 0.23) * 0.05), 3, dt);
  zoom = damp(zoom, zoomFor(radius), reduced ? 20 : 0.9, dt);
  const vp = viewParams();
  view = iceView({ aspect: vp.aspect, tiltX: tilt.x, tiltY: tilt.y, scale: vp.scale * zoom, shift: vp.shift });
  ice.draw({
    width: canvas.width,
    height: canvas.height,
    time,
    clock: phase === 'growing' || phase === 'regrow' ? sim.steps : 1e9,
    view,
    cursor: phase === 'replay' ? readTime : -1,
  });
  drawChart();
  updateStatus();
  hoverClock += dt;
  if (hoverClock > 0.1) { hoverClock = 0; readHover(); }

  if (hintStage === 0 && sinceStart > 0.5) { hintStage = 1; say('一颗冰核正在生长。天气由你决定：拖动天气图上的点。', 6); }
  if (hintStage === 1 && sinceStart > 12 && !touched) { hintStage = 2; say('风暂时替你拿着天气。随时接手。', 4); }
  if (hintStage < 3 && sinceStart > 22 && phase === 'growing') { hintStage = 3; say('按住"呵气"，它会忽然变湿，侧枝冒出来。', 5); }
});

canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); console.warn('webgl context lost', sim.steps); loop.stop(); });
canvas.addEventListener('webglcontextrestored', () => location.reload());
bindAudioLifecycle({ pause: () => audio?.ctx.suspend(), unpause: () => { if (soundOn) audio?.ctx.resume(); } });

renderShelf();
newCrystal();
loop.start();

window.__work = {
  ready: true,
  stats: () => ({ ...loop.stats(), width: canvas.width, height: canvas.height }),
  state: () => ({ phase, radius, cells, digest, steps: sim.steps, spf: +spf.toFixed(1), cap: Math.floor(stepCap), growClock: +growClock.toFixed(1), x: +marker.x.toFixed(2), y: +marker.y.toFixed(2), path: path.length, letters: letters.length, N }),
  setMarker: (x, y) => setMarker(x, y),
  land: () => land(false),
  read: startReading,
  breath: (v) => setBreath(v),
  newCrystal: () => newCrystal(),
};
