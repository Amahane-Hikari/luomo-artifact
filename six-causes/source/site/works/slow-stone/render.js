// 屏幕空间表面重建：球面深度 → 双边平滑 → 法线；厚度与凝实度累加；合成液态釉与哑石两种材质。
import { GRID, MAX_BALLS } from './mpm.js';

// 网格坐标 → 世界坐标
export const SCALE = 1 / 21;
export const toWorld = (g) => [(g[0] - (GRID[0] - 1) / 2) * SCALE, (g[1] - 3) * SCALE, (g[2] - (GRID[2] - 1) / 2) * SCALE];
export const toGrid = (w) => [w[0] / SCALE + (GRID[0] - 1) / 2, w[1] / SCALE + 3, w[2] / SCALE + (GRID[2] - 1) / 2];

const CAM = /* wgsl */ `
struct Cam {
  viewProj: mat4x4f,
  view: mat4x4f,
  invView: mat4x4f,
  eye: vec3f, radius: f32,
  screen: vec2f, tanHalf: f32, aspect: f32,
  time: f32, lift: f32, pad0: f32, pad1: f32,
};
const SCALE: f32 = ${SCALE};
const CENTER: vec3f = vec3f(${(GRID[0] - 1) / 2}, 3.0, ${(GRID[2] - 1) / 2});
const KEY: vec3f = vec3f(-0.4264, 0.8528, 0.3015);
fn toWorld(g: vec3f) -> vec3f { return (g - CENTER) * SCALE; }
fn hash(p: vec3f) -> f32 { var q = fract(p * 0.3183099 + 0.1); q *= 17.0; return fract(q.x * q.y * q.z * (q.x + q.y + q.z)); }
fn noise(x: vec3f) -> f32 {
  let i = floor(x); var f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3f(1,0,0)), f.x), mix(hash(i + vec3f(0,1,0)), hash(i + vec3f(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3f(0,0,1)), hash(i + vec3f(1,0,1)), f.x), mix(hash(i + vec3f(0,1,1)), hash(i + vec3f(1,1,1)), f.x), f.y), f.z);
}
fn studio(d: vec3f) -> vec3f {
  let up = d.y * 0.5 + 0.5;
  var c = mix(vec3f(0.42, 0.37, 0.31), vec3f(0.85, 0.86, 0.9), smoothstep(0.2, 0.8, up));
  c *= 0.5 + 0.5 * smoothstep(0.9, 0.35, abs(d.y - 0.15));
  c += vec3f(5.0, 4.5, 3.9) * smoothstep(0.86, 0.95, dot(d, KEY));
  c += vec3f(1.6, 1.8, 2.2) * smoothstep(0.88, 0.93, d.x) * smoothstep(0.5, 0.3, abs(d.y - 0.25));
  c += vec3f(1.2) * smoothstep(0.9, 0.97, d.y);
  // 观者对面的长条柔光板：让平静液面出现一道高光
  let b = vec2f(d.x, d.y - 0.72 + d.z * 0.12);
  c += vec3f(2.4, 2.35, 2.25) * smoothstep(0.62, 0.42, abs(b.x)) * smoothstep(0.1, 0.03, abs(b.y)) * step(d.z, -0.2);
  return c;
}
fn tone(c: vec3f) -> vec3f {
  let x = c * (1.0 + c * 0.05) / (1.0 + c * 0.4);
  return pow(clamp(x, vec3f(0.0), vec3f(1.0)), vec3f(0.4545));
}
`;

const PARTICLE = /* wgsl */ `
struct Particle { pos: vec3f, jam: f32, vel: vec3f, damage: f32, C: mat3x3f, F: mat3x3f };
`;

