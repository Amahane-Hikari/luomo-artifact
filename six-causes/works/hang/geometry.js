// 由找形后的网生成石拱：每个网格单元是一块楔石（内外两面 + 四侧面），底厚顶薄，石缝与倒角。
// 顶点：位置3 面法线3 角法线3 面内坐标2 面尺寸2 块中心3 种子1 环序1 面类型1 = 19 floats
import { RINGS, SPOKES, nodeId, cellId } from './net.js';
import { v3 } from '../../shared/math.js';
import { rng } from '../../shared/math.js';

export const STRIDE = 19;

// 悬挂坐标翻转为站立坐标（绕框架平面上的 x 轴转 180°）
export const flip = (p) => [p[0], -p[1], -p[2]];

export function standingPoints(net) {
  return Array.from({ length: RINGS * SPOKES }, (_, id) => flip([net.pos[id * 3], net.pos[id * 3 + 1], net.pos[id * 3 + 2]]));
}

function pushHex(out, outer, inner, seed, order, kind = null) {
  // outer/inner: 各 4 角（从外看逆时针）
  const all = [...outer, ...inner];
  const center = all.reduce((s, p) => v3.add(s, p), [0, 0, 0]).map((x) => x / 8);
  const faces = [
    { idx: [0, 1, 2, 3], type: 0 },
    { idx: [7, 6, 5, 4], type: 1 },
    { idx: [1, 0, 4, 5], type: 2 },
    { idx: [2, 1, 5, 6], type: 2 },
    { idx: [3, 2, 6, 7], type: 2 },
    { idx: [0, 3, 7, 4], type: 2 },
  ];
  const normals = faces.map((f) => {
    const [a, b, c, d] = f.idx.map((i) => all[i]);
    let n = v3.norm(v3.cross(v3.sub(c, a), v3.sub(d, b)));
    const fc = [a, b, c, d].reduce((s, p) => v3.add(s, p), [0, 0, 0]).map((x) => x / 4);
    if (v3.dot(n, v3.sub(fc, center)) < 0) n = v3.scale(n, -1);
    return n;
  });
  const corner = all.map(() => [0, 0, 0]);
  faces.forEach((f, k) => f.idx.forEach((i) => { corner[i] = v3.add(corner[i], normals[k]); }));
  const cn = corner.map(v3.norm);
  faces.forEach((f, k) => {
    const p = f.idx.map((i) => all[i]);
    const w = (v3.dist(p[0], p[1]) + v3.dist(p[3], p[2])) / 2;
    const h = (v3.dist(p[0], p[3]) + v3.dist(p[1], p[2])) / 2;
    const uv = [[0, 0], [w, 0], [w, h], [0, h]];
    // 保证绕向朝外
    const n = normals[k];
    const tri = v3.dot(v3.cross(v3.sub(p[1], p[0]), v3.sub(p[2], p[0])), n) >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    for (const t of tri) {
      out.push(...p[t], ...n, ...cn[f.idx[t]], ...uv[t], w, h, ...center, seed, order, kind ?? f.type);
    }
  });
}

