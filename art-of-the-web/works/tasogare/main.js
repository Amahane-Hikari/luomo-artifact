// 黄昏、忘れ物係にて — the page is night; the lantern in your hand is the dusk.
// Two paintings share one composition: the empty platform at night lies on top,
// and the lantern cuts a hole through it to the evening when everyone was there.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;

// ── the painting covers the viewport, keeping the girl in frame ────────────
const plate = $('#plate'), night = $('#night'), kv = $('#kv');
let P = { x: 0, y: 0, w: 1, h: 1 };
function layout() {
  const vw = innerWidth, vh = kv.clientHeight, w = Math.max(vw, vh * 1.5), h = w / 1.5;
  P = { w, h, x: clamp(vw / 2 - w * .66, vw - w, 0), y: clamp(vh / 2 - h * .52, vh - h, 0) };
  Object.assign(plate.style, { left: P.x + 'px', top: P.y + 'px', width: w + 'px', height: h + 'px' });
}
layout(); addEventListener('resize', layout);

// ── lantern ────────────────────────────────────────────────────────────────
const dark = $('#dark'), glow = $('#glow'), raiseBtn = $('#raise'), yoi = $$('[data-yoi]');
const L = { x: innerWidth * .6, y: innerHeight * .62, tx: 0, ty: 0, hold: 0, holding: false, seenAt: -1e9, lit: false };
const girl = () => ({ x: P.x + P.w * .615, y: P.y + P.h * (coarse ? .57 : .62) - scrollY });
addEventListener('pointermove', e => { if (e.pointerType === 'touch' && !e.isPrimary) return; L.tx = e.clientX; L.ty = e.clientY; L.seenAt = performance.now(); }, { passive: true });
addEventListener('pointerdown', e => { L.tx = e.clientX; L.ty = e.clientY; L.seenAt = performance.now(); }, { passive: true });
const hold = on => { if (on && !L.holding) cur.raises++; L.holding = on; raiseBtn.classList.toggle('held', on); };
raiseBtn.addEventListener('pointerdown', e => { raiseBtn.setPointerCapture(e.pointerId); hold(true); });
raiseBtn.addEventListener('pointerup', () => hold(false)); raiseBtn.addEventListener('pointercancel', () => hold(false));
raiseBtn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); hold(true); } });
raiseBtn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') hold(false); });
raiseBtn.addEventListener('blur', () => hold(false)); raiseBtn.addEventListener('contextmenu', e => e.preventDefault());
// anywhere on the page: press and hold the mouse (or hold L) to lift the lantern high
addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('a, button, input, .vn, .eki')) hold(true); });
addEventListener('keydown', e => { if ((e.key === 'l' || e.key === 'L') && !e.repeat && !e.metaKey && !e.ctrlKey) hold(true); });
addEventListener('keyup', e => { if (e.key === 'l' || e.key === 'L') hold(false); });
addEventListener('pointerup', e => { if (e.pointerType === 'mouse' && !raiseBtn.matches(':active')) hold(false); });
$('#lampBtn').onclick = () => {
  L.lit = !L.lit; document.body.classList.toggle('lit', L.lit);
  $('#lampBtn').setAttribute('aria-pressed', !L.lit); $('#lampBtn').textContent = L.lit ? '提灯 · 关' : '提灯 · 开';
};

