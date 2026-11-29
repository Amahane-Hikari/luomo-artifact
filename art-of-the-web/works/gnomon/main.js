// GNOMON 晷 — scroll is the day. One directional "sun" travels the real solar
// path for the chosen latitude and date; everything else follows from it.
import * as THREE from '../../vendor/three.module.min.js';

const $ = (s, r = document) => r.querySelector(s);
const D = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const T0 = 6.4, T1 = 22.0;           // hours of local solar time covered by the page
const HOME_LAT = 35.0;               // the plate is engraved for this latitude
const PLACES = [
  { id: 'kyoto', name: '京都', lat: 35.0, day: 266, when: '秋分', pos: '35.0° N', note: '昼夜等长。正午的影子指向正北，像一把合上的折扇。' },
  { id: 'reykjavik', name: '雷克雅未克', lat: 64.1, day: 172, when: '夏至', pos: '64.1° N', note: '太阳贴着地平线绕一整圈，深夜十点仍是金色的下午。' },
  { id: 'singapore', name: '新加坡', lat: 1.3, day: 80, when: '春分', pos: '1.3° N', note: '正午的太阳在头顶正上方，万物几乎没有影子。' },
  { id: 'cairo', name: '开罗', lat: 30.0, day: 355, when: '冬至', pos: '30.0° N', note: '一年里最低的正午。光斜着进屋，一直照到最里面的墙。' },
  { id: 'tromso', name: '特罗姆瑟', lat: 69.7, day: 355, when: '冬至', pos: '69.7° N', note: '极夜。太阳不升起，只有正午前后一段蓝色的微光。' },
];
let place = PLACES[0];

// ── solar position (declination + hour angle; no refraction / equation of time)
function solar(lat, day, t) {
  const phi = lat * D;
  const dec = 23.44 * D * Math.sin(2 * Math.PI * (284 + day) / 365);
  const H = (t - 12) * 15 * D;
  const sinEl = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H);
  const el = Math.asin(clamp(sinEl, -1, 1));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi)); // from south, west positive
  return { el: el / D, az: az / D };
}
// correlated colour temperature → linear-ish sRGB (Tanner Helland fit)
function kelvin(K) {
  const t = K / 100; let r, g, b;
  r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  return new THREE.Color(clamp(r, 0, 255) / 255, clamp(g, 0, 255) / 255, clamp(b, 0, 255) / 255);
}
const kelvinFor = el => Math.round((1850 + 3950 * Math.pow(smooth(0, 42, el), 0.55)) / 50) * 50;

// ── renderer ───────────────────────────────────────────────────────────────
const canvas = $('#stage');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.body.classList.add('nogl-on');
  $('.nogl').hidden = false;
  document.querySelectorAll('.hour').forEach(s => s.classList.add('on'));
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 200);

// soft procedural environment so metal has something to reflect
{
  const env = new THREE.Scene();
  const g = new THREE.SphereGeometry(50, 32, 16);
  const col = [];
  const top = new THREE.Color('#f4f1ea'), mid = new THREE.Color('#bdb5a8'), bot = new THREE.Color('#5d554b');
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 50;
    const c = y > 0 ? mid.clone().lerp(top, Math.pow(y, .6)) : mid.clone().lerp(bot, Math.pow(-y, .7));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  env.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.04).texture;
  pm.dispose();
}

// ── room: a plaster table against a plaster wall ───────────────────────────
const plaster = new THREE.MeshStandardMaterial({ color: '#d9d1c5', roughness: .96, metalness: 0 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), plaster);
floor.rotation.x = -Math.PI / 2; floor.position.z = 20; floor.receiveShadow = true;
const wall = new THREE.Mesh(new THREE.PlaneGeometry(120, 50), plaster.clone());
wall.material.color.set('#d4cbbe');
wall.position.set(0, 25, -10); wall.receiveShadow = true;
scene.add(floor, wall);

// ── the lamp ───────────────────────────────────────────────────────────────
const R = 3.4, BASE_H = 0.36, BASE_R = 2.4;
const lamp = new THREE.Group(); scene.add(lamp);

