// 石拱渲染：日照阴影图、9 方向天光遮蔽（静态，翻转后烘一次）、天空与远山、地面放射铺装、
// 半分辨率体积光；悬挂阶段为制图纸背景与黄铜串珠链。
import { program, buffer, texture, framebuffer, FULLSCREEN_VS, fullscreen } from '../../shared/gl.js';
import { m4, v3 } from '../../shared/math.js';
import { STRIDE } from './geometry.js';

const AO_DIRS = (() => {
  const d = [[0, 1, 0]];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const el = k % 2 ? 0.38 : 0.85;
    d.push(v3.norm([Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)]));
  }
  return d;
})();

const NOISE = /* glsl */ `
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.13; a *= 0.5; } return s; }
`;

const LIGHT = /* glsl */ `
uniform vec3 uSunDir, uSunColor, uSkyColor, uHorizon;
uniform highp sampler2DShadow uShadow;
uniform highp sampler2DArrayShadow uAO;
uniform mat4 uShadowMat;
uniform mat4 uAOMat[9];
uniform vec3 uAODir[9];
uniform float uAOReady;
uniform float uHaze;       // 雾化从多远开始（随相机距离走，拉远看时亭子不发灰）
float sunShadow(vec3 p) {
  vec4 q = uShadowMat * vec4(p, 1.0);
  vec3 c = q.xyz * 0.5 + 0.5;
  if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0) return 1.0;
  float t = 1.0 / float(textureSize(uShadow, 0).x);
  float s = 0.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++)
    s += texture(uShadow, vec3(c.xy + vec2(i, j) * t * 1.2, c.z - 0.0012));
  return s / 9.0;
}
// 天空可见度：按法线加权的 9 个方向
float skyAO(vec3 p, vec3 n) {
  if (uAOReady < 0.5) return 0.9;
  float sum = 0.0, wsum = 0.0;
  for (int k = 0; k < 9; k++) {
    float w = max(dot(n, uAODir[k]) * 0.8 + 0.2, 0.0);
    if (w <= 0.0) continue;
    vec4 q = uAOMat[k] * vec4(p + n * 0.06, 1.0);
    vec3 c = q.xyz * 0.5 + 0.5;
    float v = (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0) ? 1.0 : texture(uAO, vec4(c.xy, float(k), c.z - 0.004));
    sum += v * w;
    wsum += w;
  }
  return sum / max(wsum, 1e-4);
}
vec3 lightSurface(vec3 p, vec3 n, vec3 albedo, float rough) {
  float sh = sunShadow(p + n * 0.025);
  float ndl = max(dot(n, uSunDir), 0.0);
  float ao = skyAO(p, n);
  vec3 sky = uSkyColor * (0.55 + 0.45 * n.y) * ao * ao * 1.05;
  // 地面反照：朝下的面被晒亮的地面托起一层暖光
  vec3 bounce = vec3(0.22, 0.15, 0.085) * uSunColor * (0.5 - 0.5 * n.y) * (0.25 + 0.75 * ao) * 0.55;
  vec3 interior = vec3(0.042, 0.031, 0.022) * uSunColor * (1.0 - ao);
  return albedo * (uSunColor * ndl * sh + sky + bounce + interior);
}
vec3 aerial(vec3 c, vec3 p, vec3 eye) {
  float d = length(p - eye);
  return mix(c, uHorizon, 1.0 - exp(-max(d - uHaze, 0.0) * 0.012));
}
`;

