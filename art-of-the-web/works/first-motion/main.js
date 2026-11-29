// 初动 FIRST MOTION — a regional-network analyst's bench on synthetic data.
// Waveforms are generated from a uniform half-space; the locator is a
// travel-time grid search, re-run live while a pick is being dragged.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pad = (n, w = 2) => String(n).padStart(w, '0');

const VP = 6.0, VS = 3.46, DEPTH = 10, FS = 50, PRE = 8, DUR = 90, N = DUR * FS, AC = 40;
const K = VP * VS / (VP - VS);
const LAT0 = 22.30, LON0 = 99.60, KM_LAT = 111.2, KM_LON = 102.8;

function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const gaussOf = rnd => () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.732;
const hms = (t, d = 2) => {
  t = ((t % 86400) + 86400) % 86400;
  const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
  return `${pad(h)}:${pad(m)}:${d ? s.toFixed(d).padStart(3 + d, '0') : pad(Math.floor(s))}`;
};

const STA = [
  { code: 'LC01', name: '勐朗', x: 46, y: 118, noise: 1.0 },
  { code: 'LC02', name: '糯扎', x: 122, y: 134, noise: 1.3 },
  { code: 'LC03', name: '景迈', x: 158, y: 66, noise: 0.8 },
  { code: 'LC04', name: '惠民', x: 98, y: 30, noise: 1.1 },
  { code: 'LC05', name: '上允', x: 28, y: 50, noise: 1.6 },
  { code: 'LC06', name: '大山', x: 92, y: 84, noise: 0.9 },
];
const RAW = [
  [0, 41, 12.4, 104, 92, 1.6, 'reviewed'], [2, 17, 48.9, 71, 55, 1.4, 'reviewed'], [3, 52, 5.2, 118, 103, 2.3, 'reviewed'],
  [5, 8, 33.7, 139, 47, 1.5, 'auto'], [6, 29, 51.0, 96, 81, 3.4, 'auto'], [6, 41, 20.6, 99, 84, 1.9, 'auto'],
  [7, 3, 44.1, 93, 79, 1.6, 'auto'], [9, 36, 9.8, 101, 86, 2.1, 'auto'], [11, 55, 27.3, 52, 124, 1.4, 'auto'],
  [14, 20, 2.5, 97, 83, 1.7, 'auto'], [16, 47, 38.0, 160, 110, 1.8, 'auto'], [19, 12, 16.9, 83, 61, 2.6, 'auto'],
  [22, 33, 54.2, 35, 88, 1.5, 'auto'],
];
const EV = RAW.map((r, i) => { const t = r[0] * 3600 + r[1] * 60 + r[2]; return { id: i + 1, t, x: r[3], y: r[4], M: r[5], status0: r[6], status: r[6], ws: Math.floor(t) - PRE }; });
const geom = (ev, s) => { const R = Math.hypot(ev.x - s.x, ev.y - s.y, DEPTH); return { R, A: Math.pow(10, ev.M) * AC / Math.pow(R, 1.3) }; };

// ── synthesis ─────────────────────────────────────────────────────────────
function carrier(rnd, f0, f1, n) {
  const c = Array.from({ length: n }, () => [f0 + rnd() * (f1 - f0), rnd() * 6.283, .6 + rnd() * .8]);
  const k = 1 / Math.sqrt(n / 2);
  return t => { let s = 0; for (const [f, p, a] of c) s += a * Math.sin(6.283 * f * t + p); return s * k; };
}
const waves = new Map();
function wave(ev, si) {
  const key = ev.id * 10 + si; let w = waves.get(key); if (w) return w;
  const s = STA[si], rnd = mulberry32(ev.id * 7919 + si * 104729 + 11), g = gaussOf(rnd), { R, A } = geom(ev, s);
  const tP = ev.t + R / VP - ev.ws, tS = ev.t + R / VS - ev.ws, tauC = 6 + R / 14;
  const cp = carrier(rnd, 5, 11, 6), cs = carrier(rnd, 1.8, 5.5, 6), ph = rnd() * 6.283;
  w = new Float32Array(N); let z = 0, z2 = 0, peak = 0;
  for (let i = 0; i < N; i++) {
    const t = i / FS;
    z = z * .82 + g() * .55; z2 = z2 * .6 + g() * .8;
    let v = z * s.noise + s.noise * .45 * Math.sin(2 * Math.PI * .21 * t + ph);
    if (t > tP) { const u = t - tP; v += A * .3 * ((u / .3) * Math.exp(1 - u / .3) * .8 + .35 * Math.exp(-u / 3.5)) * (.65 * cp(t) + .35 * z2); }
    if (t > tS) { const u = t - tS; v += A * ((u / .8) * Math.exp(1 - u / .8) * .75 + .4 * Math.exp(-u / tauC)) * (.65 * cs(t) + .35 * z2); }
    w[i] = v; if (Math.abs(v) > peak) peak = Math.abs(v);
  }
  w.peak = peak; waves.set(key, w); return w;
}
function autoPicks(ev) {
  const g = gaussOf(mulberry32(ev.id * 31337 + 9)), good = ev.status0 === 'reviewed';
  return STA.map(s => {
    const { R, A } = geom(ev, s), snrP = A * .3 / s.noise, snrS = A / s.noise, e1 = g(), e2 = g();
    let P = null, S = null;
    if (snrP > 1.3) {
      P = ev.t + R / VP + e1 * (good ? .02 : .04 + .22 / snrP);
      if (snrS > 2.2) S = ev.t + R / VS + (good ? e2 * .04 : e2 * (.22 + .8 / snrS) + .3);   // automatic S picks run late
    }
    return { P, S };
  });
}

