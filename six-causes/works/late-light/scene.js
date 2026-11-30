// 厅堂的 JS 版距离场：与着色器同构，用于指针拾取与"读光龄"。
export const ROOM = { x: 7, yTop: 7.5, zBack: -23, zFront: 8 };
export const COLUMN_Z = [-2.5, -6, -9.5, -13, -16.5, -20];
export const COLUMN_X = 3.4;

const hypot = Math.hypot;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

function box(px, py, pz, bx, by, bz) {
  const qx = Math.abs(px) - bx, qy = Math.abs(py) - by, qz = Math.abs(pz) - bz;
  return hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0);
}

export function sceneSDF(x, y, z) {
  let d = Math.min(y, ROOM.yTop - y, ROOM.x - Math.abs(x), z - ROOM.zBack, ROOM.zFront - z);
  // 后墙圆龛（与着色器一致：向墙内凿 0.9 米）
  const niche = Math.max(hypot(x, y - 3.2) - 2.7, Math.abs(z - ROOM.zBack) - 0.9);
  d = Math.max(d, -niche);
  // 柱列
  const ax = Math.abs(x) - COLUMN_X;
  for (const cz of COLUMN_Z) {
    const dz = z - cz;
    if (Math.abs(dz) > 1.2) continue;
    const r = hypot(ax, dz);
    let col = Math.max(r - 0.36, Math.abs(y - 3.0) - 2.75);
    col = Math.min(col, box(ax, y - 5.88, dz, 0.55, 0.13, 0.55));
    col = Math.min(col, box(ax, y - 0.14, dz, 0.52, 0.14, 0.52));
    d = Math.min(d, col);
  }
  // 柱上楣梁与天花横梁
  d = Math.min(d, box(ax, y - 6.27, z + 11.25, 0.3, 0.27, 9.4));
  const bz = ((((z + 4.25) % 3.5) + 3.5) % 3.5) - 1.75;
  d = Math.min(d, box(x, y - 7.36, bz, ROOM.x, 0.16, 0.2));
  // 球与座
  d = Math.min(d, hypot(x + 1.45, y - 1.43, z + 7) - 0.78);
  d = Math.min(d, box(x + 1.45, y - 0.32, z + 7, 0.55, 0.33, 0.55));
  // 悬环
  {
    const c = Math.cos(0.42), s = Math.sin(0.42);
    const qx = x, qy0 = y - 3.55, qz0 = z + 10.2;
    const qy = qy0 * c - qz0 * s, qz = qy0 * s + qz0 * c;
    d = Math.min(d, hypot(hypot(qx, qy) - 1.55, qz) - 0.11);
  }
  // 方尖碑
  {
    const qy = y - 1.65;
    const taper = 1 - 0.28 * clamp(qy / 1.65, -1, 1);
    d = Math.min(d, box((x - 1.75) / taper, qy, (z + 12.6) / taper, 0.34, 1.65, 0.34) * 0.75);
  }
  // 台阶
  d = Math.min(d, box(x, y - 0.13, z + 19.0, 2.9, 0.13, 1.5));
  d = Math.min(d, box(x, y - 0.39, z + 19.5, 2.45, 0.13, 1.0));
  d = Math.min(d, box(x, y - 0.65, z + 20.0, 2.0, 0.13, 0.55));
  // 小黑球
  d = Math.min(d, hypot(x - 1.3, y - 0.36, z + 4.4) - 0.36);
  return d;
}

export function raycast(o, dir, maxT = 45) {
  let t = 0;
  for (let i = 0; i < 160 && t < maxT; i++) {
    const h = sceneSDF(o[0] + dir[0] * t, o[1] + dir[1] * t, o[2] + dir[2] * t);
    if (h < 0.002 * Math.max(1, t)) return { t, p: [o[0] + dir[0] * t, o[1] + dir[1] * t, o[2] + dir[2] * t] };
    t += h;
  }
  return null;
}

export function normalAt(p) {
  const e = 0.002;
  const n = [
    sceneSDF(p[0] + e, p[1], p[2]) - sceneSDF(p[0] - e, p[1], p[2]),
    sceneSDF(p[0], p[1] + e, p[2]) - sceneSDF(p[0], p[1] - e, p[2]),
    sceneSDF(p[0], p[1], p[2] + e) - sceneSDF(p[0], p[1], p[2] - e),
  ];
  const l = hypot(...n) || 1;
  return n.map((v) => v / l);
}

// 光前沿抵达时会发声的物体（五声音阶，按深度由低到高错落）
export const RESONATORS = [
  ...COLUMN_Z.flatMap((z, i) => [
    { pos: [-COLUMN_X, 3.0, z], note: [57, 62, 64, 69, 74, 76][i] },
    { pos: [COLUMN_X, 3.0, z], note: [60, 64, 67, 72, 76, 79][i] },
  ]),
  { pos: [-1.45, 1.43, -7], note: 45 },
  { pos: [0, 3.55, -10.2], note: 81 },
  { pos: [1.75, 2.4, -12.6], note: 52 },
  { pos: [1.3, 0.36, -4.4], note: 86 },
  { pos: [0, 3.2, -23.5], note: 33 },
];
