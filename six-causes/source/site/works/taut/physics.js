// 张拉整体：节点质点 + 刚性杆（强弹簧）+ 只能受拉的索（预张力）。
// 索的张力与长度直接决定它的音高：f = f0 · sqrt(T/T0) · (L0/L)。

const D2R = Math.PI / 180;

function prism(n, { radius, height, topRadius = radius, base = 0 }) {
  const twist = 90 + 180 / n;
  const nodes = [];
  for (let i = 0; i < n; i++) {
    const a = (360 / n) * i * D2R;
    nodes.push([radius * Math.cos(a), base, radius * Math.sin(a)]);
  }
  for (let i = 0; i < n; i++) {
    const a = ((360 / n) * i + twist) * D2R;
    nodes.push([topRadius * Math.cos(a), base + height, topRadius * Math.sin(a)]);
  }
  const struts = [];
  const cables = [];
  for (let i = 0; i < n; i++) {
    struts.push([i, n + i]);
    cables.push({ a: i, b: (i + 1) % n, ring: 0 });
    cables.push({ a: n + i, b: n + ((i + 1) % n), ring: 2 });
    cables.push({ a: i, b: n + ((i - 1 + n) % n), ring: 1 });
  }
  return { nodes, struts, cables };
}

// 六杆二十面体（Jessen 形态）：三对平行杆两两正交
function icosa(s = 0.34) {
  const v = [];
  const key = new Map();
  const add = (p) => {
    const k = p.join(',');
    if (!key.has(k)) {
      key.set(k, v.length);
      v.push(p);
    }
    return key.get(k);
  };
  const struts = [];
  for (const sy of [1, -1]) struts.push([add([0, sy, 2]), add([0, sy, -2])]);
  for (const sz of [1, -1]) struts.push([add([2, 0, sz]), add([-2, 0, sz])]);
  for (const sx of [1, -1]) struts.push([add([sx, 2, 0]), add([sx, -2, 0])]);
  const cables = [];
  for (let i = 0; i < v.length; i++) {
    for (let j = i + 1; j < v.length; j++) {
      const d = Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]);
      if (Math.abs(d - Math.sqrt(6)) < 1e-6) cables.push({ a: i, b: j });
    }
  }
  // 转到以一个三角面着地
  const n = [1, 1, 1].map((x) => x / Math.sqrt(3));
  const axis = [n[2], 0, -n[0]];
  const al = Math.hypot(...axis);
  const k = axis.map((x) => x / al);
  const angle = Math.acos(-n[1]);
  const rot = (p) => {
    const c = Math.cos(angle), s2 = Math.sin(angle);
    const dot = k[0] * p[0] + k[1] * p[1] + k[2] * p[2];
    const cr = [k[1] * p[2] - k[2] * p[1], k[2] * p[0] - k[0] * p[2], k[0] * p[1] - k[1] * p[0]];
    return p.map((x, i) => x * c + cr[i] * s2 + k[i] * dot * (1 - c));
  };
  let nodes = v.map((p) => rot(p).map((x) => x * s));
  const minY = Math.min(...nodes.map((p) => p[1]));
  nodes = nodes.map((p) => [p[0], p[1] - minY, p[2]]);
  return { nodes, struts, cables };
}

// 两层叠塔：上层略插入下层，鞍形索相连
function tower() {
  const H = 0.86;
  const overlap = 0.24;
  const lower = prism(3, { radius: 0.56, height: H, topRadius: 0.5 });
  const upper = prism(3, { radius: 0.48, height: H * 0.92, topRadius: 0.4, base: H - overlap });
  // 上层整体反向扭转并错开 60°
  const nodesU = upper.nodes.map(([x, y, z]) => {
    const zm = -z;
    const a = 60 * D2R;
    return [x * Math.cos(a) - zm * Math.sin(a), y, x * Math.sin(a) + zm * Math.cos(a)];
  });
  const nodes = [...lower.nodes, ...nodesU];
  const struts = [...lower.struts, ...upper.struts.map(([a, b]) => [a + 6, b + 6])];
  const cables = [
    ...lower.cables.filter((c) => c.ring !== 2),
    ...upper.cables.filter((c) => c.ring !== 0).map((c) => ({ a: c.a + 6, b: c.b + 6, ring: c.ring + 2 })),
  ];
  // 鞍形索按 120° 旋转对称生成（否则两层会歪向一侧）
  const turn = [1, 2, 0, 4, 5, 3, 8, 6, 7, 11, 9, 10];
  for (const [a0, b0, ring] of [[3, 8, 2], [3, 6, 2], [3, 10, 3], [6, 0, 1]]) {
    let a = a0, b = b0;
    for (let k = 0; k < 3; k++) {
      cables.push({ a, b, ring });
      a = turn[a];
      b = turn[b];
    }
  }
  return { nodes, struts, cables };
}

