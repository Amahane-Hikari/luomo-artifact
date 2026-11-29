// 一张纸 ONE SHEET — eight pages imposed on one sheet (zine fold).
// Navigation moves/rotates the sheet itself; the top row is printed upside-down.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// page → [column, row, rotation] on the sheet
const MAP = [[2, 1, 0], [3, 1, 0], [3, 0, 180], [2, 0, 180], [1, 0, 180], [0, 0, 180], [0, 1, 0], [1, 1, 0]];
const NAMES = ['封面', '自述 · 目录', '模数', '回声', '潮汐表', '错版', '切纸', '版权页'];
let OVS = 0.2;

const stage = $('#stage'), sheet = $('#sheet'), root = document.documentElement;
const cells = $$('.cell').sort((a, b) => a.dataset.page - b.dataset.page);
let cur = 0, ov = false, theta = 0, pw = innerWidth, ph = innerHeight, anim = null, last = null;

function measure() {
  pw = innerWidth; ph = innerHeight;
  OVS = Math.min(.9 / 4, .76 / 2);   // the whole sheet, as large as the window allows
  root.style.setProperty('--pw', pw + 'px'); root.style.setProperty('--ph', ph + 'px');
  root.style.setProperty('--ovs', OVS);
  cells.forEach((c, i) => {
    const [col, row, rot] = MAP[i];
    c.style.left = col * pw + 'px'; c.style.top = row * ph + 'px';
    c.classList.toggle('flip', rot === 180);
  });
}
const tfString = t => `translate(${pw / 2}px,${ph / 2}px) rotate(${t.th}deg) scale(${t.s}) translate(${-t.cx}px,${-t.cy}px)`;
function target() {
  if (ov) return { cx: 2 * pw, cy: ph, s: OVS, th: theta };
  const [col, row] = MAP[cur];
  return { cx: (col + .5) * pw, cy: (row + .5) * ph, s: 1, th: theta };
}

function sync() {
  cells.forEach((c, i) => {
    $('.panel', c).inert = ov || i !== cur;
    $('.open', c).tabIndex = ov ? 0 : -1;
    $('.open', c).style.transform = ((theta % 360) + 360) % 360 === 180 ? 'rotate(180deg)' : '';
  });
  stage.classList.toggle('ov', ov);
  $('#folio').textContent = ov ? '∗' : cur;
  $('#folioName').textContent = ov ? '整张 · 点任意一格进入' : NAMES[cur];
  $('#ovBtn').setAttribute('aria-pressed', ov);
  $('#ovBtn').textContent = ov ? '收起' : '展开';
  $$('#mini button').forEach(b => b.setAttribute('aria-current', !ov && +b.dataset.go === cur));
  document.title = (ov ? '整张' : NAMES[cur]) + ' — 一张纸 ONE SHEET';
  try { history.replaceState(null, '', ov ? '#ov' : '#p' + cur); } catch {}
}

function move(animated = true) {
  const to = target(), from = last || to;
  last = to;
  anim?.cancel(); anim = null;
  sheet.style.transform = tfString(to);
  stopPieces();
  const done = () => { anim = null; if (!ov) pieces[cur]?.start?.(); };
  if (!animated || reduce) { done(); return; }
  const rotating = from.th !== to.th, zooming = from.s !== to.s;
  const frames = [{ transform: tfString(from) }];
  if (!zooming) {
    const far = Math.hypot((to.cx - from.cx) / pw, (to.cy - from.cy) / ph) > 1.5;
    frames.push({ offset: .5, transform: tfString({ cx: (from.cx + to.cx) / 2, cy: (from.cy + to.cy) / 2, s: rotating ? .46 : far ? .6 : .84, th: (from.th + to.th) / 2 }) });
  }
  frames.push({ transform: tfString(to) });
  anim = sheet.animate(frames, { duration: zooming ? 850 : rotating ? 1350 : 900, easing: 'cubic-bezier(.62,0,.2,1)' });
  anim.onfinish = done;
}

function go(n, dir = 1) {
  n = ((n % 8) + 8) % 8;
  const want = -MAP[n][2];
  let d = (((want - theta) % 360) + 540) % 360 - 180;       // −180 … 180
  if (Math.abs(d) === 180) d = dir >= 0 ? 180 : -180;
  theta += d; cur = n; ov = false;
  sync(); move();
}
function overview(on = !ov) { ov = on; sync(); move(); if (ov) $('.open', cells[cur]).focus({ preventScroll: true }); }
const next = () => ov ? overview(false) : go(cur + 1, 1);
const prev = () => ov ? overview(false) : go(cur - 1, -1);

