import './style.css';
import type { ExhibitContext, ExhibitDefinition, ExhibitInstance } from '../../core/types';
import {
  createProgram,
  createWebGL2Context,
  FULLSCREEN_VS,
  renderFallbackNotice,
} from '../../core/webgl';
import { FrameProfiler, getTargetDpr } from '../../core/perf';
import { FERROFLUID_FS } from './shaders';
import { FerroAudio } from './audio';

interface MagneticPole {
  x: number;
  z: number;
  targetX: number;
  targetZ: number;
  polarity: 1 | -1; // +1 N, -1 S
  strength: number;
  currentStrength: number;
  ripple: number;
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

function makeDefaultPoles(): MagneticPole[] {
  return [
    { x: -0.34, z: -0.06, targetX: -0.34, targetZ: -0.06, polarity: 1, strength: 1.05, currentStrength: 1.05, ripple: 0.4 },
    { x: 0.34, z: 0.08, targetX: 0.34, targetZ: 0.08, polarity: -1, strength: 1.05, currentStrength: -1.05, ripple: 0.4 },
  ];
}

export const ferrofluidDishExhibit: ExhibitDefinition = {
  meta: {
    index: '05',
    id: 'ferrofluid-dish',
    slug: 'ferrofluid-dish',
    titleZh: '磁流对峙',
    titleEn: 'Ferrofluid Dish',
    medium: 'WebGL2 3D 隐式光线步进 · Rosensweig 磁尖刺',
    tagline: '在不锈钢实验皿下拖拽并翻转 N/S 极磁铁，迫使镜面黑磁流体在磁通对抗中竖起尖峰与裂谷。',
    accent: '#2d6ab8',
    bgTone: '#cfd5dc',
    textTone: '#161a20',
  },

  mount(ctx: ExhibitContext): ExhibitInstance {
    const root = document.createElement('section');
    root.className = 'ferro-root';
    root.setAttribute('aria-label', '磁流对峙 3D 磁流体交互实验');

    const canvas = document.createElement('canvas');
    canvas.className = 'ferro-canvas';
    root.appendChild(canvas);

    const header = document.createElement('header');
    header.className = 'ferro-header';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'ferro-chip';
    backBtn.textContent = '← 展厅';
    backBtn.addEventListener('click', () => ctx.navigate('/'));

    const brand = document.createElement('div');
    brand.className = 'ferro-brand';
    brand.innerHTML = `<div class="ferro-sub">05 · FERROFLUID DISH</div><h1 class="ferro-title">磁流对峙</h1>`;

    const soundBtn = document.createElement('button');
    soundBtn.type = 'button';
    soundBtn.className = 'ferro-chip';
    const syncSound = (on: boolean) => {
      soundBtn.textContent = on ? '磁嗡：开' : '磁嗡：关';
      soundBtn.setAttribute('aria-pressed', String(on));
    };
    syncSound(ctx.audio.isEnabled());
    soundBtn.addEventListener('click', () => {
      void ctx.audio.toggle();
    });
    const unsubAudio = ctx.audio.onChange(syncSound);

    header.append(backBtn, brand, soundBtn);
    root.appendChild(header);

    const gauge = document.createElement('aside');
    gauge.className = 'ferro-gauge';
    gauge.setAttribute('aria-live', 'polite');
    gauge.innerHTML = `
      <span class="ferro-gauge-k">峰值磁通密度</span>
      <span class="ferro-gauge-v">42.0 mT</span>
      <div class="ferro-gauge-poles"></div>
    `;
    const fluxValEl = gauge.querySelector('.ferro-gauge-v') as HTMLElement;
    const poleDotsEl = gauge.querySelector('.ferro-gauge-poles') as HTMLElement;
    root.appendChild(gauge);

    const footer = document.createElement('div');
    footer.className = 'ferro-footer';

    const hint = document.createElement('div');
    hint.className = 'ferro-hint';
    hint.textContent =
      '拖动红(N)/蓝(S)磁极迫近对峙：异极架起共振液桥，同极撕出干涸金属裂谷。点击空白处投放新磁极，双击或按 F 翻转极性，按住空格充磁。';

    const controls = document.createElement('div');
    controls.className = 'ferro-controls';

    const polGroup = document.createElement('div');
    polGroup.className = 'ferro-group';

    const flipBtn = document.createElement('button');
    flipBtn.type = 'button';
    flipBtn.className = 'ferro-btn';
    flipBtn.textContent = '翻转极性 (F)';

    const addNBtn = document.createElement('button');
    addNBtn.type = 'button';
    addNBtn.className = 'ferro-btn is-n';
    addNBtn.textContent = '+ N极';

    const addSBtn = document.createElement('button');
    addSBtn.type = 'button';
    addSBtn.className = 'ferro-btn is-s';
    addSBtn.textContent = '+ S极';

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'ferro-btn';
    removeBtn.textContent = '移除选中';

    polGroup.append(flipBtn, addNBtn, addSBtn, removeBtn);

    const fieldGroup = document.createElement('div');
    fieldGroup.className = 'ferro-group';

    const surgeBtn = document.createElement('button');
    surgeBtn.type = 'button';
    surgeBtn.className = 'ferro-btn';
    surgeBtn.textContent = '按住充磁 (Space)';

    const duelBtn = document.createElement('button');
    duelBtn.type = 'button';
    duelBtn.className = 'ferro-btn';
    duelBtn.textContent = '同极裂谷';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'ferro-btn';
    resetBtn.textContent = '异极对峙';

    fieldGroup.append(surgeBtn, duelBtn, resetBtn);
    controls.append(polGroup, fieldGroup);
    footer.append(hint, controls);
    root.appendChild(footer);

    ctx.container.appendChild(root);

    const { gl, caps } = createWebGL2Context(canvas, { antialias: false });
    if (!gl || !caps.ok) {
      renderFallbackNotice(
        root,
        '当前环境不支持 WebGL2 3D 磁流体光线步进',
        '《磁流对峙》依赖实时 3D 隐式曲面光线步进与反射着色器，请在支持 WebGL2 的浏览器中查看。',
        () => ctx.navigate('/'),
      );
      return {
        unmount() {
          unsubAudio();
          root.remove();
        },
      };
    }

    const prog = createProgram(gl, FULLSCREEN_VS, FERROFLUID_FS);
    const emptyVao = gl.createVertexArray()!;
    const loc = {
      uResolution: gl.getUniformLocation(prog, 'uResolution'),
      uCamPos: gl.getUniformLocation(prog, 'uCamPos'),
      uCamRight: gl.getUniformLocation(prog, 'uCamRight'),
      uCamUp: gl.getUniformLocation(prog, 'uCamUp'),
      uCamForward: gl.getUniformLocation(prog, 'uCamForward'),
      uFovScale: gl.getUniformLocation(prog, 'uFovScale'),
      uTime: gl.getUniformLocation(prog, 'uTime'),
      uPoleCount: gl.getUniformLocation(prog, 'uPoleCount'),
      uPoles: gl.getUniformLocation(prog, 'uPoles'),
      uSelectedPole: gl.getUniformLocation(prog, 'uSelectedPole'),
      uSurge: gl.getUniformLocation(prog, 'uSurge'),
      uQuality: gl.getUniformLocation(prog, 'uQuality'),
    };

    const audio = new FerroAudio(ctx.audio);
    const profiler = new FrameProfiler('ferrofluid-dish', caps.renderer);

    let poles: MagneticPole[] = makeDefaultPoles();
    let selectedIdx = 0;
    let surgeHeld = false;
    let surgeLevel = 0;
    let camYaw = 0.25;
    let targetYaw = 0.25;
    let camPitch = 0.86;
    let targetPitch = 0.86;
    let reducedMotion = ctx.reducedMotion;
    let width = 1;
    let height = 1;
    let dpr = 1;
    let fovScale = 0.52;
    let interactionCount = 0;

    function syncPoleUI(): void {
      poleDotsEl.innerHTML = '';
      poles.forEach((p, idx) => {
        const d = document.createElement('span');
        d.className = `ferro-pole-dot ${p.polarity > 0 ? 'is-n' : 'is-s'} ${idx === selectedIdx ? 'is-selected' : ''}`;
        d.textContent = p.polarity > 0 ? 'N' : 'S';
        poleDotsEl.appendChild(d);
      });
    }
    syncPoleUI();

    function flipSelected(): void {
      if (poles.length === 0) return;
      const p = poles[selectedIdx];
      p.polarity = p.polarity > 0 ? -1 : 1;
      p.ripple = 1.0;
      audio.playFlip(p.polarity > 0);
      syncPoleUI();
      interactionCount++;
    }

    function addPole(polarity: 1 | -1, x?: number, z?: number): void {
      if (poles.length >= 5) {
        poles.shift();
      }
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.25 + Math.random() * 0.48;
      const px = x ?? Math.cos(ang) * rad;
      const pz = z ?? Math.sin(ang) * rad;
      poles.push({
        x: px,
        z: pz,
        targetX: px,
        targetZ: pz,
        polarity,
        strength: 1.02,
        currentStrength: 0.1 * polarity,
        ripple: 0.9,
      });
      selectedIdx = poles.length - 1;
      audio.playFlip(polarity > 0);
      syncPoleUI();
      interactionCount++;
    }

    flipBtn.addEventListener('click', () => {
      void ctx.audio.unlockIfEnabled();
      flipSelected();
    });
    addNBtn.addEventListener('click', () => {
      void ctx.audio.unlockIfEnabled();
      addPole(1);
    });
    addSBtn.addEventListener('click', () => {
      void ctx.audio.unlockIfEnabled();
      addPole(-1);
    });
    removeBtn.addEventListener('click', () => {
      if (poles.length <= 1) return;
      poles.splice(selectedIdx, 1);
      selectedIdx = Math.max(0, Math.min(selectedIdx, poles.length - 1));
      syncPoleUI();
      interactionCount++;
    });
    surgeBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      void ctx.audio.unlockIfEnabled();
      surgeHeld = true;
      surgeBtn.setAttribute('aria-pressed', 'true');
      interactionCount++;
    });
    window.addEventListener('pointerup', () => {
      if (surgeHeld) {
        surgeHeld = false;
        surgeBtn.setAttribute('aria-pressed', 'false');
      }
    });
    duelBtn.addEventListener('click', () => {
      void ctx.audio.unlockIfEnabled();
      poles = [
        { x: -0.32, z: 0.0, targetX: -0.32, targetZ: 0.0, polarity: 1, strength: 1.15, currentStrength: 1.15, ripple: 0.9 },
        { x: 0.32, z: 0.0, targetX: 0.32, targetZ: 0.0, polarity: 1, strength: 1.15, currentStrength: 1.15, ripple: 0.9 },
      ];
      selectedIdx = 0;
      audio.playFlip(true);
      syncPoleUI();
      interactionCount++;
    });
    resetBtn.addEventListener('click', () => {
      void ctx.audio.unlockIfEnabled();
      poles = makeDefaultPoles();
      selectedIdx = 0;
      audio.playFlip(false);
      syncPoleUI();
      interactionCount++;
    });

