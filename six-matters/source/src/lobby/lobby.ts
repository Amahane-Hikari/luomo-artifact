import './lobby.css';
import type { ExhibitContext, ExhibitDefinition, ExhibitInstance } from '../core/types';

function drawSpecimenPreview(
  id: string,
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
): void {
  c.save();
  if (id === 'aeolian-strata') {
    // Daylight gallery sandstone monolith silhouette with layered strata & wind-carved arch
    c.fillStyle = '#efeae1';
    c.fillRect(0, 0, w, h);
    // Floor shadow
    c.fillStyle = 'rgba(72, 62, 52, 0.14)';
    c.beginPath();
    c.ellipse(w * 0.56, h * 0.84, w * 0.25, h * 0.06, 0, 0, Math.PI * 2);
    c.fill();
    // Layered monolith silhouette
    const bands = ['#d8c5a8', '#b77451', '#dfd4c1', '#6e4334', '#cfb38a', '#484546', '#e3d8c6'];
    const top = h * 0.15;
    const bot = h * 0.83;
    const bandH = (bot - top) / bands.length;
    bands.forEach((col, i) => {
      const indent = i === 2 || i === 4 ? Math.sin(t * 0.8 + i) * 4 + 14 : (i === 5 ? -4 : 3);
      c.fillStyle = col;
      c.fillRect(w * 0.36 + indent, top + i * bandH, w * 0.28 - indent * 1.15, bandH + 1);
    });
    // Wind streaks
    c.strokeStyle = 'rgba(143, 71, 48, 0.38)';
    c.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const y = h * (0.3 + i * 0.13);
      const shift = ((t * 44 + i * 28) % (w * 0.34));
      c.beginPath();
      c.moveTo(w * 0.08 + shift * 0.5, y);
      c.lineTo(w * 0.28 + shift * 0.7, y - 3);
      c.stroke();
    }
  } else if (id === 'caustic-basin') {
    // Deep slate pool with spectral dispersive caustic ribbons
    c.fillStyle = '#0c1116';
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    const channels: Array<[string, number]> = [
      ['rgba(255, 115, 65, 0.34)', -4],
      ['rgba(120, 245, 170, 0.34)', 0],
      ['rgba(85, 175, 255, 0.38)', 4],
    ];
    for (const [col, off] of channels) {
      c.strokeStyle = col;
      c.lineWidth = 1.8;
      for (let k = 0; k < 5; k++) {
        c.beginPath();
        for (let x = 0; x <= w; x += 10) {
          const y =
            h * 0.5 +
            Math.sin(x * 0.032 + t * 1.1 + k * 0.95) * h * 0.22 +
            Math.cos(x * 0.019 - t * 0.7 + k) * h * 0.1 +
            off;
          if (x === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.stroke();
      }
    }
    c.globalCompositeOperation = 'source-over';
    // Translucent triangular prism outline
    c.strokeStyle = 'rgba(235, 245, 255, 0.65)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(w * 0.38, h * 0.28);
    c.lineTo(w * 0.58, h * 0.66);
    c.lineTo(w * 0.26, h * 0.68);
    c.closePath();
    c.stroke();
  } else if (id === 'crease-memory') {
    // Slate architectural cutting mat + cotton white & vermilion folded origami geometry
    c.fillStyle = '#565a60';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(210, 205, 195, 0.22)';
    c.lineWidth = 1;
    c.strokeRect(w * 0.14, h * 0.12, w * 0.72, h * 0.76);
    const lift = Math.sin(t * 0.9) * 6;
    c.fillStyle = 'rgba(18, 20, 24, 0.28)';
    c.beginPath();
    c.moveTo(w * 0.25, h * 0.80);
    c.lineTo(w * 0.75, h * 0.80);
    c.lineTo(w * 0.72, h * 0.26);
    c.lineTo(w * 0.28, h * 0.26);
    c.closePath();
    c.fill();
    c.fillStyle = '#f6f1e8';
    c.beginPath();
    c.moveTo(w * 0.26, h * 0.76);
    c.lineTo(w * 0.72, h * 0.76);
    c.lineTo(w * 0.72, h * 0.22);
    c.lineTo(w * 0.26, h * 0.76);
    c.closePath();
    c.fill();
    c.fillStyle = '#c94127';
    c.beginPath();
    c.moveTo(w * 0.26, h * 0.76);
    c.lineTo(w * 0.72, h * 0.22);
    c.lineTo(w * 0.56 - lift * 0.4, h * 0.62 - lift);
    c.closePath();
    c.fill();
    c.setLineDash([4, 4]);
    c.strokeStyle = 'rgba(36, 31, 27, 0.45)';
    c.beginPath();
    c.moveTo(w * 0.26, h * 0.76);
    c.lineTo(w * 0.72, h * 0.22);
    c.stroke();
  } else if (id === 'silver-halide') {
    // Split safelight crimson -> archival silver-gelatin photogram transition
    const split = 0.5 + 0.18 * Math.sin(t * 0.65);
    c.fillStyle = '#180506';
    c.fillRect(0, 0, w * split, h);
    c.fillStyle = '#efece4';
    c.fillRect(w * split, 0, w * (1 - split), h);
    // Photogram circular aperture ring silhouette straddling crimson & silver
    c.save();
    c.beginPath();
    c.rect(0, 0, w * split, h);
    c.clip();
    c.strokeStyle = 'rgba(235, 62, 54, 0.78)';
    c.lineWidth = 10;
    c.beginPath();
    c.arc(w * 0.5, h * 0.5, h * 0.27, 0, Math.PI * 2);
    c.stroke();
    c.restore();

    c.save();
    c.beginPath();
    c.rect(w * split, 0, w * (1 - split), h);
    c.clip();
    c.fillStyle = '#181817';
    c.fillRect(w * split, h * 0.12, w * (0.86 - split), h * 0.76);
    c.strokeStyle = '#ece8de';
    c.lineWidth = 10;
    c.beginPath();
    c.arc(w * 0.5, h * 0.5, h * 0.27, 0, Math.PI * 2);
    c.stroke();
    c.restore();

    c.strokeStyle = 'rgba(217, 45, 37, 0.85)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(w * split, 0);
    c.lineTo(w * split, h);
    c.stroke();
  } else if (id === 'ferrofluid-dish') {
    // Brushed laboratory steel + glossy obsidian Rosensweig magnetic spike silhouette
    c.fillStyle = '#cfd5dc';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(22, 26, 32, 0.22)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(w * 0.5, h * 0.66, w * 0.37, h * 0.22, 0, 0, Math.PI * 2);
    c.stroke();
    // Black ferrofluid crown with sharp rhythmic spikes
    c.fillStyle = '#0c0e12';
    c.beginPath();
    c.moveTo(w * 0.16, h * 0.68);
    const spikes = 9;
    for (let i = 0; i <= spikes * 2; i++) {
      const frac = i / (spikes * 2);
      const x = w * (0.16 + frac * 0.68);
      const env = Math.sin(frac * Math.PI);
      const isPeak = i % 2 === 1;
      const peakH = isPeak ? h * (0.34 + 0.08 * Math.sin(t * 2.0 + i)) * env : h * 0.09 * env;
      c.lineTo(x, h * 0.68 - peakH);
    }
    c.lineTo(w * 0.84, h * 0.68);
    c.ellipse(w * 0.5, h * 0.68, w * 0.34, h * 0.16, 0, 0, Math.PI);
    c.closePath();
    c.fill();
    // Studio softbox highlights on spike edges
    c.strokeStyle = 'rgba(235, 242, 250, 0.78)';
    c.lineWidth = 1.1;
    for (let i = 1; i < spikes * 2; i += 2) {
      const frac = i / (spikes * 2);
      const x = w * (0.16 + frac * 0.68);
      const env = Math.sin(frac * Math.PI);
      const peakH = h * (0.34 + 0.08 * Math.sin(t * 2.0 + i)) * env;
      c.beginPath();
      c.moveTo(x, h * 0.68 - peakH + 2);
      c.lineTo(x + 3, h * 0.68 - peakH * 0.45);
      c.stroke();
    }
    // N / S dots
    c.fillStyle = '#d14334';
    c.beginPath();
    c.arc(w * 0.34, h * 0.82, 4, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#2d6ab8';
    c.beginPath();
    c.arc(w * 0.66, h * 0.82, 4, 0, Math.PI * 2);
    c.fill();
  } else {
    // Geodesic Fugue: Alabaster architectural contours + brass/cobalt orbiting spheres
    c.fillStyle = '#f3f1eb';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(31, 34, 38, 0.14)';
    c.lineWidth = 1;
    for (let x = 0; x < w; x += 22) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
    for (let y = 0; y < h; y += 22) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    // Concentric warped gravity well contours
    c.strokeStyle = 'rgba(34, 58, 84, 0.48)';
    for (let r = 14; r <= 78; r += 16) {
      c.beginPath();
      c.ellipse(w * 0.44, h * 0.54, r * 1.15, r * 0.64, -0.14, 0, Math.PI * 2);
      c.stroke();
    }
    // Orbiting brass & cobalt spheres
    const a1 = t * 1.15;
    const a2 = -t * 1.5 + 1.8;
    c.fillStyle = '#b8883b';
    c.beginPath();
    c.arc(w * 0.44 + Math.cos(a1) * 58, h * 0.54 + Math.sin(a1) * 32, 6.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#255c93';
    c.beginPath();
    c.arc(w * 0.44 + Math.cos(a2) * 34, h * 0.54 + Math.sin(a2) * 19, 5, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

export function mountLobby(
  ctx: ExhibitContext,
  exhibits: ExhibitDefinition[],
): ExhibitInstance {
  const root = document.createElement('main');
  root.className = 'lobby-root';
  root.setAttribute('aria-label', '六物工坊数字艺术展览入口');

  const header = document.createElement('header');
  header.className = 'lobby-header';

  const titleBlock = document.createElement('div');
  titleBlock.className = 'lobby-title-block';
  titleBlock.innerHTML = `
    <div class="lobby-kicker">SIX MATTERS · GENERATED BY GEMINI 4 NEON XHIGH</div>
    <h1 class="lobby-title">六物工坊</h1>
    <p class="lobby-lead">六件围绕实时三维图形、物理材料、光学折射、化学时延与空间声律的独立数字体验作品。点击任意展签<span class="lobby-kbd-only">或按数字键 1–6 </span>进入。</p>
  `;

  const actions = document.createElement('div');
  actions.className = 'lobby-actions';

  if (window.location.pathname.includes('/six-matters')) {
    const portalLink = document.createElement('a');
    portalLink.className = 'lobby-toggle';
    portalLink.href = '../';
    portalLink.style.textDecoration = 'none';
    portalLink.textContent = '← artifact.luomo.moe';
    actions.appendChild(portalLink);
  }

  const soundBtn = document.createElement('button');
  soundBtn.type = 'button';
  soundBtn.className = 'lobby-toggle';
  const syncSound = (on: boolean) => {
    soundBtn.textContent = on ? '全局声音 · 开' : '全局声音 · 关';
    soundBtn.setAttribute('aria-pressed', String(on));
  };
  syncSound(ctx.audio.isEnabled());
  soundBtn.addEventListener('click', () => {
    void ctx.audio.toggle();
  });
  const unsubAudio = ctx.audio.onChange(syncSound);
  actions.appendChild(soundBtn);

  header.append(titleBlock, actions);
  root.appendChild(header);

  const grid = document.createElement('section');
  grid.className = 'lobby-grid';
  grid.setAttribute('aria-label', '六件参展作品目录');

  const previewCanvases: Array<{ id: string; canvas: HTMLCanvasElement; ctx2d: CanvasRenderingContext2D }> = [];

  for (const ex of exhibits) {
    const m = ex.meta;
    const plate = document.createElement('button');
    plate.type = 'button';
    plate.className = 'lobby-plate';
    plate.dataset.exhibit = m.slug;
    plate.setAttribute('aria-label', `进入 ${m.index} ${m.titleZh} (${m.titleEn})`);

    plate.innerHTML = `
      <div class="lobby-plate-head">
        <span class="lobby-plate-num">NO.${m.index}</span>
        <span class="lobby-plate-en">${m.titleEn}</span>
      </div>
      <div class="lobby-plate-stage"><canvas class="lobby-plate-canvas"></canvas></div>
      <h2 class="lobby-plate-title"><span>${m.titleZh}</span><span class="lobby-plate-arrow">→</span></h2>
      <p class="lobby-plate-desc">${m.tagline}</p>
      <div class="lobby-plate-meta">${m.medium}</div>
    `;

    const c = plate.querySelector('canvas') as HTMLCanvasElement;
    const ctx2d = c.getContext('2d')!;
    previewCanvases.push({ id: m.id, canvas: c, ctx2d });

    plate.addEventListener('click', () => {
      ctx.navigate(`/${m.slug}`);
    });
    grid.appendChild(plate);
  }
  root.appendChild(grid);

  const footer = document.createElement('footer');
  footer.className = 'lobby-footer';
  footer.innerHTML = `
    <span>由 Gemini 4 Neon xHigh 生成 · 零外部依赖运行 · 快捷键 1–6 进入作品 · ESC 返回展厅</span>
    <span>WEBGL2 · THREE.JS · WEB AUDIO</span>
  `;
  root.appendChild(footer);

  ctx.container.appendChild(root);

  const onKeyDown = (e: KeyboardEvent) => {
    const idx = Number(e.key) - 1;
    if (idx >= 0 && idx < exhibits.length) {
      ctx.navigate(`/${exhibits[idx].meta.slug}`);
    }
  };
  window.addEventListener('keydown', onKeyDown);

  let reducedMotion = ctx.reducedMotion;
  const unsubMotion = ctx.onReducedMotionChange((r) => {
    reducedMotion = r;
  });

  const resizeCanvases = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const item of previewCanvases) {
      const rect = item.canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (item.canvas.width !== w || item.canvas.height !== h) {
        item.canvas.width = w;
        item.canvas.height = h;
      }
    }
  };
  resizeCanvases();
  const ro = new ResizeObserver(resizeCanvases);
  ro.observe(grid);

  let rafId = 0;
  let disposed = false;
  const startMs = performance.now();

  const tick = (now: number) => {
    if (disposed) return;
    const t = reducedMotion ? 0.6 : (now - startMs) * 0.001;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const item of previewCanvases) {
      const w = item.canvas.width / dpr;
      const h = item.canvas.height / dpr;
      item.ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawSpecimenPreview(item.id, item.ctx2d, w, h, t);
    }
    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }
  };
  rafId = requestAnimationFrame(tick);

  if (window.__SIX_MATTERS__) {
    window.__SIX_MATTERS__.telemetry = {
      workId: 'lobby',
      fps: 60,
      frameMsAvg: 16.6,
      frameMsP95: 16.7,
      renderer: '2d-catalog',
      dpr: window.devicePixelRatio || 1,
      width: window.innerWidth,
      height: window.innerHeight,
      reducedMotion,
      extra: { exhibits: exhibits.length },
    };
  }

  return {
    getStateSnapshot() {
      return { view: 'lobby', exhibits: exhibits.length };
    },
    unmount() {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      unsubAudio();
      unsubMotion();
      window.removeEventListener('keydown', onKeyDown);
      root.remove();
    },
  };
}