// ── locator ───────────────────────────────────────────────────────────────
const GX = 101, GY = 81;
function locate(pk) {
  const obs = [];
  pk.forEach((p, i) => { if (p.P != null) obs.push({ i, v: VP, t: p.P, ph: 'P' }); if (p.S != null) obs.push({ i, v: VS, t: p.S, ph: 'S' }); });
  const nSta = new Set(obs.map(o => o.i)).size;
  if (obs.length < 4 || nSta < 3) return null;
  const n = obs.length, sx = obs.map(o => STA[o.i].x), sy = obs.map(o => STA[o.i].y), iv = obs.map(o => 1 / o.v), tt = obs.map(o => o.t);
  const pred = new Float64Array(n);
  const cost = (x, y) => {
    let m = 0; for (let k = 0; k < n; k++) { pred[k] = Math.hypot(x - sx[k], y - sy[k], DEPTH) * iv[k]; m += tt[k] - pred[k]; }
    const T0 = m / n; let ss = 0; for (let k = 0; k < n; k++) { const r = tt[k] - pred[k] - T0; ss += r * r; }
    return [Math.sqrt(ss / n), T0];
  };
  const grid = new Float32Array(GX * GY); let best = [1e9, 0, 0, 0];
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const [r, T0] = cost(i * 2, j * 2); grid[j * GX + i] = r; if (r < best[0]) best = [r, i * 2, j * 2, T0]; }
  const [, bx, by] = best;
  for (let y = by - 2.5; y <= by + 2.5; y += .1) for (let x = bx - 2.5; x <= bx + 2.5; x += .1) { const [r, T0] = cost(x, y); if (r < best[0]) best = [r, x, y, T0]; }
  const [rms, x, y, T0] = best;
  const res = STA.map(() => ({ P: null, S: null, d: null }));
  obs.forEach(o => { const R = Math.hypot(x - STA[o.i].x, y - STA[o.i].y, DEPTH); res[o.i][o.ph] = o.t - T0 - R / o.v; });
  STA.forEach((s, i) => res[i].d = Math.hypot(x - s.x, y - s.y));
  const az = [...new Set(obs.map(o => o.i))].map(i => Math.atan2(STA[i].x - x, STA[i].y - y) * 180 / Math.PI).sort((a, b) => a - b);
  let gap = 0; az.forEach((a, k) => { const d = k ? a - az[k - 1] : a + 360 - az[az.length - 1]; if (d > gap) gap = d; });
  return { x, y, T0, rms, grid, res, nSta, nPh: n, gap };
}
let CAL = 0;
function magnitude(ev, pk, sol) {
  const ms = [];
  STA.forEach((s, si) => {
    const p = pk[si]; if (p.S == null) return;
    const w = wave(ev, si), i0 = Math.round((p.S - ev.ws) * FS), i1 = Math.min(N, i0 + 6 * FS);
    if (i0 < 0 || i0 >= N) return;
    let a = 0; for (let i = i0; i < i1; i++) a = Math.max(a, Math.abs(w[i]));
    ms.push(Math.log10(a) + 1.3 * Math.log10(Math.hypot(sol.x - s.x, sol.y - s.y, DEPTH)) - Math.log10(AC) - CAL);
  });
  if (!ms.length) return null;
  const m = ms.reduce((a, b) => a + b) / ms.length;
  return { M: m, sd: Math.sqrt(ms.reduce((a, b) => a + (b - m) ** 2, 0) / ms.length) };
}

// ── state ─────────────────────────────────────────────────────────────────
const KEY = 'firstmotion.v1';
let store = { picks: {}, status: {} };
try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
const picks = {};
{ // calibrate the magnitude scale once against the synthetic catalogue
  let sum = 0, cnt = 0;
  EV.slice(0, 6).forEach(ev => STA.forEach((s, si) => {
    const { R, A } = geom(ev, s); if (A / s.noise < 4) return;
    const w = wave(ev, si), i0 = Math.round((ev.t + R / VS - ev.ws) * FS); let a = 0;
    for (let i = i0; i < Math.min(N, i0 + 6 * FS); i++) a = Math.max(a, Math.abs(w[i]));
    sum += Math.log10(a) + 1.3 * Math.log10(R) - Math.log10(AC) - ev.M; cnt++;
  }));
  CAL = cnt ? sum / cnt : 0;
}
EV.forEach(ev => {
  picks[ev.id] = store.picks[ev.id] || autoPicks(ev);
  if (store.status[ev.id]) ev.status = store.status[ev.id];
  ev.sol = locate(picks[ev.id]); if (ev.sol) ev.sol.mag = magnitude(ev, picks[ev.id], ev.sol);
});
let actEv = EV[4], actSta = 5, tool = 'P', filter = 'all', v0 = 0, v1 = DUR, showTruth = false;

// ── canvas helper ─────────────────────────────────────────────────────────
function fit(c) {
  const r = c.parentElement.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  if (c.width !== w * d || c.height !== h * d) { c.width = w * d; c.height = h * d; }
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  return { x, w, h, d };
}
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const INK = css('--ink'), MUTE = css('--mute'), HAIR = css('--hair'), CP = css('--p'), CS = css('--s'), OK = css('--ok'), SEL = css('--sel');
const FONT = '10px "Plex Mono", Menlo, monospace', FONT_UI = '600 10.5px "Plex Cond", "PingFang SC", sans-serif';

