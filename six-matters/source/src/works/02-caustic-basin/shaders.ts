export const BASIN_COMMON_GLSL = `
uniform vec4 uElemPos[4];
uniform int uElemKind[4];

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

// Signed distance & clean analytical 3D optical surface height & gradient for 4 flint-glass elements
vec4 evalGlassElement(vec2 p, int idx) {
  vec4 ep = uElemPos[idx];
  int kind = uElemKind[idx];
  vec2 lp = rot2(-ep.z) * (p - ep.xy) / ep.w;
  float sd = 1.0;
  float h = 0.0;
  vec2 gradLocal = vec2(0.0);

  if (kind == 0) {
    // Clean faceted Equilateral Flint-Glass Prism (planar crystal wedge slope -> pure directional rainbow dispersion, zero swirl!)
    const float k = 1.7320508;
    vec2 q = lp;
    q.x = abs(q.x) - 0.84;
    q.y = q.y + 0.84 / k;
    if (q.x + k * q.y > 0.0) q = vec2(q.x - k * q.y, -k * q.x - q.y) * 0.5;
    q.x -= clamp(q.x, -1.68, 0.0);
    sd = -length(q) * sign(q.y);
    if (sd < 0.0) {
      // Smoothly beveled 2-plane optical wedge prism (deflects light cleanly to one side with crisp RGB dispersion!)
      float bevel = smoothstep(0.0, -0.14, sd);
      h = 0.24 + clamp(-sd * 0.85, 0.0, 0.36);
      // Clean constant planar optical wedge tilt + subtle edge chamfer
      vec2 edgeDir = normalize(lp + vec2(1e-4));
      gradLocal = mix(edgeDir * 0.65, vec2(0.76, 0.18), bevel);
    }
  } else if (kind == 1) {
    // Biconvex Focusing Crown-Glass Lens (smooth spherical cap -> crisp converging caustic focus!)
    float r = length(lp);
    sd = r - 0.78;
    if (sd < 0.0) {
      float t = clamp(1.0 - (r * r) / (0.86 * 0.86), 0.0, 1.0);
      h = 0.14 + 0.38 * sqrt(t);
      gradLocal = -lp * 0.78;
    }
  } else if (kind == 2) {
    // Concave Diverging Optical Block (smooth optical bowl)
    vec2 b = vec2(0.70, 0.52);
    vec2 d = abs(lp) - b;
    sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.14;
    if (sd < 0.0) {
      float r2 = dot(lp, lp);
      h = 0.14 + 0.28 * clamp(r2 / 0.75, 0.0, 1.0);
      gradLocal = lp * 0.76;
    }
  } else {
    // Crystal Fluted Architectural Glass Bar (gentle clear optical ribs, NOT opaque barcode!)
    vec2 b = vec2(0.88, 0.28);
    vec2 d = abs(lp) - b;
    sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.07;
    if (sd < 0.0) {
      h = 0.20 + 0.048 * sin(lp.x * 11.0);
      gradLocal = vec2(cos(lp.x * 11.0) * 0.62, -lp.y * 0.45);
    }
  }

  vec2 gradWorld = rot2(ep.z) * gradLocal;
  return vec4(sd * ep.w, h, gradWorld.x, gradWorld.y);
}
`;

export const WAVE_SIM_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPrevWave;
uniform vec2 uTexel;
uniform vec4 uDrop;
uniform vec4 uWake;
uniform float uDamping;
uniform float uTime;
uniform int uAmbient;

void main() {
  vec4 cur = texture(uPrevWave, vUv);
  float h = cur.r;
  float v = cur.g;

  float hL = texture(uPrevWave, vUv - vec2(uTexel.x, 0.0)).r;
  float hR = texture(uPrevWave, vUv + vec2(uTexel.x, 0.0)).r;
  float hD = texture(uPrevWave, vUv - vec2(0.0, uTexel.y)).r;
  float hU = texture(uPrevWave, vUv + vec2(0.0, uTexel.y)).r;

  float lap = (hL + hR + hD + hU - 4.0 * h);
  v += lap * 0.24;
  v *= uDamping;
  h += v;

  vec2 edge = min(vUv, 1.0 - vUv);
  float wallFade = smoothstep(0.0, 0.04, min(edge.x, edge.y));
  h *= mix(0.90, 1.0, wallFade);
  v *= mix(0.86, 1.0, wallFade);

  if (abs(uDrop.w) > 0.0001) {
    float d = length(vUv - uDrop.xy);
    v += exp(-(d * d) / (uDrop.z * uDrop.z)) * uDrop.w;
  }

  if (abs(uWake.w) > 0.0001) {
    float d = length(vUv - uWake.xy);
    v += exp(-pow((d - uWake.z) / (uWake.z * 0.52), 2.0)) * uWake.w;
  }

  if (uAmbient == 1) {
    vec2 src1 = vec2(0.5 + 0.34 * cos(uTime * 0.40), 0.5 + 0.34 * sin(uTime * 0.34));
    vec2 src2 = vec2(0.5 - 0.30 * sin(uTime * 0.27), 0.5 + 0.30 * cos(uTime * 0.45));
    float d1 = length(vUv - src1);
    float d2 = length(vUv - src2);
    v += exp(-(d1 * d1) / 0.0014) * sin(uTime * 4.8) * 0.0064;
    v += exp(-(d2 * d2) / 0.0014) * cos(uTime * 4.1) * 0.0052;
  }

  h = clamp(h, -1.2, 1.2);
  v = clamp(v, -0.6, 0.6);

  float gx = (hR - hL) * 0.5;
  float gy = (hU - hD) * 0.5;
  fragColor = vec4(h, v, gx, gy);
}
`;

export const CAUSTIC_SPLAT_VS = `#version 300 es
precision highp float;