let lastT = performance.now(), lastSig = '';
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  if (document.hidden || L.lit) return;
  const vw = innerWidth, vh = innerHeight, k = reduce ? 1 : 1 - Math.exp(-dt / .11);
  // where the lantern wants to be: the pointer; else beside the girl; else mid-screen
  const fresh = now - L.seenAt < (coarse ? 2600 : 6e4);
  let tx, ty;
  if (fresh) { tx = L.tx; ty = L.ty; }
  else if (scrollY < vh * .55) { const g = girl(), t = reduce ? 0 : now; tx = g.x + Math.sin(t / 2300) * P.w * .05; ty = g.y + Math.cos(t / 3100) * P.h * .035; }
  else { tx = vw * .5; ty = vh * .46; }
  L.x += (tx - L.x) * k; L.y += (ty - L.y) * k;
  L.hold += ((L.holding ? 1 : 0) - L.hold) * (reduce ? 1 : 1 - Math.exp(-dt / (L.holding ? .55 : .3)));
  const base = clamp(Math.min(vw, vh) * (coarse ? .38 : .29), 140, 340), R = base + L.hold * L.hold * Math.hypot(vw, vh) * 1.2;
  const sig = `${L.x.toFixed(1)},${L.y.toFixed(1)},${R.toFixed(1)},${scrollY | 0}`;
  if (sig === lastSig) return; lastSig = sig;
  const r = kv.getBoundingClientRect();
  if (r.bottom > 0) {
    night.style.setProperty('--mx', (L.x - r.left - P.x).toFixed(1) + 'px');
    night.style.setProperty('--my', (L.y - r.top - P.y).toFixed(1) + 'px');
    night.style.setProperty('--mr', R.toFixed(1) + 'px');
  }
  // past the painting, night is a grade, not a blackout: everything stays readable in cold moonlight,
  // and the lantern gives its circle of the page its colour back
  const ds = dark.style;
  ds.setProperty('--dk', (smooth(vh * .3, vh * .9, scrollY)).toFixed(3));
  ds.setProperty('--hx', L.x.toFixed(1) + 'px'); ds.setProperty('--hy', L.y.toFixed(1) + 'px');
  ds.setProperty('--h0', (R * .5).toFixed(0) + 'px'); ds.setProperty('--h1', (R * 1.08).toFixed(0) + 'px');
  // a few lines exist only in lamplight
  for (const el of yoi) {
    const b = el.getBoundingClientRect(); if (b.bottom < -R || b.top > vh + R) continue;
    el.style.setProperty('--lx', (L.x - b.left).toFixed(1) + 'px'); el.style.setProperty('--ly', (L.y - b.top).toFixed(1) + 'px'); el.style.setProperty('--lr', (R * .96).toFixed(0) + 'px');
  }
  const gr = Math.min(R, 420);
  glow.style.width = glow.style.height = gr * 2 + 'px';
  glow.style.transform = `translate(${(L.x - gr).toFixed(1)}px,${(L.y - gr).toFixed(1)}px)`;
  glow.style.opacity = (1 - L.hold).toFixed(2);
  ambience(L.hold);
}
requestAnimationFrame(frame);

// ── ambience: surf at night; the crossing bell belongs to the dusk ─────────
let ctx = null, bell = null, snd = false;
function ambience(h) { if (ctx && bell) bell.gain.setTargetAtTime(snd && h > .5 && scrollY < innerHeight ? .045 : 0, ctx.currentTime, .25); }
$('#sndBtn').onclick = () => {
  snd = !snd; $('#sndBtn').setAttribute('aria-pressed', snd); $('#sndBtn').textContent = snd ? '环境音 · 开' : '环境音 · 关';
  if (snd && !ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); const master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 430;
    const sea = ctx.createGain(); sea.gain.value = .07;
    const lfo = ctx.createOscillator(); lfo.frequency.value = .11; const depth = ctx.createGain(); depth.gain.value = .05; lfo.connect(depth); depth.connect(sea.gain); lfo.start();
    ns.connect(lp); lp.connect(sea); sea.connect(master); ns.start();
    bell = ctx.createGain(); bell.gain.value = 0; const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2400; bell.connect(tone); tone.connect(master);
    const sq = ctx.createOscillator(); sq.type = 'square'; sq.frequency.value = 2.1; sq.start();
    [[698, .5], [784, -.5]].forEach(([f, s]) => { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; const g = ctx.createGain(); g.gain.value = .5; const m = ctx.createGain(); m.gain.value = s; sq.connect(m); m.connect(g.gain); o.connect(g); g.connect(bell); o.start(); });
    ctx._master = master;
  }
  if (ctx) { ctx.resume(); ctx._master.gain.setTargetAtTime(snd ? 1 : 0, ctx.currentTime, .1); }
};

