import type { ExhibitTelemetry } from './types';

export class FrameProfiler {
  private samples: number[] = [];
  private lastTime = 0;
  private maxSamples = 90;
  private workId: string;
  private renderer = 'unknown';

  constructor(workId: string, renderer = 'unknown') {
    this.workId = workId;
    this.renderer = renderer;
  }

  setRenderer(renderer: string): void {
    this.renderer = renderer;
  }

  tick(now: number): number {
    if (this.lastTime === 0) {
      this.lastTime = now;
      return 16.67;
    }
    const dt = Math.min(100, Math.max(1, now - this.lastTime));
    this.lastTime = now;
    this.samples.push(dt);
    if (this.samples.length > this.maxSamples) this.samples.shift();
    return dt;
  }

  snapshot(
    dpr: number,
    width: number,
    height: number,
    reducedMotion: boolean,
    extra: Record<string, string | number | boolean> = {},
  ): ExhibitTelemetry {
    const count = this.samples.length;
    if (count === 0) {
      return {
        workId: this.workId,
        fps: 0,
        frameMsAvg: 0,
        frameMsP95: 0,
        renderer: this.renderer,
        dpr,
        width,
        height,
        reducedMotion,
        extra,
      };
    }
    const sum = this.samples.reduce((a, b) => a + b, 0);
    const avg = sum / count;
    const sorted = [...this.samples].sort((a, b) => a - b);
    const p95 = sorted[Math.min(count - 1, Math.floor(count * 0.95))];
    return {
      workId: this.workId,
      fps: Number((1000 / avg).toFixed(1)),
      frameMsAvg: Number(avg.toFixed(2)),
      frameMsP95: Number(p95.toFixed(2)),
      renderer: this.renderer,
      dpr: Number(dpr.toFixed(2)),
      width,
      height,
      reducedMotion,
      extra,
    };
  }
}

export function getTargetDpr(maxDpr = 2): number {
  const raw = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const isCompact = typeof window !== 'undefined' && window.innerWidth <= 500;
  return Math.min(raw, isCompact ? Math.min(maxDpr, 1.5) : maxDpr);
}
