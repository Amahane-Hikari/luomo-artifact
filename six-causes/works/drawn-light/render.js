// 渲染：折射网格 → 焦散辐照度纹理（面积比，含三色色散与日面模糊）→ 三维场景（纸、台面、玻璃、光路）。
import { program, texture, halfTexture, floatTexture, framebuffer, buffer, vertexArray, FULLSCREEN_VS, fullscreen } from '../../shared/gl.js';
import { m4, v3 } from '../../shared/math.js';

export const N = 256;
export const MARGIN = 0.15;
export const LENS_Z = 0.95;
export const RELIEF = 2.1;      // 玻璃真实起伏（薄透镜，n=1.5）
export const EXAG = 2.0;        // 展示时的放大倍数

const NOISE = /* glsl */ `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.17; a *= 0.5; } return s; }
`;

const ENV = /* glsl */ `
// 室内环境：左上柔光箱、右侧窗、其余幽暗
vec3 env(vec3 d) {
  d = normalize(d);
  vec3 c = mix(vec3(0.012, 0.01, 0.009), vec3(0.05, 0.042, 0.036), smoothstep(-0.4, 0.9, d.y));
  vec2 a = vec2(atan(d.x, d.z), asin(clamp(d.y, -1.0, 1.0)));
  float box = smoothstep(0.4, 0.22, abs(a.x + 0.75)) * smoothstep(0.26, 0.12, abs(a.y - 0.62));
  c += vec3(1.5, 1.36, 1.18) * box;
  float win = smoothstep(0.08, 0.06, abs(a.x - 1.25)) * smoothstep(0.45, 0.4, abs(a.y - 0.1));
  float bars = 1.0 - 0.8 * step(0.92, fract(a.y * 7.0));
  c += vec3(0.9, 1.05, 1.35) * win * bars * 1.4;
  c += vec3(1.6, 1.1, 0.6) * pow(max(dot(d, normalize(vec3(-0.1, 0.25, 1.0))), 0.0), 60.0) * 0.6;
  return c;
}
`;

const CAUSTIC_VS = /* glsl */ `
layout(location=0) in vec2 aX;
uniform sampler2D uGrad;
uniform float uD;
uniform vec2 uShift;
out vec2 vX;
void main() {
  vec2 g = texture(uGrad, aX).xy;
  vec2 edge = smoothstep(vec2(0.0), vec2(1.5 / 256.0), aX) * smoothstep(vec2(0.0), vec2(1.5 / 256.0), 1.0 - aX);
  vec2 y = aX + uD * g * edge + uShift;
  vX = aX;
  gl_Position = vec4((y + ${MARGIN.toFixed(3)}) / ${(1 + 2 * MARGIN).toFixed(3)} * 2.0 - 1.0, 0.0, 1.0);
}`;

const CAUSTIC_FS = /* glsl */ `
in vec2 vX;
uniform float uPixelArea;
uniform vec3 uMask;
out vec4 o;
void main() {
  vec2 a = dFdx(vX), b = dFdy(vX);
  float I = abs(a.x * b.y - a.y * b.x) / uPixelArea;
  o = vec4(uMask * min(I, 30.0), 1.0);
}`;

const BLUR_FS = /* glsl */ `
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uStep;
out vec4 o;
void main() {
  vec3 c = texture(uTex, vUv).rgb * 0.38774;
  c += (texture(uTex, vUv + uStep).rgb + texture(uTex, vUv - uStep).rgb) * 0.24477;
  c += (texture(uTex, vUv + 2.0 * uStep).rgb + texture(uTex, vUv - 2.0 * uStep).rgb) * 0.06136;
  o = vec4(c, 1.0);
}`;

const SURF_VS = /* glsl */ `
layout(location=0) in vec3 aPos;
uniform mat4 uViewProj;
uniform mat4 uModel;
out vec3 vW;
out vec3 vL;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vW = w.xyz;
  vL = aPos;
  gl_Position = uViewProj * w;
}`;

