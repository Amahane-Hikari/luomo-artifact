export const SPECIMEN_GLSL = `
// 5 physical darkroom specimens on the easel (UV space [-1, 1] x [-1, 1]):
// uSpecPos[i] = vec4(x, y, angle, scale)
// uSpecEnabled[i] = 0 or 1
uniform vec4 uSpecPos[5];
uniform int uSpecEnabled[5];

mat2 rot2d(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}

float noise2d(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

// Returns optical transmittance [0 = opaque shadow, 1 = clear paper, >1 = glass caustic focus!]
// Also returns specimen mask in .y for easel rendering
vec2 evalSpecimenOptics(vec2 p, int idx, float blurRadius) {
  if (uSpecEnabled[idx] == 0) return vec2(1.0, 0.0);
  vec4 sp = uSpecPos[idx];
  vec2 lp = rot2d(-sp.z) * (p - sp.xy) / sp.w;
  float b = max(0.008, blurRadius / sp.w);

  if (idx == 0) {
    // 0: Botanical Fern Frond (central stem + alternating serrated pinnae + translucent veins)
    float stemY = clamp(lp.y, -0.92, 0.92);
    float curveX = sin(lp.y * 2.4) * 0.09;
    float px = lp.x - curveX;
    float stemD = abs(px) - mix(0.022, 0.008, (lp.y + 0.92) / 1.84);
    float stemMask = 1.0 - smoothstep(-b, b, max(stemD, abs(lp.y) - 0.94));

    // Pinnae leaflets along stem
    float env = smoothstep(-0.96, -0.52, lp.y) * smoothstep(0.96, 0.25, lp.y);
    float side = sign(px);
    float freq = 10.5;
    float yLocal = lp.y * freq + side * 0.28;
    float cellY = fract(yLocal) - 0.5;
    float reach = (0.14 + 0.62 * env);
    float tAlong = clamp(abs(px) / max(reach, 0.05), 0.0, 1.0);
    float leafCenterY = tAlong * 0.24;
    float leafHalfW = (0.28 * (1.0 - tAlong * 0.82)) * (0.78 + 0.22 * sin(tAlong * 18.0));
    float leafD = abs(cellY - leafCenterY) - leafHalfW;
    float leafXMask = (1.0 - smoothstep(reach - b, reach + b, abs(px))) * step(0.012, abs(px));
    float leafMask = (1.0 - smoothstep(-b * freq * 0.6, b * freq * 0.6, leafD)) * leafXMask * step(abs(lp.y), 0.90);

    float frond = clamp(max(stemMask, leafMask), 0.0, 1.0);
    // Botanical translucency: thin edges transmit soft light, spine & veins block more
    float vein = 0.08 + 0.28 * (1.0 - smoothstep(0.0, 0.22, abs(cellY - leafCenterY)));
    float trans = mix(1.0, 0.05 + vein * 0.45 * (1.0 - stemMask * 0.8), frond);
    return vec2(trans, frond);
  }

  if (idx == 1) {
    // 1: Ribbed Flint Glass Vial (transparent body, dark thick glass walls, bright refracted focus core!)
    vec2 bodyB = vec2(0.32, 0.62);
    vec2 dBody = abs(lp - vec2(0.0, -0.08)) - bodyB;
    float sdBody = length(max(dBody, 0.0)) + min(max(dBody.x, dBody.y), 0.0) - 0.14;
    vec2 neckB = vec2(0.11, 0.22);
    vec2 dNeck = abs(lp - vec2(0.0, 0.68)) - neckB;
    float sdNeck = length(max(dNeck, 0.0)) + min(max(dNeck.x, dNeck.y), 0.0) - 0.04;
    float sd = min(sdBody, sdNeck);

    float inside = 1.0 - smoothstep(-b, b, sd);
    if (inside < 0.001) return vec2(1.0, 0.0);

    // Thick glass walls block oblique light; fluted glass ribs create bright focal caustics!
    float wallRing = smoothstep(-0.12, -0.02, sd) * inside;
    float ribs = 0.5 + 0.5 * cos(lp.x * 32.0);
    float focusCore = exp(-pow(lp.x * 3.8, 2.0)) * smoothstep(0.45, -0.45, lp.y) * 0.92;
    float causticBand = (0.35 + 0.85 * pow(ribs, 3.0) + focusCore) * (1.0 - wallRing * 0.88);
    float trans = mix(1.0, clamp(causticBand, 0.06, 1.75), inside);
    return vec2(trans, inside);
  }

  if (idx == 2) {
    // 2: Perforated Brass Aperture Ring (crisp opaque metal ring + radial precision holes)
    float r = length(lp);
    float ringD = max(r - 0.68, 0.34 - r);
    // 12 radial circular perforations around the brass ring
    float ang = atan(lp.y, lp.x);
    float sector = 6.2831853 / 12.0;
    float aMod = mod(ang + sector * 0.5, sector) - sector * 0.5;
    vec2 holeP = vec2(cos(aMod) * r - 0.51, sin(aMod) * r);
    float holeD = length(holeP) - 0.068;
    float finalD = max(ringD, -holeD);
    float mask = 1.0 - smoothstep(-b, b, finalD);
    return vec2(mix(1.0, 0.02, mask), mask);
  }

  if (idx == 3) {
    // 3: Crinkled Mica / Quartz Shard (semi-transparent polygonal mineral with refractive facet gradients)
    vec2 q = lp;
    // Irregular pentagonal crystal SDF
    float d = max(
      max(dot(q, normalize(vec2(0.85, 0.52))) - 0.52, dot(q, normalize(vec2(-0.78, 0.62))) - 0.50),
      max(dot(q, normalize(vec2(0.15, -0.98))) - 0.54, dot(q, normalize(vec2(-0.92, -0.38))) - 0.56)
    );
    d = max(d, dot(q, normalize(vec2(0.92, -0.38))) - 0.48);
    float mask = 1.0 - smoothstep(-b, b, d);
    if (mask < 0.001) return vec2(1.0, 0.0);
    float facet = noise2d(lp * 7.5) * 0.65 + 0.35 * sin(lp.x * 11.0 - lp.y * 8.5);
    float crack = smoothstep(0.06, 0.0, abs(sin(lp.x * 5.2 + lp.y * 4.4) - 0.35));
    float trans = mix(1.0, clamp(0.42 + 0.52 * facet + 0.55 * crack, 0.14, 1.55), mask);
    return vec2(trans, mask);
  }

  // 4: Fine Optical Cross-Grating Wire Mesh
  vec2 bBox = vec2(0.58, 0.44);
  vec2 dBox = abs(lp) - bBox;
  float sdBox = length(max(dBox, 0.0)) + min(max(dBox.x, dBox.y), 0.0);
  float frame = smoothstep(-0.055, -0.01, sdBox) * (1.0 - smoothstep(-b, b, sdBox));
  float inMesh = 1.0 - smoothstep(-b, b, sdBox);
  if (inMesh < 0.001) return vec2(1.0, 0.0);
  vec2 grid = abs(fract(lp * 13.0) - 0.5);
  float wire = 1.0 - smoothstep(0.055, 0.055 + b * 12.0, min(grid.x, grid.y));
  float solid = clamp(max(frame, wire * inMesh), 0.0, 1.0);
  return vec2(mix(1.0, 0.09, solid), clamp(max(frame, inMesh * 0.42), 0.0, 1.0));
}

float totalTransmission(vec2 p, float blurRadius) {
  float tr = 1.0;
  for (int i = 0; i < 5; i++) {
    vec2 res = evalSpecimenOptics(p, i, blurRadius);
    tr *= res.x;
  }
  return clamp(tr, 0.015, 2.2);
}
`;