const STONE_VS = /* glsl */ `
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aFaceN;
layout(location=2) in vec3 aCornerN;
layout(location=3) in vec4 aUvSize;
layout(location=4) in vec3 aCenter;
layout(location=5) in vec3 aMeta;   // 种子, 环序, 面类型
uniform mat4 uViewProj;
uniform mat4 uModel;
uniform float uBuild;
out vec3 vW, vN, vCN, vLocal;
out vec4 vUvSize;
out vec3 vMeta;
void main() {
  float appear = clamp((uBuild * 1.35 - aMeta.y - (aMeta.z > 2.5 ? 0.12 : 0.0)) / 0.3, 0.0, 1.0);
  float e = 1.0 - pow(1.0 - appear, 3.0);
  vec3 n = normalize(aCenter - vec3(0.0, -3.0, 0.0));
  vec3 p = aCenter + (aPos - aCenter) * (appear > 0.0 ? mix(0.55, 1.0, e) : 0.0) + n * (1.0 - e) * 1.3;
  vec4 w = uModel * vec4(p, 1.0);
  vW = w.xyz;
  vN = mat3(uModel) * aFaceN;
  vCN = mat3(uModel) * aCornerN;
  vLocal = aPos - aCenter;
  vUvSize = aUvSize;
  vMeta = aMeta;
  gl_Position = uViewProj * w;
}`;

const STONE_FS = /* glsl */ `
in vec3 vW, vN, vCN, vLocal;
in vec4 vUvSize;
in vec3 vMeta;
out vec4 o;
uniform vec3 uEye;
${NOISE}
${LIGHT}
void main() {
  vec3 n = normalize(vN);
  // 倒角：靠近棱时把法线偏向角法线
  vec2 uv = vUvSize.xy, size = vUvSize.zw;
  float edge = min(min(uv.x, size.x - uv.x), min(uv.y, size.y - uv.y));
  float bevel = smoothstep(0.035, 0.0, edge);
  n = normalize(mix(n, normalize(vCN), bevel * 0.85));
  // 石材起伏
  vec3 q = vW * 9.0 + vMeta.x * 37.0;
  vec3 bump = vec3(noise(q) - 0.5, noise(q + 11.3) - 0.5, noise(q + 23.7) - 0.5);
  vec3 fine = vec3(noise(q * 4.0) - 0.5, noise(q * 4.0 + 5.0) - 0.5, noise(q * 4.0 + 9.0) - 0.5);
  n = normalize(n + bump * 0.28 + fine * 0.18);
  // 石灰岩：每块略有色差，沉积纹与小气孔
  float s = vMeta.x;
  vec3 base = mix(vec3(0.60, 0.50, 0.37), vec3(0.70, 0.61, 0.47), s);
  base *= 0.9 + 0.2 * fract(s * 7.31);
  float strata = fbm(vec3(vLocal.x * 3.0, (vLocal.y + s * 5.0) * 22.0, vLocal.z * 3.0));
  base *= 0.86 + 0.3 * strata;
  float pore = smoothstep(0.8, 0.9, noise(vW * 55.0 + s * 9.0)) * smoothstep(0.4, 0.7, noise(vW * 3.0 + s));
  base *= 1.0 - pore * 0.22;
  base *= 1.0 - bevel * 0.12;
  if (vMeta.z > 2.5) base = vec3(0.36, 0.31, 0.25) * (0.85 + 0.3 * noise(vW * 30.0));   // 灰浆
  else if (vMeta.z > 1.5) base *= 0.72;   // 石缝侧面
  vec3 col = lightSurface(vW, n, base, 0.8);
  col = aerial(col, vW, uEye);
  o = vec4(col, 1.0);
}`;

const GROUND_VS = /* glsl */ `
layout(location=0) in vec3 aPos;
uniform mat4 uViewProj;
out vec3 vW;
void main() { vW = aPos; gl_Position = uViewProj * vec4(aPos, 1.0); }`;

