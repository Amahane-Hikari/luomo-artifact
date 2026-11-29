// 沉青 — the page is a bolt of cloth. A fragment shader weaves it thread by
// thread; the reader dyes the whole site by lowering it into the vat.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── colour ─────────────────────────────────────────────────────────────────
const STOPS = [[0, 239, 232, 216], [.12, 213, 226, 227], [.28, 168, 197, 208], [.45, 110, 155, 185], [.62, 63, 109, 158], [.78, 39, 74, 128], [.9, 27, 48, 88], [1, 19, 28, 51]];
function ramp(d) { d = clamp(d, 0, 1); let k = 1; while (k < STOPS.length - 1 && d > STOPS[k][0]) k++; const a = STOPS[k - 1], b = STOPS[k], u = (d - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(c => a[c] + (b[c] - a[c]) * u); }
const css = c => `rgb(${c.map(Math.round).join(',')})`;
const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const depthOf = n => 1 - Math.exp(-n / 5.2);
const NAMES = [[.06, '本白'], [.22, '月白'], [.37, '缥'], [.52, '天蓝'], [.7, '靛青'], [.84, '藏青'], [.94, '绀青'], [2, '玄青']];
const nameOf = d => NAMES.find(n => d < n[0])[1];
const RANGE = [
  { id: 'yuebai', name: '月白', dips: 1, price: 180, use: '几乎是白的，只带一口凉气。做夏帐、衬里、贴身的衣裳。' },
  { id: 'piao', name: '缥', dips: 2, price: 210, use: '淡青里透一点绿，天将亮未亮的颜色。' },
  { id: 'tianlan', name: '天蓝', dips: 3, price: 240, use: '晴天正午的蓝。最挑手艺——浅色藏不住一点不匀。' },
  { id: 'dianqing', name: '靛青', dips: 5, price: 320, use: '人们说“蓝布”时想到的那种蓝。耐脏，耐磨，耐看。' },
  { id: 'zangqing', name: '藏青', dips: 9, price: 450, use: '深到发稳。做外衣、围裙、包袱皮，越旧越亮。' },
  { id: 'ganqing', name: '绀青', dips: 14, price: 620, use: '深蓝里泛一层红光。费缸，一年只出几匹。' },
  { id: 'xuanqing', name: '玄青', dips: 22, price: 880, use: '近乎黑，对着光才看得出是蓝。要染整整一个月。' },
];

// ── the loom: one full-screen fragment shader ──────────────────────────────
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uDpr, uScroll, uDepth, uOx, uFreshX, uTie, uMargin; uniform vec3 uPtr; uniform vec4 uBand[5];
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x), u.y); }
float fbm(vec2 p){ return vn(p)*.5+vn(p*2.03+7.1)*.3+vn(p*4.01+13.7)*.2; }
vec3 ramp(float d){
  vec3 c=vec3(.937,.910,.847);
  c=mix(c,vec3(.835,.886,.890),clamp(d/.12,0.,1.));
  c=mix(c,vec3(.659,.773,.816),clamp((d-.12)/.16,0.,1.));
  c=mix(c,vec3(.431,.608,.725),clamp((d-.28)/.17,0.,1.));
  c=mix(c,vec3(.247,.427,.620),clamp((d-.45)/.17,0.,1.));
  c=mix(c,vec3(.153,.290,.502),clamp((d-.62)/.16,0.,1.));
  c=mix(c,vec3(.106,.188,.345),clamp((d-.78)/.12,0.,1.));
  c=mix(c,vec3(.075,.110,.200),clamp((d-.90)/.10,0.,1.));
  return c; }
