import * as THREE from '../../vendor/three.module.min.js';

// Both halves use one deformed box so the fracture surfaces match at zero offset.
function form(x, y, z) {
  const limit = [2.44, 0.76, 1.26];
  const radius = 0.18;
  const point = [x * limit[0], y * limit[1], z * limit[2]];
  const inner = point.map((value, i) => THREE.MathUtils.clamp(value, -limit[i] + radius, limit[i] - radius));
  const normal = point.map((value, i) => value - inner[i]);
  const len = Math.hypot(...normal);
  if (len > radius) {
    for (let i = 0; i < 3; i++) point[i] = inner[i] + normal[i] * radius / len;
  }
  const [px, py, pz] = point;
  const surface = Math.sqrt(Math.min(1, Math.abs(x) + 0.05));
  const fracture = Math.sin(pz * 4.5 + py * 3) * 0.17
    + Math.sin(pz * 11 - py * 5) * 0.064
    + Math.sin(pz * 23 + py * 14) * 0.023
    + pz * 0.27 - py * 0.24;
  return [
    px + fracture * (1 - surface * 0.82) + Math.sin(py * 9 + pz * 8) * 0.027,
    py + Math.sin(px * 1.6 + pz * 2.1) * 0.108 + Math.sin(px * 5.6 - pz * 4.1) * 0.034 + Math.sin(px * 15 + pz * 18 + py * 4) * 0.024,
    pz + Math.sin(px * 5 + py * 6) * 0.038 + Math.cos(px * 2 - py * 8) * 0.07,
  ];
}

function slab(side) {
  const geometry = new THREE.BoxGeometry(2, 2, 2, 44, 28, 44);
  const points = geometry.attributes.position;
  const fractureFace = new Float32Array(points.count);
  const centers = new Float32Array(points.count * 3);
  const center = side * 1.22;
  for (let i = 0; i < points.count; i++) {
    const boxX = points.getX(i);
    const x = (boxX + side) * 0.5;
    const y = points.getY(i);
    const z = points.getZ(i);
    const original = form(x, y, z);
    fractureFace[i] = geometry.attributes.normal.getX(i) === -side ? 1 : 0;
    centers.set(original, i * 3);
    points.setXYZ(i, original[0] - center, original[1], original[2]);
  }
  geometry.setAttribute('fractureFace', new THREE.BufferAttribute(fractureFace, 1));
  geometry.setAttribute('unbrokenPosition', new THREE.BufferAttribute(centers, 3));
  geometry.computeVertexNormals();
  return geometry;
}