// ── 駅名標: the station sign is the navigation ─────────────────────────────
const stops = $$('main > [data-name]');
let curStop = -1;
function sign() {
  const y = scrollY + innerHeight * .42;
  let i = 0; stops.forEach((s, k) => { if (s.offsetTop <= y) i = k; });
  if (i === curStop) return; curStop = i;
  const s = stops[i], p = stops[i - 1], n = stops[i + 1];
  $('#ekiKana').textContent = s.dataset.kana; $('#ekiName').textContent = s.dataset.name; $('#ekiRoma').textContent = s.dataset.roma;
  const set = (a, t) => { a.hidden = !t; if (t) { a.href = '#' + t.id; a.querySelector('b').textContent = t.dataset.name; a.setAttribute('aria-label', (a.id === 'ekiPrev' ? '上一站：' : '下一站：') + t.dataset.name); } };
  set($('#ekiPrev'), p); set($('#ekiNext'), n);
}
addEventListener('scroll', sign, { passive: true }); addEventListener('resize', sign); sign();

// ── 登場人物 ───────────────────────────────────────────────────────────────
const CAST = {
  mio: { sx: 12.5, role: '忘れ物係 · 失物招领员', name: '<ruby>澪<rt>みお</rt></ruby>', body: '汐见滨站失物招领处的值班员，总是提着一盏不会灭的手提灯。她叫得出每一件失物的编号，却记不清自己是哪一天来到这里的。', quote: '“忘掉的东西，会记得您。”', secret: '她胸前的名牌上，名字那一栏是空的。' },
  tabi: { sx: 36.5, role: '旅人 · 也就是你', name: '<ruby>あなた<rt>你</rt></ruby>', body: '在末班车之前下错了站的旅人。手里有一张没有剪过的车票，目的地那一栏是空白的。你确信自己是来找东西的。', quote: '“我是不是……来过这里？”', secret: '你的皮箱很轻。里面只有一只透明伞的伞套。' },
  shasho: { sx: 62, role: '黄昏列车乘务员', name: '<ruby>車掌<rt>しゃしょう</rt></ruby>', body: '那班没有时刻的列车上唯一的乘务员。帽檐压得很低，从不开口；只在每一件失物被领走的时候，用剪票钳在空中“咔”地剪一下。', quote: '“…………”', secret: '帽檐底下没有脸，只有一小块傍晚的天色。' },
  neko: { sx: 86.5, role: '站长 · 三花猫', name: '<ruby>最中<rt>もなか</rt></ruby>', body: '汐见滨站的站长。白天睡在检票口的纸箱里，黄昏时沿着站台巡视一圈。澪说，它记得每一个来过的人的名字。', quote: '“喵。”', secret: '它的影子，比它多出一条尾巴。' },
};
const tabs = $$('.who [role=tab]'), lineup = $('#lineup');
function pickCast(id, focus) {
  const c = CAST[id];
  tabs.forEach(t => { const on = t.dataset.c === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus({ preventScroll: true }); });
  lineup.style.setProperty('--sx', c.sx + '%'); lineup.style.setProperty('--sxn', c.sx / 100);
  $('#castRole').textContent = c.role; $('#castName').innerHTML = c.name; $('#castBody').textContent = c.body; $('#castQuote').textContent = c.quote; $('#castSecret').textContent = c.secret;
  const p = $('#castPanel'); p.setAttribute('aria-labelledby', 'tab-' + id);
  p.classList.remove('swap'); void p.offsetWidth; p.classList.add('swap');
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => pickCast(t.dataset.c));
  t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pickCast(tabs[(i + d + tabs.length) % tabs.length].dataset.c, true); } });
});