const GROUND_FS = /* glsl */ `
in vec3 vW;
out vec4 o;
uniform vec3 uEye;
${NOISE}
${LIGHT}
void main() {
  vec3 p = vW;
  float r = length(p.xz);
  vec3 albedo;
  vec3 n = vec3(0.0, 1.0, 0.0);
  if (r < 7.4) {
    // 放射铺装：同心环 + 错缝
    float ring = floor(r / 0.62);
    float count = max(8.0, floor((ring + 0.5) * 0.62 * 6.2832 / 0.74));
    float a = atan(p.z, p.x) / 6.2832 * count + ring * 0.37;
    vec2 f = vec2(fract(r / 0.62), fract(a));
    float jointR = smoothstep(0.04, 0.012, min(f.x, 1.0 - f.x) * 0.62);
    float jointA = smoothstep(0.03, 0.01, min(f.y, 1.0 - f.y) * (6.2832 * max(r, 0.3) / count));
    float joint = max(jointR, jointA);
    float id = hash(vec3(ring, floor(a), 3.0));
    albedo = mix(vec3(0.34, 0.28, 0.2), vec3(0.45, 0.38, 0.28), id) * (0.88 + 0.24 * fbm(p * 5.0));
    albedo *= 1.0 - joint * 0.45;
    n = normalize(vec3((noise(p * 12.0) - 0.5) * 0.12, 1.0, (noise(p * 12.0 + 4.0) - 0.5) * 0.12));
    albedo *= smoothstep(0.95, 1.05, abs(r - 0.95) + 0.95) * 0.12 + 0.88;
  } else {
    float s = fbm(p * 0.7) * 0.6 + fbm(p * 6.0) * 0.4;
    albedo = vec3(0.42, 0.31, 0.19) * (0.72 + 0.5 * s);
    albedo *= 1.0 - 0.25 * smoothstep(0.75, 0.85, noise(p * 18.0));
    float ripple = sin((p.x * 0.8 + p.z * 0.6) * 9.0 + fbm(p * 0.8) * 7.0);
    n = normalize(vec3(ripple * 0.08, 1.0, ripple * 0.05));
  }
  vec3 col = lightSurface(p, n, albedo, 0.9);
  col = aerial(col, p, uEye);
  o = vec4(col, 1.0);
}`;

const SKY_FS = /* glsl */ `
in vec2 vUv;
out vec4 o;
uniform mat4 uInvViewProj;
uniform vec3 uEye;
uniform vec3 uSunDir, uSunColor, uSkyColor, uHorizon;
${NOISE}
void main() {
  vec4 w = uInvViewProj * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 d = normalize(w.xyz / w.w - uEye);
  float h = max(d.y, 0.0);
  vec3 zenith = uSkyColor * vec3(0.55, 0.75, 1.25);
  vec3 c = mix(uHorizon, zenith, pow(h, 0.55));
  float s = max(dot(d, uSunDir), 0.0);
  c += uSunColor * (pow(s, 1800.0) * 14.0 + pow(s, 18.0) * 0.16);
  // 远处两层山脊
  float az = atan(d.z, d.x);
  float r1 = 0.035 + 0.05 * fbm(vec3(az * 3.0, 1.0, 0.0)) + 0.012 * fbm(vec3(az * 17.0, 2.0, 0.0));
  float r2 = 0.012 + 0.035 * fbm(vec3(az * 5.0 + 3.0, 5.0, 0.0)) + 0.008 * fbm(vec3(az * 29.0, 7.0, 0.0));
  if (d.y < r1) c = mix(uHorizon * vec3(0.72, 0.68, 0.7), c, 0.25);
  if (d.y < r2) c = uHorizon * vec3(0.55, 0.45, 0.42);
  if (d.y < 0.0) c = uHorizon * vec3(0.62, 0.52, 0.44);
  o = vec4(c, 1.0);
}`;

const DEPTH_VS = /* glsl */ `
layout(location=0) in vec3 aPos;
layout(location=4) in vec3 aCenter;
layout(location=5) in vec3 aMeta;
uniform mat4 uLight;
uniform mat4 uModel;
void main() {
  vec3 p = aCenter + (aPos - aCenter) * 1.04;
  gl_Position = uLight * uModel * vec4(p, 1.0);
}`;
const EMPTY_FS = /* glsl */ `out vec4 o; void main() { o = vec4(1.0); }`;