function dialTexture(lat) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'); const m = S / 2;
  x.fillStyle = '#cfc5b3'; x.fillRect(0, 0, S, S);
  // travertine: long soft striations and open pores
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 520; i++) {
    const y = rnd() * S, l = 80 + rnd() * 520, x0 = rnd() * S - 100;
    x.strokeStyle = rnd() > .5 ? `rgba(255,250,240,${.04 + rnd() * .08})` : `rgba(96,80,62,${.03 + rnd() * .07})`;
    x.lineWidth = .6 + rnd() * 3.2;
    x.beginPath(); x.moveTo(x0, y); x.bezierCurveTo(x0 + l * .3, y + (rnd() - .5) * 9, x0 + l * .7, y + (rnd() - .5) * 9, x0 + l, y + (rnd() - .5) * 5); x.stroke();
  }
  for (let i = 0; i < 260; i++) {
    x.fillStyle = `rgba(70,56,42,${.12 + rnd() * .3})`;
    x.beginPath(); x.ellipse(rnd() * S, rnd() * S, 1 + rnd() * 7, .6 + rnd() * 2.2, 0, 0, 7); x.fill();
  }
  // engraving
  const ink = 'rgba(58,46,34,.72)';
  x.strokeStyle = ink; x.fillStyle = ink; x.lineCap = 'round';
  for (const [r, w] of [[.95, 1.6], [.79, 1.2], [.775, .7]]) { x.lineWidth = w; x.beginPath(); x.arc(m, m, r * m, 0, 7); x.stroke(); }
  const ang = h => Math.atan2(Math.sin(lat * D) * Math.sin((h - 12) * 15 * D), Math.cos((h - 12) * 15 * D));
  const pt = (a, r) => [m + Math.sin(a) * r * m, m - Math.cos(a) * r * m];
  for (let h = 5; h <= 19; h += .5) {
    const a = ang(h), whole = h % 1 === 0;
    x.lineWidth = whole ? 1.5 : .9;
    x.beginPath(); x.moveTo(...pt(a, whole ? .1 : .72)); x.lineTo(...pt(a, .775)); x.stroke();
    if (whole) {
      const [tx, ty] = pt(a, .868);
      x.save(); x.translate(tx, ty); x.rotate(a);
      x.font = '300 44px Jost, Futura, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(String(h), 0, 2); x.restore();
    }
  }
  x.font = '400 17px Jost, Futura, sans-serif'; x.textAlign = 'center';
  x.save(); x.translate(m, m + .56 * m); x.fillText('G N O M O N   ·   3 5 ° 0 0 ′ N', 0, 0); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

const stone = new THREE.MeshStandardMaterial({ color: '#cbc1af', roughness: .82 });
const plate = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .8 });
const base = new THREE.Mesh(new THREE.CylinderGeometry(BASE_R, BASE_R, BASE_H, 96), [stone, plate, stone]);
base.position.y = BASE_H / 2; base.castShadow = base.receiveShadow = true;
lamp.add(base);
const setPlate = () => { plate.map = dialTexture(HOME_LAT); plate.needsUpdate = true; };
setPlate();
document.fonts?.load('300 44px Jost').then(setPlate).catch(() => {});

const brass = new THREE.MeshStandardMaterial({ color: '#b8904a', roughness: .32, metalness: 1 });
const anod = new THREE.MeshStandardMaterial({ color: '#1d1d1f', roughness: .46, metalness: .85 });

// the style: a thin brass fin rising toward north at the latitude angle
{
  const L = 1.25, h = L * Math.tan(HOME_LAT * D);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(L, 0); sh.lineTo(L, h); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: false });
  g.translate(0, 0, -.0175);
  const fin = new THREE.Mesh(g, brass);
  fin.rotation.y = Math.PI / 2;              // local +x → world −z (north)
  fin.position.y = BASE_H; fin.castShadow = true;
  lamp.add(fin);
}