// ── 切符: four lost things, four tickets ───────────────────────────────────
const ITEMS = [
  { no: '0147', wa: '第一話', to: '透明傘', zh: '透明伞', pos: '0 0', place: '二号车 · 行李架', body: '一把便利店里卖的透明伞，伞骨断了一根。它的主人只在下雨的日子想起某个人，雨一停，就又忘了。澪说，这种失物最难还——因为对方并不想要回来。' },
  { no: '0212', wa: '第二話', to: '七枚目の写真', zh: '第七张照片', pos: '100% 0', place: '一号车 · 靠海一侧的座位', body: '一台二十四张装的胶片相机，只拍了七张。前六张是同一片海；第七张按下快门的时候，拍照的人回了头。' },
  { no: '0305', wa: '第三話', to: '自転車のベル', zh: '自行车铃', pos: '0 100%', place: '车门边 · 地板上', body: '一枚被拧下来的车铃，按一下，还响。每天傍晚，有人会在坡道下面按两声，等另一辆车回应。后来，只剩下一声。' },
  { no: '0400', wa: '第四話', to: '宛名のない手紙', zh: '没有收件人的信', pos: '100% 100%', place: '乘务员室 · 帽子里', body: '信封封好了，邮票也贴了，收件人那一栏却是空的。澪头一次不知道该把东西还给谁——直到她认出了信封上的字迹。' },
];

