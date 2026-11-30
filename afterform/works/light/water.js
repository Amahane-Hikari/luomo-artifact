import * as THREE from '../../vendor/three.module.min.js';

export const waveLimit = 9;
const innerX = 3.38;
const innerZ = 2.16;
export const poolBounds = { x:innerX, z:innerZ };

const fragmentShader = `
  uniform vec2 uSize;
  uniform vec3 uEye, uForward, uRight, uUp;
  uniform float uLens, uDepth, uTime;
  uniform vec4 uWaves[${waveLimit}];
  varying vec2 vUv;

  struct Wave { float h; vec2 slope; vec3 curvature; };

  float hash(vec2 p) {
    p = fract(p * vec2(.1031,.11369));
    p += dot(p,p.yx+19.19);
    return fract((p.x+p.y)*p.x);
  }

  float stoneNoise(vec2 p) {
    vec2 f = fract(p), j = floor(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(j),hash(j+vec2(1.,0.)),f.x),mix(hash(j+vec2(0.,1.)),hash(j+1.),f.x),f.y);
  }

  void swell(inout Wave w, vec2 p, vec2 k, float a, float phase) {
    float x = dot(k,p) + phase;
    float h = cos(x) * a;
    w.h += h;
    w.slope -= a * sin(x) * k;
    w.curvature -= h * vec3(k.x*k.x, k.x*k.y, k.y*k.y);
  }

  Wave water(vec2 p) {
    Wave w = Wave(0.,vec2(0.),vec3(0.));
    swell(w, p, vec2(5.9,2.0), .056, uTime*.89);
    swell(w, p, vec2(-3.4,4.8), .052, uTime*.68 + 1.15);
    swell(w, p, vec2(1.1,-6.3), .030, uTime*.65 + 3.6);
    swell(w, p, vec2(-8.3,-5.8), .007, uTime*1.11 + 3.8);
    for (int i=0;i<${waveLimit};i++) {
      vec4 source = uWaves[i];
      if (source.w == 0.) continue;
      vec2 d = p-source.xy;
      float r = sqrt(dot(d,d)+.027);
      float age = source.z;
      float front = r-(age*1.74);
      float fall = exp(-front*front*1.3 - age*.46 - r*.12);
      float phase = front * 9.1 + 1.1;
      float height = .090 * source.w * fall * cos(phase);
      float radial = -.819 * source.w * fall * sin(phase);
      float axis = -82.81 * height;
      vec2 u = d/r;
      float crossAxis = radial/r;
      w.h += height;
      w.slope += radial*u;
      w.curvature += (axis-crossAxis)*vec3(u.x*u.x,u.x*u.y,u.y*u.y)+vec3(crossAxis,0.,crossAxis);
    }
    return w;
  }

  vec2 tileEdge(vec2 p) { return .5-abs(fract(p)-.5); }

  vec3 paving(vec2 p, float size, vec3 mortar, vec3 hue) {
    vec2 tiles = p/size;
    vec2 edges = tileEdge(tiles);
    float bead = min(edges.x,edges.y);
    float tile = smoothstep(.014,.033,bead);
    float edgeLight = smoothstep(.02,.047,bead)*(1.-smoothstep(.063,.084,bead));
    float broad = stoneNoise(p*3.3);
    float grain = stoneNoise(p*73.);
    float hueVariation = hash(floor(tiles))*.30 + .73;
    vec3 glazed = hue * hueVariation * (.78 + broad*.33 + grain*.14);
    return mix(mortar,glazed,tile) + edgeLight * hue * .15;
  }

  vec3 at(vec3 eye, vec3 ray, float y) { return eye + ray*((y-eye.y)/ray.y); }

  // Estimate the source on the water surface, then evaluate how much its ray bundle converges.
  float focusing(vec2 position, float depth) {
    float optical = depth * .33;
    vec2 source = position-water(position).slope*optical;
    Wave incident = water(source);
    vec3 jac = incident.curvature * optical;
    float determinant = (1.+jac.x)*(1.+jac.z)-jac.y*jac.y;
    float edgeWidth = .27 + min(.25, fwidth(determinant)*.48);
    float fold = pow(1.-smoothstep(.007,edgeWidth,abs(determinant)),1.9);
    float body = .22 / (.15+abs(determinant));
    return min(1.4, .76*fold + .49*body);
  }

  void main() {
    vec2 coordinate = (vUv * 2. - 1.) * vec2(uSize.x/uSize.y,1.);
    vec3 ray = normalize(uForward + uLens * (uRight*coordinate.x+uUp*coordinate.y));
    const vec2 inner = vec2(${innerX},${innerZ});
    const vec2 outer = vec2(3.84,2.64);
    vec3 top = at(uEye,ray,.24);
    vec3 ground = at(uEye,ray,-1.16);
    vec2 shadowDist = max(abs(ground.xz-vec2(.13,.21))-outer+.17,0.);
    float drop = exp(-6.*dot(shadowDist,shadowDist))*.69;
    float spot = exp(-dot(ground.xz*vec2(.195,.235),ground.xz*vec2(.195,.235)));
    float dotGrid = 1.-smoothstep(.03,.08,length(fract(ground.xz/1.1)-.5));
    vec3 color = mix(vec3(.024,.091,.103),vec3(.063,.157,.167),spot)*(1.-drop*.75);
    color += dotGrid * spot * vec3(.034,.082,.08);

    vec2 nearWall = (sign(-ray.xz)*outer - uEye.xz) / ray.xz;
    float enter = max(nearWall.x, nearWall.y);
    vec3 wall = uEye+ray*enter;
    if (enter > 0. && wall.y < .24 && wall.y > -.7 && all(lessThanEqual(abs(wall.xz),outer+.001))) {
      float alongWall = nearWall.x > nearWall.y ? wall.z : wall.x;
      vec3 shell = paving(vec2(alongWall,wall.y)*vec2(1.,1.25),.48,vec3(.02,.055,.060),vec3(.097,.237,.236));
      color = shell * (.47+smoothstep(-.70,.24,wall.y)*.48);
      color += vec3(.16,.32,.29)*smoothstep(.203,.24,wall.y);
    }

    if (all(lessThan(abs(top.xz),outer))) {
      if (any(greaterThan(abs(top.xz),inner))) {
        float outside = min(outer.x-abs(top.x),outer.y-abs(top.z));
        float innerLip = max(abs(top.x)-inner.x,abs(top.z)-inner.y);
        color = paving(top.xz,.48,vec3(.06,.13,.13),vec3(.18,.36,.34));
        color += vec3(.14,.23,.20)*(1.-smoothstep(.009,.037,min(outside,innerLip)));
        color *= .86 + .16*smoothstep(-3.,3.,-top.x+top.z*.42);
      } else {
        vec3 surface = at(uEye,ray,0.);
        vec2 direction = sign(ray.xz);
        vec2 tWall = (direction*inner - top.xz) / ray.xz;
        float innerExit = min(tWall.x,tWall.y);
        vec3 dry = top+ray*innerExit;
        if (dry.y > 0.) {
          float across = tWall.x < tWall.y ? dry.z : dry.x;
          color = paving(vec2(across,dry.y+uDepth),.46,vec3(.02,.055,.052),vec3(.098,.215,.20));
          color += .04*smoothstep(0.,.24,dry.y);
        } else {
          Wave waves = water(surface.xz);
          vec3 normal = normalize(vec3(-waves.slope.x*.39,1.,-waves.slope.y*.39));
          vec3 underwater = refract(ray,normal,.754);
          vec2 tWetWall = (sign(underwater.xz)*inner-surface.xz)/underwater.xz;
          float tFloor = -uDepth/underwater.y;
          float hitWall = min(tWetWall.x,tWetWall.y);
          vec3 bed = surface+underwater*min(tFloor,hitWall);
          float reach = smoothstep(0.,.24,min(inner.x-abs(bed.x),inner.y-abs(bed.z)));
          float opticalDepth = clamp(-bed.y,.01,uDepth);
          float caustic = focusing(bed.xz,opticalDepth);
          vec3 causticColor = vec3(.43,.91,.72)*caustic;
          vec3 ceramic = paving(bed.xz,.52,vec3(.029,.112,.121),vec3(.16,.34,.325));
          if (hitWall < tFloor) {
            float wetAcross = tWetWall.x < tWetWall.y ? bed.z : bed.x;
            ceramic = paving(vec2(wetAcross,bed.y+uDepth),.46,vec3(.032,.12,.12),vec3(.12,.27,.256));
            causticColor *= .45;
          }
          vec3 submerged = ceramic * (.60+reach*.17) + causticColor;
          float absorption = .90 - opticalDepth*.27;
          color = submerged * vec3(absorption*.68,absorption,absorption*.98) + vec3(.013,.066,.084);
          vec3 lamp = normalize(vec3(-.46,.84,-.30));
          float reflected = pow(max(dot(reflect(ray,normal),lamp),0.),68.);
          float sheen = pow(1.-max(0.,dot(-ray,normal)),4.);
          float silver = .024 + sheen*.28 + reflected*.16;
          color += vec3(.21,.54,.55)*silver;
          float meniscus = min(inner.x-abs(surface.x),inner.y-abs(surface.z));
          color += exp(-max(0.,meniscus)*62.) * vec3(.08,.24,.22);
        }
      }
    }
    float vignette = 1. - smoothstep(.44,1.48,length(coordinate*vec2(.55,.77)))*.31;
    gl_FragColor = vec4(color*vignette,1.);
  }
`;

