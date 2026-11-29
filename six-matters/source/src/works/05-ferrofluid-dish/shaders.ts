export const FERROFLUID_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform vec3 uCamPos;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamForward;
uniform float uFovScale;
uniform float uTime;
uniform int uPoleCount;
uniform vec4 uPoles[5]; // x, z, signedStrength, rippleEnergy
uniform int uSelectedPole;
uniform float uSurge;
uniform int uQuality;

const float DISH_R = 1.10;
const float RIM_OUTER = 1.24;
const float RIM_TOP = 0.14;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.12);
  return fract(p.x * p.y);
}

// Sharp, gracefully pointed concave Rosensweig peak lattice (NEVER flat-topped!)
float hexSpikeLattice(vec2 p) {
  const vec2 s = vec2(1.0, 1.7320508);
  vec2 h = s * 0.5;
  vec2 a = mod(p, s) - h;
  vec2 b = mod(p - h, s) - h;
  float d2 = min(dot(a, a), dot(b, b));
  // Smooth rounded apex + concave tapered magnetic needle flanks!
  float r = sqrt(d2 + 0.0045);
  return clamp((exp(-r * 3.85) - 0.12) / 0.88, 0.0, 1.0);
}

// Magnetic dipole vector field + explicit like-pole repulsion canyon factor [0 = split canyon, 1 = continuous]
vec3 evalMagneticField(vec2 p, out float canyonMask) {
  vec3 B = vec3(0.0);
  float depth = 0.34;
  for (int i = 0; i < 5; i++) {
    if (i >= uPoleCount) break;
    vec4 pole = uPoles[i];
    vec3 rVec = vec3(p.x - pole.x, depth, p.y - pole.y);
    float r2 = dot(rVec, rVec) + 0.032;
    float r = sqrt(r2);
    float r3 = r2 * r;
    float r5 = r3 * r2;
    float m = pole.z * (1.0 + uSurge * 0.55);
    vec3 bi = (3.0 * rVec * (m * rVec.y) / r5) - vec3(0.0, m / r3, 0.0);
    B += bi;
  }

  // Genuine like-pole repulsion bisector canyon: two same-polarity poles tear open a stark dry metal corridor between them!
  canyonMask = 1.0;
  for (int i = 0; i < 5; i++) {
    if (i >= uPoleCount) break;
    for (int j = i + 1; j < 5; j++) {
      if (j >= uPoleCount) break;
      vec4 pi = uPoles[i];
      vec4 pj = uPoles[j];
      if (pi.z * pj.z > 0.05) {
        vec2 ab = pj.xy - pi.xy;
        float sep = length(ab);
        if (sep > 0.08 && sep < 1.35) {
          vec2 dir = ab / sep;
          vec2 mid = 0.5 * (pi.xy + pj.xy);
          vec2 rel = p - mid;
          // Distance perpendicular to the bisecting canyon wall
          float across = abs(dot(rel, dir));
          float along = abs(dot(rel, vec2(-dir.y, dir.x)));
          // Crisp, unmistakable dry metallic repulsion canyon right down the same-pole midline!
          float canyonHalfW = clamp(sep * 0.36, 0.11, 0.28);
          float alongEnv = exp(-(along * along) / (0.55 + sep * 0.65));
          float proximity = smoothstep(1.45, 0.18, sep);
          float cut = (1.0 - smoothstep(canyonHalfW * 0.45, canyonHalfW * 1.48, across)) * alongEnv * proximity;
          canyonMask *= (1.0 - cut);
        }
      }
    }
  }
  return B;
}