// ── helicorder ────────────────────────────────────────────────────────────
const ROWS = 48, ROW_S = 1800, HG = 30, HR = 8;
const heliCache = new Map();
function heliBase(si, w, h, d) {
  const key = `${si}:${w}:${h}:${d}`; if (heliCache.has(key)) return heliCache.get(key);
  const c = document.createElement('canvas'); c.width = w * d; c.height = h * d;
  const x = c.getContext('2d'); x.scale(d, d);
  const s = STA[si], g = gaussOf(mulberry32(4000 + si)), pw = w - HG - HR, rowH = (h - 10) / ROWS, gain = rowH * .34, lim = rowH * 3.1, SUB = 3;
  const arr = EV.map(ev => { const { R, A } = geom(ev, s); return { tP: ev.t + R / VP, tS: ev.t + R / VS, A, tau: (6 + R / 14) * 1.3 }; });
  x.strokeStyle = INK; x.lineWidth = .55; x.globalAlpha = .74; x.lineJoin = 'round';
  for (let r = 0; r < ROWS; r++) {
    const y0 = 5 + rowH * (r + .5), near = arr.filter(a => a.tS + 200 > r * ROW_S && a.tP < (r + 1) * ROW_S);
    x.beginPath();
    for (let k = 0; k <= pw * SUB; k++) {
      const t = r * ROW_S + k / (pw * SUB) * ROW_S, lh = (t / 3600 + 8) % 24;
      const day = clamp((lh - 6.5) / 1.5, 0, 1) * clamp((19.5 - lh) / 1.5, 0, 1);       // cultural noise by local daytime
      let v = s.noise * .5 * (1 + .9 * day) * g();
      for (const a of near) {
        let env = 0;
        if (t > a.tP) env += a.A * .16 * Math.exp(-(t - a.tP) / 4);
        if (t > a.tS) env += a.A * .85 * Math.exp(-(t - a.tS) / a.tau);
        if (env) v += env * g() * .8;
      }
      v = lim * Math.tanh(v * gain / lim);
      k ? x.lineTo(HG + k / SUB, y0 + v) : x.moveTo(HG, y0 + v);
    }
    x.stroke();
  }
  x.globalAlpha = 1; x.fillStyle = MUTE; x.font = FONT; x.textAlign = 'right'; x.textBaseline = 'middle';
  for (let r = 0; r < ROWS; r += 4) x.fillText(pad(r / 2), HG - 8, 5 + rowH * (r + .5));
  heliCache.set(key, c); if (heliCache.size > 8) heliCache.delete(heliCache.keys().next().value);
  return c;
}
const heliGeo = () => { const r = $('#heliBox').getBoundingClientRect(); return { w: r.width, h: r.height, pw: r.width - HG - HR, rowH: (r.height - 10) / ROWS }; };
function drawHeli() {
  const c = $('#heli'), { x, w, h, d } = fit(c); if (w < 60) return;
  x.drawImage(heliBase(actSta, w, h, d), 0, 0, w, h);
  const { pw, rowH } = heliGeo(), s = STA[actSta];
  EV.forEach(ev => {
    const tP = ev.t + geom(ev, s).R / VP, r = Math.floor(tP / ROW_S), px = HG + (tP - r * ROW_S) / ROW_S * pw, y = 5 + rowH * r;
    const on = ev === actEv;
    if (on) { x.fillStyle = 'rgba(210,48,28,.13)'; x.fillRect(px - 3, y - rowH * 2.2, DUR / ROW_S * pw + 6, rowH * 5.4); x.strokeStyle = CP; x.lineWidth = 1; x.strokeRect(px - 3, y - rowH * 2.2, DUR / ROW_S * pw + 6, rowH * 5.4); }
    x.beginPath(); x.moveTo(px - 3.5, y - rowH * 2.2 - 6); x.lineTo(px + 3.5, y - rowH * 2.2 - 6); x.lineTo(px, y - rowH * 2.2 - .5); x.closePath();
    x.fillStyle = on ? CP : ev.status === 'reviewed' ? OK : '#fbfbf9'; x.strokeStyle = on ? CP : ev.status === 'reviewed' ? OK : INK; x.lineWidth = 1; x.fill(); x.stroke();
  });
}
function heliAt(e) {
  const r = $('#heliBox').getBoundingClientRect(), { pw, rowH } = heliGeo();
  const row = clamp(Math.floor((e.clientY - r.top - 5) / rowH), 0, ROWS - 1), fx = clamp((e.clientX - r.left - HG) / pw, 0, 1);
  const t = row * ROW_S + fx * ROW_S, s = STA[actSta];
  let hit = null, bd = 150;
  EV.forEach(ev => { const tP = ev.t + geom(ev, s).R / VP; for (const dt of [0, ROW_S, -ROW_S, 2 * ROW_S, -2 * ROW_S]) { const dd = Math.abs(t + dt - (tP + 25)); if (dd < bd && Math.abs(dt) <= ROW_S * 2) { bd = dd; hit = ev; } } });
  return { t, hit, x: e.clientX - r.left, y: e.clientY - r.top };
}
$('#heli').addEventListener('pointermove', e => {
  const { t, hit, x, y } = heliAt(e), tip = $('#heliTip');
  tip.hidden = false; tip.style.left = x + 'px'; tip.style.top = y + 'px';
  tip.textContent = hit ? `事件 #${pad(hit.id)} · ${hms(hit.sol ? hit.sol.T0 : hit.t, 0)} · 点击打开` : hms(t, 0) + ' UTC';
  $('#heli').style.cursor = hit ? 'pointer' : 'crosshair';
});
$('#heli').addEventListener('pointerleave', () => $('#heliTip').hidden = true);
$('#heli').addEventListener('click', e => { const { hit } = heliAt(e); if (hit) selectEvent(hit); });

