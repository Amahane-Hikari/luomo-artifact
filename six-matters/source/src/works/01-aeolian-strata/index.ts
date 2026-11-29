import './style.css';
import type { ExhibitContext, ExhibitDefinition, ExhibitInstance } from '../../core/types';
import {
  createProgram,
  createWebGL2Context,
  FULLSCREEN_VS,
  renderFallbackNotice,
} from '../../core/webgl';
import { FrameProfiler, getTargetDpr } from '../../core/perf';
import {
  FORMATION_NAMES,
  StrataVolume,
  VOL_RES,
  type StrataFormation,
} from './volume';
import { AEOLIAN_FS, SAND_PARTICLE_FS, SAND_PARTICLE_VS } from './shaders';
import { AeolianAudio } from './audio';

interface SandParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  r: number;
  g: number;
  b: number;
}

type ToolMode = 'fine' | 'broad' | 'orbit';

function normalize3(v: [number, number, number]): [number, number, number] {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function cross3(a: [number, number, number], b: [number, number, number]): [number, number, number] {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export const aeolianStrataExhibit: ExhibitDefinition = {
  meta: {
    index: '01',
    id: 'aeolian-strata',
    slug: 'aeolian-strata',
    titleZh: '风蚀岩层',
    titleEn: 'Aeolian Strata',
    medium: 'WebGL2 3D Volume Raymarching · 减法风化',
    tagline: '在日光展厅以定向风沙吹蚀软硬各异的 3D 沉积岩碑，亲手掏出悬檐与穿洞。',
    accent: '#8f4730',
    bgTone: '#efeae1',
    textTone: '#24211d',
  },

  mount(ctx: ExhibitContext): ExhibitInstance {
    const root = document.createElement('section');
    root.className = 'aeolian-root';
    root.dataset.mode = 'fine';
    root.setAttribute('aria-label', '风蚀岩层 3D 体积风化体验');

    const canvas = document.createElement('canvas');
    canvas.className = 'aeolian-canvas';
    root.appendChild(canvas);

    // Top bar
    const top = document.createElement('header');
    top.className = 'aeolian-top';

    const backBtn = document.createElement('button');
    backBtn.className = 'aeolian-back';
    backBtn.type = 'button';
    backBtn.textContent = '← 展厅';
    backBtn.addEventListener('click', () => ctx.navigate('/'));

    const titleBlock = document.createElement('div');
    titleBlock.className = 'aeolian-title-block';
    titleBlock.innerHTML = `<div class="aeolian-index">01 · AEOLIAN STRATA</div><h1 class="aeolian-title">风蚀岩层</h1>`;

    const soundBtn = document.createElement('button');
    soundBtn.className = 'aeolian-sound';
    soundBtn.type = 'button';
    const syncSoundLabel = (on: boolean) => {
      soundBtn.textContent = on ? '风声：开' : '风声：关';
      soundBtn.setAttribute('aria-pressed', String(on));
    };
    syncSoundLabel(ctx.audio.isEnabled());
    soundBtn.addEventListener('click', () => {
      void ctx.audio.toggle();
    });
    const unsubAudio = ctx.audio.onChange(syncSoundLabel);

    top.append(backBtn, titleBlock, soundBtn);
    root.appendChild(top);

    // Right vertical geological mass ruler
    const ruler = document.createElement('aside');
    ruler.className = 'aeolian-mass-ruler';
    ruler.setAttribute('aria-live', 'polite');
    ruler.innerHTML = `
      <span class="aeolian-ruler-label">存余岩体</span>
      <div class="aeolian-ruler-track"><div class="aeolian-ruler-fill" style="height:100%"></div></div>
      <span class="aeolian-mass-value">100.0%</span>
    `;
    const rulerFill = ruler.querySelector('.aeolian-ruler-fill') as HTMLElement;
    const massValEl = ruler.querySelector('.aeolian-mass-value') as HTMLElement;
    root.appendChild(ruler);

    // Bottom dock
    const dock = document.createElement('div');
    dock.className = 'aeolian-dock';

    const hint = document.createElement('div');
    hint.className = 'aeolian-hint';
    hint.textContent =
      '在岩体上按住拖动发射风沙吹蚀软岩层（右键或切至「环绕」可 360° 检视掏空的孔洞；键盘方向键亦可旋转）。';

    const controls = document.createElement('div');
    controls.className = 'aeolian-controls';

    const modeGroup = document.createElement('div');
    modeGroup.className = 'aeolian-group';
    modeGroup.setAttribute('role', 'group');
    modeGroup.setAttribute('aria-label', '风嘴与观察模式');

    const modeBtns: Record<ToolMode, HTMLButtonElement> = {
      fine: document.createElement('button'),
      broad: document.createElement('button'),
      orbit: document.createElement('button'),
    };
    const modeLabels: Record<ToolMode, string> = {
      fine: '细风刀',
      broad: '宽风沙',
      orbit: '环绕检视',
    };
    (Object.keys(modeBtns) as ToolMode[]).forEach((m) => {
      const b = modeBtns[m];
      b.type = 'button';
      b.className = 'aeolian-btn';
      b.textContent = modeLabels[m];
      b.setAttribute('aria-pressed', String(m === 'fine'));
      b.addEventListener('click', () => setMode(m));
      modeGroup.appendChild(b);
    });

    const strataGroup = document.createElement('div');
    strataGroup.className = 'aeolian-group';
    strataGroup.setAttribute('role', 'group');
    strataGroup.setAttribute('aria-label', '地质岩层');

    const strataBtns: HTMLButtonElement[] = [];
    ([0, 1, 2] as StrataFormation[]).forEach((f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'aeolian-btn';
      b.textContent = FORMATION_NAMES[f].zh;
      b.setAttribute('aria-pressed', String(f === 0));
      b.addEventListener('click', () => resetRock(f));
      strataGroup.appendChild(b);
      strataBtns.push(b);
    });

    const actionGroup = document.createElement('div');
    actionGroup.className = 'aeolian-group';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'aeolian-btn';
    resetBtn.textContent = '新石碑';
    resetBtn.addEventListener('click', () => resetRock(volume.formation));
    actionGroup.appendChild(resetBtn);

    controls.append(modeGroup, strataGroup, actionGroup);
    dock.append(hint, controls);
    root.appendChild(dock);

    ctx.container.appendChild(root);

    // WebGL2 init
    const { gl, caps } = createWebGL2Context(canvas, { antialias: false });
    if (!gl || !caps.ok) {
      renderFallbackNotice(
        root,
        '当前浏览器环境不支持 WebGL2 3D 体积渲染',
        '《风蚀岩层》依赖 WebGL2 三维纹理与实时光线步进，请在支持硬件 WebGL2 的现代浏览器中打开。',
        () => ctx.navigate('/'),
      );
      return {
        unmount() {
          unsubAudio();
          root.remove();
        },
      };
    }

    const rayProgram = createProgram(gl, FULLSCREEN_VS, AEOLIAN_FS);
    const particleProgram = createProgram(gl, SAND_PARTICLE_VS, SAND_PARTICLE_FS);
    const emptyVao = gl.createVertexArray()!;

    const volume = new StrataVolume(0);
    const volTex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_3D, volTex);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage3D(
      gl.TEXTURE_3D,
      0,
      gl.R8,
      VOL_RES,
      VOL_RES,
      VOL_RES,
      0,
      gl.RED,
      gl.UNSIGNED_BYTE,
      volume.data,
    );
    volume.consumeDirtyBox();

    // Sand particle buffer (up to 700 grains)
    const MAX_PARTICLES = 700;
    const particles: SandParticle[] = [];
    const particleData = new Float32Array(MAX_PARTICLES * 8);
    const particleVao = gl.createVertexArray()!;
    const particleVbo = gl.createBuffer()!;
    gl.bindVertexArray(particleVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, particleVbo);
    gl.bufferData(gl.ARRAY_BUFFER, particleData.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 32, 16);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 32, 20);
    gl.bindVertexArray(null);

    // Uniform locations
    const uLoc = {
      uVolume: gl.getUniformLocation(rayProgram, 'uVolume'),
      uResolution: gl.getUniformLocation(rayProgram, 'uResolution'),
      uCamPos: gl.getUniformLocation(rayProgram, 'uCamPos'),
      uCamRight: gl.getUniformLocation(rayProgram, 'uCamRight'),
      uCamUp: gl.getUniformLocation(rayProgram, 'uCamUp'),
      uCamForward: gl.getUniformLocation(rayProgram, 'uCamForward'),
      uFovScale: gl.getUniformLocation(rayProgram, 'uFovScale'),
      uTime: gl.getUniformLocation(rayProgram, 'uTime'),
      uFormation: gl.getUniformLocation(rayProgram, 'uFormation'),
      uSunDir: gl.getUniformLocation(rayProgram, 'uSunDir'),
      uJetOrigin: gl.getUniformLocation(rayProgram, 'uJetOrigin'),
      uJetHit: gl.getUniformLocation(rayProgram, 'uJetHit'),
      uJetActive: gl.getUniformLocation(rayProgram, 'uJetActive'),
      uJetRadius: gl.getUniformLocation(rayProgram, 'uJetRadius'),
      uQuality: gl.getUniformLocation(rayProgram, 'uQuality'),
    };
    const pLoc = {
      uCamPos: gl.getUniformLocation(particleProgram, 'uCamPos'),
      uCamRight: gl.getUniformLocation(particleProgram, 'uCamRight'),
      uCamUp: gl.getUniformLocation(particleProgram, 'uCamUp'),
      uCamForward: gl.getUniformLocation(particleProgram, 'uCamForward'),
      uFovScale: gl.getUniformLocation(particleProgram, 'uFovScale'),
      uResolution: gl.getUniformLocation(particleProgram, 'uResolution'),
    };

    const audio = new AeolianAudio(ctx.audio);
    const profiler = new FrameProfiler('aeolian-strata', caps.renderer);

    // State
    let mode: ToolMode = 'fine';
    let reducedMotion = ctx.reducedMotion;
    let yaw = 0.54;
    let targetYaw = 0.54;
    let pitch = 0.24;
    let targetPitch = 0.24;
    let dist = 3.55;
    let targetDist = 3.55;
    let fovScale = 0.54;
    let width = 1;
    let height = 1;
    let dpr = 1;
    let totalErodedSteps = 0;

    let pointerDown = false;
    let pointerAction: 'erode' | 'orbit' = 'erode';
    let pointerNdcX = 0;
    let pointerNdcY = 0;
    let lastClientX = 0;
    let lastClientY = 0;
    let jetActive = 0;
    let jetOrigin: [number, number, number] = [0, 0, 3];
    let jetHit: [number, number, number] = [0, 0, 0];
    let lastHardness = 0.5;
    let lastErosionIntensity = 0;

    const activePointers = new Map<number, { x: number; y: number }>();
    let lastPinchDist = 0;

    function setMode(next: ToolMode): void {
      mode = next;
      root.dataset.mode = next;
      (Object.keys(modeBtns) as ToolMode[]).forEach((m) => {
        modeBtns[m].setAttribute('aria-pressed', String(m === next));
      });
    }

    function syncMassUI(): void {
      const pct = volume.massPercent();
      rulerFill.style.setProperty('--mass', `${pct.toFixed(1)}%`);
      rulerFill.style.height = window.innerWidth <= 768 ? '100%' : `${pct.toFixed(1)}%`;
      rulerFill.style.width = window.innerWidth <= 768 ? `${pct.toFixed(1)}%` : '100%';
      massValEl.textContent = `${pct.toFixed(1)}%`;
    }

    function resetRock(formation: StrataFormation): void {
      volume.reset(formation);
      strataBtns.forEach((b, idx) => b.setAttribute('aria-pressed', String(idx === formation)));
      uploadDirtyVolume();
      particles.length = 0;
      totalErodedSteps = 0;
      syncMassUI();
    }

    function uploadDirtyVolume(): void {
      const box = volume.consumeDirtyBox();
      if (!box) return;
      const N = VOL_RES;
      gl!.bindTexture(gl!.TEXTURE_3D, volTex);
      gl!.pixelStorei(gl!.UNPACK_ALIGNMENT, 1);

      const w = box.maxX - box.minX + 1;
      const h = box.maxY - box.minY + 1;
      const d = box.maxZ - box.minZ + 1;

      if (w === N && h === N && d === N) {
        gl!.texSubImage3D(
          gl!.TEXTURE_3D,
          0,
          0,
          0,
          0,
          N,
          N,
          N,
          gl!.RED,
          gl!.UNSIGNED_BYTE,
          volume.data,
        );
        return;
      }

      const sub = new Uint8Array(w * h * d);
      let dst = 0;
      for (let z = box.minZ; z <= box.maxZ; z++) {
        const zOff = z * N * N;
        for (let y = box.minY; y <= box.maxY; y++) {
          const rowStart = zOff + y * N + box.minX;
          sub.set(volume.data.subarray(rowStart, rowStart + w), dst);
          dst += w;
        }
      }
      gl!.texSubImage3D(
        gl!.TEXTURE_3D,
        0,
        box.minX,
        box.minY,
        box.minZ,
        w,
        h,
        d,
        gl!.RED,
        gl!.UNSIGNED_BYTE,
        sub,
      );
    }

    function getCameraBasis(): {
      pos: [number, number, number];
      right: [number, number, number];
      up: [number, number, number];
      forward: [number, number, number];
    } {
      const target: [number, number, number] = [0, -0.05, 0];
      const pos: [number, number, number] = [
        target[0] + Math.sin(yaw) * Math.cos(pitch) * dist,
        target[1] + Math.sin(pitch) * dist,
        target[2] + Math.cos(yaw) * Math.cos(pitch) * dist,
      ];
      const forward = normalize3([target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]]);
      const right = normalize3(cross3(forward, [0, 1, 0]));
      const up = normalize3(cross3(right, forward));
      return { pos, right, up, forward };
    }

    function spawnSand(
      hit: [number, number, number],
      normal: [number, number, number],
      windDir: [number, number, number],
      count: number,
      hardness: number,
    ): void {
      if (reducedMotion) return;
      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) particles.shift();
        const spread = 0.22;
        const vx = windDir[0] * 0.9 + normal[0] * 0.65 + (Math.random() - 0.5) * 1.1;
        const vy = windDir[1] * 0.6 + normal[1] * 0.55 + (Math.random() - 0.2) * 0.8;
        const vz = windDir[2] * 0.9 + normal[2] * 0.65 + (Math.random() - 0.5) * 1.1;
        const warm = 0.85 - hardness * 0.45;
        particles.push({
          x: hit[0] + (Math.random() - 0.5) * spread,
          y: hit[1] + (Math.random() - 0.5) * spread,
          z: hit[2] + (Math.random() - 0.5) * spread,
          vx,
          vy,
          vz,
          life: 0.01,
          maxLife: 0.55 + Math.random() * 0.65,
          size: 1.8 + Math.random() * 2.8,
          r: Math.min(0.95, warm + 0.08),
          g: Math.max(0.25, warm * 0.78),
          b: Math.max(0.2, warm * 0.58),
        });
      }
    }

    function updatePointerNdc(clientX: number, clientY: number): void {
      const rect = canvas.getBoundingClientRect();
      pointerNdcX = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNdcY = 1 - ((clientY - rect.top) / Math.max(1, rect.height)) * 2;
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.target !== canvas) return;
      void ctx.audio.unlockIfEnabled();
      canvas.setPointerCapture(e.pointerId);
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      updatePointerNdc(e.clientX, e.clientY);
      lastClientX = e.clientX;
      lastClientY = e.clientY;

      if (activePointers.size === 2) {
        const pts = [...activePointers.values()];
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        pointerAction = 'orbit';
        pointerDown = true;
        return;
      }

      pointerDown = true;
      pointerAction = e.button === 2 || e.shiftKey || mode === 'orbit' ? 'orbit' : 'erode';
      root.classList.toggle('is-dragging', pointerAction === 'orbit');
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      updatePointerNdc(e.clientX, e.clientY);

      if (activePointers.size === 2) {
        const pts = [...activePointers.values()];
        const curDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist > 0) {
          targetDist = Math.max(2.35, Math.min(5.2, targetDist - (curDist - lastPinchDist) * 0.008));
        }
        lastPinchDist = curDist;
        return;
      }

      if (pointerDown && pointerAction === 'orbit') {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        targetYaw -= dx * 0.0072;
        targetPitch = Math.max(-0.08, Math.min(1.02, targetPitch + dy * 0.0062));
      }
      lastClientX = e.clientX;
      lastClientY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) lastPinchDist = 0;
      if (activePointers.size === 0) {
        pointerDown = false;
        root.classList.remove('is-dragging');
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetDist = Math.max(2.35, Math.min(5.2, targetDist + e.deltaY * 0.0022));
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        ctx.navigate('/');
      } else if (e.key === 'ArrowLeft') {
        targetYaw -= 0.22;
      } else if (e.key === 'ArrowRight') {
        targetYaw += 0.22;
      } else if (e.key === 'ArrowUp') {
        targetPitch = Math.min(1.0, targetPitch + 0.14);
      } else if (e.key === 'ArrowDown') {
        targetPitch = Math.max(-0.06, targetPitch - 0.14);
      } else if (e.key === ' ') {
        e.preventDefault();
        setMode(mode === 'orbit' ? 'fine' : mode === 'fine' ? 'broad' : 'orbit');
      } else if (e.key === '1') {
        resetRock(0);
      } else if (e.key === '2') {
        resetRock(1);
      } else if (e.key === '3') {
        resetRock(2);
      } else if (e.key === 'r' || e.key === 'R') {
        resetRock(volume.formation);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);

    const resize = () => {
      const rect = root.getBoundingClientRect();
      dpr = getTargetDpr(rect.width < 600 ? 1.25 : 1.5);
      width = Math.max(1, Math.floor(rect.width * dpr));
      height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      const portrait = rect.width < rect.height;
      fovScale = portrait ? 0.68 : 0.52;
      targetDist = portrait ? 4.55 : 3.65;
      if (totalErodedSteps === 0) dist = targetDist;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(root);

    const unsubMotion = ctx.onReducedMotionChange((r) => {
      reducedMotion = r;
    });

    let rafId = 0;
    let startTime = performance.now();
    let telemetryTimer = 0;
    let disposed = false;

    const frame = (now: number) => {
      if (disposed) return;
      const dtMs = profiler.tick(now);
      const dt = Math.min(0.05, dtMs / 1000);
      const elapsed = (now - startTime) * 0.001;

      // Subtle slow gallery breathing orbit when untouched (disabled on reduced motion)
      if (!pointerDown && !reducedMotion) {
        targetYaw += dt * 0.045;
      }

      const damp = reducedMotion ? 0.35 : 1 - Math.exp(-9.5 * dt);
      yaw += (targetYaw - yaw) * damp;
      pitch += (targetPitch - pitch) * damp;
      dist += (targetDist - dist) * damp;

      const cam = getCameraBasis();
      const aspect = width / Math.max(1, height);

      // Active wind erosion step
      let erodingThisFrame = false;
      const jetRadius = mode === 'broad' ? 0.36 : 0.24;
      const jetStrength = mode === 'broad' ? 2.15 : 3.25;

      if (pointerDown && pointerAction === 'erode') {
        const rd = normalize3([
          cam.forward[0] + cam.right[0] * (pointerNdcX * aspect * fovScale) + cam.up[0] * (pointerNdcY * fovScale),
          cam.forward[1] + cam.right[1] * (pointerNdcX * aspect * fovScale) + cam.up[1] * (pointerNdcY * fovScale),
          cam.forward[2] + cam.right[2] * (pointerNdcX * aspect * fovScale) + cam.up[2] * (pointerNdcY * fovScale),
        ]);
        const hit = volume.raycast(cam.pos, rd);
        if (hit) {
          erodingThisFrame = true;
          jetOrigin = [
            cam.pos[0] + cam.right[0] * pointerNdcX * 0.4,
            cam.pos[1] + cam.up[1] * pointerNdcY * 0.4,
            cam.pos[2],
          ];
          jetHit = hit.point;
          const res = volume.erode(hit.point, hit.normal, rd, jetRadius, jetStrength, dt);
          uploadDirtyVolume();
          lastHardness = res.hardness;
          lastErosionIntensity = Math.min(1, 0.35 + res.removedVoxels * 0.03);
          if (res.removedVoxels > 0) {
            totalErodedSteps++;
            syncMassUI();
            if (totalErodedSteps > 8) hint.style.opacity = '0.42';
          }
          spawnSand(
            hit.point,
            hit.normal,
            rd,
            Math.min(14, 3 + Math.ceil(res.removedVoxels * 0.35)),
            res.hardness,
          );
        }
      }

      jetActive += ((erodingThisFrame ? 1 : 0) - jetActive) * Math.min(1, dt * 14);
      audio.update(erodingThisFrame, lastErosionIntensity, lastHardness);

      // Update sand grain particles
      let activeParticles = 0;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt / p.maxLife;
        if (p.life >= 1) {
          particles.splice(i, 1);
          continue;
        }
        p.vy -= 1.65 * dt;
        p.vx *= 1 - 0.8 * dt;
        p.vz *= 1 - 0.8 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        if (p.y < -1.13) {
          p.y = -1.13;
          p.vy *= -0.18;
          p.vx *= 0.6;
          p.vz *= 0.6;
        }
        const off = activeParticles * 8;
        particleData[off] = p.x;
        particleData[off + 1] = p.y;
        particleData[off + 2] = p.z;
        particleData[off + 3] = p.life;
        particleData[off + 4] = p.size;
        particleData[off + 5] = p.r;
        particleData[off + 6] = p.g;
        particleData[off + 7] = p.b;
        activeParticles++;
      }

      // Render volumetric raymarch pass
      gl.viewport(0, 0, width, height);
      gl.disable(gl.BLEND);
      gl.useProgram(rayProgram);
      gl.bindVertexArray(emptyVao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_3D, volTex);
      gl.uniform1i(uLoc.uVolume, 0);
      gl.uniform2f(uLoc.uResolution, width, height);
      gl.uniform3fv(uLoc.uCamPos, cam.pos);
      gl.uniform3fv(uLoc.uCamRight, cam.right);
      gl.uniform3fv(uLoc.uCamUp, cam.up);
      gl.uniform3fv(uLoc.uCamForward, cam.forward);
      gl.uniform1f(uLoc.uFovScale, fovScale);
      gl.uniform1f(uLoc.uTime, elapsed);
      gl.uniform1i(uLoc.uFormation, volume.formation);
      gl.uniform3f(uLoc.uSunDir, 0.84, 0.50, 0.34);
      gl.uniform3fv(uLoc.uJetOrigin, jetOrigin);
      gl.uniform3fv(uLoc.uJetHit, jetHit);
      gl.uniform1f(uLoc.uJetActive, jetActive);
      gl.uniform1f(uLoc.uJetRadius, jetRadius);
      gl.uniform1i(uLoc.uQuality, width > 900 ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Render flying sand grains
      if (activeParticles > 0) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(particleProgram);
        gl.bindVertexArray(particleVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, particleVbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, particleData.subarray(0, activeParticles * 8));
        gl.uniform3fv(pLoc.uCamPos, cam.pos);
        gl.uniform3fv(pLoc.uCamRight, cam.right);
        gl.uniform3fv(pLoc.uCamUp, cam.up);
        gl.uniform3fv(pLoc.uCamForward, cam.forward);
        gl.uniform1f(pLoc.uFovScale, fovScale);
        gl.uniform2f(pLoc.uResolution, width, height);
        gl.drawArrays(gl.POINTS, 0, activeParticles);
      }

      telemetryTimer += dtMs;
      if (telemetryTimer > 250) {
        telemetryTimer = 0;
        const snap = profiler.snapshot(dpr, width, height, reducedMotion, {
          massPercent: Number(volume.massPercent().toFixed(2)),
          formation: FORMATION_NAMES[volume.formation].en,
          mode,
          erodedSteps: totalErodedSteps,
          particles: activeParticles,
        });
        if (window.__SIX_MATTERS__) {
          window.__SIX_MATTERS__.telemetry = snap;
        }
        ctx.reportTelemetry('aeolian-strata', snap.extra);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return {
      getStateSnapshot() {
        return {
          massPercent: Number(volume.massPercent().toFixed(2)),
          formation: FORMATION_NAMES[volume.formation].en,
          mode,
          erodedSteps: totalErodedSteps,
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
        gl.deleteTexture(volTex);
        gl.deleteBuffer(particleVbo);
        gl.deleteVertexArray(particleVao);
        gl.deleteVertexArray(emptyVao);
        gl.deleteProgram(rayProgram);
        gl.deleteProgram(particleProgram);
        root.remove();
      },
    };
  },
};