vec3 wet(float d){ return vec3(.937-d*.47,.910-d*.38,.847-d*.68); }   // leuco-indigo: yellow-green
float drape(vec2 q){ return fbm(q*.0017) + .4*sin(q.x*.0042+3.*vn(q*.0011)); }
float tie(vec2 w){
  if(uTie<.5) return 0.;
  if(uTie<1.5){ float c=44.; vec2 g=vec2(w.x/c, w.y/(c*.866)); float row=floor(g.y), off=mod(row,2.)*.5, col=floor(g.x-off);
    vec2 ctr=vec2((col+.5+off)*c,(row+.5)*c*.866)+(vec2(hash(vec2(col,row)),hash(vec2(row,col)+3.))-.5)*c*.12;
    float r=length(w-ctr)/c+(vn(w*.35)-.5)*.09; return smoothstep(.1,.17,r)*(1.-smoothstep(.3,.4,r)); }
  if(uTie<2.5){ float t=(w.x*.78+w.y*.62)*.052+3.4*fbm(w*.007); return smoothstep(.25,.8,.5+.5*sin(t))*(.7+.3*vn(vec2(w.x*.08,w.y*.012))); }
  if(uTie<3.5){ float c=150.; vec2 q=abs(fract(w/c)-.5)*2.; float s=q.x+q.y+(fbm(w*.03)-.5)*.2; return (1.-smoothstep(.52,.82,s))*smoothstep(.1,.22,s); }
  float c=220.; vec2 ci=floor(w/c); float m=0.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    vec2 id=ci+vec2(float(i),float(j)); vec2 ctr=(id+.5+(vec2(hash(id),hash(id+5.))-.5)*.45)*c; vec2 dd=w-ctr; float r=length(dd)/c, a=atan(dd.y,dd.x);
    m=max(m, smoothstep(.2,.75,.5+.5*sin(a*17.+r*9.+hash(id+9.)*6.))*(1.-smoothstep(.3,.46,r))*smoothstep(.02,.07,r)); }
  return m; }
