import * as T from '../../vendor/three.module.min.js';

export const maxStamps = 5;
const lightZ = 7.6;
const paperWidth = 11.2;
const paperHeight = 5.95;
const lampX = 4.9;
const lampY = 2.6;
const toLight = ({x, y}) => new T.Vector3(x * lampX, y * lampY, lightZ);

function sculpture() {
  const group = new T.Group();
  group.position.set(-.63, -.06, .52);
  const black = new T.MeshStandardMaterial({color:0x222326, roughness:.39, metalness:.55});
  const oxide = new T.MeshStandardMaterial({color:0xad3b24, roughness:.44, metalness:.27});
  const blue = new T.MeshStandardMaterial({color:0x34515d, roughness:.47, metalness:.4});
  const brass = new T.MeshStandardMaterial({color:0xb29e72, roughness:.42, metalness:.6});

  function place(geometry, material, x, y, z, rx=0, ry=0, rz=0) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    group.add(mesh);
    return mesh;
  }

  const ring = new T.Shape();
  ring.absarc(0, 0, 1.19, 0, Math.PI * 2, false);
  const hole = new T.Path();
  hole.absarc(0, 0, .79, 0, Math.PI * 2, true);
  ring.holes.push(hole);
  place(new T.ExtrudeGeometry(ring, {depth:.17, bevelEnabled:true, bevelThickness:.026, bevelSize:.021, bevelSegments:2, curveSegments:35}), black, -.86, .63, 1.04, -.2, -.48, -.21);
  const redOffcut = new T.Shape();
  redOffcut.moveTo(-1.05, -.48);
  redOffcut.lineTo(-.4, .65);
  redOffcut.lineTo(1.2, .16);
  redOffcut.lineTo(1.05, -.02);
  redOffcut.lineTo(-.27, -.14);
  redOffcut.lineTo(-.52, -.54);
  redOffcut.closePath();
  place(new T.ExtrudeGeometry(redOffcut, {depth:.10, bevelThickness:.018, bevelSize:.014, bevelSegments:1}), oxide, -.62, .79, 1.92, .12,-.32,.37);
  place(new T.BoxGeometry(.27, 3.13, .24), blue, -.55, -.18, .62, -.23, .14, -.59);
  place(new T.BoxGeometry(.135, 2.21, .2), brass, -1.23, -.54, 1.73, .43, .18, .79);
  place(new T.BoxGeometry(1.84, .16, .28), black, -.37, -1.49, 1.17, -.16, -.22, .39);
  place(new T.BoxGeometry(.2, .89, .19), black, .39, -.84, 1.15, .90, -.01, -.59);
  place(new T.CylinderGeometry(.29,.29,.10,32), brass, -.72, .293, 2.08, Math.PI/2, .0, .12);
  place(new T.CylinderGeometry(.091,.091,.16,24), black, -.72, .293, 2.14, Math.PI/2, .0, .12);
  for (let i=0; i<5; i++) {
    place(new T.BoxGeometry(.67, .086, .092), black, -.12 + i*.123, -.54-i*.146, 1.76-i*.13, .08, -.26, -.43);
  }
  group.updateMatrixWorld(true);
  return group;
}

const paperVertex = `
varying vec3 worldPosition;
void main() {
  worldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(worldPosition, 1.0);
}
`;

