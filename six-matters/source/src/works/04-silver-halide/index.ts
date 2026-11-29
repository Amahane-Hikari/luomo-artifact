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
  DARKROOM_DISPLAY_FS,
  DEV_REACTION_FS,
  EXPOSURE_ACCUM_FS,
  TRAY_FLUID_FS,
} from './shaders';
import { DarkroomAudio } from './audio';

type DarkroomStage = 'expose' | 'develop' | 'fixed';

interface Specimen {
  x: number;
  y: number;
  angle: number;
  scale: number;
  enabled: boolean;
  label: string;
}

function defaultSpecimens(): Specimen[] {
  return [
    { x: -0.26, y: 0.04, angle: 0.34, scale: 0.56, enabled: true, label: '蕨叶' },
    { x: 0.30, y: -0.10, angle: -0.22, scale: 0.44, enabled: true, label: '棱纹玻璃瓶' },
    { x: 0.14, y: 0.38, angle: 0.18, scale: 0.36, enabled: true, label: '穿孔黄铜环' },
    { x: -0.34, y: -0.44, angle: -0.52, scale: 0.34, enabled: true, label: '云母片' },
    { x: 0.44, y: 0.34, angle: 0.62, scale: 0.36, enabled: true, label: '光学滤网' },
  ];
}

const APERTURE_STOPS = [
  { label: 'f/2.8', blur: 0.048 },
  { label: 'f/8', blur: 0.018 },
  { label: 'f/16', blur: 0.008 },
] as const;