const VOL_FS = /* glsl */ `
in vec2 vUv;
out vec4 o;
uniform highp sampler2D uDepth;
uniform mat4 uInvViewProj;
uniform vec3 uEye;
uniform float uFrame;
uniform float uDensity;
uniform vec3 uSunDir, uSunColor;
uniform highp sampler2DShadow uShadow;
uniform mat4 uShadowMat;
void main() {
  float z = texture(uDepth, vUv).r;
  vec4 w = uInvViewProj * vec4(vUv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
  vec3 end = w.xyz / w.w;
  vec3 dir = end - uEye;
  float len = length(dir);
  dir /= len;
  // 只在包住石亭的球体内步进（远观时不浪费在空气里）
  vec3 oc = uEye - vec3(0.0, 2.0, 0.0);
  float hb = dot(oc, dir);
  float disc = hb * hb - (dot(oc, oc) - 81.0);
  if (disc <= 0.0) { o = vec4(0.0, 0.0, 0.0, 1.0); return; }
  float t0 = max(-hb - sqrt(disc), 0.0);
  float t1 = min(len, -hb + sqrt(disc));
  if (t1 <= t0) { o = vec4(0.0, 0.0, 0.0, 1.0); return; }
  const int N = 44;
  float ds = min(t1 - t0, 24.0) / float(N);
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * mod(uFrame, 32.0), vec2(0.06711056, 0.00583715))));
  float g = 0.55;
  float cosT = dot(dir, uSunDir);
  float phase = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * cosT, 1.5) * 0.1 + 0.05;
  float acc = 0.0;
  for (int i = 0; i < N; i++) {
    vec3 p = uEye + dir * (t0 + (float(i) + jitter) * ds);
    if (p.y > 7.0 || p.y < -0.1) continue;
    vec4 q = uShadowMat * vec4(p, 1.0);
    vec3 c = q.xyz * 0.5 + 0.5;
    if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0) continue;
    float lit = texture(uShadow, vec3(c.xy, c.z - 0.0015));
    float r = length(p.xz);
    float dens = mix(0.12, 1.0, smoothstep(7.2, 5.0, r)) * smoothstep(7.0, 2.0, p.y);
    acc += lit * dens * ds;
  }
  o = vec4(uSunColor * acc * phase * uDensity, 1.0);
}`;

const COMPOSITE_FS = /* glsl */ `
in vec2 vUv;
out vec4 o;
uniform sampler2D uColor;
uniform sampler2D uVol;
uniform vec2 uVolTexel;
uniform float uExposure;
uniform float uTime;
${NOISE}
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec3 c = texture(uColor, vUv).rgb;
  vec3 v = vec3(0.0);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) v += texture(uVol, vUv + vec2(i, j) * uVolTexel).rgb;
  c += v / 9.0;
  c *= uExposure;
  c = aces(c);
  vec2 q = vUv - 0.5;
  c *= 1.0 - dot(q, q) * 0.4;
  c = pow(c, vec3(0.4545));
  c += (hash(vec3(gl_FragCoord.xy, mod(uTime, 10.0))) - 0.5) / 128.0;
  o = vec4(c, 1.0);
}`;

// ── 悬挂阶段 ─────────────────────────────────────────
const PAPER_FS = /* glsl */ `
in vec2 vUv;
out vec4 o;
uniform vec2 uRes;
uniform float uAlpha;
${NOISE}
void main() {
  vec2 px = gl_FragCoord.xy;
  vec3 c = mix(vec3(0.66, 0.70, 0.74), vec3(0.80, 0.82, 0.82), smoothstep(0.0, 1.0, vUv.y + (vUv.x - 0.5) * 0.2));
  float scale = max(uRes.y / 24.0, 24.0);
  vec2 g = abs(fract(px / scale + 0.5) - 0.5) * scale;
  float minor = 1.0 - smoothstep(0.4, 1.4, min(g.x, g.y));
  vec2 G = abs(fract(px / (scale * 5.0) + 0.5) - 0.5) * scale * 5.0;
  float major = 1.0 - smoothstep(0.5, 1.6, min(G.x, G.y));
  c = mix(c, vec3(0.36, 0.44, 0.55), minor * 0.13 + major * 0.18);
  c *= 0.97 + 0.06 * noise(vec3(px / 3.0, 1.0));
  c *= 1.0 - 0.2 * pow(length(vUv - 0.5), 2.0);
  o = vec4(c * uAlpha, uAlpha);
}`;