const PAPER_FS = /* glsl */ `
in vec3 vW;
out vec4 o;
uniform sampler2D uCaustic;
uniform sampler2D uInk;
uniform vec3 uEye;
uniform float uKind;     // 0 纸 1 台面
uniform float uExposure;
${NOISE}
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec2 p = vW.xy;
  vec2 cuv = (p + 0.5 + ${MARGIN.toFixed(3)}) / ${(1 + 2 * MARGIN).toFixed(3)};
  vec3 E = vec3(0.0);
  if (all(greaterThan(cuv, vec2(0.0))) && all(lessThan(cuv, vec2(1.0)))) E = texture(uCaustic, cuv).rgb;
  vec3 sun = vec3(1.0, 0.83, 0.57);
  vec3 col;
  float halfP = 0.56;
  if (uKind < 0.5) {
    float fiber = fbm(p * vec2(160.0, 52.0) + fbm(p * 30.0) * 2.0) * 0.55 + fbm(p * vec2(70.0, 240.0)) * 0.45;
    float speck = smoothstep(0.84, 0.92, noise(p * 300.0));
    vec3 albedo = vec3(0.95, 0.88, 0.74) * (0.8 + 0.36 * fiber) - speck * vec3(0.08, 0.09, 0.1);
    // 纸纹凹凸
    vec2 e = vec2(0.002, 0.0);
    float hx = fbm((p + e.xy) * 150.0) - fbm((p - e.xy) * 150.0);
    float hy = fbm((p + e.yx) * 150.0) - fbm((p - e.yx) * 150.0);
    vec3 n = normalize(vec3(-hx * 1.1, -hy * 1.1, 1.0));
    // 掠射的窗光让纸纹立起来；整张纸由左上向右下渐暗
    float graze = 0.6 + 0.48 * max(dot(n, normalize(vec3(-0.72, 0.52, 0.46))), 0.0);
    float falloff = mix(1.14, 0.84, smoothstep(-0.62, 0.62, (p.x - p.y) * 0.72));
    // 聚光处与匀光处拉开层次
    vec3 lit = sun * pow(E, vec3(1.16)) * 0.68 * falloff;
    lit = lit / (1.0 + lit * 0.22);
    vec3 amb = vec3(0.05, 0.038, 0.027) * (1.0 + 0.9 * smoothstep(0.6, -0.6, p.x - p.y));
    col = albedo * (amb + lit) * graze;
    float ink = texture(uInk, p + 0.5).r;
    col *= 1.0 - ink * 0.10;
    float edge = smoothstep(halfP, halfP - 0.004, max(abs(p.x), abs(p.y)));
    col *= 0.85 + 0.15 * edge;
  } else {
    float g = fbm(vec2(p.x * 3.0, p.y * 38.0 + fbm(p * 4.0) * 3.0));
    vec3 albedo = vec3(0.085, 0.052, 0.032) * (0.6 + g * 0.9);
    float shadow = smoothstep(0.0, 0.09, max(abs(p.x - 0.012), abs(p.y + 0.018)) - halfP);
    col = albedo * (vec3(0.10, 0.085, 0.08) + sun * E * 0.25) * (0.35 + 0.65 * shadow);
    // 受光的纸把暖光反到台面上
    float near = exp(-max(max(abs(p.x), abs(p.y)) - halfP, 0.0) * 7.0);
    col += albedo * sun * near * 0.55 * shadow;
    vec3 V = normalize(uEye - vW);
    col += vec3(0.010, 0.008, 0.007) * pow(1.0 - max(V.z, 0.0), 3.0);
  }
  col *= uExposure;
  col = uKind < 0.5 ? clamp(col / (1.0 + col * 0.12), 0.0, 1.0) : aces(col);
  col = pow(col, vec3(0.4545));
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  o = vec4(col, 1.0);
}`;