// azimuth ring + elevation arc
const track = new THREE.Mesh(new THREE.TorusGeometry(R, .06, 12, 160), anod);
track.rotation.x = Math.PI / 2; track.position.y = .07; track.castShadow = track.receiveShadow = true;
lamp.add(track);
const azGroup = new THREE.Group(); azGroup.position.y = .07; lamp.add(azGroup);
const arc = new THREE.Mesh(new THREE.TorusGeometry(R, .042, 12, 160, Math.PI), anod);
arc.castShadow = true; azGroup.add(arc);
for (const sx of [-1, 1]) {
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, .2, 24), anod);
  foot.position.set(sx * R, .04, 0); foot.castShadow = true; azGroup.add(foot);
}
const head = new THREE.Group(); azGroup.add(head);
const body = new THREE.Mesh(new THREE.CylinderGeometry(.46, .43, .13, 64), anod);
head.add(body);
const carriage = new THREE.Mesh(new THREE.BoxGeometry(.2, .22, .2), anod); carriage.position.y = .02; head.add(carriage);
const faceMat = new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false });
const face = new THREE.Mesh(new THREE.CircleGeometry(.4, 64), faceMat);
face.rotation.x = Math.PI / 2; face.position.y = -.068; head.add(face);

const haloTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.18, 'rgba(255,255,255,.35)');
  g.addColorStop(.5, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
})();
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
halo.position.y = -.1; head.add(halo);

// ── still life: lathe-turned vessels, after Morandi ────────────────────────
function vessel(profile, color, x, z, rough = .9) {
  const g = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(p[0], p[1])), 72);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: rough, side: THREE.DoubleSide }));
  m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
}
vessel([[0, 0], [.56, 0], [.62, .08], [.62, 1.45], [.52, 1.75], [.24, 2.05], [.19, 2.2], [.19, 2.95], [.24, 3.0], [.17, 3.0], [0, 3.0]], '#e9e3d8', -1.5, -6.2);
vessel([[0, 0], [.42, 0], [.47, .06], [.98, .66], [1.0, .74], [.95, .74], [.44, .16], [0, .12]], '#b7a488', 2.5, -5.4);
vessel([[0, 0], [.5, 0], [.54, .1], [.54, 1.25], [.44, 1.5], [.5, 1.74], [.44, 1.74], [0, 1.7]], '#8f9aa0', .3, -6.9);
const fruit = new THREE.Mesh(new THREE.SphereGeometry(.46, 48, 32), new THREE.MeshStandardMaterial({ color: '#d9692a', roughness: .55 }));
fruit.scale.y = .86; fruit.position.set(4.1, .4, -4.3); fruit.castShadow = fruit.receiveShadow = true; scene.add(fruit);


// ── the day's record ───────────────────────────────────────────────────────
// Every five minutes the tip of the style's shadow leaves one grain on the plate. The grains are evenly spaced
// in time, not in distance: far apart at dawn when the shadow races, crowded at noon when it barely moves.
// Turning the light back to morning does not take them back.
const TIP = new THREE.Vector3(0, BASE_H + 1.25 * Math.tan(HOME_LAT * D), -1.25), STEP_T = 1 / 12, GRAINS = Math.ceil((T1 - T0) / STEP_T) + 2;
const grainMat = new THREE.MeshBasicMaterial({ color: '#2b2620', transparent: true, opacity: .82, depthWrite: false });
const grains = new THREE.InstancedMesh(new THREE.CircleGeometry(.021, 14), grainMat, GRAINS);
grains.count = 0; grains.frustumCulled = false; grains.renderOrder = 2; scene.add(grains);
let reached = T0, drawnTo = -1, traceKey = '';
const gM = new THREE.Matrix4(), gQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), gP = new THREE.Vector3(), gS = new THREE.Vector3();
function layTrace() {
  const key = place.lat + ':' + place.day;
  if (key !== traceKey) { traceKey = key; reached = now; drawnTo = -1; }      // another sun: a clean plate
  if (now > reached) reached = now;
  const upTo = Math.floor((reached - T0) / STEP_T);
  if (upTo === drawnTo) return; drawnTo = upTo;
  let n = 0;
  for (let i = 0; i <= upTo && n < GRAINS; i++) {
    const t = T0 + i * STEP_T, { el, az } = solar(place.lat, place.day, t); if (el < 1.5) continue;
    const e = el * D, A = az * D, dx = -Math.cos(e) * Math.sin(A), dy = Math.sin(e), dz = Math.cos(e) * Math.cos(A);
    let k = (TIP.y - BASE_H) / dy, x = TIP.x - dx * k, z = TIP.z - dz * k, y = BASE_H + .004, s = 1;
    if (Math.hypot(x, z) > BASE_R - .03) {                                     // off the plate: the grain falls on the table
      k = TIP.y / dy; x = TIP.x - dx * k; z = TIP.z - dz * k; y = .004; s = 1.5;
      if (Math.hypot(x, z) < BASE_R + .05 || Math.hypot(x, z) > 13) continue;
    }
    grains.setMatrixAt(n++, gM.compose(gP.set(x, y, z), gQ, gS.set(s, s, s)));
  }
  grains.count = n; grains.instanceMatrix.needsUpdate = true;
}