// ── waveforms + picks ─────────────────────────────────────────────────────
const WG = 76, WR = 56, AX = 18;
const wavGeo = () => { const r = $('#wavBox').getBoundingClientRect(); return { left: r.left, top: r.top, w: r.width, h: r.height, pw: Math.max(10, r.width - WG - WR), rowH: (r.height - AX) / STA.length }; };
const tToX = (t, g) => WG + (t - actEv.ws - v0) / (v1 - v0) * g.pw;
const xToT = (px, g) => actEv.ws + v0 + (px - WG) / g.pw * (v1 - v0);
let curSol = null, replay = null;
function drawWav() {
  const c = $('#wav'), { x, w, h } = fit(c); if (w < 80) return;
  const g = wavGeo(), ev = actEv, cw = replay ? clamp(tToX(replay.abs, g) - WG, 0, g.pw) : g.pw;
  x.font = FONT; x.textBaseline = 'middle';
  STA.forEach((s, si) => {
    const yT = g.rowH * si, y0 = yT + g.rowH / 2, data = wave(ev, si), sc = g.rowH * .44 / data.peak;
    if (si === actSta) { x.fillStyle = SEL; x.fillRect(0, yT, w, g.rowH); }
    x.strokeStyle = HAIR; x.lineWidth = 1; x.beginPath(); x.moveTo(0, yT + g.rowH + .5); x.lineTo(w, yT + g.rowH + .5); x.stroke();
    x.save(); x.beginPath(); x.rect(WG, yT, cw, g.rowH); x.clip();
    x.strokeStyle = si === actSta ? INK : '#3d4248'; x.lineWidth = si === actSta ? .9 : .7; x.beginPath();
    const spp = (v1 - v0) * FS / g.pw;
    if (spp > 1.5) {
      for (let px = 0; px < g.pw; px++) {
        const i0 = Math.max(0, Math.floor((v0 + px / g.pw * (v1 - v0)) * FS)), i1 = Math.min(N - 1, Math.floor((v0 + (px + 1) / g.pw * (v1 - v0)) * FS));
        let lo = 1e9, hi = -1e9; for (let i = i0; i <= i1; i++) { const v = data[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
        if (lo > hi) continue;
        x.moveTo(WG + px + .5, y0 - hi * sc); x.lineTo(WG + px + .5, y0 - lo * sc + .6);
      }
    } else {
      const i0 = Math.max(0, Math.floor(v0 * FS)), i1 = Math.min(N - 1, Math.ceil(v1 * FS));
      for (let i = i0; i <= i1; i++) { const px = WG + (i / FS - v0) / (v1 - v0) * g.pw; i === i0 ? x.moveTo(px, y0 - data[i] * sc) : x.lineTo(px, y0 - data[i] * sc); }
    }
    x.stroke();
    if (curSol && !replay) { // predicted arrivals from the current solution
      const R = Math.hypot(curSol.x - s.x, curSol.y - s.y, DEPTH);
      [[R / VP, CP], [R / VS, CS]].forEach(([tt, col]) => { const px = tToX(curSol.T0 + tt, g); x.fillStyle = col; x.beginPath(); x.moveTo(px - 4, yT + 1); x.lineTo(px + 4, yT + 1); x.lineTo(px, yT + 7); x.closePath(); x.globalAlpha = .55; x.fill(); x.globalAlpha = 1; });
    }
    x.restore();
    x.fillStyle = INK; x.textAlign = 'left'; x.font = FONT_UI; x.fillText(s.code, 10, y0 - 6);
    x.font = '10.5px "Plex Cond", "PingFang SC", sans-serif'; x.fillStyle = MUTE; x.fillText(s.name, 10, y0 + 7);
    x.font = FONT; x.textAlign = 'right'; x.fillText('±' + (data.peak < 10 ? data.peak.toFixed(1) : Math.round(data.peak)), w - 6, y0 - 6); x.fillText('nm', w - 6, y0 + 6);
  });
  if (replay && cw > 0 && cw < g.pw) { x.strokeStyle = INK; x.globalAlpha = .55; x.lineWidth = 1; x.beginPath(); x.moveTo(WG + cw + .5, 0); x.lineTo(WG + cw + .5, h - AX); x.stroke(); x.globalAlpha = 1; }
  // time axis
  const span = v1 - v0, step = [.5, 1, 2, 5, 10, 20].find(s => span / s <= g.pw / 78) || 30, yA = h - AX;
  x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.moveTo(WG, yA + .5); x.lineTo(WG + g.pw, yA + .5); x.stroke();
  x.fillStyle = MUTE; x.textAlign = 'center'; x.font = FONT;
  for (let t = Math.ceil(v0 / step) * step; t <= v1 + 1e-6; t += step) {
    const px = WG + (t - v0) / span * g.pw; x.beginPath(); x.moveTo(px + .5, yA); x.lineTo(px + .5, yA + 4); x.stroke();
    x.fillText(hms(ev.ws + t, step < 1 ? 1 : 0), px, yA + 11);
  }
  x.textAlign = 'left'; x.fillText('UTC', 10, yA + 11);
  layoutPicks();
}
const pkEl = [];
function buildPicks() {
  const host = $('#picks'); host.innerHTML = ''; pkEl.length = 0;
  STA.forEach((s, si) => { pkEl[si] = {}; for (const ph of ['P', 'S']) { const b = document.createElement('button'); b.type = 'button'; b.className = 'pk ' + ph; b.dataset.ph = ph; b.dataset.si = si; host.append(b); pkEl[si][ph] = b; } });
}
function layoutPicks() {
  const g = wavGeo(), pk = picks[actEv.id];
  STA.forEach((s, si) => { for (const ph of ['P', 'S']) {
    const b = pkEl[si]?.[ph]; if (!b) continue; const t = pk[si][ph];
    const px = t == null ? -1 : tToX(t, g);
    b.hidden = t == null || px < WG || px > WG + g.pw || (replay && t > replay.abs);
    if (b.hidden) continue;
    b.style.left = px + 'px'; b.style.top = g.rowH * si + 2 + 'px'; b.style.height = g.rowH - 4 + 'px';
    b.setAttribute('aria-label', `${s.code} ${ph} 震相 ${hms(t)}，左右方向键微调`);
  } });
}
let raf = 0;
function changed() { // picks changed: re-solve on the next frame
  if (actEv.status === 'reviewed') { actEv.status = 'auto'; delete store.status[actEv.id]; }
  store.picks[actEv.id] = picks[actEv.id]; save();
  if (!raf) raf = requestAnimationFrame(() => { raf = 0; solve(); });
}
const picksBox = $('#picks');
let dragPk = null;
picksBox.addEventListener('pointerdown', e => { const b = e.target.closest('.pk'); if (!b) return; b.setPointerCapture(e.pointerId); b.classList.add('drag'); dragPk = b; setSta(+b.dataset.si); e.preventDefault(); b.focus(); });
picksBox.addEventListener('pointermove', e => {
  if (!dragPk) return; const g = wavGeo();
  picks[actEv.id][+dragPk.dataset.si][dragPk.dataset.ph] = clamp(xToT(e.clientX - g.left, g), actEv.ws, actEv.ws + DUR);
  layoutPicks(); changed();
});
const endPk = () => { dragPk?.classList.remove('drag'); dragPk = null; };
picksBox.addEventListener('pointerup', endPk); picksBox.addEventListener('pointercancel', endPk);
picksBox.addEventListener('keydown', e => {
  const b = e.target.closest('.pk'); if (!b) return; const si = +b.dataset.si, ph = b.dataset.ph, pk = picks[actEv.id][si];
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); pk[ph] += (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? .2 : .02); layoutPicks(); changed(); }
  else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); pk[ph] = null; layoutPicks(); changed(); $('#wav').focus?.(); }
});
picksBox.addEventListener('focusin', e => { const b = e.target.closest('.pk'); if (b) setSta(+b.dataset.si); });
const wavC = $('#wav');
let downAt = null;
wavC.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
wavC.addEventListener('pointerup', e => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return; downAt = null;
  const g = wavGeo(), px = e.clientX - g.left, si = Math.floor((e.clientY - g.top) / g.rowH);
  if (si < 0 || si >= STA.length) return;
  if (px < WG || px > WG + g.pw) { setSta(si); return; }
  picks[actEv.id][si][tool] = xToT(px, g); setSta(si); layoutPicks(); changed(); pkEl[si][tool].focus({ preventScroll: true });
});
function zoom(f, at = .5) { const span = clamp((v1 - v0) * f, 1.5, DUR), c = v0 + (v1 - v0) * at; v0 = clamp(c - span * at, 0, DUR - span); v1 = v0 + span; drawWav(); drawSpec(); }
$('#wavBox').addEventListener('wheel', e => {
  e.preventDefault(); const g = wavGeo();
  if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { const d = (e.deltaX || e.deltaY) / g.pw * (v1 - v0), span = v1 - v0; v0 = clamp(v0 + d, 0, DUR - span); v1 = v0 + span; drawWav(); drawSpec(); }
  else zoom(Math.exp(e.deltaY * .0016), clamp((e.clientX - g.left - WG) / g.pw, 0, 1));
}, { passive: false });
$('#zoomIn').onclick = () => zoom(.6); $('#zoomOut').onclick = () => zoom(1 / .6); $('#zoomAll').onclick = () => { v0 = 0; v1 = DUR; drawWav(); drawSpec(); };