const mineral = new THREE.ShaderMaterial({
  vertexShader: `
    attribute float fractureFace;
    attribute vec3 unbrokenPosition;
    varying vec3 vSample, vWorld, vNormal;
    varying float vFracture;
    void main() {
      vSample = unbrokenPosition;
      vFracture = fractureFace;
      vec4 world = modelMatrix * vec4(position, 1.);
      vWorld = world.xyz;
      vNormal = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragmentShader: `
    varying vec3 vSample, vWorld, vNormal;
    varying float vFracture;

    float hash(vec3 p) {
      p = fract(p * vec3(.1031,.1030,.0973));
      p += dot(p, p.yxz + 33.33);
      return fract((p.x + p.y) * p.z);
    }

    float rockNoise(vec3 p) {
      vec3 id = floor(p), f = fract(p);
      f = f * f * (3. - 2. * f);
      return mix(
        mix(mix(hash(id),hash(id+vec3(1,0,0)),f.x),mix(hash(id+vec3(0,1,0)),hash(id+vec3(1,1,0)),f.x),f.y),
        mix(mix(hash(id+vec3(0,0,1)),hash(id+vec3(1,0,1)),f.x),mix(hash(id+vec3(0,1,1)),hash(id+vec3(1)),f.x),f.y),f.z);
    }

    void main() {
      vec3 p = vSample;
      float grain = rockNoise(p * 28.);
      float sand = rockNoise(p * 94.);
      float seam = p.y + p.x * .16 + .087 * sin(p.z * 2.1 + p.x * .43) + .046 * sin(p.x * 2.5 + p.z * 2.6);
      seam += .09 * rockNoise(p * vec3(3.,10.,3.)) + .019 * grain;
      float band = sin(seam * 22.) + .32 * sin(seam * 71.) + .17 * sin(seam * 159.);
      float strata = smoothstep(-.55,.88,band);
      float melt = rockNoise(p * vec3(4.,2.,6.));
      vec3 basalt = mix(vec3(.105,.079,.065),vec3(.237,.139,.093),melt);
      vec3 silicate = mix(vec3(.433,.283,.197),vec3(.62,.443,.328),melt);
      vec3 color = mix(basalt, silicate, strata);
      float chalk = 1. - smoothstep(.008,.032,abs(seam + .13 - .022 * sin(p.z * 8. + p.x)));
      chalk += .75 * (1. - smoothstep(.005,.023,abs(seam - .39)));
      color = mix(color, vec3(.81,.69,.54), min(chalk,1.));
      float calcite = abs(p.z * .33 + p.x * .18 - p.y * .27 - .072 * sin(p.y * 15. + p.z * 6.) - .48);
      color += vec3(.32,.24,.171) * (1. - smoothstep(.006,.027,calcite)) * grain;
      color *= .61 + .51 * grain + .30 * sand;
      color = mix(color, color * vec3(1.19,.91,.76), vFracture * .7);

      vec3 n = normalize(vNormal);
      vec3 dx = dFdx(vWorld), dy = dFdy(vWorld);
      vec3 v1 = cross(dy,n), v2 = cross(n,dx);
      float det = dot(dx,v1);
      float height = grain * .005 + sand * .0027 + strata * .009;
      vec3 slope = sign(det) * (dFdx(height)*v1+dFdy(height)*v2);
      n = normalize(abs(det) * n - slope);

      vec3 key = normalize(vec3(-.63,.8,.69));
      vec3 edge = normalize(vec3(.68,.16,-.58));
      vec3 view = normalize(cameraPosition - vWorld);
      float face = dot(n,key);
      float diff = .38 + .57 * max(0.,face) + .13 * max(dot(n,edge),0.);
      float spec = pow(max(0., dot(n,normalize(key+view))),20.) * .11 * (.24 + grain);
      float rim = pow(1.-max(0.,dot(n,view)),2.) * .11 * max(dot(n,edge),0.);
      vec3 light = color * diff + vec3(1.,.76,.57) * (spec + rim);
      gl_FragColor = vec4(pow(light,vec3(.89)),1.);
    }
  `,
});

export function createRock(canvas) {
  const settings = { alpha:true, antialias:true, powerPreference:'high-performance' };
  const context = canvas.getContext('webgl2', settings);
  if (!context) throw new Error('WebGL2 is unavailable');
  const renderer = new THREE.WebGLRenderer({ canvas, context, ...settings });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera();
  const cabinet = new THREE.Group();
  const specimen = new THREE.Group();
  scene.add(cabinet);
  cabinet.add(specimen);
  specimen.rotation.y = -.17;

  const pieces = [-1, 1].map(side => {
    const mesh = new THREE.Mesh(slab(side), mineral);
    specimen.add(mesh);
    return { side, mesh };
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6.5),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uOpen: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
      `,
      fragmentShader: `
        uniform float uOpen;
        varying vec2 vUv;
        void main() {
          vec2 p=(vUv-.5)*2.;
          vec2 q1=(p-vec2(-.21-uOpen*.21,0.))*vec2(2.9,3.2);
          vec2 q2=(p-vec2(.21+uOpen*.21,0.))*vec2(2.9,3.2);
          float a=exp(-4.*dot(q1,q1)) + exp(-4.*dot(q2,q2));
          float b=exp(-1.1*dot(p*vec2(2.0,2.3), p*vec2(2.0,2.3)));
          gl_FragColor = vec4(.015,.012,.009, min(.85,a*.58+b*.31));
        }
      `,
    }),
  );
  shadow.position.set(0,-1.14,-.16);
  shadow.rotation.x = -Math.PI / 2;
  specimen.add(shadow);

  const base = new THREE.GridHelper(10, 20, 0x6a5241, 0x352b25);
  base.position.y = -1.17;
  base.material.transparent = true;
  base.material.opacity = .36;
  cabinet.add(base);

  function size() {
    const rect = canvas.getBoundingClientRect();
    const aspect = rect.width / Math.max(1, rect.height);
    const visible = Math.max(5.28, 7.8 / aspect);
    camera.left = -visible * aspect / 2;
    camera.right = -camera.left;
    camera.top = visible / 2;
    camera.bottom = -camera.top;
    camera.near = .1;
    camera.far = 40;
    camera.position.set(5.65,4.65,8.7);
    camera.lookAt(0,-.07,0);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.55));
    renderer.setSize(rect.width, rect.height, false);
  }

  function render(open, slip) {
    for (const { side, mesh } of pieces) {
      mesh.position.set(side * (1.226 + open * 1.05), side * (slip * .34 + open * .07), side * (-.29 * open));
      mesh.rotation.y = side * open * .26;
      mesh.rotation.z = side * open * -.045;
    }
    shadow.material.uniforms.uOpen.value = open;
    renderer.render(scene, camera);
  }

  function dispose() {
    scene.traverse(node => {
      node.geometry?.dispose();
      node.material?.dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss();
  }

  size();
  return { size, render, dispose };
}