// ── 盆与台面 ─────────────────────────────────────────
const SOLID = /* wgsl */ `
${CAM}
@group(0) @binding(0) var<uniform> cam: Cam;
@group(0) @binding(1) var density: texture_2d<f32>;
@group(0) @binding(2) var samp: sampler;
struct V { @builtin(position) pos: vec4f, @location(0) w: vec3f, @location(1) n: vec3f, @location(2) kind: f32 };
@vertex fn vs(@location(0) p: vec3f, @location(1) n: vec3f, @location(2) kind: f32) -> V {
  var o: V;
  o.pos = cam.viewProj * vec4f(p, 1.0);
  o.w = p; o.n = n; o.kind = kind;
  return o;
}
struct Out { @location(0) color: vec4f, @location(1) depth: f32 };
fn cover(p: vec2f) -> f32 {
  let half = vec2f(${((GRID[0] - 1) / 2) * SCALE}, ${((GRID[2] - 1) / 2) * SCALE});
  let uv = (p + half) / (2.0 * half);
  return textureSampleLevel(density, samp, uv, 0.0).r;
}
@fragment fn fs(i: V) -> Out {
  let n = normalize(i.n);
  let V_ = normalize(cam.eye - i.w);
  var albedo: vec3f;
  var gloss = 0.0;
  var ao = 1.0;
  var shadow = 1.0;
  if (i.kind < 0.5) {         // 盆底（白釉）
    albedo = vec3f(0.8, 0.78, 0.74) * (0.97 + 0.06 * noise(i.w * 14.0));
    gloss = 0.6;
    let off = -KEY.xz / KEY.y * 0.18;
    let d = cover(i.w.xz) * 0.6 + cover(i.w.xz - off) * 0.4;
    shadow = 1.0 / (1.0 + d * 0.22);
    let e = min(${((GRID[0] - 1) / 2) * SCALE - 0.13} - abs(i.w.x), ${((GRID[2] - 1) / 2) * SCALE - 0.13} - abs(i.w.z));
    ao = mix(0.6, 1.0, smoothstep(0.0, 0.22, e));
  } else if (i.kind < 1.5) {  // 盆内壁
    albedo = vec3f(0.78, 0.76, 0.72);
    gloss = 0.6;
    ao = mix(0.55, 1.0, smoothstep(0.0, 0.45, i.w.y));
  } else if (i.kind < 2.5) {  // 盆沿与外壁（墨釉）
    albedo = vec3f(0.018, 0.017, 0.02);
    gloss = 1.0;
  } else {                    // 台面（细水泥）
    let s = noise(i.w * 26.0) * 0.5 + noise(i.w * 5.0) * 0.5;
    albedo = vec3f(0.55, 0.52, 0.47) * (0.88 + 0.24 * s) - step(0.86, noise(i.w * 90.0)) * 0.05;
    let q = abs(i.w.xz) - vec2f(${((GRID[0] - 1) / 2) * SCALE + 0.02}, ${((GRID[2] - 1) / 2) * SCALE + 0.02});
    let d = length(max(q + vec2f(0.0, 0.0), vec2f(0.0)));
    ao = mix(0.42, 1.0, smoothstep(0.0, 0.55, d));
    let sd = length(max(abs(i.w.xz + KEY.xz / KEY.y * 0.32) - vec2f(1.14), vec2f(0.0)));
    shadow = mix(0.55, 1.0, smoothstep(0.0, 0.18, sd));
  }
  let ndl = max(dot(n, KEY), 0.0);
  var col = albedo * (vec3f(1.06, 0.98, 0.86) * ndl * 0.95 * shadow + vec3f(0.52, 0.54, 0.6) * (0.6 + 0.4 * n.y) * ao * (0.7 + 0.3 * shadow));
  let F = 0.04 + 0.96 * pow(1.0 - max(dot(n, V_), 0.0), 5.0);
  col += studio(reflect(-V_, n)) * F * gloss * 0.55 * ao;
  if (i.kind > 2.5) {
    let far = smoothstep(2.4, 5.0, length(i.w.xz));
    col = mix(col, vec3f(0.93, 0.9, 0.85), far);
  }
  var o: Out;
  o.color = vec4f(col, 1.0);
  o.depth = -(cam.view * vec4f(i.w, 1.0)).z;
  return o;
}`;

