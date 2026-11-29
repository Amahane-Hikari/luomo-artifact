// 可见之声 Klangfiguren — one plate, played. A 3D instrument: the plate really
// bends, sand hops and settles on the nodal lines, and the camera does the teaching.
import * as THREE from '../../vendor/three.module.min.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 860px)').matches;
const PI = Math.PI;

// ── modes ─────────────────────────────────────────────────────────────────
const MODES = [];   // free square plate, cosine approximation
for (let n = 2; n <= 8; n++) for (let m = 1; m < n; m++) for (const s of [-1, 1]) MODES.push({ m, n, s, f: 38 * (m * m + n * n) * (1 + s * .035) });
MODES.sort((a, b) => a.f - b.f);
const BARS = [1, 2, 3, 4, 5, 6].map(n => ({ n, m: 0, s: 0, f: 55 * (n + .5) ** 2 }));   // the plate bending in one direction only
const uAt = (o, x, y) => Math.cos(o.n * PI * x) * Math.cos(o.m * PI * y) + o.s * Math.cos(o.m * PI * x) * Math.cos(o.n * PI * y);
const modeName = o => `(${o.m}, ${o.n})${o.s > 0 ? '⁺' : '⁻'}`;
const NOTE = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const noteOf = f => { const n = Math.round(12 * Math.log2(f / 440)) + 57; return NOTE[((n % 12) + 12) % 12] + Math.floor(n / 12); };
const F0 = 150, F1 = 5000, GAMMA = .014;
const freqOf = v => F0 * Math.pow(F1 / F0, v / 1000), valOf = f => Math.log(f / F0) / Math.log(F1 / F0) * 1000;

// ── state ─────────────────────────────────────────────────────────────────
let act = 0, actF = 0, kind = 'plate', barN = 2, plateF = MODES[8].f, bowing = false, pulseUntil = 0, micVoice = 0;
let acting = [], near = null, nearR = 0, vib = 0, activity = 0;
function respond() {
  if (kind === 'bar') { near = BARS[barN - 1]; nearR = 1; acting = [[near, 1]]; return; }
  near = null; nearR = 0; const all = [];
  for (const o of MODES) { const d = (plateF - o.f) / (GAMMA * o.f), r = 1 / (1 + d * d); if (r > nearR) { nearR = r; near = o; } if (r > .03) all.push([o, r]); }
  acting = all.sort((a, b) => b[1] - a[1]).slice(0, 2);
}

