import { createRock } from './rock.js';

const byId = id => document.getElementById(id);
const screen = byId('screen');
const canvas = screen.querySelector('canvas');
const flat = byId('flat');
const opening = byId('opening');
const shear = byId('shear');
const records = byId('records');
const empty = byId('empty');
const status = byId('status');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const initial = { open: .16, slip: .12 };
const target = { ...initial };
const current = { ...initial };
const traces = [];
let serial = 0;
let selected = null;
let gesture;
let keyTimer;
let frame;
let lastFrame;
let rock;
let reduced = preference.matches;
let operable = true;

try {
  rock = createRock(canvas);
} catch {
  showFlat();
}

function showFlat() {
  canvas.hidden = true;
  flat.hidden = false;
  byId('fallback-msg').hidden = false;
}

const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value));
const label = number => (number < 0 ? '−' : '+') + String(Math.abs(Math.round(number * 100))).padStart(3, '0');

function draw() {
  if (!canvas.hidden) {
    rock?.render(current.open, current.slip);
    return;
  }
  flat.style.setProperty('--open', current.open);
  flat.style.setProperty('--slip', current.slip);
}

function advance(now) {
  frame = undefined;
  const duration = lastFrame === undefined ? 16 : Math.min(45, now - lastFrame);
  lastFrame = now;
  const easing = reduced ? 1 : 1 - Math.exp(-duration / 85);
  for (const key of Object.keys(current)) current[key] += (target[key] - current[key]) * easing;
  const moving = Math.abs(target.open - current.open) + Math.abs(target.slip - current.slip) > .0008;
  if (!moving) Object.assign(current, target);
  draw();
  if (moving) requestDraw();
  else lastFrame = undefined;
}

function requestDraw() {
  if (frame === undefined && operable && !document.hidden) frame = requestAnimationFrame(advance);
}

function move(open, slip) {
  target.open = clamp(open, 0, 1);
  target.slip = clamp(slip, -1, 1);
  if (opening.textContent !== label(target.open)) opening.textContent = label(target.open);
  if (shear.textContent !== label(target.slip)) shear.textContent = label(target.slip);
  requestDraw();
}

function paintTraces() {
  empty.hidden = traces.length > 0;
  records.replaceChildren(...traces.map(trace => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'record';
    button.textContent = `↳ ${String(trace.id).padStart(2, '0')} / ${label(trace.open)} ${label(trace.slip)}`;
    button.setAttribute('aria-label', `恢复记录 ${trace.id}，开度 ${label(trace.open)}，错动 ${label(trace.slip)}`);
    button.setAttribute('aria-pressed', String(selected === trace.id));
    button.addEventListener('click', () => {
      clearTimeout(keyTimer);
      keyTimer = undefined;
      selected = trace.id;
      Array.from(records.children).forEach((entry, index) => {
        entry.setAttribute('aria-pressed', String(traces[index].id === selected));
      });
      move(trace.open, trace.slip);
      status.value = `已恢复记录 ${trace.id}`;
    });
    return button;
  }));
}

function record() {
  const newest = traces.at(-1);
  if (newest && Math.abs(newest.open-target.open) + Math.abs(newest.slip-target.slip) < .02) return;
  serial++;
  traces.push({ ...target, id: serial });
  if (traces.length > 5) traces.shift();
  selected = serial;
  paintTraces();
  status.value = `已保存记录 ${serial}，开度 ${label(target.open)}，错动 ${label(target.slip)}`;
}

screen.addEventListener('pointerdown', event => {
  if (event.button !== 0 || gesture) return;
  if (keyTimer) {
    clearTimeout(keyTimer);
    keyTimer = undefined;
    record();
  }
  const bounds = screen.getBoundingClientRect();
  gesture = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    sign: event.clientX < bounds.left + bounds.width * .49 ? -1 : 1,
    width: Math.min(bounds.width, 600),
    height: Math.min(bounds.height, 450),
    ...target,
  };
  screen.setPointerCapture(event.pointerId);
});

screen.addEventListener('pointermove', event => {
  if (gesture?.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  if (Math.hypot(dx,dy) < 2 && !gesture.moved) return;
  gesture.moved = true;
  move(gesture.open + gesture.sign * dx / (gesture.width * .31), gesture.slip - gesture.sign * dy / (gesture.height * .32));
});

function release(event) {
  if (gesture?.id !== event.pointerId) return;
  if (gesture.moved) record();
  gesture = undefined;
}
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) screen.addEventListener(event, release);

screen.addEventListener('keydown', event => {
  const offsets = {
    ArrowLeft: [-.10, 0], ArrowRight: [.10, 0],
    ArrowDown: [0, -.14], ArrowUp: [0, .14],
  }[event.key];
  if (!offsets || gesture) return;
  event.preventDefault();
  move(target.open + offsets[0], target.slip + offsets[1]);
  clearTimeout(keyTimer);
  keyTimer = setTimeout(() => {
    keyTimer = undefined;
    record();
  }, 170);
});

byId('reset').addEventListener('click', () => {
  clearTimeout(keyTimer);
  keyTimer = undefined;
  gesture = undefined;
  traces.length = 0;
  serial = 0;
  selected = null;
  paintTraces();
  move(0, 0);
  status.value = '岩层已经合拢，记录已清空';
});

canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  showFlat();
});
canvas.addEventListener('webglcontextrestored', () => {
  canvas.hidden = false;
  flat.hidden = true;
  byId('fallback-msg').hidden = true;
  rock?.size();
  requestDraw();
});

function resize() {
  if (!canvas.hidden) rock?.size();
  requestDraw();
}
const sizing = new ResizeObserver(resize);
sizing.observe(screen);
function updatePreference() {
  reduced = preference.matches;
  requestDraw();
}
preference.addEventListener('change', updatePreference);
function visibility() {
  if (document.hidden && frame !== undefined) {
    cancelAnimationFrame(frame);
    frame = lastFrame = undefined;
  }
  if (!document.hidden) requestDraw();
}
document.addEventListener('visibilitychange', visibility);
window.addEventListener('pagehide', event => {
  if (frame !== undefined) cancelAnimationFrame(frame);
  frame = lastFrame = undefined;
  clearTimeout(keyTimer);
  keyTimer = undefined;
  gesture = undefined;
  if (event.persisted) return;
  operable = false;
  sizing.disconnect();
  preference.removeEventListener('change', updatePreference);
  document.removeEventListener('visibilitychange', visibility);
  rock?.dispose();
});
window.addEventListener('pageshow', resize);
window.artState = () => ({
  renderer: !canvas.hidden ? 'webgl' : 'flat',
  open: target.open,
  shear: target.slip,
  actualOpen: current.open,
  actualShear: current.slip,
  traces: traces.map(trace => ({ ...trace })),
  selected,
  reducedMotion: reduced,
  drawing: frame !== undefined,
});
move(initial.open, initial.slip);