// ── 球与指（解析球） ─────────────────────────────────
const SPHERE = /* wgsl */ `
${CAM}
struct Sphere { pos: vec3f, r: f32, color: vec3f, kind: f32 };
struct Ball { pos: vec3f, r: f32, vel: vec3f, mass: f32, shell: f32, struck: f32, pad0: f32, pad1: f32 };
@group(0) @binding(0) var<uniform> cam: Cam;
@group(0) @binding(1) var<storage, read> balls: array<Ball>;
@group(0) @binding(2) var<storage, read> extra: array<Sphere>;
struct V { @builtin(position) pos: vec4f, @location(0) uv: vec2f, @location(1) c: vec3f, @location(2) r: f32, @location(3) color: vec3f, @location(4) kind: f32, @location(5) wc: vec3f };
@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> V {
  let corners = array<vec2f, 6>(vec2f(-1,-1), vec2f(1,-1), vec2f(1,1), vec2f(-1,-1), vec2f(1,1), vec2f(-1,1));
  var center: vec3f; var r: f32; var color: vec3f; var kind: f32;
  if (ii < ${MAX_BALLS}u) {
    let b = balls[ii];
    center = toWorld(b.pos);
    r = select(0.0, b.r * SCALE - 0.012, b.r > 0.0);
    color = vec3f(0.62, 0.055, 0.018);
    kind = 0.0;
  } else {
    let e = extra[ii - ${MAX_BALLS}u];
    center = e.pos; r = e.r; color = e.color; kind = e.kind;
  }
  let vc = (cam.view * vec4f(center, 1.0)).xyz;
  let corner = corners[vi] * r * 1.15;
  let p = vc + vec3f(corner, r);
  var o: V;
  let proj = cam.viewProj * cam.invView * vec4f(p, 1.0);
  o.pos = proj;
  o.uv = corner;
  o.c = vc;
  o.r = r;
  o.color = color;
  o.kind = kind;
  o.wc = center;
  return o;
}
struct Out { @location(0) color: vec4f, @location(1) depth: f32, @builtin(frag_depth) z: f32 };
@fragment fn fs(i: V) -> Out {
  // 视线与球求交（视图空间，视线过片元的近似位置）
  let frag = vec3f(i.c.xy + i.uv, i.c.z + i.r);
  let dir = normalize(frag);
  let b = dot(dir, -i.c);
  let c = dot(i.c, i.c) - i.r * i.r;
  let h = b * b - c;
  if (h < 0.0 || i.r <= 0.0) { discard; }
  let t = -b - sqrt(h);
  let hit = dir * t;
  let nv = (hit - i.c) / i.r;
  let n = normalize((cam.invView * vec4f(nv, 0.0)).xyz);
  let wp = (cam.invView * vec4f(hit, 1.0)).xyz;
  let V_ = normalize(cam.eye - wp);
  let ndl = max(dot(n, KEY), 0.0);
  let F = 0.04 + 0.96 * pow(1.0 - max(dot(n, V_), 0.0), 5.0);
  var col = i.color * (vec3f(1.1, 1.0, 0.88) * ndl + vec3f(0.45, 0.47, 0.52) * (0.6 + 0.4 * n.y));
  if (i.kind > 0.5) { col = i.color * (ndl * 0.8 + 0.35); }
  col += studio(reflect(-V_, n)) * F * 0.7;
  col += vec3f(1.0, 0.95, 0.85) * pow(max(dot(n, normalize(V_ + KEY)), 0.0), 120.0) * 1.4;
  var o: Out;
  o.color = vec4f(col, 1.0);
  o.depth = -hit.z;
  let clip = cam.viewProj * vec4f(wp, 1.0);
  o.z = clip.z / clip.w;
  return o;
}`;

// ── 粒子：深度 ───────────────────────────────────────
const DEPTH = /* wgsl */ `
${CAM}
${PARTICLE}
@group(0) @binding(0) var<uniform> cam: Cam;
@group(0) @binding(1) var<storage, read> particles: array<Particle>;
struct V { @builtin(position) pos: vec4f, @location(0) uv: vec2f, @location(1) c: vec3f };
@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> V {
  let corners = array<vec2f, 6>(vec2f(-1,-1), vec2f(1,-1), vec2f(1,1), vec2f(-1,-1), vec2f(1,1), vec2f(-1,1));
  let p = particles[ii];
  let vc = (cam.view * vec4f(toWorld(p.pos), 1.0)).xyz;
  let corner = corners[vi];
  let q = vc + vec3f(corner * cam.radius, 0.0);
  var o: V;
  o.pos = cam.viewProj * cam.invView * vec4f(q, 1.0);
  o.uv = corner;
  o.c = vc;
  return o;
}
struct Out { @location(0) depth: f32, @builtin(frag_depth) z: f32 };
@fragment fn fs(i: V) -> Out {
  let r2 = dot(i.uv, i.uv);
  if (r2 > 1.0) { discard; }
  let hit = i.c + vec3f(i.uv, sqrt(1.0 - r2)) * cam.radius;
  var o: Out;
  o.depth = -hit.z;
  let clip = cam.viewProj * cam.invView * vec4f(hit, 1.0);
  o.z = clip.z / clip.w;
  return o;
}`;

