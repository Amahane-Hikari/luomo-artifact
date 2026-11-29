import type { AudioChannel, AudioHub } from '../../core/audio';

export class PaperAudio {
  private channel: AudioChannel | null = null;
  private hub: AudioHub;
  private noiseBuf: AudioBuffer | null = null;
  private lastRustle = 0;

  constructor(hub: AudioHub) {
    this.hub = hub;
  }

  private ensure(): AudioChannel | null {
    if (!this.channel) {
      this.channel = this.hub.createChannel(0.75);
      if (this.channel) {
        const { ctx } = this.channel;
        const len = ctx.sampleRate * 1;
        this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.3 ? 1.0 : 0.45);
        }
      }
    }
    return this.channel;
  }

  playScore(): void {
    if (!this.hub.isEnabled()) return;
    const ch = this.ensure();
    if (!ch || !this.noiseBuf) return;
    const { ctx, bus } = ch;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1750, t);
    filter.frequency.exponentialRampToValueAtTime(3400, t + 0.16);
    filter.Q.value = 3.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.21);

    src.connect(filter).connect(gain).connect(bus);
    src.start(t);
    src.stop(t + 0.23);
  }

  playRustle(intensity: number): void {
    if (!this.hub.isEnabled() || intensity < 0.03) return;
    const nowMs = performance.now();
    if (nowMs - this.lastRustle < 110) return;
    this.lastRustle = nowMs;

    const ch = this.ensure();
    if (!ch || !this.noiseBuf) return;
    const { ctx, bus } = ch;
    const t = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.playbackRate.value = 0.85 + Math.random() * 0.45;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100 + Math.min(1, intensity) * 2200;
    filter.Q.value = 1.9;

    const gain = ctx.createGain();
    const amp = Math.min(0.22, 0.04 + intensity * 0.24);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(amp, t + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

    src.connect(filter).connect(gain).connect(bus);
    src.start(t, Math.random() * 0.5, 0.16);
  }

  dispose(): void {
    this.channel?.dispose();
    this.channel = null;
    this.noiseBuf = null;
  }
}
