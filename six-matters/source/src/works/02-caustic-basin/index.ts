import './style.css';
import type { ExhibitContext, ExhibitDefinition, ExhibitInstance } from '../../core/types';
import {
  createProgram,
  createRenderTarget,
  createWebGL2Context,
  FULLSCREEN_VS,
  renderFallbackNotice,
} from '../../core/webgl';
import { FrameProfiler, getTargetDpr } from '../../core/perf';
import {
  BASIN_DISPLAY_FS,
  CAUSTIC_BLUR_FS,
  CAUSTIC_SPLAT_FS,
  CAUSTIC_SPLAT_VS,
  WAVE_SIM_FS,
} from './shaders';
import { CausticAudio } from './audio';

interface GlassElement {
  x: number;
  z: number;
  angle: number;
  scale: number;
  kind: number; // 0 prism, 1 convex, 2 concave, 3 fluted bar
  label: string;
}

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

function defaultElements(): GlassElement[] {
  return [
    { x: -0.34, z: -0.18, angle: 0.42, scale: 0.30, kind: 0, label: '三棱镜' },
    { x: 0.36, z: -0.22, angle: 0.0, scale: 0.28, kind: 1, label: '凸透镜' },
    { x: -0.16, z: 0.42, angle: -0.35, scale: 0.27, kind: 2, label: '凹光块' },
    { x: 0.40, z: 0.34, angle: 0.62, scale: 0.32, kind: 3, label: '波纹棱条' },
  ];
}

