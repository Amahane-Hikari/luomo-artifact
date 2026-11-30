// 展厅渲染：实例化圆柱（杆、铜套、索）与球节点，石台与地面上的解析软阴影。
import { program, buffer, FULLSCREEN_VS, fullscreen } from '../../shared/gl.js';

const MAX_CAPS = 48;

const LIGHT = /* glsl */ `
const vec3 KEY = normalize(vec3(-0.48, 0.78, 0.4));
uniform int uCapN;
uniform vec4 uCapA[${MAX_CAPS}];
uniform vec4 uCapB[${MAX_CAPS}];
// 沿主光方向对每根胶囊做软阴影
float capsuleShadow(vec3 o, int skip) {
  float lit = 1.0;
  for (int i = 0; i < uCapN; i++) {
    if (i == skip) continue;
    vec3 a = uCapA[i].xyz, b = uCapB[i].xyz;
    float r = uCapA[i].w;
    vec3 ba = b - a, oa = o - a;
    float baba = dot(ba, ba), bard = dot(ba, KEY), baoa = dot(ba, oa), rdoa = dot(KEY, oa);
    float den = baba - bard * bard;
    float s = den > 1e-5 ? clamp((baoa - rdoa * bard) / den, 0.0, 1.0) : 0.0;
    float t = dot(a + ba * s - o, KEY);
    if (t <= 0.02) continue;
    vec3 c = o + KEY * t;
    vec3 q = a + ba * clamp(dot(c - a, ba) / baba, 0.0, 1.0);
    float d = length(c - q);
    float pen = 0.006 + t * 0.05;
    float w = clamp(r * 2.2 / pen, 0.0, 1.0);
    if (r < 0.02) w *= exp(-t * 2.2);
    lit *= 1.0 - w * (1.0 - smoothstep(r - pen * 0.6, r + pen, d));
  }
  return lit;
}
vec3 studio(vec3 d) {
  float up = d.y * 0.5 + 0.5;
  vec3 c = mix(vec3(0.46, 0.39, 0.31), vec3(0.86, 0.87, 0.9), smoothstep(0.18, 0.72, up));
  c *= 0.55 + 0.45 * smoothstep(0.95, 0.3, abs(d.y - 0.1));
  float box = smoothstep(0.82, 0.93, dot(d, KEY));
  c += vec3(3.4, 3.0, 2.55) * box;
  float strip = smoothstep(0.86, 0.9, d.x) * smoothstep(0.55, 0.35, abs(d.y - 0.15));
  c += vec3(1.3, 1.45, 1.7) * strip;
  c += vec3(0.9) * smoothstep(0.93, 0.98, d.y);
  return c;
}
vec3 tone(vec3 c) {
  c = c * (1.0 + c * 0.06) / (1.0 + c * 0.42);
  return pow(clamp(c, 0.0, 1.0), vec3(0.4545));
}
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`;

const BACKDROP = /* glsl */ `
vec3 backdrop(vec2 uv) {
  vec3 top = vec3(0.86, 0.835, 0.79), bottom = vec3(0.76, 0.72, 0.66);
  vec3 c = mix(bottom, top, smoothstep(0.15, 0.85, uv.y));
  return c + vec3(0.05) * smoothstep(0.75, 0.0, length((uv - vec2(0.36, 0.72)) * vec2(1.2, 1.0)));
}
`;

const BG_FS = /* glsl */ `
in vec2 vUv;
out vec4 o;
uniform float uDim;
${BACKDROP}
void main() {
  vec3 c = backdrop(vUv);
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  o = vec4(c * (1.0 - uDim), 1.0);
}`;

const SOLID_VS = /* glsl */ `
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
uniform mat4 uViewProj;
out vec3 vW;
out vec3 vN;
void main() {
  vW = aPos;
  vN = aNormal;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}`;