// ── light rig ──────────────────────────────────────────────────────────────
const sun = new THREE.DirectionalLight('#fff', 3);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 90 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035;
sun.target.position.set(0, .5, -1);
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#dfe8f5', '#b7a78f', 1);
scene.add(hemi);
const ember = new THREE.PointLight('#ff7a30', 0, 16, 1.6);
head.add(ember); ember.position.y = -.5;

const SKY = { night: new THREE.Color('#141a30'), blue: new THREE.Color('#5a6c9c'), rose: new THREE.Color('#f3dccf'), day: new THREE.Color('#e4ebf5') };
const tmpC = new THREE.Color();

// ── camera choreography: one key per section ───────────────────────────────
const KEYS = [
  { p: [2.4, 3.4, 17.5], l: [0, 1.7, -1] },
  { p: [-6.2, 5.0, 12.6], l: [0, .85, -.6] },
  { p: [9.5, 11.5, 5.5], l: [-.6, -1.5, -.9] },
  { p: [7.4, 2.2, 12.0], l: [-1.4, 1.25, -.6] },
  { p: [-2.6, 2.5, 18.0], l: [0, 1.8, -1] },
  { p: [.6, 2.9, 16.5], l: [0, 1.6, -1] },
].map(k => ({ p: new THREE.Vector3(...k.p), l: new THREE.Vector3(...k.l) }));
const camPos = KEYS[0].p.clone(), camLook = KEYS[0].l.clone();
const wantPos = camPos.clone(), wantLook = camLook.clone();

// ── state from scroll ──────────────────────────────────────────────────────
const sections = [...document.querySelectorAll('.hour')];
const navLinks = [...document.querySelectorAll('.top nav a[href^="#"]')];
const tags = $('.tags'), lastTxt = $('.hour.last .txt');
let progress = 0, now = T0, secF = 0, portrait = false;

function readScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
  now = lerp(T0, T1, progress);
  const mid = scrollY + innerHeight * .5;
  let i = sections.findIndex(s => mid < s.offsetTop + s.offsetHeight);
  if (i < 0) i = sections.length - 1;
  const s = sections[i];
  secF = i + clamp((mid - s.offsetTop) / s.offsetHeight, 0, 1);
  sections.forEach((el, k) => el.classList.toggle('on', k === i));
  navLinks.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + s.id));
  tags.classList.toggle('on', i === 1);
  document.body.classList.toggle('reading', lastTxt.getBoundingClientRect().top < innerHeight * (portrait ? .42 : .12));
}

function resize() {
  const w = innerWidth, h = innerHeight;
  portrait = w < 900;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = portrait ? (w < 600 ? 44 : 36) : 30;
  // keep the lamp out from under the text: push it right on wide screens, up on tall ones
  if (portrait) camera.setViewOffset(w, h, 0, h * (w < 600 ? .235 : .2), w, h);
  else camera.setViewOffset(w, h, -w * .15, -h * .02, w, h);
  camera.updateProjectionMatrix();
  drawDial();
  readScroll();
}

