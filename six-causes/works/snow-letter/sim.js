// Gravner–Griffeath 介观雪晶模型（六角格），WebGL2 乒乓实现。
// 状态 RGBA = (a 是否结冰, b 准液层, c 冰, d 水汽)。第二张纹理记录每个格点结冰时刻与当时天气。
import { program, floatTexture, framebuffer, FULLSCREEN_VS, fullscreen } from '../../shared/gl.js';

// 轴坐标邻居：(±1,0) (0,±1) (+1,-1) (-1,+1)
const COMMON = /* glsl */ `
uniform sampler2D uState;
uniform int uN;
const ivec2 HEX[6] = ivec2[6](ivec2(1,0), ivec2(-1,0), ivec2(0,1), ivec2(0,-1), ivec2(1,-1), ivec2(-1,1));
vec4 at(ivec2 p) {
  if (p.x < 0 || p.y < 0 || p.x >= uN || p.y >= uN) return vec4(0.0, 0.0, 0.0, -1.0);
  return texelFetch(uState, p, 0);
}
float hexDist(ivec2 p) {
  ivec2 q = p - ivec2(uN / 2);
  return float(max(max(abs(q.x), abs(q.y)), abs(q.x + q.y)));
}
float hash(ivec2 p, float s) {
  return fract(sin(dot(vec2(p) + s * 17.31, vec2(127.1, 311.7))) * 43758.5453);
}
`;

// 第一步：水汽扩散（结冰邻居视为反射边界），并向远场湿度弛豫
const DIFFUSE = /* glsl */ `
${COMMON}
uniform float uRho;
uniform float uNoise;
uniform float uSeed;
uniform float uRelax;
uniform float uFar;
uniform float uScale;
out vec4 o;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 s = at(p);
  if (s.a < -0.5) s = vec4(0.0);
  if (s.r > 0.5) { o = s; return; }
  float sum = s.a;
  for (int k = 0; k < 6; k++) {
    vec4 n = at(p + HEX[k]);
    sum += (n.a < -0.5) ? uRho : (n.r > 0.5 ? s.a : n.a);
  }
  float d = sum / 7.0 * uScale;
  float far = smoothstep(uFar - 6.0, uFar, hexDist(p));
  d = mix(d, uRho, max(far, uRelax));
  d *= 1.0 + uNoise * (hash(p, uSeed) < 0.5 ? -1.0 : 1.0);
  o = vec4(s.r, s.g, s.b, d);
}`;

// 第二步：冻结、附着、融化（写状态与记录两张纹理）
const GROW = /* glsl */ `
${COMMON}
uniform sampler2D uMeta;
uniform float uBeta, uAlpha, uTheta, uKappa, uMu, uGamma;
uniform float uTime;
uniform vec2 uWeather;
layout(location = 0) out vec4 o;
layout(location = 1) out vec4 m;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 s = texelFetch(uState, p, 0);
  m = texelFetch(uMeta, p, 0);
  if (s.r > 0.5) { o = s; return; }
  int n = 0;
  float dsum = s.a;
  for (int k = 0; k < 6; k++) {
    vec4 q = at(p + HEX[k]);
    if (q.a < -0.5) continue;
    if (q.r > 0.5) n++;
    else dsum += q.a;
  }
  if (n == 0) { o = s; return; }
  float b = s.g + (1.0 - uKappa) * s.a;
  float c = s.b + uKappa * s.a;
  float d = 0.0;
  bool attach = false;
  if (n <= 2) attach = b >= uBeta;
  else if (n == 3) attach = b >= 1.0 || (dsum < uTheta && b >= uAlpha);
  else attach = true;
  if (attach) {
    o = vec4(1.0, 0.0, c + b, 0.0);
    m = vec4(uTime, uWeather, 1.0);
    return;
  }
  d = uMu * b + uGamma * c;
  b *= 1.0 - uMu;
  c *= 1.0 - uGamma;
  o = vec4(0.0, b, c, d);
}`;

// 统计：在 GPU 上按 16×16 分块汇总（结冰格点数、最远六角距离、指纹和），只读回很小的结果。
// 整张读回 560² 浮点状态要几十毫秒，生长时会周期性卡顿。指纹是各结冰格点下标混合值之和，与顺序无关。
const STATS = /* glsl */ `
${COMMON}
out highp uvec4 o;
void main() {
  ivec2 base = ivec2(gl_FragCoord.xy) * 16;
  uint count = 0u, far = 0u, sum = 0u;
  for (int y = 0; y < 16; y++) {
    for (int x = 0; x < 16; x++) {
      ivec2 p = base + ivec2(x, y);
      if (p.x >= uN || p.y >= uN || texelFetch(uState, p, 0).r <= 0.5) continue;
      count++;
      far = max(far, uint(hexDist(p)));
      uint k = uint(p.y * uN + p.x) + 1u;
      k ^= k << 13u; k ^= k >> 17u; k ^= k << 5u;
      sum += k * 2654435761u;
    }
  }
  o = uvec4(count, far, sum, 0u);
}`;

