const canvas = document.querySelector('#cloth');
const context = canvas.getContext('2d');
const count = document.querySelector('#count');
const shadeName = document.querySelector('#shade');
const status = document.querySelector('#status');
const undo = document.querySelector('#undo');
const strike = document.querySelector('#strike');
const groupCount = 12;
const warpCount = groupCount * 8;
const visibleRows = 84;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const colors = [
  { name: '石榴红', base: '#b94a3e', highlight: '#f5926c', shadow: '#642936' },
  { name: '蜂蜡黄', base: '#cca356', highlight: '#f8d394', shadow: '#795342' },
  { name: '蓝靛', base: '#6f689b', highlight: '#a8b4e1', shadow: '#352d5c' },
  { name: '生丝白', base: '#d7b791', highlight: '#ffebba', shadow: '#825f5b' },
];
const warmWarp = ['#c9b08b', '#efd5ae', '#81645d'];
const coolWarp = ['#6c789e', '#bbc0de', '#44465d'];
const deepWarp = ['#924848', '#c47565', '#542e43'];

function hash(n) {
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function makeSelvedge(row, column) {
  const border = Math.min(column, warpCount - column - 1);
  const x = Math.abs(column - warpCount / 2 + 0.5);
  if (border < 8) return (column + row) % 3 === 0;
  if (border < 15) return (row + Math.floor(border / 2)) % 5 < 2;
  if (row < 14) return (column + row) % 4 < 2;
  if (row < 45) {
    const diamond = (Math.floor(x / 2) + Math.abs(row - 32)) % 13;
    return diamond < 3 || (diamond > 8 && (row + column) % 3 === 0);
  }
  const fold = (Math.floor(x / 2) - row + 65) % 11;
  return fold < 3 || (column + row) % 5 === 0;
}

const opening = Array.from({ length: 62 }, (_, number) => ({
  color: number === 7 || number === 17 || number === 45 || number === 54 ? 3 :
    number < 8 || (number >= 32 && number < 38) ? 2 :
      number < 18 || (number >= 46 && number < 54) ? 1 : 0,
  raised: Array.from({ length: warpCount }, (_, column) => makeSelvedge(number, column)),
}));

const rows = [...opening];
const draft = Array.from({ length: groupCount }, (_, i) => [1, 3, 4, 7, 10].includes(i));
const defaultDraft = [...draft];
let weft = 0;
let frame = 0;
let start = 0;
let logicalWidth = 0;
let logicalHeight = 0;
let displayRatio = 1;

function chooseColor(index) {
  weft = index;
  colorButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
  shadeName.textContent = colors[index].name;
}

const colorButtons = colors.map((color, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'spool';
  button.style.setProperty('--s', color.base);
  button.setAttribute('aria-label', color.name);
  button.addEventListener('click', () => chooseColor(i));
  document.querySelector('#colors').append(button);
  return button;
});

const shaftButtons = draft.map((_, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'shaft';
  button.textContent = String(i + 1).padStart(2, '0');
  button.setAttribute('aria-label', '经纱 ' + (i + 1));
  button.addEventListener('click', () => {
    draft[i] = !draft[i];
    reflectDraft();
    paint(1);
  });
  document.querySelector('#shafts').append(button);
  return button;
});

function reflectDraft() {
  shaftButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(draft[i])));
}

function reflectRows(message) {
  const made = rows.length - opening.length;
  count.value = String(rows.length).padStart(3, '0') + ' 行 · +' + made;
  undo.disabled = made === 0;
  status.textContent = message;
}

function geometry() {
  const compact = logicalWidth < 500;
  const room = logicalWidth - (compact ? 30 : 110);
  const width = Math.min(room, logicalHeight * (compact ? 1.18 : 1.54));
  const x = (logicalWidth - width) / 2;
  const y = logicalHeight * 0.104;
  const gap = logicalHeight * 0.705 / visibleRows;
  return { x, y, width, gap, pitch: width / warpCount, compact };
}

