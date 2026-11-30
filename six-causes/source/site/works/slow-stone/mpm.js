// MLS-MPM（WebGPU 计算）。同一种物质的两套应力按"凝实度"混合：
// 缓慢形变时是黏稠液体（状态方程 + 黏性），剪切率超过阈值即凝为弹性固体（Neo-Hookean），随后慢慢化开。
// 网格单位：一格 = 1；落球与物质在 GPU 上双向交换动量。

export const GRID = [48, 40, 48];
export const MAX_BALLS = 8;
export const PARTICLE_BYTES = 128;
const FIXED = 65536.0;

const COMMON = /* wgsl */ `
struct Particle {
  pos: vec3f, jam: f32,
  vel: vec3f, damage: f32,
  C: mat3x3f,
  F: mat3x3f,
};
struct Params {
  gravity: vec3f, dt: f32,
  probePos: vec3f, probeR: f32,
  probeVel: vec3f, probeOn: f32,
  rho0: f32, stiffness: f32, viscosity: f32, mu: f32,
  lambda: f32, jamLo: f32, jamHi: f32, jamDecay: f32,
  nParticles: u32, nBalls: u32, time: f32, wave: f32,
  reach: f32,                       // 急划时指头周围多远即刻凝实（格）
};
const GX: u32 = ${GRID[0]}u;
const GY: u32 = ${GRID[1]}u;
const GZ: u32 = ${GRID[2]}u;
const FIXED: f32 = ${FIXED.toFixed(1)};
fn cellIndex(c: vec3u) -> u32 { return (c.z * GY + c.y) * GX + c.x; }
fn toFixed(v: f32) -> i32 { return i32(v * FIXED); }
fn fromFixed(v: i32) -> f32 { return f32(v) / FIXED; }
fn weights(fx: vec3f) -> array<vec3f, 3> {
  return array<vec3f, 3>(
    0.5 * (1.5 - fx) * (1.5 - fx),
    0.75 - (fx - 1.0) * (fx - 1.0),
    0.5 * (fx - 0.5) * (fx - 0.5));
}
`;

const CLEAR = /* wgsl */ `
${COMMON}
@group(0) @binding(0) var<storage, read_write> grid: array<atomic<i32>>;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = GX * GY * GZ * 5u;
  if (id.x * 4u >= n) { return; }
  let b = id.x * 4u;
  atomicStore(&grid[b], 0);
  if (b + 1u < n) { atomicStore(&grid[b + 1u], 0); }
  if (b + 2u < n) { atomicStore(&grid[b + 2u], 0); }
  if (b + 3u < n) { atomicStore(&grid[b + 3u], 0); }
}`;

const P2G1 = /* wgsl */ `
${COMMON}
@group(0) @binding(0) var<storage, read_write> grid: array<atomic<i32>>;
@group(0) @binding(1) var<storage, read> particles: array<Particle>;
@group(0) @binding(2) var<uniform> P: Params;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= P.nParticles) { return; }
  let p = particles[id.x];
  let base = vec3u(p.pos - 0.5);
  let fx = p.pos - vec3f(base);
  let w = weights(fx);
  for (var i = 0u; i < 3u; i++) {
    for (var j = 0u; j < 3u; j++) {
      for (var k = 0u; k < 3u; k++) {
        let weight = w[i].x * w[j].y * w[k].z;
        let dpos = vec3f(f32(i), f32(j), f32(k)) - fx;
        let c = cellIndex(base + vec3u(i, j, k)) * 5u;
        let mom = weight * (p.vel + p.C * dpos);
        atomicAdd(&grid[c], toFixed(mom.x));
        atomicAdd(&grid[c + 1u], toFixed(mom.y));
        atomicAdd(&grid[c + 2u], toFixed(mom.z));
        atomicAdd(&grid[c + 3u], toFixed(weight));
        atomicAdd(&grid[c + 4u], toFixed(weight * p.jam));
      }
    }
  }
}`;