// ── 粒子：厚度与状态 ─────────────────────────────────
const THICK = /* wgsl */ `
${CAM}
${PARTICLE}
@group(0) @binding(0) var<uniform> cam: Cam;
@group(0) @binding(1) var<storage, read> particles: array<Particle>;
struct V { @builtin(position) pos: vec4f, @location(0) uv: vec2f, @location(1) state: vec2f };
@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> V {
  let corners = array<vec2f, 6>(vec2f(-1,-1), vec2f(1,-1), vec2f(1,1), vec2f(-1,-1), vec2f(1,1), vec2f(-1,1));
  let p = particles[ii];
  let vc = (cam.view * vec4f(toWorld(p.pos), 1.0)).xyz;
  let corner = corners[vi];
  let q = vc + vec3f(corner * cam.radius * 1.5, 0.0);
  var o: V;
  o.pos = cam.viewProj * cam.invView * vec4f(q, 1.0);
  o.uv = corner;
  o.state = vec2f(p.jam, p.damage);
  return o;
}
@fragment fn fs(i: V) -> @location(0) vec4f {
  let r2 = dot(i.uv, i.uv);
  if (r2 > 1.0) { discard; }
  let w = (1.0 - r2) * 0.12;
  return vec4f(w, w * i.state.x, w * i.state.y, 0.0);
}`;

// 俯视密度：盆底受光遮挡
const DENSITY = /* wgsl */ `
${CAM}
${PARTICLE}
@group(0) @binding(0) var<storage, read> particles: array<Particle>;
struct V { @builtin(position) pos: vec4f, @location(0) uv: vec2f };
@vertex fn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> V {
  let corners = array<vec2f, 6>(vec2f(-1,-1), vec2f(1,-1), vec2f(1,1), vec2f(-1,-1), vec2f(1,1), vec2f(-1,1));
  let p = particles[ii];
  let half = vec2f(${(GRID[0] - 1) / 2}, ${(GRID[2] - 1) / 2});
  let c = (p.pos.xz - half) / half;
  var o: V;
  o.pos = vec4f(c.x + corners[vi].x * 0.05, -(c.y + corners[vi].y * 0.05), 0.5, 1.0);
  o.uv = corners[vi];
  return o;
}
@fragment fn fs(i: V) -> @location(0) vec4f {
  let r2 = dot(i.uv, i.uv);
  if (r2 > 1.0) { discard; }
  return vec4f((1.0 - r2) * 0.09, 0.0, 0.0, 0.0);
}`;

const FULL = /* wgsl */ `
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return vec4f(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const SMOOTH = /* wgsl */ `
${CAM}
${FULL}
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var<uniform> cam: Cam;
override dx: i32 = 1;
override dy: i32 = 0;
@fragment fn fs(@builtin(position) pos: vec4f) -> @location(0) f32 {
  let p = vec2i(pos.xy);
  let d = textureLoad(src, p, 0).r;
  if (d > 99.0) { return d; }
  // 滤波半径随投影大小变化
  let px = cam.radius * cam.screen.y / (2.0 * cam.tanHalf * d);
  let radius = clamp(i32(px * 1.9), 1, 16);
  let sigma = f32(radius) * 0.5;
  let range = cam.radius * 2.2;
  var sum = 0.0;
  var wsum = 0.0;
  for (var k = -radius; k <= radius; k++) {
    var s = textureLoad(src, p + vec2i(dx, dy) * k, 0).r;
    var w = exp(-f32(k * k) / (2.0 * sigma * sigma));
    // 窄范围滤波：后面的样本截断，前面差太远的忽略
    if (s < d - range) { w = 0.0; }
    s = min(s, d + range * 0.5);
    sum += s * w;
    wsum += w;
  }
  return sum / max(wsum, 1e-5);
}`;

const COMPOSITE = /* wgsl */ `
${CAM}
${FULL}
@group(0) @binding(0) var<uniform> cam: Cam;
@group(0) @binding(1) var scene: texture_2d<f32>;
@group(0) @binding(2) var sceneDepth: texture_2d<f32>;
@group(0) @binding(3) var fluidDepth: texture_2d<f32>;
@group(0) @binding(4) var thick: texture_2d<f32>;
@group(0) @binding(5) var samp: sampler;