// ── spectrogram ───────────────────────────────────────────────────────────
const NF = 128, HOP = 10, BINS = 64, FR = Math.floor((N - NF) / HOP) + 1;
const COS = [], SIN = [], HANN = new Float32Array(NF);
for (let n = 0; n < NF; n++) HANN[n] = .5 - .5 * Math.cos(2 * Math.PI * n / (NF - 1));
for (let k = 0; k < BINS; k++) { COS[k] = new Float32Array(NF); SIN[k] = new Float32Array(NF); for (let n = 0; n < NF; n++) { COS[k][n] = Math.cos(2 * Math.PI * k * n / NF); SIN[k][n] = Math.sin(2 * Math.PI * k * n / NF); } }
const RAMP = [[0, 251, 251, 249], [.3, 217, 221, 224], [.55, 143, 160, 184], [.78, 58, 74, 107], [1, 20, 22, 26]];
const ramp = t => { let i = 1; while (i < RAMP.length - 1 && t > RAMP[i][0]) i++; const a = RAMP[i - 1], b = RAMP[i], u = clamp((t - a[0]) / (b[0] - a[0]), 0, 1); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u]; };
const specs = new Map();
function spectro(ev, si) {
  const key = ev.id * 10 + si; if (specs.has(key)) return specs.get(key);
  const w = wave(ev, si), out = new Float32Array(FR * BINS), buf = new Float32Array(NF); let hi = -1e9;
  for (let f = 0; f < FR; f++) {
    for (let n = 0; n < NF; n++) buf[n] = w[f * HOP + n] * HANN[n];
    for (let k = 1; k < BINS; k++) { let re = 0, im = 0; const c = COS[k], s = SIN[k]; for (let n = 0; n < NF; n++) { re += buf[n] * c[n]; im += buf[n] * s[n]; } const v = Math.log10(re * re + im * im + 1e-6); out[f * BINS + k] = v; if (v > hi) hi = v; }
  }
  const c = document.createElement('canvas'); c.width = FR; c.height = BINS; const x = c.getContext('2d'), img = x.createImageData(FR, BINS), lo = hi - 4.6;
  for (let f = 0; f < FR; f++) for (let k = 0; k < BINS; k++) { const [r, g, b] = ramp(clamp((out[f * BINS + k] - lo) / (hi - lo), 0, 1)), o = ((BINS - 1 - k) * FR + f) * 4; img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255; }
  x.putImageData(img, 0, 0); specs.set(key, c); if (specs.size > 12) specs.delete(specs.keys().next().value);
  return c;
}
function drawSpec() {
  const c = $('#spec'), { x, w, h } = fit(c); if (w < 80 || h < 20) return;
  const pw = Math.max(10, w - WG - WR), img = spectro(actEv, actSta);
  const fx = t => (t * FS - NF / 2) / HOP;
  x.imageSmoothingEnabled = true;
  x.save(); x.beginPath(); x.rect(WG, 4, pw, h - 8); x.clip();
  x.drawImage(img, fx(v0), 0, fx(v1) - fx(v0), BINS, WG, 4, pw, h - 8); x.restore();
  x.strokeStyle = INK; x.lineWidth = 1; x.strokeRect(WG + .5, 4.5, pw - 1, h - 9);
  x.fillStyle = MUTE; x.font = FONT; x.textAlign = 'right'; x.textBaseline = 'middle';
  x.fillText('25 Hz', WG - 8, 9); x.fillText('0', WG - 8, h - 9);
  x.textAlign = 'left'; x.fillStyle = INK; x.font = FONT_UI; x.fillText(STA[actSta].code, 10, h / 2 - 6);
  x.font = '10.5px "Plex Cond", "PingFang SC", sans-serif'; x.fillStyle = MUTE; x.fillText('时频图', 10, h / 2 + 7);
  const pk = picks[actEv.id][actSta];
  [['P', CP], ['S', CS]].forEach(([ph, col]) => { if (pk[ph] == null) return; const px = WG + (pk[ph] - actEv.ws - v0) / (v1 - v0) * pw; if (px < WG || px > WG + pw) return; x.strokeStyle = col; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, 4); x.lineTo(px, h - 4); x.stroke(); });
}

// ── map ───────────────────────────────────────────────────────────────────
const sy = y => 160 - y;
function drawMap() {
  const pk = picks[actEv.id], sol = curSol; let s = '';
  for (const lon of [100, 100.5, 101, 101.5]) { const x = (lon - LON0) * KM_LON; s += `<line class="grat" x1="${x}" x2="${x}" y1="0" y2="160"/><text class="gl" x="${x + 1}" y="157.5">${lon.toFixed(1)}°E</text>`; }
  for (const lat of [22.5, 23, 23.5]) { const y = sy((lat - LAT0) * KM_LAT); s += `<line class="grat" x1="0" x2="200" y1="${y}" y2="${y}"/><text class="gl" x="1.5" y="${y - 1.2}">${lat.toFixed(1)}°N</text>`; }
  s += `<path class="river" d="M6,158 C34,132 26,104 58,88 S92,50 122,42 S172,26 198,4"/><text class="gl" x="150" y="27" transform="rotate(-24 150 27)" style="font-family:var(--ui)">澜沧江</text>`;
  s += `<path class="fault" d="M52,${sy(34)} L150,${sy(132)}"/><text class="gl" x="152" y="${sy(133)}">F1</text>`;
  s += `<path d="M10,150h48.6" stroke="${INK}" stroke-width=".7"/><path d="M10,148.5v3M58.6,148.5v3" stroke="${INK}" stroke-width=".5"/><text class="gl" x="10" y="146.5">50 km</text>`;
  EV.forEach(e => { if (e !== actEv && e.sol) s += `<circle class="old" cx="${e.sol.x.toFixed(1)}" cy="${sy(e.sol.y).toFixed(1)}" r="${(.7 + (e.sol.mag?.M ?? 1) * .75).toFixed(1)}"/>`; });
  const rp = replay && sol ? replay.t : null;
  if (rp == null) STA.forEach((st, i) => { const p = pk[i]; if (p.P != null && p.S != null) { const d = (p.S - p.P) * K, r = Math.sqrt(Math.max(d * d - DEPTH * DEPTH, 0)); s += `<circle class="ring" cx="${st.x}" cy="${sy(st.y)}" r="${r.toFixed(2)}"/>`; } });
  if (sol) {
    const X = sol.x, Y = sy(sol.y);
    if (rp != null) {
      s += `<circle class="src" cx="${X.toFixed(2)}" cy="${Y.toFixed(2)}" r="1.5"/>`;
      [[VP, 'fp'], [VS, 'fs']].forEach(([v, c]) => { const r2 = (v * rp) ** 2 - DEPTH * DEPTH; if (rp > 0 && r2 > 0) s += `<circle class="${c}" cx="${X.toFixed(2)}" cy="${Y.toFixed(2)}" r="${Math.sqrt(r2).toFixed(2)}"/>`; });
    } else s += `<circle class="unc" cx="${X.toFixed(2)}" cy="${Y.toFixed(2)}" r="${Math.max(1.2, sol.rms * VP * 1.6).toFixed(2)}"/><path class="epi" d="M${X - 4},${Y}H${X + 4}M${X},${Y - 4}V${Y + 4}"/>`;
  }
  if (showTruth) { const X = actEv.x, Y = sy(actEv.y); s += `<path class="tru" d="M${X - 2.8},${Y - 2.8}L${X + 2.8},${Y + 2.8}M${X - 2.8},${Y + 2.8}L${X + 2.8},${Y - 2.8}"/>`; }
  STA.forEach((st, i) => {
    const p = pk[i], used = rp == null && (p.P != null || p.S != null), Y = sy(st.y), R3 = sol ? Math.hypot(sol.x - st.x, sol.y - st.y, DEPTH) : 0;
    s += `<path class="sta${used ? ' used' : ''}${i === actSta ? ' act' : ''}${rp != null && rp >= R3 / VS ? ' hitS' : rp != null && rp >= R3 / VP ? ' hitP' : ''}" data-si="${i}" d="M${st.x},${Y - 3.4}L${st.x + 3},${Y + 2}L${st.x - 3},${Y + 2}Z"><title>${st.code} ${st.name}</title></path><text x="${st.x + 4}" y="${Y - 2}">${st.code}</text>`;
  });
  $('#map').innerHTML = s;
  // residual surface as contour bands: the basin tightens or smears as picks move
  const c = $('#misfit'), MW = 600, MH = 480; if (c.width !== MW) { c.width = MW; c.height = MH; }
  const x = c.getContext('2d'), img = x.createImageData(MW, MH), lv = new Uint8Array(MW * MH);
  if (sol && rp == null) {
    const L = [.25, .5, 1, 2, 4], A = [62, 46, 32, 20, 10, 0], G = sol.grid;
    for (let j = 0; j < MH; j++) {
      const gy = (MH - 1 - j) / (MH - 1) * (GY - 1), j0 = Math.min(GY - 2, gy | 0), fy = gy - j0;
      for (let i = 0; i < MW; i++) {
        const gx = i / (MW - 1) * (GX - 1), i0 = Math.min(GX - 2, gx | 0), fx = gx - i0, o = j0 * GX + i0;
        const m = (G[o] * (1 - fx) + G[o + 1] * fx) * (1 - fy) + (G[o + GX] * (1 - fx) + G[o + GX + 1] * fx) * fy;
        let k = 0; while (k < 5 && m > L[k]) k++;
        lv[j * MW + i] = k;
      }
    }
    for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
      const p = j * MW + i, k = lv[p], edge = (i + 1 < MW && lv[p + 1] !== k) || (j + 1 < MH && lv[p + MW] !== k), o = p * 4;
      img.data[o] = 20; img.data[o + 1] = 22; img.data[o + 2] = 26; img.data[o + 3] = edge ? 120 : A[k];
    }
  }
  x.putImageData(img, 0, 0);
}
$('#map').addEventListener('click', e => { const p = e.target.closest('.sta'); if (p) setSta(+p.dataset.si); });

