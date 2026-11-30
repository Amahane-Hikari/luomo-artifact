// 帧循环与页面生命周期、画布尺寸、自适应分辨率、偏好查询。仅基础设施，不含任何界面。
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTouchPrimary = () => window.matchMedia('(pointer: coarse)').matches;

export function createLoop(tick) {
  let raf = 0;
  let last = 0;
  let running = false;
  const times = new Float32Array(120);
  let n = 0;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    times[n++ % times.length] = dt * 1000;
    tick(Math.min(dt, 1 / 20), now / 1000);
  };
  // wanted：作品是否希望运行；页面隐藏/进入缓存只是暂停，不改变这个意图
  let wanted = false;
  const resume = () => {
    if (running) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  };
  const suspend = () => {
    running = false;
    cancelAnimationFrame(raf);
  };
  const loop = {
    start() {
      wanted = true;
      resume();
    },
    stop() {
      wanted = false;
      suspend();
    },
    get running() { return running; },
    // 最近帧间隔统计（毫秒）
    stats() {
      const k = Math.min(n, times.length);
      if (!k) return { frames: 0 };
      const sorted = Array.from(times.slice(0, k)).sort((a, b) => a - b);
      const mean = sorted.reduce((s, x) => s + x, 0) / k;
      return { frames: n, meanMs: +mean.toFixed(2), p95Ms: +sorted[Math.floor(k * 0.95)].toFixed(2), fps: +(1000 / mean).toFixed(1) };
    },
    resetStats() { n = 0; },
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend();
    else if (wanted) resume();
  });
  window.addEventListener('pagehide', suspend);
  window.addEventListener('pageshow', () => { if (wanted && !document.hidden) resume(); });
  return loop;
}

// 声音跟随页面生命周期：隐藏或离开时暂停，回来时若用户开着声音则恢复
export function bindAudioLifecycle({ pause, unpause }) {
  const off = () => pause();
  const on = () => { if (!document.hidden) unpause(); };
  document.addEventListener('visibilitychange', () => (document.hidden ? off() : on()));
  window.addEventListener('pagehide', off);
  window.addEventListener('pageshow', on);
}

// 画布像素尺寸跟随 CSS 尺寸。scale 为渲染分辨率系数（可被自适应调整）。
export function fitCanvas(canvas, { maxDpr = 2, maxPixels = 3.2e6, scale = 1 } = {}) {
  const rect = canvas.getBoundingClientRect();
  let dpr = Math.min(window.devicePixelRatio || 1, maxDpr) * scale;
  const px = rect.width * rect.height * dpr * dpr;
  if (px > maxPixels) dpr *= Math.sqrt(maxPixels / px);
  const w = Math.max(1, Math.round(rect.width * dpr));
  const h = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    return true;
  }
  return false;
}

// 根据帧时间调整渲染比例。只在持续超出预算时降档，宽裕时缓慢回升。
export function adaptiveScale({ initial = 1, min = 0.5, max = 1, budgetMs = 19, apply }) {
  let scale = initial;
  let slow = 0;
  let fast = 0;
  let avg = 16;
  return {
    get value() { return scale; },
    sample(dtMs) {
      avg = avg * 0.95 + dtMs * 0.05;
      if (avg > budgetMs) { slow++; fast = 0; }
      else if (avg < budgetMs * 0.8) { fast++; slow = 0; }
      else { slow = 0; fast = 0; }
      if (slow > 45 && scale > min) { scale = Math.max(min, scale * 0.85); slow = 0; avg = budgetMs * 0.85; apply?.(scale); }
      if (fast > 300 && scale < max) { scale = Math.min(max, scale * 1.1); fast = 0; apply?.(scale); }
    },
  };
}

// 统一的错误呈现：设备不支持时给出清楚的说明（各作品可自定样式容器）。
export function explainUnsupported(message, backHref = '../../') {
  const box = document.createElement('div');
  box.setAttribute('role', 'alert');
  box.style.cssText = 'position:fixed;inset:0;display:grid;place-content:center;gap:16px;padding:32px;background:#111;color:#eee;font:16px/1.7 system-ui;text-align:center;z-index:99';
  box.innerHTML = `<p style="max-width:28em;margin:0 auto">${message}</p><a href="${backHref}" style="color:#eee">返回展览</a>`;
  document.body.appendChild(box);
}