export function buildStone(net) {
  const P = standingPoints(net);
  const rand = rng(91);
  // 节点外法线
  const normals = P.map(() => [0, 0, 0]);
  const quadNormal = (i, j) => {
    const a = P[nodeId(i, j)], b = P[nodeId(i + 1, j)], c = P[nodeId(i + 1, j + 1)], d = P[nodeId(i, j + 1)];
    let n = v3.cross(v3.sub(c, a), v3.sub(d, b));
    const m = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4, (a[2] + b[2] + c[2] + d[2]) / 4];
    if (v3.dot(n, v3.sub(m, [0, -3, 0])) < 0) n = v3.scale(n, -1);
    return v3.norm(n);
  };
  for (let i = 0; i < RINGS - 1; i++) {
    for (let j = 0; j < SPOKES; j++) {
      const n = quadNormal(i, j);
      for (const [a, b] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]) {
        const id = nodeId(a, b);
        normals[id] = v3.add(normals[id], n);
      }
    }
  }
  const N = normals.map(v3.norm);
  const thick = (i) => 0.15 + 0.13 * Math.pow(i / (RINGS - 1), 2);
  const out = [];
  for (let i = 0; i < RINGS - 1; i++) {
    for (let j = 0; j < SPOKES; j++) {
      if (net.state.windows.has(cellId(i, j))) continue;
      const ids = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].map(([a, b]) => [nodeId(a, b), a]);
      const mid = ids.reduce((s, [id]) => v3.add(s, P[id]), [0, 0, 0]).map((x) => x / 4);
      const shrink = (p) => {
        const d = v3.sub(mid, p);
        const l = v3.len(d) || 1;
        return v3.madd(p, d, Math.min(0.25, 0.017 / l));
      };
      const jitter = (rand() - 0.5) * 0.022;
      const outer = ids.map(([id, a]) => shrink(v3.madd(P[id], N[id], thick(a) / 2 + jitter)));
      const inner = ids.map(([id, a]) => shrink(v3.madd(P[id], N[id], -thick(a) / 2 + jitter)));
      // 从外看逆时针
      const nf = v3.cross(v3.sub(outer[2], outer[0]), v3.sub(outer[3], outer[1]));
      if (v3.dot(nf, N[ids[0][0]]) < 0) { outer.reverse(); inner.reverse(); }
      pushHex(out, outer, inner, rand(), 1 - (i + 0.5) / (RINGS - 1));
      // 灰浆层：略缩进于内外表面之间，填住石缝
      const mo = ids.map(([id, a]) => v3.madd(P[id], N[id], thick(a) * 0.22));
      const mi = ids.map(([id, a]) => v3.madd(P[id], N[id], -thick(a) * 0.22));
      const mf = v3.cross(v3.sub(mo[2], mo[0]), v3.sub(mo[3], mo[1]));
      if (v3.dot(mf, N[ids[0][0]]) < 0) { mo.reverse(); mi.reverse(); }
      pushHex(out, mo, mi, rand(), 1 - (i + 0.5) / (RINGS - 1), 3);
    }
  }
  // 天窗压环
  for (let j = 0; j < SPOKES; j++) {
    const a = nodeId(0, j), b = nodeId(0, j + 1);
    const pa = P[a], pb = P[b];
    const up = [0, 1, 0];
    const ring = (p, n, r0, r1) => {
      const radial = v3.norm([p[0], 0, p[2]]);
      return [
        v3.add(v3.madd(p, radial, r0), [0, r1, 0]),
      ][0];
    };
    const o = [ring(pa, N[a], -0.06, 0.16), ring(pb, N[b], -0.06, 0.16), ring(pb, N[b], 0.12, 0.13), ring(pa, N[a], 0.12, 0.13)];
    const inn = o.map((p) => v3.sub(p, [0, 0.2, 0]));
    const nf = v3.cross(v3.sub(o[2], o[0]), v3.sub(o[3], o[1]));
    if (v3.dot(nf, up) < 0) { o.reverse(); inn.reverse(); }
    pushHex(out, o, inn, rand(), 0.02);
  }
  // 支点石墩
  const supports = [...net.state.supports];
  for (const s of supports) {
    const p = P[nodeId(RINGS - 1, s)];
    const a = Math.atan2(p[2], p[0]);
    const radial = [Math.cos(a), 0, Math.sin(a)], tangent = [-Math.sin(a), 0, Math.cos(a)];
    const half = 0.4, depth = 0.34, hgt = 0.3;
    const at = (r, t, y) => [p[0] + radial[0] * r + tangent[0] * t, y, p[2] + radial[2] * r + tangent[2] * t];
    const top = [at(-depth * 0.8, -half * 0.8, hgt), at(depth * 0.9, -half * 0.8, hgt), at(depth * 0.9, half * 0.8, hgt), at(-depth * 0.8, half * 0.8, hgt)];
    const bot = [at(-depth, -half, 0), at(depth * 1.15, -half, 0), at(depth * 1.15, half, 0), at(-depth, half, 0)];
    const nf = v3.cross(v3.sub(top[2], top[0]), v3.sub(top[3], top[1]));
    if (nf[1] < 0) { top.reverse(); bot.reverse(); }
    pushHex(out, top, bot, rand(), 1.0);
  }
  return new Float32Array(out);
}

// 碰撞用：支点与拱脚（靠近地面的节点）
export function obstacles(net) {
  const P = standingPoints(net);
  const list = [];
  for (let i = 0; i < RINGS; i++) {
    for (let j = 0; j < SPOKES; j++) {
      const p = P[nodeId(i, j)];
      if (p[1] < 1.75) list.push({ x: p[0], z: p[2], r: p[1] < 0.6 ? 0.45 : 0.2 });
    }
  }
  return list;
}