function paint(progress) {
  if (!logicalWidth || !logicalHeight) return;
  const { x, y, width, gap, pitch, compact } = geometry();
  const first = Math.max(0, rows.length - visibleRows);
  const drawnRows = rows.length - first;
  const activeY = y + drawnRows * gap + gap * 0.55;
  const baseY = logicalHeight * .923;
  const ctx = context;
  ctx.setTransform(displayRatio, 0, 0, displayRatio, 0, 0);
  ctx.clearRect(0, 0, logicalWidth, logicalHeight);

  ctx.fillStyle = '#190f1d55';
  ctx.shadowColor = '#130b18cc';
  ctx.shadowBlur = compact ? 19 : 42;
  ctx.fillRect(x - 5, y + 6, width + 14, drawnRows * gap + 2);
  ctx.shadowBlur = 0;

  const beam = ctx.createLinearGradient(0, y - 15, 0, y + 1);
  beam.addColorStop(0, '#745969');
  beam.addColorStop(.22, '#4d394d');
  beam.addColorStop(.86, '#352435');
  beam.addColorStop(1, '#1c1523');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.roundRect(x - 13, y - 16, width + 26, 15, 3);
  ctx.fill();

  ctx.fillStyle = '#876d80';
  for (let i = 0; i < groupCount; i++) {
    const left = x + ((i + .5) * width / groupCount);
    ctx.fillRect(left, y - 13, 1, 4);
  }

  for (let column = 0; column < warpCount; column++) {
    const cx = x + (column + .5) * pitch;
    const palette = warpColor(column);
    const group = Math.floor(column / 8);
    const raised = draft[group];
    ctx.lineWidth = pitch * (raised ? .42 : .28);
    ctx.strokeStyle = raised ? palette[0] : palette[2];
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, y - 3);
    ctx.lineTo(cx, activeY);
    ctx.quadraticCurveTo(cx, activeY + 8, cx + (raised ? -.4 : .75), baseY + hash(column * 7) * 8);
    ctx.stroke();
    if (raised) {
      ctx.strokeStyle = '#ffdfa551';
      ctx.lineWidth = pitch * .12;
      ctx.beginPath();
      ctx.moveTo(cx - .45, activeY);
      ctx.lineTo(cx - .45, baseY);
      ctx.stroke();
    }
  }

  for (let number = first; number < rows.length; number++) {
    const ry = y + (number - first) * gap;
    ctx.save();
    if (number === rows.length - 1 && progress < 1) {
      const sweep = (width + 30) * (1 - Math.pow(1 - progress, 2));
      ctx.beginPath();
      ctx.rect(number % 2 ? x + width + 14 - sweep : x - 14, ry - 2, sweep, gap + 5);
      ctx.clip();
    }
    paintRow(number, ry, x, gap, pitch, width);
    ctx.restore();
  }

  ctx.fillStyle = '#dfb27530';
  ctx.fillRect(x - 4, activeY, width + 8, .65);
  ctx.fillStyle = '#e0ae74';
  ctx.fillRect(x - 11, activeY, 5, 1);
  ctx.fillRect(x + width + 6, activeY, 5, 1);
}

function warpColor(column) {
  const border = Math.min(column, warpCount - column - 1);
  if (border < 5 || (column >= 42 && column <= 53)) return deepWarp;
  return Math.floor(column / 8) % 4 === 1 ? coolWarp : warmWarp;
}