const P2G2 = /* wgsl */ `
${COMMON}
@group(0) @binding(0) var<storage, read_write> grid: array<atomic<i32>>;
@group(0) @binding(1) var<storage, read> particles: array<Particle>;
@group(0) @binding(2) var<uniform> P: Params;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= P.nParticles) { return; }
  let p = particles[id.x];
  let base = vec3u(p.pos - 0.5);
  let fx = p.pos - vec3f(base);
  let w = weights(fx);
  var density = 0.0;
  for (var i = 0u; i < 3u; i++) {
    for (var j = 0u; j < 3u; j++) {
      for (var k = 0u; k < 3u; k++) {
        density += w[i].x * w[j].y * w[k].z * fromFixed(atomicLoad(&grid[cellIndex(base + vec3u(i, j, k)) * 5u + 3u]));
      }
    }
  }
  let rho = max(density, 0.2);
  let volume = 1.0 / rho;
  let pressure = max(-0.08, P.stiffness * (pow(rho / P.rho0, 4.0) - 1.0));
  let I = mat3x3f(1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0);
  var stress = -pressure * I + P.viscosity * (p.C + transpose(p.C));
  if (p.jam > 0.02) {
    let F = p.F;
    let J = clamp(determinant(F), 0.25, 2.5);
    let b = F * transpose(F);
    let solid = (P.mu * (b - I) + P.lambda * log(J) * I) * (1.0 / J);
    stress += solid * (p.jam * p.jam) * (1.0 - 0.75 * p.damage);
  }
  let term = stress * (-volume * 4.0 * P.dt);
  for (var i = 0u; i < 3u; i++) {
    for (var j = 0u; j < 3u; j++) {
      for (var k = 0u; k < 3u; k++) {
        let weight = w[i].x * w[j].y * w[k].z;
        let dpos = vec3f(f32(i), f32(j), f32(k)) - fx;
        let mom = term * dpos * weight;
        let c = cellIndex(base + vec3u(i, j, k)) * 5u;
        atomicAdd(&grid[c], toFixed(mom.x));
        atomicAdd(&grid[c + 1u], toFixed(mom.y));
        atomicAdd(&grid[c + 2u], toFixed(mom.z));
      }
    }
  }
}`;

const BALL_STRUCT = /* wgsl */ `
struct Ball { pos: vec3f, r: f32, vel: vec3f, mass: f32, shell: f32, struck: f32, pad0: f32, pad1: f32 };
`;

const GRID_UPDATE = /* wgsl */ `
${COMMON}
${BALL_STRUCT}
@group(0) @binding(0) var<storage, read_write> grid: array<atomic<i32>>;
@group(0) @binding(1) var<storage, read_write> velocity: array<vec4f>;
@group(0) @binding(2) var<uniform> P: Params;
@group(0) @binding(3) var<storage, read> balls: array<Ball>;
@group(0) @binding(4) var<storage, read_write> impulses: array<atomic<i32>>;

fn collideSphere(v: ptr<function, vec3f>, x: vec3f, c: vec3f, r: f32, vs: vec3f, bounce: f32) -> vec3f {
  let d = x - c;
  let dist = length(d);
  if (dist >= r) { return vec3f(0.0); }
  let n = d / max(dist, 1e-4);
  let rel = *v - vs;
  let vn = dot(rel, n);
  var out = rel;
  if (vn < 0.0) { out = rel - n * vn * (1.0 + bounce); }
  // 内部节点向外推开
  out += n * max(0.0, (r - dist - 0.5)) * 0.12;
  let nv = vs + out;
  let delta = nv - *v;
  *v = nv;
  return delta;
}

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let total = GX * GY * GZ;
  if (id.x >= total) { return; }
  let c = id.x * 5u;
  let m = fromFixed(atomicLoad(&grid[c + 3u]));
  if (m <= 1e-4) { velocity[id.x] = vec4f(0.0); return; }
  var v = vec3f(fromFixed(atomicLoad(&grid[c])), fromFixed(atomicLoad(&grid[c + 1u])), fromFixed(atomicLoad(&grid[c + 2u]))) / m;
  var jam = clamp(fromFixed(atomicLoad(&grid[c + 4u])) / m, 0.0, 1.0);
  v += P.gravity * P.dt;
  let x = vec3f(f32(id.x % GX), f32((id.x / GX) % GY), f32(id.x / (GX * GY)));

  for (var b = 0u; b < P.nBalls; b++) {
    let ball = balls[b];
    // 撞击即凝：接触处按相对速度直接凝实
    let hit = smoothstep(1.4, 2.6, length(ball.vel));
    if (hit > 0.0 && distance(x, ball.pos) < ball.r + 1.6) { jam = max(jam, hit); }
    let delta = collideSphere(&v, x, ball.pos, ball.r, ball.vel, hit * jam * 0.35);
    if (any(delta != vec3f(0.0))) {
      // 反作用到球上（定点累加）。急撞凝实处像钉住的整块，顶回得更狠（艺术化处理）
      let imp = -delta * m * (1.0 + 2.2 * hit * jam);
      atomicAdd(&impulses[b * 3u], i32(imp.x * 4096.0));
      atomicAdd(&impulses[b * 3u + 1u], i32(imp.y * 4096.0));
      atomicAdd(&impulses[b * 3u + 2u], i32(imp.z * 4096.0));
    }
  }
  if (P.probeOn > 0.5) {
    let hit = smoothstep(1.4, 2.6, length(P.probeVel));
    if (hit > 0.0 && distance(x, P.probePos) < P.probeR + P.reach) { jam = max(jam, hit); }
    let d = collideSphere(&v, x, P.probePos, P.probeR, P.probeVel, 0.0);
  }

  // 盆壁与盆底
  let lo = vec3f(3.0, 3.0, 3.0);
  let hi = vec3f(f32(GX), f32(GY), f32(GZ)) - 4.0;
  if (x.x < lo.x && v.x < 0.0) { v.x = 0.0; v *= 0.96; }
  if (x.x > hi.x && v.x > 0.0) { v.x = 0.0; v *= 0.96; }
  if (x.z < lo.z && v.z < 0.0) { v.z = 0.0; v *= 0.96; }
  if (x.z > hi.z && v.z > 0.0) { v.z = 0.0; v *= 0.96; }
  if (x.y < lo.y && v.y < 0.0) { v.y = 0.0; v.x *= 0.9; v.z *= 0.9; }
  if (x.y > hi.y && v.y > 0.0) { v.y = 0.0; }
  let speed = length(v);
  if (speed > 6.0) { v *= 6.0 / speed; }
  velocity[id.x] = vec4f(v, jam);
}`;