export const EXPOSURE_ACCUM_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPrevExposure;
uniform float uDt;
uniform float uExposing;
uniform float uApertureBlur; // larger f-stop = sharper shadow
uniform vec2 uBeamCenter;
` + SPECIMEN_GLSL + `

void main() {
  float prev = texture(uPrevExposure, vUv).r;
  if (uExposing < 0.5) {
    fragColor = vec4(prev, 0.0, 0.0, 1.0);
    return;
  }
  vec2 p = vUv * 2.0 - 1.0;
  // Subtle enlarger optical vignetting (realistic cosine-fourth condenser falloff)
  float r2 = dot(p - uBeamCenter, p - uBeamCenter);
  float beam = clamp(1.12 - r2 * 0.22, 0.55, 1.15);

  // 5-tap aperture penumbra sampling when f-stop is wide open
  float tr = 0.0;
  if (uApertureBlur > 0.016) {
    float off = uApertureBlur * 0.72;
    tr += totalTransmission(p, uApertureBlur) * 0.36;
    tr += totalTransmission(p + vec2(off, 0.0), uApertureBlur) * 0.16;
    tr += totalTransmission(p - vec2(off, 0.0), uApertureBlur) * 0.16;
    tr += totalTransmission(p + vec2(0.0, off), uApertureBlur) * 0.16;
    tr += totalTransmission(p - vec2(0.0, off), uApertureBlur) * 0.16;
  } else {
    tr = totalTransmission(p, uApertureBlur);
  }

  // Enlarger easel clean white border margin (outside 0.90 stays masked by steel easel blades!)
  vec2 m = abs(p);
  float borderMask = (1.0 - smoothstep(0.895, 0.905, m.x)) * (1.0 - smoothstep(0.895, 0.905, m.y));

  float next = prev + uDt * 0.62 * beam * tr * borderMask;
  fragColor = vec4(min(next, 6.0), 0.0, 0.0, 1.0);
}
`;

export const TRAY_FLUID_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPrevFluid;
uniform vec2 uTexel;
uniform vec4 uStir;   // xy = uv, z = radius, w = impulse
uniform vec2 uTilt;   // gentle tray tilt rocking acceleration

void main() {
  vec4 cur = texture(uPrevFluid, vUv);
  float h = cur.r;
  float v = cur.g;

  float hL = texture(uPrevFluid, vUv - vec2(uTexel.x, 0.0)).r;
  float hR = texture(uPrevFluid, vUv + vec2(uTexel.x, 0.0)).r;
  float hD = texture(uPrevFluid, vUv - vec2(0.0, uTexel.y)).r;
  float hU = texture(uPrevFluid, vUv + vec2(0.0, uTexel.y)).r;

  float lap = (hL + hR + hD + hU - 4.0 * h);
  v += lap * 0.22;
  // Tilting the tray pushes fluid from one wall toward the other
  vec2 centered = vUv - 0.5;
  v += dot(centered, uTilt) * 0.05;
  v *= 0.976;
  h += v;

  // Reflective enamel tray walls
  vec2 edge = min(vUv, 1.0 - vUv);
  float dampEdge = smoothstep(0.0, 0.04, min(edge.x, edge.y));
  h *= mix(0.90, 1.0, dampEdge);

  if (abs(uStir.w) > 0.0001) {
    float d = length(vUv - uStir.xy);
    v += exp(-(d * d) / (uStir.z * uStir.z)) * uStir.w;
  }

  h = clamp(h, -1.0, 1.0);
  v = clamp(v, -0.5, 0.5);
  float gx = (hR - hL) * 0.5;
  float gy = (hU - hD) * 0.5;
  fragColor = vec4(h, v, gx, gy);
}
`;