    function getCamera(): {
      pos: [number, number, number];
      right: [number, number, number];
      up: [number, number, number];
      forward: [number, number, number];
    } {
      const portrait = height > width;
      const d = portrait ? 4.45 : 3.05;
      const pos: [number, number, number] = [
        Math.sin(camYaw) * Math.cos(camPitch) * d,
        Math.sin(camPitch) * d,
        Math.cos(camYaw) * Math.cos(camPitch) * d,
      ];
      const target: [number, number, number] = [0, 0.05, 0];
      const forward = normalize3([target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]]);
      const right = normalize3(cross3(forward, [0, 1, 0]));
      const up = normalize3(cross3(right, forward));
      return { pos, right, up, forward };
    }

    function clientToDish(clientX: number, clientY: number): [number, number] | null {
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
      const t = (0.04 - cam.pos[1]) / rd[1];
      if (t <= 0) return null;
      return [cam.pos[0] + rd[0] * t, cam.pos[2] + rd[2] * t];
    }

    function pickPole(x: number, z: number): number {
      let best = -1;
      let bestD = Infinity;
      for (let i = 0; i < poles.length; i++) {
        const d = Math.hypot(x - poles[i].x, z - poles[i].z);
        if (d < 0.24 && d < bestD) {
          bestD = d;
          best = i;
        }
      }
      return best;
    }

    let dragging = false;
    let dragKind: 'pole' | 'orbit' = 'pole';
    let dragOffX = 0;
    let dragOffZ = 0;
    let lastClientX = 0;
    let lastClientY = 0;
    let downTime = 0;
    let movedDist = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.target !== canvas) return;
      void ctx.audio.unlockIfEnabled();
      canvas.setPointerCapture(e.pointerId);
      dragging = true;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      downTime = performance.now();
      movedDist = 0;

      if (e.button === 2 || e.shiftKey) {
        dragKind = 'orbit';
        return;
      }

      const pt = clientToDish(e.clientX, e.clientY);
      if (!pt) {
        dragKind = 'orbit';
        return;
      }
      const hit = pickPole(pt[0], pt[1]);
      if (hit >= 0) {
        selectedIdx = hit;
        syncPoleUI();
        dragKind = 'pole';
        dragOffX = poles[hit].targetX - pt[0];
        dragOffZ = poles[hit].targetZ - pt[1];
        root.classList.add('is-drag-pole');
      } else if (Math.hypot(pt[0], pt[1]) <= 0.98) {
        // Click empty dish area to place a new opposite-polarity magnet and start dragging it
        const nextPol: 1 | -1 = poles.length > 0 && poles[poles.length - 1].polarity > 0 ? -1 : 1;
        addPole(nextPol, pt[0], pt[1]);
        dragKind = 'pole';
        dragOffX = 0;
        dragOffZ = 0;
        root.classList.add('is-drag-pole');
      } else {
        dragKind = 'orbit';
      }
      if (interactionCount > 3) hint.style.opacity = '0.45';
    };

    const onPointerMove = (e: PointerEvent) => {
      const pt = clientToDish(e.clientX, e.clientY);
      if (!dragging) {
        const hover = pt ? pickPole(pt[0], pt[1]) : -1;
        root.classList.toggle('is-hover-pole', hover >= 0);
        return;
      }
      movedDist += Math.hypot(e.clientX - lastClientX, e.clientY - lastClientY);

      if (dragKind === 'orbit') {
        targetYaw -= (e.clientX - lastClientX) * 0.0068;
        targetPitch = Math.max(0.45, Math.min(1.42, targetPitch + (e.clientY - lastClientY) * 0.0055));
      } else if (dragKind === 'pole' && pt && poles[selectedIdx]) {
        let nx = pt[0] + dragOffX;
        let nz = pt[1] + dragOffZ;
        const r = Math.hypot(nx, nz);
        if (r > 0.96) {
          nx = (nx / r) * 0.96;
          nz = (nz / r) * 0.96;
        }
        const p = poles[selectedIdx];
        const move = Math.hypot(nx - p.targetX, nz - p.targetZ);
        p.targetX = nx;
        p.targetZ = nz;
        if (move > 0.015) p.ripple = Math.min(1, p.ripple + move * 2.2);
      }

      lastClientX = e.clientX;
      lastClientY = e.clientY;
    };

    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      root.classList.remove('is-drag-pole');
      // Quick tap on an already selected pole flips its polarity cleanly!
      if (dragKind === 'pole' && movedDist < 7 && performance.now() - downTime < 260) {
        flipSelected();
      }
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') ctx.navigate('/');
      else if (e.key === 'f' || e.key === 'F') flipSelected();
      else if (e.key === ' ') {
        e.preventDefault();
        surgeHeld = true;
        surgeBtn.setAttribute('aria-pressed', 'true');
      } else if (e.key === 'Tab') {
        e.preventDefault();
        if (poles.length > 0) {
          selectedIdx = (selectedIdx + 1) % poles.length;
          syncPoleUI();
        }
      } else if (e.key === 'ArrowLeft') targetYaw -= 0.2;
      else if (e.key === 'ArrowRight') targetYaw += 0.2;
      else if (e.key === 'ArrowUp') targetPitch = Math.min(1.4, targetPitch + 0.12);
      else if (e.key === 'ArrowDown') targetPitch = Math.max(0.45, targetPitch - 0.12);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        surgeHeld = false;
        surgeBtn.setAttribute('aria-pressed', 'false');
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const resize = () => {
      const rect = root.getBoundingClientRect();
      dpr = getTargetDpr(rect.width < 600 ? 1.25 : 1.5);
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

    const poleUniform = new Float32Array(20);
    let rafId = 0;
    const startTime = performance.now();
    let telemetryTimer = 0;
    let disposed = false;

    const frame = (now: number) => {
      if (disposed) return;
      const dtMs = profiler.tick(now);
      const dt = Math.min(0.05, dtMs / 1000);
      const elapsed = (now - startTime) * 0.001;

      const damp = reducedMotion ? 0.35 : 1 - Math.exp(-10 * dt);
      camYaw += (targetYaw - camYaw) * damp;
      camPitch += (targetPitch - camPitch) * damp;
      surgeLevel += ((surgeHeld ? 1 : 0) - surgeLevel) * Math.min(1, dt * 8);

      // Update viscous pole motion, polarity ramp & pairwise magnetic tension
      let totalFlux = 0;
      let repulsionStress = 0;
      for (let i = 0; i < 5; i++) {
        if (i < poles.length) {
          const p = poles[i];
          p.x += (p.targetX - p.x) * Math.min(1, dt * 15);
          p.z += (p.targetZ - p.z) * Math.min(1, dt * 15);
          const targetSigned = p.polarity * p.strength;
          p.currentStrength += (targetSigned - p.currentStrength) * Math.min(1, dt * 11);
          p.ripple *= Math.exp(-3.2 * dt);

          poleUniform[i * 4] = p.x;
          poleUniform[i * 4 + 1] = p.z;
          poleUniform[i * 4 + 2] = p.currentStrength;
          poleUniform[i * 4 + 3] = reducedMotion ? 0 : p.ripple;
          totalFlux += Math.abs(p.currentStrength);

          for (let j = i + 1; j < poles.length; j++) {
            const q = poles[j];
            const dist = Math.hypot(p.x - q.x, p.z - q.z);
            if (p.polarity === q.polarity && dist < 0.85) {
              repulsionStress += (0.85 - dist) / 0.85;
            }
          }
        } else {
          poleUniform[i * 4] = 0;
          poleUniform[i * 4 + 1] = 0;
          poleUniform[i * 4 + 2] = 0;
          poleUniform[i * 4 + 3] = 0;
        }
      }

      const peakMT = (totalFlux * 19.5 * (1 + surgeLevel * 0.65)).toFixed(1);
      fluxValEl.textContent = `${peakMT} mT`;
      audio.update(Math.min(1, totalFlux * 0.3), Math.min(1, repulsionStress), surgeLevel);

      const cam = getCamera();
      gl.viewport(0, 0, width, height);
      gl.disable(gl.BLEND);
      gl.useProgram(prog);
      gl.bindVertexArray(emptyVao);
      gl.uniform2f(loc.uResolution, width, height);
      gl.uniform3fv(loc.uCamPos, cam.pos);
      gl.uniform3fv(loc.uCamRight, cam.right);
      gl.uniform3fv(loc.uCamUp, cam.up);
      gl.uniform3fv(loc.uCamForward, cam.forward);
      gl.uniform1f(loc.uFovScale, fovScale);
      gl.uniform1f(loc.uTime, reducedMotion ? 0 : elapsed);
      gl.uniform1i(loc.uPoleCount, poles.length);
      gl.uniform4fv(loc.uPoles, poleUniform);
      gl.uniform1i(loc.uSelectedPole, selectedIdx);
      gl.uniform1f(loc.uSurge, surgeLevel);
      gl.uniform1i(loc.uQuality, width > 900 ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      telemetryTimer += dtMs;
      if (telemetryTimer > 250) {
        telemetryTimer = 0;
        const snap = profiler.snapshot(dpr, width, height, reducedMotion, {
          poles: poles.length,
          peakMT: Number(peakMT),
          repulsionStress: Number(repulsionStress.toFixed(2)),
          surge: Number(surgeLevel.toFixed(2)),
          interactions: interactionCount,
        });
        if (window.__SIX_MATTERS__) {
          window.__SIX_MATTERS__.telemetry = snap;
        }
        ctx.reportTelemetry('ferrofluid-dish', snap.extra);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return {
      getStateSnapshot() {
        return {
          poles: poles.length,
          pole0Polarity: poles[0]?.polarity ?? 0,
          pole1Polarity: poles[1]?.polarity ?? 0,
          surge: Number(surgeLevel.toFixed(2)),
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
        canvas.removeEventListener('contextmenu', onContextMenu);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        gl.deleteVertexArray(emptyVao);
        gl.deleteProgram(prog);
        root.remove();
      },
    };
  },
};