const G2P = /* wgsl */ `
${COMMON}
@group(0) @binding(0) var<storage, read> velocity: array<vec4f>;
@group(0) @binding(1) var<storage, read_write> particles: array<Particle>;
@group(0) @binding(2) var<uniform> P: Params;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= P.nParticles) { return; }
  var p = particles[id.x];
  let base = vec3u(p.pos - 0.5);
  let fx = p.pos - vec3f(base);
  let w = weights(fx);
  var v = vec3f(0.0);
  var B = mat3x3f(vec3f(0.0), vec3f(0.0), vec3f(0.0));
  var neighbor = 0.0;
  for (var i = 0u; i < 3u; i++) {
    for (var j = 0u; j < 3u; j++) {
      for (var k = 0u; k < 3u; k++) {
        let weight = w[i].x * w[j].y * w[k].z;
        let dpos = vec3f(f32(i), f32(j), f32(k)) - fx;
        let g = velocity[cellIndex(base + vec3u(i, j, k))];
        let gv = g.xyz * weight;
        v += gv;
        B += mat3x3f(gv * dpos.x, gv * dpos.y, gv * dpos.z);
        neighbor += g.w * weight;
      }
    }
  }
  p.vel = v;
  p.C = B * 4.0;

  // 剪切率决定凝实度
  let D = (p.C + transpose(p.C)) * 0.5;
  let tr = (D[0][0] + D[1][1] + D[2][2]) / 3.0;
  let dev = D - mat3x3f(tr, 0.0, 0.0, 0.0, tr, 0.0, 0.0, 0.0, tr);
  let shear = sqrt(dot(dev[0], dev[0]) + dot(dev[1], dev[1]) + dot(dev[2], dev[2])) * 1.4142;
  let goal = smoothstep(P.jamLo, P.jamHi, shear);
  var jam = p.jam * exp(-P.dt * P.jamDecay);
  jam = max(jam, goal);
  jam = max(jam, neighbor * 0.9 - 0.03);       // 凝实向四周传开一小段
  p.jam = clamp(jam, 0.0, 1.0);

  // 形变梯度：凝实时累积弹性形变，化开时只记得体积
  let I = mat3x3f(1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0);
  var F = (I + p.C * P.dt) * p.F;
  let J = clamp(determinant(F), 0.3, 2.0);
  let iso = I * pow(J, 0.33333);
  let soft = (1.0 - p.jam) * (1.0 - p.jam);
  let relax = 1.0 - exp(-P.dt * (soft * 5.0));
  F = mat3x3f(mix(F[0], iso[0], relax), mix(F[1], iso[1], relax), mix(F[2], iso[2], relax));
  // 超过屈服即开裂
  let b = F * transpose(F) * (1.0 / pow(J, 0.66667));
  let strain = length(vec3f(b[0][0] - 1.0, b[1][1] - 1.0, b[2][2] - 1.0)) + length(vec3f(b[1][0], b[2][0], b[2][1])) * 1.4;
  if (p.jam > 0.3 && strain > 0.32) {
    p.damage = min(1.0, p.damage + (strain - 0.32) * 0.9);
    let keep = 0.32 / strain;
    F = mat3x3f(mix(iso[0], F[0], keep), mix(iso[1], F[1], keep), mix(iso[2], F[2], keep));
  }
  p.damage *= exp(-P.dt * (1.0 - p.jam) * 0.12);
  if (p.jam < 0.15) { p.damage *= exp(-P.dt * 0.25); }
  p.F = F;

  p.pos += p.vel * P.dt;
  let lo = vec3f(2.0);
  let hi = vec3f(f32(GX), f32(GY), f32(GZ)) - 3.0;
  p.pos = clamp(p.pos, lo, hi);
  // 预判出界，柔和推回
  let ahead = p.pos + p.vel * P.dt * 2.0;
  if (ahead.x < 3.0) { p.vel.x += (3.0 - ahead.x) * 0.35; }
  if (ahead.x > hi.x - 1.0) { p.vel.x -= (ahead.x - hi.x + 1.0) * 0.35; }
  if (ahead.z < 3.0) { p.vel.z += (3.0 - ahead.z) * 0.35; }
  if (ahead.z > hi.z - 1.0) { p.vel.z -= (ahead.z - hi.z + 1.0) * 0.35; }
  if (ahead.y < 3.0) { p.vel.y += (3.0 - ahead.y) * 0.35; }
  particles[id.x] = p;
}`;