// ── HUD dial ───────────────────────────────────────────────────────────────
const dial = $('#dial'), curve = $('#curve'), fillP = $('#fill'), sunDot = $('#sun'), ticks = $('#ticks');
const DX0 = 10, DX1 = 630, DY = 100, DS = .98;
const tx = t => lerp(DX0, DX1, (t - T0) / (T1 - T0));
const ty = el => DY - clamp(el, -22, 90) * DS;
function drawDial() {
  let d = '', f = `M${DX0},${DY}`;
  for (let i = 0; i <= 120; i++) {
    const t = lerp(T0, T1, i / 120), el = solar(place.lat, place.day, t).el;
    d += (i ? 'L' : 'M') + tx(t).toFixed(1) + ',' + ty(el).toFixed(1);
    f += `L${tx(t).toFixed(1)},${ty(Math.max(el, 0)).toFixed(1)}`;
  }
  curve.setAttribute('d', d); fillP.setAttribute('d', f + `L${DX1},${DY}Z`);
  let h = '';
  for (let t = 8; t <= 22; t += 2) {
    h += `<line x1="${tx(t)}" x2="${tx(t)}" y1="${DY}" y2="${DY + 5}"/><text x="${tx(t)}" y="${DY + 20}">${String(t).padStart(2, '0')}</text>`;
  }
  ticks.innerHTML = h;
}
const fmt = t => { const m = Math.round(t * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

function scrubTo(p) {
  const max = document.documentElement.scrollHeight - innerHeight;
  scrollTo(0, clamp(p, 0, 1) * max);
}
function dialPointer(e) {
  const r = dial.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * 640;
  scrubTo((x - DX0) / (DX1 - DX0));
}
dial.addEventListener('pointerdown', e => { dial.setPointerCapture(e.pointerId); dial.classList.add('drag'); dialPointer(e); });
dial.addEventListener('pointermove', e => { if (dial.hasPointerCapture(e.pointerId)) dialPointer(e); });
const endDrag = e => { dial.classList.remove('drag'); };
dial.addEventListener('pointerup', endDrag); dial.addEventListener('pointercancel', endDrag);
dial.addEventListener('keydown', e => {
  const span = T1 - T0, step = (e.shiftKey ? 1 : 1 / 6) / span;   // 10 min, or 1 h with shift
  let p = null;
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') p = progress + step;
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') p = progress - step;
  else if (e.key === 'Home') p = 0; else if (e.key === 'End') p = 1;
  if (p !== null) { e.preventDefault(); scrubTo(p); }
});

// ── places ─────────────────────────────────────────────────────────────────
const placesEl = $('#places');
placesEl.innerHTML = PLACES.map(p => `<button type="button" role="radio" aria-checked="${p === place}" data-id="${p.id}" tabindex="${p === place ? 0 : -1}"><span>${p.name} · ${p.when}</span><small>${p.pos}</small></button>`).join('');
function setPlace(id, focus) {
  place = PLACES.find(p => p.id === id) || place; $('#dMon').value = $('#dDay').value = '';
  placesEl.querySelectorAll('button').forEach(b => {
    const on = b.dataset.id === place.id;
    b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus();
  });
  $('#placeNote').textContent = place.note;
  $('#placeLabel').textContent = `${place.name} · ${place.when}`;
  drawDial();
}
placesEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPlace(b.dataset.id); });
placesEl.addEventListener('keydown', e => {
  const i = PLACES.indexOf(place);
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); setPlace(PLACES[(i + 1) % PLACES.length].id, true); }
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); setPlace(PLACES[(i + PLACES.length - 1) % PLACES.length].id, true); }
});
setPlace(place.id);