const LENS_VS = /* glsl */ `
layout(location=0) in vec3 aPos;   // xy: 透镜坐标 [0,1]，z: 0 背面起伏 1 正面平面
uniform sampler2D uGrad;
uniform mat4 uViewProj;
uniform mat4 uModel;
uniform float uScaleH;
uniform float uThick;
out vec3 vW;
out vec3 vN;
out vec2 vX;
out float vSide;
void main() {
  vec2 x = aPos.xy;
  vec4 t = texture(uGrad, x);
  float h = t.b * uScaleH;
  vec3 local = vec3(x - 0.5, aPos.z < 0.5 ? -h : uThick);
  vec3 n = aPos.z < 0.5 ? normalize(vec3(-t.rg * uScaleH, -1.0)) : vec3(0.0, 0.0, 1.0);
  vec4 w = uModel * vec4(local, 1.0);
  vW = w.xyz;
  vN = mat3(uModel) * n;
  vX = x;
  vSide = aPos.z;
  gl_Position = uViewProj * w;
}`;

// 观察片：背后有方格纸，折射让格线弯曲，从而读出起伏
const LENS_FS = /* glsl */ `
in vec3 vW;
in vec3 vN;
in vec2 vX;
in float vSide;
out vec4 o;
uniform vec3 uEye;
uniform sampler2D uGrad;
uniform float uMode;      // 0 观察片（不透背景） 1 光路中的透明玻璃
uniform mat4 uInvModel;
uniform float uScaleH;
${NOISE}
${ENV}
void main() {
  vec3 V = normalize(uEye - vW);
  vec3 N = normalize(vN);
  if (dot(N, V) < 0.0) N = -N;
  float F = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 R = reflect(-V, N);
  vec3 refl = env(R);
  float edge = smoothstep(0.012, 0.0, min(min(vX.x, 1.0 - vX.x), min(vX.y, 1.0 - vX.y)));
  if (uMode < 0.5) {
    // 起伏面朝向观察者：光线折进玻璃、从平面穿出，打到背后的方格纸上
    vec4 t = texture(uGrad, vX);
    vec3 nb = normalize(vec3(-t.rg * uScaleH, -1.0));
    vec3 dir = normalize((uInvModel * vec4(-V, 0.0)).xyz);
    vec3 r1 = refract(dir, nb, 1.0 / 1.5);
    vec3 r2 = refract(r1, vec3(0.0, 0.0, -1.0), 1.5);
    if (dot(r2, r2) < 0.5) r2 = r1;
    vec3 base = vec3(vX - 0.5, -t.b * uScaleH);
    float s = (0.42 - base.z) / max(r2.z, 0.05);
    vec2 hit = base.xy + r2.xy * s;
    vec2 q = hit * 16.0;
    vec2 g = abs(fract(q + 0.5) - 0.5) / max(fwidth(q), vec2(1e-3));
    float line = 1.0 - min(min(g.x, g.y), 1.0);
    vec3 back = mix(vec3(0.05, 0.046, 0.042), vec3(0.46, 0.36, 0.23), line * 0.85);
    back *= smoothstep(1.0, 0.35, length(hit));
    vec3 col = back * vec3(0.92, 0.98, 0.95) * (1.0 - F) + refl * (F * 2.2 + 0.05);
    col += vec3(0.9, 0.68, 0.4) * clamp(-t.a * 0.22, 0.0, 0.26);
    col += vec3(0.35, 0.6, 0.55) * edge * 0.45;
    col = col / (1.0 + col * 0.55);
    o = vec4(pow(col, vec3(0.4545)), 1.0);
  } else {
    vec3 L = normalize(vec3(0.55, 0.65, -0.2));
    float spec = pow(max(dot(R, L), 0.0), 24.0) + 0.35 * pow(max(dot(R, normalize(vec3(0.9, 0.1, -0.35))), 0.0), 60.0);
    vec3 col = refl * F * 1.6 + vec3(0.35, 0.65, 0.6) * edge * 0.4 + vec3(1.0, 0.95, 0.85) * spec * 0.8 * (1.0 - vSide);
    float lap = texture(uGrad, vX).a;
    col += vec3(1.0, 0.82, 0.55) * clamp(-lap * 0.16, 0.0, 0.22) * (1.0 - vSide);
    col += vec3(0.08, 0.13, 0.12) * pow(1.0 - abs(dot(N, V)), 2.0);
    col = col / (1.0 + col * 0.6);
    float alpha = clamp(F * 0.9 + 0.1 + edge * 0.4 + spec * 0.5 + clamp(-lap * 0.1, 0.0, 0.12), 0.0, 0.92);
    o = vec4(pow(col, vec3(0.4545)), alpha);
  }
}`;