const GROUND_FS = /* glsl */ `
in vec3 vW;
in vec3 vN;
out vec4 o;
uniform vec3 uEye;
uniform vec2 uRes;
${LIGHT}
${BACKDROP}
void main() {
  vec3 n = normalize(vN);
  vec3 p = vW;
  bool plinth = p.y > -0.61;
  vec3 albedo;
  if (plinth) {
    // 洞石：横向层理与小孔
    float band = noise(vec3(p.x * 1.3, p.y * 26.0 + noise(p * 3.0) * 2.0, p.z * 1.3));
    float top = step(0.9, n.y);
    float band2 = noise(vec3(p.x * 2.2 + noise(p * 2.0) * 1.5, p.y * 3.0, p.z * 14.0));
    float b = mix(band, band2, top);
    float pore = smoothstep(0.8, 0.92, noise(p * vec3(70.0, 160.0, 70.0))) * smoothstep(0.45, 0.7, noise(p * 5.0));
    albedo = vec3(0.70, 0.62, 0.50) * (0.88 + 0.24 * b) - pore * 0.07;
  } else {
    albedo = vec3(0.6, 0.555, 0.49) * (0.96 + 0.08 * noise(p * 9.0));
  }
  float lit = capsuleShadow(p + n * 0.004, -1);
  // 台座自身投在地面上的影子
  if (!plinth) {
    vec3 q = p;
    for (int i = 1; i <= 6; i++) {
      vec3 s = q + KEY * float(i) * 0.12;
      if (s.y < 0.0 && length(s.xz) < 1.15) { lit *= 0.55; break; }
    }
  }
  // 节点附近的接触遮蔽
  float ao = 1.0;
  for (int i = 0; i < uCapN; i++) {
    if (uCapB[i].w < 0.5) continue;
    for (int e = 0; e < 2; e++) {
      vec3 c = e == 0 ? uCapA[i].xyz : uCapB[i].xyz;
      vec3 dv = c - p;
      float d2 = dot(dv, dv);
      if (d2 < 0.3) ao *= 1.0 - 0.45 * max(dot(n, normalize(dv)), 0.0) * 0.006 / (d2 + 0.006);
    }
  }
  if (!plinth) ao *= mix(0.62, 1.0, smoothstep(0.0, 0.5, length(p.xz) - 1.15));
  else if (n.y < 0.5) ao *= mix(0.65, 1.0, smoothstep(-0.62, -0.2, p.y));
  float ndl = max(dot(n, KEY), 0.0);
  vec3 col = albedo * (vec3(1.05, 0.96, 0.82) * 0.95 * ndl * lit + vec3(0.56, 0.58, 0.62) * (0.55 + 0.45 * n.y) * ao + vec3(0.18, 0.14, 0.1) * ao);
  // 与背景融合
  float fade = plinth ? 0.0 : smoothstep(1.5, 4.6, length(p.xz));
  vec3 out3 = tone(col);
  out3 = mix(out3, backdrop(gl_FragCoord.xy / uRes), fade);
  out3 += (hash(vec3(gl_FragCoord.xy, 1.0)) - 0.5) / 255.0;
  o = vec4(out3, 1.0);
}`;

// 分段圆柱：可沿垂直方向做弦的振动位移
const ROD_VS = /* glsl */ `
layout(location=0) in vec3 aPos;      // x,z: 单位圆, y: 0..1 沿长度
layout(location=1) in vec3 iA;
layout(location=2) in vec3 iB;
layout(location=3) in vec4 iP;        // 半径, 材质, 振幅, 相位
layout(location=4) in vec2 iQ;        // 高亮, 胶囊编号
uniform mat4 uViewProj;
uniform float uEnvelope;
out vec3 vW;
out vec3 vN;
out vec3 vAxis;
out float vS;
flat out float vMat;
flat out float vGlow;
flat out int vSkip;
out float vEdge;
void main() {
  vec3 ab = iB - iA;
  float L = length(ab);
  vec3 axis = ab / max(L, 1e-5);
  vec3 side = normalize(abs(axis.y) < 0.95 ? cross(axis, vec3(0, 1, 0)) : cross(axis, vec3(1, 0, 0)));
  vec3 side2 = cross(axis, side);
  vec3 radial = side * aPos.x + side2 * aPos.z;
  float s = aPos.y;
  float belly = sin(3.14159265 * s);
  float r = iP.x;
  vec3 c = iA + ab * s;
  if (uEnvelope > 0.5) r += iP.z * belly;
  else c += side * iP.z * belly * cos(iP.w);
  vec3 w = c + radial * r;
  vW = w;
  vN = radial;
  vAxis = axis;
  vS = s * L;
  vMat = iP.y;
  vGlow = iQ.x;
  vSkip = int(iQ.y);
  vEdge = iP.z;
  gl_Position = uViewProj * vec4(w, 1.0);
}`;

