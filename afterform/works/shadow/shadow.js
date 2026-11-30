import {makeWebGL, makeFlat, maxStamps} from './scene.js';

const surface = document.querySelector('#surface');
const cursor = document.querySelector('#cursor');
const lightX = document.querySelector('#light-x');
const lightY = document.querySelector('#light-y');
const status = document.querySelector('#status');
const layers = document.querySelector('#layers');
const count = document.querySelector('#pass-count');
const undo = document.querySelector('#undo');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const palette = [
  { name:'氧化红', chip:'#ad422b', shader:[.81,.28,.18], blend:'#b4533e' },
  { name:'普鲁士蓝', chip:'#314885', shader:[.28,.39,.72], blend:'#526a9b' },
  { name:'赭石黄', chip:'#b47928', shader:[.83,.57,.24], blend:'#b99049' },
];

let ink = 0;
let serial = 2;
const stamps = [
  {id:1, ink:1, position:{x:-.86,y:.67}},
  {id:2, ink:0, position:{x:-.74,y:-.66}},
];
const initialPosition = {x:.27,y:.21};
let target = {...initialPosition};
let current = {...target};
let frame = 0;
let pointer = null;
let engine;

const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden','true');
surface.append(canvas);
try {
  engine = new URLSearchParams(location.search).get('flat') === '1'
    ? makeFlat(canvas,palette)
    : makeWebGL(canvas,palette);
} catch {
  const fallback = canvas.cloneNode();
  canvas.replaceWith(fallback);
  engine = makeFlat(fallback,palette);
}
if (engine.mode === 'flat') {
  document.querySelector('#mode').value = '简化投影 · 2D';
}

const inkButtons = palette.map((sample, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.style.setProperty('--ink',sample.chip);
  button.setAttribute('aria-label',sample.name);
  button.addEventListener('click',() => selectInk(index));
  document.querySelector('#inks').append(button);
  return button;
});

function selectInk(index) {
  ink = index;
  document.querySelector('#ink-name').value = palette[ink].name;
  inkButtons.forEach((button,i) => button.setAttribute('aria-pressed',String(i === ink)));
}

function showPosition() {
  const x = (current.x * .46 + .5) * 100;
  const y = (-current.y * .44 + .5) * 100;
  cursor.style.left = x + '%';
  cursor.style.top = y + '%';
  lightX.value = Math.round(target.x * 100);
  lightY.value = Math.round(target.y * 100);
}

function refresh() {
  showPosition();
  engine.draw(current);
}

function syncLight() {
  cancelAnimationFrame(frame);
  frame = 0;
  current = {...target};
  refresh();
}

function tick() {
  frame = 0;
  current.x += (target.x-current.x) * .33;
  current.y += (target.y-current.y) * .33;
  if (Math.hypot(target.x-current.x,target.y-current.y) < .003) {
    syncLight();
  } else {
    refresh();
    frame = requestAnimationFrame(tick);
  }
}

const clamp = (value) => Math.max(-1,Math.min(1,value));
function move(x,y) {
  target = {x:clamp(x),y:clamp(y)};
  if (reducedMotion.matches || document.hidden) {
    syncLight();
  } else if (!frame) {
    frame = requestAnimationFrame(tick);
  }
}

function moveToPointer(event) {
  const rect = surface.getBoundingClientRect();
  move(((event.clientX - rect.left)/rect.width-.5)/.46,(.5-(event.clientY-rect.top)/rect.height)/.44);
}

surface.addEventListener('pointerdown',(event) => {
  if (pointer !== null || event.button !== 0) return;
  pointer = event.pointerId;
  surface.setPointerCapture(pointer);
  moveToPointer(event);
});
surface.addEventListener('pointermove',(event) => {
  if (event.pointerId === pointer) moveToPointer(event);
});
for (const type of ['lostpointercapture','pointercancel','pointerup']) {
  surface.addEventListener(type,(event) => { if (event.pointerId === pointer) pointer = null; });
}