fn hash3(p: vec3f) -> vec3f {
  let q = vec3f(dot(p, vec3f(127.1, 311.7, 74.7)), dot(p, vec3f(269.5, 183.3, 246.1)), dot(p, vec3f(113.5, 271.9, 124.6)));
  return fract(sin(q) * 43758.5453);
}
// 胞状碎面：返回最近胞的随机值（xyz）与到胞界的距离（w）
fn facets(p: vec3f) -> vec4f {
  let i = floor(p);
  let f = p - i;
  var d1 = 8.0;
  var d2 = 8.0;
  var id = vec3f(0.5);
  for (var x = -1; x <= 1; x++) {
    for (var y = -1; y <= 1; y++) {
      for (var z = -1; z <= 1; z++) {
        let g = vec3f(f32(x), f32(y), f32(z));
        let o = hash3(i + g);
        let r = g + o - f;
        let d = dot(r, r);
        if (d < d1) { d2 = d1; d1 = d; id = hash3(i + g + 17.0); } else if (d < d2) { d2 = d; }
      }
    }
  }
  return vec4f(id, sqrt(d2) - sqrt(d1));
}

fn viewPos(p: vec2i, d: f32) -> vec3f {
  let uv = (vec2f(p) + 0.5) / cam.screen;
  let ndc = vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
  return vec3f((ndc.x - 0.0) * cam.aspect * cam.tanHalf, (ndc.y - cam.lift) * cam.tanHalf, -1.0) * d;
}
fn depthAt(p: vec2i) -> f32 { return textureLoad(fluidDepth, clamp(p, vec2i(0), vec2i(cam.screen) - 1), 0).r; }

