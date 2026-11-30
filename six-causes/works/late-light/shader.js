// 《迟光》渲染着色器：距离场厅堂 + 逐像素解"延迟时间"。
// 灯的历史以 120 Hz 写入环形纹理（第 0 行位置与强度，第 1 行颜色）。
export const FS = /* glsl */ `
in vec2 vUv;
out vec4 outColor;
uniform vec2 uRes;
uniform vec3 uCamPos, uCamR, uCamU, uCamF;
uniform float uTanFov;
uniform float uC;          // 光速 m/s
uniform float uEye;        // 1：把"物→眼"的路程也算上
uniform float uScan;       // 1：灯速接近或超过光速，逐段扫描多个解
uniform float uVmax;       // 时间窗内灯的最大速度
uniform float uFill;       // 超光速前后给背光面补的间接光，平滑升降
uniform vec2 uFast;        // 高速运动所在的"已过时间"区间
uniform sampler2D uHist;
uniform int uHead;
uniform int uCount;
uniform float uPhase;
uniform int uFlashN;
uniform vec4 uFlashP[12];  // xyz, 已过时间
uniform vec4 uFlashC[12];  // rgb, 能量
uniform vec3 uAmbient;
uniform int uGlyphN;
uniform vec4 uGlyph[4];
uniform vec3 uGlyphC[4];
uniform float uSigma;
uniform int uWaveN;
uniform vec4 uWave[24];   // 超光速时沿灯路留下的子波：xyz, 已过时间
uniform vec3 uWaveC[24];
uniform float uFrame;
uniform float uExposure;

#define RATE 120.0
#define PI 3.14159265

float hash13(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.17, 0.23));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1,0,0)), f.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}
void U(inout vec2 r, float d, float id) { if (d < r.x) r = vec2(d, id); }

vec2 map(vec3 p) {
  float room = min(min(p.y, 7.5 - p.y), min(7.0 - abs(p.x), min(p.z + 23.0, 8.0 - p.z)));
  float niche = max(length(vec2(p.x, p.y - 3.2)) - 2.7, abs(p.z + 23.0) - 0.9);
  vec2 r = vec2(max(room, -niche), 1.0);
  float ax = abs(p.x) - 3.4;
  float k = clamp(floor((-p.z - 2.5) / 3.5 + 0.5), 0.0, 5.0);
  float dz = p.z + 2.5 + 3.5 * k;
  float rr = length(vec2(ax, dz));
  if (rr < 1.2) {
    float a = atan(dz, ax);
    float c10 = cos(a * 10.0);
    float col = max(rr - 0.36 + 0.016 * c10 * c10 * abs(c10), abs(p.y - 3.0) - 2.75);
    col = min(col, sdBox(vec3(ax, p.y - 5.88, dz), vec3(0.55, 0.13, 0.55)));
    col = min(col, sdBox(vec3(ax, p.y - 0.14, dz), vec3(0.52, 0.14, 0.52)));
    U(r, col, 3.0);
  } else {
    U(r, rr - 0.8, 3.0);
  }
  U(r, sdBox(vec3(ax, p.y - 6.27, p.z + 11.25), vec3(0.3, 0.27, 9.4)), 3.0);
  float bz = mod(p.z + 4.25, 3.5) - 1.75;
  U(r, sdBox(vec3(p.x, p.y - 7.36, bz), vec3(7.0, 0.16, 0.2)), 2.0);
  U(r, length(p - vec3(-1.45, 1.43, -7.0)) - 0.78, 4.0);
  U(r, sdBox(p - vec3(-1.45, 0.32, -7.0), vec3(0.55, 0.33, 0.55)), 5.0);
  {
    vec3 q = p - vec3(0.0, 3.55, -10.2);
    q.yz = vec2(0.9131 * q.y - 0.4078 * q.z, 0.4078 * q.y + 0.9131 * q.z);
    U(r, length(vec2(length(q.xy) - 1.55, q.z)) - 0.11, 6.0);
  }
  {
    vec3 q = p - vec3(1.75, 1.65, -12.6);
    float taper = 1.0 - 0.28 * clamp(q.y / 1.65, -1.0, 1.0);
    U(r, sdBox(vec3(q.x / taper, q.y, q.z / taper), vec3(0.34, 1.65, 0.34)) * 0.75, 5.0);
  }
  float st = min(sdBox(p - vec3(0.0, 0.13, -19.0), vec3(2.9, 0.13, 1.5)),
             min(sdBox(p - vec3(0.0, 0.39, -19.5), vec3(2.45, 0.13, 1.0)),
                 sdBox(p - vec3(0.0, 0.65, -20.0), vec3(2.0, 0.13, 0.55))));
  U(r, st, 7.0);
  U(r, length(p - vec3(1.3, 0.36, -4.4)) - 0.36, 8.0);
  return r;
}

vec3 calcNormal(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float e = 0.0018;
  return normalize(k.xyy * map(p + k.xyy * e).x + k.yyx * map(p + k.yyx * e).x +
                   k.yxy * map(p + k.yxy * e).x + k.xxx * map(p + k.xxx * e).x);
}

float march(vec3 ro, vec3 rd, out float id, int steps, float maxT, float t0) {
  float t = t0;
  id = 0.0;
  for (int i = 0; i < steps; i++) {
    vec2 h = map(ro + rd * t);
    if (h.x < 0.0011 * t) { id = h.y; return t; }
    t += h.x * 0.9;
    if (t > maxT) return maxT;
  }
  id = map(ro + rd * t).y;
  return t;
}

float shadow(vec3 ro, vec3 rd, float maxT) {
  float res = 1.0, t = 0.03;
  for (int i = 0; i < 36; i++) {
    float h = map(ro + rd * t).x;
    res = min(res, 10.0 * h / t);
    if (res < 0.008 || t > maxT) break;
    t += clamp(h, 0.035, 1.4);
  }
  res = clamp(res, 0.0, 1.0);
  return res * res * (3.0 - 2.0 * res);
}

float ambientOcclusion(vec3 p, vec3 n) {
  float occ = 0.0, sca = 1.0;
  for (int i = 0; i < 5; i++) {
    float h = 0.02 + 0.11 * float(i);
    occ += (h - map(p + n * h).x) * sca;
    sca *= 0.75;
  }
  return clamp(1.0 - 1.6 * occ, 0.0, 1.0);
}

struct Mat { vec3 albedo; float rough; float spec; float metal; };

Mat material(float id, vec3 p) {
  if (id < 1.5) {
    if (p.y < 0.03) {
      vec2 f = abs(fract(p.xz / 1.4) - 0.5);
      float grout = smoothstep(0.484, 0.497, max(f.x, f.y));
      float v = noise(vec3(p.xz * 1.7, 0.0)) * 0.6 + noise(vec3(p.xz * 7.0, 1.0)) * 0.3;
      float wet = smoothstep(0.38, 0.72, noise(vec3(p.xz * 0.42, 3.0)) * 0.8 + noise(vec3(p.xz * 1.9, 5.0)) * 0.2);
      vec3 a = vec3(0.11, 0.106, 0.102) * (0.65 + 0.6 * v) * (1.0 - 0.55 * grout);
      return Mat(a, mix(0.42, 0.09, wet), mix(0.18, 0.75, wet) * (1.0 - grout), 0.0);
    }
    float v = noise(p * 2.1) * 0.55 + noise(p * 8.3) * 0.25 + noise(p * 31.0) * 0.12;
    return Mat(vec3(0.5, 0.47, 0.43) * (0.78 + 0.36 * v), 0.9, 0.15, 0.0);
  }
  if (id < 2.5) return Mat(vec3(0.2, 0.18, 0.165) * (0.8 + 0.4 * noise(p * 5.0)), 0.7, 0.2, 0.0);
  if (id < 3.5) {
    float v = noise(p * vec3(3.0, 0.9, 3.0)) * 0.6 + noise(p * 14.0) * 0.3;
    return Mat(vec3(0.66, 0.62, 0.55) * (0.82 + 0.26 * v), 0.62, 0.35, 0.0);
  }
  if (id < 4.5) return Mat(vec3(0.82, 0.8, 0.77), 0.5, 0.4, 0.0);
  if (id < 5.5) return Mat(vec3(0.17, 0.155, 0.15) * (0.7 + 0.6 * noise(p * 6.0)), 0.38, 0.6, 0.0);
  if (id < 6.5) return Mat(vec3(0.93, 0.72, 0.42), 0.24, 1.0, 1.0);
  if (id < 7.5) return Mat(vec3(0.36, 0.33, 0.3) * (0.8 + 0.4 * noise(p * 4.0)), 0.55, 0.3, 0.0);
  return Mat(vec3(0.015), 0.08, 1.0, 0.0);
}

vec3 brdf(Mat m, vec3 n, vec3 v, vec3 l) {
  float ndl = max(dot(n, l), 0.0);
  if (ndl <= 0.0) return vec3(0.0);
  vec3 h = normalize(v + l);
  float ndh = max(dot(n, h), 0.0), ndv = max(dot(n, v), 0.05), vdh = max(dot(v, h), 0.0);
  float a = max(m.rough * m.rough, 0.006);
  float a2 = a * a;
  float d = ndh * ndh * (a2 - 1.0) + 1.0;
  float D = a2 / (PI * d * d + 1e-7);
  vec3 F0 = mix(vec3(0.04), m.albedo, m.metal);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - vdh, 5.0);
  float k = a * 0.5;
  float G = 1.0 / ((ndl * (1.0 - k) + k) * (ndv * (1.0 - k) + k));
  vec3 spec = min(D * F * G * 0.25 * m.spec, vec3(12.0));
  vec3 diff = m.albedo * (1.0 - m.metal) / PI;
  return (diff + spec) * ndl;
}

vec3 litBy(vec3 p, vec3 n, vec3 v, Mat m, vec3 L, vec3 col, float I, bool sh) {
  if (I <= 0.0005) return vec3(0.0);
  vec3 l = L - p;
  float d = length(l);
  l /= max(d, 1e-4);
  if (dot(n, l) <= 0.0) return vec3(0.0);
  float s = sh ? shadow(p + n * 0.012, l, d - 0.1) : 1.0;
  float att = 1.0 / (0.55 + 0.055 * d * d);
  return brdf(m, n, v, l) * col * (I * PI * att * s);
}

void lampAt(float age, out vec4 L, out vec3 col) {
  float back = max(age * RATE - uPhase, 0.0);
  int k = int(floor(back));
  float f = back - float(k);
  if (k + 1 >= uCount) {
    L = vec4(texelFetch(uHist, ivec2((uHead - (uCount - 1)) & 4095, 0), 0).xyz, 0.0);
    col = vec3(0.0);
    return;
  }
  int i0 = (uHead - k) & 4095, i1 = (uHead - k - 1) & 4095;
  L = mix(texelFetch(uHist, ivec2(i0, 0), 0), texelFetch(uHist, ivec2(i1, 0), 0), f);
  col = mix(texelFetch(uHist, ivec2(i0, 1), 0).rgb, texelFetch(uHist, ivec2(i1, 1), 0).rgb, f);
}

vec3 lampPosAt(float age) {
  float back = max(age * RATE - uPhase, 0.0);
  int k = int(floor(back));
  float f = back - float(k);
  if (k + 1 >= uCount) return texelFetch(uHist, ivec2((uHead - (uCount - 1)) & 4095, 0), 0).xyz;
  return mix(texelFetch(uHist, ivec2((uHead - k) & 4095, 0), 0).xyz, texelFetch(uHist, ivec2((uHead - k - 1) & 4095, 0), 0).xyz, f);
}

// 超光速时有些表面只收到"灯在它背后那一刻"发出的光（例如灯贴着柱子掠过）。
// 给背光面补一点周围反射来的间接光，让它读作阴影而不是破洞
vec3 fillLight(vec3 p, vec3 n, Mat m, vec3 L, vec3 col, float I) {
  vec3 to = L - p;
  float facing = dot(n, to) / max(length(to), 1e-4);
  float turned = 1.0 - smoothstep(-0.05, 0.45, facing);   // 随表面背转渐入，与直射衔接无缝
  if (uFill <= 0.001 || turned <= 0.0) return vec3(0.0);
  return m.albedo * (1.0 - m.metal) * col * (I * 0.09 * uFill * turned / (0.55 + 0.055 * dot(to, to)));
}

// 灯光：求"此刻抵达这一点的光，是灯在何时何地发出的"
vec3 lampLight(vec3 p, vec3 n, vec3 v, Mat m, float base, bool sh, bool scan) {
  vec4 L; vec3 col;
  if (!scan) {
    float age = base;
    lampAt(age, L, col);
    for (int i = 0; i < 5; i++) {
      age = base + distance(p, L.xyz) / uC;
      lampAt(age, L, col);
    }
    vec4 L2; vec3 c2;
    lampAt(age + 0.025, L2, c2);
    vec3 vel = (L.xyz - L2.xyz) / 0.025;
    float k = abs(1.0 - dot(vel, normalize(p - L.xyz)) / uC);
    return litBy(p, n, v, m, L.xyz, col, L.w, sh) * clamp(1.0 / max(k, 0.3), 0.5, 2.2) + fillLight(p, n, m, L.xyz, col, L.w);
  }
  // F(age) = 传播时间 - 已过时间；每次变号都是一束抵达此处的光。
  // 在时间上做"球步进"：|dF/dage| <= 1 + v/c，故步长取 |F|/(1 + v/c) 不会跨过零点。
  vec3 sum = vec3(0.0);
  float W = min(34.0 / uC + 0.3, float(uCount - 2) / RATE - base);
  float prevA = base;
  float prevF = distance(p, lampPosAt(prevA)) / uC;
  int found = 0;
  for (int i = 0; i < 72; i++) {
    bool fast = prevA > uFast.x - 0.05 && prevA < uFast.y;
    float L = fast ? 1.0 + uVmax / uC : 1.8;
    float stepA = max(abs(prevF) / L, 0.022);
    if (!fast && prevA < uFast.x) stepA = min(stepA, uFast.x - prevA);
    float a = prevA + max(stepA, 0.012);
    if (a - base > W) break;
    float F = distance(p, lampPosAt(a)) / uC - (a - base);
    if ((F <= 0.0) != (prevF <= 0.0)) {
      float s = prevF / (prevF - F);
      float root = mix(prevA, a, s);
      vec4 Lr; vec3 cr;
      lampAt(root, Lr, cr);
      float slope = abs(F - prevF) / (a - prevA);
      float w = clamp(1.0 / max(slope, 0.14), 0.4, 4.8);
      sum += litBy(p, n, v, m, Lr.xyz, cr, Lr.w, sh && found < 2) * w;
      sum += fillLight(p, n, m, Lr.xyz, cr, Lr.w);
      found++;
      if (found >= 3) break;
    }
    prevF = F;
    prevA = a;
  }
  return sum;
}

vec3 flashLight(vec3 p, vec3 n, vec3 v, Mat m, float base, bool sh) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < uFlashN; i++) {
    vec4 P = uFlashP[i];
    vec4 C = uFlashC[i];
    float d = distance(p, P.xyz);
    float x = (P.w - base - d / uC) / uSigma;
    float pulse = exp(-x * x);
    float glow = x > 0.0 ? 0.045 * exp(-x * uSigma / 1.5) : 0.0;
    float e = (pulse * 1.2 + glow) * C.w;
    if (e < 0.004) continue;
    sum += litBy(p, n, v, m, P.xyz, C.rgb, e * 2.6, sh);
  }
  return sum;
}

vec3 fogLamp(vec3 ro, vec3 rd, float t0, float tmax, float jitter) {
  vec3 sum = vec3(0.0);
  const int S = 22;
  float ds = max(tmax - t0, 0.0) / float(S);
  for (int i = 0; i < S; i++) {
    float s = t0 + (float(i) + jitter) * ds;
    vec3 x = ro + rd * s;
    float base = uEye * s / uC;
    vec4 L; vec3 col;
    lampAt(base, L, col);
    float age = base + distance(x, L.xyz) / uC;
    lampAt(age, L, col);
    age = base + distance(x, L.xyz) / uC;
    lampAt(age, L, col);
    vec3 q = x - L.xyz;
    sum += col * L.w * ds * exp(-0.035 * (s - t0)) / (0.16 + dot(q, q));
  }
  return sum * 0.011;
}

// 闪光在雾中的球壳（或"眼见"模式下的椭球壳），与视线解析求交
vec3 fogFlash(vec3 ro, vec3 rd, float t0, float tmax) {
  vec3 sum = vec3(0.0);
  float w = max(uC * uSigma, 0.08);
  for (int i = 0; i < uFlashN; i++) {
    vec4 P = uFlashP[i];
    vec4 C = uFlashC[i];
    float R = uC * P.w;
    if (R > 60.0) continue;
    vec3 oc = ro - P.xyz;
    float b = dot(oc, rd);
    float acc = 0.0;
    if (uEye < 0.5) {
      float h = b * b - (dot(oc, oc) - R * R);
      float grazeLen = sqrt(2.0 * R * w + w * w);
      if (h <= 0.0) {
        float rim = (sqrt(max(dot(oc, oc) - b * b, 0.0)) - R) / w;
        float s = -b;
        if (s > t0 && s < tmax) acc = exp(-rim * rim) * grazeLen;
      } else {
        float sq = sqrt(h);
        float len = min(w * 1.772 / max(sq / max(R, 1e-3), 1e-3), grazeLen);
        float s0 = -b - sq, s1 = -b + sq;
        if (s0 > t0 && s0 < tmax) acc += len;
        if (s1 > t0 && s1 < tmax) acc += len;
      }
    } else {
      float D2 = dot(oc, oc);
      if (R * R > D2) {
        float s = (R * R - D2) / (2.0 * (b + R));
        if (s > t0 && s < tmax) {
          float r = R - s;
          float deriv = abs((s + b) / max(r, 1e-3) + 1.0);
          acc = min(w * 1.772 / max(deriv, 0.15), 4.0 * w);
        }
      }
    }
    sum += C.rgb * C.w * acc / (0.5 + R * R * 0.6) * 0.16;
  }
  return sum;
}

// 惠更斯作图：子波球壳的包络就是马赫锥（只画在雾里，表面光照由时间扫描给出）
vec3 fogWaves(vec3 ro, vec3 rd, float t0, float tmax) {
  vec3 sum = vec3(0.0);
  float w = clamp(uC * 0.05, 0.06, 0.3);
  for (int i = 0; i < uWaveN; i++) {
    float R = uC * uWave[i].w;
    if (R > 28.0 || R < 0.05) continue;
    vec3 oc = ro - uWave[i].xyz;
    float b = dot(oc, rd);
    float h = b * b - (dot(oc, oc) - R * R);
    if (h <= 0.0) continue;
    float sq = sqrt(h);
    float len = min(w * 1.772 / max(sq / R, 0.12), sqrt(2.0 * R * w));
    float hits = (-b - sq > t0 && -b - sq < tmax ? 1.0 : 0.0) + (-b + sq > t0 && -b + sq < tmax ? 1.0 : 0.0);
    sum += uWaveC[i] * hits * len / (1.0 + R * R * 0.12) * 0.015 * exp(-uWave[i].w * 0.45);
  }
  return sum;
}

vec3 glyphs(vec3 ro, vec3 rd, float t0, float tmax) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < uGlyphN; i++) {
    vec3 G = uGlyph[i].xyz;
    float s = dot(G - ro, rd);
    if (s < t0) continue;
    vec3 q = G - ro - rd * s;
    float d2 = dot(q, q);
    float vis = s < tmax + 0.12 ? 1.0 : 0.0;
    float core = smoothstep(0.0105, 0.0065, d2);
    sum += uGlyphC[i] * uGlyph[i].w * vis * (core * 2.4 + 0.0012 / (d2 + 0.004));
  }
  return sum;
}

// 返回 (进入, 离开, 进入面法向分量)。相机高于梁时把屋顶一起揭掉。
vec3 roomBox(vec3 ro, vec3 rd) {
  vec3 t1 = (vec3(-7.0, 0.0, -23.0) - ro) / rd;
  vec3 t2 = (vec3(7.0, ro.y > 6.9 ? 6.9 : 7.5, 8.0) - ro) / rd;
  vec3 a = min(t1, t2), b = max(t1, t2);
  float tn = max(max(a.x, a.y), a.z);
  float perp = tn == a.x ? abs(rd.x) : tn == a.y ? abs(rd.y) : abs(rd.z);
  return vec3(tn, min(min(b.x, b.y), b.z), perp);
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
  vec3 rd = normalize(uCamF + uTanFov * (uv.x * uCamR + uv.y * uCamU));
  vec3 ro = uCamPos;
  // 从厅外看时剖开近侧墙面，像观看一座模型
  vec3 rb = roomBox(ro, rd);
  float tIn = max(rb.x, 0.0);
  bool inside = rb.y > tIn;
  // 让起步点离开进入面足够远，避免贴面误命中
  float lead = tIn > 0.0 ? (0.02 + 0.0025 * tIn) / max(rb.z, 0.04) : 0.02;
  float id = 0.0;
  float t = inside ? march(ro, rd, id, 150, tIn + 48.0, tIn + lead) : 0.0;
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * mod(uFrame, 64.0), vec2(0.06711056, 0.00583715))));
  vec3 col = vec3(0.0);
  if (id > 0.5) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 v = -rd;
    Mat m = material(id, p);
    float base = uEye * t / uC;
    col = lampLight(p, n, v, m, base, true, uScan > 0.5) + flashLight(p, n, v, m, base, true);
    float occ = ambientOcclusion(p, n);
    col += (m.albedo + 0.04 * m.metal) * uAmbient * occ * (0.65 + 0.35 * n.y);
    col *= 0.55 + 0.45 * occ;
    bool floorHit = id < 1.5 && p.y < 0.03;
    if (floorHit || id > 7.5 || (id > 5.5 && id < 6.5)) {
      vec3 rr = reflect(rd, n);
      if (floorHit) rr = normalize(rr + (vec3(noise(vec3(p.xz * 9.0, 0.0)), 0.0, noise(vec3(p.xz * 9.0, 7.0))) - 0.5) * m.rough * 0.25);
      float id2;
      float t2 = march(p + n * 0.012, rr, id2, 48, 28.0, 0.02);
      float F = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
      vec3 weight = id > 5.5 && id < 6.5 ? m.albedo * 0.6 : vec3((F * 0.9 + 0.1) * (floorHit ? m.spec * 1.3 : 1.0));
      if (id2 > 0.5) {
        vec3 p2 = p + rr * t2;
        vec3 n2 = calcNormal(p2);
        Mat m2 = material(id2, p2);
        float base2 = uEye * (t + t2) / uC;
        vec3 c2 = lampLight(p2, n2, -rr, m2, base2, false, false) * 0.75 + flashLight(p2, n2, -rr, m2, base2, false) * 0.6;
        c2 += m2.albedo * uAmbient * 0.7;
        col += c2 * weight;
      }
      col += glyphs(p, rr, 0.0, t2) * weight * 0.35;
    }
  }
  if (inside) {
    col += fogLamp(ro, rd, tIn, min(t, tIn + 32.0), jitter) + fogFlash(ro, rd, tIn, t) + fogWaves(ro, rd, tIn, t);
    col += glyphs(ro, rd, tIn, t);
  } else {
    col = vec3(0.0015, 0.0012, 0.001);
  }
  col = aces(col * uExposure);
  col = pow(col, vec3(0.4545));
  vec2 q = vUv - 0.5;
  col *= 1.0 - dot(q, q) * 0.35;
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uFrame * 0.37) * 43758.5453) - 0.5) / 255.0;
  outColor = vec4(col, 1.0);
}
`;