const BEAD_VS = /* glsl */ `
layout(location=0) in vec3 aPos;
layout(location=1) in vec4 iC;     // 中心, 半径
layout(location=2) in float iKind;
uniform mat4 uViewProj;
uniform mat4 uModel;
out vec3 vN;
out vec3 vW;
out float vKind;
void main() {
  vec3 local = iC.xyz + aPos * iC.w;
  vec4 w = uModel * vec4(local, 1.0);
  vW = w.xyz;
  vN = mat3(uModel) * aPos;
  vKind = iKind;
  gl_Position = uViewProj * w;
}`;
const BEAD_FS = /* glsl */ `
in vec3 vN;
in vec3 vW;
in float vKind;
out vec4 o;
uniform vec3 uEye;
uniform float uAlpha;
uniform float uGhost;
void main() {
  vec3 n = normalize(vN), v = normalize(uEye - vW);
  vec3 L = normalize(vec3(-0.4, 0.75, 0.55));
  vec3 base = vKind < 0.5 ? vec3(0.23, 0.17, 0.11) : vKind < 1.5 ? vec3(0.62, 0.43, 0.18) : vec3(0.07, 0.08, 0.1);
  vec3 r = reflect(-v, n);
  float spec = pow(max(dot(r, L), 0.0), 30.0) + 0.3 * pow(max(dot(r, normalize(vec3(0.8, 0.2, -0.3))), 0.0), 8.0);
  vec3 c = base * (0.45 + 0.75 * max(dot(n, L), 0.0)) + spec * vec3(1.0, 0.9, 0.75) * 0.7;
  c += vec3(0.3, 0.36, 0.45) * (0.5 - 0.5 * n.y) * 0.18;
  if (uGhost > 0.5) c = vec3(0.16, 0.25, 0.4);
  o = vec4(pow(c, vec3(0.4545)) * uAlpha, uAlpha);
}`;

function sphere(rows = 7, cols = 10) {
  const v = [], idx = [];
  for (let j = 0; j <= rows; j++) {
    const t = (j / rows) * Math.PI;
    for (let i = 0; i <= cols; i++) {
      const a = (i / cols) * Math.PI * 2;
      v.push(Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a));
    }
  }
  const row = cols + 1;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  return { v: new Float32Array(v), idx: new Uint16Array(idx) };
}

