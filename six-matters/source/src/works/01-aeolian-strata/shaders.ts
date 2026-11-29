export const AEOLIAN_FS = `#version 300 es
precision highp float;
precision highp sampler3D;

in vec2 vUv;
out vec4 fragColor;

uniform sampler3D uVolume;
uniform vec2 uResolution;
uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamForward;
uniform float uFovScale;
uniform float uTime;
uniform int uFormation;
uniform vec3 uSunDir;
uniform vec3 uJetOrigin;
uniform vec3 uJetHit;
uniform float uJetActive;
uniform float uJetRadius;
uniform int uQuality; // 0 = mobile/low, 1 = high

const vec3 BOX_MIN = vec3(-1.0, -1.25, -1.0);
const vec3 BOX_MAX = vec3(1.0, 1.25, 1.0);
const float PLINTH_Y = -1.14;

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i + vec3(0,0,0)), hash13(i + vec3(1,0,0)), f.x),
        mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x),
        mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

float sampleVol(vec3 p) {
  vec3 uvw = (p - BOX_MIN) / (BOX_MAX - BOX_MIN);
  if (any(lessThan(uvw, vec3(0.002))) || any(greaterThan(uvw, vec3(0.998)))) return 0.0;
  return texture(uVolume, uvw).r;
}

float strataCoord(vec3 p) {
  float warp = sin(p.x * 2.1 + p.z * 1.4) * 0.065 + cos(p.z * 2.7 - p.x * 1.8) * 0.045;
  if (uFormation == 0) {
    return p.y * 3.8 + warp * 2.4;
  }
  if (uFormation == 1) {
    return (p.y * 0.84 + p.x * 0.54 - p.z * 0.18) * 4.4 + warp * 2.1;
  }
  float fold = sin(p.x * 1.9 + cos(p.z * 2.1) * 0.8) * 0.32;
  return (p.y + fold) * 4.6 + warp * 1.8;
}

float rockHardness(vec3 p) {
  float s = strataCoord(p);
  if (uFormation == 2) {
    float ridge = abs(sin(s * 1.85));
    return ridge > 0.72 ? 0.94 : 0.16 + 0.34 * ridge;
  }
  float combined = sin(s * 2.45) + sin(s * 6.3 + 1.15) * 0.45 + cos(s * 12.1 - 0.5) * 0.2;
  float t = clamp(0.5 + 0.38 * combined, 0.0, 1.0);
  return 0.14 + 0.84 * pow(t, 1.55);
}

vec3 rockAlbedo(vec3 p, float hardness, float grain) {
  float s = strataCoord(p);
  float fineBand = 0.5 + 0.5 * sin(s * 16.0 + grain * 2.0);
  vec3 col;
  if (uFormation == 0) {
    // Richer Yardang sandstone ochre, warm sienna, pale chalk & ironstone mineral contrast
    vec3 chalk = vec3(0.88, 0.83, 0.74);
    vec3 ochre = vec3(0.76, 0.54, 0.34);
    vec3 iron  = vec3(0.50, 0.26, 0.18);
    vec3 shale = vec3(0.30, 0.28, 0.29);
    col = mix(chalk, ochre, smoothstep(0.16, 0.52, hardness));
    col = mix(col, iron, smoothstep(0.50, 0.82, hardness) * (0.72 + 0.28 * sin(s * 3.1)));
    col = mix(col, shale, smoothstep(0.84, 0.97, hardness));
  } else if (uFormation == 1) {
    // Tilted Danxia terracotta, cream calcite & crimson ironstone
    vec3 cream = vec3(0.89, 0.84, 0.76);
    vec3 sand  = vec3(0.79, 0.54, 0.38);
    vec3 terra = vec3(0.60, 0.27, 0.20);
    vec3 umber = vec3(0.33, 0.21, 0.19);
    col = mix(cream, sand, smoothstep(0.20, 0.52, hardness));
    col = mix(col, terra, smoothstep(0.48, 0.80, hardness));
    col = mix(col, umber, smoothstep(0.82, 0.96, hardness));
  } else {
    // Basalt Interbed: pale volcanic tuff with razor-dark basalt slabs
    vec3 tuff   = vec3(0.83, 0.80, 0.75);
    vec3 ash    = vec3(0.68, 0.65, 0.60);
    vec3 basalt = vec3(0.21, 0.22, 0.24);
    col = mix(tuff, ash, smoothstep(0.2, 0.55, hardness));
    col = mix(col, basalt, smoothstep(0.68, 0.88, hardness));
  }
  col *= (0.91 + 0.13 * fineBand);
  col *= (0.93 + 0.12 * grain);
  return col;
}

vec2 intersectBox(vec3 ro, vec3 rd, vec3 bmin, vec3 bmax) {
  vec3 inv = 1.0 / (rd + sign(rd) * 1e-6);
  vec3 t0 = (bmin - ro) * inv;
  vec3 t1 = (bmax - ro) * inv;
  vec3 tmin = min(t0, t1);
  vec3 tmax = max(t0, t1);
  float tn = max(max(tmin.x, tmin.y), tmin.z);
  float tf = min(min(tmax.x, tmax.y), tmax.z);
  return vec2(tn, tf);
}

vec3 calcNormal(vec3 p) {
  const float e = 0.014;
  vec3 g = vec3(
    sampleVol(p - vec3(e,0,0)) - sampleVol(p + vec3(e,0,0)),
    sampleVol(p - vec3(0,e,0)) - sampleVol(p + vec3(0,e,0)),
    sampleVol(p - vec3(0,0,e)) - sampleVol(p + vec3(0,0,e))
  );
  float len = length(g);
  return len > 1e-5 ? g / len : vec3(0.0, 1.0, 0.0);
}

float marchShadow(vec3 ro, vec3 rd) {
  vec2 box = intersectBox(ro, rd, BOX_MIN, BOX_MAX);
  if (box.y < max(box.x, 0.02)) return 1.0;
  float t = max(box.x, 0.028);
  float tEnd = min(box.y, 3.6);
  float stepLen = uQuality == 1 ? 0.024 : 0.038;
  float occ = 1.0;
  for (int i = 0; i < 84; i++) {
    if (t > tEnd) break;
    float d = sampleVol(ro + rd * t);
    if (d > 0.5) return 0.08;
    occ = min(occ, 1.0 - smoothstep(0.30, 0.5, d) * 0.90);
    t += stepLen;
  }
  return clamp(occ, 0.09, 1.0);
}

float calcAO(vec3 p, vec3 n) {
  float occ = 0.0;
  occ += sampleVol(p + n * 0.045) * 0.52;
  occ += sampleVol(p + n * 0.11) * 0.42;
  occ += sampleVol(p + n * 0.22) * 0.32;
  occ += sampleVol(p + vec3(0.0, 0.14, 0.0)) * 0.24;
  return clamp(1.0 - occ * 1.12, 0.14, 1.0);
}

vec3 galleryBackdrop(vec3 rd) {
  // Warm limestone plaster museum backdrop (lower luminance than blown white so sunlit top rock edge separates crisply!)
  float h = clamp(rd.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 low = vec3(0.68, 0.64, 0.58);
  vec3 mid = vec3(0.77, 0.74, 0.69);
  vec3 high = vec3(0.84, 0.81, 0.76);
  vec3 sky = mix(low, mid, smoothstep(0.25, 0.58, h));
  sky = mix(sky, high, smoothstep(0.58, 0.92, h));
  float sunAmt = max(dot(rd, normalize(uSunDir)), 0.0);
  sky += vec3(0.055, 0.044, 0.028) * pow(sunAmt, 5.0);
  return sky;
}

void main() {
  vec2 ndc = (gl_FragCoord.xy / uResolution) * 2.0 - 1.0;
  ndc.x *= uResolution.x / uResolution.y;

  vec3 rd = normalize(uCamForward + uCamRight * (ndc.x * uFovScale) + uCamUp * (ndc.y * uFovScale));
  vec3 ro = uCamPos;
  vec3 sunDir = normalize(uSunDir);

  vec3 col = galleryBackdrop(rd);

  // Intersect ground museum gallery floor / travertine plinth
  float floorT = 1e9;
  if (rd.y < -0.001) {
    float tFloor = (PLINTH_Y - ro.y) / rd.y;
    if (tFloor > 0.0) {
      floorT = tFloor;
      vec3 fp = ro + rd * tFloor;
      float r2 = dot(fp.xz, fp.xz);
      float plinthMask = 1.0 - smoothstep(1.34, 1.38, sqrt(r2));
      float plinthRing = smoothstep(1.30, 1.335, sqrt(r2)) * (1.0 - smoothstep(1.345, 1.375, sqrt(r2)));
      // Crisp museum travertine floor & grounded cast shadow
      float gFloor = noise3(vec3(fp.xz * 12.0, 1.2)) * 0.045;
      vec3 floorBase = mix(vec3(0.73, 0.695, 0.64), vec3(0.66, 0.62, 0.565), plinthMask) - gFloor;
      floorBase -= vec3(0.07) * plinthRing;

      // Real raymarched cast shadow of the carved 3D monolith (sunlight shines straight through carved holes!)
      float sh = marchShadow(fp + vec3(0.0, 0.015, 0.0), sunDir);
      float baseD = sampleVol(vec3(fp.x, -1.06, fp.z));
      float contactAO = 1.0 - smoothstep(0.12, 0.62, baseD) * 0.58;
      vec3 litFloor = floorBase * (0.46 + 0.58 * sh) * contactAO;

      float fog = 1.0 - exp(-0.020 * tFloor * tFloor);
      col = mix(litFloor, col, clamp(fog, 0.0, 1.0));
    }
  }

  // Raymarch the 3D volumetric rock monolith
  vec2 box = intersectBox(ro, rd, BOX_MIN, BOX_MAX);
  float rockT = 1e9;
  if (box.y > max(box.x, 0.0)) {
    float tStart = max(box.x, 0.005);
    float tEnd = min(box.y, floorT);
    float stepSize = uQuality == 1 ? 0.012 : 0.018;
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    float t = tStart + jitter * stepSize;
    float prevT = tStart;
    bool hit = false;

    for (int i = 0; i < 260; i++) {
      if (t > tEnd) break;
      vec3 p = ro + rd * t;
      float d = sampleVol(p);
      if (d >= 0.5) {
        float a = prevT;
        float b = t;
        for (int k = 0; k < 6; k++) {
          float m = 0.5 * (a + b);
          if (sampleVol(ro + rd * m) >= 0.5) b = m;
          else a = m;
        }
        rockT = 0.5 * (a + b);
        hit = true;
        break;
      }
      prevT = t;
      float boost = d < 0.06 ? 2.1 : (d < 0.24 ? 1.35 : 1.0);
      t += stepSize * boost;
    }

    if (hit) {
      vec3 p = ro + rd * rockT;
      vec3 n = calcNormal(p);
      float hardness = rockHardness(p);
      float grain = noise3(p * 34.0) * 0.55 + noise3(p * 86.0) * 0.30 + noise3(p * 170.0) * 0.15;

      // Freshly carved interior rock retains warm sandstone grit & crisp micro-chisel bump
      float sCoord = strataCoord(p);
      float ledgeBump = cos(sCoord * 16.0) * 0.14 + cos(sCoord * 36.0) * 0.08;
      vec3 microGrad = vec3(
        noise3((p + vec3(0.012, 0.0, 0.0)) * 46.0) - grain,
        noise3((p + vec3(0.0, 0.012, 0.0)) * 46.0) - grain + ledgeBump,
        noise3((p + vec3(0.0, 0.0, 0.012)) * 46.0) - grain
      );
      n = normalize(n + microGrad * 0.52);

      vec3 albedo = rockAlbedo(p, hardness, grain);
      albedo *= (0.86 + 0.20 * smoothstep(0.15, 0.85, hardness));

      float ndl = max(dot(n, sunDir), 0.0);
      float sh = ndl > 0.01 ? marchShadow(p + n * 0.025, sunDir) : 0.09;
      float ao = calcAO(p, n);

      vec3 direct = vec3(1.52, 1.38, 1.18) * ndl * sh;
      vec3 skyFill = vec3(0.28, 0.31, 0.36) * (0.45 + 0.55 * n.y) * ao;
      vec3 plinthBounce = vec3(0.26, 0.21, 0.16) * max(-n.y, 0.0) * ao;
      vec3 hVec = normalize(sunDir - rd);
      float spec = pow(max(dot(n, hVec), 0.0), 34.0) * smoothstep(0.50, 0.94, hardness) * sh * 0.28;

      vec3 rockCol = albedo * (direct + skyFill + plinthBounce) + vec3(1.0, 0.95, 0.88) * spec;

      if (uJetActive > 0.01) {
        float distHit = length(p - uJetHit);
        float ring = smoothstep(uJetRadius * 1.15, uJetRadius * 0.82, distHit) *
                     smoothstep(uJetRadius * 0.62, uJetRadius * 0.88, distHit);
        float core = exp(-distHit * distHit / (uJetRadius * uJetRadius * 0.45));
        rockCol = mix(rockCol, vec3(0.95, 0.82, 0.64), (ring * 0.34 + core * 0.20) * uJetActive);
      }

      col = rockCol;
    }
  }

  // Subtle volumetric air-stream haze cue when actively eroding
  if (uJetActive > 0.01) {
    vec3 seg = uJetHit - uJetOrigin;
    float segLen = max(length(seg), 0.001);
    vec3 segDir = seg / segLen;
    // Closest distance between camera ray and jet ray segment
    vec3 w0 = ro - uJetOrigin;
    float a = 1.0;
    float b = dot(rd, segDir);
    float c = 1.0;
    float d = dot(rd, w0);
    float e = dot(segDir, w0);
    float denom = max(a * c - b * b, 1e-4);
    float sRay = (b * e - c * d) / denom;
    float tSeg = clamp((a * e - b * d) / denom, 0.0, segLen);
    if (sRay > 0.0 && sRay < min(rockT, floorT)) {
      vec3 pRay = ro + rd * sRay;
      vec3 pSeg = uJetOrigin + segDir * tSeg;
      float coneR = mix(0.018, uJetRadius * 0.92, tSeg / segLen);
      float dist = length(pRay - pSeg);
      float streak = 0.6 + 0.4 * sin(tSeg * 24.0 - uTime * 34.0);
      float haze = exp(-(dist * dist) / (coneR * coneR * 0.45)) * smoothstep(0.0, 0.25, tSeg / segLen);
      col = mix(col, vec3(0.95, 0.91, 0.83), haze * 0.22 * streak * uJetActive);
    }
  }

  // Filmic gentle roll-off + sRGB gamma
  col = col / (col + vec3(0.92)) * 1.88;
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}
`;