// ── solution, tables ──────────────────────────────────────────────────────
const sgn = (v, d = 2) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d);
function renderSol() {
  const sol = curSol, ev = actEv, row = (k, v, big) => `<div${big ? ' class="big"' : ''}><dt>${k}</dt><dd>${v}</dd></div>`;
  let h = '';
  if (!sol) h = row('发震时刻', '—', 1) + row('状态', '震相不足') + `<div><dt class="dim">至少需要 3 个台站、4 个震相才能定位。</dt><dd></dd></div>`;
  else {
    const m = sol.mag;
    h = row('纬度', (LAT0 + sol.y / KM_LAT).toFixed(3) + '° N') + row('经度', (LON0 + sol.x / KM_LON).toFixed(3) + '° E') + row('深度', DEPTH.toFixed(1) + ' km 固定')
      + row('走时 RMS', `<span class="${sol.rms > .3 ? 'bad' : ''}">${sol.rms.toFixed(3)} s</span>`)
      + row('台站 / 震相', `${sol.nSta} / ${sol.nPh}`) + row('最大空隙角', `<span class="${sol.gap > 180 ? 'bad' : ''}">${Math.round(sol.gap)}°</span>`);
    if (showTruth) h += row('与真值偏差', `${Math.hypot(sol.x - ev.x, sol.y - ev.y).toFixed(1)} km · ${sgn(sol.T0 - ev.t)} s`);
  }
  {
    const m = sol?.mag;
    $('#solHero').innerHTML = `<div><span>震级 M<sub>L</sub></span><b>${m ? m.M.toFixed(2) : '—'}</b><i>${m ? '± ' + m.sd.toFixed(2) : ''}</i></div>`
      + `<div><span>发震时刻 UTC</span><b class="t">${sol ? hms(sol.T0) : '—'}</b><i>${sol ? '' : '震相不足'}</i></div>`;
  }
  $('#sol').innerHTML = h;
  $('#solState').textContent = `#${pad(ev.id)} · ${ev.status === 'reviewed' ? '已审' : '待审'}`;
  $('#submitBtn').disabled = !sol || ev.status === 'reviewed';
  $('#submitBtn').textContent = ev.status === 'reviewed' ? '已提交' : '提交审核';
  // Wadati diagram
  const pk = picks[ev.id], pts = [];
  if (sol) STA.forEach((s, i) => { const p = pk[i]; if (p.P != null && p.S != null) pts.push([p.P - sol.T0, p.S - p.P, s.code]); });
  const xm = Math.max(12, ...pts.map(p => p[0] + 3)), ym = xm * .9, X = v => 34 + v / xm * 292, Y = v => 126 - v / ym * 112;
  let w = `<path class="ax" d="M34,10V126H330"/><text x="330" y="140" text-anchor="end">P 走时 s</text><text x="34" y="7" text-anchor="middle">S−P s</text><text x="34" y="140" text-anchor="middle">0</text>`;
  for (let t = 5; t < xm; t += 5) w += `<path class="tk" d="M${X(t).toFixed(1)},126v3"/><text x="${X(t).toFixed(1)}" y="140" text-anchor="middle">${t}</text>`;
  for (let t = 5; t < ym; t += 5) w += `<path class="tk" d="M34,${Y(t).toFixed(1)}h-3"/><text x="27" y="${(Y(t) + 2.6).toFixed(1)}" text-anchor="end">${t}</text>`;
  w += `<line class="ref" x1="34" y1="126" x2="${X(xm)}" y2="${Y(xm * (VP / VS - 1))}"/>`;
  if (pts.length > 1) { const k = pts.reduce((a, p) => a + p[0] * p[1], 0) / pts.reduce((a, p) => a + p[0] * p[0], 0); w += `<line class="fit" x1="34" y1="126" x2="${X(xm)}" y2="${Y(xm * k)}"/>`; $('#vpvs').innerHTML = `V<sub>P</sub>/V<sub>S</sub> ${(1 + k).toFixed(2)} · 模型 ${(VP / VS).toFixed(2)}`; }
  else $('#vpvs').innerHTML = 'V<sub>P</sub>/V<sub>S</sub> —';
  pts.sort((a, b) => a[0] - b[0]).forEach((p, n) => { w += `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3"/><text class="lb" x="${(X(p[0]) + (n % 2 ? -4 : 5)).toFixed(1)}" y="${(Y(p[1]) + (n % 2 ? -5 : 9)).toFixed(1)}" text-anchor="${n % 2 ? 'end' : 'start'}">${p[2]}</text>`; });
  $('#wadati').innerHTML = w;
}
function drawMT() {
  const box = $('.mtbox').getBoundingClientRect(), W = Math.max(200, box.width), H = Math.max(90, box.height);
  const x0 = 30, x1 = W - 12, y0 = H - 22, y1 = 14, X = t => x0 + t / 86400 * (x1 - x0), Y = m => y0 - m / 4 * (y0 - y1);
  $('#mt').setAttribute('viewBox', `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`);
  let s = `<path class="ax" d="M${x0},${y1 - 6}V${y0}H${x1}"/>`;
  for (let m = 1; m <= 4; m++) s += `<line class="gr" x1="${x0}" x2="${x1}" y1="${Y(m)}" y2="${Y(m)}"/><text x="${x0 - 7}" y="${Y(m) + 3}" text-anchor="end">${m}</text>`;
  for (let h = 0; h <= 24; h += 6) s += `<text x="${X(h * 3600)}" y="${y0 + 14}" text-anchor="${h === 24 ? 'end' : h ? 'middle' : 'start'}">${pad(h)}:00</text>`;
  s += `<text x="6" y="${y1 - 2}">ML</text>`;
  EV.forEach(e => { const m = e.sol?.mag?.M; if (m == null) return; const x = X(e.sol.T0).toFixed(1), y = Y(clamp(m, 0, 4)).toFixed(1);
    s += `<line class="stem" x1="${x}" x2="${x}" y1="${y0}" y2="${y}"/><circle data-id="${e.id}" class="${e === actEv ? 'on' : e.status === 'reviewed' ? 'rev' : ''}" cx="${x}" cy="${y}" r="3.6"><title>#${pad(e.id)} · ${hms(e.sol.T0, 0)} · ML ${m.toFixed(1)}</title></circle>`; });
  $('#mt').innerHTML = s;
}
$('#mt').addEventListener('click', e => { const c = e.target.closest('circle'); if (c) selectEvent(EV[c.dataset.id - 1]); });
function renderStations() {
  const sol = curSol, ev = actEv;
  $('#stations tbody').innerHTML = STA.map((s, i) => {
    const r = sol?.res[i], { A } = geom(ev, s), snr = A / s.noise;
    const cell = v => v == null ? '<td class="n dim">—</td>' : `<td class="n${Math.abs(v) > .3 ? ' bad' : ''}">${sgn(v)}</td>`;
    return `<tr data-si="${i}" aria-selected="${i === actSta}"><td>${s.code}<small>${s.name}</small></td><td class="n">${r ? r.d.toFixed(1) : '—'}</td>${cell(r?.P)}${cell(r?.S)}<td class="n${snr < 2 ? ' dim' : ''}">${snr < 10 ? snr.toFixed(1) : Math.round(snr)}</td></tr>`;
  }).join('');
}
$('#stations').addEventListener('click', e => { const tr = e.target.closest('tr[data-si]'); if (tr) setSta(+tr.dataset.si); });
function renderCatalog() {
  const rows = EV.filter(e => filter === 'all' || e.status === filter);
  $('#catalog tbody').innerHTML = rows.map(e => {
    const s = e.sol, m = s?.mag?.M;
    return `<tr data-id="${e.id}" aria-selected="${e === actEv}" tabindex="${e === actEv ? 0 : -1}"><td>${s ? hms(s.T0, 1) : '— 无解'}</td><td class="n">${m != null ? `<i class="mbar" style="width:${clamp(m * 7, 2, 26)}px"></i>${m.toFixed(1)}` : '—'}</td><td class="n${s && s.rms > .3 ? ' bad' : ''}">${s ? s.rms.toFixed(2) : '—'}</td><td class="n">${s ? s.nPh : 0}</td><td class="${e.status === 'reviewed' ? 'st-rev' : 'st-auto'}">${e.status === 'reviewed' ? '已审' : '待审'}</td></tr>`;
  }).join('') || '<tr><td colspan="5" class="dim">没有符合筛选条件的事件</td></tr>';
}
$('#catalog').addEventListener('click', e => { const tr = e.target.closest('tr[data-id]'); if (tr) selectEvent(EV[tr.dataset.id - 1]); });
$('#catalog').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const tr = e.target.closest('tr[data-id]'); if (tr) { e.preventDefault(); e.stopPropagation(); selectEvent(EV[tr.dataset.id - 1]); } } });
$$('.cat .seg button').forEach(b => b.onclick = () => { filter = b.dataset.f; $$('.cat .seg button').forEach(o => o.setAttribute('aria-checked', o === b)); renderCatalog(); });

