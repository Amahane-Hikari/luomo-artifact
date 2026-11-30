// 冰的呈现：六角格 → 直角坐标高度场（含"只显示到某一时刻"的遮罩）→ 三维薄冰片着色。
import { program, halfTexture, framebuffer, buffer, vertexArray, FULLSCREEN_VS, fullscreen } from '../../shared/gl.js';
import { m4 } from '../../shared/math.js';

// 直角坐标高度场覆盖的范围（以格点间距为单位的半边长 = N * SPAN）
export const SPAN = 0.47;

const RESAMPLE = /* glsl */ `
in vec2 vUv;
uniform sampler2D uState;
uniform sampler2D uMeta;
uniform int uN;
uniform float uReveal;
out vec4 o;
vec4 cell(ivec2 c) {
  c = clamp(c, ivec2(0), ivec2(uN - 1));
  vec4 s = texelFetch(uState, c, 0);
  vec4 m = texelFetch(uMeta, c, 0);
  float on = s.r > 0.5 && m.x <= uReveal ? 1.0 : 0.0;
  float liquid = s.r > 0.5 ? 0.0 : s.g;
  float thick = on * clamp((s.b - 0.75) / 1.7, 0.04, 1.0);
  return vec4(on, thick, on * m.x, on * m.z + liquid * 0.0);
}
void main() {
  vec2 p = (vUv * 2.0 - 1.0) * float(uN) * ${SPAN.toFixed(3)};
  // 直角 → 轴坐标
  float j = p.y * 1.1547005;
  float i = p.x - j * 0.5;
  vec2 a = vec2(i, j) + float(uN / 2);
  vec2 f = fract(a);
  ivec2 b = ivec2(floor(a));
  // 三角形重心插值
  vec4 v;
  if (f.x + f.y < 1.0) v = cell(b) * (1.0 - f.x - f.y) + cell(b + ivec2(1, 0)) * f.x + cell(b + ivec2(0, 1)) * f.y;
  else v = cell(b + ivec2(1, 1)) * (f.x + f.y - 1.0) + cell(b + ivec2(0, 1)) * (1.0 - f.x) + cell(b + ivec2(1, 0)) * (1.0 - f.y);
  float cov = v.x;
  o = vec4(cov, v.y, cov > 0.001 ? v.z / cov : 0.0, cov > 0.001 ? v.w / cov : 0.0);
}`;

const BLUR = /* glsl */ `
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uStep;
out vec4 o;
void main() {
  vec4 c = texture(uTex, vUv);
  vec4 l = texture(uTex, vUv - uStep), r = texture(uTex, vUv + uStep);
  o = vec4(c.r * 0.44 + (l.r + r.r) * 0.28, c.g * 0.44 + (l.g + r.g) * 0.28, c.b, c.a);
}`;

// 夜色背景与远处虚化的灯（冰折射看到的就是它）
const SKY = /* glsl */ `
vec3 sky(vec2 uv, float t) {
  vec3 c = mix(vec3(0.0016, 0.0028, 0.0072), vec3(0.006, 0.011, 0.027), smoothstep(-0.8, 1.0, uv.y));
  c += vec3(0.016, 0.01, 0.005) * smoothstep(1.3, 0.0, length(uv - vec2(1.05, -0.8)));
  vec4 lamps[5] = vec4[5](
    vec4(-1.12, 0.36, 0.2, 0.0), vec4(0.78, 0.62, 0.15, 1.0), vec4(1.18, -0.2, 0.1, 2.0),
    vec4(-0.72, -0.74, 0.13, 3.0), vec4(0.24, 0.94, 0.07, 4.0));
  for (int i = 0; i < 5; i++) {
    vec4 L = lamps[i];
    vec2 q = uv - L.xy - vec2(sin(t * 0.05 + L.w * 2.0), cos(t * 0.04 + L.w)) * 0.03;
    float d = length(q) / L.z;
    float disc = smoothstep(1.25, 0.55, d) * (0.55 + 0.45 * smoothstep(0.2, 0.9, d));
    vec3 tint = mod(L.w, 2.0) < 0.5 ? vec3(0.45, 0.62, 1.0) : vec3(1.0, 0.72, 0.45);
    c += tint * disc * 0.022;
  }
  return c;
}
`;

const BACKGROUND = /* glsl */ `
in vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
out vec4 o;
${SKY}
void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
  vec3 c = sky(uv, uTime);
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  o = vec4(pow(c, vec3(0.4545)), 1.0);
}`;