const paperFragment = `
varying vec3 worldPosition;
uniform vec3 lamp;
uniform sampler2D liveMask;
uniform mat4 liveMatrix;
uniform int count;
uniform sampler2D printMask0;
uniform sampler2D printMask1;
uniform sampler2D printMask2;
uniform sampler2D printMask3;
uniform sampler2D printMask4;
uniform mat4 printMatrix[5];
uniform vec3 ink[5];

float grain(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float sampleMask(sampler2D mask, mat4 matrix) {
  vec4 q = matrix * vec4(worldPosition, 1.0);
  vec2 uv = q.xy / q.w * .5 + .5;
  if (q.w <= 0.0 || min(uv.x, uv.y) < 0.002 || max(uv.x, uv.y) > .998) return 0.0;
  return texture2D(mask, uv).r;
}
vec3 transferInk(vec3 paper, vec3 color, float density, float tooth) {
  return paper * mix(vec3(1.0), color, density * tooth);
}
void main() {
  vec2 pos = worldPosition.xy;
  float dust = grain(floor(pos * 202.0));
  float fiber = grain(floor(pos * vec2(640., 178.)));
  float tooth = .69 + .28 * dust + .03 * fiber;
  float spill = exp(-dot((lamp.xy-pos)*vec2(.14,.20),(lamp.xy-pos)*vec2(.14,.20)));
  vec3 base = vec3(.879,.828,.714) * (.80 + .19*spill) * (.956 + .029*dust + .016*fiber);
  if (count > 0) base = transferInk(base, ink[0], sampleMask(printMask0, printMatrix[0]), tooth);
  if (count > 1) base = transferInk(base, ink[1], sampleMask(printMask1, printMatrix[1]), tooth);
  if (count > 2) base = transferInk(base, ink[2], sampleMask(printMask2, printMatrix[2]), tooth);
  if (count > 3) base = transferInk(base, ink[3], sampleMask(printMask3, printMatrix[3]), tooth);
  if (count > 4) base = transferInk(base, ink[4], sampleMask(printMask4, printMatrix[4]), tooth);
  float penumbra = sampleMask(liveMask, liveMatrix);
  base *= mix(vec3(1.0), vec3(.60,.59,.59), penumbra * .71);
  vec2 edge = vec2(5.60, 2.975) - abs(pos);
  float trim = step(.032, min(edge.x,edge.y));
  base *= mix(.85, 1.0, trim);
  gl_FragColor = vec4(base, 1.0);
}
`;