export const STRUCTURES = {
  icosa: { name: '六杆球', build: () => icosa(0.36), prestress: 0.966, scale: [50, 53, 55, 57, 60, 62, 65, 67, 69, 72, 74, 77] },
  drum: { name: '五杆鼓', build: () => prism(5, { radius: 0.72, height: 0.98, topRadius: 0.6 }), prestress: 0.965, scale: [45, 48, 52, 55, 57, 60, 64, 67, 69, 72, 76, 79, 81, 84, 88] },
  tower: { name: '叠塔', build: () => tower(), prestress: 0.962, scale: [43, 47, 50, 52, 55, 59, 62, 64, 67, 71, 74, 76, 79, 83, 86] },
};

export function createStructure(kind) {
  const spec = STRUCTURES[kind];
  const g = spec.build();
  const n = g.nodes.length;
  const pos = new Float64Array(n * 3);
  const vel = new Float64Array(n * 3);
  const force = new Float64Array(n * 3);
  g.nodes.forEach((p, i) => pos.set(p, i * 3));
  const len = (a, b) => Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]);
  const struts = g.struts.map(([a, b]) => ({ a, b, rest: len(a, b) }));
  const cables = g.cables.map((c, id) => ({ id, a: c.a, b: c.b, rest: len(c.a, c.b) * spec.prestress, cut: false, tension: 0, length: len(c.a, c.b), eqT: 1, eqL: 1, note: 60 }));
  const mass = 0.12;
  return {
    kind,
    n,
    pos,
    vel,
    force,
    struts,
    cables,
    mass,
    grab: null,        // {node, target:[x,y,z]}
    gravity: 2.6,
    repel(s, t, gap, k) {
      const a = s.a * 3, b = s.b * 3, c = t.a * 3, d = t.b * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
      const vx = pos[d] - pos[c], vy = pos[d + 1] - pos[c + 1], vz = pos[d + 2] - pos[c + 2];
      const wx = pos[a] - pos[c], wy = pos[a + 1] - pos[c + 1], wz = pos[a + 2] - pos[c + 2];
      const A = ux * ux + uy * uy + uz * uz, B = ux * vx + uy * vy + uz * vz, C = vx * vx + vy * vy + vz * vz;
      const D = ux * wx + uy * wy + uz * wz, E = vx * wx + vy * wy + vz * wz;
      const den = A * C - B * B;
      let p = den > 1e-9 ? (B * E - C * D) / den : 0;
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      let q = (B * p + E) / C;
      if (q < 0) { q = 0; p = Math.max(0, Math.min(1, -D / A)); } else if (q > 1) { q = 1; p = Math.max(0, Math.min(1, (B - D) / A)); }
      const dx = wx + ux * p - vx * q, dy = wy + uy * p - vy * q, dz = wz + uz * p - vz * q;
      const dist = Math.hypot(dx, dy, dz);
      if (dist >= gap || dist < 1e-6) return;
      const f = (k * (gap - dist)) / dist;
      const fx = dx * f, fy = dy * f, fz = dz * f;
      force[a] += fx * (1 - p); force[a + 1] += fy * (1 - p); force[a + 2] += fz * (1 - p);
      force[b] += fx * p; force[b + 1] += fy * p; force[b + 2] += fz * p;
      force[c] -= fx * (1 - q); force[c + 1] -= fy * (1 - q); force[c + 2] -= fz * (1 - q);
      force[d] -= fx * q; force[d + 1] -= fy * q; force[d + 2] -= fz * q;
    },
    // 一步半隐式欧拉
    substep(dt) {
      force.fill(0);
      for (let i = 0; i < n; i++) force[i * 3 + 1] -= this.gravity * mass;
      const spring = (a, b, rest, k, damping, tensionOnly) => {
        const dx = pos[b * 3] - pos[a * 3], dy = pos[b * 3 + 1] - pos[a * 3 + 1], dz = pos[b * 3 + 2] - pos[a * 3 + 2];
        const L = Math.hypot(dx, dy, dz) || 1e-9;
        const ux = dx / L, uy = dy / L, uz = dz / L;
        const ext = L - rest;
        if (tensionOnly && ext <= 0) return { T: 0, L };
        const rel = (vel[b * 3] - vel[a * 3]) * ux + (vel[b * 3 + 1] - vel[a * 3 + 1]) * uy + (vel[b * 3 + 2] - vel[a * 3 + 2]) * uz;
        let f = k * ext + damping * rel;
        if (tensionOnly && f < 0) f = 0;
        force[a * 3] += f * ux; force[a * 3 + 1] += f * uy; force[a * 3 + 2] += f * uz;
        force[b * 3] -= f * ux; force[b * 3 + 1] -= f * uy; force[b * 3 + 2] -= f * uz;
        return { T: f, L };
      };
      for (const s of struts) spring(s.a, s.b, s.rest, 2600, 7, false);
      // 木杆彼此不能穿过
      for (let i = 0; i < struts.length; i++) {
        for (let j = i + 1; j < struts.length; j++) this.repel(struts[i], struts[j], 0.085, 420);
      }
      for (const c of cables) {
        if (c.cut) { c.tension = 0; c.length = len(c.a, c.b); continue; }
        const r = spring(c.a, c.b, c.rest, 120, 0.9, true);
        c.tension = r.T;
        c.length = r.L;
      }
      if (this.grab) {
        const i = this.grab.node;
        for (let k = 0; k < 3; k++) force[i * 3 + k] += (this.grab.target[k] - pos[i * 3 + k]) * 260 - vel[i * 3 + k] * 9;
      }
      const drag = Math.exp(-1.6 * dt);
      for (let i = 0; i < n; i++) {
        for (let k = 0; k < 3; k++) {
          vel[i * 3 + k] = (vel[i * 3 + k] + (force[i * 3 + k] / mass) * dt) * drag;
          pos[i * 3 + k] += vel[i * 3 + k] * dt;
        }
        // 石台台面与地面（只有从上方落下的节点才算落在台面上）
        const r = Math.hypot(pos[i * 3], pos[i * 3 + 2]);
        const floor = r < 1.13 && pos[i * 3 + 1] > -0.08 ? 0.035 : -0.585;
        if (pos[i * 3 + 1] < floor) {
          pos[i * 3 + 1] = floor;
          if (vel[i * 3 + 1] < 0) {
            this.impact = Math.max(this.impact || 0, -vel[i * 3 + 1]);
            vel[i * 3 + 1] = 0;
          }
          vel[i * 3] *= 0.972;
          vel[i * 3 + 2] *= 0.972;
        }
      }
    },
    step(dt, substeps = 24) {
      const h = dt / substeps;
      for (let s = 0; s < substeps; s++) this.substep(h);
      if (!this.grab) this.recentre(dt);
    },
    // 整体缓慢回到台座中央：刚体平移，不改变任何长度与张力
    recentre(dt) {
      let x = 0, z = 0;
      for (let i = 0; i < n; i++) { x += pos[i * 3]; z += pos[i * 3 + 2]; }
      const k = 1 - Math.exp(-dt * 0.9);
      x = (x / n) * k;
      z = (z / n) * k;
      for (let i = 0; i < n; i++) { pos[i * 3] -= x; pos[i * 3 + 2] -= z; }
    },
    // 落稳后记录平衡张力与长度，并按高低分配音高
    settle(seconds = 3.5) {
      for (let t = 0; t < seconds; t += 1 / 60) this.step(1 / 60, 24);
      vel.fill(0);
      const height = (c) => pos[c.a * 3 + 1] + pos[c.b * 3 + 1];
      const order = [...cables].sort((p, q) => height(p) - height(q) || Math.atan2(pos[p.a * 3 + 2], pos[p.a * 3]) - Math.atan2(pos[q.a * 3 + 2], pos[q.a * 3]));
      order.forEach((c, i) => {
        c.note = spec.scale[Math.floor((i / order.length) * spec.scale.length)];
        c.eqT = Math.max(c.tension, 0.25);
        c.eqL = c.length;
      });
    },
    frequency(c) {
      if (c.cut || c.tension <= 0.01) return 0;
      const f0 = 440 * 2 ** ((c.note - 69) / 12);
      return f0 * Math.sqrt(c.tension / c.eqT) * (c.eqL / c.length);
    },
    energy() {
      let e = 0;
      for (let i = 0; i < n * 3; i++) e += vel[i] * vel[i];
      return e * mass * 0.5;
    },
  };
}