const ROD_FS = /* glsl */ `
in vec3 vW;
in vec3 vN;
in vec3 vAxis;
in float vS;
flat in float vMat;
flat in float vGlow;
flat in int vSkip;
in float vEdge;
out vec4 o;
uniform vec3 uEye;
uniform float uEnvelope;
${LIGHT}
void main() {
  vec3 n = normalize(vN);
  vec3 V = normalize(uEye - vW);
  if (uEnvelope > 0.5) {
    // 振动中的弦：半透明的纺锤影
    float facing = abs(dot(n, V));
    float a = clamp(vEdge * 26.0, 0.0, 0.6) * (0.4 + 0.6 * pow(1.0 - facing, 2.0));
    vec3 col = vec3(0.93, 0.7, 0.36) * (0.8 + 0.5 * vGlow);
    o = vec4(col * a, a);
    return;
  }
  vec3 R = reflect(-V, n);
  float ndv = max(dot(n, V), 0.0);
  float ndl = max(dot(n, KEY), 0.0);
  vec3 H = normalize(V + KEY);
  float lit = vMat < 2.5 ? capsuleShadow(vW + n * 0.01, vSkip) : 1.0;
  vec3 col;
  if (vMat < 0.5) {
    // 朱漆木杆
    float grain = noise(vec3(vS * 3.0, atan(n.z, n.x) * 7.0, vS * 0.7)) * 0.6 + noise(vec3(vS * 26.0, atan(n.z, n.x) * 2.0, 0.0)) * 0.4;
    vec3 base = vec3(0.47, 0.048, 0.022) * (0.82 + 0.34 * grain);
    float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
    col = base * (vec3(1.0, 0.93, 0.82) * 1.25 * ndl * lit + vec3(0.42, 0.42, 0.46) * (0.6 + 0.4 * n.y) + vec3(0.12, 0.07, 0.05) * max(-n.y, 0.0));
    col += studio(R) * F * 0.9 * (0.35 + 0.65 * lit);
    col += vec3(1.0, 0.92, 0.82) * pow(max(dot(n, H), 0.0), 140.0) * 1.6 * lit;
  } else {
    vec3 F0 = vMat < 1.5 ? vec3(0.93, 0.7, 0.38) : vMat < 2.5 ? vec3(0.95, 0.74, 0.44) : vec3(0.55, 0.52, 0.47);
    vec3 F = F0 + (1.0 - F0) * pow(1.0 - ndv, 5.0);
    col = F * studio(R) * (vMat < 1.5 ? 0.62 : 0.55) * (0.5 + 0.5 * lit);
    col += F * pow(max(dot(n, H), 0.0), vMat < 1.5 ? 60.0 : 24.0) * 1.8 * lit;
    col += F0 * 0.12;
    if (vMat > 2.5) col *= 0.62;   // 松弛的弦
  }
  col += vec3(1.0, 0.72, 0.36) * vGlow * 0.9;
  o = vec4(tone(col), 1.0);
}`;