uniform sampler2D uWaveTex;
uniform int uGridSize;
uniform int uChannel;
uniform vec3 uLightDir;
uniform float uWaterDepth;
` + BASIN_COMMON_GLSL + `

out vec3 vColor;
out float vEnergy;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 computeNormal(vec2 basinP, out bool inGlass, out float glassHeight) {
  vec2 wUv = clamp(basinP * 0.5 + 0.5, 0.004, 0.996);
  vec4 w = texture(uWaveTex, wUv);
  vec2 waterSlope = w.ba * 22.0;

  inGlass = false;
  glassHeight = 0.0;
  vec2 totalSlope = waterSlope;

  for (int i = 0; i < 4; i++) {
    vec4 g = evalGlassElement(basinP, i);
    if (g.x < 0.0) {
      inGlass = true;
      glassHeight = g.y;
      float edgeMask = smoothstep(0.0, -0.025, g.x);
      totalSlope = mix(waterSlope, g.zw * 1.15 + waterSlope * 0.14, edgeMask);
      break;
    }
  }
  return normalize(vec3(-totalSlope.x, 1.0, -totalSlope.y));
}

vec2 traceFloor(vec2 basinP, float iorWater, float iorGlass, out bool hitGlass) {
  float gh;
  vec3 n = computeNormal(basinP, hitGlass, gh);
  vec3 inc = normalize(-uLightDir);
  float ior = hitGlass ? iorGlass : iorWater;
  vec3 refr = refract(inc, n, 1.0 / ior);
  if (length(refr) < 0.001) refr = inc;
  float travelY = uWaterDepth + (hitGlass ? gh * 0.65 : 0.0);
  float t = travelY / max(-refr.y, 0.22);
  return basinP + refr.xz * t;
}

void main() {
  int idx = gl_VertexID;
  int gx = idx % uGridSize;
  int gy = idx / uGridSize;
  vec2 cell = vec2(float(gx), float(gy));
  vec2 jitter = vec2(hash21(cell + 1.3), hash21(cell + 7.9)) - 0.5;
  vec2 basinP = ((cell + 0.5 + jitter * 0.65) / float(uGridSize) * 2.0 - 1.0) * 1.16;

  float iorWater = (uChannel == 0) ? 1.318 : ((uChannel == 1) ? 1.342 : 1.374);
  float iorGlass = (uChannel == 0) ? 1.460 : ((uChannel == 1) ? 1.555 : 1.670);

  bool inGlass;
  vec2 floorP = traceFloor(basinP, iorWater, iorGlass, inGlass);

  // Smoothly cull photons outside basin interior so ZERO straight rectangular border pileup ever occurs!
  float maxEdge = max(abs(floorP.x), abs(floorP.y));
  float borderFade = 1.0 - smoothstep(0.92, 0.995, maxEdge);
  if (borderFade <= 0.001) {
    gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
    gl_PointSize = 0.0;
    vColor = vec3(0.0);
    vEnergy = 0.0;
    return;
  }

  float eps = 2.0 / float(uGridSize);
  bool dummy;
  vec2 floorPx = traceFloor(basinP + vec2(eps, 0.0), iorWater, iorGlass, dummy);
  vec2 floorPy = traceFloor(basinP + vec2(0.0, eps), iorWater, iorGlass, dummy);
  vec2 dX = (floorPx - floorP) / eps;
  vec2 dY = (floorPy - floorP) / eps;
  float area = abs(dX.x * dY.y - dX.y * dY.x);
  float convergence = clamp(1.10 / (area + 0.16), 0.16, 6.2);

  vec3 tint = (uChannel == 0)
    ? vec3(1.15, 0.28, 0.05)
    : ((uChannel == 1) ? vec3(0.20, 1.08, 0.38) : vec3(0.08, 0.44, 1.20));

  vColor = tint;
  float glassBoost = inGlass ? 1.38 : 1.0;
  // Soft overlapping Gaussian splats coalesce into silky ribbons instead of single-pixel confetti!
  vEnergy = pow(convergence, 1.20) * 0.058 * glassBoost * borderFade;

  gl_Position = vec4(floorP, 0.0, 1.0);
  gl_PointSize = clamp(5.2 + (1.0 / (convergence + 0.55)) * 2.2, 4.4, 7.6);
}
`;

export const CAUSTIC_SPLAT_FS = `#version 300 es
precision highp float;