function paintRow(number, y, x, gap, pitch, width) {
  const row = rows[number];
  const ctx = context;
  const { base, highlight, shadow } = colors[row.color];
  const widthOffset = hash(number * 791) * 2.6;
  const heightOffset = (hash(number * 48 + 3) - .5) * .6;
  const bump = x + width;

  ctx.fillStyle = shadow;
  ctx.fillRect(x - 2 - widthOffset, y, width + 5 + widthOffset * 2, gap + .4);
  ctx.strokeStyle = base;
  ctx.lineWidth = gap * .76;
  ctx.beginPath();
  ctx.moveTo(x - 4 - widthOffset, y + gap * .49);
  ctx.bezierCurveTo(x + width * .32, y + gap * .44 + heightOffset, x + width * .72, y + gap * .54, bump + 4 + widthOffset, y + gap * .49);
  ctx.stroke();

  ctx.globalAlpha = .61;
  ctx.strokeStyle = highlight;
  ctx.lineWidth = Math.max(.33, gap * .14);
  ctx.beginPath();
  for (let column = 0; column < warpCount; column++) {
    const cx = x + column * pitch;
    const noise = hash(number * 1041 + column);
    const yarnY = y + gap * (.20 + noise * .14);
    ctx.moveTo(cx, yarnY);
    ctx.lineTo(cx + pitch * (.15 + .85 * noise), yarnY);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;

  for (let column = 0; column < warpCount; column++) {
    if (!row.raised[column]) continue;
    const [color, glint, dark] = warpColor(column);
    const cx = x + (column + .5) * pitch;
    const drift = (hash(number + column * 249) - .5) * pitch * .16;
    ctx.fillStyle = dark;
    ctx.fillRect(cx - pitch * .39 + drift, y, pitch * .77, gap + .37);
    ctx.fillStyle = color;
    ctx.fillRect(cx - pitch * .3 + drift, y - .14, pitch * .52, gap);
    ctx.fillStyle = glint;
    ctx.fillRect(cx - pitch * .23 + drift, y + gap * .13, pitch * .15, gap * .64);
  }

  if (number % 4 === 0) {
    const fly = number % 8 === 0 ? x - 4 : bump + 4;
    ctx.strokeStyle = highlight + '8a';
    ctx.lineWidth = .48;
    ctx.beginPath();
    ctx.moveTo(fly, y + gap * .36);
    ctx.quadraticCurveTo(fly + (fly < x ? -7 : 7), y - 1, fly + (fly < x ? -10 : 10), y + 2);
    ctx.stroke();
  }
}

function render(time) {
  const progress = Math.min(1, (time - start) / 245);
  paint(progress);
  frame = progress < 1 ? requestAnimationFrame(render) : 0;
}

function finishAnimation() {
  cancelAnimationFrame(frame);
  frame = 0;
  paint(1);
}

function addRow() {
  rows.push({ color: weft, raised: Array.from({ length: warpCount }, (_, index) => draft[Math.floor(index / 8)]) });
  reflectRows('已打入第 ' + rows.length + ' 行，' + colors[weft].name);
  finishAnimation();
  if (reducedMotion.matches || document.hidden) return;
  start = performance.now();
  paint(0);
  frame = requestAnimationFrame(render);
}

strike.addEventListener('click', addRow);
undo.addEventListener('click', () => {
  if (rows.length === opening.length) return;
  rows.pop();
  reflectRows('已退回到第 ' + rows.length + ' 行');
  finishAnimation();
});
document.querySelector('#reset').addEventListener('click', () => {
  rows.length = opening.length;
  draft.splice(0, draft.length, ...defaultDraft);
  chooseColor(0);
  reflectDraft();
  reflectRows('织物回到初始状态');
  finishAnimation();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.repeat || event.target.closest('button,a,input')) return;
  event.preventDefault();
  addRow();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && frame) finishAnimation();
});
reducedMotion.addEventListener('change', finishAnimation);

const resize = new ResizeObserver(([entry]) => {
  logicalWidth = entry.contentRect.width;
  logicalHeight = entry.contentRect.height;
  displayRatio = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(logicalWidth * displayRatio);
  canvas.height = Math.round(logicalHeight * displayRatio);
  finishAnimation();
});
resize.observe(canvas);
window.addEventListener('pagehide', (event) => {
  if (!event.persisted) resize.disconnect();
  if (frame) finishAnimation();
});

chooseColor(0);
reflectDraft();
reflectRows('');
window.artState = () => ({
  rows: rows.length,
  added: rows.length - opening.length,
  visibleRows,
  draft: [...draft],
  weft: colors[weft].name,
  lastPick: rows.length > opening.length ? {
    raised: rows.at(-1).raised.filter(Boolean).length,
    groups: rows.at(-1).raised.filter((_, index) => index % 8 === 0),
    weft: colors[rows.at(-1).color].name,
  } : null,
  animating: !!frame,
  reduced: reducedMotion.matches,
});