// ── wiring ────────────────────────────────────────────────────────────────
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) { const n = +g.dataset.go; go(n, n >= cur ? 1 : -1); return; }
  if (e.target.closest('[data-overview]')) overview(true);
});
$('#prev').onclick = prev; $('#next').onclick = next; $('#ovBtn').onclick = () => overview();
$('#mini').innerHTML = [5, 4, 3, 2, 6, 7, 0, 1].map((p, i) => `<button type="button" data-go="${p}" class="${i < 4 ? 'up' : ''}" aria-label="第 ${p} 页 ${NAMES[p]}">${p}</button>`).join('');

addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest('input, [data-keys]')) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); next(); }
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
  else if (e.key === 'o' || e.key === 'O') overview();
  else if (e.key === 'Escape') overview(!ov);
  else if (/^[0-7]$/.test(e.key)) go(+e.key, +e.key >= cur ? 1 : -1);
});
let acc = 0, lock = 0;
addEventListener('wheel', e => {
  if (e.ctrlKey) return;
  const now = performance.now();
  if (now < lock) return;
  acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (Math.abs(acc) > 90) { (acc > 0 ? next : prev)(); acc = 0; lock = now + 1300; }
}, { passive: true });
let sw = null;
stage.addEventListener('pointerdown', e => {
  sw = (e.pointerType !== 'mouse' && !e.target.closest('[data-noswipe], input, button, a')) ? { x: e.clientX, y: e.clientY } : null;
});
stage.addEventListener('pointerup', e => {
  if (!sw) return;
  const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) (dx < 0 ? next : prev)();
});
addEventListener('resize', () => { measure(); move(false); pieces[2].render(); pieces[6].build(); });

// ── page pieces ───────────────────────────────────────────────────────────
function loop(fn) {
  let id = 0;
  const tick = t => { fn(t); id = requestAnimationFrame(tick); };
  return { start() { if (!id) id = requestAnimationFrame(tick); }, stop() { cancelAnimationFrame(id); id = 0; } };
}
function pointerIn(el) {   // normalised pointer position inside el, or null
  const p = { x: null, y: null };
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); p.x = clamp((e.clientX - r.left) / r.width, 0, 1); p.y = clamp((e.clientY - r.top) / r.height, 0, 1); });
  el.addEventListener('pointerdown', e => { const r = el.getBoundingClientRect(); p.x = clamp((e.clientX - r.left) / r.width, 0, 1); p.y = clamp((e.clientY - r.top) / r.height, 0, 1); });
  el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') p.x = p.y = null; });
  return p;
}

// 0 · cover: every letter picks its own width and weight
function cover() {
  const h = $('#vf'), chars = [], val = [];
  $$('.ln', h).forEach(ln => {
    const t = ln.textContent; ln.textContent = '';
    for (const c of t) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.setAttribute('aria-hidden', 'true'); ln.append(s); chars.push(s); val.push(1); }
  });
  let mx = null, my = null;
  const panel = h.closest('.panel');
  panel.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  panel.addEventListener('pointerleave', () => { mx = my = null; });
  const l = loop(t => {
    const wmax = pw < ph ? 100 : 118;
    chars.forEach((s, i) => {
      let v;
      if (mx !== null) { const r = s.getBoundingClientRect(); v = 1 - clamp(Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2)) / (Math.min(pw, ph) * .62), 0, 1); }
      else v = reduce ? 1 : .5 + .5 * Math.sin(t / 1100 - i * .75);
      val[i] += (v - val[i]) * .12;
      s.style.fontVariationSettings = `"wdth" ${(62 + val[i] * (wmax - 62)).toFixed(1)}, "wght" ${(240 + val[i] * 660).toFixed(0)}`;
    });
  });
  return l;
}