in vec3 vColor;
in float vEnergy;
out vec4 fragColor;

void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r2 = dot(d, d);
  if (r2 > 0.25) discard;
  float kernel = exp(-r2 * 11.5);
  fragColor = vec4(vColor * vEnergy * kernel, 1.0);
}
`;

export const CAUSTIC_BLUR_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uSrc;
uniform vec2 uStep;

void main() {
  // 9-tap separable Gaussian filter merging photon splats into velvety liquid caustic filaments
  vec3 sum = texture(uSrc, vUv).rgb * 0.227027;
  sum += texture(uSrc, vUv + uStep * 1.3846).rgb * 0.316216;
  sum += texture(uSrc, vUv - uStep * 1.3846).rgb * 0.316216;
  sum += texture(uSrc, vUv + uStep * 3.2308).rgb * 0.070270;
  sum += texture(uSrc, vUv - uStep * 3.2308).rgb * 0.070270;
  fragColor = vec4(sum, 1.0);
}
`;

export const BASIN_DISPLAY_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uWaveTex;
uniform sampler2D uCausticTex;
uniform vec2 uResolution;
uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamForward;
uniform float uFovScale;
uniform vec3 uLightDir;
uniform float uWaterDepth;
uniform int uSelectedElem;
uniform float uTime;
` + BASIN_COMMON_GLSL + `

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbmStone(vec2 p) {
  return noise2(p * 8.0) * 0.52 + noise2(p * 24.0) * 0.30 + noise2(p * 64.0) * 0.18;
}

vec3 sampleFloorColor(vec2 floorBasinPos) {
  vec2 fUv = floorBasinPos * 0.5 + 0.5;
  float inside = smoothstep(-0.005, 0.015, fUv.x) * smoothstep(1.005, 0.985, fUv.x) *
                 smoothstep(-0.005, 0.015, fUv.y) * smoothstep(1.005, 0.985, fUv.y);
  if (inside < 0.01) {
    float grain = fbmStone(floorBasinPos * 2.4);
    return vec3(0.024, 0.032, 0.042) * (0.85 + 0.35 * grain);
  }

  float stone = fbmStone(floorBasinPos * 2.8);
  vec2 tileGrid = abs(fract(floorBasinPos * 2.5 + 0.5) - 0.5);
  float seam = smoothstep(0.482, 0.496, max(tileGrid.x, tileGrid.y));
  vec3 stoneAlbedo = mix(vec3(0.072, 0.086, 0.098), vec3(0.125, 0.142, 0.154), stone);
  stoneAlbedo *= (1.0 - seam * 0.45);

  vec3 caust = texture(uCausticTex, clamp(fUv, 0.004, 0.996)).rgb;

  vec2 edgeDist = 1.0 - abs(floorBasinPos);
  float wallAO = smoothstep(0.0, 0.20, min(edgeDist.x, edgeDist.y));

  vec3 absorb = exp(-vec3(0.30, 0.14, 0.10) * uWaterDepth);
  // Silky luminous caustic light filaments playing cleanly across dark carved stone
  vec3 lit = stoneAlbedo * (0.14 + 0.14 * wallAO + caust * 2.45) * absorb;
  lit += caust * vec3(0.48, 0.52, 0.56) * absorb * (0.68 + 0.32 * stone);
  return lit * inside + vec3(0.022, 0.028, 0.036) * (1.0 - inside);
}