// ── sound ─────────────────────────────────────────────────────────────────
let ctx = null, master = null, soundOn = false, pOsc = null, pGain = null, hGain = null;
function ensureCtx() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = .7; const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
  pOsc = ctx.createOscillator(); pGain = ctx.createGain(); pGain.gain.value = 0; pOsc.connect(pGain); pGain.connect(master); pOsc.start();
  const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 5200; bp.Q.value = .8;
  hGain = ctx.createGain(); hGain.gain.value = 0; ns.connect(bp); bp.connect(hGain); hGain.connect(master); ns.start();
  return true;
}
function setSound(on) {
  soundOn = on && ensureCtx();
  if (ctx) { ctx.resume(); master.gain.setTargetAtTime(soundOn ? .7 : 0, ctx.currentTime, .05); }
  $('#sound').setAttribute('aria-pressed', soundOn); $('#sound').textContent = soundOn ? '声音 · 开' : '声音 · 关';
}
$('#sound').onclick = () => setSound(!soundOn);
const enter = on => { setSound(on); $('#a1').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
$('#enterOn').onclick = () => enter(true); $('#enterOff').onclick = () => enter(false);

// ── microphone: your own pitch drives the plate ───────────────────────────
let mic = null, an = null, micBuf = null, micTick = 0, micSession = null;
function pitch(buf, sr) {
  const n = buf.length; let rms = 0; for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
  if (Math.sqrt(rms / n) < .018) return 0;
  const minL = Math.floor(sr / 900), maxL = Math.floor(sr / 70), c = new Float32Array(maxL + 2); let c0 = 0;
  for (let i = 0; i < n - maxL; i += 2) c0 += buf[i] * buf[i];
  for (let L = minL; L <= maxL + 1; L++) { let s = 0; for (let i = 0; i < n - maxL; i += 2) s += buf[i] * buf[i + L]; c[L] = s; }
  for (let L = minL + 1; L <= maxL; L++) if (c[L] > .62 * c0 && c[L] > c[L - 1] && c[L] >= c[L + 1]) {
    const d = (c[L - 1] - c[L + 1]) / (2 * (c[L - 1] - 2 * c[L] + c[L + 1]) || 1); return sr / (L + d);
  }
  return 0;
}
function stopMic(session) {
  for (const track of session.stream?.getTracks() || []) { try { track.stop(); } catch {} }
  for (const node of [session.source, session.analyser]) { try { node?.disconnect(); } catch {} }
  session.stream = session.source = session.analyser = null;
  if (micSession === session) { micSession = null; mic = null; an = null; micBuf = null; micTick = 0; micVoice = 0; }
}
async function micToggle() {
  const btn = $('#mic'), read = $('#micRead');
  if (micSession) {
    stopMic(micSession); btn.removeAttribute('aria-busy'); btn.setAttribute('aria-pressed', false); btn.textContent = '打开麦克风'; read.textContent = '麦克风已关闭。'; return;
  }
  if (!navigator.mediaDevices?.getUserMedia || !(ctx || window.AudioContext || window.webkitAudioContext)) { read.textContent = '这个浏览器拿不到麦克风。可以用下面的八个键。'; return; }
  const session = { stream: null, source: null, analyser: null }; micSession = session;
  btn.setAttribute('aria-busy', true); btn.setAttribute('aria-pressed', false); btn.textContent = '取消打开'; read.textContent = '等待麦克风权限…再次点击可取消。';
  try {
    ensureCtx();
    session.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } });
    // getUserMedia cannot be aborted: discard results from a cancelled session.
    if (micSession !== session) { stopMic(session); return; }
    await ctx.resume();
    if (micSession !== session) { stopMic(session); return; }
    session.analyser = ctx.createAnalyser(); session.analyser.fftSize = 2048;
    const buffer = new Float32Array(2048); session.source = ctx.createMediaStreamSource(session.stream); session.source.connect(session.analyser);
    mic = session.stream; an = session.analyser; micBuf = buffer;
    btn.removeAttribute('aria-busy'); btn.setAttribute('aria-pressed', true); btn.textContent = '关闭麦克风'; read.textContent = '在听。哼一个长音试试——';
    kind = 'plate'; syncKind();
  } catch (error) {
    const current = micSession === session; stopMic(session); if (!current) return;
    btn.removeAttribute('aria-busy'); btn.setAttribute('aria-pressed', false); btn.textContent = '打开麦克风';
    read.textContent = error?.name === 'NotAllowedError' || error?.name === 'PermissionDeniedError' ? '没有拿到麦克风权限。可以用下面的八个键，或回上一厅拖动频率。' : '麦克风没有打开。可以重试，或用下面的八个键。';
  }
}
$('#mic').onclick = micToggle;