export function createRenderer(gl, { shadowSize = 2048, aoSize = 768 } = {}) {
  const progs = {
    stone: program(gl, STONE_VS, STONE_FS, 'stone'),
    ground: program(gl, GROUND_VS, GROUND_FS, 'ground'),
    sky: program(gl, FULLSCREEN_VS, SKY_FS, 'sky'),
    depth: program(gl, DEPTH_VS, EMPTY_FS, 'depth'),
    vol: program(gl, FULLSCREEN_VS, VOL_FS, 'vol'),
    composite: program(gl, FULLSCREEN_VS, COMPOSITE_FS, 'composite'),
    paper: program(gl, FULLSCREEN_VS, PAPER_FS, 'paper'),
    bead: program(gl, BEAD_VS, BEAD_FS, 'bead'),
  };

  // 阴影与遮蔽
  const depthTex = (w) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, w);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    return t;
  };
  const shadowTex = depthTex(shadowSize);
  const shadowFb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);

  const aoTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, aoTex);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.DEPTH_COMPONENT24, aoSize, aoSize, AO_DIRS.length);
  for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, val);
  const aoFb = AO_DIRS.map((_, k) => {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, aoTex, 0, k);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    return f;
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  // 石块
  const stoneBuf = gl.createBuffer();
  const stoneVao = gl.createVertexArray();
  gl.bindVertexArray(stoneVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, stoneBuf);
  const S = STRIDE * 4;
  [[0, 3, 0], [1, 3, 3], [2, 3, 6], [3, 4, 9], [4, 3, 13], [5, 3, 16]].forEach(([loc, size, off]) => {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, S, off * 4);
  });
  gl.bindVertexArray(null);
  let stoneCount = 0;

  const groundVao = gl.createVertexArray();
  gl.bindVertexArray(groundVao);
  buffer(gl, new Float32Array([-60, 0, 60, 60, 0, 60, 60, 0, -60, -60, 0, 60, 60, 0, -60, -60, 0, -60]));
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

  // 链珠
  const sm = sphere();
  const beadVao = gl.createVertexArray();
  gl.bindVertexArray(beadVao);
  buffer(gl, sm.v);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  const beadInst = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, beadInst);
  gl.bufferData(gl.ARRAY_BUFFER, 9000 * 20, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 20, 0);
  gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 20, 16);
  gl.vertexAttribDivisor(2, 1);
  buffer(gl, sm.idx, gl.STATIC_DRAW, gl.ELEMENT_ARRAY_BUFFER);
  gl.bindVertexArray(null);

  // 主帧缓冲（MSAA → 解析）
  let size = null;
  let targets = null;
  function allocate(w, h) {
    if (size && size[0] === w && size[1] === h) return;
    size = [w, h];
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    const msaa = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, msaa);
    const rbC = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rbC);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA16F, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rbC);
    const rbD = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rbD);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rbD);
    const color = texture(gl, w, h, { internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT });
    const depth = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, depth);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, h);
    for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
    const resolve = framebuffer(gl, color, depth);
    const vw = Math.max(1, w >> 1), vh = Math.max(1, h >> 1);
    const vol = texture(gl, vw, vh, { internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT });
    const volFb = framebuffer(gl, vol);
    if (targets) {
      gl.deleteFramebuffer(targets.msaa);
      gl.deleteFramebuffer(targets.resolve);
      gl.deleteFramebuffer(targets.volFb);
      gl.deleteRenderbuffer(targets.rbC);
      gl.deleteRenderbuffer(targets.rbD);
      gl.deleteTexture(targets.color);
      gl.deleteTexture(targets.depth);
      gl.deleteTexture(targets.vol);
    }
    targets = { msaa, rbC, rbD, resolve, color, depth, vol, volFb, w, h, vw, vh };
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  const lightMatrix = (dir, extent, center = [0, 1.6, 0]) => {
    const eye = v3.madd(center, dir, 30);
    const up = Math.abs(dir[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0];
    const view = m4.lookAt(eye, center, up);
    const proj = m4.ortho(-extent, extent, -extent, extent, 8, 55);
    return m4.multiply(proj, view);
  };

  let shadowMat = lightMatrix([0.4, 0.8, 0.4], 11);
  const aoMats = AO_DIRS.map((d) => lightMatrix(d, 9.5));
  let aoReady = false;

  function drawDepth(fb, mat, w, model) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0, 0, w, w);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const p = progs.depth.use();
    p.m('uLight', mat);
    p.m('uModel', model);
    gl.bindVertexArray(stoneVao);
    gl.drawArrays(gl.TRIANGLES, 0, stoneCount);
  }

  return {
    setStone(data) {
      gl.bindBuffer(gl.ARRAY_BUFFER, stoneBuf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      stoneCount = data.length / STRIDE;
      aoReady = false;
    },
    bakeAO() {
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.5, 2);
      AO_DIRS.forEach((d, k) => drawDepth(aoFb[k], aoMats[k], aoSize, m4.identity()));
      gl.disable(gl.POLYGON_OFFSET_FILL);
      aoReady = true;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    // 站立阶段整帧
    renderStone({ width, height, viewProj, invViewProj, eye, sun, build, model, exposure, time, frame, density, haze = 14 }) {
      allocate(width, height);
      shadowMat = lightMatrix(sun.dir, 10.5);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.2, 1.5);
      drawDepth(shadowFb, shadowMat, shadowSize, model);
      gl.disable(gl.POLYGON_OFFSET_FILL);

      gl.bindFramebuffer(gl.FRAMEBUFFER, targets.msaa);
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const setLight = (p) => {
        p.v('uSunDir', sun.dir);
        p.v('uSunColor', sun.color);
        p.v('uSkyColor', sun.sky);
        p.v('uHorizon', sun.horizon);
        p.m('uShadowMat', shadowMat);
        p.tex('uShadow', shadowTex);
        p.tex('uAO', aoTex, gl.TEXTURE_2D_ARRAY);
        aoMats.forEach((mat, k) => p.m(`uAOMat[${k}]`, mat));
        AO_DIRS.forEach((d, k) => p.v(`uAODir[${k}]`, d));
        p.f('uAOReady', aoReady && build >= 0.999 ? 1 : 0);
        p.f('uHaze', haze);
      };
      const g = progs.ground.use();
      g.m('uViewProj', viewProj);
      g.v('uEye', eye);
      setLight(g);
      gl.bindVertexArray(groundVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      const s = progs.stone.use();
      s.m('uViewProj', viewProj);
      s.m('uModel', model);
      s.f('uBuild', build);
      s.v('uEye', eye);
      setLight(s);
      gl.bindVertexArray(stoneVao);
      gl.drawArrays(gl.TRIANGLES, 0, stoneCount);
      // 天空填充剩余像素
      gl.depthFunc(gl.LEQUAL);
      const sky = progs.sky.use();
      sky.m('uInvViewProj', invViewProj);
      sky.v('uEye', eye);
      sky.v('uSunDir', sun.dir);
      sky.v('uSunColor', sun.color);
      sky.v('uSkyColor', sun.sky);
      sky.v('uHorizon', sun.horizon);
      gl.depthMask(false);
      gl.disable(gl.DEPTH_TEST);
      // 只在未被覆盖处绘制：利用深度测试 z=1
      gl.enable(gl.DEPTH_TEST);
      gl.bindVertexArray(null);
      gl.depthRange(1, 1);
      fullscreen(gl);
      gl.depthRange(0, 1);
      gl.depthMask(true);
      gl.depthFunc(gl.LESS);

      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, targets.msaa);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, targets.resolve);
      gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.DEPTH_BUFFER_BIT, gl.NEAREST);

      // 体积光
      gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, targets.volFb);
      gl.viewport(0, 0, targets.vw, targets.vh);
      const vol = progs.vol.use();
      vol.tex('uDepth', targets.depth);
      vol.m('uInvViewProj', invViewProj);
      vol.v('uEye', eye);
      vol.f('uFrame', frame);
      vol.f('uDensity', density);
      vol.v('uSunDir', sun.dir);
      vol.v('uSunColor', sun.color);
      vol.m('uShadowMat', shadowMat);
      vol.tex('uShadow', shadowTex);
      fullscreen(gl);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      const c = progs.composite.use();
      c.tex('uColor', targets.color);
      c.tex('uVol', targets.vol);
      c.f('uVolTexel', 1 / targets.vw, 1 / targets.vh);
      c.f('uExposure', exposure);
      c.f('uTime', time);
      fullscreen(gl);
    },
    // 悬挂阶段：制图纸 + 链珠（以及上方的翻转预览）
    renderHang({ width, height, viewProj, eye, beads, count, ghostCount, model, paperAlpha = 1, chainAlpha = 1, clear = true }) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      if (clear) gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      else gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (paperAlpha > 0.001) {
        const p = progs.paper.use();
        p.f('uRes', width, height);
        p.f('uAlpha', paperAlpha);
        fullscreen(gl);
      }
      if (chainAlpha <= 0.001) { gl.disable(gl.BLEND); return; }
      gl.bindBuffer(gl.ARRAY_BUFFER, beadInst);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, beads.subarray(0, (count + ghostCount) * 5));
      gl.enable(gl.DEPTH_TEST);
      const b = progs.bead.use();
      b.m('uViewProj', viewProj);
      b.m('uModel', model);
      b.v('uEye', eye);
      b.f('uAlpha', chainAlpha);
      b.f('uGhost', 0);
      gl.bindVertexArray(beadVao);
      gl.drawElementsInstanced(gl.TRIANGLES, sm.idx.length, gl.UNSIGNED_SHORT, 0, count);
      if (ghostCount) {
        gl.depthMask(false);
        b.f('uAlpha', 0.16 * chainAlpha);
        b.f('uGhost', 1);
        const mirror = m4.identity();
        mirror[5] = -1;
        b.m('uModel', m4.multiply(model, mirror));
        gl.drawElementsInstanced(gl.TRIANGLES, sm.idx.length, gl.UNSIGNED_SHORT, 0, count);
        gl.depthMask(true);
      }
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    },
  };
}
