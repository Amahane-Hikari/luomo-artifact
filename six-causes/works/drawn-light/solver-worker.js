// 在后台线程持续求解玻璃形状；收敛后休眠，收到新目标或扰动时醒来。
import { createSolver } from './solver.js';

const N = 256;
const solver = createSolver(N);
const goal = new Float64Array(N * N).fill(1);
const current = new Float64Array(N * N).fill(1);
let tau = 0.3;
let prevErr = Infinity;
let running = false;
let quiet = 0;
let frozen = false;
let buffers = [new Float32Array(N * N * 4), new Float32Array(N * N * 4)];
// 按压中的凹痕：按住时叠加在玻璃上（因被扰动、果立即改变），松手后并入形状由求解器修复
const dent = new Float64Array(N * N);
let dented = false;

function normalize(a) {
  let s = 0;
  for (let k = 0; k < a.length; k++) s += a[k];
  const f = a.length / s;
  for (let k = 0; k < a.length; k++) a[k] *= f;
}

function boxBlur(src, passes) {
  let a = src;
  let b = new Float64Array(N * N);
  for (let p = 0; p < passes; p++) {
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const l = a[j * N + Math.max(0, i - 1)];
        const r = a[j * N + Math.min(N - 1, i + 1)];
        b[j * N + i] = (l + a[j * N + i] + r) / 3;
      }
    }
    const c = new Float64Array(N * N);
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        c[j * N + i] = (b[Math.max(0, j - 1) * N + i] + b[j * N + i] + b[Math.min(N - 1, j + 1) * N + i]) / 3;
      }
    }
    a = c;
  }
  return a;
}

function setInk(ink, base) {
  const m = new Float64Array(N * N);
  for (let k = 0; k < N * N; k++) m[k] = ink[k] / 255;
  const soft = boxBlur(m, 3);
  for (let k = 0; k < N * N; k++) goal[k] = base + soft[k];
  normalize(goal);
  wake();
}

function emit(err) {
  const buf = buffers.pop() || new Float32Array(N * N * 4);
  if (dented) for (let k = 0; k < N * N; k++) solver.u[k] += dent[k];
  solver.gradient(buf);
  if (dented) for (let k = 0; k < N * N; k++) solver.u[k] -= dent[k];
  postMessage({ type: 'field', field: buf, err }, [buf.buffer]);
}

function loop() {
  if (!running) return;
  if (frozen) { running = false; return; }
  const t0 = performance.now();
  // 目标平滑过渡：光是"流过去"的
  let diff = 0;
  for (let k = 0; k < N * N; k++) {
    const d = goal[k] - current[k];
    current[k] += d * 0.16;
    diff = Math.max(diff, Math.abs(d));
  }
  solver.setTarget(current);
  const err = solver.step(tau);
  if (err > prevErr * 1.03) tau = Math.max(0.06, tau * 0.7);
  else tau = Math.min(0.42, tau * 1.04);
  prevErr = err;
  emit(err);
  quiet = err < 0.0025 && diff < 0.02 ? quiet + 1 : 0;
  if (quiet > 6) { running = false; postMessage({ type: 'settled', err }); return; }
  // 控制在约 45 次/秒，给渲染线程留余地
  setTimeout(loop, Math.max(0, 22 - (performance.now() - t0)));
}

function wake() {
  quiet = 0;
  prevErr = Infinity;
  if (!running && !frozen) {
    running = true;
    setTimeout(loop, 0);
  }
}

self.onmessage = (e) => {
  const msg = e.data;
  if (msg.type === 'ink') setInk(msg.ink, msg.base);
  else if (msg.type === 'recycle') { if (buffers.length < 3) buffers.push(msg.field); }
  else if (msg.type === 'press') {
    // depth: 0..1，按得越久越深
    const { x, y, radius, depth } = msg;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const dx = (i + 0.5) / N - x;
        const dy = (j + 0.5) / N - y;
        const r2 = (dx * dx + dy * dy) / (radius * radius);
        dent[j * N + i] = r2 < 9 ? -0.0042 * depth * Math.exp(-r2) : 0;
      }
    }
    dented = true;
    if (!running) emit(prevErr === Infinity ? 0 : prevErr);
  } else if (msg.type === 'release') {
    if (!dented) return;
    for (let k = 0; k < N * N; k++) { solver.u[k] += dent[k]; dent[k] = 0; }
    dented = false;
    if (frozen) emit(0);
    else wake();
  } else if (msg.type === 'reset') {
    dent.fill(0);
    dented = false;
    solver.reset();
    goal.fill(1);
    current.fill(1);
    emit(0);
    wake();
  } else if (msg.type === 'freeze') {
    frozen = msg.value;
    if (!frozen) wake();
  }
};
postMessage({ type: 'ready' });