void main(){
  vec2 p=vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uDpr;      // css px, y down
  vec2 w=vec2(p.x, p.y+uScroll);                                // position on the bolt
  float W=uRes.x/uDpr;
  // drape: large soft folds, lit from the upper left; a pillow under the finger
  float h0=drape(w), hx=drape(w+vec2(7.,0.))-h0, hy=drape(w+vec2(0.,7.))-h0;
  vec2 dp=p-uPtr.xy; float pr=uPtr.z*exp(-dot(dp,dp)/22500.);
  hx+=pr*dp.x*.00016; hy+=pr*dp.y*.00016;
  float shade=1.-(hx*.9+hy*.7)*5.5;
  // plain weave: warp over weft, every thread a little different
  vec2 c=w/3.2, id=floor(c), f=fract(c);
  float over=mod(id.x+id.y,2.);
  float th=mix(sin(f.y*3.14159),sin(f.x*3.14159),over);
  float var=mix(hash(vec2(id.y,7.)),hash(vec2(id.x,3.)),over);
  float slub=mix(vn(vec2(w.x*.012,id.y*.37)),vn(vec2(id.x*.31,w.y*.012)),over);
  float weave=.86+.16*th+(var-.5)*.06+(slub-.5)*.07;
  // dye
  float d=uDepth*step(p.x,uFreshX);
  // the resist pattern keeps to the selvedges and to the stretches of bare cloth between chapters; text gets plain ground
  float xn=min(p.x,W-p.x)/W, zone=1.-smoothstep(uMargin-.022,uMargin+.012,xn);
  for(int i=0;i<5;i++){ vec4 b=uBand[i]; zone=max(zone, smoothstep(b.x,b.x+90.,w.y)*(1.-smoothstep(b.y-90.,b.y,w.y))*smoothstep(b.z*W,b.z*W+110.,p.x)*(1.-smoothstep(b.w*W-110.,b.w*W,p.x))); }
  float m=tie(w)*zone;
  d*=(.9+.2*fbm(w*.0045)+.05*(vn(vec2(w.x*.09,w.y*.003))-.5))*(1.-.95*m)*(.95+.1*var);
  d=clamp(d,0.,1.);
  float oxl=smoothstep(0.,.3,uOx*1.3-.3*fbm(w*.006+3.));        // it turns blue in patches, not all at once
  vec3 col=mix(wet(d),ramp(d),oxl)*(1.-.13*(1.-oxl)*step(.001,d));
  col*=weave*shade;
  col*=1.-.3*smoothstep(30.,0.,abs(p.x-uFreshX));                // the fold where the new cloth is laid over
  gl_FragColor=vec4(col,1.);
}`;
const canvas = $('#bolt');
const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
let U = null, dirty = true, dpr = 1;
if (gl) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  U = Object.fromEntries(['uRes', 'uDpr', 'uScroll', 'uDepth', 'uOx', 'uFreshX', 'uTie', 'uMargin', 'uPtr', 'uBand'].map(n => [n, gl.getUniformLocation(prog, n)]));
} else canvas.remove();
function resize() {
  if (!gl) return;
  dpr = Math.min(devicePixelRatio || 1, innerWidth * innerHeight > 1.6e6 ? 1.5 : 2);
  canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
  gl.viewport(0, 0, canvas.width, canvas.height); dirty = true;
}
addEventListener('resize', resize); addEventListener('scroll', () => dirty = true, { passive: true });
// where the bare cloth is: each .swath, plus a little of the breathing room around it
const bands = new Float32Array(20);
function measureBands() {
  bands.fill(0); const vh = innerHeight;
  $$('.swath').slice(0, 5).forEach((el, i) => { const top = el.getBoundingClientRect().top + scrollY; bands.set([top - 20, top + el.offsetHeight + 20, -1, 2], i * 4); });
  dirty = true;
}
addEventListener('resize', measureBands);

// ── state ──────────────────────────────────────────────────────────────────
const KEY = 'chenqing.bolt';
let st = { n: 0, dips: 0, tie: 2 }; try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const qs = new URLSearchParams(location.search), preset = qs.has('dye');     // ?dye=9&tie=4 shows a finished bolt without touching saved state
if (preset) st = { n: +qs.get('dye') || 0, dips: Math.round(+qs.get('dye') || 0), tie: clamp(+qs.get('tie') || 0, 0, 4) };
const persist = () => { if (preset) return; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
let ox = 1, oxStart = 0, freshX = 1e6, lv = 0, target = 0, held = false, wantLift = false, sunkAt = 0, auto = null, wipe = null;
const ptr = { x: -999, y: -999, k: 0, want: 0, at: 0 };
const sayEl = $('#say'), say = t => sayEl.textContent = t;
// the dyer's work is counting: under the surface the vat counts for you, in the numerals the count is kept in
const CN = '零一二三四五六七八九', cn = n => n < 10 ? CN[n] : n < 20 ? '十' + (n % 10 ? CN[n % 10] : '') : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
const countEl = $('#count'); let shown = 0;
const showCount = (t, small) => { countEl.textContent = t; countEl.classList.toggle('small', !!small); countEl.classList.add('on'); };
const hideCount = () => { shown = 0; countEl.classList.remove('on'); };

function applyDepth() {    // everything that depends on how blue the bolt is
  const d = depthOf(st.n), c = ramp(d), name = nameOf(d);
  document.documentElement.style.setProperty('--shade', css(c));
  document.body.classList.toggle('deep', contrast([251, 248, 241], c) > contrast([16, 26, 56], c));
  $('#dipN').textContent = st.dips ? `第 ${st.dips} 浸` : '未下缸';
  $('#shadeName').textContent = name;
  $$('#range li').forEach(li => li.setAttribute('aria-current', li.dataset.name === name));
  $$('#scale button').forEach(b => b.setAttribute('aria-current', b.dataset.name === name));
  dirty = true; persist();
}

// ── the vat: rises over the whole page ─────────────────────────────────────
const vat = $('#vat'), surfFill = $('#surfFill'), surfLine = $('#surfLine'), seal = $('#dip');
$('#foam').innerHTML = Array.from({ length: 16 }, (_, i) => { const s = 6 + (i * 37 % 13); return `<i style="left:${(i * 61 + 7) % 97}%;width:${s}px;height:${s * .62}px"></i>`; }).join('');
function press() {
  if (auto || wipe || held) return;
  if (ox < 1 && st.dips && !reduce) {      // dipped green, it takes nothing: the blue has to finish arriving first
    say('还绿着呢。等它在空气里蓝透了，再下缸。'); seal.classList.remove('no'); void seal.offsetWidth; seal.classList.add('no'); return;
  }
  held = true; wantLift = false; target = 1; seal.classList.add('held');
  say('布下去了。慢慢数，数得越久，吃色越深。');
}
function release() { if (!held) return; held = false; seal.classList.remove('held'); wantLift = true; }
function lift() {          // still under the surface: this is the moment the dye takes
  const cnt = clamp(Math.floor((performance.now() - sunkAt) / 900) + 1, 1, 60);
  st.n = Math.min(26, st.n + .6 + 1.4 * (1 - Math.exp(-cnt / 12))); st.dips++; hideCount();
  ox = reduce ? 1 : 0; oxStart = 0; wantLift = false; sunkAt = 0; target = 0; document.documentElement.style.setProperty('--oxa', ox);
  applyDepth();
  say(reduce ? `数到${cn(cnt)}。${nameOf(depthOf(st.n))}。` : `数到${cn(cnt)}，出缸。现在是黄绿色的——等它自己变蓝。`);
}
seal.addEventListener('pointerdown', e => { seal.setPointerCapture(e.pointerId); press(); });
seal.addEventListener('pointerup', release); seal.addEventListener('pointercancel', release);
seal.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } });
seal.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') release(); });
seal.addEventListener('blur', release); seal.addEventListener('contextmenu', e => e.preventDefault());

function fresh(then) {     // lay a new white bolt over the old one, from the right
  if (wipe || auto || lv > .01) return;
  if (st.n === 0 || reduce) { st.n = 0; st.dips = 0; applyDepth(); then?.(); return; }
  wipe = { t0: performance.now(), then, flipped: false }; say('换一匹白布。');
}
function dyeTo(r) {
  if (auto || wipe || held || lv > .01) return;
  const go = () => {
    if (reduce) { st.n = st.dips = r.dips; ox = 1; applyDepth(); say(`${r.dips} 浸，${r.name}。`); return; }
    auto = { dips: r.dips, i: Math.min(Math.floor(st.n), r.dips - 1), name: r.name }; target = 1;
    say(`${r.name}要浸 ${r.dips} 遍。一遍一遍来。`);
  };
  st.n > r.dips - .2 ? fresh(go) : go();
}
$('#fresh').onclick = () => fresh(() => say('一匹新的白布。'));

// ── pointer: the cloth gives a little under the hand ───────────────────────
addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.want = 1; ptr.at = performance.now(); dirty = true; }, { passive: true });

// ── frame ──────────────────────────────────────────────────────────────────
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  // liquid level
  if (lv !== target) { const sp = auto ? 3.4 : 1; lv = reduce ? target : clamp(lv + clamp(target - lv, -dt * .78 * sp, dt * .95 * sp), 0, 1); }
  if (auto) {                               // many dips, told quickly: down, count one, up to breathe, down again
    if (target === 1 && lv >= .999) {
      auto.i++; st.n = st.dips = auto.i; ox = 0; oxStart = 0; document.documentElement.style.setProperty('--oxa', 0); applyDepth(); showCount(`第${cn(auto.i)}浸`, true);
      if (auto.i >= auto.dips) { say(`${cn(auto.dips)}遍了。出缸，等它变蓝。`); auto = null; target = 0; setTimeout(hideCount, 900); }
      else target = .52;
    } else if (target === .52 && lv <= .521) target = 1;
  }
  if (lv >= .999) {
    if (!auto && !sunkAt && (held || wantLift)) sunkAt = now;
    if (!auto && sunkAt && wantLift) lift();
  }
  if (sunkAt && held && !auto) {
    const c = clamp(Math.floor((now - sunkAt) / 900) + 1, 1, 60);
    if (c !== shown) { shown = c; showCount(cn(c)); if (c === 60) say('数到六十了。够了，提起来吧。'); }
  }
  const airing = ox < 1 && lv < .05 && !auto;
  if (airing !== seal.classList.contains('airing')) { seal.classList.toggle('airing', airing); seal.innerHTML = airing ? '<b>晾着</b><small>等它变蓝</small>' : '<b>入缸</b><small>按住</small>'; }
  const H = innerHeight + 60;
  vat.style.height = (lv * H).toFixed(1) + 'px'; vat.style.visibility = lv > 0 ? 'visible' : 'hidden';
  document.body.classList.toggle('under', lv > .14);
  if (lv > 0 && lv < 1) {
    const t = now / 1000, k = lv === target ? .6 : 1; let d = '';
    for (let x = 0; x <= 1200; x += 50) d += `${x ? 'L' : 'M'}${x},${(30 + k * (10 * Math.sin(x * .011 + t * 1.7) + 6 * Math.sin(x * .023 - t * 2.3))).toFixed(1)}`;
    surfLine.setAttribute('d', d); surfFill.setAttribute('d', d + 'L1200,60L0,60Z');
  }
  // oxidation starts once the cloth is back in the air
  if (ox < 1 && lv < .6) {
    if (!oxStart) oxStart = now;
    const u = clamp((now - oxStart) / 5200, 0, 1); ox = u * u * (3 - 2 * u); dirty = true; document.documentElement.style.setProperty('--oxa', ox.toFixed(2));
    if (ox >= 1) say(`定住了——${nameOf(depthOf(st.n))}。要再深一分，就再浸一次。`);
  }
  // fresh bolt wipe
  if (wipe) {
    const u = clamp((now - wipe.t0) / 950, 0, 1), e = u * u * (3 - 2 * u);
    freshX = (1 - e) * (innerWidth + 40) - 40; dirty = true;
    if (e > .5 && !wipe.flipped) { wipe.flipped = true; document.body.classList.remove('deep'); }
    if (u >= 1) { const then = wipe.then; wipe = null; freshX = 1e6; st.n = 0; st.dips = 0; ox = 1; applyDepth(); then?.(); }
  }
  // pointer pillow eases in, then lets go
  if (now - ptr.at > 1400) ptr.want = 0;
  if (Math.abs(ptr.want - ptr.k) > .002) { ptr.k += (ptr.want - ptr.k) * Math.min(1, dt * 5); dirty = true; }
  if (gl && dirty && !document.hidden) {
    dirty = false;
    const small = innerWidth < 760;
    gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uScroll, scrollY);
    gl.uniform1f(U.uDepth, depthOf(st.n)); gl.uniform1f(U.uOx, ox); gl.uniform1f(U.uFreshX, freshX); gl.uniform1f(U.uTie, st.tie);
    gl.uniform1f(U.uMargin, small ? 0 : .042); gl.uniform4fv(U.uBand, bands);
    gl.uniform3f(U.uPtr, ptr.x, ptr.y, reduce ? 0 : ptr.k);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(frame);
}

// ── 色: the range ──────────────────────────────────────────────────────────
$('#range').innerHTML = RANGE.map(r => `<li data-name="${r.name}"><span class="chip" style="background:${css(ramp(depthOf(r.dips)))}"></span><b>${r.name}</b><span class="dips">${r.dips} 浸</span><span class="use">${r.use}</span><span class="price">¥ ${r.price}<small>/ 米</small></span><span class="acts"><button type="button" data-dye="${r.id}" aria-label="把页面染成${r.name}">染成此色</button><button type="button" data-add="${r.id}" aria-label="把${r.name}加入询价单">加入询价单</button></span></li>`).join('');
$('#scale').innerHTML = RANGE.map(r => `<button type="button" data-dye="${r.id}" data-name="${r.name}" style="background:${css(ramp(depthOf(r.dips)))}" aria-label="染成${r.name}，${r.dips} 浸" title="${r.name} · ${r.dips} 浸"></button>`).join('');

// ── 扎: resist ─────────────────────────────────────────────────────────────
const TIES = [
  ['不扎', '<path d="M12 22h44M12 34h44M12 46h44" />', '不扎，整匹匀染。'],
  ['鱼子缬', '<g>' + [18, 34, 50].map(y => [18, 34, 50].map(x => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')).join('') + '</g>', '用线一粒一粒扎起小疙瘩，染出来是一圈圈白环。'],
  ['岚纹', '<path d="M4 30L30 4M4 50L50 4M12 64L64 12M32 64L64 32M52 64L64 52"/>', '把布斜着缠在木棍上再推皱，染出像斜风细雨的纹。'],
  ['夹缬', '<path d="M34 6L62 34L34 62L6 34ZM34 22L46 34L34 46L22 34Z"/>', '布折成方块，用两块木板夹紧，板压住的地方留白。'],
  ['蜘蛛绞', '<path d="M34 34L34 8M34 34L34 60M34 34L8 34M34 34L60 34M34 34L16 16M34 34L52 52M34 34L52 16M34 34L16 52"/><circle cx="34" cy="34" r="20"/>', '揪起一点布，从尖到根一圈圈缠线，拆开是一朵放射的花。'],
];
$('#ties').innerHTML = TIES.map((t, i) => `<button type="button" role="radio" data-tie="${i}" aria-checked="${i === st.tie}" tabindex="${i === st.tie ? 0 : -1}"><svg viewBox="0 0 68 68" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${t[1]}</svg>${t[0]}</button>`).join('');
function setTie(i, focus) {
  const done = () => { st.tie = i; persist(); dirty = true; $$('#ties button').forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; if (k === i && focus) b.focus(); }); $('#tieSay').textContent = TIES[i][2] + (i ? ' 入缸之后，往下看那一段空布。' : ''); };
  st.n > 0 ? fresh(done) : done();
}
$('#ties').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTie(+b.dataset.tie); });
$('#ties').addEventListener('keydown', e => { const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (d) { e.preventDefault(); setTie((st.tie + d + TIES.length) % TIES.length, true); } });

// ── 询价单 ─────────────────────────────────────────────────────────────────
const DKEY = 'chenqing.dan';
let dan = {}; try { dan = JSON.parse(localStorage.getItem(DKEY)) || {}; } catch {}
function paintDan(msg = '') {
  try { localStorage.setItem(DKEY, JSON.stringify(dan)); } catch {}
  const rows = RANGE.filter(r => dan[r.id]), total = rows.reduce((a, r) => a + r.price * dan[r.id], 0);
  $('#danCount').textContent = rows.length;
  $('#danBody').innerHTML = rows.length
    ? `<table>${rows.map(r => `<tr><td><span class="chip" style="background:${css(ramp(depthOf(r.dips)))}"></span></td><td>${r.name}　<i>${r.dips} 浸</i></td><td><span class="step"><button type="button" data-step="-1" data-id="${r.id}" aria-label="${r.name} 减半米">−</button><span class="num">${dan[r.id].toFixed(1)} 米</span><button type="button" data-step="1" data-id="${r.id}" aria-label="${r.name} 加半米">+</button></span></td><td class="num">¥ ${(r.price * dan[r.id]).toFixed(0)}</td></tr>`).join('')}<tr class="total"><td></td><td>合计（不含运费）</td><td></td><td class="num">¥ ${total.toFixed(0)}</td></tr></table><div class="btns"><button type="button" class="solid" id="danCopy">复制询价单</button><button type="button" id="danClear">清空</button><output role="status">${msg}</output></div>`
    : `<p class="empty">询价单是空的。到「色」里挑一种蓝，点「加入询价单」。</p>`;
}
document.addEventListener('click', async e => {
  const dye = e.target.closest('[data-dye]'), add = e.target.closest('[data-add]'), stp = e.target.closest('[data-step]');
  if (dye) dyeTo(RANGE.find(r => r.id === dye.dataset.dye));
  else if (add) { const r = RANGE.find(r => r.id === add.dataset.add); dan[r.id] = (dan[r.id] || 0) + 1; paintDan(); add.textContent = `已加入 ${dan[r.id].toFixed(1)} 米`; }
  else if (stp) { const id = stp.dataset.id; dan[id] = Math.max(0, (dan[id] || 0) + stp.dataset.step * .5); if (!dan[id]) delete dan[id]; paintDan(); $(`[data-step="${stp.dataset.step}"][data-id="${id}"]`)?.focus(); }
  else if (e.target.id === 'danClear') { dan = {}; paintDan(); }
  else if (e.target.id === 'danCopy') {
    const rows = RANGE.filter(r => dan[r.id]), text = ['沉青 · 询价单', ...rows.map(r => `${r.name}（${r.dips} 浸）　${dan[r.id].toFixed(1)} 米 × ¥${r.price} = ¥${(r.price * dan[r.id]).toFixed(0)}`), `合计 ¥${rows.reduce((a, r) => a + r.price * dan[r.id], 0).toFixed(0)}（不含运费）`].join('\n');
    let msg = '已复制到剪贴板。'; try { await navigator.clipboard.writeText(text); } catch { msg = '浏览器不允许写入剪贴板，请手动抄录。'; }
    paintDan(msg);
  }
});

resize(); applyDepth(); paintDan(); measureBands(); new ResizeObserver(measureBands).observe($('main'));
say(st.dips ? '上次染到这里。可以接着浸。' : '');
requestAnimationFrame(frame);