float fluidHOnly(vec2 p) {
  float rDish = length(p);
  float canyonMask;
  vec3 B = evalMagneticField(p, canyonMask);
  float bHoriz = length(B.xz);
  float fieldMag = length(B);

  float magPotential = clamp(fieldMag * 0.064, 0.0, 1.55);
  float wallContain = 1.0 - smoothstep(DISH_R - 0.14, DISH_R, rDish);

  // Smooth magnetic oil mound + opposite-pole arching bridge
  float mound = 0.19 * (1.0 - exp(-magPotential * magPotential * 1.35)) * wallContain;
  float bridge = 0.085 * smoothstep(2.2, 8.2, bHoriz) * wallContain * canyonMask;

  // Sharp tapered Rosensweig needles growing smoothly above critical magnetic field
  float instab = smoothstep(0.20, 0.68, magPotential) * wallContain;
  vec2 fieldDir = bHoriz > 0.05 ? B.xz / bHoriz : vec2(0.0);
  float freq = mix(5.2, 7.2, clamp(magPotential * 0.55, 0.0, 1.0));
  vec2 warpedP = p * freq - fieldDir * (0.24 * instab);
  float sp1 = hexSpikeLattice(warpedP + vec2(0.0, 0.03 * sin(uTime * 1.4)));
  float sp2 = hexSpikeLattice(warpedP * 1.35 + vec2(1.9, -2.1));
  float rawSpike = mix(sp1, max(sp1, sp2 * 0.72), smoothstep(0.65, 1.25, magPotential));

  float shock = 0.0;
  for (int i = 0; i < 5; i++) {
    if (i >= uPoleCount) break;
    float e = uPoles[i].w;
    if (e > 0.005) {
      float dp = length(p - uPoles[i].xy);
      shock += sin(dp * 26.0 - uTime * 14.0) * exp(-dp * 4.0) * e * 0.035;
    }
  }

  float spikeHeight = pow(rawSpike, 1.35) * instab * (0.20 + 0.22 * clamp(magPotential, 0.0, 1.35));
  float baseOil = 0.018 * smoothstep(0.08, 0.36, magPotential) * wallContain;

  float h = (baseOil + mound + bridge + spikeHeight + shock * wallContain) * pow(clamp(canyonMask, 0.0, 1.0), 1.65);
  // Carve stark dry steel corridor cleanly when like poles oppose
  h -= (1.0 - canyonMask) * 0.095;
  return h > 0.016 ? h : 0.0;
}

vec3 fluidNormal(vec2 p) {
  float e = 0.004;
  float hL = fluidHOnly(p - vec2(e, 0.0));
  float hR = fluidHOnly(p + vec2(e, 0.0));
  float hD = fluidHOnly(p - vec2(0.0, e));
  float hU = fluidHOnly(p + vec2(0.0, e));
  return normalize(vec3(hL - hR, 2.0 * e, hD - hU));
}

// High-contrast precision photography studio softboxes (deep black studio dark-field + razor-sharp white overhead strips!)
vec3 sampleLiquidStudioEnv(vec3 r) {
  vec3 dir = normalize(r);
  float up = clamp(dir.y, 0.0, 1.0);
  // True dark-field studio backdrop so non-specular obsidian ferrofluid stays JET BLACK!
  vec3 env = mix(vec3(0.008, 0.010, 0.014), vec3(0.042, 0.050, 0.062), pow(up, 1.2));

  if (dir.y > 0.08) {
    vec2 ceilP = dir.xz / dir.y;
    // Softly feathered architectural diffusers (eliminates harsh thin white bubble-ring artifacts around spike bases!)
    float s1x = smoothstep(0.46, 0.12, abs(ceilP.x - 0.56));
    float s1z = smoothstep(1.55, 0.95, abs(ceilP.y));
    env += vec3(1.68, 1.66, 1.62) * s1x * s1z * smoothstep(0.08, 0.34, dir.y);

    float s2x = smoothstep(0.38, 0.08, abs(ceilP.x + 0.66));
    float s2z = smoothstep(1.38, 0.85, abs(ceilP.y + 0.12));
    env += vec3(1.24, 1.36, 1.52) * s2x * s2z * smoothstep(0.08, 0.34, dir.y);
  }
  float horizon = exp(-abs(dir.y - 0.08) * 10.0);
  env += vec3(0.11, 0.14, 0.18) * horizon;
  return env;
}

vec3 shadeBrushedSteel(vec3 p, vec3 n, vec3 v, float tintScale) {
  float ang = atan(p.z, p.x);
  float r = length(p.xz);
  float brush = 0.95 + 0.05 * sin(r * 190.0) + 0.025 * sin(ang * 44.0 + r * 35.0);
  vec3 refl = reflect(-v, n);
  vec3 env = sampleLiquidStudioEnv(refl) * 0.55 + vec3(0.32, 0.35, 0.39);
  vec3 base = vec3(0.68, 0.71, 0.76) * brush * tintScale;
  float fres = 0.30 + 0.70 * pow(1.0 - max(dot(n, v), 0.0), 3.6);
  return mix(base * 0.72, env * base, fres * 0.65);
}