// ── borrow one day ─────────────────────────────────────────────────────────
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], dMon = $('#dMon'), dDay = $('#dDay');
function borrowDay() {
  const m = clamp(Math.round(+dMon.value) || 0, 1, 12), d = clamp(Math.round(+dDay.value) || 0, 1, DAYS[m - 1]);
  if (!dMon.value || !dDay.value) return;
  const base = PLACES.find(p => p.id === place.id) || place, day = DAYS.slice(0, m - 1).reduce((a, b) => a + b, 0) + d;
  const phi = base.lat * D, dec = 23.44 * D * Math.sin(2 * Math.PI * (284 + day) / 365), c = -Math.tan(phi) * Math.tan(dec);
  const noonEl = 90 - Math.abs(base.lat - dec / D), shadow = noonEl > 0 ? (1 / Math.tan(noonEl * D)).toFixed(2) : null;
  let note;
  if (c >= 1) note = `${m} 月 ${d} 日，${base.name}。那一天太阳没有升起来。晷只亮着一粒余烬，陪你过完它。`;
  else if (c <= -1) note = `${m} 月 ${d} 日，${base.name}。那一天太阳没有落下去，影子绕着晷针走了整整一圈。`;
  else { const H0 = Math.acos(c) / D / 15; note = `${m} 月 ${d} 日，${base.name}。太阳 ${fmt(12 - H0)} 升起，${fmt(12 + H0)} 落下，白昼 ${Math.floor(H0 * 2)} 小时 ${Math.round(H0 * 120) % 60} 分；正午的影子是针高的 ${shadow} 倍。往回滚，把那一天再过一遍。`; }
  place = { ...base, day, when: `${m} 月 ${d} 日`, note };
  placesEl.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', false));
  $('#placeNote').textContent = note; $('#placeLabel').textContent = `${base.name} · ${m} 月 ${d} 日`;
  drawDial();
}
dMon.addEventListener('change', borrowDay); dDay.addEventListener('change', borrowDay);
$('#aDay').addEventListener('submit', e => { e.preventDefault(); borrowDay(); });

// ── reservation (local only) ───────────────────────────────────────────────
const form = $('#reserve'), out = $('#reserveOut'), rBtn = $('#reserveBtn');
const KEY = 'gnomon.reserve';
function paintReserve() {
  let r = null; try { r = JSON.parse(localStorage.getItem(KEY)); } catch {}
  out.textContent = r ? `已保留 ${r.code} · ${r.room}` : '';
  rBtn.textContent = r ? '取消预约' : '留一个位置';
  form.querySelectorAll('input').forEach(i => { i.disabled = !!r; if (r && i.value === r.room) i.checked = true; });
}
form.addEventListener('submit', e => {
  e.preventDefault();
  let has = null; try { has = localStorage.getItem(KEY); } catch {}
  try {
    if (has) localStorage.removeItem(KEY);
    else {
      const room = new FormData(form).get('room');
      const code = 'G-' + String(Math.floor(1000 + Math.random() * 9000));
      localStorage.setItem(KEY, JSON.stringify({ code, room }));
    }
  } catch {}
  paintReserve();
});
paintReserve();

// ── projected part tags ────────────────────────────────────────────────────
const tagEls = Object.fromEntries([...document.querySelectorAll('.tag')].map(t => [t.dataset.k, t]));
const v3 = new THREE.Vector3();
function placeTag(k, world) {
  v3.copy(world).project(camera);
  tagEls[k].style.transform = `translate(${((v3.x * .5 + .5) * innerWidth).toFixed(1)}px,${((-v3.y * .5 + .5) * innerHeight).toFixed(1)}px)`;
}

// ── frame ──────────────────────────────────────────────────────────────────
const clockEl = $('#clock'), vEl = $('#vEl'), vAz = $('#vAz'), vK = $('#vK');
let shownEl = null, shownAz = null, lastClock = '', lastT = performance.now();
const sunDir = new THREE.Vector3(), w3 = new THREE.Vector3();

