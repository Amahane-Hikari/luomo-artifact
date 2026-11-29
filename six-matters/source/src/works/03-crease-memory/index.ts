import './style.css';
import * as THREE from 'three';
import type { ExhibitContext, ExhibitDefinition, ExhibitInstance } from '../../core/types';
import { FrameProfiler, getTargetDpr } from '../../core/perf';
import { renderFallbackNotice } from '../../core/webgl';
import { PaperPhysics } from './physics';
import { PaperAudio } from './audio';

type ToolKind = 'fold' | 'score-m' | 'score-v' | 'orbit';

function createCottonTexture(
  baseHex: string,
  grainAlpha: number,
): { canvas: HTMLCanvasElement; ctx2d: CanvasRenderingContext2D; tex: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 768;
  const ctx2d = canvas.getContext('2d')!;
  paintCottonBase(ctx2d, canvas.width, canvas.height, baseHex, grainAlpha);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { canvas, ctx2d, tex };
}

function paintCottonBase(
  ctx2d: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseHex: string,
  grainAlpha: number,
): void {
  ctx2d.fillStyle = baseHex;
  ctx2d.fillRect(0, 0, w, h);

  // Subtle cotton paper fiber speckles and laid-paper faint lines
  ctx2d.strokeStyle = `rgba(92, 76, 62, ${grainAlpha * 0.32})`;
  ctx2d.lineWidth = 1;
  for (let y = 0; y < h; y += 6) {
    ctx2d.beginPath();
    ctx2d.moveTo(0, y);
    ctx2d.lineTo(w, y);
    ctx2d.stroke();
  }

  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const len = 2 + Math.random() * 8;
    const ang = Math.random() * Math.PI;
    ctx2d.strokeStyle =
      Math.random() > 0.5
        ? `rgba(255, 250, 240, ${grainAlpha})`
        : `rgba(80, 64, 52, ${grainAlpha * 0.7})`;
    ctx2d.beginPath();
    ctx2d.moveTo(x, y);
    ctx2d.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx2d.stroke();
  }

  // Fine border deckle frame accent
  ctx2d.strokeStyle = 'rgba(60, 48, 40, 0.08)';
  ctx2d.lineWidth = 2;
  ctx2d.strokeRect(10, 10, w - 20, h - 20);
}

function drawCreaseMark(
  ctx2d: CanvasRenderingContext2D,
  w: number,
  h: number,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  sign: 1 | -1,
  isBack: boolean,
): void {
  ctx2d.save();
  ctx2d.beginPath();
  ctx2d.moveTo(u0 * w, (1 - v0) * h);
  ctx2d.lineTo(u1 * w, (1 - v1) * h);
  ctx2d.setLineDash(sign === 1 ? [10, 6] : [4, 5]);
  ctx2d.lineWidth = 2.4;
  ctx2d.strokeStyle = isBack
    ? sign === 1
      ? 'rgba(255, 238, 224, 0.58)'
      : 'rgba(68, 16, 8, 0.42)'
    : sign === 1
      ? 'rgba(182, 58, 36, 0.48)'
      : 'rgba(56, 52, 46, 0.46)';
  ctx2d.stroke();

  // Subtle paper fiber crease-wear glow beside scored groove
  ctx2d.setLineDash([]);
  ctx2d.lineWidth = 6;
  ctx2d.strokeStyle = isBack ? 'rgba(255, 232, 215, 0.14)' : 'rgba(120, 105, 92, 0.10)';
  ctx2d.stroke();
  ctx2d.restore();
}