const BALLS_UPDATE = /* wgsl */ `
${COMMON}
${BALL_STRUCT}
@group(0) @binding(0) var<storage, read_write> balls: array<Ball>;
@group(0) @binding(1) var<storage, read_write> impulses: array<atomic<i32>>;
@group(0) @binding(2) var<uniform> P: Params;
@compute @workgroup_size(8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= P.nBalls) { return; }
  var b = balls[id.x];
  let imp = vec3f(
    f32(atomicExchange(&impulses[id.x * 3u], 0)),
    f32(atomicExchange(&impulses[id.x * 3u + 1u], 0)),
    f32(atomicExchange(&impulses[id.x * 3u + 2u], 0))) / 4096.0;
  b.vel += P.gravity * P.dt + imp / max(b.mass, 1.0);
  b.vel *= 0.999;
  // 简化模型：高速撞入液面的瞬间形成一层短暂硬壳（回弹由它提供），随后化开
  let surface = P.wave;
  if (b.struck < 0.5 && b.pos.y - b.r * 0.8 < surface && b.vel.y < -1.9) {
    b.shell = 1.0;
    b.struck = 1.0;
  }
  if (b.shell > 0.0) {
    let pen = surface - (b.pos.y - b.r * 0.85);
    if (pen > 0.0) { b.vel.y += (pen * 1.5 - min(b.vel.y, 0.0) * 0.16) * P.dt; }
    b.shell -= P.dt * 0.11;
  }
  let sp = length(b.vel);
  if (sp > 4.5) { b.vel *= 4.5 / sp; }
  b.pos += b.vel * P.dt;
  let lo = vec3f(3.0 + b.r, 2.0 + b.r * 0.9, 3.0 + b.r);
  let hi = vec3f(f32(GX), 90.0, f32(GZ)) - vec3f(4.0 + b.r, 0.0, 4.0 + b.r);
  if (b.pos.y < lo.y) { b.pos.y = lo.y; b.vel.y = abs(b.vel.y) * 0.25; b.vel.x *= 0.9; b.vel.z *= 0.9; }
  if (b.pos.x < lo.x) { b.pos.x = lo.x; b.vel.x = abs(b.vel.x) * 0.3; }
  if (b.pos.x > hi.x) { b.pos.x = hi.x; b.vel.x = -abs(b.vel.x) * 0.3; }
  if (b.pos.z < lo.z) { b.pos.z = lo.z; b.vel.z = abs(b.vel.z) * 0.3; }
  if (b.pos.z > hi.z) { b.pos.z = hi.z; b.vel.z = -abs(b.vel.z) * 0.3; }
  balls[id.x] = b;
}`;