// ── お預かり: the office keeps what a visitor leaves behind ────────────────
// The only thing anyone can forget on a web page is the time they spent on it. So that is what gets handed in:
// when you go, the stay is logged; when you come back, there is a tag with your name left blank, waiting.
const AKEY = 'tasogare.azukari', CNUM = '零一二三四五六七八九';
const cnum = n => n > 99 ? String(n) : n < 10 ? CNUM[n] : n < 20 ? '十' + (n % 10 ? CNUM[n % 10] : '') : CNUM[Math.floor(n / 10)] + '十' + (n % 10 ? CNUM[n % 10] : '');
const two = n => n === 2 ? '两' : cnum(n);
const span = s => s < 60 ? `${cnum(Math.max(1, Math.round(s)))}秒` : s < 3600 ? `${two(Math.floor(s / 60))}分${Math.round(s % 60) ? cnum(Math.round(s % 60)) + '秒' : '钟'}` : s < 86400 ? `${two(Math.floor(s / 3600))}小时${Math.floor(s % 3600 / 60) ? cnum(Math.floor(s % 3600 / 60)) + '分' : ''}` : `${two(Math.floor(s / 86400))}天`;
const p2 = n => String(n).padStart(2, '0');
const cur = { stay: 0, raises: 0 };
let kept = null, hiddenAt = 0;
try { const r = JSON.parse(localStorage.getItem(AKEY)); if (r && r.stay >= 5 && Date.now() - r.at > 30000) kept = r; } catch {}
const logStay = () => { if (cur.stay < 5 || kept) return; try { localStorage.setItem(AKEY, JSON.stringify({ at: Date.now(), stay: cur.stay, raises: cur.raises })); } catch {} };
setInterval(() => { if (!document.hidden) cur.stay++; }, 1000);
addEventListener('pagehide', logStay);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); logStay(); return; }
  if (!kept && hiddenAt && Date.now() - hiddenAt > 20000 && cur.stay >= 5) {      // stepped away and came back within the same visit
    kept = { at: hiddenAt, stay: cur.stay, raises: cur.raises }; cur.stay = 0; cur.raises = 0; welcomeBack();
  }
});
function welcomeBack() {
  document.body.classList.toggle('kaeri', !!kept);
  if (kept && shown !== 4) shown = 4;
  paintTickets();
}
function keptHTML() {
  const d = new Date(kept.at), h = d.getHours() % 12 + d.getMinutes() / 60, m = d.getMinutes();
  const hand = (deg, len, w) => `<line x1="50" y1="50" x2="${(50 + len * Math.sin(deg * Math.PI / 180)).toFixed(1)}" y2="${(50 - len * Math.cos(deg * Math.PI / 180)).toFixed(1)}" stroke="#1b1530" stroke-width="${w}" stroke-linecap="round"/>`;
  const clock = `<svg class="tokei" viewBox="0 0 100 100" role="img" aria-label="停在 ${p2(d.getHours())}:${p2(m)} 的钟"><circle cx="50" cy="50" r="46" fill="#f6ead4" stroke="#1b1530" stroke-width="2.5"/>${Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="9" x2="50" y2="${i % 3 ? 13 : 16}" stroke="#1b1530" stroke-width="${i % 3 ? 1 : 2}" transform="rotate(${i * 30} 50 50)"/>`).join('')}${hand(h * 30, 24, 3)}${hand(m * 6, 35, 2)}<circle cx="50" cy="50" r="2.4" fill="#d8573f"/></svg>`;
  const away = (Date.now() - kept.at) / 1000;
  if (kept.done) return `${clock}<div><p class="tag">忘れ物 № ${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(m)} · 返却済</p><h3 lang="ja">ひとときの滞在<small>一段停留</small></h3><p class="body">已经还给本人了。</p><p class="body">您不在的这${span(away)}里，站台上的钟一格也没有走。</p></div>`;
  return `${clock}<div><p class="tag">忘れ物 № ${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(m)} · 拾得：一号站台 · 站牌下</p><h3 lang="ja">ひとときの滞在<small>一段停留</small></h3>`
    + `<p class="body">${d.getMonth() + 1} 月 ${d.getDate()} 日 ${p2(d.getHours())}:${p2(m)}。有人在这个站台上站了${span(kept.stay)}，${kept.raises ? `把灯举起过${two(kept.raises)}次` : '一次也没有把灯举起来'}，然后走了，什么也没有带走。</p>`
    + `<p class="body">澪不知道失主的名字，只在保管票上写了一行：<q>下次来的时候，还给本人。</q></p><p><button type="button" class="btn" id="uketori"><span lang="ja">受け取る</span>　认领</button></p></div>`;
}
const KKEY = 'tasogare.kippu';
let punched = []; try { punched = JSON.parse(localStorage.getItem(KKEY)) || []; } catch {}
let shown = punched.length ? punched[punched.length - 1] : -1;
const tickets = $('#tickets'), wasure = $('#wasure');
function paintTickets(snip = -1) {
  tickets.innerHTML = ITEMS.map((t, i) => `<button type="button" class="tk${i === snip ? ' snip' : ''}" data-i="${i}" aria-pressed="${punched.includes(i)}" aria-current="${i === shown}" aria-label="${t.wa}　${t.zh}${punched.includes(i) ? '（已剪票）' : ''}"><span class="no"><b>${t.wa}</b><i>№ ${t.no}</i></span><span class="from" lang="ja">汐見浜</span><span class="arrow">▶</span><span class="to" lang="ja">${t.to}</span><span class="fine" lang="ja">発売当日限り有効 · 下車前途無効</span></button>`).join('');
  if (kept) tickets.insertAdjacentHTML('beforeend', `<button type="button" class="tk mine" data-i="4" aria-pressed="${!!kept.done}" aria-current="${shown === 4}" aria-label="保管票：您上次落下的东西"><span class="no"><b>お預かり</b><i>保管票</i></span><span class="from" lang="ja">汐見浜</span><span class="arrow">▶</span><span class="to" lang="ja">あなた</span><span class="fine">${kept.done ? '返却済 · 已归还本人' : '失主姓名：＿＿＿＿　下次来的时候，还给本人'}</span></button>`);
  if (shown === 4 && kept) { wasure.innerHTML = keptHTML(); return; }
  const t = ITEMS[shown];
  wasure.innerHTML = t
    ? `<div class="art" style="background-position:${t.pos}" role="img" aria-label="${t.zh}"></div><div><p class="tag">忘れ物 № ${t.no} · 拾得：${t.place}</p><h3 lang="ja">${t.to}<small>${t.zh}</small></h3><p class="body">${t.body}</p></div>`
    : `<p class="hint" style="grid-column:1/-1">还没有一张车票被剪过。点一张试试——或者先去玩序章，澪会替你剪第一张。</p>`;
}
function punch(i, focus = true) {
  if (i === 4) { shown = 4; paintTickets(); if (focus) tickets.querySelector('[data-i="4"]')?.focus({ preventScroll: true }); return; }
  const fresh = !punched.includes(i);
  if (fresh) { punched.push(i); try { localStorage.setItem(KKEY, JSON.stringify(punched)); } catch {} }
  shown = i; paintTickets(fresh ? i : -1);
  if (focus) tickets.querySelector(`[data-i="${i}"]`)?.focus({ preventScroll: true });
}
tickets.addEventListener('click', e => { const b = e.target.closest('.tk'); if (b) punch(+b.dataset.i); });
wasure.addEventListener('click', e => {
  if (!e.target.closest('#uketori') || !kept) return;
  kept.done = true; try { localStorage.removeItem(AKEY); } catch {}
  document.body.classList.remove('kaeri'); paintTickets(); tickets.querySelector('[data-i="4"]')?.classList.add('snip');
});
if (shown > 3) shown = -1;
welcomeBack();

// ── 体験版: a small visual-novel engine ────────────────────────────────────
const vn = $('#vn'), bgEl = $('#vnBg'), box = $('#vnBox'), who = $('#vnWho'), say = $('#vnSay'), face = $('#vnFace'), choiceEl = $('#vnChoice');
const FACE = { '澪': 'mio', '？？？': 'mio', '猫': 'neko' };
const SCRIPT = [
  { bg: 'platform' },
  { t: '十七点四十七分。时刻表上，这个钟点是空白的。' },
  { t: '可是站台尽头的道口响了。一列没有亮行先牌的列车，慢慢停在我面前。' },
  { t: '车门开着。里面没有人，只有行李架上，整整齐齐地放着许多东西。' },
  { w: '？？？', t: '“请不要上车。那班车不载人的。”' },
  { t: '我回过头。一个戴着站务帽的女孩，提着一盏灯，站在站牌下面。' },
  { w: '澪', t: '“它只运被忘掉的东西。伞、钥匙、相机，偶尔也有名字。”' },
  { w: '澪', t: '“我是这里的失物招领员。您是来找东西的吧？”' },
  { choice: [['“是的，我丢了一样东西。”', 'a1'], ['“我不记得自己丢过什么。”', 'b1']] },
  { label: 'a1' }, { w: '澪', t: '“那就好办了。请告诉我，它是什么样子的？”' }, { t: '我张了张嘴，却一个字也说不出来。' }, { w: '澪', t: '“……没关系。来这里的人，起初都是这样。”' }, { jump: 'm1' },
  { label: 'b1' }, { w: '澪', t: '“来这里的人，都是这么说的。”' }, { w: '澪', t: '“不记得也没关系。忘掉的东西，会记得您。”' },
  { label: 'm1' },
  { bg: 'office' },
  { t: '招领处在站房的最里面。一整面墙的木格子，每一格里都亮着一点很小的光。' },
  { w: '澪', t: '“每一件失物都有编号。黄昏结束之前，我得替它们找到主人。”' },
  { w: '猫', t: '“喵。”' },
  { t: '柜台上的猫睁开一只眼睛，看了看我，又闭上了。' },
  { w: '澪', t: '“它叫最中，是站长。它说，您可以留下来帮忙。”' },
  { choice: [['“它什么都没说吧。”', 'a2'], ['“……请多指教，站长。”', 'b2']] },
  { label: 'a2' }, { w: '澪', t: '“您只是还听不懂。过几个黄昏就好了。”' }, { jump: 'm2' },
  { label: 'b2' }, { w: '猫', t: '“喵。”' }, { w: '澪', t: '“它很满意。”' },
  { label: 'm2' },
  { w: '澪', t: '“那么，从第一件开始吧。№ 0147，一把透明的伞。”' },
  { t: '她把伞递给我。伞柄碰到手心的一瞬间，我听见了雨声——' },
  { end: true },
];
const labels = {}; SCRIPT.forEach((n, i) => { if (n.label) labels[n.label] = i; });
let pc = 0, typing = 0, full = '', shownN = 0, auto = false, autoT = 0, started = false, log = [], curBg = '';
function setBg(name) {
  if (name === curBg) return; curBg = name;
  const old = bgEl.firstElementChild, el = document.createElement('i'); el.className = name; bgEl.append(el);
  if (name === 'platform') el.innerHTML = '<b class="vboard" lang="ja" aria-hidden="true"><small>しおみはま</small>汐見浜</b>';
  if (old) { old.classList.add('out'); setTimeout(() => old.remove(), reduce ? 0 : 950); }
}
function finishLine() {
  clearInterval(typing); typing = 0; say.textContent = full; box.classList.add('done');
  if (auto) { clearTimeout(autoT); autoT = setTimeout(advance, 900 + full.length * 55); }
}
function speaker(n) { who.textContent = n.w || ''; const f = FACE[n.w]; face.hidden = !f; face.className = 'face ' + (f || ''); }
function line(n) {
  speaker(n); full = n.t; shownN = 0; box.classList.remove('done'); box.hidden = false; log.push(n);
  if (reduce) { finishLine(); return; }
  say.textContent = ''; clearInterval(typing);
  typing = setInterval(() => { shownN = Math.min(full.length, shownN + 1); say.textContent = full.slice(0, shownN); if (shownN >= full.length) finishLine(); }, 30);
}
function run() {
  for (; pc < SCRIPT.length; pc++) {
    const n = SCRIPT[pc];
    if (n.bg) setBg(n.bg);
    if (n.jump) { pc = labels[n.jump]; continue; }
    if (n.t) { line(n); pc++; return; }
    if (n.choice) { ask(n); return; }
    if (n.end) { finish(); return; }
  }
}
function ask(n) {
  clearTimeout(autoT); box.hidden = true; choiceEl.hidden = false;
  choiceEl.innerHTML = n.choice.map(([t, to]) => `<button type="button" data-to="${to}">${t}</button>`).join('');
  choiceEl.querySelector('button').focus({ preventScroll: true });
}
choiceEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
  log.push({ w: '我', t: b.textContent }); choiceEl.hidden = true; pc = labels[b.dataset.to]; vn.focus({ preventScroll: true }); run();
});
function finish() { clearTimeout(autoT); box.hidden = true; $('#vnEnd').hidden = false; started = false; if (!punched.includes(0)) punch(0, false); }
function advance() {
  if (!started || !choiceEl.hidden || !$('#vnLog').hidden) return;
  clearTimeout(autoT); if (typing) finishLine(); else run();
}
function begin() {
  clearInterval(typing); clearTimeout(autoT); typing = 0;
  pc = 0; log = []; started = true; curBg = ''; bgEl.innerHTML = '';
  $('#vnStart').hidden = true; $('#vnEnd').hidden = true; choiceEl.hidden = true; $('#vnLog').hidden = true;
  vn.focus({ preventScroll: true }); run();
}
setBg('platform'); curBg = '';
$('#vnBegin').onclick = e => { e.stopPropagation(); begin(); };
$('#vnAgain').onclick = e => { e.stopPropagation(); begin(); };
$('#vnRestart').onclick = begin;
vn.addEventListener('click', e => { if (e.target.closest('button, a, .vn-log, .vn-end')) return; advance(); });
vn.addEventListener('keydown', e => {
  if (e.target.closest('button, a')) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); started ? advance() : $('#vnEnd').hidden && begin(); }
});
$('#vnAuto').onclick = () => { auto = !auto; $('#vnAuto').setAttribute('aria-pressed', auto); if (auto && started && !typing) advance(); else clearTimeout(autoT); };
$('#vnSkip').onclick = () => {
  if (!started) return; clearInterval(typing); clearTimeout(autoT); typing = 0;
  for (; pc < SCRIPT.length; pc++) {
    const n = SCRIPT[pc];
    if (n.bg) setBg(n.bg);
    if (n.jump) { pc = labels[n.jump]; continue; }
    if (n.t) { log.push(n); speaker(n); full = n.t; }
    if (n.choice) { say.textContent = full; ask(n); return; }
    if (n.end) { finish(); return; }
  }
};
const openLog = on => {
  $('#vnLog').hidden = !on;
  if (on) { $('#vnLogList').innerHTML = log.map(l => `<li><b>${l.w || ''}</b><span>${l.t}</span></li>`).join('') || '<li><b></b><span>还没有读过的台词。</span></li>'; $('#vnLog').scrollTop = 1e6; $('#vnLogClose').focus(); }
  else vn.focus({ preventScroll: true });
};
$('#vnLogBtn').onclick = () => openLog($('#vnLog').hidden);
$('#vnLogClose').onclick = e => { e.stopPropagation(); openLog(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#vnLog').hidden) openLog(false); });