const LINE_VS = /* glsl */ `
layout(location=0) in vec3 aPos;
layout(location=1) in float aA;
uniform mat4 uViewProj;
out float vA;
void main() { vA = aA; gl_Position = uViewProj * vec4(aPos, 1.0); }`;
const LINE_FS = /* glsl */ `
in float vA;
uniform vec4 uColor;
out vec4 o;
void main() { o = vec4(uColor.rgb, uColor.a * vA); }`;

function grid(M) {
  const v = new Float32Array((M + 1) * (M + 1) * 2);
  for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) v.set([i / M, j / M], (j * (M + 1) + i) * 2);
  const idx = new Uint32Array(M * M * 6);
  let k = 0;
  for (let j = 0; j < M; j++) {
    for (let i = 0; i < M; i++) {
      const a = j * (M + 1) + i, b = a + 1, c = a + M + 1, d = c + 1;
      idx.set([a, b, d, a, d, c], k);
      k += 6;
    }
  }
  return { v, idx };
}

// 透镜网格：背面起伏面 + 正面 + 四条侧边
function lensMesh(M) {
  const verts = [];
  const idx = [];
  for (const face of [0, 1]) {
    const base = verts.length / 3;
    for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) verts.push(i / M, j / M, face);
    for (let j = 0; j < M; j++) {
      for (let i = 0; i < M; i++) {
        const a = base + j * (M + 1) + i, b = a + 1, c = a + M + 1, d = c + 1;
        if (face) idx.push(a, b, d, a, d, c);
        else idx.push(a, d, b, a, c, d);
      }
    }
  }
  const side = (pts) => {
    for (let i = 0; i < M; i++) {
      const base = verts.length / 3;
      for (const [x, y] of [pts(i / M), pts((i + 1) / M)]) verts.push(x, y, 0, x, y, 1);
      idx.push(base, base + 2, base + 3, base, base + 3, base + 1);
    }
  };
  side((t) => [t, 0]);
  side((t) => [1, t]);
  side((t) => [1 - t, 1]);
  side((t) => [0, 1 - t]);
  return { v: new Float32Array(verts), idx: new Uint32Array(idx) };
}

const quad = (gl, s, z) => {
  const b = buffer(gl, new Float32Array([-s, -s, z, s, -s, z, s, s, z, -s, -s, z, s, s, z, -s, s, z]));
  return vertexArray(gl, [{ loc: 0, buffer: b, size: 3 }]);
};

