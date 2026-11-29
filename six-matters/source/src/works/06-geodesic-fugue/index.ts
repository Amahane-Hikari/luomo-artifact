import './style.css';
import * as THREE from 'three';
import type { ExhibitContext, ExhibitDefinition, ExhibitInstance } from '../../core/types';
import { FrameProfiler, getTargetDpr } from '../../core/perf';
import { renderFallbackNotice } from '../../core/webgl';
import { createMembraneMaterial } from './membrane';
import { ModalAudio, type ScaleMode } from './audio';

interface GravityWell {
  x: number;
  z: number;
  targetMass: number; // + = depression well, - = repulsive peak
  currentMass: number;
  massVel: number;
  softening: number;
}

interface OrbitSphere {
  x: number;
  z: number;
  vx: number;
  vz: number;
  radius: number;
  mass: number;
  isGlass: boolean;
  lastContourBand: number;
  mesh: THREE.Mesh;
  trailPts: Float32Array;
  trailLine: THREE.Line;
  trailHead: number;
  trailCount: number;
}

type ToolMode = 'well' | 'peak' | 'launch-brass' | 'launch-glass';

const ARENA_HALF = 2.52;
const TRAIL_LEN = 58;

export const geodesicFugueExhibit: ExhibitDefinition = {
  meta: {
    index: '06',
    id: 'geodesic-fugue',
    slug: 'geodesic-fugue',
    titleZh: '曲率赋格',
    titleEn: 'Geodesic Fugue',
    medium: 'Three.js 3D 弹性引力曲面 · 辛积分轨道 · 物理模态合成',
    tagline: '在建筑图纸般的 3D 弹性经纬膜上按压出引力凹井，弹射黄铜与玻璃球体编织空间复调。',
    accent: '#b8883b',
    bgTone: '#f3f1eb',
    textTone: '#1f2226',
  },

  mount(ctx: ExhibitContext): ExhibitInstance {
    const root = document.createElement('section');
    root.className = 'fugue-root';
    root.setAttribute('aria-label', '曲率赋格 3D 弹性引力曲面与声律轨道');

    const canvas = document.createElement('canvas');
    canvas.className = 'fugue-canvas';
    root.appendChild(canvas);

    // SVG drafting guide for well press depth ring & sphere launch velocity arrow
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'fugue-overlay-svg');
    const aimLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    aimLine.setAttribute('stroke', '#b8883b');
    aimLine.setAttribute('stroke-width', '2');
    aimLine.setAttribute('stroke-dasharray', '5 4');
    aimLine.setAttribute('visibility', 'hidden');
    const pressCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    pressCircle.setAttribute('fill', 'none');
    pressCircle.setAttribute('stroke', '#1f2226');
    pressCircle.setAttribute('stroke-width', '1.6');
    pressCircle.setAttribute('visibility', 'hidden');
    svg.append(aimLine, pressCircle);
    root.appendChild(svg);

    const top = document.createElement('header');
    top.className = 'fugue-top';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'fugue-chip';
    backBtn.textContent = '← 展厅';
    backBtn.addEventListener('click', () => ctx.navigate('/'));

    const brand = document.createElement('div');
    brand.className = 'fugue-brand';
    brand.innerHTML = `<div class="fugue-kicker">06 · GEODESIC FUGUE</div><h1 class="fugue-title">曲率赋格</h1>`;

    const soundBtn = document.createElement('button');
    soundBtn.type = 'button';
    soundBtn.className = 'fugue-chip';
    const syncSound = (on: boolean) => {
      soundBtn.textContent = on ? '泛音：开' : '泛音：关';
      soundBtn.setAttribute('aria-pressed', String(on));
    };
    syncSound(ctx.audio.isEnabled());
    soundBtn.addEventListener('click', () => {
      void ctx.audio.toggle();
    });
    const unsubAudio = ctx.audio.onChange(syncSound);

    top.append(backBtn, brand, soundBtn);
    root.appendChild(top);

    const scoreEl = document.createElement('aside');
    scoreEl.className = 'fugue-score';
    scoreEl.setAttribute('aria-live', 'polite');
    root.appendChild(scoreEl);

    const bottom = document.createElement('div');
    bottom.className = 'fugue-bottom';

    const hint = document.createElement('div');
    hint.className = 'fugue-hint';
    hint.textContent =
      '按住曲面压出深浅不一的引力井（长按更深，单击已有井口回弹释放）；切至「发黄铜球/发玻璃球」拖动弹射轨道，穿过等高线激起声律光环与纯律泛音。';

    const controls = document.createElement('div');
    controls.className = 'fugue-controls';

    const modeGroup = document.createElement('div');
    modeGroup.className = 'fugue-group';
    const modes: Array<{ id: ToolMode; label: string }> = [
      { id: 'well', label: '压引力井' },
      { id: 'peak', label: '拉斥力峰' },
      { id: 'launch-brass', label: '发黄铜球' },
      { id: 'launch-glass', label: '发玻璃球' },
    ];
    const modeBtns = new Map<ToolMode, HTMLButtonElement>();
    for (const m of modes) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fugue-btn';
      b.textContent = m.label;
      b.setAttribute('aria-pressed', String(m.id === 'well'));
      b.addEventListener('click', () => setMode(m.id));
      modeBtns.set(m.id, b);
      modeGroup.appendChild(b);
    }

    const tuneGroup = document.createElement('div');
    tuneGroup.className = 'fugue-group';
    const scales: Array<{ id: ScaleMode; label: string }> = [
      { id: 'just', label: '纯律' },
      { id: 'glass', label: '清音' },
      { id: 'bronze', label: '古铜' },
    ];
    const scaleBtns = new Map<ScaleMode, HTMLButtonElement>();
    for (const s of scales) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fugue-btn';
      b.textContent = s.label;
      b.setAttribute('aria-pressed', String(s.id === 'just'));
      b.addEventListener('click', () => {
        audio.scale = s.id;
        scaleBtns.forEach((btn, id) => btn.setAttribute('aria-pressed', String(id === s.id)));
      });
      scaleBtns.set(s.id, b);
      tuneGroup.appendChild(b);
    }

    const utilGroup = document.createElement('div');
    utilGroup.className = 'fugue-group';
    const clearSpheresBtn = document.createElement('button');
    clearSpheresBtn.type = 'button';
    clearSpheresBtn.className = 'fugue-btn';
    clearSpheresBtn.textContent = '清空球体';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'fugue-btn';
    resetBtn.textContent = '重置曲率';
    utilGroup.append(clearSpheresBtn, resetBtn);

    controls.append(modeGroup, tuneGroup, utilGroup);
    bottom.append(hint, controls);
    root.appendChild(bottom);

    ctx.container.appendChild(root);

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
        '《曲率赋格》需要 WebGL 实时渲染三维弹性曲面与测地线轨道。',
        () => ctx.navigate('/'),
      );
      return {
        unmount() {
          unsubAudio();
          root.remove();
        },
      };
    }

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const glCtx = renderer.getContext();
    const dbg = glCtx.getExtension('WEBGL_debug_renderer_info');
    const rendererName = dbg
      ? String(glCtx.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
      : String(glCtx.getParameter(glCtx.RENDERER));

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f3f1eb');

    const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 40);

    const hemi = new THREE.HemisphereLight('#ffffff', '#d8d2c6', 1.15);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight('#fffbf2', 1.55);
    keyLight.position.set(3.5, 6.2, 3.2);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight('#dce6f2', 0.48);
    fillLight.position.set(-4.0, 3.0, -2.5);
    scene.add(fillLight);

    // High-density 3D elastic coordinate membrane
    const memGeo = new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2, 96, 96);
    memGeo.rotateX(-Math.PI / 2);
    const memMat = createMembraneMaterial();
    const memMesh = new THREE.Mesh(memGeo, memMat);
    scene.add(memMesh);

    // Shared sphere geometries & tactile PBR materials
    const brassGeo = new THREE.SphereGeometry(0.118, 28, 28);
    const glassGeo = new THREE.SphereGeometry(0.098, 28, 28);
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d8a64c',
      emissive: '#4d3209',
      emissiveIntensity: 0.34,
      metalness: 0.36,
      roughness: 0.24,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#3c7ec2',
      emissive: '#102e4d',
      emissiveIntensity: 0.22,
      metalness: 0.08,
      roughness: 0.06,
      transparent: true,
      opacity: 0.68,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
    });

    const audio = new ModalAudio(ctx.audio);
    const profiler = new FrameProfiler('geodesic-fugue', rendererName);

    let mode: ToolMode = 'well';
    let wells: GravityWell[] = [];
    let spheres: OrbitSphere[] = [];
    let ripple = { x: 0, z: 0, amp: 0, phase: 0 };
    const pulses: Array<{ x: number; z: number; age: number; isGlass: number }> = Array.from(
      { length: 6 },
      () => ({ x: 0, z: 0, age: 2.0, isGlass: 0 }),
    );
    let nextPulseSlot = 0;
    let totalChimes = 0;
    let reducedMotion = ctx.reducedMotion;

    let camYaw = 0.62;
    let targetYaw = 0.62;
    let camPitch = 0.84;
    let targetPitch = 0.84;
    let camDist = 8.45;

    function emitAcousticPulse(x: number, z: number, isGlass: boolean): void {
      pulses[nextPulseSlot] = { x, z, age: 0.01, isGlass: isGlass ? 1 : 0 };
      nextPulseSlot = (nextPulseSlot + 1) % pulses.length;
    }

    function setMode(next: ToolMode): void {
      mode = next;
      modeBtns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === next)));
    }

    // Exact CPU mirror of the GLSL surface height & gradient for rock-solid orbital physics
    function evalSurfaceCPU(x: number, z: number): { y: number; gx: number; gz: number } {
      let y = 0;
      let gx = 0;
      let gz = 0;
      for (const w of wells) {
        const dx = x - w.x;
        const dz = z - w.z;
        const r2 = dx * dx + dz * dz;
        const s2 = w.softening * w.softening;
        const invR = 1 / Math.sqrt(r2 + s2);
        const invR3 = invR * invR * invR;
        const fall = Math.exp(-r2 * 0.18);
        y += -w.currentMass * invR * fall;
        const coeff = w.currentMass * (invR3 + 0.36 * invR) * fall;
        gx += dx * coeff;
        gz += dz * coeff;
      }
      if (ripple.amp > 0.002) {
        const dr = Math.hypot(x - ripple.x, z - ripple.z);
        y += Math.exp(-dr * 1.15) * ripple.amp * Math.sin(dr * 9.5 - ripple.phase) * 0.16;
      }
      const ex = Math.max(0, Math.min(1, (Math.abs(x) - 1.72) / 0.76));
      const ez = Math.max(0, Math.min(1, (Math.abs(z) - 1.72) / 0.76));
      const sEx = ex * ex * (3 - 2 * ex);
      const sEz = ez * ez * (3 - 2 * ez);
      const clampEdge = (1 - sEx) * (1 - sEz);
      return { y: y * clampEdge, gx: gx * clampEdge, gz: gz * clampEdge };
    }

    function spawnSphere(x: number, z: number, vx: number, vz: number, isGlass: boolean): void {
      if (spheres.length >= 10) {
        const old = spheres.shift()!;
        scene.remove(old.mesh, old.trailLine);
        old.trailLine.geometry.dispose();
        (old.trailLine.material as THREE.Material).dispose();
      }
      const mesh = new THREE.Mesh(isGlass ? glassGeo : brassGeo, isGlass ? glassMat : brassMat);
      const surf = evalSurfaceCPU(x, z);
      const radius = isGlass ? 0.088 : 0.115;
      mesh.position.set(x, surf.y + radius, z);
      scene.add(mesh);

      const trailPts = new Float32Array(TRAIL_LEN * 3);
      for (let i = 0; i < TRAIL_LEN; i++) {
        trailPts[i * 3] = x;
        trailPts[i * 3 + 1] = surf.y + 0.015;
        trailPts[i * 3 + 2] = z;
      }
      const tGeo = new THREE.BufferGeometry();
      tGeo.setAttribute('position', new THREE.BufferAttribute(trailPts, 3));
      const tMat = new THREE.LineBasicMaterial({
        color: isGlass ? '#2163a8' : '#a86e22',
        transparent: true,
        opacity: 0.78,
      });
      const trailLine = new THREE.Line(tGeo, tMat);
      scene.add(trailLine);

      spheres.push({
        x,
        z,
        vx,
        vz,
        radius,
        mass: isGlass ? 0.72 : 1.35,
        isGlass,
        lastContourBand: Math.floor(surf.y / 0.105),
        mesh,
        trailPts,
        trailLine,
        trailHead: 0,
        trailCount: 1,
      });
    }

    function clearSpheres(): void {
      for (const s of spheres) {
        scene.remove(s.mesh, s.trailLine);
        s.trailLine.geometry.dispose();
        (s.trailLine.material as THREE.Material).dispose();
      }
      spheres = [];
    }

    function seedInitialFugue(): void {
      clearSpheres();
      wells = [
        { x: -0.46, z: 0.08, targetMass: 0.48, currentMass: 0.48, massVel: 0, softening: 0.46 },
        { x: 0.62, z: -0.22, targetMass: 0.34, currentMass: 0.34, massVel: 0, softening: 0.46 },
      ];
      spawnSphere(-1.18, -0.58, 1.32, 0.92, false);
      spawnSphere(1.22, 0.42, -0.95, 1.36, true);
      spawnSphere(0.05, 1.15, 1.48, -0.45, false);
      syncScore();
    }

    function syncScore(): void {
      const wellCount = wells.filter((w) => w.targetMass > 0).length;
      const peakCount = wells.filter((w) => w.targetMass < 0).length;
      scoreEl.innerHTML = `引力井 ${wellCount} · 斥力峰 ${peakCount}<br/>轨道球 ${spheres.length}/10 · 泛音 ${totalChimes}`;
    }

    clearSpheresBtn.addEventListener('click', () => {
      clearSpheres();
      syncScore();
    });
    resetBtn.addEventListener('click', () => {
      totalChimes = 0;
      seedInitialFugue();
    });

    seedInitialFugue();

    // Pointer / Raycast interaction
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const xzPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const planeHit = new THREE.Vector3();

    function clientToPlane(clientX: number, clientY: number): [number, number] | null {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      if (!raycaster.ray.intersectPlane(xzPlane, planeHit)) return null;
      return [planeHit.x, planeHit.z];
    }

    let pointerDown = false;
    let activeAction: 'press-well' | 'launch' | 'orbit' = 'press-well';
    let pressingWell: GravityWell | null = null;
    let pressStartMs = 0;
    let pressSign = 1;
    let launchOriginWorld: [number, number] = [0, 0];
    let launchStartScreen: [number, number] = [0, 0];
    let lastClientX = 0;
    let lastClientY = 0;
    let userActions = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.target !== canvas) return;
      void ctx.audio.unlockIfEnabled();
      canvas.setPointerCapture(e.pointerId);
      pointerDown = true;
      lastClientX = e.clientX;
      lastClientY = e.clientY;

      if (e.shiftKey) {
        activeAction = 'orbit';
        return;
      }

      const pt = clientToPlane(e.clientX, e.clientY);
      if (!pt || Math.abs(pt[0]) > ARENA_HALF - 0.12 || Math.abs(pt[1]) > ARENA_HALF - 0.12) {
        activeAction = 'orbit';
        return;
      }

      userActions++;
      if (userActions > 3) hint.style.opacity = '0.45';

      if (mode === 'launch-brass' || mode === 'launch-glass') {
        activeAction = 'launch';
        launchOriginWorld = pt;
        const rect = root.getBoundingClientRect();
        launchStartScreen = [e.clientX - rect.left, e.clientY - rect.top];
        aimLine.setAttribute('x1', String(launchStartScreen[0]));
        aimLine.setAttribute('y1', String(launchStartScreen[1]));
        aimLine.setAttribute('x2', String(launchStartScreen[0]));
        aimLine.setAttribute('y2', String(launchStartScreen[1]));
        aimLine.setAttribute('stroke', mode === 'launch-glass' ? '#255c93' : '#b8883b');
        aimLine.setAttribute('visibility', 'visible');
        return;
      }

      // Well or Peak mode: clicking an existing well releases it with elastic springback!
      const hitIdx = wells.findIndex((w) => Math.hypot(w.x - pt[0], w.z - pt[1]) < 0.28);
      if (hitIdx >= 0) {
        const removed = wells.splice(hitIdx, 1)[0];
        ripple = { x: removed.x, z: removed.z, amp: 1.0, phase: 0 };
        audio.playWellRelease(removed.targetMass < 0, removed.x);
        // Elastic spring-release imparts a gentle radial sling to nearby spheres!
        for (const s of spheres) {
          const dx = s.x - removed.x;
          const dz = s.z - removed.z;
          const d = Math.hypot(dx, dz) + 0.15;
          if (d < 1.3) {
            const boost = (1.3 - d) * 0.55;
            s.vx += (dx / d) * boost;
            s.vz += (dz / d) * boost;
          }
        }
        pointerDown = false;
        syncScore();
        return;
      }

      // Otherwise begin pressing a new gravity well (or pulling a repulsive peak) — hold longer = deeper!
      activeAction = 'press-well';
      pressSign = e.button === 2 || mode === 'peak' ? -1 : 1;
      pressStartMs = performance.now();
      if (wells.length >= 6) wells.shift();
      pressingWell = {
        x: pt[0],
        z: pt[1],
        targetMass: pressSign * 0.16,
        currentMass: 0,
        massVel: 0,
        softening: 0.45,
      };
      wells.push(pressingWell);
      const rect = root.getBoundingClientRect();
      pressCircle.setAttribute('cx', String(e.clientX - rect.left));
      pressCircle.setAttribute('cy', String(e.clientY - rect.top));
      pressCircle.setAttribute('r', '14');
      pressCircle.setAttribute('stroke', pressSign > 0 ? '#1f2226' : '#b8523d');
      pressCircle.setAttribute('visibility', 'visible');
      syncScore();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerDown) return;
      if (activeAction === 'orbit') {
        targetYaw -= (e.clientX - lastClientX) * 0.0068;
        targetPitch = Math.max(0.45, Math.min(1.42, targetPitch + (e.clientY - lastClientY) * 0.0055));
      } else if (activeAction === 'launch') {
        const rect = root.getBoundingClientRect();
        aimLine.setAttribute('x2', String(e.clientX - rect.left));
        aimLine.setAttribute('y2', String(e.clientY - rect.top));
      } else if (activeAction === 'press-well' && pressingWell) {
        const pt = clientToPlane(e.clientX, e.clientY);
        if (pt) {
          pressingWell.x = Math.max(-ARENA_HALF + 0.25, Math.min(ARENA_HALF - 0.25, pt[0]));
          pressingWell.z = Math.max(-ARENA_HALF + 0.25, Math.min(ARENA_HALF - 0.25, pt[1]));
          const rect = root.getBoundingClientRect();
          pressCircle.setAttribute('cx', String(e.clientX - rect.left));
          pressCircle.setAttribute('cy', String(e.clientY - rect.top));
        }
      }
      lastClientX = e.clientX;
      lastClientY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      pressCircle.setAttribute('visibility', 'hidden');
      aimLine.setAttribute('visibility', 'hidden');

      if (activeAction === 'launch') {
        const pt = clientToPlane(e.clientX, e.clientY);
        let vx = 1.25;
        let vz = 0.65;
        if (pt) {
          vx = (pt[0] - launchOriginWorld[0]) * 1.9;
          vz = (pt[1] - launchOriginWorld[1]) * 1.9;
          const spd = Math.hypot(vx, vz);
          if (spd < 0.25) {
            vx = 1.15;
            vz = 0.72;
          } else if (spd > 3.2) {
            vx = (vx / spd) * 3.2;
            vz = (vz / spd) * 3.2;
          }
        }
        const isGlass = mode === 'launch-glass';
        spawnSphere(launchOriginWorld[0], launchOriginWorld[1], vx, vz, isGlass);
        audio.strikeContour(2, 1.4, isGlass, launchOriginWorld[0]);
        syncScore();
      } else if (activeAction === 'press-well' && pressingWell) {
        ripple = { x: pressingWell.x, z: pressingWell.z, amp: 0.45, phase: 0 };
        pressingWell = null;
      }
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') ctx.navigate('/');
      else if (e.key === '1') setMode('well');
      else if (e.key === '2') setMode('peak');
      else if (e.key === '3') setMode('launch-brass');
      else if (e.key === '4') setMode('launch-glass');
      else if (e.key === ' ') {
        e.preventDefault();
        const isGlass = spheres.length % 2 === 1;
        const ang = Math.random() * Math.PI * 2;
        spawnSphere(Math.cos(ang) * 1.4, Math.sin(ang) * 1.4, -Math.sin(ang) * 1.45, Math.cos(ang) * 1.45, isGlass);
        syncScore();
      } else if (e.key === 'ArrowLeft') targetYaw -= 0.2;
      else if (e.key === 'ArrowRight') targetYaw += 0.2;
      else if (e.key === 'ArrowUp') targetPitch = Math.min(1.4, targetPitch + 0.12);
      else if (e.key === 'ArrowDown') targetPitch = Math.max(0.45, targetPitch - 0.12);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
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
      camDist = viewW < viewH ? 11.4 : 8.55;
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

      // Grow held gravity well depth smoothly with press duration
      if (pressingWell && pointerDown && activeAction === 'press-well') {
        const heldSec = (now - pressStartMs) * 0.001;
        const mag = Math.min(0.82, 0.16 + heldSec * 0.42);
        pressingWell.targetMass = pressSign * mag;
        pressCircle.setAttribute('r', String((14 + mag * 34).toFixed(1)));
      }

      // Elastic spring-damper membrane oscillation for each well
      for (const w of wells) {
        const force = (w.targetMass - w.currentMass) * 54.0 - w.massVel * 7.8;
        w.massVel += force * dt;
        w.currentMass += w.massVel * dt;
      }

      if (ripple.amp > 0.002) {
        ripple.phase += dt * 11.5;
        ripple.amp *= Math.exp(-2.4 * dt);
      }

      // Symplectic Velocity Verlet orbital stepping (6 substeps)
      const simDt = reducedMotion ? dt * 0.45 : dt;
      const substeps = 6;
      const sdt = simDt / substeps;
      const gravScale = 3.85;

      for (let step = 0; step < substeps; step++) {
        for (const s of spheres) {
          const surf1 = evalSurfaceCPU(s.x, s.z);
          const ax1 = -surf1.gx * gravScale;
          const az1 = -surf1.gz * gravScale;

          s.vx += ax1 * 0.5 * sdt;
          s.vz += az1 * 0.5 * sdt;
          s.x += s.vx * sdt;
          s.z += s.vz * sdt;

          // Soft curved boundary cushion so spheres remain in orbit on the drafting membrane
          const limit = ARENA_HALF - 0.18;
          if (Math.abs(s.x) > limit) {
            s.x = Math.sign(s.x) * limit;
            s.vx *= -0.86;
          }
          if (Math.abs(s.z) > limit) {
            s.z = Math.sign(s.z) * limit;
            s.vz *= -0.86;
          }

          const surf2 = evalSurfaceCPU(s.x, s.z);
          s.vx += -surf2.gx * gravScale * 0.5 * sdt;
          s.vz += -surf2.gz * gravScale * 0.5 * sdt;

          // Subtle speed equilibrium keeping perpetual musical orbits gracefully energetic
          const spd = Math.hypot(s.vx, s.vz);
          if (spd > 3.6) {
            const sc = 3.6 / spd;
            s.vx *= sc;
            s.vz *= sc;
          } else if (spd < 0.35 && wells.length > 0) {
            s.vx *= 1 + 0.3 * sdt;
            s.vz *= 1 + 0.3 * sdt;
          }
          s.vx *= 1 - 0.025 * sdt;
          s.vz *= 1 - 0.025 * sdt;
        }

        // Elastic sphere-to-sphere collisions trigger crisp harmonic duet strikes!
        for (let i = 0; i < spheres.length; i++) {
          for (let j = i + 1; j < spheres.length; j++) {
            const a = spheres[i];
            const b = spheres[j];
            const dx = b.x - a.x;
            const dz = b.z - a.z;
            const dist = Math.hypot(dx, dz);
            const minD = a.radius + b.radius + 0.02;
            if (dist > 1e-4 && dist < minD) {
              const nx = dx / dist;
              const nz = dz / dist;
              const overlap = (minD - dist) * 0.5;
              a.x -= nx * overlap;
              a.z -= nz * overlap;
              b.x += nx * overlap;
              b.z += nz * overlap;

              const rvx = b.vx - a.vx;
              const rvz = b.vz - a.vz;
              const vn = rvx * nx + rvz * nz;
              if (vn < 0) {
                const imp = (-(1.92) * vn) / (1 / a.mass + 1 / b.mass);
                a.vx -= (imp / a.mass) * nx;
                a.vz -= (imp / a.mass) * nz;
                b.vx += (imp / b.mass) * nx;
                b.vz += (imp / b.mass) * nz;
                if (step === 0 && Math.abs(vn) > 0.25) {
                  totalChimes++;
                  emitAcousticPulse(a.x, a.z, b.isGlass);
                  audio.strikeContour(Math.round(Math.abs(vn) * 3) + 4, Math.abs(vn), b.isGlass, a.x);
                }
              }
            }
          }
        }
      }

      // Sync sphere meshes, contour-crossing chimes, trails & shader uniforms
      const wellUniforms = memMat.uniforms.uWells.value as THREE.Vector4[];
      for (let i = 0; i < 6; i++) {
        if (i < wells.length) {
          const w = wells[i];
          wellUniforms[i].set(w.x, w.z, w.currentMass, w.softening);
        } else {
          wellUniforms[i].set(0, 0, 0, 0.45);
        }
      }
      memMat.uniforms.uWellCount.value = wells.length;
      (memMat.uniforms.uRipple.value as THREE.Vector4).set(ripple.x, ripple.z, ripple.amp, ripple.phase);

      const pulseUniforms = memMat.uniforms.uPulses.value as THREE.Vector4[];
      for (let i = 0; i < 6; i++) {
        const pl = pulses[i];
        if (pl.age < 1.0) {
          pl.age += dt * 1.05;
        }
        pulseUniforms[i].set(pl.x, pl.z, pl.age, pl.isGlass);
      }

      const sphereUniforms = memMat.uniforms.uSpheres.value as THREE.Vector4[];
      for (let i = 0; i < 10; i++) {
        if (i < spheres.length) {
          const s = spheres[i];
          const surf = evalSurfaceCPU(s.x, s.z);
          s.mesh.position.set(s.x, surf.y + s.radius, s.z);
          sphereUniforms[i].set(s.x, s.z, s.radius, 1);

          // Check topographic elevation contour crossing -> fire just-intonation modal tone + visible acoustic ring!
          const band = Math.floor(surf.y / 0.105);
          if (band !== s.lastContourBand) {
            s.lastContourBand = band;
            const spd = Math.hypot(s.vx, s.vz);
            if (spd > 0.28) {
              totalChimes++;
              emitAcousticPulse(s.x, s.z, s.isGlass);
              audio.strikeContour(band, spd, s.isGlass, s.x);
            }
          }

          // Shift curved 3D geodesic ink trail
          const arr = s.trailPts;
          for (let k = TRAIL_LEN - 1; k > 0; k--) {
            arr[k * 3] = arr[(k - 1) * 3];
            arr[k * 3 + 1] = arr[(k - 1) * 3 + 1];
            arr[k * 3 + 2] = arr[(k - 1) * 3 + 2];
          }
          arr[0] = s.x;
          arr[1] = surf.y + 0.018;
          arr[2] = s.z;
          s.trailLine.geometry.attributes.position.needsUpdate = true;
        } else {
          sphereUniforms[i].set(0, 0, 0.08, 0);
        }
      }
      memMat.uniforms.uSphereCount.value = spheres.length;

      const damp = reducedMotion ? 0.35 : 1 - Math.exp(-8.5 * dt);
      camYaw += (targetYaw - camYaw) * damp;
      camPitch += (targetPitch - camPitch) * damp;
      camera.position.set(
        Math.sin(camYaw) * Math.cos(camPitch) * camDist,
        Math.sin(camPitch) * camDist,
        Math.cos(camYaw) * Math.cos(camPitch) * camDist,
      );
      camera.lookAt(0, -0.18, 0);

      renderer.render(scene, camera);

      telemetryTimer += dtMs;
      if (telemetryTimer > 250) {
        telemetryTimer = 0;
        syncScore();
        const snap = profiler.snapshot(dpr, Math.round(viewW * dpr), Math.round(viewH * dpr), reducedMotion, {
          wells: wells.length,
          spheres: spheres.length,
          chimes: totalChimes,
          mode,
          scale: audio.scale,
        });
        if (window.__SIX_MATTERS__) {
          window.__SIX_MATTERS__.telemetry = snap;
        }
        ctx.reportTelemetry('geodesic-fugue', snap.extra);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return {
      getStateSnapshot() {
        return {
          wells: wells.length,
          spheres: spheres.length,
          chimes: totalChimes,
          mode,
          scale: audio.scale,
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
        canvas.removeEventListener('contextmenu', onContextMenu);
        window.removeEventListener('keydown', onKeyDown);

        clearSpheres();
        memGeo.dispose();
        memMat.dispose();
        brassGeo.dispose();
        glassGeo.dispose();
        brassMat.dispose();
        glassMat.dispose();
        renderer.dispose();
        root.remove();
      },
    };
  },
};