void main() {
  vec2 ndc = (gl_FragCoord.xy / uResolution) * 2.0 - 1.0;
  ndc.x *= uResolution.x / uResolution.y;

  vec3 rd = normalize(uCamForward + uCamRight * (ndc.x * uFovScale) + uCamUp * (ndc.y * uFovScale));
  vec3 ro = uCamPos;
  vec3 viewDir = -rd;

  vec3 bg = mix(vec3(0.79, 0.81, 0.84), vec3(0.89, 0.91, 0.93), clamp(vUv.y, 0.0, 1.0));
  vec3 col = bg;

  // 1. Always shade laboratory bench & recessed inner brushed-steel dish floor cleanly first (100% eliminates floor Z-fighting!)
  float tDeck = (rd.y < -0.001) ? (-ro.y / rd.y) : -1.0;
  if (tDeck > 0.0) {
    vec3 dp = ro + rd * tDeck;
    float r = length(dp.xz);

    if (r < DISH_R) {
      // Satin brushed stainless inner dish bottom (clearly visible in dry repulsion canyon!)
      float rimShadow = 1.0 - smoothstep(DISH_R - 0.24, DISH_R, r) * 0.45;
      col = shadeBrushedSteel(dp, vec3(0.0, 1.0, 0.0), viewDir, 0.82) * rimShadow;
    } else {
      float grain = (hash21(floor(dp.xz * 220.0)) - 0.5) * 0.012;
      vec3 bench = vec3(0.81, 0.83, 0.86) + grain;

      float ring1 = smoothstep(0.006, 0.0015, abs(r - 1.42));
      float ring2 = smoothstep(0.004, 0.001, abs(r - 1.62));
      float ang = atan(dp.z, dp.x);
      float ticks = smoothstep(0.965, 0.995, cos(ang * 36.0)) * smoothstep(1.34, 1.36, r) * (1.0 - smoothstep(1.42, 1.44, r));
      bench = mix(bench, vec3(0.42, 0.46, 0.52), max(max(ring1 * 0.45, ring2 * 0.25), ticks * 0.55));

      float dishShadow = exp(-max(0.0, r - RIM_OUTER) * 7.5) * 0.36;
      bench *= (1.0 - dishShadow);

      float fog = 1.0 - exp(-0.016 * tDeck * tDeck);
      col = mix(bench, bg, clamp(fog, 0.0, 1.0));
    }
  }

  // 2. Machined raised stainless rim top & beveled outer wall
  float tRimTop = (rd.y < -0.001) ? ((RIM_TOP - ro.y) / rd.y) : -1.0;
  if (tRimTop > 0.0) {
    vec3 rp = ro + rd * tRimTop;
    float rr = length(rp.xz);
    if (rr >= DISH_R && rr <= RIM_OUTER) {
      vec2 radDir = rp.xz / max(rr, 1e-4);
      float innerBevel = smoothstep(DISH_R + 0.028, DISH_R, rr);
      float outerBevel = smoothstep(RIM_OUTER - 0.028, RIM_OUTER, rr);
      vec3 rimN = normalize(vec3(radDir.x * (outerBevel - innerBevel) * 0.62, 1.0, radDir.y * (outerBevel - innerBevel) * 0.62));
      col = shadeBrushedSteel(rp, rimN, viewDir, 1.02);
    }
  }

  {
    float a = dot(rd.xz, rd.xz);
    float b = 2.0 * dot(ro.xz, rd.xz);
    float c = dot(ro.xz, ro.xz) - RIM_OUTER * RIM_OUTER;
    float disc = b * b - 4.0 * a * c;
    if (disc > 0.0 && a > 1e-6) {
      float tWall = (-b - sqrt(disc)) / (2.0 * a);
      if (tWall > 0.0 && (tDeck < 0.0 || tWall < tDeck)) {
        vec3 wp = ro + rd * tWall;
        if (wp.y >= 0.0 && wp.y <= RIM_TOP) {
          vec3 wn = normalize(vec3(wp.x, 0.08, wp.z));
          col = shadeBrushedSteel(wp, wn, viewDir, 0.92) * (0.70 + 0.30 * (wp.y / RIM_TOP));
        }
      }
    }
  }

  // 3. Inner stainless vertical cylinder wall & Raymarched Jet-Black Ferrofluid (bounding ceiling y = 0.95 -> ZERO clipped tips!)
  if (rd.y < -0.001) {
    float tTop = (0.95 - ro.y) / rd.y;
    float tBot = (0.005 - ro.y) / rd.y;
    float tStart = max(0.01, min(tTop, tBot));
    float tEnd = max(tTop, tBot);

    if (tEnd > tStart) {
      float stepSize = uQuality == 1 ? 0.009 : 0.014;
      float t = tStart;
      float prevT = tStart;
      bool hitFluid = false;
      bool hitInnerWall = false;
      vec3 hitPos = vec3(0.0);

      for (int i = 0; i < 165; i++) {
        if (t > tEnd) break;
        vec3 p = ro + rd * t;
        float r = length(p.xz);
        if (r < DISH_R) {
          float h = fluidHOnly(p.xz);
          if (h > 0.014 && p.y <= h) {
            float a = prevT;
            float b = t;
            for (int k = 0; k < 6; k++) {
              float m = 0.5 * (a + b);
              vec3 mp = ro + rd * m;
              float mh = fluidHOnly(mp.xz);
              if (length(mp.xz) < DISH_R && mh > 0.014 && mp.y <= mh) b = m;
              else a = m;
            }
            hitPos = ro + rd * (0.5 * (a + b));
            hitFluid = true;
            break;
          }
          float gap = p.y - h;
          prevT = t;
          t += max(stepSize * 0.42, min(stepSize * 2.4, gap * 0.34));
        } else {
          if (p.y <= RIM_TOP && p.y >= 0.0 && length((ro + rd * prevT).xz) < DISH_R) {
            hitInnerWall = true;
            hitPos = p;
            break;
          }
          prevT = t;
          t += stepSize * 1.4;
        }
      }

      if (hitFluid && length(hitPos.xz) < DISH_R) {
        float hHit = fluidHOnly(hitPos.xz);
        vec3 n = fluidNormal(hitPos.xz);
        vec3 refl = reflect(rd, n);
        vec3 env = sampleLiquidStudioEnv(refl);

        // True obsidian jet-black liquid mercury oil shading
        float ndv = max(dot(n, viewDir), 0.0);
        float fres = 0.045 + 0.955 * pow(1.0 - ndv, 4.6);
        float valleyAO = clamp(0.22 + hHit * 2.4, 0.20, 1.0);
        float rimAO = 1.0 - smoothstep(DISH_R - 0.12, DISH_R, length(hitPos.xz)) * 0.5;

        vec3 oilBase = vec3(0.006, 0.007, 0.010);
        vec3 specRefl = env * (0.14 + 0.92 * fres) * valleyAO * rimAO;

        // Razor-sharp studio pinpoint reflection sliding down glossy obsidian spike ridges
        vec3 keyL = normalize(vec3(0.42, 0.92, 0.24));
        vec3 hVec = normalize(keyL + viewDir);
        float pinpoint = pow(max(dot(n, hVec), 0.0), 260.0) * 1.85;

        col = oilBase + specRefl + vec3(0.98, 0.99, 1.0) * pinpoint;
      } else if (hitInnerWall) {
        vec3 inN = normalize(vec3(-hitPos.x, 0.10, -hitPos.z));
        col = shadeBrushedSteel(hitPos, inN, viewDir, 0.72) * (0.55 + 0.45 * (hitPos.y / RIM_TOP));
      }
    }
  }

  // Crisp subtle N (vermilion) / S (cobalt) magnetic pole reticle overlays on floor plane
  if (tDeck > 0.0) {
    vec3 dp = ro + rd * tDeck;
    for (int i = 0; i < 5; i++) {
      if (i >= uPoleCount) break;
      vec4 pole = uPoles[i];
      float d = length(dp.xz - pole.xy);
      float ringR = (i == uSelectedPole) ? 0.14 : 0.11;
      float ring = smoothstep(0.010, 0.002, abs(d - ringR));
      float dotC = smoothstep(0.022, 0.010, d);
      vec3 poleCol = (pole.z >= 0.0) ? vec3(0.88, 0.27, 0.21) : vec3(0.20, 0.47, 0.82);
      float vis = (i == uSelectedPole) ? 0.85 : 0.52;
      col = mix(col, poleCol, max(ring, dotC * 0.7) * vis);
    }
  }

  col = (col * (2.35 * col + 0.04)) / (col * (2.28 * col + 0.56) + 0.12);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}
`;