export function createSnowSim(gl, N = 512) {
  const progs = {
    diffuse: program(gl, FULLSCREEN_VS, DIFFUSE, 'snow-diffuse'),
    grow: program(gl, FULLSCREEN_VS, GROW, 'snow-grow'),
    stats: program(gl, FULLSCREEN_VS, STATS, 'snow-stats'),
  };
  const state = [floatTexture(gl, N, N), floatTexture(gl, N, N)];
  const meta = [floatTexture(gl, N, N), floatTexture(gl, N, N)];
  const mid = floatTexture(gl, N, N);
  const midFb = framebuffer(gl, mid);
  const fbs = [framebuffer(gl, [state[0], meta[0]]), framebuffer(gl, [state[1], meta[1]])];
  let cur = 0;
  let steps = 0;

  function reset(rho = 0.5) {
    const data = new Float32Array(N * N * 4);
    const mdata = new Float32Array(N * N * 4);
    for (let k = 0; k < N * N; k++) data[k * 4 + 3] = rho;
    const c = (N / 2) | 0;
    const seed = (c * N + c) * 4;
    data.set([1, 0, 1, 0], seed);
    mdata.set([0, 0, 0, 1], seed);
    for (const i of [0, 1]) {
      gl.bindTexture(gl.TEXTURE_2D, state[i]);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RGBA, gl.FLOAT, data);
      gl.bindTexture(gl.TEXTURE_2D, meta[i]);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RGBA, gl.FLOAT, mdata);
    }
    cur = 0;
    steps = 0;
  }

  // params: {rho, beta, alpha, theta, kappa, mu, gamma, noise, relax}
  function step(count, params, weather = [0, 0]) {
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    for (let i = 0; i < count; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, midFb);
      gl.viewport(0, 0, N, N);
      const df = progs.diffuse.use();
      df.tex('uState', state[cur]);
      df.i('uN', N);
      df.f('uRho', params.rho);
      df.f('uNoise', params.noise ?? 0);
      df.f('uSeed', (steps % 997) + 1);
      df.f('uRelax', params.relax ?? 0);
      df.f('uFar', params.far ?? N / 2 - 4);
      df.f('uScale', i === 0 ? params.scale ?? 1 : 1);
      fullscreen(gl);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbs[1 - cur]);
      const g = progs.grow.use();
      g.tex('uState', mid);
      g.tex('uMeta', meta[cur]);
      g.i('uN', N);
      g.f('uBeta', params.beta);
      g.f('uAlpha', params.alpha);
      g.f('uTheta', params.theta);
      g.f('uKappa', params.kappa);
      g.f('uMu', params.mu);
      g.f('uGamma', params.gamma);
      g.f('uTime', params.time ?? steps);
      g.v('uWeather', weather);
      fullscreen(gl);
      cur = 1 - cur;
      steps++;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  // 异步读回分块统计：半径、结冰格点数、指纹
  const T = Math.ceil(N / 16);
  const statsTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, statsTex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, T, T);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const statsFb = framebuffer(gl, statsTex);
  const pbo = gl.createBuffer();
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo);
  gl.bufferData(gl.PIXEL_PACK_BUFFER, T * T * 16, gl.STREAM_READ);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  let fence = null;
  let statsSteps = 0;
  const tiles = new Uint32Array(T * T * 4);
  function requestStats() {
    if (fence) return false;
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, statsFb);
    gl.viewport(0, 0, T, T);
    const pr = progs.stats.use();
    pr.tex('uState', state[cur]);
    pr.i('uN', N);
    fullscreen(gl);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo);
    gl.readPixels(0, 0, T, T, gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    statsSteps = steps;
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    return true;
  }
  function pollStats() {
    if (!fence) return null;
    const status = gl.clientWaitSync(fence, 0, 0);
    if (status === gl.TIMEOUT_EXPIRED) return null;
    gl.deleteSync(fence);
    fence = null;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo);
    gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, tiles);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    let radius = 0, cells = 0, digest = 0;
    for (let k = 0; k < T * T * 4; k += 4) {
      cells += tiles[k];
      if (tiles[k + 1] > radius) radius = tiles[k + 1];
      digest = (digest + tiles[k + 2]) >>> 0;
    }
    return { radius, cells, steps: statsSteps, digest: digest.toString(16) };
  }

  // 读单个格点：返回 [结冰?, 结冰步数, 天气x, 天气y]
  function readCell(i, j) {
    if (i < 0 || j < 0 || i >= N || j >= N) return null;
    const s = new Float32Array(4);
    const m = new Float32Array(4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbs[cur]);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    gl.readPixels(i, j, 1, 1, gl.RGBA, gl.FLOAT, s);
    gl.readBuffer(gl.COLOR_ATTACHMENT1);
    gl.readPixels(i, j, 1, 1, gl.RGBA, gl.FLOAT, m);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return [s[0] > 0.5, m[0], m[1], m[2]];
  }

  return {
    N,
    reset,
    step,
    requestStats,
    pollStats,
    readCell,
    get state() { return state[cur]; },
    get meta() { return meta[cur]; },
    get steps() { return steps; },
  };
}