// ── three ─────────────────────────────────────────────────────────────────
const canvas = $('#gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('.nogl').hidden = false; canvas.remove(); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setClearColor(0x0b0a09);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .05, 80);
const MODE_GLSL = `
  uniform float uK; uniform vec4 uA; uniform vec4 uB;
  const float PI=3.14159265;
  float U(vec4 a, vec2 q){ return a.w*(cos(a.x*PI*q.x)*cos(a.y*PI*q.y)+a.z*cos(a.y*PI*q.x)*cos(a.x*PI*q.y)); }
  vec2 G(vec4 a, vec2 q){ return a.w*PI*vec2(-a.x*sin(a.x*PI*q.x)*cos(a.y*PI*q.y)-a.z*a.y*sin(a.y*PI*q.x)*cos(a.x*PI*q.y), -a.y*cos(a.x*PI*q.x)*sin(a.y*PI*q.y)-a.z*a.x*cos(a.y*PI*q.x)*sin(a.x*PI*q.y)); }`;
const plateMat = new THREE.ShaderMaterial({
  uniforms: { uK: { value: 0 }, uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() } },
  vertexShader: `${MODE_GLSL}
    varying vec3 vN; varying vec3 vV; varying vec2 vP; varying float vZ;
    void main(){ vec2 q=position.xy*.5+.5; float z=uK*(U(uA,q)+U(uB,q)); vec2 g=uK*.5*(G(uA,q)+G(uB,q));
      vN=normalize(normalMatrix*normalize(vec3(-g,1.))); vec4 mv=modelViewMatrix*vec4(position.xy,z,1.); vV=-mv.xyz; vP=position.xy; vZ=z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `
    varying vec3 vN; varying vec3 vV; varying vec2 vP; varying float vZ;
    float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    void main(){ vec3 n=normalize(vN), v=normalize(vV), l=normalize(vec3(-.45,.75,.5)), l2=normalize(vec3(.7,.35,.6));
      float d=max(dot(n,l),0.), s=pow(max(dot(n,normalize(l+v)),0.),70.), s2=pow(max(dot(n,normalize(l2+v)),0.),22.);
      float brush=hash(vec2(floor(vP.y*900.),3.))*.5+hash(vec2(floor(vP.y*230.),9.))*.5;     // brushed steel
      vec3 col=vec3(.168,.182,.208)*(.62+.95*d)*(.84+.32*brush)+vec3(.95,.9,.8)*s*.6+vec3(.4,.5,.75)*s2*.24;
      col+=vec3(.2,.22,.28)*pow(1.-max(dot(n,v),0.),2.)*.55;
      col+=vec3(.5,.4,.25)*pow(1.-max(dot(n,v),0.),4.)*.12;
      float e=max(abs(vP.x),abs(vP.y)); col+=vec3(.72,.6,.42)*smoothstep(.982,.994,e)*.75;
      col=mix(col, vec3(.72,.57,.35)*(.45+.7*d+s), 1.-smoothstep(.024,.03,length(vP)));
      gl_FragColor=vec4(col,1.); }`,
});
const SEG = small ? 120 : 190;
const plate = new THREE.Mesh(new THREE.PlaneGeometry(2, 2, SEG, SEG), plateMat);
plate.rotation.x = -PI / 2; scene.add(plate);

const NP = small ? 9000 : 24000, px = new Float32Array(NP), py = new Float32Array(NP), pos = new Float32Array(NP * 3);
const scatter = () => { for (let i = 0; i < NP; i++) { px[i] = Math.random(); py[i] = Math.random(); } };
scatter();
const sandGeo = new THREE.BufferGeometry(); sandGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const sandMat = new THREE.ShaderMaterial({
  uniforms: { uSize: { value: 10 } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `uniform float uSize; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=max(2.,uSize/-mv.z); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `void main(){ vec2 c=gl_PointCoord-.5; float r=dot(c,c); if(r>.25) discard; gl_FragColor=vec4(1.,.93,.78,.8*(1.-r*3.)); }`,
});
const sand = new THREE.Points(sandGeo, sandMat); sand.frustumCulled = false; scene.add(sand);
// a pool of light on the table under the plate, so the dark steel has something to stand against
const pool = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec2 vP; void main(){ float a=smoothstep(6.4,.2,length(vP)); gl_FragColor=vec4(vec3(.2,.172,.132)*a*a*a,1.); }`,
}));
pool.rotation.x = -PI / 2; pool.position.y = -.42; pool.renderOrder = -1; scene.add(pool);
const bowMesh = new THREE.Mesh(new THREE.BoxGeometry(.012, .012, 1.5), new THREE.MeshBasicMaterial({ color: 0xece4d3 }));
bowMesh.position.set(1.03, .01, 0); scene.add(bowMesh);

// camera: one key per room
const KEYS = [
  { p: [0, 4.25, .02], l: [0, 0, 0], off: [.205, .01], amp: .045 },
  { p: [0, .13, 3.8], l: [0, .02, 0], off: [0, -.1], amp: .17 },
  { p: [2.3, 2.1, 2.95], l: [0, -.08, 0], off: [.16, -.13], amp: .085 },
  { p: [0, 4.2, 3.0], l: [0, 0, .1], off: [.17, -.09], amp: .07 },
  { p: [0, 8.5, .02], l: [0, 0, 0], off: [0, -.34], amp: .03 },
  { p: [0, 14, .02], l: [0, 0, 0], off: [0, -.6], amp: .02 },
].map(k => ({ p: new THREE.Vector3(...k.p), l: new THREE.Vector3(...k.l), off: k.off, amp: k.amp }));
const camP = KEYS[0].p.clone(), camL = KEYS[0].l.clone(), wantP = new THREE.Vector3(), wantL = new THREE.Vector3();
let offX = KEYS[0].off[0], offY = 0, ampAct = KEYS[0].amp, W = 1, H = 1, portrait = false;
function resize() {
  W = innerWidth; H = innerHeight; portrait = W < 860;
  renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  sandMat.uniforms.uSize.value = (small ? .008 : .0105) * H * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * PI / 360));
}
addEventListener('resize', resize);

// ── rooms ─────────────────────────────────────────────────────────────────
const acts = $$('.act'), TOUR = [8, 14, 5, 21, 11, 30, 17, 3].map(i => MODES[i]);
let tourAt = performance.now() + 9000, tourI = 0;
function readScroll() {
  const mid = scrollY + innerHeight * .5;
  let i = acts.findIndex(s => mid < s.offsetTop + s.offsetHeight); if (i < 0) i = acts.length - 1;
  actF = i + clamp((mid - acts[i].offsetTop) / acts[i].offsetHeight, 0, 1);
  if (i !== act) enterAct(i);
  const ar = acts[4].getBoundingClientRect(); document.body.classList.toggle('paper', ar.top < 44 && ar.bottom > 44); document.body.classList.toggle('nearpaper', ar.top < innerHeight && ar.bottom > 0);   // the atlas is a page, and the bar reads as ink on it
}
function enterAct(i) {
  act = i; document.body.dataset.act = i;
  $$('#rooms a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#a' + i));
  if (i === 0) { kind = 'plate'; }
  if (i === 1) { kind = 'bar'; bowing = true; }
  if (finger && ((i === 1) !== (finger.y === .5 && kind === 'bar'))) finger = null;   // a finger on the line does not carry over to the face
  if (i === 2) bowing = true;
  if (i === 3) { kind = 'plate'; bowing = false; }
  if (i >= 4) bowing = false;
  syncKind();
}
function syncKind() {
  if (kind === 'bar') plateF = BARS[barN - 1].f;
  respond(); paint();
}
const hzEl = $('#hz'), stateEl = $('#state'), fEl = $('#freq'), ticks = $('#ticks');
ticks.innerHTML = MODES.map(o => `<i style="left:${(valOf(o.f) / 10).toFixed(2)}%"></i>`).join('');
let lastState = '';
function paint() {
  hzEl.textContent = plateF.toFixed(0);
  fEl.value = clamp(valOf(plateF), 0, 1000).toFixed(0);
  $('#bow').setAttribute('aria-pressed', bowing); $('#bow').textContent = bowing ? '停弓' : '拉弓';
  $('#both').setAttribute('aria-pressed', kind === 'plate'); $('#both').textContent = kind === 'plate' ? '只让一个方向振动' : '让另一个方向也振动';
  $$('#bars button').forEach(b => b.setAttribute('aria-checked', kind === 'bar' && +b.dataset.n === barN));
  const i = MODES.indexOf(near); $$('i', ticks).forEach((el, k) => el.classList.toggle('on', kind === 'plate' && nearR > .5 && k === i));
  const live = bowing || performance.now() < pulseUntil || micVoice > 0;
  const held = finger && !(kind === 'bar' && act !== 1);
  const s = !live ? '弓停着。' : kind === 'bar' ? `${barN} 个节点 · 沙都站到不动的地方去了` : nearR > .5 ? (held ? `模态 ${modeName(near)} · 沙线正从你指下经过` : `共振 · 模态 ${modeName(near)} · 沙在往节线上走`) : nearR > .12 ? '快到了——板开始发颤' : '没有共振，沙不动。';
  if (s !== lastState) { lastState = s; stateEl.textContent = s; }
}
function setFreq(f) { kind = 'plate'; plateF = clamp(f, F0, F1); respond(); paint(); }

// room I
$('#bars').innerHTML = BARS.map(b => `<button type="button" role="radio" data-n="${b.n}" aria-checked="${b.n === barN}" aria-label="${b.n} 个节点">${b.n}</button>`).join('');
$('#bars').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; barN = +b.dataset.n; kind = 'bar'; bowing = true; syncKind(); $('#barRead').textContent = `${barN} 个节点 · ${BARS[barN - 1].f.toFixed(0)} Hz · ${noteOf(BARS[barN - 1].f)}`; });
$('#barRead').textContent = `${barN} 个节点 · ${BARS[barN - 1].f.toFixed(0)} Hz · ${noteOf(BARS[barN - 1].f)}`;
// room II
$('#both').onclick = () => {
  if (kind === 'bar') { const f = BARS[barN - 1].f, o = MODES.reduce((a, b) => Math.abs(b.f - f) < Math.abs(a.f - f) ? b : a); bowing = true; setFreq(o.f); }
  else { kind = 'bar'; bowing = true; syncKind(); }
};
$('#bow').onclick = () => { bowing = !bowing; paint(); };
$('#scatter').onclick = scatter;
fEl.addEventListener('input', () => { bowing = true; setFreq(freqOf(+fEl.value)); });
$('#resNext').onclick = () => { bowing = true; setFreq((MODES.find(o => o.f > plateF * 1.004) || MODES[0]).f); };
$('#resPrev').onclick = () => { bowing = true; setFreq(([...MODES].reverse().find(o => o.f < plateF * .996) || MODES[MODES.length - 1]).f); };
// ── the fingertip ─────────────────────────────────────────────────────────
// Chladni held the plate still at one point with a fingertip and bowed the edge. Whatever is held cannot move,
// so the plate can only ring in a figure whose nodal line passes under the finger. That is the whole instrument here.
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hitP = new THREE.Vector3();
const planeY = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const tip = new THREE.Group();
{ const brass = new THREE.MeshBasicMaterial({ color: 0xffe9b8, depthTest: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(.064, .086, 56), brass); ring.rotation.x = -PI / 2; ring.position.y = .012;
  const dot = new THREE.Mesh(new THREE.CircleGeometry(.011, 20), brass); dot.rotation.x = -PI / 2; dot.position.y = .013;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .5, 8), new THREE.MeshBasicMaterial({ color: 0xffe9b8, transparent: true, opacity: .9, depthTest: false })); stem.position.y = .27;
  [ring, dot, stem].forEach(m => m.renderOrder = 9); tip.add(ring, dot, stem); tip.visible = false; scene.add(tip); }
let finger = null, invited = true;
const tipEl = $('#tip');
function plateAt(e) {
  const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
  ray.setFromCamera(ndc, camera);
  const side = act === 1;                                  // seen edge-on, aim at the line itself
  if (!ray.ray.intersectPlane(side ? planeZ : planeY, hitP)) return null;
  const X = (hitP.x + 1) / 2, Y = (1 - hitP.z) / 2;
  if (side) return X > -.04 && X < 1.04 && Math.abs(hitP.y) < .5 ? { x: clamp(X, 0, 1), y: .5 } : null;
  return X > -.03 && X < 1.03 && Y > -.03 && Y < 1.03 ? { x: clamp(X, 0, 1), y: clamp(Y, 0, 1) } : null;
}
function hold(pt) {
  finger = pt; invited = false; bowing = true;
  if (act === 0) tourAt = performance.now() + 30000;
  if (act === 1) {                                         // the line: the nearest node moves under the finger
    let best = barN, bd = 9;
    for (let n = 1; n <= 6; n++) for (let k = 0; k < n; k++) { const d = Math.abs((k + .5) / n - pt.x) + n * .006; if (d < bd) { bd = d; best = n; } }
    barN = best; kind = 'bar'; syncKind();
    $('#barRead').textContent = `指尖按在 ${(pt.x * 100).toFixed(0)}% 处 · ${barN} 个节点 · ${BARS[barN - 1].f.toFixed(0)} Hz`;
    return;
  }
  // the plate: the simplest figure that leaves this point at rest; keep the current one while it still fits
  const cand = MODES.slice(0, 30), still = o => Math.abs(uAt(o, pt.x, pt.y)) / 2;
  let pick = kind === 'plate' && near && nearR > .5 && cand.includes(near) && still(near) < .1 ? near : cand.find(o => still(o) < .05);
  if (!pick) pick = cand.reduce((a, o) => still(o) < still(a) ? o : a);
  setFreq(pick.f);
}
canvas.addEventListener('pointerdown', e => { const pt = plateAt(e); if (!pt) return; canvas.setPointerCapture(e.pointerId); hold(pt); });
canvas.addEventListener('pointermove', e => {
  const pt = plateAt(e); canvas.style.cursor = pt ? 'crosshair' : '';
  if (pt && (e.buttons & 1 || (e.pointerType !== 'mouse' && e.pressure > 0))) hold(pt);
});
// room III
const KEYSET = [0, 2, 4, 7, 9, 12, 16, 20].map(i => MODES[i]), LETTERS = 'ASDFGHJK';
$('#keys').innerHTML = KEYSET.map((o, i) => `<button type="button" data-k="${i}" aria-label="共振音 ${i + 1}，${o.f.toFixed(0)} 赫兹">${LETTERS[i]}</button>`).join('');
function strike(i) {
  const b = $(`#keys [data-k="${i}"]`); setFreq(KEYSET[i].f); pulseUntil = performance.now() + 3400; paint();
  b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 260);
  $('#micRead').textContent = `${LETTERS[i]} · ${KEYSET[i].f.toFixed(0)} Hz · 模态 ${modeName(KEYSET[i])}`;
}
$('#keys').addEventListener('click', e => { const b = e.target.closest('button'); if (b) strike(+b.dataset.k); });
addEventListener('keydown', e => {
  if (act !== 3 || e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.target.matches('input')) return;
  const i = LETTERS.indexOf(e.key.toUpperCase()); if (i >= 0) strike(i);
});
// room IV
{
  const host = $('#tiles'), S = 220;
  MODES.slice(0, 24).forEach(o => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'listitem'); b.setAttribute('aria-label', `模态 ${modeName(o)}，${o.f.toFixed(0)} 赫兹。送回板上`);
    const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const X = (i + .5) / S, Y = (j + .5) / S, A = o.n * PI, B = o.m * PI;
      const gx = -A * Math.sin(A * X) * Math.cos(B * Y) - o.s * B * Math.sin(B * X) * Math.cos(A * Y), gy = -B * Math.cos(A * X) * Math.sin(B * Y) - o.s * A * Math.cos(B * X) * Math.sin(A * Y);
      const a = Math.max(0, 1 - Math.abs(uAt(o, X, Y)) / (Math.hypot(gx, gy) + 2.2) / .013), k = (j * S + i) * 4;
      img.data[k] = 27; img.data[k + 1] = 23; img.data[k + 2] = 18; img.data[k + 3] = Math.pow(a, 1.1) * 255;
    }
    x.putImageData(img, 0, 0);
    const s = document.createElement('span'); s.textContent = `${o.m}·${o.n}${o.s > 0 ? '+' : '−'}  ${o.f.toFixed(0)}`;
    b.append(c, s);
    b.onclick = () => { $('#a2').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); setTimeout(() => { bowing = true; setFreq(o.f); }, reduce ? 0 : 700); };
    host.append(b);
  });
}

