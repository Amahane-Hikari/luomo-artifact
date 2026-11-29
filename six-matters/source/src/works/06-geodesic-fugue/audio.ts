import type { AudioChannel, AudioHub } from '../../core/audio';

export type ScaleMode = 'just' | 'glass' | 'bronze';

// Pure just-intonation pitch ratios (Lydian / fifth-rich consonant lattice)
const JUST_RATIOS = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8, 2, 9 / 4, 5 / 2, 3];

export class ModalAudio {
  private channel: AudioChannel | null = null;
  private hub: AudioHub;
  private activeVoices = 0;
  private readonly maxVoices = 12;
  private lastVoiceTime = 0;
  scale: ScaleMode = 'just';

  constructor(hub: AudioHub) {
    this.hub = hub;
  }

  private ensure(): AudioChannel | null {
    if (!this.channel) {
      this.channel = this.hub.createChannel(0.72);
    }
    return this.channel;
  }

  strikeContour(
    depthStep: number,
    speed: number,
    isGlass: boolean,
    panX: number,
  ): void {
    if (!this.hub.isEnabled()) return;
    const nowMs = performance.now();
    if (this.activeVoices >= this.maxVoices || nowMs - this.lastVoiceTime < 42) return;
    this.lastVoiceTime = nowMs;

    const ch = this.ensure();
    if (!ch) return;
    const { ctx, bus } = ch;
    const t = ctx.currentTime;

    const baseRoot = this.scale === 'bronze' ? 146.83 : this.scale === 'glass' ? 293.66 : 220.0;
    const ratioIdx = Math.abs(depthStep) % JUST_RATIOS.length;
    const octaveShift = isGlass ? 2.0 : 1.0;
    const freq = baseRoot * JUST_RATIOS[ratioIdx] * octaveShift;
    const vel = Math.max(0.18, Math.min(1.0, speed * 0.42));

    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.85, Math.min(0.85, panX * 0.36));
    panner.connect(bus);

    // Physical modal synthesis: fundamental + 2 harmonic/bell partials with distinct decay rates
    const partials = isGlass
      ? [
          { mult: 1.0, amp: 0.13 * vel, decay: 1.15 },
          { mult: 2.756, amp: 0.045 * vel, decay: 0.55 },
          { mult: 5.404, amp: 0.018 * vel, decay: 0.25 },
        ]
      : [
          { mult: 1.0, amp: 0.16 * vel, decay: 1.45 },
          { mult: 2.0, amp: 0.065 * vel, decay: 0.82 },
          { mult: 3.01, amp: 0.028 * vel, decay: 0.42 },
        ];

    this.activeVoices++;
    let longest = 0;
    for (const p of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * p.mult;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(p.amp, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + p.decay);
      osc.connect(g).connect(panner);
      osc.start(t);
      osc.stop(t + p.decay + 0.04);
      longest = Math.max(longest, p.decay);
    }

    window.setTimeout(() => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try {
        panner.disconnect();
      } catch {
        // ignore
      }
    }, Math.round((longest + 0.08) * 1000));
  }

  playWellRelease(wasPeak: boolean, panX: number): void {
    if (!this.hub.isEnabled()) return;
    const ch = this.ensure();
    if (!ch) return;
    const { ctx, bus } = ch;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.8, Math.min(0.8, panX * 0.35));

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(wasPeak ? 260 : 130, t);
    osc.frequency.exponentialRampToValueAtTime(wasPeak ? 110 : 220, t + 0.28);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);

    osc.connect(g).connect(panner).connect(bus);
    osc.start(t);
    osc.stop(t + 0.4);
  }

  dispose(): void {
    this.channel?.dispose();
    this.channel = null;
  }
}