const ICE_VS = /* glsl */ `
layout(location=0) in vec2 aUv;
uniform sampler2D uH;
uniform mat4 uModel;
uniform mat4 uViewProj;
uniform float uThick;
out vec2 vUv;
out vec3 vW;
void main() {
  vUv = aUv;
  vec4 h = textureLod(uH, aUv, 0.0);
  vec3 p = vec3(aUv * 2.0 - 1.0, h.g * uThick + h.r * uThick * 0.35);
  vec4 w = uModel * vec4(p, 1.0);
  vW = w.xyz;
  gl_Position = uViewProj * w;
}`;

const ICE_FS = /* glsl */ `
in vec2 vUv;
in vec3 vW;
uniform sampler2D uH;
uniform mat4 uModel;
uniform vec3 uEye;
uniform vec2 uRes;
uniform float uTime;
uniform float uThick;
uniform float uCursor;    // 读信时高亮的时刻（<0 不高亮）
uniform float uClock;
out vec4 o;
${SKY}
void main() {
  vec2 texel = 1.0 / vec2(textureSize(uH, 0));
  vec4 h = texture(uH, vUv);
  float cov = smoothstep(0.28, 0.62, h.r);
  vec4 hx0 = texture(uH, vUv - vec2(texel.x * 1.5, 0.0)), hx1 = texture(uH, vUv + vec2(texel.x * 1.5, 0.0));
  vec4 hy0 = texture(uH, vUv - vec2(0.0, texel.y * 1.5)), hy1 = texture(uH, vUv + vec2(0.0, texel.y * 1.5));
  // 边缘外的柔光（冰对远灯的散射）
  vec4 wide = textureLod(uH, vUv, 4.0);
  if (cov < 0.004) {
    float glow = smoothstep(0.0, 0.55, wide.r) * 0.035;
    if (glow < 0.002) discard;
    o = vec4(vec3(0.42, 0.6, 0.95) * glow, 0.0);
    return;
  }
  vec2 gh = vec2(hx1.g - hx0.g, hy1.g - hy0.g);
  vec2 gc = vec2(hx1.r - hx0.r, hy1.r - hy0.r);
  float lap = hx0.g + hx1.g + hy0.g + hy1.g - 4.0 * h.g;
  vec3 Nl = normalize(vec3(-gh * 3.2 - gc * 0.5, 1.0));
  vec3 N = normalize(mat3(uModel) * Nl);
  vec3 V = normalize(uEye - vW);
  if (dot(N, V) < 0.0) N = reflect(N, V);
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
  // 折射远处灯光（三色略分开）
  vec2 bend = N.xy * (0.16 + 0.35 * h.g);
  vec3 refr = vec3(sky(uv + bend * 1.06, uTime).r, sky(uv + bend, uTime).g, sky(uv + bend * 0.94, uTime).b);
  vec3 c = refr * vec3(0.95, 1.05, 1.12) * 3.2;
  c += vec3(0.11, 0.18, 0.3) * (0.18 + h.g * 0.9);
  float rim = smoothstep(0.03, 0.55, length(gc));
  c += vec3(0.72, 0.86, 1.0) * rim * 0.7;
  c += vec3(0.85, 0.93, 1.0) * clamp(-lap * 5.0, 0.0, 0.6);
  c -= vec3(0.10, 0.08, 0.05) * clamp(lap * 4.0, 0.0, 1.0);
  vec3 L1 = normalize(vec3(-0.45, 0.6, 0.65)), L2 = normalize(vec3(0.75, -0.25, 0.6)), L3 = normalize(vec3(0.1, 0.15, 1.0));
  vec3 R = reflect(-V, N);
  c += vec3(0.9, 0.95, 1.0) * pow(max(dot(R, L1), 0.0), 36.0) * 1.3;
  c += vec3(1.0, 0.78, 0.5) * pow(max(dot(R, L2), 0.0), 28.0) * 0.9;
  c += vec3(0.6, 0.75, 1.0) * pow(max(dot(R, L3), 0.0), 120.0) * 0.8;
  // 薄处的虹彩
  float thin = smoothstep(0.35, 0.05, h.g);
  c += (0.5 + 0.5 * cos(6.2831 * (h.g * 3.1 + dot(N.xy, vec2(1.3, 0.7)) + vec3(0.0, 0.33, 0.67)))) * thin * 0.045;
  float F = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  c += vec3(0.4, 0.55, 0.85) * F * 0.6;
  // 刚长出的冰更亮
  float fresh = exp(-max(uClock - h.b, 0.0) * 1.4);
  c += vec3(0.6, 0.8, 1.0) * fresh * 0.22 * step(0.001, h.b);
  if (uCursor >= 0.0) {
    float band = exp(-pow((h.b - uCursor) / 0.9, 2.0));
    c += vec3(1.0, 0.78, 0.45) * band * 0.9;
  }
  c = c / (1.0 + c * 0.35);
  float alpha = cov * clamp(0.72 + h.g * 0.28 + rim * 0.3, 0.0, 1.0);
  o = vec4(pow(c, vec3(0.4545)) * alpha, alpha);
}`;