const eye = new THREE.Vector3(1.15, 7.7, 7.3);
const direction = new THREE.Vector3(0, -.18, 0).sub(eye).normalize();
const right = new THREE.Vector3().crossVectors(direction, new THREE.Vector3(0, 1, 0)).normalize();
const up = new THREE.Vector3().crossVectors(right, direction);
const toward = new THREE.Vector3();

export function createWell(canvas) {
  const settings = { antialias:false, powerPreference:'high-performance' };
  const context = canvas.getContext('webgl2', settings);
  if (!context) throw new Error('WebGL2 is unavailable');
  const renderer = new THREE.WebGLRenderer({ canvas, context, ...settings });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  camera.position.z = 1;
  const widthHeight = new THREE.Vector2();
  const sources = Array.from({ length:waveLimit }, () => new THREE.Vector4());
  const uniforms = {
    uSize: { value:widthHeight },
    uLens: { value:.36 },
    uEye: { value:eye },
    uForward: { value:direction },
    uRight: { value:right },
    uUp: { value:up },
    uDepth: { value:.72 },
    uTime: { value:0 },
    uWaves: { value:sources },
  };
  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader,
  });
  scene.add(new THREE.Mesh(geometry, material));

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const aspect = rect.width / Math.max(rect.height, 1);
    const density = Math.min(window.devicePixelRatio || 1, 1.4, 1280 / Math.max(rect.width, rect.height));
    widthHeight.set(rect.width, rect.height);
    uniforms.uLens.value = Math.max(.39, .492 / aspect);
    renderer.setPixelRatio(density);
    renderer.setSize(rect.width, rect.height, false);
  }

  function render(time, depth, impulses) {
    uniforms.uTime.value = time;
    uniforms.uDepth.value = depth;
    sources.forEach((source, i) => {
      const hit = impulses[i];
      if (hit) source.set(hit.x, hit.z, time-hit.time, hit.energy);
      else source.set(0,0,0,0);
    });
    renderer.render(scene, camera);
  }

  function raycast(x, y) {
    const s = uniforms.uLens.value;
    const aspect = widthHeight.x / Math.max(widthHeight.y, 1);
    toward.copy(direction).addScaledVector(right,s*aspect*(x*2-1)).addScaledVector(up,s*(1-y*2));
    const t = -eye.y/toward.y;
    return { x:eye.x+t*toward.x, z:eye.z+t*toward.z };
  }

  function project(x, z) {
    toward.set(x, 0, z).sub(eye);
    const scale = toward.dot(direction)*uniforms.uLens.value;
    const aspect = widthHeight.x / Math.max(widthHeight.y, 1);
    return { x:.5 + toward.dot(right)/(scale*aspect)*.5, y:.5 - toward.dot(up)/scale*.5 };
  }

  function dispose() {
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }

  resize();
  return { resize, render, raycast, project, dispose };
}