const steps = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,1], ArrowDown:[0,-1] };
surface.addEventListener('keydown',(event) => {
  const delta = steps[event.key];
  if (!delta) return;
  event.preventDefault();
  const step = event.shiftKey ? .21 : .057;
  move(target.x+delta[0]*step,target.y+delta[1]*step);
});
lightX.addEventListener('input', () => move(Number(lightX.value)/100,target.y));
lightY.addEventListener('input', () => move(target.x,Number(lightY.value)/100));

function showLayers(message) {
  undo.disabled = stamps.length === 0;
  count.textContent = stamps.length + ' / ' + maxStamps + ' 层';
  layers.replaceChildren(...[...stamps].reverse().map((stamp) => {
    const li = document.createElement('li');
    li.style.setProperty('--sample',palette[stamp.ink].chip);
    const number = document.createElement('span');
    number.textContent = String(stamp.id).padStart(2,'0');
    const name = document.createElement('span');
    name.textContent = palette[stamp.ink].name;
    li.append(number,name);
    return li;
  }));
  status.textContent = message;
  engine.print(stamps);
  refresh();
}

document.querySelector('#stamp').addEventListener('click',() => {
  const position = {...current};
  const overflow = stamps.length >= maxStamps;
  if (overflow) stamps.shift();
  const id = ++serial;
  stamps.push({position, ink, id});
  showLayers('第 ' + id + ' 层已经压印' + (overflow ? '，最早一层已移出' : ''));
});
undo.addEventListener('click',() => {
  const removed = stamps.pop();
  if (removed) showLayers('已撤回第 ' + removed.id + ' 层');
});
document.querySelector('#reset').addEventListener('click',() => {
  stamps.length = 0;
  serial = 0;
  target = {...initialPosition};
  current = {...target};
  cancelAnimationFrame(frame);
  frame = 0;
  selectInk(0);
  showLayers('已换上白纸');
});
surface.addEventListener('keydown',(event) => {
  if (event.key === 'Enter' && !event.repeat) {
    event.preventDefault();
    document.querySelector('#stamp').click();
  }
});
reducedMotion.addEventListener('change',syncLight);
document.addEventListener('visibilitychange',() => { if (document.hidden && frame) syncLight(); });
const resize = new ResizeObserver(([entry]) => {
  const {width,height} = entry.contentRect;
  engine.size(width,height);
  refresh();
});
resize.observe(surface);
const gpu = engine.mode === 'webgl' ? engine : null;
let temporaryCanvas = null;
function rebuildPlate() {
  engine.size(surface.clientWidth,surface.clientHeight);
  engine.print(stamps);
  refresh();
}
function onContextLost(event) {
  event.preventDefault();
  if (!gpu || temporaryCanvas) return;
  temporaryCanvas = document.createElement('canvas');
  temporaryCanvas.setAttribute('aria-hidden','true');
  canvas.style.display = 'none';
  canvas.after(temporaryCanvas);
  engine = makeFlat(temporaryCanvas,palette);
  document.querySelector('#mode').value = '简化投影 · 2D';
  rebuildPlate();
}
function onContextRestored() {
  if (!temporaryCanvas) return;
  engine.destroy();
  temporaryCanvas.remove();
  temporaryCanvas = null;
  canvas.style.display = '';
  engine = gpu;
  document.querySelector('#mode').value = '实体投影';
  rebuildPlate();
}
if (gpu) {
  canvas.addEventListener('webglcontextlost',onContextLost);
  canvas.addEventListener('webglcontextrestored',onContextRestored);
}
window.addEventListener('pagehide',(event) => {
  if (event.persisted) return;
  resize.disconnect();
  cancelAnimationFrame(frame);
  canvas.removeEventListener('webglcontextlost',onContextLost);
  canvas.removeEventListener('webglcontextrestored',onContextRestored);
  engine.destroy();
  if (temporaryCanvas) gpu.destroy();
});
selectInk(0);
showLayers('');

window.artState = () => ({
  mode: engine.mode,
  light:{...current},
  destination:{...target},
  ink:palette[ink].name,
  layers:stamps.map((stamp) => ({id:stamp.id, ink:palette[stamp.ink].name, light:{...stamp.position}})),
  moving:!!frame,
  reduced:reducedMotion.matches,
  ...engine.progress(),
});