export const DEV_REACTION_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPrevDev;
uniform sampler2D uLatentTex;
uniform sampler2D uFluidTex;
uniform float uDt;
uniform float uDeveloping; // 1.0 while submerged & unfixed, 0.0 when frozen
uniform float uDevTime;
uniform float uSeed;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float fbm(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  float silver = texture(uPrevDev, vUv).r;
  if (uDeveloping < 0.5) {
    fragColor = vec4(silver, 0.0, 0.0, 1.0);
    return;
  }

  float exposure = texture(uLatentTex, vUv).r;
  vec4 fluid = texture(uFluidTex, vUv);
  float agitation = clamp(length(fluid.ba) * 26.0 + abs(fluid.g) * 6.5, 0.0, 2.4);

  // Authentic silver-halide emulsion grain & slight hand-coated unevenness
  float fineGrain = hash12(vUv * 512.0 + uSeed) * 0.20 + fbm(vUv * 44.0 + uSeed) * 0.14;
  float mottle = 0.84 + 0.32 * fbm(vUv * 4.8 + uSeed * 1.7);

  // Photographic H-D characteristic curve: latent exposure determines target silver density
  // Mild overdevelopment fog creeps in after ~14s, accelerating if left unfixed!
  float borderMask = (1.0 - smoothstep(0.895, 0.905, abs(vUv.x * 2.0 - 1.0))) *
                     (1.0 - smoothstep(0.895, 0.905, abs(vUv.y * 2.0 - 1.0)));

  float effectiveExp = exposure * (0.90 + fineGrain * 0.65);
  // Crisp photographic H-D characteristic curve: deep velvety blacks at ~2.5s exposure + gradual chemical fog after 15s!
  float fog = smoothstep(14.5, 34.0, uDevTime) * 0.85 * borderMask;
  float overPush = 1.0 + smoothstep(9.0, 26.0, uDevTime) * 1.45;
  float rawD = clamp(1.0 - exp(-effectiveExp * 2.15 * overPush), 0.0, 1.0);
  // Classic silver-gelatin Grade-3 S-curve for rich tonal separation & crisp dark blacks
  float sCurve = rawD * rawD * (3.0 - 2.0 * rawD);
  float targetDensity = clamp(mix(rawD, sCurve, 0.65) + fog, 0.0, 1.0);

  // Developer liquid agitation dramatically accelerates local silver reduction!
  float rate = (0.20 + 0.48 * agitation) * mottle;
  float nextSilver = silver + max(0.0, targetDensity - silver) * (1.0 - exp(-rate * uDt));
  // Subtle chemical edge stain near paper border during long bath
  if (borderMask < 0.5 && uDevTime > 18.0) {
    nextSilver = min(0.28, nextSilver + uDt * 0.006 * (0.4 + agitation));
  }

  fragColor = vec4(clamp(nextSilver, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`;

export const DARKROOM_DISPLAY_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uDevTex;
uniform sampler2D uFluidTex;
uniform vec2 uResolution;
uniform int uStage; // 0 = expose (red safelight easel), 1 = develop (red enamel tray), 2 = fixed (white gallery lightbox)
uniform float uExposing;
uniform float uApertureBlur;
uniform float uFixWash; // 0..1 rinse sweep animation
uniform float uLightFade; // 0 = red safelight, 1 = crisp white daylight
uniform float uTime;
uniform int uSelectedSpec;
uniform vec2 uPaperRect; // half-size of paper in normalized centered screen coords
` + SPECIMEN_GLSL + `

void main() {
  vec2 centered = (gl_FragCoord.xy / uResolution) * 2.0 - 1.0;
  float aspect = uResolution.x / uResolution.y;
  vec2 pScreen = vec2(centered.x * aspect, centered.y);

  // Paper square coordinates in [-1, 1]^2
  vec2 paperP = pScreen / uPaperRect;
  vec2 paperUv = paperP * 0.5 + 0.5;
  float inPaper = step(-1.0, paperP.x) * step(paperP.x, 1.0) * step(-1.0, paperP.y) * step(paperP.y, 1.0);

  // Subtle darkroom workbench / lightbox surround
  vec3 redBench = vec3(0.068, 0.011, 0.013) * (1.0 - 0.35 * length(centered));
  vec3 whiteLightbox = vec3(0.922, 0.908, 0.875) * (1.0 - 0.09 * length(centered));
  vec3 col = mix(redBench, whiteLightbox, uLightFade);

  // Enamel tray or steel easel frame around the paper
  vec2 frameD = abs(paperP);
  float maxFrame = max(frameD.x, frameD.y);

  if (uStage == 0) {
    // ACT I: Enlarger steel easel under crimson safelight
    if (maxFrame >= 1.0 && maxFrame < 1.11) {
      // Matte black enameled steel easel blades catching red safelight
      float bladeLight = 0.08 + 0.06 * smoothstep(1.11, 1.0, maxFrame) + uExposing * 0.08;
      col = vec3(0.28, 0.045, 0.045) * bladeLight + vec3(0.03, 0.008, 0.008);
    } else if (inPaper > 0.5) {
      // Unexposed photographic bromide paper: stays BLANK pale crimson! (No cheat preview!)
      float fiber = noise2d(paperUv * 180.0) * 0.05;
      float easelInnerShadow = smoothstep(0.895, 0.915, maxFrame);
      vec3 paperBase = vec3(0.36, 0.068, 0.058) * (0.94 + fiber);
      paperBase *= (1.0 - easelInnerShadow * 0.58);

      // When enlarger beam is ON, illuminate easel with warm red-amber exposure cone & real optical shadow!
      if (uExposing > 0.01) {
        float tr = totalTransmission(paperP, uApertureBlur);
        float beamVig = clamp(1.12 - dot(paperP, paperP) * 0.24, 0.5, 1.15);
        vec3 beamLight = vec3(0.92, 0.26, 0.14) * tr * beamVig * (1.0 - easelInnerShadow * 0.92);
        paperBase += beamLight * 0.72 * uExposing;
      }

      // Render subtle physical silhouettes of the darkroom specimens resting on the easel
      float specOverlay = 0.0;
      float selectedGlow = 0.0;
      for (int i = 0; i < 5; i++) {
        vec2 res = evalSpecimenOptics(paperP, i, 0.008);
        specOverlay = max(specOverlay, res.y);
        if (i == uSelectedSpec) selectedGlow = max(selectedGlow, res.y);
      }
      // Subtle 3D rim glint on specimens so user can compose cleanly in the darkroom
      vec3 specColor = mix(vec3(0.11, 0.018, 0.018), vec3(0.54, 0.14, 0.11), 0.35 + 0.45 * uExposing);
      col = mix(paperBase, specColor, specOverlay * 0.62);
      col += vec3(0.85, 0.28, 0.20) * selectedGlow * 0.14;
    }
  } else {
    // ACT II (Developer Tray in Red Safelight) & ACT III (Fixed Silver-Gelatin Print in Daylight)
    if (maxFrame >= 1.0 && maxFrame < 1.16) {
      // Enamel darkroom tray rim fading smoothly into gallery mat frame on white light
      float bevel = smoothstep(1.16, 1.0, maxFrame);
      vec3 trayRim = vec3(0.24, 0.038, 0.036) * (0.45 + 0.65 * bevel);
      vec3 matFrame = vec3(0.87, 0.852, 0.818) * (0.95 + 0.05 * bevel);
      col = mix(trayRim, matFrame, uLightFade);
    } else if (inPaper > 0.5) {
      float wetAmount = (1.0 - uLightFade) * (1.0 - smoothstep(0.65, 1.0, uFixWash));
      vec4 fl = texture(uFluidTex, paperUv);
      vec2 sampleUv = paperUv + fl.ba * 0.032 * wetAmount;
      float silver = texture(uDevTex, clamp(sampleUv, 0.002, 0.998)).r;
      // Rich archival silver-gelatin contrast & organic fine emulsion grain
      float grain = (hash21(paperUv * 680.0) - 0.5) * 0.05 * smoothstep(0.03, 0.35, silver) * smoothstep(1.0, 0.58, silver);
      float baryta = noise2d(paperUv * 130.0) * 0.022;
      // Grade-3 darkroom paper tonal curve: crisp luminous paper whites + deep velvety selenium blacks!
      float contrastSilver = smoothstep(0.04, 0.84, silver);
      float tone = clamp(1.0 - contrastSilver + grain, 0.0, 1.0);

      vec3 highlightPaper = vec3(0.962, 0.948, 0.916) - baryta;
      vec3 midSilver = vec3(0.32, 0.315, 0.305);
      vec3 deepBlack = vec3(0.022, 0.023, 0.026);
      vec3 bwPrint = mix(deepBlack, midSilver, smoothstep(0.0, 0.54, tone));
      bwPrint = mix(bwPrint, highlightPaper, smoothstep(0.42, 1.0, tone));

      vec3 redPrint = vec3(
        mix(0.025, 0.74, tone),
        mix(0.004, 0.12, pow(tone, 1.45)),
        mix(0.005, 0.10, pow(tone, 1.55))
      );

      vec3 printCol = mix(redPrint, bwPrint, uLightFade);

      // Visible glossy developer liquid sloshing waves & ruby specular ribbons across submerged print in Act II!
      if (wetAmount > 0.01) {
        vec3 n = normalize(vec3(-fl.b * 34.0, 1.0, -fl.a * 34.0));
        vec3 lDir1 = normalize(vec3(0.38, 0.84, 0.36));
        vec3 lDir2 = normalize(vec3(-0.42, 0.78, -0.32));
        vec3 hVec1 = normalize(lDir1 + vec3(0.0, 1.0, 0.0));
        vec3 hVec2 = normalize(lDir2 + vec3(0.0, 1.0, 0.0));
        float spec1 = pow(max(dot(n, hVec1), 0.0), 22.0);
        float spec2 = pow(max(dot(n, hVec2), 0.0), 42.0);
        float waveSheen = clamp(length(fl.ba) * 14.0 + max(0.0, fl.r) * 0.45, 0.0, 1.0);
        printCol += vec3(1.0, 0.30, 0.22) * (spec1 * 0.52 + spec2 * 0.45 + waveSheen * 0.22) * wetAmount;
      }

      // Fixer sweep wave visual shimmer
      if (uFixWash > 0.01 && uFixWash < 0.99) {
        float waveBand = exp(-pow((paperUv.x - uFixWash) * 14.0, 2.0));
        printCol += vec3(0.85, 0.88, 0.92) * waveBand * 0.32;
      }

      // Subtle contact drop shadow right along paper edge when displayed on white lightbox
      float paperEdge = smoothstep(0.985, 1.0, maxFrame);
      printCol *= (1.0 - paperEdge * 0.12 * uLightFade);
      col = printCol;
    } else if (uLightFade > 0.05) {
      // Soft gallery print shadow on white lightbox surround
      float dOut = max(0.0, maxFrame - 1.0);
      float dropSh = exp(-dOut * 28.0) * 0.12 * uLightFade;
      col -= vec3(dropSh);
    }
  }

  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}
`;