const BALL_VS = /* glsl */ `
layout(location=0) in vec3 aPos;
layout(location=1) in vec4 iC;     // 中心, 半径
layout(location=2) in float iGlow;
uniform mat4 uViewProj;
out vec3 vW;
out vec3 vN;
out float vGlow;
void main() {
  vW = iC.xyz + aPos * iC.w;
  vN = aPos;
  vGlow = iGlow;
  gl_Position = uViewProj * vec4(vW, 1.0);
}`;
const BALL_FS = /* glsl */ `
in vec3 vW;
in vec3 vN;
in float vGlow;
out vec4 o;
uniform vec3 uEye;
${LIGHT}
void main() {
  vec3 n = normalize(vN);
  vec3 V = normalize(uEye - vW);
  float ndv = max(dot(n, V), 0.0);
  vec3 F0 = vec3(0.93, 0.7, 0.38);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - ndv, 5.0);
  float lit = capsuleShadow(vW + n * 0.012, -1);
  vec3 col = F * studio(reflect(-V, n)) * 0.62 * (0.5 + 0.5 * lit) + F0 * 0.1;
  col += F * pow(max(dot(n, normalize(V + KEY)), 0.0), 80.0) * 2.0 * lit;
  col += vec3(1.0, 0.75, 0.4) * vGlow;
  o = vec4(tone(col), 1.0);
}`;

function cylinderMesh(sides, segments) {
  const v = [];
  for (let s = 0; s <= segments; s++) {
    for (let i = 0; i <= sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      v.push(Math.cos(a), s / segments, Math.sin(a));
    }
  }
  const idx = [];
  const row = sides + 1;
  for (let s = 0; s < segments; s++) {
    for (let i = 0; i < sides; i++) {
      const a = s * row + i, b = a + 1, c = a + row, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  return { v: new Float32Array(v), idx: new Uint16Array(idx) };
}

function sphereMesh(n = 20) {
  const v = [], idx = [];
  for (let j = 0; j <= n; j++) {
    const t = (j / n) * Math.PI;
    for (let i = 0; i <= n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2;
      v.push(Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a));
    }
  }
  const row = n * 2 + 1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n * 2; i++) {
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  return { v: new Float32Array(v), idx: new Uint16Array(idx) };
}

function groundMesh() {
  const v = [];
  const push = (p, n) => v.push(...p, ...n);
  const ring = (r0, r1, y, seg = 96) => {
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2, b = ((i + 1) / seg) * Math.PI * 2;
      const p = (r, t) => [r * Math.cos(t), y, r * Math.sin(t)];
      push(p(r0, a), [0, 1, 0]); push(p(r1, b), [0, 1, 0]); push(p(r1, a), [0, 1, 0]);
      push(p(r0, a), [0, 1, 0]); push(p(r0, b), [0, 1, 0]); push(p(r1, b), [0, 1, 0]);
    }
  };
  ring(0, 1.12, 0.0);
  ring(1.14, 9, -0.62);
  // 倒角与侧面
  const seg = 96;
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2, b = ((i + 1) / seg) * Math.PI * 2;
    const n = (t, ny) => { const l = Math.hypot(1, ny); return [Math.cos(t) / l, ny / l, Math.sin(t) / l]; };
    const p = (r, y, t) => [r * Math.cos(t), y, r * Math.sin(t)];
    const band = (r0, y0, ny0, r1, y1, ny1) => {
      push(p(r0, y0, a), n(a, ny0)); push(p(r0, y0, b), n(b, ny0)); push(p(r1, y1, a), n(a, ny1));
      push(p(r1, y1, a), n(a, ny1)); push(p(r0, y0, b), n(b, ny0)); push(p(r1, y1, b), n(b, ny1));
    };
    band(1.12, 0.0, 4, 1.15, -0.025, 0.3);
    band(1.15, -0.025, 0, 1.15, -0.62, 0);
  }
  return new Float32Array(v);
}