export function makeWebGL(canvas, palette) {
  const context = canvas.getContext('webgl2', {antialias:true, alpha:false});
  if (!context) throw new Error('WebGL 2 unavailable');
  const renderer = new T.WebGLRenderer({canvas, context});
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene();
  scene.background = new T.Color('#aba393');
  const paperGeo = new T.PlaneGeometry(paperWidth,paperHeight);
  const point = new T.PointLight(0xffe3bd, 37, 21, 1.5);
  const windowLight = new T.DirectionalLight(0xe0eafa, 2.08);
  windowLight.position.set(5.4, 8.5, 5.1);
  scene.add(new T.HemisphereLight(0xeae7df,0x38281e,1.85), point, windowLight);
  const body = sculpture();
  scene.add(body);
  const castScene = new T.Scene();
  castScene.background = new T.Color(0x000000);
  const silhouette = body.clone();
  const white = new T.MeshBasicMaterial({color:0xffffff, side:T.DoubleSide, toneMapped:false});
  silhouette.traverse((node) => { if (node.isMesh) node.material = white; });
  castScene.add(silhouette);

  const camera = new T.OrthographicCamera(-6.2,6.2,3.7,-3.7,.1,35);
  const projector = new T.PerspectiveCamera(112, 1, .3, 16);
  const maskSize = canvas.clientWidth < 840 ? 768 : 1008;
  const makeMask = () => new T.WebGLRenderTarget(maskSize, maskSize, {samples:2,depthBuffer:false});
  const live = makeMask();
  const captures = Array.from({length:maxStamps}, makeMask);
  const matrices = Array.from({length:maxStamps}, () => new T.Matrix4());
  const inks = Array.from({length:maxStamps}, () => new T.Vector3(1,1,1));
  const uniforms = {
    lamp:{value:new T.Vector3()}, liveMask:{value:live.texture}, liveMatrix:{value:new T.Matrix4()},
    count:{value:0}, printMatrix:{value:matrices}, ink:{value:inks},
  };
  captures.forEach((target, i) => { uniforms['printMask'+i] = {value:target.texture}; });
  const paperMat = new T.ShaderMaterial({ uniforms, vertexShader:paperVertex, fragmentShader:paperFragment });
  scene.add(new T.Mesh(paperGeo,paperMat));
  const frameGeo = new T.BoxGeometry(paperWidth+.14,paperHeight+.16,.15);
  const frameMat = new T.MeshStandardMaterial({color:0x867a66, roughness:.92});
  const frame = new T.Mesh(frameGeo,frameMat);
  frame.position.z = -.09;
  scene.add(frame);

  let rendererFrame = 0;
  let layout = { viewWidth:12, viewHeight:6.9 };

  function paintMask(target, position, matrix) {
    const lamp = toLight(position);
    projector.position.copy(lamp);
    projector.lookAt(lamp.x,lamp.y,0);
    projector.updateMatrixWorld(true);
    matrix.multiplyMatrices(projector.projectionMatrix,projector.matrixWorldInverse);
    renderer.setRenderTarget(target);
    renderer.render(castScene,projector);
    renderer.setRenderTarget(null);
  }

  function print(stamps) {
    for (const [i, stamp] of stamps.entries()) {
      paintMask(captures[i],stamp.position,matrices[i]);
      inks[i].set(...palette[stamp.ink].shader);
    }
    uniforms.count.value = stamps.length;
  }

  function draw(position) {
    point.position.copy(toLight(position));
    uniforms.lamp.value.copy(point.position);
    paintMask(live,position,uniforms.liveMatrix.value);
    renderer.render(scene,camera);
    rendererFrame++;
  }

  function size(width,height) {
    if (width < 1 || height < 1) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
    renderer.setSize(width,height,false);
    const aspect = width/height;
    const viewWidth = aspect < 1.4 ? 9.1 : Math.max(12, aspect * 6.6);
    const viewHeight = viewWidth/aspect;
    layout = {viewWidth,viewHeight};
    camera.left = -viewWidth/2;
    camera.right = viewWidth/2;
    camera.top = viewHeight/2;
    camera.bottom = -viewHeight/2;
    const cameraX = aspect < 1.4 ? -.14 : .76;
    camera.position.set(cameraX,.94,13);
    camera.lookAt(-.03,0,0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
  }

  function destroy() {
    body.traverse((node) => { if (node.isMesh) {node.geometry.dispose();node.material.dispose();} });
    [white,paperGeo,paperMat,frameGeo,frameMat,live,...captures].forEach((resource) => resource.dispose());
    renderer.dispose();
  }

  return { mode:'webgl', size, print, draw, destroy, progress:()=>({ frame:rendererFrame, ...layout }) };
}

export function makeFlat(canvas,palette) {
  const ctx = canvas.getContext('2d');
  const form = sculpture();
  const faces = [];
  form.traverse((node) => {
    if (!node.isMesh) return;
    const {geometry,matrixWorld,material} = node;
    const positions = geometry.getAttribute('position');
    const index = geometry.getIndex();
    const count = index?.count || positions.count;
    const vertex = (at) => new T.Vector3().fromBufferAttribute(positions,index ? index.getX(at) : at).applyMatrix4(matrixWorld);
    for (let i=0;i<count;i+=3) {
      faces.push({p:[vertex(i),vertex(i+1),vertex(i+2)], color:'#'+material.color.getHexString()});
    }
    node.geometry.dispose();
    node.material.dispose();
  });
  faces.sort((a,b)=>a.p[0].z-b.p[0].z);
  let width = 0;
  let height = 0;
  let ratio = 1;
  let sceneScale = 1;
  let stamps = [];
  let frame = 0;

  function size(w,h){
    width=w; height=h;
    ratio=Math.min(devicePixelRatio||1,1.65);
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
    sceneScale=Math.min(width/(width/height < 1.4 ? 9.1 : 12),height/6.6);
  }

  function outline(position, image){
    const path = new Path2D();
    const light = position ? toLight(position) : null;
    for (const face of image) {
      const v = face.p.map(({x,y,z})=>{
        if (!light) return [x,y];
        const t=light.z/(light.z-z);
        return [light.x+t*(x-light.x),light.y+t*(y-light.y)];
      });
      const [a,b,c] = v;
      if ((b[0]-a[0])*(c[1]-a[1]) < (b[1]-a[1])*(c[0]-a[0])) [v[1],v[2]]=[v[2],v[1]];
      path.moveTo(...a);path.lineTo(...v[1]);path.lineTo(...v[2]);path.closePath();
    }
    return path;
  }

  function draw(position){
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.fillStyle='#aaa192';
    ctx.fillRect(0,0,width,height);
    ctx.translate(width/2,height/2);
    ctx.scale(sceneScale,-sceneScale);
    ctx.fillStyle='#746759';
    ctx.fillRect(-5.65,-3.03,11.3,6.06);
    ctx.fillStyle='#d9cbb2';
    ctx.fillRect(-5.6,-2.98,11.2,5.96);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-5.6,-2.98,11.2,5.96);
    ctx.clip();
    ctx.globalCompositeOperation='multiply';
    for(const capture of stamps) {
      ctx.fillStyle=palette[capture.ink].blend;
      ctx.fill(outline(capture.position,faces));
    }
    ctx.fillStyle='#51414c52';
    ctx.fill(outline(position,faces));
    ctx.restore();
    for (const face of faces) {
      ctx.fillStyle=face.color;
      ctx.fill(outline(null,[face]));
    }
    frame++;
  }
  return {mode:'flat', size, print:(newStamps)=>{stamps=newStamps;}, draw, destroy(){}, progress:()=>({frame})};
}
