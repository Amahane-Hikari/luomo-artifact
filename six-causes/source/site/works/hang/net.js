// 极坐标链网：环 i（0 = 中央天窗环）× 辐 j。位置基松弛（只受拉），支点固定在框架上。

export const RINGS = 12;
export const SPOKES = 48;
export const R_INNER = 0.95;
export const R_OUTER = 5.8;

export const nodeId = (i, j) => i * SPOKES + ((j % SPOKES) + SPOKES) % SPOKES;
export const cellId = (i, j) => i * SPOKES + ((j % SPOKES) + SPOKES) % SPOKES;

export const PRESETS = {
  six: { name: '六足', supports: [0, 8, 16, 24, 32, 40], width: 2, slack: 1.25, weights: [] },
  four: { name: '四角', supports: [4, 16, 28, 40], width: 3, slack: 1.23, weights: [] },
  three: { name: '三足坠心', supports: [1, 17, 33], width: 3, slack: 1.17, weights: [[3, 9], [3, 25], [3, 41]] },
};

export function createNet() {
  const n = RINGS * SPOKES;
  const pos = new Float64Array(n * 3);
  const prev = new Float64Array(n * 3);
  const mass = new Float64Array(n).fill(1);
  const fixed = new Uint8Array(n);
  const links = [];
  const radius = (i) => R_INNER + ((R_OUTER - R_INNER) * i) / (RINGS - 1);
  for (let i = 0; i < RINGS; i++) {
    for (let j = 0; j < SPOKES; j++) {
      links.push({ a: nodeId(i, j), b: nodeId(i, j + 1), plan: 2 * radius(i) * Math.sin(Math.PI / SPOKES), ring: true, edge: i === RINGS - 1 });
      if (i < RINGS - 1) links.push({ a: nodeId(i, j), b: nodeId(i + 1, j), plan: radius(i + 1) - radius(i), ring: false });
    }
  }
  const state = {
    supports: new Set(),
    weights: new Set(),
    windows: new Set(),
    slack: 1.15,
  };

  const planPos = (i, j) => {
    const a = (j / SPOKES) * Math.PI * 2;
    return [radius(i) * Math.cos(a), 0, radius(i) * Math.sin(a)];
  };

  function applySupports() {
    fixed.fill(0);
    for (const s of state.supports) {
      const id = nodeId(RINGS - 1, s);
      fixed[id] = 1;
      const p = planPos(RINGS - 1, s);
      pos.set(p, id * 3);
      prev.set(p, id * 3);
    }
    mass.fill(1);
    for (const w of state.weights) mass[w] = 7;
  }

  function reset(flat = true) {
    for (let i = 0; i < RINGS; i++) {
      for (let j = 0; j < SPOKES; j++) {
        const id = nodeId(i, j);
        const p = planPos(i, j);
        if (!flat) p[1] = -2 * (1 - i / (RINGS - 1));
        pos.set(p, id * 3);
        prev.set(p, id * 3);
      }
    }
    applySupports();
  }

  function setPreset(key) {
    const p = PRESETS[key];
    state.supports.clear();
    for (const s of p.supports) for (let k = 0; k < p.width; k++) state.supports.add((s + k) % SPOKES);
    state.weights = new Set(p.weights.map(([i, j]) => nodeId(i, j)));
    state.windows.clear();
    state.slack = p.slack;
    applySupports();
  }

  // dt 固定步长；位置基动力学，链只抗拉（略抗压，避免皱缩）
  function step(iterations = 30, gravity = 9.8, dt = 1 / 60, damping = 0.965) {
    const g = gravity * dt * dt;
    for (let id = 0; id < n; id++) {
      if (fixed[id]) continue;
      for (let k = 0; k < 3; k++) {
        const o = id * 3 + k;
        const v = (pos[o] - prev[o]) * damping;
        prev[o] = pos[o];
        pos[o] += v - (k === 1 ? g * Math.sqrt(mass[id]) : 0);
      }
    }
    const slack = state.slack;
    for (let it = 0; it < iterations; it++) {
      const dir = it % 2 === 0;
      for (let q = 0; q < links.length; q++) {
        const l = links[dir ? q : links.length - 1 - q];
        const a = l.a * 3, b = l.b * 3;
        const dx = pos[b] - pos[a], dy = pos[b + 1] - pos[a + 1], dz = pos[b + 2] - pos[a + 2];
        const d = Math.hypot(dx, dy, dz) || 1e-9;
        // 靠外沿的环索收紧些，让支点之间形成清晰的拱
        // 最外一圈余量大：支点之间垂得深，翻转后就是能走进去的拱门
        const rest = l.plan * (l.edge ? 1 + (slack - 1) * 1.9 : l.ring ? 1 + (slack - 1) * 0.6 : slack);
        let diff = (d - rest) / d;
        if (diff < 0) diff *= 0.08;
        const wa = fixed[l.a] ? 0 : 1 / mass[l.a];
        const wb = fixed[l.b] ? 0 : 1 / mass[l.b];
        const w = wa + wb;
        if (w === 0) continue;
        const sa = (diff * wa) / w, sb = (diff * wb) / w;
        pos[a] += dx * sa; pos[a + 1] += dy * sa; pos[a + 2] += dz * sa;
        pos[b] -= dx * sb; pos[b + 1] -= dy * sb; pos[b + 2] -= dz * sb;
      }
    }
  }

  function settle(frames = 400) {
    for (let i = 0; i < frames; i++) step(24);
    prev.set(pos);
  }

  function energy() {
    let e = 0;
    for (let i = 0; i < n * 3; i++) e += (pos[i] - prev[i]) ** 2;
    return e;
  }

  const height = () => {
    let m = 0;
    for (let i = 0; i < n; i++) m = Math.max(m, -pos[i * 3 + 1]);
    return m;
  };

  return { n, pos, prev, mass, fixed, links, state, radius, planPos, reset, setPreset, applySupports, step, settle, energy, height };
}