function frame() {
  if (document.hidden) { requestAnimationFrame(frame); return; }
  const tNow = performance.now(), dt = Math.min(.1, (tNow - lastT) / 1000); lastT = tNow;
  const ease = tau => 1 - Math.exp(-dt / tau);
  const { el, az } = solar(place.lat, place.day, now);
  // the mechanism eases toward the ephemeris, so place changes read as motion
  if (shownEl === null || reduceMotion) { shownEl = el; shownAz = az; }
  else {
    shownEl += (el - shownEl) * ease(.14);
    let da = az - shownAz; if (da > 180) da -= 360; if (da < -180) da += 360;
    shownAz += da * ease(.14);
  }
  const e = shownEl, A = shownAz * D;
  const parkEl = Math.max(e, 3.5) * D;                       // the carriage rests on the horizon at night
  azGroup.rotation.y = Math.atan2(-Math.cos(A), -Math.sin(A));
  head.position.set(R * Math.cos(parkEl), R * Math.sin(parkEl), 0);
  head.rotation.z = parkEl - Math.PI / 2;

  const dayness = smooth(-1.5, 9, e);
  const K = kelvinFor(Math.max(e, 0));
  const kc = kelvin(K);
  sunDir.set(-Math.cos(e * D) * Math.sin(A), Math.sin(Math.max(e, .4) * D), Math.cos(e * D) * Math.cos(A)).normalize();
  sun.position.copy(sunDir).multiplyScalar(40).add(sun.target.position);
  sun.color.copy(kc);
  sun.intensity = 3.3 * smooth(-.8, 16, e) + 2.5 * smooth(-.8, 2.5, e) * (1 - smooth(6, 20, e));   // low sun still rakes hard
  // sky fill: night → blue hour → rose → day
  if (e < -6) tmpC.copy(SKY.night).lerp(SKY.blue, smooth(-14, -6, e));
  else if (e < 1) tmpC.copy(SKY.blue).lerp(SKY.rose, smooth(-6, 1, e));
  else tmpC.copy(SKY.rose).lerp(SKY.day, smooth(1, 18, e));
  hemi.color.copy(tmpC);
  hemi.intensity = lerp(.05, .42, smooth(-13, 2, e)) + .63 * smooth(3, 16, e);                    // thin fill at dawn and dusk, so shadows stay long and dark
  scene.environmentIntensity = lerp(.05, .55, smooth(-10, 8, e));
  const emberAmt = 1 - smooth(-6, -1, e);
  ember.intensity = emberAmt * 9;
  faceMat.color.copy(kc).multiplyScalar(lerp(.5, 1.25, dayness)).lerp(tmpC.set('#ff8a3a').multiplyScalar(.9), emberAmt);
  halo.material.color.copy(kc).lerp(tmpC.set('#ff8038'), emberAmt);
  halo.scale.setScalar(lerp(1.6, 3.0, dayness));
  halo.material.opacity = lerp(.55, .7, dayness);

  layTrace();
  grainMat.color.set('#2b2620').lerp(tmpC.set('#c98a4c'), 1 - smooth(-6, 2, e)); grainMat.opacity = lerp(.5, .82, smooth(-6, 2, e));
  document.body.classList.toggle('night', e < -3.2);
  document.documentElement.style.setProperty('--sun', '#' + kc.getHexString());

  // camera
  const f = clamp(secF - .5, 0, KEYS.length - 1), i = Math.min(Math.floor(f), KEYS.length - 2), u = smooth(.2, .8, f - i);
  wantPos.lerpVectors(KEYS[i].p, KEYS[i + 1].p, u);
  wantLook.lerpVectors(KEYS[i].l, KEYS[i + 1].l, u);
  if (portrait) { wantPos.multiplyScalar(1.12); }
  const k = reduceMotion ? 1 : ease(.28);
  camPos.lerp(wantPos, k); camLook.lerp(wantLook, k);
  camera.position.copy(camPos); camera.lookAt(camLook);

  renderer.render(scene, camera);

  if (tags.classList.contains('on')) {
    placeTag('head', head.getWorldPosition(w3));
    placeTag('arc', azGroup.localToWorld(w3.set(R * Math.cos(2.25), R * Math.sin(2.25), 0)));
    placeTag('ring', w3.set(-R * .62, .12, R * .78));
    placeTag('pin', w3.set(0, BASE_H + .62, -1.0));
  }

  // HUD
  const c = fmt(now);
  if (c !== lastClock) {
    lastClock = c; clockEl.textContent = c;
    dial.setAttribute('aria-valuenow', Math.round(progress * 100)); dial.setAttribute('aria-valuetext', c);
  }
  sunDot.setAttribute('transform', `translate(${tx(now).toFixed(1)},${ty(el).toFixed(1)})`);
  vEl.textContent = (el < 0 ? '−' : '') + Math.abs(el).toFixed(1) + '°';
  vAz.textContent = Math.round(((az + 180) % 360 + 360) % 360) + '°';
  vK.textContent = el > -1 ? K + ' K' : '1800 K';

  requestAnimationFrame(frame);
}

addEventListener('scroll', readScroll, { passive: true });
addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