export const creaseMemoryExhibit: ExhibitDefinition = {
  meta: {
    index: '03',
    id: 'crease-memory',
    slug: 'crease-memory',
    titleZh: '折痕记忆',
    titleEn: 'Crease Memory',
    medium: 'Three.js · 3D XPBD 弹性薄壳与折痕塑性力学',
    tagline: '在棉白与朱砂双面 3D 实体纸张上划出山谷折痕并亲手捏角翻折，累积纸张折痕记忆。',
    accent: '#c94127',
    bgTone: '#e6dfd5',
    textTone: '#241f1b',
  },

  mount(ctx: ExhibitContext): ExhibitInstance {
    const root = document.createElement('section');
    root.className = 'crease-root';
    root.dataset.tool = 'fold';
    root.setAttribute('aria-label', '折痕记忆 3D 实体折纸物理体验');

    const canvas = document.createElement('canvas');
    canvas.className = 'crease-canvas';
    root.appendChild(canvas);

    // SVG live drafting guide while scoring a crease line
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'crease-overlay-svg');
    const guideLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    guideLine.setAttribute('stroke', '#c94127');
    guideLine.setAttribute('stroke-width', '2');
    guideLine.setAttribute('stroke-dasharray', '6 5');
    guideLine.setAttribute('visibility', 'hidden');
    svg.appendChild(guideLine);
    root.appendChild(svg);

    const top = document.createElement('header');
    top.className = 'crease-top';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'crease-chip';
    backBtn.textContent = '← 展厅';
    backBtn.addEventListener('click', () => ctx.navigate('/'));

    const brand = document.createElement('div');
    brand.className = 'crease-brand';
    brand.innerHTML = `<div class="crease-kicker">03 · CREASE MEMORY</div><h1 class="crease-title">折痕记忆</h1>`;

    const soundBtn = document.createElement('button');
    soundBtn.type = 'button';
    soundBtn.className = 'crease-chip';
    const syncSound = (on: boolean) => {
      soundBtn.textContent = on ? '纸声：开' : '纸声：关';
      soundBtn.setAttribute('aria-pressed', String(on));
    };
    syncSound(ctx.audio.isEnabled());
    soundBtn.addEventListener('click', () => {
      void ctx.audio.toggle();
    });
    const unsubAudio = ctx.audio.onChange(syncSound);

    top.append(backBtn, brand, soundBtn);
    root.appendChild(top);

    const memTag = document.createElement('div');
    memTag.className = 'crease-memory-tag';
    memTag.textContent = '已刻折痕 0 · 塑性记忆 0%';
    root.appendChild(memTag);

    const bottom = document.createElement('div');
    bottom.className = 'crease-bottom';

    const guide = document.createElement('div');
    guide.className = 'crease-guide';
    guide.textContent =
      '「提折」模式下直接捏起任意纸角拉升翻折，朱砂内面即刻翻出；切至「山折/谷折」在纸面两点划出永久折痕；右键或方向键旋转视角。';

    const toolbar = document.createElement('div');
    toolbar.className = 'crease-toolbar';

    const toolSeg = document.createElement('div');
    toolSeg.className = 'crease-seg';
    toolSeg.setAttribute('role', 'group');
    toolSeg.setAttribute('aria-label', '操作模式');

    const toolMap: Array<{ id: ToolKind; label: string }> = [
      { id: 'fold', label: '提折纸角' },
      { id: 'score-m', label: '划山折 ▲' },
      { id: 'score-v', label: '划谷折 ▼' },
      { id: 'orbit', label: '环绕' },
    ];
    const toolBtns = new Map<ToolKind, HTMLButtonElement>();
    for (const t of toolMap) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'crease-btn';
      b.textContent = t.label;
      b.setAttribute('aria-pressed', String(t.id === 'fold'));
      b.addEventListener('click', () => setTool(t.id));
      toolBtns.set(t.id, b);
      toolSeg.appendChild(b);
    }

    const presetSeg = document.createElement('div');
    presetSeg.className = 'crease-seg';
    const presetDefs: Array<{ id: 'diagonal' | 'accordion' | 'bird'; label: string }> = [
      { id: 'diagonal', label: '斜折起势' },
      { id: 'accordion', label: '屏风折' },
      { id: 'bird', label: '穹顶折' },
    ];
    for (const p of presetDefs) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'crease-btn';
      b.textContent = p.label;
      b.addEventListener('click', () => applyPreset(p.id));
      presetSeg.appendChild(b);
    }

    const paperSeg = document.createElement('div');
    paperSeg.className = 'crease-seg';
    const flattenBtn = document.createElement('button');
    flattenBtn.type = 'button';
    flattenBtn.className = 'crease-btn';
    flattenBtn.textContent = '压平(留痕)';
    const freshBtn = document.createElement('button');
    freshBtn.type = 'button';
    freshBtn.className = 'crease-btn';
    freshBtn.textContent = '换新棉纸';
    paperSeg.append(flattenBtn, freshBtn);

    toolbar.append(toolSeg, presetSeg, paperSeg);
    bottom.append(guide, toolbar);
    root.appendChild(bottom);

    ctx.container.appendChild(root);

    // Three.js Renderer
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      renderFallbackNotice(
        root,
        '当前环境无法初始化 Three.js WebGL 渲染器',
        '《折痕记忆》需要 WebGL 实时渲染三维弹性纸面与软阴影。',
        () => ctx.navigate('/'),
      );
      return {
        unmount() {
          unsubAudio();
          root.remove();
        },
      };
    }

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    const glCtx = renderer.getContext();
    const dbg = glCtx.getExtension('WEBGL_debug_renderer_info');
    const rendererName = dbg
      ? String(glCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
      : String(glCtx.getParameter(glCtx.RENDERER));

    const scene = new THREE.Scene();
    // Cooler slate-taupe architectural cutting mat backdrop so BOTH cotton ivory paper & vermilion underside pop crisply!
    scene.background = new THREE.Color('#5b5e63');
    scene.fog = new THREE.Fog('#5b5e63', 9.0, 20.0);

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40);

    const hemi = new THREE.HemisphereLight('#fffdf8', '#484c52', 0.96);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff8ed', 1.52);
    keyLight.position.set(3.0, 5.2, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 14.0;
    keyLight.shadow.camera.left = -2.6;
    keyLight.shadow.camera.right = 2.6;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -2.6;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.012;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#ffd7c2', 0.42);
    rimLight.position.set(-3.2, 2.5, -2.6);
    scene.add(rimLight);

    // Architectural drafting cutting mat
    const deskGeo = new THREE.PlaneGeometry(20, 20);
    const deskMat = new THREE.MeshStandardMaterial({
      color: '#565a60',
      roughness: 0.90,
      metalness: 0.04,
    });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = 0;
    desk.receiveShadow = true;
    scene.add(desk);

    const matFramePts = [
      new THREE.Vector3(-1.38, 0.002, -1.38),
      new THREE.Vector3(1.38, 0.002, -1.38),
      new THREE.Vector3(1.38, 0.002, 1.38),
      new THREE.Vector3(-1.38, 0.002, 1.38),
      new THREE.Vector3(-1.38, 0.002, -1.38),
    ];
    const frameGeo = new THREE.BufferGeometry().setFromPoints(matFramePts);
    const frameMat = new THREE.LineBasicMaterial({ color: '#c4bfb6', transparent: true, opacity: 0.34 });
    const deskFrame = new THREE.Line(frameGeo, frameMat);
    scene.add(deskFrame);

    // Physics & Dual-Sided Cotton/Vermilion Paper Meshes
    const physics = new PaperPhysics(16, 2.24);
    const audio = new PaperAudio(ctx.audio);
    const profiler = new FrameProfiler('crease-memory', rendererName);

    const frontTexPack = createCottonTexture('#f6f1e8', 0.14);
    const backTexPack = createCottonTexture('#c94127', 0.11);

    const frontPosArr = new Float32Array(physics.pos.length);
    const backPosArr = new Float32Array(physics.pos.length);
    frontPosArr.set(physics.pos);
    backPosArr.set(physics.pos);

    const frontGeo = new THREE.BufferGeometry();
    frontGeo.setAttribute('position', new THREE.BufferAttribute(frontPosArr, 3));
    frontGeo.setAttribute('uv', new THREE.BufferAttribute(physics.uvs, 2));
    frontGeo.setIndex(new THREE.BufferAttribute(physics.frontIndices, 1));
    frontGeo.computeVertexNormals();

    const backGeo = new THREE.BufferGeometry();
    backGeo.setAttribute('position', new THREE.BufferAttribute(backPosArr, 3));
    backGeo.setAttribute('uv', new THREE.BufferAttribute(physics.uvs, 2));
    backGeo.setIndex(new THREE.BufferAttribute(physics.backIndices, 1));
    backGeo.computeVertexNormals();

    const frontMat = new THREE.MeshStandardMaterial({
      map: frontTexPack.tex,
      roughness: 0.84,
      metalness: 0.0,
      side: THREE.FrontSide,
    });
    const backMat = new THREE.MeshStandardMaterial({
      map: backTexPack.tex,
      roughness: 0.62,
      metalness: 0.04,
      side: THREE.FrontSide,
    });

    const frontMesh = new THREE.Mesh(frontGeo, frontMat);
    frontMesh.castShadow = true;
    frontMesh.receiveShadow = true;
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.castShadow = true;
    backMesh.receiveShadow = true;
    scene.add(frontMesh, backMesh);

    // Subtle grab indicator dot on the sheet
    const pinGeo = new THREE.SphereGeometry(0.032, 16, 16);
    const pinMat = new THREE.MeshStandardMaterial({
      color: '#c94127',
      roughness: 0.35,
      emissive: '#6e1a0c',
      emissiveIntensity: 0.25,
    });
    const pinMesh = new THREE.Mesh(pinGeo, pinMat);
    pinMesh.visible = false;
    scene.add(pinMesh);

    function repaintTextures(): void {
      paintCottonBase(frontTexPack.ctx2d, frontTexPack.canvas.width, frontTexPack.canvas.height, '#f6f1e8', 0.14);
      paintCottonBase(backTexPack.ctx2d, backTexPack.canvas.width, backTexPack.canvas.height, '#c94127', 0.11);
      for (const c of physics.creases) {
        drawCreaseMark(frontTexPack.ctx2d, frontTexPack.canvas.width, frontTexPack.canvas.height, c.u0, c.v0, c.u1, c.v1, c.sign, false);
        drawCreaseMark(backTexPack.ctx2d, backTexPack.canvas.width, backTexPack.canvas.height, c.u0, c.v0, c.u1, c.v1, c.sign, true);
      }
      frontTexPack.tex.needsUpdate = true;
      backTexPack.tex.needsUpdate = true;
    }

    function syncMemLabel(): void {
      const memPct = Math.round(physics.getAverageCreaseMemory() * 100);
      memTag.textContent = `已刻折痕 ${physics.creases.length} · 塑性记忆 ${memPct}%`;
    }

    function applyPreset(kind: 'diagonal' | 'accordion' | 'bird'): void {
      physics.applyPreset(kind);
      repaintTextures();
      audio.playScore();
      syncMemLabel();
    }

    // Start with a bold sculptural corner fold cleanly revealing the cotton ivory front + vermilion lacquer underside
    physics.applyPreset('diagonal');
    repaintTextures();
    syncMemLabel();

    flattenBtn.addEventListener('click', () => {
      physics.flattenWithMemory();
      audio.playRustle(0.35);
      syncMemLabel();
    });

    freshBtn.addEventListener('click', () => {
      physics.resetVirgin();
      repaintTextures();
      audio.playRustle(0.45);
      syncMemLabel();
    });

    // Camera orbit state — generous museum studio framing so entire folded sheet stays well clear of HUD on all viewports
    let tool: ToolKind = 'fold';
    let camYaw = 0.58;
    let targetYaw = 0.58;
    let camPitch = 0.84;
    let targetPitch = 0.84;
    let camDist = 5.25;
    let targetDist = 5.25;
    let reducedMotion = ctx.reducedMotion;
    let foldActions = 0;

    function setTool(next: ToolKind): void {
      tool = next;
      root.dataset.tool = next;
      toolBtns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === next)));
    }

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const deskPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitTmp = new THREE.Vector3();

    let pointerDown = false;
    let activeAction: 'fold' | 'score' | 'orbit' = 'fold';
    let lastClientX = 0;
    let lastClientY = 0;
    let grabOrigin: [number, number, number] = [0, 0, 0];
    let scoreStartUV: [number, number] | null = null;
    let scoreStartScreen: [number, number] | null = null;

    function raycastPaper(clientX: number, clientY: number) {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects([frontMesh, backMesh], false);
      return hits.length > 0 ? hits[0] : null;
    }

    function raycastDesk(clientX: number, clientY: number): THREE.Vector3 | null {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      return raycaster.ray.intersectPlane(deskPlane, hitTmp) ? hitTmp.clone() : null;
    }

    function findNearestVertex(worldPt: THREE.Vector3): number {
      let best = 0;
      let bestD = Infinity;
      for (let i = 0; i < physics.count; i++) {
        const dx = physics.pos[i * 3] - worldPt.x;
        const dy = physics.pos[i * 3 + 1] - worldPt.y;
        const dz = physics.pos[i * 3 + 2] - worldPt.z;
        const d = dx * dx + dy * dy + dz * dz;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      return best;
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.target !== canvas) return;
      void ctx.audio.unlockIfEnabled();
      canvas.setPointerCapture(e.pointerId);
      pointerDown = true;
      lastClientX = e.clientX;
      lastClientY = e.clientY;

      if (e.button === 2 || e.shiftKey || tool === 'orbit') {
        activeAction = 'orbit';
        root.classList.add('is-grabbing');
        return;
      }

      const hit = raycastPaper(e.clientX, e.clientY);
      if (!hit) {
        // Dragging outside the paper smoothly orbits the camera
        activeAction = 'orbit';
        root.classList.add('is-grabbing');
        return;
      }

      if (tool === 'score-m' || tool === 'score-v') {
        activeAction = 'score';
        if (hit.uv) {
          scoreStartUV = [hit.uv.x, hit.uv.y];
          const rect = root.getBoundingClientRect();
          scoreStartScreen = [e.clientX - rect.left, e.clientY - rect.top];
          guideLine.setAttribute('x1', String(scoreStartScreen[0]));
          guideLine.setAttribute('y1', String(scoreStartScreen[1]));
          guideLine.setAttribute('x2', String(scoreStartScreen[0]));
          guideLine.setAttribute('y2', String(scoreStartScreen[1]));
          guideLine.setAttribute('stroke', tool === 'score-m' ? '#c94127' : '#241f1b');
          guideLine.setAttribute('visibility', 'visible');
        }
      } else {
        activeAction = 'fold';
        const vIdx = findNearestVertex(hit.point);
        grabOrigin = [physics.pos[vIdx * 3], physics.pos[vIdx * 3 + 1], physics.pos[vIdx * 3 + 2]];
        physics.beginGrab(vIdx, [hit.point.x, Math.max(0.14, hit.point.y + 0.14), hit.point.z]);
        pinMesh.position.set(hit.point.x, Math.max(0.14, hit.point.y + 0.14), hit.point.z);
        pinMesh.visible = true;
        root.classList.add('is-grabbing');
        foldActions++;
        if (foldActions > 2) guide.style.opacity = '0.45';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerDown) return;
      if (activeAction === 'orbit') {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        targetYaw -= dx * 0.007;
        targetPitch = Math.max(0.28, Math.min(1.42, targetPitch + dy * 0.006));
      } else if (activeAction === 'score' && scoreStartScreen) {
        const rect = root.getBoundingClientRect();
        guideLine.setAttribute('x2', String(e.clientX - rect.left));
        guideLine.setAttribute('y2', String(e.clientY - rect.top));
      } else if (activeAction === 'fold') {
        const deskPt = raycastDesk(e.clientX, e.clientY);
        if (deskPt) {
          const travel = Math.hypot(deskPt.x - grabOrigin[0], deskPt.z - grabOrigin[2]);
          const arcLift = Math.sin(Math.min(1, travel / 2.1) * Math.PI) * 0.68 + 0.14;
          const target: [number, number, number] = [
            Math.max(-1.45, Math.min(1.45, deskPt.x)),
            Math.min(0.95, arcLift),
            Math.max(-1.45, Math.min(1.45, deskPt.z)),
          ];
          physics.updateGrab(target);
          pinMesh.position.set(target[0], target[1], target[2]);
        }
      }
      lastClientX = e.clientX;
      lastClientY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      root.classList.remove('is-grabbing');

      if (activeAction === 'score') {
        guideLine.setAttribute('visibility', 'hidden');
        if (scoreStartUV) {
          const hit = raycastPaper(e.clientX, e.clientY);
          if (hit && hit.uv) {
            const sign: 1 | -1 = tool === 'score-m' ? 1 : -1;
            const affected = physics.scoreCrease(
              scoreStartUV[0],
              scoreStartUV[1],
              hit.uv.x,
              hit.uv.y,
              sign,
              1.38,
            );
            if (affected > 0) {
              repaintTextures();
              audio.playScore();
              syncMemLabel();
              foldActions++;
            }
          }
        }
        scoreStartUV = null;
        scoreStartScreen = null;
      } else if (activeAction === 'fold') {
        physics.endGrab();
        pinMesh.visible = false;
        syncMemLabel();
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetDist = Math.max(2.9, Math.min(6.4, targetDist + e.deltaY * 0.0022));
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') ctx.navigate('/');
      else if (e.key === 'ArrowLeft') targetYaw -= 0.22;
      else if (e.key === 'ArrowRight') targetYaw += 0.22;
      else if (e.key === 'ArrowUp') targetPitch = Math.min(1.4, targetPitch + 0.14);
      else if (e.key === 'ArrowDown') targetPitch = Math.max(0.28, targetPitch - 0.14);
      else if (e.key === 'm' || e.key === 'M') setTool('score-m');
      else if (e.key === 'v' || e.key === 'V') setTool('score-v');
      else if (e.key === 'f' || e.key === 'F') setTool('fold');
      else if (e.key === 'r' || e.key === 'R') {
        physics.resetVirgin();
        repaintTextures();
        syncMemLabel();
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);

    let viewW = 1;
    let viewH = 1;
    let dpr = 1;
    const resize = () => {
      const rect = root.getBoundingClientRect();
      viewW = Math.max(1, rect.width);
      viewH = Math.max(1, rect.height);
      dpr = getTargetDpr(2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(viewW, viewH, false);
      camera.aspect = viewW / viewH;
      camera.fov = viewW < viewH ? 52 : 35;
      targetDist = viewW < viewH ? 6.55 : 5.25;
      if (foldActions === 0) camDist = targetDist;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(root);

    const unsubMotion = ctx.onReducedMotionChange((r) => {
      reducedMotion = r;
    });

    let rafId = 0;
    let telemetryTimer = 0;
    let disposed = false;

    const frame = (now: number) => {
      if (disposed) return;
      const dtMs = profiler.tick(now);
      const dt = Math.min(0.033, dtMs / 1000);

      const damp = reducedMotion ? 0.35 : 1 - Math.exp(-9 * dt);
      camYaw += (targetYaw - camYaw) * damp;
      camPitch += (targetPitch - camPitch) * damp;
      camDist += (targetDist - camDist) * damp;

      camera.position.set(
        Math.sin(camYaw) * Math.cos(camPitch) * camDist,
        Math.sin(camPitch) * camDist,
        Math.cos(camYaw) * Math.cos(camPitch) * camDist,
      );
      camera.lookAt(0, 0.12, 0);

      // Step XPBD thin-shell paper physics
      const bendBurst = physics.step(dt);
      if (bendBurst > 0.03) {
        audio.playRustle(bendBurst * 1.4);
      }

      // Sync front & back mesh positions with tiny normal thickness offset (0.0022) for zero z-fighting
      frontPosArr.set(physics.pos);
      frontGeo.attributes.position.needsUpdate = true;
      frontGeo.computeVertexNormals();

      const normals = frontGeo.attributes.normal.array as Float32Array;
      for (let i = 0; i < physics.count; i++) {
        const i3 = i * 3;
        backPosArr[i3] = physics.pos[i3] - normals[i3] * 0.0025;
        backPosArr[i3 + 1] = physics.pos[i3 + 1] - normals[i3 + 1] * 0.0025;
        backPosArr[i3 + 2] = physics.pos[i3 + 2] - normals[i3 + 2] * 0.0025;
      }
      backGeo.attributes.position.needsUpdate = true;
      backGeo.computeVertexNormals();

      renderer.render(scene, camera);

      telemetryTimer += dtMs;
      if (telemetryTimer > 250) {
        telemetryTimer = 0;
        syncMemLabel();
        const snap = profiler.snapshot(dpr, Math.round(viewW * dpr), Math.round(viewH * dpr), reducedMotion, {
          creases: physics.creases.length,
          creaseMemoryPct: Math.round(physics.getAverageCreaseMemory() * 100),
          maxElevation: Number(physics.getMaxElevation().toFixed(3)),
          tool,
          foldActions,
        });
        if (window.__SIX_MATTERS__) {
          window.__SIX_MATTERS__.telemetry = snap;
        }
        ctx.reportTelemetry('crease-memory', snap.extra);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return {
      getStateSnapshot() {
        return {
          creases: physics.creases.length,
          creaseMemoryPct: Math.round(physics.getAverageCreaseMemory() * 100),
          maxElevation: Number(physics.getMaxElevation().toFixed(3)),
          tool,
          foldActions,
        };
      },
      unmount() {
        disposed = true;
        cancelAnimationFrame(rafId);
        ro.disconnect();
        unsubAudio();
        unsubMotion();
        audio.dispose();
        canvas.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        canvas.removeEventListener('wheel', onWheel);
        canvas.removeEventListener('contextmenu', onContextMenu);
        window.removeEventListener('keydown', onKeyDown);

        frontGeo.dispose();
        backGeo.dispose();
        frontMat.dispose();
        backMat.dispose();
        frontTexPack.tex.dispose();
        backTexPack.tex.dispose();
        deskGeo.dispose();
        deskMat.dispose();
        frameGeo.dispose();
        frameMat.dispose();
        pinGeo.dispose();
        pinMat.dispose();
        renderer.dispose();
        root.remove();
      },
    };
  },
};