export const SAND_PARTICLE_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in float aLife;
layout(location = 2) in float aSize;
layout(location = 3) in vec3 aColor;

uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamForward;
uniform float uFovScale;
uniform vec2 uResolution;

out float vLife;
out vec3 vColor;

void main() {
  vec3 rel = aPos - uCamPos;
  float z = dot(rel, uCamForward);
  if (z <= 0.1 || aLife <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vLife = 0.0;
    vColor = aColor;
    return;
  }
  float aspect = uResolution.x / uResolution.y;
  float x = dot(rel, uCamRight) / (z * uFovScale * aspect);
  float y = dot(rel, uCamUp) / (z * uFovScale);
  gl_Position = vec4(x, y, 0.0, 1.0);
  gl_PointSize = clamp((aSize * uResolution.y) / (z * 260.0), 1.5, 9.0);
  vLife = aLife;
  vColor = aColor;
}
`;

export const SAND_PARTICLE_FS = `#version 300 es
precision highp float;

in float vLife;
in vec3 vColor;
out vec4 fragColor;

void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r2 = dot(d, d);
  if (r2 > 0.25) discard;
  float alpha = smoothstep(0.25, 0.02, r2) * smoothstep(0.0, 0.2, vLife) * smoothstep(1.0, 0.45, vLife) * 0.78;
  fragColor = vec4(vColor, alpha);
}
`;