export const causticBasinExhibit: ExhibitDefinition = {
  meta: {
    index: '02',
    id: 'caustic-basin',
    slug: 'caustic-basin',
    titleZh: '焦散织光',
    titleEn: 'Caustic Basin',
    medium: 'WebGL2 2D Wave PDE · 130k 色散光子焦散',
    tagline: '在暗石水盆中拖移玻璃棱镜并拨动水面，以实时折射色散光子编织池底光网。',
    accent: '#f0cf8e',
    bgTone: '#0a0d11',
    textTone: '#e6ecf2',
  },

  mount(ctx: ExhibitContext): ExhibitInstance {
    const root = document.createElement('section');
    root.className = 'caustic-root';
    root.setAttribute('aria-label', '焦散织光实时光学水盆');

    const canvas = document.createElement('canvas');
    canvas.className = 'caustic-canvas';
    root.appendChild(canvas);

    const header = document.createElement('header');
    header.className = 'caustic-header';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'caustic-pill';
    backBtn.textContent = '← 展厅';
    backBtn.addEventListener('click', () => ctx.navigate('/'));

    const titleWrap = document.createElement('div');
    titleWrap.className = 'caustic-title-wrap';
    titleWrap.innerHTML = `<div class="caustic-sub">02 · CAUSTIC BASIN</div><h1 class="caustic-title">焦散织光</h1>`;

    const soundBtn = document.createElement('button');
    soundBtn.type = 'button';
    soundBtn.className = 'caustic-pill';
    const syncSound = (on: boolean) => {
      soundBtn.textContent = on ? '水声：开' : '水声：关';
      soundBtn.setAttribute('aria-pressed', String(on));
    };
    syncSound(ctx.audio.isEnabled());
    soundBtn.addEventListener('click', () => {
      void ctx.audio.toggle();
    });
    const unsubAudio = ctx.audio.onChange(syncSound);

    header.append(backBtn, titleWrap, soundBtn);
    root.appendChild(header);

    const footer = document.createElement('div');
    footer.className = 'caustic-footer';

    const legend = document.createElement('div');
    legend.className = 'caustic-legend';
    legend.textContent =
      '拖动水中透明玻璃体改变折射光路（滚轮或 Q/E 旋转）；拖动空白水面激起波纹；扫动入射光角重组整池色散焦散。';

    const bar = document.createElement('div');
    bar.className = 'caustic-optics-bar';

    const sunWrap = document.createElement('label');
    sunWrap.className = 'caustic-dial-wrap';
    sunWrap.innerHTML = `<span class="caustic-dial-label">入射光角</span>`;
    const sunSlider = document.createElement('input');
    sunSlider.type = 'range';
    sunSlider.className = 'caustic-range';
    sunSlider.min = '-180';
    sunSlider.max = '180';
    sunSlider.value = '38';
    sunSlider.setAttribute('aria-label', '准直入射光方位角');
    sunWrap.appendChild(sunSlider);

    const rotWrap = document.createElement('label');
    rotWrap.className = 'caustic-dial-wrap';
    const rotLabel = document.createElement('span');
    rotLabel.className = 'caustic-dial-label';
    rotLabel.textContent = '棱镜偏转';
    const rotSlider = document.createElement('input');
    rotSlider.type = 'range';
    rotSlider.className = 'caustic-range';
    rotSlider.min = '-180';
    rotSlider.max = '180';
    rotSlider.value = '24';
    rotSlider.setAttribute('aria-label', '当前选中玻璃元件偏转角');
    rotWrap.append(rotLabel, rotSlider);

    const rippleBtn = document.createElement('button');
    rippleBtn.type = 'button';
    rippleBtn.className = 'caustic-action-btn';
    rippleBtn.textContent = '投入水滴';

    const calmBtn = document.createElement('button');
    calmBtn.type = 'button';
    calmBtn.className = 'caustic-action-btn';
    calmBtn.textContent = '静水';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'caustic-action-btn';
    resetBtn.textContent = '复位棱镜';

    bar.append(sunWrap, rotWrap, rippleBtn, calmBtn, resetBtn);
    footer.append(legend, bar);
    root.appendChild(footer);

    ctx.container.appendChild(root);

    const { gl, caps } = createWebGL2Context(canvas, { antialias: false });
    if (!gl || !caps.ok) {
      renderFallbackNotice(
        root,
        '当前环境不支持 WebGL2 光学焦散管线',
        '《焦散织光》依赖 WebGL2 多通道帧缓冲与实时光子泼溅，请在支持 WebGL2 的浏览器中查看。',
        () => ctx.navigate('/'),
      );
      return {
        unmount() {
          unsubAudio();
          root.remove();
        },
      };
    }

    const useHalfFloat = caps.colorBufferHalfFloat || caps.colorBufferFloat;
    const waveInternal = useHalfFloat ? gl.RGBA16F : gl.RGBA8;
    const waveType = useHalfFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
    const waveFilter =
      useHalfFloat && !caps.halfFloatLinear && !caps.floatLinear ? gl.NEAREST : gl.LINEAR;

    const WAVE_RES = 224;
    const CAUSTIC_RES = 512;
    let waveA = createRenderTarget(gl, WAVE_RES, WAVE_RES, waveInternal, gl.RGBA, waveType, waveFilter);
    let waveB = createRenderTarget(gl, WAVE_RES, WAVE_RES, waveInternal, gl.RGBA, waveType, waveFilter);
    const cFmt = useHalfFloat ? gl.RGBA16F : gl.RGBA8;
    const cType = useHalfFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
    const causticRawRT = createRenderTarget(gl, CAUSTIC_RES, CAUSTIC_RES, cFmt, gl.RGBA, cType, gl.LINEAR);
    const causticBlurTempRT = createRenderTarget(gl, CAUSTIC_RES, CAUSTIC_RES, cFmt, gl.RGBA, cType, gl.LINEAR);
    const causticRT = createRenderTarget(gl, CAUSTIC_RES, CAUSTIC_RES, cFmt, gl.RGBA, cType, gl.LINEAR);

    const waveProgram = createProgram(gl, FULLSCREEN_VS, WAVE_SIM_FS);
    const splatProgram = createProgram(gl, CAUSTIC_SPLAT_VS, CAUSTIC_SPLAT_FS);
    const blurProgram = createProgram(gl, FULLSCREEN_VS, CAUSTIC_BLUR_FS);
    const displayProgram = createProgram(gl, FULLSCREEN_VS, BASIN_DISPLAY_FS);
    const emptyVao = gl.createVertexArray()!;

    const bLoc = {
      uSrc: gl.getUniformLocation(blurProgram, 'uSrc'),
      uStep: gl.getUniformLocation(blurProgram, 'uStep'),
    };

    const wLoc = {
      uPrevWave: gl.getUniformLocation(waveProgram, 'uPrevWave'),
      uTexel: gl.getUniformLocation(waveProgram, 'uTexel'),
      uDrop: gl.getUniformLocation(waveProgram, 'uDrop'),
      uWake: gl.getUniformLocation(waveProgram, 'uWake'),
      uDamping: gl.getUniformLocation(waveProgram, 'uDamping'),
      uTime: gl.getUniformLocation(waveProgram, 'uTime'),
      uAmbient: gl.getUniformLocation(waveProgram, 'uAmbient'),
    };
    const sLoc = {
      uWaveTex: gl.getUniformLocation(splatProgram, 'uWaveTex'),
      uGridSize: gl.getUniformLocation(splatProgram, 'uGridSize'),
      uChannel: gl.getUniformLocation(splatProgram, 'uChannel'),
      uLightDir: gl.getUniformLocation(splatProgram, 'uLightDir'),
      uWaterDepth: gl.getUniformLocation(splatProgram, 'uWaterDepth'),
      uElemPos: gl.getUniformLocation(splatProgram, 'uElemPos'),
      uElemKind: gl.getUniformLocation(splatProgram, 'uElemKind'),
    };
    const dLoc = {
      uWaveTex: gl.getUniformLocation(displayProgram, 'uWaveTex'),
      uCausticTex: gl.getUniformLocation(displayProgram, 'uCausticTex'),
      uResolution: gl.getUniformLocation(displayProgram, 'uResolution'),
      uCamPos: gl.getUniformLocation(displayProgram, 'uCamPos'),
      uCamRight: gl.getUniformLocation(displayProgram, 'uCamRight'),
      uCamUp: gl.getUniformLocation(displayProgram, 'uCamUp'),
      uCamForward: gl.getUniformLocation(displayProgram, 'uCamForward'),
      uFovScale: gl.getUniformLocation(displayProgram, 'uFovScale'),
      uLightDir: gl.getUniformLocation(displayProgram, 'uLightDir'),
      uWaterDepth: gl.getUniformLocation(displayProgram, 'uWaterDepth'),
      uSelectedElem: gl.getUniformLocation(displayProgram, 'uSelectedElem'),
      uTime: gl.getUniformLocation(displayProgram, 'uTime'),
      uElemPos: gl.getUniformLocation(displayProgram, 'uElemPos'),
      uElemKind: gl.getUniformLocation(displayProgram, 'uElemKind'),
    };

    const audio = new CausticAudio(ctx.audio);
    const profiler = new FrameProfiler('caustic-basin', caps.renderer);

    let elements = defaultElements();
    let selectedIdx = 0;
    let sunAzimuth = (38 * Math.PI) / 180;
    const sunElevation = 0.94; // Steep overhead studio beam (~54 deg)
    const waterDepth = 0.56;
    let reducedMotion = ctx.reducedMotion;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let fovScale = 0.54;
    let interactionCount = 0;

    // Pending wave impulses
    let dropQueue: [number, number, number, number] = [0.5, 0.5, 0.04, 0];
    let wakeQueue: [number, number, number, number] = [0.5, 0.5, 0.08, 0];

    let dragging = false;
    let dragMode: 'water' | 'glass' = 'water';
    let dragOffsetX = 0;
    let dragOffsetZ = 0;
    let lastBasinX = 0;
    let lastBasinZ = 0;

    function clearWaves(): void {
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, waveA.fbo);
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, waveB.fbo);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    }
    clearWaves();
    // Seed an inviting living ripple on entry
    dropQueue = [0.44, 0.48, 0.058, 0.42];
    wakeQueue = [0.64, 0.36, 0.085, -0.28];

    function resolveGlassCollisions(movedIdx: number): void {
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < elements.length; i++) {
          for (let j = i + 1; j < elements.length; j++) {
            const a = elements[i];
            const b = elements[j];
            const dx = b.x - a.x;
            const dz = b.z - a.z;
            const d = Math.hypot(dx, dz) || 0.001;
            const minD = (a.scale + b.scale) * 0.92;
            if (d < minD) {
              const push = (minD - d) * 0.52;
              const nx = dx / d;
              const nz = dz / d;
              if (i === movedIdx) {
                b.x = Math.max(-0.74, Math.min(0.74, b.x + nx * push * 1.4));
                b.z = Math.max(-0.74, Math.min(0.74, b.z + nz * push * 1.4));
              } else if (j === movedIdx) {
                a.x = Math.max(-0.74, Math.min(0.74, a.x - nx * push * 1.4));
                a.z = Math.max(-0.74, Math.min(0.74, a.z - nz * push * 1.4));
              } else {
                a.x = Math.max(-0.74, Math.min(0.74, a.x - nx * push));
                a.z = Math.max(-0.74, Math.min(0.74, a.z - nz * push));
                b.x = Math.max(-0.74, Math.min(0.74, b.x + nx * push));
                b.z = Math.max(-0.74, Math.min(0.74, b.z + nz * push));
              }
            }
          }
        }
      }
    }

    function syncRotSlider(): void {
      const el = elements[selectedIdx];
      rotLabel.textContent = `${el.label}偏转`;
      const deg = (((el.angle * 180) / Math.PI) % 360 + 540) % 360 - 180;
      rotSlider.value = String(Math.round(deg));
    }
    syncRotSlider();

    sunSlider.addEventListener('input', () => {
      sunAzimuth = (Number(sunSlider.value) * Math.PI) / 180;
      interactionCount++;
    });

    rotSlider.addEventListener('input', () => {
      const el = elements[selectedIdx];
      el.angle = (Number(rotSlider.value) * Math.PI) / 180;
      audio.playGlassShift(el.angle, el.x);
      interactionCount++;
    });

    rippleBtn.addEventListener('click', () => {
      void ctx.audio.unlockIfEnabled();
      const rx = 0.28 + Math.random() * 0.44;
      const rz = 0.28 + Math.random() * 0.44;
      dropQueue = [rx, rz, 0.055, 0.32];
      audio.playRipple(0.8, rx * 2 - 1);
      interactionCount++;
    });

    calmBtn.addEventListener('click', () => {
      clearWaves();
      interactionCount++;
    });

    resetBtn.addEventListener('click', () => {
      elements = defaultElements();
      selectedIdx = 0;
      sunAzimuth = (38 * Math.PI) / 180;
      sunSlider.value = '38';
      syncRotSlider();
      clearWaves();
      dropQueue = [0.5, 0.5, 0.06, 0.22];
    });

    function getCamera(): {
      pos: [number, number, number];
      right: [number, number, number];
      up: [number, number, number];
      forward: [number, number, number];
    } {
      const portrait = height > width;
      const pos: [number, number, number] = portrait ? [0.0, 3.88, 1.40] : [0.0, 2.48, 1.36];
      const target: [number, number, number] = portrait ? [0.0, -0.02, -0.08] : [0.0, -0.05, 0.04];
      const forward = normalize3([target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]]);
      const right = normalize3(cross3(forward, [0, 1, 0]));
      const up = normalize3(cross3(right, forward));
      return { pos, right, up, forward };
    }

    function clientToBasin(clientX: number, clientY: number, planeY = 0): [number, number] | null {
      const rect = canvas.getBoundingClientRect();
      const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = 1 - ((clientY - rect.top) / Math.max(1, rect.height)) * 2;
      const aspect = width / Math.max(1, height);
      const cam = getCamera();
      const rd = normalize3([
        cam.forward[0] + cam.right[0] * (nx * aspect * fovScale) + cam.up[0] * (ny * fovScale),
        cam.forward[1] + cam.right[1] * (nx * aspect * fovScale) + cam.up[1] * (ny * fovScale),
        cam.forward[2] + cam.right[2] * (nx * aspect * fovScale) + cam.up[2] * (ny * fovScale),
      ]);
      if (rd[1] >= -0.01) return null;
      const t = (planeY - cam.pos[1]) / rd[1];
      if (t <= 0) return null;
      return [cam.pos[0] + rd[0] * t, cam.pos[2] + rd[2] * t];
    }

    function pickGlass(bx: number, bz: number): number {
      let best = -1;
      let bestD = 1e9;
      for (let i = 0; i < elements.length; i++) {
        const el = elements[i];
        const d = Math.hypot(bx - el.x, bz - el.z);
        if (d < el.scale * 0.95 && d < bestD) {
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
      const pGlass = clientToBasin(e.clientX, e.clientY, 0.055);
      const pWater = clientToBasin(e.clientX, e.clientY, 0);
      if (!pWater) return;

      const hit = pGlass ? pickGlass(pGlass[0], pGlass[1]) : -1;
      dragging = true;
      interactionCount++;
      if (interactionCount > 3) legend.style.opacity = '0.42';

      if (hit >= 0 && pGlass) {
        selectedIdx = hit;
        syncRotSlider();
        dragMode = 'glass';
        dragOffsetX = elements[hit].x - pGlass[0];
        dragOffsetZ = elements[hit].z - pGlass[1];
        lastBasinX = elements[hit].x;
        lastBasinZ = elements[hit].z;
        root.classList.add('is-drag-glass');
        audio.playGlassShift(elements[hit].angle, elements[hit].x);
      } else {
        dragMode = 'water';
        lastBasinX = pWater[0];
        lastBasinZ = pWater[1];
        if (Math.abs(pWater[0]) < 0.98 && Math.abs(pWater[1]) < 0.98) {
          dropQueue = [pWater[0] * 0.5 + 0.5, pWater[1] * 0.5 + 0.5, 0.048, 0.28];
          audio.playRipple(0.65, pWater[0]);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const pGlass = clientToBasin(e.clientX, e.clientY, 0.055);
      const pWater = clientToBasin(e.clientX, e.clientY, 0);

      if (!dragging) {
        const hover = pGlass ? pickGlass(pGlass[0], pGlass[1]) : -1;
        root.classList.toggle('is-hover-glass', hover >= 0);
        return;
      }

      if (dragMode === 'glass' && pGlass) {
        const el = elements[selectedIdx];
        const nx = Math.max(-0.74, Math.min(0.74, pGlass[0] + dragOffsetX));
        const nz = Math.max(-0.74, Math.min(0.74, pGlass[1] + dragOffsetZ));
        const speed = Math.hypot(nx - lastBasinX, nz - lastBasinZ);
        el.x = nx;
        el.z = nz;
        resolveGlassCollisions(selectedIdx);
        if (speed > 0.004) {
          wakeQueue = [nx * 0.5 + 0.5, nz * 0.5 + 0.5, el.scale * 0.32, Math.min(0.22, speed * 2.4)];
        }
        lastBasinX = nx;
        lastBasinZ = nz;
      } else if (dragMode === 'water' && pWater) {
        if (Math.abs(pWater[0]) < 0.98 && Math.abs(pWater[1]) < 0.98) {
          const speed = Math.hypot(pWater[0] - lastBasinX, pWater[1] - lastBasinZ);
          if (speed > 0.005) {
            dropQueue = [
              pWater[0] * 0.5 + 0.5,
              pWater[1] * 0.5 + 0.5,
              0.036,
              Math.min(0.24, 0.08 + speed * 2.1),
            ];
            if (speed > 0.035) audio.playRipple(Math.min(1, speed * 8), pWater[0]);
          }
        }
        lastBasinX = pWater[0];
        lastBasinZ = pWater[1];
      }
    };

    const onPointerUp = () => {
      dragging = false;
      root.classList.remove('is-drag-glass');
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const el = elements[selectedIdx];
      el.angle += e.deltaY * 0.0024;
      syncRotSlider();
      audio.playGlassShift(el.angle, el.x);
      interactionCount++;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const el = elements[selectedIdx];
      if (e.key === 'Escape') {
        ctx.navigate('/');
      } else if (e.key === 'q' || e.key === 'Q') {
        el.angle -= 0.14;
        syncRotSlider();
        audio.playGlassShift(el.angle, el.x);
      } else if (e.key === 'e' || e.key === 'E') {
        el.angle += 0.14;
        syncRotSlider();
        audio.playGlassShift(el.angle, el.x);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % elements.length;
        syncRotSlider();
      } else if (e.key === 'ArrowLeft') {
        el.x = Math.max(-0.74, el.x - 0.06);
        wakeQueue = [el.x * 0.5 + 0.5, el.z * 0.5 + 0.5, el.scale * 0.3, 0.12];
      } else if (e.key === 'ArrowRight') {
        el.x = Math.min(0.74, el.x + 0.06);
        wakeQueue = [el.x * 0.5 + 0.5, el.z * 0.5 + 0.5, el.scale * 0.3, 0.12];
      } else if (e.key === 'ArrowUp') {
        el.z = Math.max(-0.74, el.z - 0.06);
        wakeQueue = [el.x * 0.5 + 0.5, el.z * 0.5 + 0.5, el.scale * 0.3, 0.12];
      } else if (e.key === 'ArrowDown') {
        el.z = Math.min(0.74, el.z + 0.06);
        wakeQueue = [el.x * 0.5 + 0.5, el.z * 0.5 + 0.5, el.scale * 0.3, 0.12];
      } else if (e.key === ' ') {
        e.preventDefault();
        dropQueue = [0.5, 0.5, 0.055, 0.3];
        audio.playRipple(0.8, 0);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);

    const resize = () => {
      const rect = root.getBoundingClientRect();
      dpr = getTargetDpr(rect.width < 600 ? 1.5 : 1.75);
      width = Math.max(1, Math.floor(rect.width * dpr));
      height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      fovScale = rect.width < rect.height ? 0.62 : 0.52;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(root);
    const unsubMotion = ctx.onReducedMotionChange((r) => {
      reducedMotion = r;
    });

    const elemPosData = new Float32Array(16);
    const elemKindData = new Int32Array(4);

    let rafId = 0;
    const startTime = performance.now();
    let telemetryTimer = 0;
    let disposed = false;

    const frame = (now: number) => {
      if (disposed) return;
      const dtMs = profiler.tick(now);
      const elapsed = (now - startTime) * 0.001;

      for (let i = 0; i < 4; i++) {
        const el = elements[i];
        elemPosData[i * 4] = el.x;
        elemPosData[i * 4 + 1] = el.z;
        elemPosData[i * 4 + 2] = el.angle;
        elemPosData[i * 4 + 3] = el.scale;
        elemKindData[i] = el.kind;
      }

      const lightDir: [number, number, number] = normalize3([
        Math.cos(sunAzimuth) * Math.cos(sunElevation),
        Math.sin(sunElevation),
        Math.sin(sunAzimuth) * Math.cos(sunElevation),
      ]);

      // Pass 1: Wave PDE simulation (2 substeps for lively physical wave speed)
      gl.bindVertexArray(emptyVao);
      gl.disable(gl.BLEND);
      gl.viewport(0, 0, WAVE_RES, WAVE_RES);
      gl.useProgram(waveProgram);
      const subSteps = reducedMotion ? 1 : 2;
      for (let s = 0; s < subSteps; s++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, waveB.fbo);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, waveA.tex);
        gl.uniform1i(wLoc.uPrevWave, 0);
        gl.uniform2f(wLoc.uTexel, 1 / WAVE_RES, 1 / WAVE_RES);
        if (s === 0) {
          gl.uniform4fv(wLoc.uDrop, dropQueue);
          gl.uniform4fv(wLoc.uWake, wakeQueue);
          dropQueue[3] = 0;
          wakeQueue[3] = 0;
        } else {
          gl.uniform4f(wLoc.uDrop, 0.5, 0.5, 0.04, 0);
          gl.uniform4f(wLoc.uWake, 0.5, 0.5, 0.06, 0);
        }
        gl.uniform1f(wLoc.uDamping, 0.988);
        gl.uniform1f(wLoc.uTime, elapsed);
        gl.uniform1i(wLoc.uAmbient, reducedMotion ? 0 : 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const tmp = waveA;
        waveA = waveB;
        waveB = tmp;
      }

      // Pass 2: GPU Dispersive Photon Splatting -> raw buffer
      const photonGrid = width > 720 ? 210 : 150;
      gl.bindFramebuffer(gl.FRAMEBUFFER, causticRawRT.fbo);
      gl.viewport(0, 0, CAUSTIC_RES, CAUSTIC_RES);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(splatProgram);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, waveA.tex);
      gl.uniform1i(sLoc.uWaveTex, 0);
      gl.uniform1i(sLoc.uGridSize, photonGrid);
      gl.uniform3fv(sLoc.uLightDir, lightDir);
      gl.uniform1f(sLoc.uWaterDepth, waterDepth);
      gl.uniform4fv(sLoc.uElemPos, elemPosData);
      gl.uniform1iv(sLoc.uElemKind, elemKindData);
      for (let ch = 0; ch < 3; ch++) {
        gl.uniform1i(sLoc.uChannel, ch);
        gl.drawArrays(gl.POINTS, 0, photonGrid * photonGrid);
      }

      // Pass 2b: 2-pass Separable Gaussian Smoothing -> velvety liquid-light caustic ribbons!
      gl.disable(gl.BLEND);
      gl.useProgram(blurProgram);
      gl.bindFramebuffer(gl.FRAMEBUFFER, causticBlurTempRT.fbo);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, causticRawRT.tex);
      gl.uniform1i(bLoc.uSrc, 0);
      gl.uniform2f(bLoc.uStep, 1.35 / CAUSTIC_RES, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindFramebuffer(gl.FRAMEBUFFER, causticRT.fbo);
      gl.bindTexture(gl.TEXTURE_2D, causticBlurTempRT.tex);
      gl.uniform2f(bLoc.uStep, 0, 1.35 / CAUSTIC_RES);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Pass 3: Main 3D optical basin display
      const cam = getCamera();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.disable(gl.BLEND);
      gl.useProgram(displayProgram);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, waveA.tex);
      gl.uniform1i(dLoc.uWaveTex, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, causticRT.tex);
      gl.uniform1i(dLoc.uCausticTex, 1);
      gl.uniform2f(dLoc.uResolution, width, height);
      gl.uniform3fv(dLoc.uCamPos, cam.pos);
      gl.uniform3fv(dLoc.uCamRight, cam.right);
      gl.uniform3fv(dLoc.uCamUp, cam.up);
      gl.uniform3fv(dLoc.uCamForward, cam.forward);
      gl.uniform1f(dLoc.uFovScale, fovScale);
      gl.uniform3fv(dLoc.uLightDir, lightDir);
      gl.uniform1f(dLoc.uWaterDepth, waterDepth);
      gl.uniform1i(dLoc.uSelectedElem, selectedIdx);
      gl.uniform1f(dLoc.uTime, elapsed);
      gl.uniform4fv(dLoc.uElemPos, elemPosData);
      gl.uniform1iv(dLoc.uElemKind, elemKindData);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      telemetryTimer += dtMs;
      if (telemetryTimer > 250) {
        telemetryTimer = 0;
        const snap = profiler.snapshot(dpr, width, height, reducedMotion, {
          photons: photonGrid * photonGrid * 3,
          selectedElement: elements[selectedIdx].label,
          sunDeg: Math.round((sunAzimuth * 180) / Math.PI),
          interactions: interactionCount,
        });
        if (window.__SIX_MATTERS__) {
          window.__SIX_MATTERS__.telemetry = snap;
        }
        ctx.reportTelemetry('caustic-basin', snap.extra);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return {
      getStateSnapshot() {
        return {
          selectedElement: elements[selectedIdx].label,
          prism0X: Number(elements[0].x.toFixed(3)),
          prism0Angle: Number(elements[0].angle.toFixed(3)),
          sunDeg: Math.round((sunAzimuth * 180) / Math.PI),
          interactions: interactionCount,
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
        window.removeEventListener('keydown', onKeyDown);
        gl.deleteFramebuffer(waveA.fbo);
        gl.deleteTexture(waveA.tex);
        gl.deleteFramebuffer(waveB.fbo);
        gl.deleteTexture(waveB.tex);
        gl.deleteFramebuffer(causticRawRT.fbo);
        gl.deleteTexture(causticRawRT.tex);
        gl.deleteFramebuffer(causticBlurTempRT.fbo);
        gl.deleteTexture(causticBlurTempRT.tex);
        gl.deleteFramebuffer(causticRT.fbo);
        gl.deleteTexture(causticRT.tex);
        gl.deleteVertexArray(emptyVao);
        gl.deleteProgram(waveProgram);
        gl.deleteProgram(splatProgram);
        gl.deleteProgram(blurProgram);
        gl.deleteProgram(displayProgram);
        root.remove();
      },
    };
  },
};