export function createMPM(device, { count }) {
  const cells = GRID[0] * GRID[1] * GRID[2];
  const particles = device.createBuffer({ size: count * PARTICLE_BYTES, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC });
  const grid = device.createBuffer({ size: cells * 5 * 4, usage: GPUBufferUsage.STORAGE });
  const velocity = device.createBuffer({ size: cells * 16, usage: GPUBufferUsage.STORAGE });
  const balls = device.createBuffer({ size: MAX_BALLS * 48, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC });
  const impulses = device.createBuffer({ size: MAX_BALLS * 12, usage: GPUBufferUsage.STORAGE });
  const params = device.createBuffer({ size: 112, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });

  const pipe = (code, label) => device.createComputePipeline({
    label,
    layout: 'auto',
    compute: { module: device.createShaderModule({ code, label }), entryPoint: 'main' },
  });
  const pipes = {
    clear: pipe(CLEAR, 'clear'),
    p2g1: pipe(P2G1, 'p2g1'),
    p2g2: pipe(P2G2, 'p2g2'),
    grid: pipe(GRID_UPDATE, 'grid'),
    g2p: pipe(G2P, 'g2p'),
    balls: pipe(BALLS_UPDATE, 'balls'),
  };
  const bind = (p, entries) => device.createBindGroup({ layout: p.getBindGroupLayout(0), entries: entries.map((buffer, binding) => ({ binding, resource: { buffer } })) });
  const groups = {
    clear: bind(pipes.clear, [grid]),
    p2g1: bind(pipes.p2g1, [grid, particles, params]),
    p2g2: bind(pipes.p2g2, [grid, particles, params]),
    grid: bind(pipes.grid, [grid, velocity, params, balls, impulses]),
    g2p: bind(pipes.g2p, [velocity, particles, params]),
    balls: bind(pipes.balls, [balls, impulses, params]),
  };

  const paramData = new ArrayBuffer(112);
  const pf = new Float32Array(paramData);
  const pu = new Uint32Array(paramData);

  // 初始：盆中静置的一层
  function reset() {
    const data = new Float32Array(count * 32);
    const lo = [3.2, 3.0, 3.2];
    const hiX = GRID[0] - 4.2, hiZ = GRID[2] - 4.2;
    const spacing = 0.66;
    let n = 0;
    let seed = 12345;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let y = lo[1]; n < count; y += spacing) {
      for (let x = lo[0]; x < hiX && n < count; x += spacing) {
        for (let z = lo[2]; z < hiZ && n < count; z += spacing) {
          const o = n * 32;
          data[o] = x + (rand() - 0.5) * 0.2;
          data[o + 1] = y + (rand() - 0.5) * 0.2;
          data[o + 2] = z + (rand() - 0.5) * 0.2;
          // C = 0, F = I
          data[o + 20] = 1; data[o + 25] = 1; data[o + 30] = 1;
          n++;
        }
      }
    }
    device.queue.writeBuffer(particles, 0, data);
    device.queue.writeBuffer(balls, 0, new Float32Array(MAX_BALLS * 12));
  }

  return {
    count,
    particles,
    balls,
    reset,
    writeBall(i, pos, radius, vel, mass) {
      device.queue.writeBuffer(balls, i * 48, new Float32Array([...pos, radius, ...vel, mass, 0, 0, 0, 0]));
    },
    setParams(o) {
      pf.set(o.gravity, 0);
      pf[3] = o.dt;
      pf.set(o.probePos, 4);
      pf[7] = o.probeR;
      pf.set(o.probeVel, 8);
      pf[11] = o.probeOn;
      pf[12] = o.rho0;
      pf[13] = o.stiffness;
      pf[14] = o.viscosity;
      pf[15] = o.mu;
      pf[16] = o.lambda;
      pf[17] = o.jamLo;
      pf[18] = o.jamHi;
      pf[19] = o.jamDecay;
      pu[20] = count;
      pu[21] = o.nBalls;
      pf[22] = o.time;
      pf[23] = o.surface;
      pf[24] = o.reach;
      device.queue.writeBuffer(params, 0, paramData);
    },
    step(encoder, substeps, nBalls) {
      const pass = encoder.beginComputePass();
      const pGroups = Math.ceil(count / 64);
      const gGroups = Math.ceil(cells / 64);
      for (let s = 0; s < substeps; s++) {
        pass.setPipeline(pipes.clear);
        pass.setBindGroup(0, groups.clear);
        pass.dispatchWorkgroups(Math.ceil((cells * 5) / 256));
        pass.setPipeline(pipes.p2g1);
        pass.setBindGroup(0, groups.p2g1);
        pass.dispatchWorkgroups(pGroups);
        pass.setPipeline(pipes.p2g2);
        pass.setBindGroup(0, groups.p2g2);
        pass.dispatchWorkgroups(pGroups);
        pass.setPipeline(pipes.grid);
        pass.setBindGroup(0, groups.grid);
        pass.dispatchWorkgroups(gGroups);
        pass.setPipeline(pipes.g2p);
        pass.setBindGroup(0, groups.g2p);
        pass.dispatchWorkgroups(pGroups);
        if (nBalls) {
          pass.setPipeline(pipes.balls);
          pass.setBindGroup(0, groups.balls);
          pass.dispatchWorkgroups(1);
        }
      }
      pass.end();
    },
  };
}