export function createScene(gl) {
  const progs = {
    bg: program(gl, FULLSCREEN_VS, BG_FS, 'taut-bg'),
    ground: program(gl, SOLID_VS, GROUND_FS, 'taut-ground'),
    rod: program(gl, ROD_VS, ROD_FS, 'taut-rod'),
    ball: program(gl, BALL_VS, BALL_FS, 'taut-ball'),
  };
  const gm = groundMesh();
  const groundBuf = buffer(gl, gm);
  const groundVao = gl.createVertexArray();
  gl.bindVertexArray(groundVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, groundBuf);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);

  const instanced = (mesh, layout, stride, capacity) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer(gl, mesh.v));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    const inst = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    gl.bufferData(gl.ARRAY_BUFFER, capacity * stride * 4, gl.DYNAMIC_DRAW);
    for (const [loc, size, offset] of layout) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, offset * 4);
      gl.vertexAttribDivisor(loc, 1);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer(gl, mesh.idx, gl.STATIC_DRAW, gl.ELEMENT_ARRAY_BUFFER));
    gl.bindVertexArray(null);
    return { vao, inst, count: mesh.idx.length, stride };
  };

  const rodLayout = [[1, 3, 0], [2, 3, 3], [3, 4, 6], [4, 2, 10]];
  const rods = instanced(cylinderMesh(24, 1), rodLayout, 12, 160);
  const wires = instanced(cylinderMesh(8, 32), rodLayout, 12, 120);
  const balls = instanced(sphereMesh(14), [[1, 4, 0], [2, 1, 4]], 5, 64);

  const capA = new Float32Array(MAX_CAPS * 4);
  const capB = new Float32Array(MAX_CAPS * 4);
  let capN = 0;

  const upload = (target, data) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, target.inst);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
  };
  const setCaps = (p) => {
    p.i('uCapN', capN);
    p.arr('uCapA', capA, 4);
    p.arr('uCapB', capB, 4);
  };

  return {
    // capsules: [{a, b, r, strut}]
    capsules(list) {
      capN = Math.min(MAX_CAPS, list.length);
      for (let i = 0; i < capN; i++) {
        const c = list[i];
        capA.set([...c.a, c.r], i * 4);
        capB.set([...c.b, c.strut ? 1 : 0], i * 4);
      }
    },
    draw({ width, height, viewProj, eye, rodData, rodCount, wireData, wireCount, ballData, ballCount, envelope, dim = 0 }) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      const bg = progs.bg.use();
      bg.f('uDim', dim);
      fullscreen(gl);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);

      const g = progs.ground.use();
      g.f('uRes', width, height);
      g.m('uViewProj', viewProj);
      g.v('uEye', eye);
      setCaps(g);
      gl.bindVertexArray(groundVao);
      gl.drawArrays(gl.TRIANGLES, 0, gm.length / 6);

      upload(rods, rodData.subarray(0, rodCount * 12));
      upload(wires, wireData.subarray(0, wireCount * 12));
      upload(balls, ballData.subarray(0, ballCount * 5));
      const r = progs.rod.use();
      r.m('uViewProj', viewProj);
      r.v('uEye', eye);
      r.f('uEnvelope', 0);
      setCaps(r);
      gl.bindVertexArray(rods.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, rods.count, gl.UNSIGNED_SHORT, 0, rodCount);
      gl.bindVertexArray(wires.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, wires.count, gl.UNSIGNED_SHORT, 0, wireCount);

      const b = progs.ball.use();
      b.m('uViewProj', viewProj);
      b.v('uEye', eye);
      setCaps(b);
      gl.bindVertexArray(balls.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, balls.count, gl.UNSIGNED_SHORT, 0, ballCount);

      if (envelope) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        r.use();
        r.m('uViewProj', viewProj);
        r.v('uEye', eye);
        r.f('uEnvelope', 1);
        gl.bindVertexArray(wires.vao);
        gl.drawElementsInstanced(gl.TRIANGLES, wires.count, gl.UNSIGNED_SHORT, 0, wireCount);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      gl.bindVertexArray(null);
    },
  };
}
