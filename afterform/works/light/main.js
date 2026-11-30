import { createWell, poolBounds, waveLimit } from './water.js';

const pool = document.getElementById('pool');
const canvas = pool.querySelector('canvas');
const cursor = document.getElementById('target');
const status = document.getElementById('status');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const impulses = [];
const focus = { x:0, z:0 };
let reduced = preference.matches;
let engine;
let flat;
let activePointer;
let lastPoint;
let time = 0;
let depth = .72;
let targetDepth = .72;
let additions = 0;
let frame;
let previous;
let live = true;

try {
  engine = createWell(canvas);
} catch {
  switchToFlat();
}

function switchToFlat() {
  if (flat) return;
  const board = document.createElement('canvas');
  board.setAttribute('aria-hidden', 'true');
  canvas.after(board);
  canvas.hidden = true;
  document.getElementById('fallback-msg').hidden = false;
  flat = createFlat(board);
}

function createFlat(board) {
  const ctx = board.getContext('2d');
  let width;
  let height;
  let spanX;
  let spanY;

  function resize() {
    const bounds = pool.getBoundingClientRect();
    width = board.width = Math.min(1040, Math.round(bounds.width));
    height = board.height = Math.round(width * bounds.height / Math.max(1,bounds.width));
    spanX = Math.min(width*.41, height*.7);
    spanY = spanX*.53;
  }

  function project(x, z) {
    return { x:.5+x/poolBounds.x*spanX/width, y:.5+z/poolBounds.z*spanY/height };
  }

  function raycast(x, y) {
    return { x:(x-.5)*width/spanX*poolBounds.x,z:(y-.5)*height/spanY*poolBounds.z };
  }

  function render(seconds, waterDepth, waves) {
    const centerX = width*.5;
    const centerY = height*.5;
    const x = centerX-spanX;
    const y = centerY-spanY;
    ctx.fillStyle = '#092327';
    ctx.fillRect(0,0,width,height);
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#476460';
    ctx.strokeRect(x,y,spanX*2,spanY*2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x,y,spanX*2,spanY*2);
    ctx.clip();
    const bed = ctx.createRadialGradient(centerX,centerY,1,centerX,centerY,spanX*1.2);
    bed.addColorStop(0, waterDepth < 1 ? '#275f58' : '#15454e');
    bed.addColorStop(1, '#123038');
    ctx.fillStyle = bed;
    ctx.fillRect(x,y,spanX*2,spanY*2);
    ctx.strokeStyle = '#122c31';
    ctx.lineWidth = 1;
    const size = spanX*.14;
    ctx.beginPath();
    for (let i = x; i < x+spanX*2; i += size) {
      ctx.moveTo(i,y);
      ctx.lineTo(i,y+spanY*2);
    }
    for (let j = y; j < y+spanY*2; j += size*.8) {
      ctx.moveTo(x,j);
      ctx.lineTo(x+spanX*2,j);
    }
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    for (const wave of waves) {
      const point = project(wave.x, wave.z);
      const age = seconds-wave.time;
      const opacity = Math.max(0, .38-age*.067) * wave.energy;
      ctx.strokeStyle = `rgba(88,185,163,${opacity})`;
      ctx.lineWidth = 2+waterDepth*2;
      for (let i = 0; i < 4; i++) {
        const radius = Math.max(.002, age*.37-i*.09) * spanX;
        ctx.beginPath();
        ctx.ellipse(point.x*width,point.y*height,radius,radius*.78,0,0,Math.PI*2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  resize();
  return { resize, render, raycast, project, dispose: () => board.remove() };
}

function requestDraw() {
  if (frame === undefined && live && !document.hidden) frame = requestAnimationFrame(draw);
}
function draw(now) {
  frame = undefined;
  const elapsed = previous === undefined ? 16 : Math.min(60, now-previous);
  previous = now;
  if (!reduced) {
    time += elapsed / 1000;
    depth += (targetDepth-depth) * (1-Math.exp(-elapsed/260));
    while (impulses.length && time-impulses[0].time > 5.4) impulses.shift();
  } else {
    depth = targetDepth;
  }
  (flat || engine).render(time, depth, impulses);
  if (!reduced) requestDraw();
  else previous = undefined;
}

function resize() {
  (flat || engine).resize();
  placeTarget();
  requestDraw();
}

const observer = new ResizeObserver(resize);
observer.observe(pool);

function placeTarget() {
  const point = (flat || engine).project(focus.x, focus.z);
  cursor.style.left = `${point.x*100}%`;
  cursor.style.top = `${point.y*100}%`;
}

function drop(x, z, energy) {
  if (Math.abs(x) >= poolBounds.x || Math.abs(z) >= poolBounds.z) return false;
  if (reduced) {
    const snapshot = impulses.length ? .15 : .01;
    time += snapshot;
    while (impulses.length && time-impulses[0].time > 4) impulses.shift();
  }
  impulses.push({ x, z, time: reduced ? time-.28 : time, energy });
  if (impulses.length > waveLimit) impulses.shift();
  additions++;
  focus.x = x;
  focus.z = z;
  placeTarget();
  requestDraw();
  return true;
}

function locate(event) {
  const bounds = pool.getBoundingClientRect();
  return (flat || engine).raycast((event.clientX-bounds.left)/bounds.width, (event.clientY-bounds.top)/bounds.height);
}

pool.addEventListener('pointerdown', event => {
  if (event.button !== 0 || activePointer !== undefined) return;
  const point = locate(event);
  if (!drop(point.x, point.z, .92)) return;
  activePointer = event.pointerId;
  lastPoint = { ...point, at: performance.now() };
  pool.setPointerCapture(event.pointerId);
});
pool.addEventListener('pointermove', event => {
  if (activePointer !== event.pointerId) return;
  const point = locate(event);
  const distance = Math.hypot(point.x-lastPoint.x,point.z-lastPoint.z);
  const at = performance.now();
  if (distance < .30 || at-lastPoint.at < 42) return;
  if (drop(point.x,point.z,Math.min(.9,.51+distance*.26))) lastPoint = { ...point, at };
});
function release(event) {
  if (event.pointerId !== activePointer) return;
  activePointer = undefined;
  lastPoint = undefined;
}
for (const type of ['pointerup','pointercancel','lostpointercapture']) pool.addEventListener(type,release);

pool.addEventListener('keydown', event => {
  const offsets = {
    ArrowRight: [.33,0], ArrowLeft: [-.33,0], ArrowUp: [0,-.31], ArrowDown: [0,.31],
  }[event.key];
  if (offsets) {
    event.preventDefault();
    const clamp = (value, bound) => Math.max(-bound+.15,Math.min(bound-.15,value));
    focus.x = clamp(focus.x+offsets[0],poolBounds.x);
    focus.z = clamp(focus.z+offsets[1],poolBounds.z);
    placeTarget();
  }
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    if (!event.repeat && drop(focus.x, focus.z, .96)) status.value = `已落下第 ${additions} 道波`;
  }
});

for (const input of document.querySelectorAll('input[name="depth"]')) {
  input.addEventListener('change', () => {
    if (input.checked) {
      targetDepth = Number(input.value);
      status.value = targetDepth > 1 ? '池底已调深' : '池底已调浅';
      requestDraw();
    }
  });
}
document.getElementById('reset').addEventListener('click', () => {
  impulses.length = 0;
  activePointer = undefined;
  lastPoint = undefined;
  additions = 0;
  status.value = '触碰留下的波已平息';
  requestDraw();
});

function updatePreference() {
  reduced = preference.matches;
  requestDraw();
}
preference.addEventListener('change', updatePreference);
function visibility() {
  if (document.hidden && frame !== undefined) {
    cancelAnimationFrame(frame);
    frame = previous = undefined;
  }
  if (!document.hidden) requestDraw();
}
document.addEventListener('visibilitychange', visibility);
canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  switchToFlat();
  resize();
});
canvas.addEventListener('webglcontextrestored', () => {
  flat?.dispose();
  flat = undefined;
  canvas.hidden = false;
  document.getElementById('fallback-msg').hidden = true;
  resize();
});
window.addEventListener('pagehide', event => {
  if (frame !== undefined) cancelAnimationFrame(frame);
  frame = previous = undefined;
  activePointer = undefined;
  if (event.persisted) return;
  live = false;
  observer.disconnect();
  document.removeEventListener('visibilitychange',visibility);
  preference.removeEventListener('change',updatePreference);
  flat?.dispose();
  engine?.dispose();
});
window.addEventListener('pageshow', resize);
window.artState = () => ({
  renderer: flat ? 'flat' : 'webgl',
  depth: targetDepth,
  currentDepth: depth,
  impulses: impulses.map(impulse => ({ ...impulse })),
  additions,
  cursor: { ...focus },
  elapsed: time,
  reducedMotion: reduced,
  drawing: frame !== undefined,
});
resize();