export function createIce(gl, sim, { size = 768, mesh = 420 } = {}) {
  const progs = {
    resample: program(gl, FULLSCREEN_VS, RESAMPLE, 'snow-resample'),
    blur: program(gl, FULLSCREEN_VS, BLUR, 'snow-blur'),
    bg: program(gl, FULLSCREEN_VS, BACKGROUND, 'snow-bg'),
    ice: program(gl, ICE_VS, ICE_FS, 'snow-ice'),
  };
  const texA = halfTexture(gl, size, size);
  const texB = halfTexture(gl, size, size);
  gl.bindTexture(gl.TEXTURE_2D, texA);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const fbA = framebuffer(gl, texA);
  const fbB = framebuffer(gl, texB);

  const verts = new Float32Array((mesh + 1) * (mesh + 1) * 2);
  for (let j = 0; j <= mesh; j++) for (let i = 0; i <= mesh; i++) verts.set([i / mesh, j / mesh], (j * (mesh + 1) + i) * 2);
  const idx = new Uint32Array(mesh * mesh * 6);
  let k = 0;
  for (let j = 0; j < mesh; j++) {
    for (let i = 0; i < mesh; i++) {
      const a = j * (mesh + 1) + i, b = a + 1, c = a + mesh + 1, d = c + 1;
      idx.set([a, b, d, a, d, c], k);
      k += 6;
    }
  }
  const vao = vertexArray(gl, [{ loc: 0, buffer: buffer(gl, verts), size: 2 }], buffer(gl, idx, gl.STATIC_DRAW, gl.ELEMENT_ARRAY_BUFFER));

  function update(reveal = 1e9) {
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbB);
    gl.viewport(0, 0, size, size);
    const r = progs.resample.use();
    r.tex('uState', sim.state);
    r.tex('uMeta', sim.meta);
    r.i('uN', sim.N);
    r.f('uReveal', reveal);
    fullscreen(gl);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbA);
    const b = progs.blur.use();
    b.tex('uTex', texB);
    b.f('uStep', 0.75 / size, 0);
    fullscreen(gl);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbB);
    b.use();
    b.tex('uTex', texA);
    b.f('uStep', 0, 0.75 / size);
    fullscreen(gl);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbA);
    b.use();
    b.tex('uTex', texB);
    b.f('uStep', 0.4 / size, 0.4 / size);
    fullscreen(gl);
    gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  function draw({ target = null, width, height, time, clock, view, cursor = -1, transparentBg = false }) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, width, height);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    const bg = progs.bg.use();
    bg.f('uRes', width, height);
    bg.f('uTime', time);
    if (!transparentBg) fullscreen(gl);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const ice = progs.ice.use();
    ice.tex('uH', texA);
    ice.m('uModel', view.model);
    ice.m('uViewProj', view.viewProj);
    ice.v('uEye', view.eye);
    ice.f('uRes', width, height);
    ice.f('uTime', time);
    ice.f('uThick', 0.045);
    ice.f('uClock', clock);
    ice.f('uCursor', cursor);
    gl.bindVertexArray(vao);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);
    gl.disable(gl.BLEND);
  }

  return { update, draw };
}

// 相机：正对晶体，略带俯仰
export function iceView({ aspect, tiltX, tiltY, scale, shift }) {
  const fov = (30 * Math.PI) / 180;
  const dist = 1 / (Math.tan(fov / 2) * scale);
  const eye = [0, 0, dist];
  const view = m4.lookAt(eye, [0, 0, 0], [0, 1, 0]);
  const proj = m4.perspective(fov, aspect, 0.1, 100);
  // 屏幕平移（让晶体给天气图让位）
  proj[8] = -shift[0];
  proj[9] = -shift[1];
  const cx = Math.cos(tiltX), sx = Math.sin(tiltX), cy = Math.cos(tiltY), sy = Math.sin(tiltY);
  const model = m4.multiply(
    new Float32Array([1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1]),
    new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]),
  );
  return { eye, viewProj: m4.multiply(proj, view), model };
}
