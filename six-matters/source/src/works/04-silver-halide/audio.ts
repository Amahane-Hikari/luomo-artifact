import type { AudioChannel, AudioHub } from '../../core/audio';

export class DarkroomAudio {
  private channel: AudioChannel | null = null;
  private hub: AudioHub;
  private lastTickSec = -1;
  private lastSlosh = 0;

  constructor(hub: AudioHub) {
    this.hub = hub;
  }

  private ensure(): AudioChannel | null {
    if (!this.channel) {
      this.channel = this.hub.createChannel(0.7);
    }
    return this.channel;
  }

  playShutter(opening: boolean): void {
    if (!this.hub.isEnabled()) return;
    const ch = this.ensure();
    if (!ch) return;
    const { ctx, bus } = ch;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(opening ? 680 : 420, t);
    osc.frequency.exponentialRampToValueAtTime(opening ? 190 : 120, t + 0.045);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.22, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);

    osc.connect(gain).connect(bus);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  playMetronomeTick(devSec: number): void {
    if (!this.hub.isEnabled()) return;
    const whole = Math.floor(devSec);
    if (whole === this.lastTickSec || whole <= 0) return;
    this.lastTickSec = whole;

    const ch = this.ensure();
    if (!ch) return;
    const { ctx, bus } = ch;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    // Subtle urgency pitch rise as overdevelopment approaches
    const pitch = whole > 16 ? 1240 : 940;
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.5, t + 0.028);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.09, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);

    osc.connect(gain).connect(bus);
    osc.start(t);
    osc.stop(t + 0.045);
  }

  playSlosh(strength: number): void {
    if (!this.hub.isEnabled() || strength < 0.05) return;
    const now = performance.now();
    if (now - this.lastSlosh < 180) return;
    this.lastSlosh = now;

    const ch = this.ensure();
    if (!ch) return;
    const { ctx, bus } = ch;
    const t = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(280 + strength * 420, t);
    filt.frequency.exponentialRampToValueAtTime(160, t + 0.22);
    filt.Q.value = 2.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(Math.min(0.16, 0.04 + strength * 0.14), t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);

    src.connect(filt).connect(gain).connect(bus);
    src.start(t);
    src.stop(t + 0.25);
  }

  playFixerWash(): void {
    if (!this.hub.isEnabled()) return;
    const ch = this.ensure();
    if (!ch) return;
    const { ctx, bus } = ch;
    const t = ctx.currentTime;

    const len = Math.floor(ctx.sampleRate * 0.7);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(620, t);
    filt.frequency.exponentialRampToValueAtTime(1850, t + 0.3);
    filt.frequency.exponentialRampToValueAtTime(480, t + 0.65);
    filt.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.68);

    src.connect(filt).connect(gain).connect(bus);
    src.start(t);
    src.stop(t + 0.7);
  }

  resetTick(): void {
    this.lastTickSec = -1;
  }

  dispose(): void {
    this.channel?.dispose();
    this.channel = null;
  }
}