void main() {
  vec2 ndc = (gl_FragCoord.xy / uResolution) * 2.0 - 1.0;
  ndc.x *= uResolution.x / uResolution.y;

  vec3 rd = normalize(uCamForward + uCamRight * (ndc.x * uFovScale) + uCamUp * (ndc.y * uFovScale));
  vec3 ro = uCamPos;
  vec3 lightDir = normalize(uLightDir);

  vec3 col = vec3(0.024, 0.030, 0.038);

  if (rd.y < -0.001) {
    float tDeck = (0.048 - ro.y) / rd.y;
    vec3 pDeck = ro + rd * tDeck;
    vec2 ad = abs(pDeck.xz);
    float maxAD = max(ad.x, ad.y);

    if (maxAD >= 1.0) {
      float grain = fbmStone(pDeck.xz * 4.2);
      float outerDrop = 1.0 - smoothstep(1.15, 1.17, maxAD);
      vec3 slate = vec3(0.064, 0.072, 0.082) * (0.86 + 0.28 * grain);
      vec3 table = vec3(0.022, 0.028, 0.035) * (0.90 + 0.20 * grain);
      col = mix(table, slate, outerDrop);
      float innerEdge = smoothstep(1.022, 1.001, maxAD);
      float outerEdge = smoothstep(1.135, 1.152, maxAD) * outerDrop;
      col += vec3(0.24, 0.27, 0.30) * innerEdge * 0.55 - vec3(0.03) * outerEdge;
    } else {
      float tWater = (0.0 - ro.y) / rd.y;
      vec3 pWater = ro + rd * tWater;

      if (max(abs(pWater.x), abs(pWater.z)) > 1.0) {
        float grain = fbmStone(pWater.xz * 4.5);
        col = vec3(0.038, 0.046, 0.055) * (0.85 + 0.3 * grain);
      } else {
        vec2 wUv = pWater.xz * 0.5 + 0.5;
        vec4 wave = texture(uWaveTex, wUv);
        vec3 waterN = normalize(vec3(-wave.b * 18.0, 1.0, -wave.a * 18.0));

        int hitGlassIdx = -1;
        vec4 hitGlassData = vec4(1.0);
        float tGlass = (0.064 - ro.y) / rd.y;
        vec3 pGlass = ro + rd * tGlass;
        for (int i = 0; i < 4; i++) {
          vec4 g = evalGlassElement(pGlass.xz, i);
          if (g.x < 0.0) {
            hitGlassIdx = i;
            hitGlassData = g;
            break;
          }
        }

        if (hitGlassIdx >= 0) {
          // Ultra-clear museum optical flint glass: subtle physical RGB floor warp + delicate Fresnel edge (no pasted white dots!)
          vec3 gNorm = normalize(vec3(-hitGlassData.z * 0.58, 1.0, -hitGlassData.w * 0.58));
          vec3 rR = refract(rd, gNorm, 1.0 / 1.48);
          vec3 rG = refract(rd, gNorm, 1.0 / 1.54);
          vec3 rB = refract(rd, gNorm, 1.0 / 1.60);

          float dTotal = uWaterDepth + 0.064;
          vec2 fR = pGlass.xz + rR.xz * (dTotal / max(-rR.y, 0.24));
          vec2 fG = pGlass.xz + rG.xz * (dTotal / max(-rG.y, 0.24));
          vec2 fB = pGlass.xz + rB.xz * (dTotal / max(-rB.y, 0.24));

          vec3 underCol = vec3(
            sampleFloorColor(fR).r,
            sampleFloorColor(fG).g,
            sampleFloorColor(fB).b
          );

          float ndv = max(dot(gNorm, -rd), 0.0);
          float fresnel = pow(1.0 - ndv, 4.0);
          float thinBevel = smoothstep(-0.013, -0.001, hitGlassData.x);
          float darkWall = smoothstep(-0.026, -0.011, hitGlassData.x) * (1.0 - thinBevel);
          vec3 halfV = normalize(lightDir - rd);
          float spec = pow(max(dot(gNorm, halfV), 0.0), 260.0);

          // Cool clear crown-glass attenuation with delicate crisp rim reflection
          col = underCol * vec3(0.88, 0.97, 1.05) * (1.0 - darkWall * 0.42);
          col += vec3(0.42, 0.68, 0.84) * fresnel * 0.24;
          vec3 edgeTint = (hitGlassIdx == uSelectedElem) ? vec3(1.0, 0.88, 0.60) : vec3(0.72, 0.86, 0.95);
          col += edgeTint * thinBevel * (hitGlassIdx == uSelectedElem ? 0.62 : 0.30);
          col += vec3(1.0, 0.99, 0.94) * spec * 0.85;
        } else {
          vec3 refr = refract(rd, waterN, 1.0 / 1.333);
          float tFloor = uWaterDepth / max(-refr.y, 0.2);
          vec2 floorPos = pWater.xz + refr.xz * tFloor;
          vec3 floorCol = sampleFloorColor(floorPos);

          float ndv = max(dot(waterN, -rd), 0.0);
          float fresnel = 0.025 + 0.30 * pow(1.0 - ndv, 4.2);
          vec3 reflDir = reflect(rd, waterN);
          vec3 envRefl = mix(vec3(0.02, 0.035, 0.05), vec3(0.10, 0.14, 0.19), smoothstep(0.0, 0.8, reflDir.y));
          vec3 halfV = normalize(lightDir - rd);
          float spec = pow(max(dot(waterN, halfV), 0.0), 220.0);

          col = mix(floorCol, envRefl, fresnel) + vec3(1.0, 0.97, 0.90) * spec * 0.65;
        }
      }
    }
  }

  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}
`;