export function createRenderer(gl, { mesh = 512, fbo = 1024 } = {}) {
  const progs = {
    caustic: program(gl, CAUSTIC_VS, CAUSTIC_FS, 'caustic'),
    blur: program(gl, FULLSCREEN_VS, BLUR_FS, 'blur'),
    paper: program(gl, SURF_VS, PAPER_FS, 'paper'),
    lens: program(gl, LENS_VS, LENS_FS, 'lens'),
    line: program(gl, LINE_VS, LINE_FS, 'line'),
  };
  const gradTex = floatTexture(gl, N, N, null, gl.LINEAR);
  const inkTex = texture(gl, 256, 256);
  const causticA = halfTexture(gl, fbo, fbo);
  const causticB = halfTexture(gl, fbo, fbo);
  const fbA = framebuffer(gl, causticA);
  const fbB = framebuffer(gl, causticB);

  const g = grid(mesh);
  const meshBuf = buffer(gl, g.v);
  const meshIdx = buffer(gl, g.idx, gl.STATIC_DRAW, gl.ELEMENT_ARRAY_BUFFER);
  const meshVao = vertexArray(gl, [{ loc: 0, buffer: meshBuf, size: 2 }], meshIdx);
  const meshCount = g.idx.length;

  const lm = lensMesh(160);
  const lensVao = vertexArray(gl, [{ loc: 0, buffer: buffer(gl, lm.v), size: 3 }], buffer(gl, lm.idx, gl.STATIC_DRAW, gl.ELEMENT_ARRAY_BUFFER));
  const lensCount = lm.idx.length;

  const paperVao = quad(gl, 0.56, 0);
  const tableVao = quad(gl, 2.6, -0.012);

  // 光路示意线
  const RAYS = 15;
  const rayData = new Float32Array(RAYS * RAYS * 4 * 4);
  const rayBuf = buffer(gl, rayData, gl.DYNAMIC_DRAW);
  const rayVao = vertexArray(gl, [
    { loc: 0, buffer: rayBuf, size: 3, stride: 16, offset: 0 },
    { loc: 1, buffer: rayBuf, size: 1, stride: 16, offset: 12 },
  ]);

  let causticDirty = true;
  let field = null;

  return {
    fbo,
    causticFramebuffer: () => fbA,
    setField(data) {
      field = data;
      gl.bindTexture(gl.TEXTURE_2D, gradTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RGBA, gl.FLOAT, data);
      causticDirty = true;
      this.rebuildRays(this.lastD ?? 1);
    },
    setInk(source) {
      gl.bindTexture(gl.TEXTURE_2D, inkTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    },
    invalidate() { causticDirty = true; },
    rebuildRays(d) {
      if (!field) return;
      let k = 0;
      for (let j = 0; j < RAYS; j++) {
        for (let i = 0; i < RAYS; i++) {
          const x = (i + 0.5) / RAYS, y = (j + 0.5) / RAYS;
          const c = (Math.floor(y * N) * N + Math.floor(x * N)) * 4;
          const tx = x + d * field[c] - 0.5, ty = y + d * field[c + 1] - 0.5;
          const z = LENS_Z * (1 - d);
          const focus = Math.min(1, Math.max(0, -field[c + 3]) * 1.4);
          // 太阳 → 透镜
          rayData.set([x - 0.5, y - 0.5, LENS_Z + 0.75, 0.0, x - 0.5, y - 0.5, LENS_Z, 0.35], k);
          k += 8;
          rayData.set([x - 0.5, y - 0.5, LENS_Z, 0.25 + focus * 0.6, tx, ty, Math.max(0, z), 0.3 + focus * 2.2], k);
          k += 8;
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, rayBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, rayData);
    },
    caustics(d, shift = [0, 0]) {
      if (!causticDirty && d === this.lastD) return false;
      if (d !== this.lastD) { this.lastD = d; this.rebuildRays(d); }
      causticDirty = false;
      gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbA);
      gl.viewport(0, 0, fbo, fbo);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      const p = progs.caustic.use();
      p.tex('uGrad', gradTex);
      p.f('uPixelArea', ((1 + 2 * MARGIN) / fbo) ** 2);
      p.f('uShift', shift[0], shift[1]);
      gl.bindVertexArray(meshVao);
      // 色散：玻璃对蓝光折得更厉害
      const disp = [0.985, 1.0, 1.018];
      for (let c = 0; c < 3; c++) {
        gl.colorMask(c === 0, c === 1, c === 2, false);
        p.f('uD', d * disp[c]);
        p.f('uMask', c === 0 ? 1 : 0, c === 1 ? 1 : 0, c === 2 ? 1 : 0);
        gl.drawElements(gl.TRIANGLES, meshCount, gl.UNSIGNED_INT, 0);
      }
      gl.colorMask(true, true, true, true);
      gl.disable(gl.BLEND);
      // 太阳有大小：轻微模糊
      const b = progs.blur.use();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbB);
      b.tex('uTex', causticA);
      b.f('uStep', 0.9 / fbo, 0);
      fullscreen(gl);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbA);
      b.use();
      b.tex('uTex', causticB);
      b.f('uStep', 0, 0.9 / fbo);
      fullscreen(gl);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return true;
    },
    // 主场景
    scene({ viewProj, eye, bench, exposure = 1.0 }) {
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      const ident = m4.identity();
      const p = progs.paper.use();
      p.m('uViewProj', viewProj);
      p.m('uModel', ident);
      p.v('uEye', eye);
      p.f('uExposure', exposure);
      p.tex('uCaustic', causticA);
      p.tex('uInk', inkTex);
      p.f('uKind', 1);
      gl.bindVertexArray(tableVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      p.f('uKind', 0);
      gl.bindVertexArray(paperVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (bench <= 0.01) return;
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      // 光路
      const l = progs.line.use();
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      l.m('uViewProj', viewProj);
      l.f('uColor', 1.0, 0.78, 0.45, 0.13 * bench);
      gl.bindVertexArray(rayVao);
      gl.drawArrays(gl.LINES, 0, RAYS * RAYS * 4);
      // 玻璃
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const g2 = progs.lens.use();
      const model = m4.identity();
      model[14] = LENS_Z;
      g2.m('uViewProj', viewProj);
      g2.m('uModel', model);
      g2.m('uInvModel', m4.invert(model));
      g2.f('uScaleH', RELIEF * EXAG * bench);
      g2.f('uThick', 0.06);
      g2.v('uEye', eye);
      g2.f('uMode', 1);
      g2.tex('uGrad', gradTex);
      gl.bindVertexArray(lensVao);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.FRONT);
      gl.drawElements(gl.TRIANGLES, lensCount, gl.UNSIGNED_INT, 0);
      gl.cullFace(gl.BACK);
      gl.drawElements(gl.TRIANGLES, lensCount, gl.UNSIGNED_INT, 0);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    },
    // 观察片（画中画）
    inset({ rect, yaw, pitch }) {
      const [x, y, w, h] = rect;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x, y, w, h);
      gl.viewport(x, y, w, h);
      gl.clearColor(0.043, 0.037, 0.033, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const cam = insetCamera(yaw, pitch, w / h);
      const g2 = progs.lens.use();
      const model = m4.identity();
      model[10] = -1;              // 镜像：让起伏面朝向观察者
      g2.m('uViewProj', cam.viewProj);
      g2.m('uModel', model);
      g2.m('uInvModel', model);
      g2.f('uScaleH', RELIEF * EXAG);
      g2.f('uThick', 0.17);
      g2.v('uEye', cam.eye);
      g2.f('uMode', 0);
      g2.tex('uGrad', gradTex);
      gl.bindVertexArray(lensVao);
      gl.enable(gl.DEPTH_TEST);
      gl.drawElements(gl.TRIANGLES, lensCount, gl.UNSIGNED_INT, 0);
      gl.disable(gl.SCISSOR_TEST);
    },
  };
}

export function insetCamera(yaw, pitch, aspect) {
  const dist = 2.35;
  const eye = [Math.sin(yaw) * Math.cos(pitch) * dist, -Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist];
  const view = m4.lookAt(eye, [0, 0, 0], [0, 1, 0]);
  const fovy = 2 * Math.atan(0.62 / dist / Math.min(1, aspect));
  const proj = m4.perspective(fovy, aspect, 0.1, 10);
  return { eye, viewProj: m4.multiply(proj, view), fovy, dist, forward: v3.norm(v3.scale(eye, -1)) };
}