// ── orchestration ─────────────────────────────────────────────────────────
function solve() {
  const pk = picks[actEv.id];
  curSol = locate(pk); if (curSol) curSol.mag = magnitude(actEv, pk, curSol);
  actEv.sol = curSol;
  drawWav(); drawSpec(); drawMap(); renderSol(); renderStations(); renderCatalog(); drawHeli(); drawMT();
}

// ── replay: the event again, in the order the ground learned of it ────────
// Fronts leave the located source at the model velocities; each trace is drawn only as far as time has got.
// Nothing here is new information — it is the current solution, played forward — so it is only as right as the picks.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches, RATE = 2.6, HINT0 = $('#wavHint').textContent;
function startReplay() {
  if (!curSol || replay) return;
  const sol = curSol, arr = STA.map(s => { const d = Math.hypot(sol.x - s.x, sol.y - s.y), R = Math.hypot(d, DEPTH); return { s, d, tP: R / VP, tS: R / VS }; });
  const T = t => `T+${t.toFixed(1)} s　`, log = [[0, T(0) + `地下 ${DEPTH} km，岩石开始错动。地面上还一无所知。`], [DEPTH / VP, T(DEPTH / VP) + '第一道波前到达震中正上方的地面。']];
  [...arr].sort((a, b) => a.tP - b.tP).forEach((a, n) => {
    log.push([a.tP, T(a.tP) + (n ? `P → ${a.s.code} ${a.s.name}　${a.d.toFixed(1)} km` : `P 波先到 ${a.s.code} ${a.s.name}（${a.d.toFixed(1)} km）。纵波跑得快，幅度小。`)]);
    log.push([a.tS, T(a.tS) + (n ? `S → ${a.s.code} ${a.s.name}　比 P 晚 ${(a.tS - a.tP).toFixed(1)} s` : `S 波到了 ${a.s.code}。它慢，但摇得更厉害。`)]);
  });
  log.sort((a, b) => a[0] - b[0]);
  replay = { t: -1.4, abs: sol.T0 - 1.4, end: Math.max(...arr.map(a => a.tS)) + 3, log, li: -1, last: performance.now() };
  document.body.classList.add('replaying'); $('#replayBtn').setAttribute('aria-pressed', true);
  $('#wavHint').textContent = '记录在走。六个台站只听得见各自脚下的噪声。';
  requestAnimationFrame(stepReplay);
}
function stopReplay(finished) {
  if (!replay) return; replay = null;
  document.body.classList.remove('replaying'); $('#replayBtn').setAttribute('aria-pressed', false);
  $('#wavHint').textContent = finished ? 'S 比 P 晚到得越多，台站就离得越远。六个距离圆交在一处——那里是震中。' : HINT0;
  drawWav(); drawMap();
}
function stepReplay(now) {
  if (!replay) return;
  if (!curSol) return stopReplay(false);
  replay.t += Math.min(.05, (now - replay.last) / 1000) * RATE; replay.last = now; replay.abs = curSol.T0 + replay.t;
  while (replay.li + 1 < replay.log.length && replay.log[replay.li + 1][0] <= replay.t) $('#wavHint').textContent = replay.log[++replay.li][1];
  drawWav(); drawMap();
  if (replay.t >= replay.end) return stopReplay(true);
  requestAnimationFrame(stepReplay);
}
$('#replayBtn').onclick = () => replay ? stopReplay(false) : startReplay();
$('#wavBox').addEventListener('pointerdown', () => stopReplay(false), true);
function setSta(i) {
  if (i === actSta) return; actSta = i;
  $$('#staTabs button').forEach((b, k) => b.setAttribute('aria-checked', k === i));
  drawHeli(); drawWav(); drawSpec(); drawMap(); renderStations();
}
function selectEvent(ev) {
  stopReplay(false); actEv = ev; const pk = picks[ev.id];
  const ps = pk.map(p => p.P).filter(v => v != null), ss = pk.flatMap(p => [p.S, p.P]).filter(v => v != null);
  if (ps.length) { v0 = clamp(Math.min(...ps) - ev.ws - 5, 0, DUR - 10); v1 = clamp(Math.max(...ss) - ev.ws + 16, v0 + 10, DUR); } else { v0 = 0; v1 = DUR; }
  buildPicks(); $('#solHint').textContent = ''; solve();
  $(`#catalog tr[data-id="${ev.id}"]`)?.scrollIntoView({ block: 'nearest' });
}
$('#staTabs').innerHTML = STA.map((s, i) => `<button type="button" role="radio" aria-checked="${i === actSta}" data-si="${i}" title="${s.name}">${s.code.slice(2)}</button>`).join('');
$('#staTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setSta(+b.dataset.si); });
function setTool(t) { tool = t; $$('.tools .seg button').forEach(b => b.setAttribute('aria-checked', b.dataset.ph === t)); }
$$('.tools .seg button').forEach(b => b.onclick = () => setTool(b.dataset.ph));
function auto() { picks[actEv.id] = autoPicks(actEv); actEv.status = actEv.status0; delete store.picks[actEv.id]; delete store.status[actEv.id]; save(); selectEvent(actEv); $('#solHint').textContent = '已恢复自动拾取结果。'; }
$('#autoBtn').onclick = auto; $('#resetBtn').onclick = auto;
function submit() {
  if (!curSol || actEv.status === 'reviewed') return;
  actEv.status = 'reviewed'; store.status[actEv.id] = 'reviewed'; store.picks[actEv.id] = picks[actEv.id]; save(); solve();
  $('#solHint').textContent = `事件 #${pad(actEv.id)} 已提交，RMS ${curSol.rms.toFixed(3)} s（保存在此浏览器）。`;
}
$('#submitBtn').onclick = submit;
$('#csvBtn').onclick = () => {
  const ev = actEv, pk = picks[ev.id], lines = ['event,station,phase,time_utc,residual_s,synthetic_demo'];
  STA.forEach((s, i) => { for (const ph of ['P', 'S']) if (pk[i][ph] != null) lines.push([pad(ev.id), s.code, ph, '2026-11-10T' + hms(pk[i][ph], 3) + 'Z', curSol?.res[i][ph] != null ? curSol.res[i][ph].toFixed(3) : '', 'true'].join(',')); });
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\n') + '\n'], { type: 'text/csv' })); a.download = `first-motion-ev${pad(ev.id)}-picks.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  $('#solHint').textContent = `已导出 ${lines.length - 1} 条震相记录。`;
};
$('#truth').onchange = e => { showTruth = e.target.checked; drawMap(); renderSol(); };
$('#helpBtn').onclick = () => { const h = $('#help'); h.hidden = !h.hidden; $('#helpBtn').setAttribute('aria-expanded', !h.hidden); };
$$('.tabs button').forEach(b => b.onclick = () => { document.body.dataset.view = b.dataset.view; $$('.tabs button').forEach(o => o.setAttribute('aria-pressed', o === b)); redrawAll(); });

addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input')) return;
  const k = e.key;
  if (k === 'Escape') { $('#help').hidden = true; $('#helpBtn').setAttribute('aria-expanded', false); return; }
  if (k === '?') { $('#helpBtn').click(); return; }
  if (k === 'r' || k === 'R') { replay ? stopReplay(false) : startReplay(); return; }
  if (replay) stopReplay(false);
  if (k === 'ArrowDown' || k === 'ArrowUp') {
    const list = EV.filter(v => filter === 'all' || v.status === filter), i = list.indexOf(actEv), nx = list[clamp(i + (k === 'ArrowDown' ? 1 : -1), 0, list.length - 1)];
    if (nx && nx !== actEv) { e.preventDefault(); selectEvent(nx); if (e.target.closest('#catalog')) $(`#catalog tr[data-id="${nx.id}"]`)?.focus(); }
    return;
  }
  if (/^[1-6]$/.test(k)) setSta(+k - 1);
  else if (k === 'p' || k === 'P') setTool('P');
  else if (k === 's' || k === 'S') setTool('S');
  else if (k === 'a' || k === 'A') auto();
  else if (k === '+' || k === '=') zoom(.6);
  else if (k === '-') zoom(1 / .6);
  else if (k === '0') { v0 = 0; v1 = DUR; drawWav(); drawSpec(); }
  else if (k === 'Enter' && !e.target.closest('button, a, tr')) submit();
});

function redrawAll() { drawHeli(); drawWav(); drawSpec(); }
new ResizeObserver(redrawAll).observe($('#heliBox'));
new ResizeObserver(redrawAll).observe($('#wavBox'));
new ResizeObserver(() => drawMT()).observe($('.mtbox'));
const tick = () => { const d = new Date(); $('#utc').textContent = `UTC ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`; };
tick(); setInterval(tick, 1000);
selectEvent(actEv);
if (!reduceMotion && innerWidth >= 1080) setTimeout(startReplay, 1200);   // once, on arrival: watch it happen before reading the answer
document.fonts?.ready.then(() => { heliCache.clear(); redrawAll(); });