@fragment fn fs(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let p = vec2i(pos.xy);
  let uv = pos.xy / cam.screen;
  let bg = textureLoad(scene, p, 0).rgb;
  let sd = textureLoad(sceneDepth, p, 0).r;
  let d = depthAt(p);
  let q = uv - 0.5;
  let vig = 1.0 - dot(q, q) * 0.28;
  if (d > 99.0 || d > sd + 0.004) { return vec4f(tone(bg) * vig, 1.0); }
  let c = viewPos(p, d);
  var dx = viewPos(p + vec2i(2, 0), depthAt(p + vec2i(2, 0))) - c;
  let dx2 = c - viewPos(p - vec2i(2, 0), depthAt(p - vec2i(2, 0)));
  if (abs(dx2.z) < abs(dx.z)) { dx = dx2; }
  var dy = viewPos(p + vec2i(0, 2), depthAt(p + vec2i(0, 2))) - c;
  let dy2 = c - viewPos(p - vec2i(0, 2), depthAt(p - vec2i(0, 2)));
  if (abs(dy2.z) < abs(dy.z)) { dy = dy2; }
  var nv = normalize(cross(dy, dx));
  if (nv.z < 0.0) { nv = -nv; }
  let wp = (cam.invView * vec4f(c, 1.0)).xyz;
  var n = normalize((cam.invView * vec4f(nv, 0.0)).xyz);
  let t = textureSampleLevel(thick, samp, uv, 0.0);
  let th = max(t.r, 0.02);
  let jam = clamp(t.g / max(t.r, 1e-4), 0.0, 1.0);
  let damage = clamp(t.b / max(t.r, 1e-4), 0.0, 1.0);
  let solid = smoothstep(0.3, 0.62, jam);
  let V_ = normalize(cam.eye - wp);

  // 液态：深群青釉
  let off = nv.xy * vec2f(1.0, -1.0) * min(th, 1.5) * 0.035;
  let behind = textureSampleLevel(scene, samp, uv + off, 0.0).rgb;
  let absorb = exp(-th * vec3f(5.2, 3.6, 0.9) * 1.6);
  let body = vec3f(0.006, 0.026, 0.22) * (0.55 + 0.75 * max(dot(n, KEY), 0.0));
  var liquid = behind * absorb + body * (1.0 - absorb.b * 0.6);
  let F = 0.025 + 0.975 * pow(1.0 - max(dot(n, V_), 0.0), 5.0);
  liquid += studio(reflect(-V_, n)) * F;
  liquid += vec3f(1.0, 0.95, 0.86) * pow(max(dot(n, normalize(V_ + KEY)), 0.0), 220.0) * 2.5;

  // 凝实：碎面石。每一块一个朝向与色差，块间缝隙压暗，裂缝沿块界透出群青
  var stone = vec3f(0.0);
  if (solid > 0.001) {
    let cell = facets(wp * 8.5 + vec3f(noise(wp * 6.0)) * 0.6);
    let grain = vec3f(noise(wp * 46.0), noise(wp * 46.0 + 11.0), noise(wp * 46.0 + 23.0)) - 0.5;
    let nf = normalize(n + (cell.xyz - 0.5) * 1.05 + grain * 0.45);
    var albedo = vec3f(0.55, 0.52, 0.46) * (0.76 + 0.42 * cell.x) * (0.88 + 0.24 * noise(wp * 23.0));
    let seam = 1.0 - smoothstep(0.015, 0.11, cell.w);
    let open_ = smoothstep(0.08, 0.4, damage);
    albedo *= 1.0 - seam * 0.38;
    albedo = mix(albedo, vec3f(0.012, 0.032, 0.17), seam * open_ * 0.95);
    let wrap = clamp((dot(nf, KEY) + 0.18) / 1.18, 0.0, 1.0);
    stone = albedo * (vec3f(1.15, 1.06, 0.92) * wrap + vec3f(0.36, 0.39, 0.47) * (0.6 + 0.4 * nf.y));
    stone += studio(reflect(-V_, nf)) * F * 0.08;
    stone += vec3f(1.0, 0.95, 0.85) * pow(max(dot(nf, normalize(V_ + KEY)), 0.0), 40.0) * 0.12 * (1.0 - seam);
  }

  // 半凝（稠）：只发白、变浑，不成石
  liquid = mix(liquid, vec3f(0.16, 0.2, 0.42) * (0.7 + 0.5 * max(dot(n, KEY), 0.0)), smoothstep(0.08, 0.4, jam) * 0.55);
  var col = mix(liquid, stone, solid);
  // 凝固前沿的冷光
  col += vec3f(0.15, 0.3, 0.9) * smoothstep(0.08, 0.3, jam) * smoothstep(0.55, 0.3, jam) * 0.35;
  return vec4f(tone(col) * vig, 1.0);
}`;

function basinGeometry() {
  const v = [];
  const half = ((GRID[0] - 1) / 2 - 2.6) * SCALE;
  const outer = half + 0.1;
  const H = 0.36;
  const quad = (a, b, c, d, n, kind) => {
    for (const p of [a, b, c, a, c, d]) v.push(...p, ...n, kind);
  };
  // 盆底
  quad([-half, 0, half], [half, 0, half], [half, 0, -half], [-half, 0, -half], [0, 1, 0], 0);
  // 内壁
  quad([-half, 0, -half], [half, 0, -half], [half, H, -half], [-half, H, -half], [0, 0, 1], 1);
  quad([half, 0, half], [-half, 0, half], [-half, H, half], [half, H, half], [0, 0, -1], 1);
  quad([-half, 0, half], [-half, 0, -half], [-half, H, -half], [-half, H, half], [1, 0, 0], 1);
  quad([half, 0, -half], [half, 0, half], [half, H, half], [half, H, -half], [-1, 0, 0], 1);
  // 盆沿
  quad([-outer, H, -half], [outer, H, -half], [outer, H, -outer], [-outer, H, -outer], [0, 1, 0], 2);
  quad([-outer, H, outer], [outer, H, outer], [outer, H, half], [-outer, H, half], [0, 1, 0], 2);
  quad([-outer, H, half], [-half, H, half], [-half, H, -half], [-outer, H, -half], [0, 1, 0], 2);
  quad([half, H, half], [outer, H, half], [outer, H, -half], [half, H, -half], [0, 1, 0], 2);
  // 外壁
  const y0 = -0.1;
  quad([outer, y0, -outer], [-outer, y0, -outer], [-outer, H, -outer], [outer, H, -outer], [0, 0, -1], 2);
  quad([-outer, y0, outer], [outer, y0, outer], [outer, H, outer], [-outer, H, outer], [0, 0, 1], 2);
  quad([-outer, y0, -outer], [-outer, y0, outer], [-outer, H, outer], [-outer, H, -outer], [-1, 0, 0], 2);
  quad([outer, y0, outer], [outer, y0, -outer], [outer, H, -outer], [outer, H, outer], [1, 0, 0], 2);
  // 台面
  quad([-8, y0, 8], [8, y0, 8], [8, y0, -8], [-8, y0, -8], [0, 1, 0], 3);
  return { data: new Float32Array(v), half, height: H };
}

export function createRenderer(device, canvas, mpm, format) {
  const context = canvas.getContext('webgpu');
  context.configure({ device, format, alphaMode: 'opaque' });
  const camBuffer = device.createBuffer({ size: 256, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const extraBuffer = device.createBuffer({ size: 32 * 24, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
  const sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
  const geo = basinGeometry();
  const vbuf = device.createBuffer({ size: geo.data.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
  device.queue.writeBuffer(vbuf, 0, geo.data);

  const mod = (code, label) => device.createShaderModule({ code, label });
  const solidModule = mod(SOLID, 'basin');
  const sphereModule = mod(SPHERE, 'sphere');
  const depthModule = mod(DEPTH, 'p-depth');
  const thickModule = mod(THICK, 'p-thick');
  const densityModule = mod(DENSITY, 'p-density');
  const smoothModule = mod(SMOOTH, 'smooth');
  const compositeModule = mod(COMPOSITE, 'composite');

  const additive = { color: { srcFactor: 'one', dstFactor: 'one' }, alpha: { srcFactor: 'one', dstFactor: 'one' } };
  const solidPipe = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module: solidModule, entryPoint: 'vs', buffers: [{ arrayStride: 28, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }, { shaderLocation: 1, offset: 12, format: 'float32x3' }, { shaderLocation: 2, offset: 24, format: 'float32' }] }] },
    fragment: { module: solidModule, entryPoint: 'fs', targets: [{ format: 'rgba16float' }, { format: 'r32float' }] },
    primitive: { topology: 'triangle-list' },
    depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'less' },
  });
  const spherePipe = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module: sphereModule, entryPoint: 'vs' },
    fragment: { module: sphereModule, entryPoint: 'fs', targets: [{ format: 'rgba16float' }, { format: 'r32float' }] },
    depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'less' },
  });
  const depthPipe = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module: depthModule, entryPoint: 'vs' },
    fragment: { module: depthModule, entryPoint: 'fs', targets: [{ format: 'r32float' }] },
    depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'less' },
  });
  const thickPipe = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module: thickModule, entryPoint: 'vs' },
    fragment: { module: thickModule, entryPoint: 'fs', targets: [{ format: 'rgba16float', blend: additive }] },
  });
  const densityPipe = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module: densityModule, entryPoint: 'vs' },
    fragment: { module: densityModule, entryPoint: 'fs', targets: [{ format: 'rgba16float', blend: additive }] },
  });
  const smoothPipe = (dx, dy) => device.createRenderPipeline({
    layout: 'auto',
    vertex: { module: smoothModule, entryPoint: 'vs' },
    fragment: { module: smoothModule, entryPoint: 'fs', constants: { dx, dy }, targets: [{ format: 'r32float' }] },
  });
  const smoothH = smoothPipe(1, 0);
  const smoothV = smoothPipe(0, 1);
  const compositePipe = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module: compositeModule, entryPoint: 'vs' },
    fragment: { module: compositeModule, entryPoint: 'fs', targets: [{ format }] },
  });

  const tex = (w, h, fmt, usage = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING) => device.createTexture({ size: [w, h], format: fmt, usage });
  const densityTex = tex(192, 192, 'rgba16float');
  const densityView = densityTex.createView();
  let T = null;
  let G = null;

  function allocate(w, h) {
    if (T) Object.values(T).forEach((t) => t.texture?.destroy());
    const make = (fw, fh, fmt) => { const texture = tex(fw, fh, fmt); return { texture, view: texture.createView() }; };
    T = {
      color: make(w, h, 'rgba16float'),
      sdepth: make(w, h, 'r32float'),
      zscene: make(w, h, 'depth32float'),
      fluid: make(w, h, 'r32float'),
      zfluid: make(w, h, 'depth32float'),
      fluidB: make(w, h, 'r32float'),
      thick: make(Math.max(1, w >> 1), Math.max(1, h >> 1), 'rgba16float'),
    };
    T.w = w;
    T.h = h;
    const bg = (pipe, entries) => device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries });
    const b = (binding, resource) => ({ binding, resource });
    G = {
      solid: bg(solidPipe, [b(0, { buffer: camBuffer }), b(1, densityView), b(2, sampler)]),
      sphere: bg(spherePipe, [b(0, { buffer: camBuffer }), b(1, { buffer: mpm.balls }), b(2, { buffer: extraBuffer })]),
      depth: bg(depthPipe, [b(0, { buffer: camBuffer }), b(1, { buffer: mpm.particles })]),
      thick: bg(thickPipe, [b(0, { buffer: camBuffer }), b(1, { buffer: mpm.particles })]),
      density: bg(densityPipe, [b(0, { buffer: mpm.particles })]),
      h1: bg(smoothH, [b(0, T.fluid.view), b(1, { buffer: camBuffer })]),
      v1: bg(smoothV, [b(0, T.fluidB.view), b(1, { buffer: camBuffer })]),
      composite: bg(compositePipe, [b(0, { buffer: camBuffer }), b(1, T.color.view), b(2, T.sdepth.view), b(3, T.fluid.view), b(4, T.thick.view), b(5, sampler)]),
    };
  }

  const camData = new Float32Array(64);

  return {
    geo,
    resize(w, h) {
      if (!T || T.w !== w || T.h !== h) allocate(w, h);
    },
    // extras: [{pos, r, color, kind}]
    render({ encoder, viewProj, view, invView, eye, radius, tanHalf, aspect, lift, time, extras }) {
      camData.set(viewProj, 0);
      camData.set(view, 16);
      camData.set(invView, 32);
      camData.set([eye[0], eye[1], eye[2], radius, T.w, T.h, tanHalf, aspect, time, lift, 0, 0], 48);
      device.queue.writeBuffer(camBuffer, 0, camData);
      const ex = new Float32Array(24 * 8);
      extras.slice(0, 24).forEach((e, i) => ex.set([...e.pos, e.r, ...e.color, e.kind], i * 8));
      device.queue.writeBuffer(extraBuffer, 0, ex);

      const clear = (view_, value) => ({ view: view_, loadOp: 'clear', storeOp: 'store', clearValue: value });
      let pass = encoder.beginRenderPass({ colorAttachments: [clear(densityView, [0, 0, 0, 0])] });
      pass.setPipeline(densityPipe);
      pass.setBindGroup(0, G.density);
      pass.draw(6, mpm.count);
      pass.end();

      pass = encoder.beginRenderPass({
        colorAttachments: [clear(T.color.view, [0.93, 0.9, 0.85, 1]), clear(T.sdepth.view, [1000, 0, 0, 0])],
        depthStencilAttachment: { view: T.zscene.view, depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'store' },
      });
      pass.setPipeline(solidPipe);
      pass.setBindGroup(0, G.solid);
      pass.setVertexBuffer(0, vbuf);
      pass.draw(geo.data.length / 7);
      pass.setPipeline(spherePipe);
      pass.setBindGroup(0, G.sphere);
      pass.draw(6, MAX_BALLS + Math.min(24, extras.length));
      pass.end();

      pass = encoder.beginRenderPass({
        colorAttachments: [clear(T.fluid.view, [1000, 0, 0, 0])],
        depthStencilAttachment: { view: T.zfluid.view, depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'store' },
      });
      pass.setPipeline(depthPipe);
      pass.setBindGroup(0, G.depth);
      pass.draw(6, mpm.count);
      pass.end();

      pass = encoder.beginRenderPass({ colorAttachments: [clear(T.thick.view, [0, 0, 0, 0])] });
      pass.setPipeline(thickPipe);
      pass.setBindGroup(0, G.thick);
      pass.draw(6, mpm.count);
      pass.end();

      for (let it = 0; it < 2; it++) {
        pass = encoder.beginRenderPass({ colorAttachments: [clear(T.fluidB.view, [1000, 0, 0, 0])] });
        pass.setPipeline(smoothH);
        pass.setBindGroup(0, G.h1);
        pass.draw(3);
        pass.end();
        pass = encoder.beginRenderPass({ colorAttachments: [clear(T.fluid.view, [1000, 0, 0, 0])] });
        pass.setPipeline(smoothV);
        pass.setBindGroup(0, G.v1);
        pass.draw(3);
        pass.end();
      }

      pass = encoder.beginRenderPass({ colorAttachments: [clear(context.getCurrentTexture().createView(), [0, 0, 0, 1])] });
      pass.setPipeline(compositePipe);
      pass.setBindGroup(0, G.composite);
      pass.draw(3);
      pass.end();
    },
  };
}
