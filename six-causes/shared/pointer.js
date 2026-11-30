// 指针输入归一化：多点、拖动/点按/长按判别、速度估计。具体含义由各作品决定。
export function trackPointers(el, handlers = {}, { tapSlop = 8, longPressMs = 550 } = {}) {
  const pointers = new Map();

  const local = (e) => {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
  };

  const down = (e) => {
    if (e.button !== undefined && e.button > 2) return;
    el.setPointerCapture?.(e.pointerId);
    const p = local(e);
    const state = {
      id: e.pointerId, type: e.pointerType, button: e.button,
      x: p.x, y: p.y, startX: p.x, startY: p.y, dx: 0, dy: 0, vx: 0, vy: 0,
      t: performance.now(), startT: performance.now(), moved: false, long: false,
      shift: e.shiftKey, alt: e.altKey, ctrl: e.ctrlKey || e.metaKey,
    };
    state.timer = setTimeout(() => {
      if (!state.moved && pointers.has(state.id)) {
        state.long = true;
        handlers.longPress?.(state, pointers);
      }
    }, longPressMs);
    pointers.set(e.pointerId, state);
    handlers.down?.(state, pointers, e);
  };

  const move = (e) => {
    const s = pointers.get(e.pointerId);
    const p = local(e);
    if (!s) {
      handlers.hover?.({ x: p.x, y: p.y, w: p.w, h: p.h, type: e.pointerType });
      return;
    }
    const now = performance.now();
    const dt = Math.max(1, now - s.t) / 1000;
    s.dx = p.x - s.x;
    s.dy = p.y - s.y;
    s.vx = s.vx * 0.5 + (s.dx / dt) * 0.5;
    s.vy = s.vy * 0.5 + (s.dy / dt) * 0.5;
    s.x = p.x;
    s.y = p.y;
    s.t = now;
    if (!s.moved && Math.hypot(p.x - s.startX, p.y - s.startY) > tapSlop) {
      s.moved = true;
      clearTimeout(s.timer);
    }
    handlers.move?.(s, pointers, e);
  };

  const end = (e, cancelled) => {
    const s = pointers.get(e.pointerId);
    if (!s) return;
    clearTimeout(s.timer);
    pointers.delete(e.pointerId);
    if (performance.now() - s.t > 120) { s.vx = 0; s.vy = 0; }
    handlers.up?.(s, pointers, cancelled);
    if (!cancelled && !s.moved && !s.long && performance.now() - s.startT < 600) handlers.tap?.(s, e);
  };

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', (e) => end(e, false));
  el.addEventListener('pointercancel', (e) => end(e, true));
  el.addEventListener('pointerleave', (e) => { if (!pointers.has(e.pointerId)) handlers.leave?.(); });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.style.touchAction = 'none';
  return pointers;
}