// 2 · modulo: a typeface from three bricks on a 3 × 5 grid
const GLYPH = {
  A: 'q#p#.#####.##.#', B: '##p#.###.#.###d', C: 'q###..#..#..b##', D: '##p#.##.##.###d', E: '####..##.#..###', F: '####..##.#..#..',
  G: 'q###..#.##.#b#d', H: '#.##.#####.##.#', I: '###.#..#..#.###', J: '..#..#..##.#b#d', K: '#.##.d##.#.p#.#', L: '#..#..#..#..###',
  M: '#.#####.##.##.#', N: '##p#.##.##.##.#', O: 'q#p#.##.##.#b#d', P: '##p#.###d#..#..', Q: 'q#p#.##.##.#b##', R: '##p#.###d#.p#.#',
  S: 'q###..b#p..###d', T: '###.#..#..#..#.', U: '#.##.##.##.#b#d', V: '#.##.##.#b#d.#.', W: '#.##.##.#####.#', X: '#.#b#d.#.q#p#.#',
  Y: '#.##.#b#d.#..#.', Z: '###..#.#.#..###',
  0: 'q#p#.##.##.#b#d', 1: '.#.##..#..#.###', 2: 'q#p..#q#d#..###', 3: '##p..#.##..###d', 4: '#.##.####..#..#',
  5: '####..##p..###d', 6: 'q###..##p#.#b#d', 7: '###..#..#.#..#.', 8: 'q#p#.#####.#b#d', 9: 'q#p#.#b##..###d',
  '.': '.............#.', '-': '......###......', '!': '.#..#..#.....#.', ' ': '...............',
};
function modulo() {
  const svg = $('#modSvg'), tx = $('#modText'), rr = $('#modRound'), gg = $('#modGap'), ss = $('#modShift');
  function brick(k, x, y, u, r) {
    const X = x + u, Y = y + u;
    switch (k) {
      case '#': return `M${x} ${y}H${X}V${Y}H${x}Z`;
      case 'q': return `M${x + r} ${y}H${X}V${Y}H${x}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
      case 'p': return `M${x} ${y}H${X - r}A${r} ${r} 0 0 1 ${X} ${y + r}V${Y}H${x}Z`;
      case 'd': return `M${x} ${y}H${X}V${Y - r}A${r} ${r} 0 0 1 ${X - r} ${Y}H${x}Z`;
      case 'b': return `M${x} ${y}H${X}V${Y}H${x + r}A${r} ${r} 0 0 1 ${x} ${Y - r}Z`;
    }
    return '';
  }
  function word(text, U, gap, round, ox = 0, oy = 0) {
    let d = ''; const u = U * (1 - gap), in0 = U * gap / 2, r = u * round;
    [...text].forEach((ch, n) => {
      const g = GLYPH[ch] || GLYPH[' '];
      for (let i = 0; i < 15; i++) if (g[i] !== '.') d += brick(g[i], ox + (n * 4 + i % 3) * U + in0, oy + Math.floor(i / 3) * U + in0, u, r);
    });
    return d;
  }
  function render() {
    const text = (tx.value || ' ').toUpperCase().replace(/[^A-Z0-9 .\-!]/g, ' ');
    const round = rr.value / 100, gap = gg.value / 100, shift = ss.value / 100;
    const U = 10, W = Math.max(text.length * 4 - 1, 3) * U, set = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const box = svg.getBoundingClientRect(), aspect = box.width / Math.max(box.height, 1) || 1.6;
    // fit the word into the frame, leave a strip at the bottom for the character set
    let VW = W + 2 * U, VH = 5 * U + 3.4 * U;
    if (VW / VH < aspect) VW = VH * aspect; else VH = VW / aspect;
    const u2 = VW / (set.length * 4 + 1), setH = u2 * 5;
    const ox = (VW - W) / 2 - shift * U * .55, oy = Math.max(.2 * U, (VH - setH - 1.6 * U - 5 * U) / 2);
    svg.setAttribute('viewBox', `0 0 ${VW.toFixed(2)} ${VH.toFixed(2)}`);
    svg.innerHTML =
      `<path class="a" d="${word(text, U, gap, round, ox, oy)}"/>` +
      `<path class="b" d="${word(text, U, gap, round, ox + shift * U * 1.1, oy + shift * U * .7)}"/>` +
      `<path class="set" d="${word(set, u2, .12, round, u2, VH - setH - u2)}"/>`;
  }
  [tx, rr, gg, ss].forEach(el => el.addEventListener('input', render));
  return { render, start: render };
}

// 3 · echo: one word bounced nine times
function echo() {
  const host = $('#echo');
  const V = [
    { word: 'ECHO', ink: 'var(--blue)', bg: '#f7f2e7', mode: 'shift' },
    { word: '回声', ink: 'var(--pink)', bg: '#f7f2e7', mode: 'spin' },
    { word: 'ECHO', ink: 'var(--blue)', bg: 'var(--yellow)', mode: 'zoom' },
  ];
  let v = 0;
  host.innerHTML = V.map((o, k) => `<div class="poster" data-v="${k}" style="background:${o.bg};--ink:${o.ink}"><p class="head">回声实验声音节 · ECHO FESTIVAL · ${k + 1}/3</p>${Array.from({ length: 10 }, (_, i) => `<span class="lyr" style="--i:${i}" aria-hidden="true">${o.word}</span>`).join('')}<p class="foot"><span>2025.10.${17 + k}<br>苏州河畔 · 旧粮仓</span><span>第${'一二三'[k]}天<br>九组演出</span></p></div>`).join('');
  const posters = $$('.poster', host), p = pointerIn(host);
  let cx = .3, cy = -.4;
  function paint() {
    posters.forEach((el, k) => el.classList.toggle('on', k === v));
    $('#echoNo').textContent = `${v + 1} / ${V.length}`;
  }
  $('#echoNext').onclick = () => { v = (v + 1) % V.length; paint(); };
  paint();
  const l = loop(t => {
    const tx = p.x !== null ? p.x * 2 - 1 : reduce ? .5 : Math.sin(t / 2100), ty = p.y !== null ? p.y * 2 - 1 : reduce ? -.6 : Math.cos(t / 1700);
    cx += (tx - cx) * .08; cy += (ty - cy) * .08;
    posters.forEach((poster, k) => {
      if (!poster.offsetParent) return;
      const w = poster.clientWidth, m = V[k].mode, st = poster.style;
      st.setProperty('--dx', (m === 'shift' ? cx * w * .05 : m === 'zoom' ? cx * w * .012 : 0).toFixed(2) + 'px');
      st.setProperty('--dy', (m === 'shift' ? cy * w * .07 : m === 'zoom' ? w * .03 : cy * w * .045).toFixed(2) + 'px');
      st.setProperty('--dr', (m === 'spin' ? cx * 8 : 0).toFixed(2) + 'deg');
      st.setProperty('--ds', (m === 'zoom' ? .05 + cy * .045 : m === 'spin' ? .015 : 0).toFixed(4));
    });
  });
  return l;
}

// 4 · tide: a half lunar month, width and weight carry the height (demo harmonics)
function tide() {
  const host = $('#tide'), read = $('#tideRead'), btn = $('#tidePlay');
  const DAYS = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五'];
  const height = (d, h) => {
    const t = d * 24 + h;
    return 2.45 + 1.55 * Math.cos(2 * Math.PI * (t - 1.2) / 12.42) + 0.62 * Math.cos(2 * Math.PI * (t - 1.2) / 12);
  };
  let html = '<span class="hd"></span>';
  for (let c = 0; c < 12; c++) html += `<span class="hd" role="columnheader">${String(c * 2).padStart(2, '0')}</span>`;
  const cellsT = [];
  DAYS.forEach((name, d) => {
    html += `<span class="lab" role="rowheader">${name}</span>`;
    for (let c = 0; c < 12; c++) html += `<span class="c" tabindex="-1" data-d="${d}" data-h="${c * 2}">${String(c * 2).padStart(2, '0')}</span>`;
  });
  host.innerHTML = html;
  $$('.c', host).forEach(el => {
    const d = +el.dataset.d, h = +el.dataset.h, m = height(d, h), v = clamp((m - .25) / 4.4, 0, 1);
    el.style.fontVariationSettings = `"wdth" ${(62 + v * 63).toFixed(0)}, "wght" ${(180 + v * 720).toFixed(0)}`;
    cellsT.push({ el, d, h, m });
  });
  const say = c => {
    const rising = height(c.d, c.h + .5) > c.m;
    read.textContent = `${DAYS[c.d]} ${String(c.h).padStart(2, '0')}:00 · 潮高 ${c.m.toFixed(1)} m · ${rising ? '涨' : '落'}`;
  };
  host.addEventListener('pointerover', e => { const el = e.target.closest('.c'); if (el) say(cellsT[+el.dataset.d * 12 + el.dataset.h / 2]); });
  let playing = !reduce, t0 = null, lastIdx = -1;
  const paintBtn = () => { btn.setAttribute('aria-pressed', playing); btn.textContent = playing ? '潮水在走 · 暂停' : '潮水停了 · 继续'; };
  const l = loop(t => {
    if (!playing) return;
    if (t0 === null) t0 = t;
    const idx = Math.floor((t - t0) / 110) % cellsT.length;      // "now" walks through the fortnight
    if (idx === lastIdx) return;
    cellsT[lastIdx]?.el.classList.remove('hi'); cellsT[idx].el.classList.add('hi'); lastIdx = idx;
    if (!host.matches(':hover')) say(cellsT[idx]);
  });
  btn.onclick = () => { playing = !playing; paintBtn(); };
  paintBtn();
  return l;
}

// 5 · misregister: three plates that never quite line up
function misreg() {
  const art = $('#regArt'), read = $('#regRead');
  const off = { p: [1.6, -1.0], b: [0, 0], y: [-2.2, 1.4] }, label = { p: '粉', b: '蓝', y: '黄' };
  let pick = 'p';
  const plate = k => $(`.plate[data-plate="${k}"]`, art);
  const sgn = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n * .54).toFixed(1);
  function paint() {
    for (const k in off) { plate(k).style.setProperty('--x', off[k][0].toFixed(2)); plate(k).style.setProperty('--y', off[k][1].toFixed(2)); }
    read.textContent = ['p', 'b', 'y'].map(k => `${label[k]} ${sgn(off[k][0])}, ${sgn(off[k][1])}`).join('　') + ' mm';
    $$('.chips button').forEach(b => { const on = b.dataset.pick === pick; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  }
  let drag = null;
  art.addEventListener('pointerdown', e => { art.setPointerCapture(e.pointerId); art.classList.add('drag'); drag = { x: e.clientX, y: e.clientY, o: [...off[pick]] }; });
  art.addEventListener('pointermove', e => {
    if (!drag) return;
    const unit = Math.min(art.clientWidth, art.clientHeight) / 100;
    off[pick] = [clamp(drag.o[0] + (e.clientX - drag.x) / unit, -30, 30), clamp(drag.o[1] + (e.clientY - drag.y) / unit, -30, 30)];
    paint();
  });
  const end = () => { drag = null; art.classList.remove('drag'); };
  art.addEventListener('pointerup', end); art.addEventListener('pointercancel', end);
  const chips = $('.chips');
  chips.dataset.keys = '';
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pick = b.dataset.pick; paint(); } });
  chips.addEventListener('keydown', e => {
    const step = e.shiftKey ? 2 : .4, d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault(); off[pick] = [clamp(off[pick][0] + d[0], -30, 30), clamp(off[pick][1] + d[1], -30, 30)]; paint();
  });
  $('#regRandom').onclick = () => { for (const k of ['p', 'y']) off[k] = [(Math.random() - .5) * 9, (Math.random() - .5) * 9]; off.b = [(Math.random() - .5) * 2, (Math.random() - .5) * 2]; paint(); };
  $('#regReset').onclick = () => { for (const k in off) off[k] = [0, 0]; paint(); };
  paint();
  return {};
}

// 6 · slice: a character cut into strips that slide apart
function slice() {
  const host = $('#slice'), ch = $('#sliceChar'), nn = $('#sliceN');
  let strips = [];
  const p = pointerIn(host);
  function build() {
    const n = +nn.value, H = host.clientHeight, h = H / n, c = (ch.value || '纸').slice(0, 1);
    host.innerHTML = Array.from({ length: n }, (_, i) => `<div class="st" style="top:${(i * h).toFixed(2)}px;height:${(h + .6).toFixed(2)}px"><span style="top:${(-i * h).toFixed(2)}px;height:${H}px">${c.replace(/[<&]/g, '')}</span></div>`).join('');
    strips = $$('.st', host);
  }
  ch.addEventListener('input', build); nn.addEventListener('input', build);
  ch.addEventListener('focus', () => ch.select());
  let amp = .1, ph0 = 0;
  const l = loop(t => {
    const W = host.clientWidth;
    const ta = p.y !== null ? p.y * .42 : reduce ? .08 : .1 * (.5 + .5 * Math.sin(t / 1900));
    const tp = p.x !== null ? p.x * Math.PI * 2 : reduce ? 1 : t / 1500;
    amp += (ta - amp) * .1; ph0 += (tp - ph0) * .1;
    strips.forEach((s, i) => { s.style.transform = `translateX(${(Math.sin(i * .85 + ph0) * amp * W).toFixed(1)}px)`; });
  });
  return { ...l, build, start() { build(); l.start(); } };
}

const pieces = { 0: cover(), 2: modulo(), 3: echo(), 4: tide(), 5: misreg(), 6: slice() };
function stopPieces() { for (const k in pieces) pieces[k].stop?.(); }

// colophon
$('#copyMail').onclick = async () => {
  const out = $('#copyOut');
  try { await navigator.clipboard.writeText('hello@lushiqi.example'); out.textContent = '已复制 hello@lushiqi.example'; }
  catch { out.textContent = '浏览器不允许写入剪贴板，请手动复制：hello@lushiqi.example'; }
};

// ── boot ──────────────────────────────────────────────────────────────────
// ── the press: three plates, and the reader chooses the inks ───────────────
// The whole portfolio is one sheet and three colours. Which three is up to whoever is standing at the press —
// but every change of ink means washing a drum, and the print shop charges for that.
const INKS = [
  [['群青', '#2438c7'], ['墨黑', '#1d2429'], ['松绿', '#0e6a52'], ['酒红', '#8a1c3a'], ['茄紫', '#4a2aa8']],
  [['荧光粉', '#ff4fa3'], ['番茄红', '#ff4a2e'], ['荧光橙', '#ff8418'], ['水蓝', '#1aa6e6'], ['草绿', '#2bb35a']],
  [['柠檬黄', '#ffe14a'], ['薄荷', '#9fe6cb'], ['肉粉', '#ffc4d2'], ['天蓝', '#aeddff'], ['麦色', '#e9cf9a']],
];
const VARS = ['--blue', '--pink', '--yellow'], IKEY = 'onesheet.inks', FEE = 300;
let ink = { sel: [0, 0, 0], washes: 0 }; try { ink = { ...ink, ...JSON.parse(localStorage.getItem(IKEY) || '{}') }; } catch {}
const pass = $('#pass');
function paintInk() {
  ink.sel.forEach((k, i) => root.style.setProperty(VARS[i], INKS[i][k][1]));
  const names = ink.sel.map((k, i) => INKS[i][k][0]);
  $$('#inks button').forEach((b, i) => { b.style.background = INKS[i][ink.sel[i]][1]; b.setAttribute('aria-label', `第 ${i + 1} 块版：${names[i]}。点一下换墨`); b.title = `${names[i]} · 点一下换墨`; });
  $('#bill').textContent = ink.washes ? `换墨 ${ink.washes} 次　+¥${(ink.washes * FEE).toLocaleString('en-US')}` : '';
  $('#inkLine').textContent = `孔版三色：${names.join('、')}；其余颜色都是叠出来的`; $('#slugInk').textContent = names.join(' / ');
  $('#inkBill').textContent = ink.washes
    ? `读者在印刷机旁换了 ${ink.washes} 次墨，洗墨辊的钱多出 ¥${(ink.washes * FEE).toLocaleString('en-US')}。陆拾柒说没关系：三个颜色够用，是哪三个不要紧。`
    : '左上角那三个圆点是三只墨辊。想换颜色可以自己动手——印刷所按次收洗辊费。';
  $('#inkReset').hidden = !ink.sel.some(Boolean);
  try { localStorage.setItem(IKEY, JSON.stringify(ink)); } catch {}
}
function reink(i, to) {
  const k = to ?? (ink.sel[i] + 1) % INKS[i].length; if (k === ink.sel[i]) return;
  const apply = () => { ink.sel[i] = k; ink.washes++; paintInk(); pieces[cur]?.render?.(); };
  if (reduce) return apply();
  pass.style.background = INKS[i][k][1]; pass.getAnimations().forEach(a => a.cancel());
  const a = pass.animate([{ transform: 'translateX(-105%)' }, { transform: 'translateX(0)', offset: .46 }, { transform: 'translateX(0)', offset: .54 }, { transform: 'translateX(105%)' }], { duration: 620, easing: 'cubic-bezier(.6,0,.3,1)' });
  setTimeout(apply, 300); a.onfinish = () => { pass.style.background = ''; };
}
$('#inks').addEventListener('click', e => { const b = e.target.closest('button'); if (b) reink(+b.dataset.i); });
$('#inkReset').onclick = () => { ink.sel.forEach((k, i) => { if (k) setTimeout(() => reink(i, 0), i * 240); }); };
paintInk();
measure();
const m = location.hash.match(/^#p([0-7])$/);
if (m) { cur = +m[1]; theta = -MAP[cur][2]; }
if (location.hash === '#ov') ov = true;
pieces[6].build();
sync(); move(false);
document.fonts?.ready.then(() => pieces[2].render());