// ── frame ─────────────────────────────────────────────────────────────────
let last = performance.now();
const tmpV = new THREE.Vector3();
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const ease = tau => 1 - Math.exp(-dt / tau);

  // the title room plays itself, silently
  if (act === 0 && now > tourAt) { tourAt = now + 8000; tourI = (tourI + 1) % TOUR.length; plateF = TOUR[tourI].f; respond(); }
  // microphone
  if (an && act === 3 && ++micTick % 3 === 0) {
    an.getFloatTimeDomainData(micBuf); const p = pitch(micBuf, ctx.sampleRate);
    if (p) {
      micVoice = now + 260; kind = 'plate';
      plateF = Math.exp(Math.log(plateF) + (Math.log(clamp(p * 4, F0, F1)) - Math.log(plateF)) * .3); respond(); paint();
      $('#micRead').textContent = `你：${p.toFixed(0)} Hz（${noteOf(p)}）→ 板：${plateF.toFixed(0)} Hz${nearR > .5 ? '　——共振了。' : ''}`;
    }
  }
  if (micVoice && now > micVoice) { micVoice = 0; paint(); }
  if (pulseUntil && now > pulseUntil) { pulseUntil = 0; paint(); }
  const live = act === 0 || bowing || now < pulseUntil || micVoice > 0;

  // camera
  const f = clamp(actF - .5, 0, KEYS.length - 1), i = Math.min(Math.floor(f), KEYS.length - 2), u = smooth(.3, .9, f - i), a = KEYS[i], b = KEYS[i + 1];
  wantP.lerpVectors(a.p, b.p, u); wantL.lerpVectors(a.l, b.l, u);
  if (camera.aspect < 1.2) wantP.sub(wantL).multiplyScalar(clamp(1.32 / camera.aspect, 1, 2.4)).add(wantL);
  const k = reduce ? 1 : ease(.35);
  camP.lerp(wantP, k); camL.lerp(wantL, k);
  const ox = portrait ? 0 : a.off[0] + (b.off[0] - a.off[0]) * u, oy = portrait ? Math.min(-.2, a.off[1] + (b.off[1] - a.off[1]) * u) : a.off[1] + (b.off[1] - a.off[1]) * u;
  offX += (ox - offX) * k; offY += (oy - offY) * k; ampAct += (a.amp + (b.amp - a.amp) * u - ampAct) * k;
  camera.position.copy(camP); camera.lookAt(camL);
  camera.setViewOffset(W, H, -offX * W, -offY * H, W, H);

  // vibration
  vib += ((live ? nearR : 0) - vib) * ease(.18);
  const phase = reduce ? .8 : Math.sin(now / 1000 * 2 * PI * 3.1), K = ampAct * vib * phase;
  const A = acting[0], B = acting[1];
  plateMat.uniforms.uK.value = K;
  plateMat.uniforms.uA.value.set(A ? A[0].n : 1, A ? A[0].m : 0, A ? A[0].s : 0, A ? A[1] : 0);
  plateMat.uniforms.uB.value.set(B ? B[0].n : 1, B ? B[0].m : 0, B ? B[0].s : 0, B ? B[1] : 0);
  // sand: a few sub-steps per frame so it settles at the same pace on any display
  let moved = 0; const STEP = .042, jit = ampAct * .22, sub = live && vib > .02 ? clamp(Math.round(dt * 260), 1, 6) : 0, na = acting.length;
  for (let n = 0; n < NP; n++) {
    let X = px[n], Y = py[n], uu = 0, hop = 0;
    for (let q = 0; q < na; q++) uu += acting[q][1] * uAt(acting[q][0], X, Y);
    for (let s = 0; s < sub; s++) {
      const kk = Math.min(1, Math.abs(uu) * .7);
      if (kk <= .004) break;
      moved += kk / sub; hop = kk * jit * Math.random();
      X += (Math.random() - .5) * kk * STEP; Y += (Math.random() - .5) * kk * STEP;
      X = X < 0 ? -X : X > 1 ? 2 - X : X; Y = Y < 0 ? -Y : Y > 1 ? 2 - Y : Y;
      uu = 0; for (let q = 0; q < na; q++) uu += acting[q][1] * uAt(acting[q][0], X, Y);
    }
    px[n] = X; py[n] = Y;
    const o = n * 3; pos[o] = X * 2 - 1; pos[o + 1] = K * uu + hop + .004; pos[o + 2] = 1 - Y * 2;
  }
  sandGeo.attributes.position.needsUpdate = true;
  activity += (moved / NP - activity) * .1;
  bowMesh.visible = live && act >= 2 && act <= 3; bowMesh.position.z = .28 * Math.sin(now / 420);
  // the fingertip: where it rests; before the first touch it waits on the plate as an invitation
  const showTip = act >= 1 && act <= 3 && (finger || invited);
  tip.visible = false; tipEl.hidden = !showTip;
  if (showTip) {
    const f = finger || { x: act === 1 ? .25 : .5, y: act === 1 ? .5 : .28 };
    tip.position.set(f.x * 2 - 1, 0, act === 1 ? 0 : 1 - f.y * 2);
    tmpV.copy(tip.position).project(camera);
    tipEl.style.transform = `translate(${((tmpV.x * .5 + .5) * W).toFixed(1)}px,${((-tmpV.y * .5 + .5) * H).toFixed(1)}px)`;
    tipEl.classList.toggle('wait', !finger);
  }

  if (pGain) {
    const t = ctx.currentTime, on = soundOn && live && act >= 1 && act <= 3 && !(mic && act === 3 && !pulseUntil);
    pOsc.frequency.setTargetAtTime(plateF, t, .03);
    pGain.gain.setTargetAtTime(on ? .03 + .2 * vib : 0, t, .08);
    hGain.gain.setTargetAtTime(on ? Math.min(.22, activity * 1.5) : 0, t, .1);
  }
  renderer.render(scene, camera);
}

// the first figure is already standing when the doors open
function settle(iter) {
  for (let n = 0; n < NP; n++) {
    let X = px[n], Y = py[n];
    for (let s = 0; s < iter; s++) {
      let uu = 0; for (let q = 0; q < acting.length; q++) uu += acting[q][1] * uAt(acting[q][0], X, Y);
      const kk = Math.min(1, Math.abs(uu) * .7); if (kk <= .004) break;
      X += (Math.random() - .5) * kk * .042; Y += (Math.random() - .5) * kk * .042;
      X = X < 0 ? -X : X > 1 ? 2 - X : X; Y = Y < 0 ? -Y : Y > 1 ? 2 - Y : Y;
    }
    px[n] = X; py[n] = Y;
  }
}
addEventListener('scroll', readScroll, { passive: true });
resize(); respond(); settle(small ? 220 : 320); document.body.dataset.act = 0; readScroll(); paint();
requestAnimationFrame(frame);