export const silverHalideExhibit: ExhibitDefinition = {
  meta: {
    index: '04',
    id: 'silver-halide',
    slug: 'silver-halide',
    titleZh: '银盐暗房',
    titleEn: 'Silver Halide',
    medium: 'WebGL2 盲曝光学积分 · 药液晃动化学显影',
    tagline: '在红光暗房里进行看不见结果的物影盲曝，摇晃药盘令潜影浮现，并于黑化前果断定影。',
    accent: '#d92d25',
    bgTone: '#120304',
    textTone: '#f4b7b2',
  },

  mount(ctx: ExhibitContext): ExhibitInstance {
    const root = document.createElement('section');
    root.className = 'halide-root';
    root.dataset.stage = 'expose';
    root.setAttribute('aria-label', '银盐暗房物影摄影与化学显影体验');

    const canvas = document.createElement('canvas');
    canvas.className = 'halide-canvas';
    root.appendChild(canvas);

    const top = document.createElement('header');
    top.className = 'halide-top';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'halide-chip';
    backBtn.textContent = '← 展厅';
    backBtn.addEventListener('click', () => ctx.navigate('/'));

    const titleBox = document.createElement('div');
    titleBox.className = 'halide-title-box';
    titleBox.innerHTML = `<div class="halide-sub">04 · SILVER HALIDE</div><h1 class="halide-title">银盐暗房</h1>`;

    const soundBtn = document.createElement('button');
    soundBtn.type = 'button';
    soundBtn.className = 'halide-chip';
    const syncSound = (on: boolean) => {
      soundBtn.textContent = on ? '暗房声：开' : '暗房声：关';
      soundBtn.setAttribute('aria-pressed', String(on));
    };
    syncSound(ctx.audio.isEnabled());
    soundBtn.addEventListener('click', () => {
      void ctx.audio.toggle();
    });
    const unsubAudio = ctx.audio.onChange(syncSound);

    top.append(backBtn, titleBox, soundBtn);
    root.appendChild(top);

    const timer = document.createElement('aside');
    timer.className = 'halide-timer';
    timer.setAttribute('aria-live', 'polite');
    const stageLabelEl = document.createElement('div');
    stageLabelEl.className = 'halide-timer-stage';
    const digitsEl = document.createElement('div');
    digitsEl.className = 'halide-timer-digits';
    const metaEl = document.createElement('div');
    metaEl.className = 'halide-timer-meta';
    timer.append(stageLabelEl, digitsEl, metaEl);
    root.appendChild(timer);

    const gallery = document.createElement('aside');
    gallery.className = 'halide-gallery';
    gallery.style.display = 'none';
    gallery.innerHTML = `<span class="halide-gallery-label">晾干印样</span>`;
    const printsWrap = document.createElement('div');
    printsWrap.className = 'halide-prints';
    gallery.appendChild(printsWrap);
    root.appendChild(gallery);

    const bottom = document.createElement('div');
    bottom.className = 'halide-bottom';

    const instruction = document.createElement('div');
    instruction.className = 'halide-instruction';

    const controls = document.createElement('div');
    controls.className = 'halide-controls';

    // Stage 1 controls: Aperture + Expose Hold + Immerse
    const apertureGroup = document.createElement('div');
    apertureGroup.className = 'halide-group';
    const apertureBtns: HTMLButtonElement[] = [];
    APERTURE_STOPS.forEach((ap, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'halide-btn';
      b.textContent = ap.label;
      b.setAttribute('aria-pressed', String(idx === 1));
      b.addEventListener('click', () => {
        apertureIdx = idx;
        apertureBtns.forEach((btn, j) => btn.setAttribute('aria-pressed', String(j === idx)));
        syncReadout();
      });
      apertureGroup.appendChild(b);
      apertureBtns.push(b);
    });

    const exposeGroup = document.createElement('div');
    exposeGroup.className = 'halide-group';

    const exposeHoldBtn = document.createElement('button');
    exposeHoldBtn.type = 'button';
    exposeHoldBtn.className = 'halide-btn is-primary';
    exposeHoldBtn.textContent = '按住曝光 (Space)';

    const immerseBtn = document.createElement('button');
    immerseBtn.type = 'button';
    immerseBtn.className = 'halide-btn';
    immerseBtn.textContent = '浸入显影液 →';
    immerseBtn.disabled = true;

    const scatterBtn = document.createElement('button');
    scatterBtn.type = 'button';
    scatterBtn.className = 'halide-btn';
    scatterBtn.textContent = '重排标本';

    exposeGroup.append(exposeHoldBtn, immerseBtn, scatterBtn);

    // Stage 2 controls: Rock + Fix Print
    const devGroup = document.createElement('div');
    devGroup.className = 'halide-group';
    devGroup.style.display = 'none';

    const rockBtn = document.createElement('button');
    rockBtn.type = 'button';
    rockBtn.className = 'halide-btn';
    rockBtn.textContent = '摇晃托盘';

    const fixBtn = document.createElement('button');
    fixBtn.type = 'button';
    fixBtn.className = 'halide-btn is-primary';
    fixBtn.textContent = '投入定影 · 开白灯 (F)';

    devGroup.append(rockBtn, fixBtn);

    // Stage 3 controls: Fresh Paper
    const fixedGroup = document.createElement('div');
    fixedGroup.className = 'halide-group';
    fixedGroup.style.display = 'none';

    const freshBtn = document.createElement('button');
    freshBtn.type = 'button';
    freshBtn.className = 'halide-btn is-primary';
    freshBtn.textContent = '取新相纸 · 回到暗房';

    fixedGroup.append(freshBtn);

    controls.append(apertureGroup, exposeGroup, devGroup, fixedGroup);
    bottom.append(instruction, controls);
    root.appendChild(bottom);

    ctx.container.appendChild(root);

    const { gl, caps } = createWebGL2Context(canvas, {
      antialias: false,
      preserveDrawingBuffer: true, // allows authentic archival thumbnail capture after fixing
    });
    if (!gl || !caps.ok) {
      renderFallbackNotice(
        root,
        '当前环境不支持 WebGL2 暗房显影管线',
        '《银盐暗房》依赖多通道潜影曝光与液体显影积分，请在支持 WebGL2 的浏览器中打开。',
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
    const rtInternal = useHalfFloat ? gl.RGBA16F : gl.RGBA8;
    const rtType = useHalfFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
    const rtFilter =
      useHalfFloat && !caps.halfFloatLinear && !caps.floatLinear ? gl.NEAREST : gl.LINEAR;

    const PAPER_RES = 512;
    const FLUID_RES = 160;
    let latentA = createRenderTarget(gl, PAPER_RES, PAPER_RES, rtInternal, gl.RGBA, rtType, rtFilter);
    let latentB = createRenderTarget(gl, PAPER_RES, PAPER_RES, rtInternal, gl.RGBA, rtType, rtFilter);
    let devA = createRenderTarget(gl, PAPER_RES, PAPER_RES, rtInternal, gl.RGBA, rtType, rtFilter);
    let devB = createRenderTarget(gl, PAPER_RES, PAPER_RES, rtInternal, gl.RGBA, rtType, rtFilter);
    let fluidA = createRenderTarget(gl, FLUID_RES, FLUID_RES, rtInternal, gl.RGBA, rtType, rtFilter);
    let fluidB = createRenderTarget(gl, FLUID_RES, FLUID_RES, rtInternal, gl.RGBA, rtType, rtFilter);

    const expProg = createProgram(gl, FULLSCREEN_VS, EXPOSURE_ACCUM_FS);
    const fluidProg = createProgram(gl, FULLSCREEN_VS, TRAY_FLUID_FS);
    const devProg = createProgram(gl, FULLSCREEN_VS, DEV_REACTION_FS);
    const dispProg = createProgram(gl, FULLSCREEN_VS, DARKROOM_DISPLAY_FS);
    const emptyVao = gl.createVertexArray()!;

    const eLoc = {
      uPrevExposure: gl.getUniformLocation(expProg, 'uPrevExposure'),
      uDt: gl.getUniformLocation(expProg, 'uDt'),
      uExposing: gl.getUniformLocation(expProg, 'uExposing'),
      uApertureBlur: gl.getUniformLocation(expProg, 'uApertureBlur'),
      uBeamCenter: gl.getUniformLocation(expProg, 'uBeamCenter'),
      uSpecPos: gl.getUniformLocation(expProg, 'uSpecPos'),
      uSpecEnabled: gl.getUniformLocation(expProg, 'uSpecEnabled'),
    };
    const fLoc = {
      uPrevFluid: gl.getUniformLocation(fluidProg, 'uPrevFluid'),
      uTexel: gl.getUniformLocation(fluidProg, 'uTexel'),
      uStir: gl.getUniformLocation(fluidProg, 'uStir'),
      uTilt: gl.getUniformLocation(fluidProg, 'uTilt'),
    };
    const rLoc = {
      uPrevDev: gl.getUniformLocation(devProg, 'uPrevDev'),
      uLatentTex: gl.getUniformLocation(devProg, 'uLatentTex'),
      uFluidTex: gl.getUniformLocation(devProg, 'uFluidTex'),
      uDt: gl.getUniformLocation(devProg, 'uDt'),
      uDeveloping: gl.getUniformLocation(devProg, 'uDeveloping'),
      uDevTime: gl.getUniformLocation(devProg, 'uDevTime'),
      uSeed: gl.getUniformLocation(devProg, 'uSeed'),
    };
    const dLoc = {
      uDevTex: gl.getUniformLocation(dispProg, 'uDevTex'),
      uFluidTex: gl.getUniformLocation(dispProg, 'uFluidTex'),
      uResolution: gl.getUniformLocation(dispProg, 'uResolution'),
      uStage: gl.getUniformLocation(dispProg, 'uStage'),
      uExposing: gl.getUniformLocation(dispProg, 'uExposing'),
      uApertureBlur: gl.getUniformLocation(dispProg, 'uApertureBlur'),
      uFixWash: gl.getUniformLocation(dispProg, 'uFixWash'),
      uLightFade: gl.getUniformLocation(dispProg, 'uLightFade'),
      uTime: gl.getUniformLocation(dispProg, 'uTime'),
      uSelectedSpec: gl.getUniformLocation(dispProg, 'uSelectedSpec'),
      uPaperRect: gl.getUniformLocation(dispProg, 'uPaperRect'),
      uSpecPos: gl.getUniformLocation(dispProg, 'uSpecPos'),
      uSpecEnabled: gl.getUniformLocation(dispProg, 'uSpecEnabled'),
    };

    const audio = new DarkroomAudio(ctx.audio);
    const profiler = new FrameProfiler('silver-halide', caps.renderer);

    let stage: DarkroomStage = 'expose';
    let specimens = defaultSpecimens();
    let selectedSpec = 0;
    let apertureIdx = 1;
    let exposing = false;
    let exposureSec = 0;
    let devSec = 0;
    let fixWash = 0;
    let lightFade = 0;
    let grainSeed = Math.random() * 100;
    let savedPrintCount = 0;
    let pendingThumbnail = false;
    let reducedMotion = ctx.reducedMotion;

    let stirQueue: [number, number, number, number] = [0.5, 0.5, 0.08, 0];
    let tiltForce: [number, number] = [0, 0];

    let width = 1;
    let height = 1;
    let dpr = 1;
    let paperHalfW = 0.64;
    let paperHalfH = 0.64;

    function clearRT(rt: { fbo: WebGLFramebuffer }): void {
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, rt.fbo);
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
    }

    function resetPaper(): void {
      clearRT(latentA);
      clearRT(latentB);
      clearRT(devA);
      clearRT(devB);
      clearRT(fluidA);
      clearRT(fluidB);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
      stage = 'expose';
      root.dataset.stage = 'expose';
      exposing = false;
      exposureSec = 0;
      devSec = 0;
      fixWash = 0;
      lightFade = 0;
      grainSeed = Math.random() * 100;
      pendingThumbnail = false;
      audio.resetTick();

      apertureGroup.style.display = 'inline-flex';
      exposeGroup.style.display = 'inline-flex';
      devGroup.style.display = 'none';
      fixedGroup.style.display = 'none';
      immerseBtn.disabled = true;
      syncReadout();
    }

    function syncReadout(): void {
      const ap = APERTURE_STOPS[apertureIdx];
      if (stage === 'expose') {
        stageLabelEl.textContent = exposing ? 'ACT I · 放大机曝光中' : 'ACT I · 红光盲曝';
        digitsEl.textContent = `${exposureSec.toFixed(1)}s`;
        metaEl.textContent = `光圈 ${ap.label} · 潜影不可见`;
        instruction.textContent =
          exposureSec < 0.2
            ? '拖动并滚轮旋转暗房标本构图，按住「曝光」或空格键累积潜影（可移动标本进行二次多重曝光），随后浸入显影液。'
            : `已盲曝 ${exposureSec.toFixed(1)} 秒——相纸依然空白。可移动标本叠加二次曝光，或点击「浸入显影液」揭晓潜影。`;
      } else if (stage === 'develop') {
        stageLabelEl.textContent = 'ACT II · 显影液反应中';
        digitsEl.textContent = `${devSec.toFixed(1)}s`;
        metaEl.textContent = devSec > 16 ? '警告：高光开始过曝起雾' : '在盘面拖动以摇晃显影液';
        instruction.textContent =
          '拖动盘面或按方向键摇晃药液，液流会加速局部银盐析出。盯紧影调反差，在暗部吞没画面前果断按下「投入定影」！';
      } else {
        stageLabelEl.textContent = 'ACT III · 已定影 · 白灯检视';
        digitsEl.textContent = `${exposureSec.toFixed(1)}s / ${devSec.toFixed(1)}s`;
        metaEl.textContent = `${ap.label} · 银盐化学反应已永久冻结`;
        instruction.textContent =
          '定影液已永久中止显影，暗房转为白光灯箱。你的此次曝光时长、光圈与药液晃动轨迹已被不可逆地定格。';
      }
    }

    function setExposing(next: boolean): void {
      if (stage !== 'expose' || exposing === next) return;
      exposing = next;
      exposeHoldBtn.setAttribute('aria-pressed', String(next));
      exposeHoldBtn.textContent = next ? '正在曝光…' : '按住曝光 (Space)';
      audio.playShutter(next);
      syncReadout();
    }

    function startDevelop(): void {
      if (stage !== 'expose' || exposureSec < 0.15) return;
      setExposing(false);
      stage = 'develop';
      root.dataset.stage = 'develop';
      devSec = 0;
      audio.resetTick();
      audio.playSlosh(0.75);
      // Initial splash + gentle tilting slosh as paper enters the developer bath
      stirQueue = [0.46, 0.52, 0.16, 0.36];
      tiltForce = [0.65, -0.42];
      apertureGroup.style.display = 'none';
      exposeGroup.style.display = 'none';
      devGroup.style.display = 'inline-flex';
      fixedGroup.style.display = 'none';
      syncReadout();
    }

    function triggerFixer(): void {
      if (stage !== 'develop') return;
      stage = 'fixed';
      root.dataset.stage = 'fixed';
      fixWash = 0.01;
      audio.playFixerWash();
      devGroup.style.display = 'none';
      fixedGroup.style.display = 'inline-flex';
      pendingThumbnail = true;
      syncReadout();
    }

    function capturePrintThumbnail(): void {
      try {
        const crop = document.createElement('canvas');
        crop.width = 160;
        crop.height = 160;
        const c2d = crop.getContext('2d')!;
        // Exact pixel half-size matching DARKROOM_DISPLAY_FS NDC paperHalfH (zero black letterbox bars!)
        const halfPx = height * 0.5 * paperHalfH * 0.99;
        const cx = width * 0.5;
        const cy = height * 0.5;
        c2d.drawImage(canvas, cx - halfPx, cy - halfPx, halfPx * 2, halfPx * 2, 0, 0, 160, 160);
        const img = document.createElement('img');
        img.className = 'halide-thumb';
        img.src = crop.toDataURL('image/jpeg', 0.88);
        img.alt = `已定影银盐印样 #${savedPrintCount + 1}`;
        img.title = `曝光 ${exposureSec.toFixed(1)}s · 显影 ${devSec.toFixed(1)}s · ${APERTURE_STOPS[apertureIdx].label}`;
        gallery.style.display = 'flex';
        printsWrap.prepend(img);
        savedPrintCount++;
        while (printsWrap.children.length > 4) {
          printsWrap.lastElementChild?.remove();
        }
      } catch {
        // ignore canvas capture errors
      }
    }

    exposeHoldBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      void ctx.audio.unlockIfEnabled();
      setExposing(true);
    });
    window.addEventListener('pointerup', () => {
      if (exposing) setExposing(false);
    });
    immerseBtn.addEventListener('click', () => {
      void ctx.audio.unlockIfEnabled();
      startDevelop();
    });
    scatterBtn.addEventListener('click', () => {
      if (stage !== 'expose') return;
      specimens.forEach((sp) => {
        sp.x = (Math.random() - 0.5) * 1.15;
        sp.y = (Math.random() - 0.5) * 1.15;
        sp.angle = (Math.random() - 0.5) * Math.PI * 2;
      });
    });
    rockBtn.addEventListener('click', () => {
      if (stage !== 'develop') return;
      void ctx.audio.unlockIfEnabled();
      const ang = Math.random() * Math.PI * 2;
      tiltForce = [Math.cos(ang) * 0.85, Math.sin(ang) * 0.85];
      stirQueue = [0.25 + Math.random() * 0.5, 0.25 + Math.random() * 0.5, 0.14, 0.28];
      audio.playSlosh(0.8);
    });
    fixBtn.addEventListener('click', () => {
      void ctx.audio.unlockIfEnabled();
      triggerFixer();
    });
    freshBtn.addEventListener('click', () => {
      resetPaper();
    });

    // Pointer interaction on canvas
    let dragging = false;
    let dragSpecIdx = -1;
    let dragOffX = 0;
    let dragOffY = 0;
    let lastPX = 0;
    let lastPY = 0;

    function clientToPaper(clientX: number, clientY: number): [number, number] {
      const rect = canvas.getBoundingClientRect();
      const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = 1 - ((clientY - rect.top) / Math.max(1, rect.height)) * 2;
      const aspect = rect.width / Math.max(1, rect.height);
      return [(nx * aspect) / paperHalfW, ny / paperHalfH];
    }

    function pickSpecimen(px: number, py: number): number {
      let best = -1;
      let bestD = Infinity;
      for (let i = 0; i < specimens.length; i++) {
        const s = specimens[i];
        if (!s.enabled) continue;
        const d = Math.hypot(px - s.x, py - s.y);
        if (d < s.scale * 0.85 && d < bestD) {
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
      const [px, py] = clientToPaper(e.clientX, e.clientY);
      dragging = true;
      lastPX = px;
      lastPY = py;

      if (stage === 'expose') {
        const hit = pickSpecimen(px, py);
        if (hit >= 0) {
          selectedSpec = hit;
          dragSpecIdx = hit;
          dragOffX = specimens[hit].x - px;
          dragOffY = specimens[hit].y - py;
        } else {
          dragSpecIdx = -1;
        }
      } else if (stage === 'develop') {
        if (Math.abs(px) <= 1 && Math.abs(py) <= 1) {
          stirQueue = [px * 0.5 + 0.5, py * 0.5 + 0.5, 0.09, 0.24];
          audio.playSlosh(0.5);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const [px, py] = clientToPaper(e.clientX, e.clientY);
      if (stage === 'expose' && dragSpecIdx >= 0) {
        specimens[dragSpecIdx].x = Math.max(-0.82, Math.min(0.82, px + dragOffX));
        specimens[dragSpecIdx].y = Math.max(-0.82, Math.min(0.82, py + dragOffY));
      } else if (stage === 'develop') {
        const dx = px - lastPX;
        const dy = py - lastPY;
        const spd = Math.hypot(dx, dy);
        if (spd > 0.008 && Math.abs(px) <= 1.05 && Math.abs(py) <= 1.05) {
          stirQueue = [
            Math.max(0.05, Math.min(0.95, px * 0.5 + 0.5)),
            Math.max(0.05, Math.min(0.95, py * 0.5 + 0.5)),
            0.09,
            Math.min(0.28, 0.08 + spd * 1.9),
          ];
          tiltForce = [Math.max(-1, Math.min(1, dx * 4.5)), Math.max(-1, Math.min(1, dy * 4.5))];
          if (spd > 0.05) audio.playSlosh(Math.min(1, spd * 6));
        }
      }
      lastPX = px;
      lastPY = py;
    };

    const onPointerUp = () => {
      dragging = false;
      dragSpecIdx = -1;
    };

    const onWheel = (e: WheelEvent) => {
      if (stage !== 'expose') return;
      e.preventDefault();
      specimens[selectedSpec].angle += e.deltaY * 0.0024;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        ctx.navigate('/');
      } else if (e.key === ' ' && stage === 'expose') {
        e.preventDefault();
        if (!e.repeat) {
          void ctx.audio.unlockIfEnabled();
          setExposing(true);
        }
      } else if ((e.key === 'Enter' || e.key === 'd' || e.key === 'D') && stage === 'expose' && exposureSec >= 0.15) {
        startDevelop();
      } else if ((e.key === 'f' || e.key === 'F') && stage === 'develop') {
        triggerFixer();
      } else if ((e.key === 'r' || e.key === 'R') && stage === 'fixed') {
        resetPaper();
      } else if (stage === 'expose' && (e.key === 'q' || e.key === 'Q')) {
        specimens[selectedSpec].angle -= 0.16;
      } else if (stage === 'expose' && (e.key === 'e' || e.key === 'E')) {
        specimens[selectedSpec].angle += 0.16;
      } else if (stage === 'develop') {
        if (e.key === 'ArrowLeft') tiltForce = [-0.9, 0];
        if (e.key === 'ArrowRight') tiltForce = [0.9, 0];
        if (e.key === 'ArrowUp') tiltForce = [0, 0.9];
        if (e.key === 'ArrowDown') tiltForce = [0, -0.9];
        if (e.key.startsWith('Arrow')) audio.playSlosh(0.55);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' && exposing) {
        setExposing(false);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const resize = () => {
      const rect = root.getBoundingClientRect();
      dpr = getTargetDpr(1.75);
      width = Math.max(1, Math.floor(rect.width * dpr));
      height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.width = width;
      canvas.height = height;
      const aspect = rect.width / Math.max(1, rect.height);
      const fit = aspect < 1 ? aspect * 0.72 : 0.66;
      paperHalfW = fit;
      paperHalfH = fit;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(root);

    const unsubMotion = ctx.onReducedMotionChange((r) => {
      reducedMotion = r;
    });

    resetPaper();

    const specPosArr = new Float32Array(20);
    const specEnArr = new Int32Array(5);

    let rafId = 0;
    const startTime = performance.now();
    let telemetryTimer = 0;
    let disposed = false;

    const frame = (now: number) => {
      if (disposed) return;
      const dtMs = profiler.tick(now);
      const dt = Math.min(0.05, dtMs / 1000);
      const elapsed = (now - startTime) * 0.001;

      for (let i = 0; i < 5; i++) {
        const s = specimens[i];
        specPosArr[i * 4] = s.x;
        specPosArr[i * 4 + 1] = s.y;
        specPosArr[i * 4 + 2] = s.angle;
        specPosArr[i * 4 + 3] = s.scale;
        specEnArr[i] = s.enabled ? 1 : 0;
      }

      const apBlur = APERTURE_STOPS[apertureIdx].blur;
      gl.bindVertexArray(emptyVao);
      gl.disable(gl.BLEND);

      // Act I: Accumulate invisible latent exposure while enlarger lamp is active
      if (stage === 'expose' && exposing) {
        exposureSec += dt;
        if (exposureSec >= 0.15 && immerseBtn.disabled) {
          immerseBtn.disabled = false;
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, latentB.fbo);
        gl.viewport(0, 0, PAPER_RES, PAPER_RES);
        gl.useProgram(expProg);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, latentA.tex);
        gl.uniform1i(eLoc.uPrevExposure, 0);
        gl.uniform1f(eLoc.uDt, dt);
        gl.uniform1f(eLoc.uExposing, 1.0);
        gl.uniform1f(eLoc.uApertureBlur, apBlur);
        gl.uniform2f(eLoc.uBeamCenter, 0, 0);
        gl.uniform4fv(eLoc.uSpecPos, specPosArr);
        gl.uniform1iv(eLoc.uSpecEnabled, specEnArr);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const tmp = latentA;
        latentA = latentB;
        latentB = tmp;
        syncReadout();
      }

      // Act II: Sloshing developer fluid + local silver halide reaction integration
      if (stage === 'develop') {
        devSec += dt;
        audio.playMetronomeTick(devSec);

        // Decay tilt impulse smoothly
        tiltForce[0] *= Math.exp(-3.8 * dt);
        tiltForce[1] *= Math.exp(-3.8 * dt);

        gl.viewport(0, 0, FLUID_RES, FLUID_RES);
        gl.useProgram(fluidProg);
        const sub = reducedMotion ? 1 : 2;
        for (let s = 0; s < sub; s++) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, fluidB.fbo);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, fluidA.tex);
          gl.uniform1i(fLoc.uPrevFluid, 0);
          gl.uniform2f(fLoc.uTexel, 1 / FLUID_RES, 1 / FLUID_RES);
          if (s === 0) {
            gl.uniform4fv(fLoc.uStir, stirQueue);
            stirQueue[3] = 0;
          } else {
            gl.uniform4f(fLoc.uStir, 0.5, 0.5, 0.08, 0);
          }
          gl.uniform2f(fLoc.uTilt, tiltForce[0], tiltForce[1]);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          const tmpF = fluidA;
          fluidA = fluidB;
          fluidB = tmpF;
        }

        // Integrate local silver grain reduction
        gl.bindFramebuffer(gl.FRAMEBUFFER, devB.fbo);
        gl.viewport(0, 0, PAPER_RES, PAPER_RES);
        gl.useProgram(devProg);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, devA.tex);
        gl.uniform1i(rLoc.uPrevDev, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, latentA.tex);
        gl.uniform1i(rLoc.uLatentTex, 1);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, fluidA.tex);
        gl.uniform1i(rLoc.uFluidTex, 2);
        gl.uniform1f(rLoc.uDt, dt);
        gl.uniform1f(rLoc.uDeveloping, 1.0);
        gl.uniform1f(rLoc.uDevTime, devSec);
        gl.uniform1f(rLoc.uSeed, grainSeed);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const tmpD = devA;
        devA = devB;
        devB = tmpD;
        syncReadout();
      }

      // Act III: Fixer rinse wave + safelight-to-daylight reveal
      if (stage === 'fixed') {
        const speed = reducedMotion ? 3.5 : 1.45;
        fixWash = Math.min(1, fixWash + dt * speed);
        lightFade = Math.min(1, lightFade + dt * (reducedMotion ? 4.0 : 1.35));
      }

      // Main Display Pass
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.useProgram(dispProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, devA.tex);
      gl.uniform1i(dLoc.uDevTex, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, fluidA.tex);
      gl.uniform1i(dLoc.uFluidTex, 1);
      gl.uniform2f(dLoc.uResolution, width, height);
      gl.uniform1i(dLoc.uStage, stage === 'expose' ? 0 : stage === 'develop' ? 1 : 2);
      gl.uniform1f(dLoc.uExposing, exposing ? 1.0 : 0.0);
      gl.uniform1f(dLoc.uApertureBlur, apBlur);
      gl.uniform1f(dLoc.uFixWash, fixWash);
      gl.uniform1f(dLoc.uLightFade, lightFade);
      gl.uniform1f(dLoc.uTime, elapsed);
      gl.uniform1i(dLoc.uSelectedSpec, selectedSpec);
      gl.uniform2f(dLoc.uPaperRect, paperHalfW, paperHalfH);
      gl.uniform4fv(dLoc.uSpecPos, specPosArr);
      gl.uniform1iv(dLoc.uSpecEnabled, specEnArr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (pendingThumbnail && lightFade >= 0.99) {
        pendingThumbnail = false;
        capturePrintThumbnail();
      }

      telemetryTimer += dtMs;
      if (telemetryTimer > 250) {
        telemetryTimer = 0;
        const snap = profiler.snapshot(dpr, width, height, reducedMotion, {
          stage,
          exposureSec: Number(exposureSec.toFixed(2)),
          devSec: Number(devSec.toFixed(2)),
          aperture: APERTURE_STOPS[apertureIdx].label,
          savedPrints: savedPrintCount,
        });
        if (window.__SIX_MATTERS__) {
          window.__SIX_MATTERS__.telemetry = snap;
        }
        ctx.reportTelemetry('silver-halide', snap.extra);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return {
      getStateSnapshot() {
        return {
          stage,
          exposureSec: Number(exposureSec.toFixed(2)),
          devSec: Number(devSec.toFixed(2)),
          aperture: APERTURE_STOPS[apertureIdx].label,
          savedPrints: savedPrintCount,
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
        window.removeEventListener('keyup', onKeyUp);
        for (const rt of [latentA, latentB, devA, devB, fluidA, fluidB]) {
          gl.deleteFramebuffer(rt.fbo);
          gl.deleteTexture(rt.tex);
        }
        gl.deleteVertexArray(emptyVao);
        gl.deleteProgram(expProg);
        gl.deleteProgram(fluidProg);
        gl.deleteProgram(devProg);
        gl.deleteProgram(dispProg);
        root.remove();
      },
    };
  },
};
