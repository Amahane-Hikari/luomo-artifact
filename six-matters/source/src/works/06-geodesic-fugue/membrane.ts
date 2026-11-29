import * as THREE from 'three';

export const MEMBRANE_VS = `
uniform vec4 uWells[6];     // x, z, currentMass (+ = well dip, - = peak lift), softening
uniform int uWellCount;
uniform vec4 uRipple;       // x, z, amp, phase

varying vec3 vWorldPos;
varying float vHeight;
varying float vSlope;
varying vec2 vPlaneXZ;

void evalSurface(vec2 p, out float y, out vec2 grad) {
  y = 0.0;
  grad = vec2(0.0);
  for (int i = 0; i < 6; i++) {
    if (i >= uWellCount) break;
    vec4 w = uWells[i];
    vec2 d = p - w.xy;
    float r2 = dot(d, d);
    float s2 = w.w * w.w;
    float invR = inversesqrt(r2 + s2);
    float invR3 = invR * invR * invR;
    float fall = exp(-r2 * 0.18);
    float val = -w.z * invR * fall;
    y += val;
    grad += w.z * d * (invR3 + 0.36 * invR) * fall;
  }
  if (uRipple.z > 0.001) {
    float dr = length(p - uRipple.xy);
    float env = exp(-dr * 1.15) * uRipple.z;
    float wave = sin(dr * 9.5 - uRipple.w);
    y += env * wave * 0.16;
  }
  // Wide silky perimeter fade so outer edges NEVER pinch into harsh dark grey triangles!
  vec2 e = smoothstep(1.72, 2.48, abs(p));
  float edgeClamp = (1.0 - e.x) * (1.0 - e.y);
  y *= edgeClamp;
  grad *= edgeClamp;
}

void main() {
  vec2 xz = position.xz;
  float h;
  vec2 g;
  evalSurface(xz, h, g);
  vec3 displaced = vec3(xz.x, h, xz.y);
  vWorldPos = (modelMatrix * vec4(displaced, 1.0)).xyz;
  vHeight = h;
  vSlope = length(g);
  vPlaneXZ = xz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorldPos, 1.0);
}
`;

export const MEMBRANE_FS = `
uniform vec4 uSpheres[10];
uniform int uSphereCount;
uniform vec4 uWells[6];
uniform int uWellCount;
uniform vec4 uPulses[6]; // x, z, age (0..1), isGlass (0 or 1)

varying vec3 vWorldPos;
varying float vHeight;
varying float vSlope;
varying vec2 vPlaneXZ;

float gridLine(vec2 coord, float stepSize, float widthPx) {
  vec2 p = coord / stepSize;
  vec2 g = abs(fract(p - 0.5) - 0.5) / max(fwidth(p), vec2(0.0005));
  float line = min(g.x, g.y);
  return 1.0 - smoothstep(0.0, widthPx, line);
}

float contourLine(float val, float stepSize, float widthPx) {
  float p = val / stepSize;
  float g = abs(fract(p - 0.5) - 0.5) / max(fwidth(p), 0.0005);
  return 1.0 - smoothstep(0.0, widthPx, g);
}

void main() {
  vec3 paper = vec3(0.960, 0.950, 0.926);

  float wellShade = clamp(-vHeight * 0.36, -0.10, 0.28);
  float peakLift = clamp(vHeight * 0.26, 0.0, 0.18);
  vec3 col = paper - vec3(wellShade * 0.24, wellShade * 0.21, wellShade * 0.16);
  col += vec3(0.04, 0.03, 0.01) * peakLift;

  vec3 dx = dFdx(vWorldPos);
  vec3 dy = dFdy(vWorldPos);
  vec3 n = normalize(cross(dx, dy));
  float ndl = dot(n, normalize(vec3(0.55, 0.80, 0.40)));
  col *= (0.90 + 0.13 * clamp(ndl, 0.0, 1.0));

  float minorGrid = gridLine(vPlaneXZ, 0.22, 1.0);
  float majorGrid = gridLine(vPlaneXZ, 0.66, 1.25);
  col = mix(col, vec3(0.76, 0.75, 0.72), minorGrid * 0.45);
  col = mix(col, vec3(0.46, 0.47, 0.50), majorGrid * 0.50);

  // Topographic elevation contour rings
  float contour = contourLine(vHeight, 0.105, 1.4);
  float contourVis = smoothstep(0.03, 0.15, abs(vHeight) + vSlope * 0.07);
  vec3 contourInk = vHeight <= 0.0 ? vec3(0.16, 0.25, 0.36) : vec3(0.68, 0.28, 0.20);
  col = mix(col, contourInk, contour * contourVis * 0.65);

  // VISIBLE ACOUSTIC CONTOUR PULSE RINGS: every chime radiates a luminous brass or cobalt ring across the drafting sheet!
  for (int i = 0; i < 6; i++) {
    vec4 pl = uPulses[i];
    if (pl.z <= 0.0 || pl.z >= 1.0) continue;
    float d = length(vPlaneXZ - pl.xy);
    float radius = 0.06 + pl.z * 0.85;
    float ring = smoothstep(0.045, 0.0, abs(d - radius)) * (1.0 - pl.z);
    float contourBoost = smoothstep(0.42, 0.0, d) * contour * (1.0 - pl.z);
    vec3 pulseCol = pl.w > 0.5 ? vec3(0.16, 0.42, 0.74) : vec3(0.76, 0.52, 0.18);
    col = mix(col, pulseCol, clamp(ring * 0.72 + contourBoost * 0.85, 0.0, 0.9));
  }

  // Minimal precision well center crosshairs (refined architectural marks)
  for (int i = 0; i < 6; i++) {
    if (i >= uWellCount) break;
    vec4 w = uWells[i];
    vec2 dd = vPlaneXZ - w.xy;
    float d = length(dd);
    float ring = smoothstep(0.012, 0.002, abs(d - 0.105));
    float cross = (smoothstep(0.010, 0.002, abs(dd.x)) * step(abs(dd.y), 0.065)) +
                  (smoothstep(0.010, 0.002, abs(dd.y)) * step(abs(dd.x), 0.065));
    vec3 markCol = w.z >= 0.0 ? vec3(0.16, 0.20, 0.26) : vec3(0.74, 0.30, 0.22);
    col = mix(col, markCol, clamp(max(ring * 0.55, cross * 0.68), 0.0, 0.85));
  }

  // Contact occlusion shadows directly beneath orbiting spheres
  for (int i = 0; i < 10; i++) {
    if (i >= uSphereCount) break;
    vec4 s = uSpheres[i];
    if (s.w < 0.5) continue;
    float ds = length(vPlaneXZ - s.xy);
    float sh = exp(-(ds * ds) / (s.z * s.z * 2.1));
    col *= (1.0 - sh * 0.44);
  }

  // Hairline architectural drafting border
  vec2 edge = abs(vPlaneXZ);
  float border = smoothstep(2.49, 2.52, max(edge.x, edge.y));
  col = mix(col, vec3(0.22, 0.23, 0.25), border * 0.78);

  gl_FragColor = vec4(col, 1.0);
}
`;

export function createMembraneMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: MEMBRANE_VS,
    fragmentShader: MEMBRANE_FS,
    uniforms: {
      uWells: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0.45)) },
      uWellCount: { value: 0 },
      uRipple: { value: new THREE.Vector4(0, 0, 0, 0) },
      uSpheres: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 0.09, 0)) },
      uSphereCount: { value: 0 },
      uPulses: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 2.0, 0)) },
    },
    side: THREE.DoubleSide,
  });
}
