import type { AudioChannel, AudioHub } from '../../core/audio';

export class CausticAudio {
  private channel: AudioChannel | null = null;
  private hub: AudioHub;
  private lastPing = 0;

  constructor(hub: AudioHub) {
    this.hub = hub;
  }

  private ensure(): AudioChannel | null {
    if (this.channel) return this.channel;
    this.channel = this.hub.createChannel(0.55);
    return this.channel;
  }

  playRipple(intensity = 0.4, pan = 0): void {
    if (!this.hub.isEnabled()) return;
    const nowMs = performance.now();
    if (nowMs - this.lastPing < 95) return;
    this.lastPing = nowMs;

    const ch = this.ensure();
    if (!ch) return;
    const { ctx, bus } = ch;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));

    const base = 360 + Math.random() * 260;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.42, t + 0.16);

    const amp = Math.min(0.11, 0.03 + intensity * 0.08);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(amp, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);

    osc.connect(gain).connect(panner).connect(bus);
    osc.start(t);
    osc.stop(t + 0.36);
  }

  playGlassShift(angleRad: number, pan = 0): void {
    if (!this.hub.isEnabled()) return;
    const nowMs = performance.now();
    if (nowMs - this.lastPing < 120) return;
    this.lastPing = nowMs;

    const ch = this.ensure();
    if (!ch) return;
    const { ctx, bus } = ch;
    const t = ctx.currentTime;

    const scale = [528, 594, 660, 792, 880, 1056];
    const idx = Math.abs(Math.round(angleRad * 2.5)) % scale.length;
    const freq = scale[idx];

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.8, Math.min(0.8, pan));

    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.value = freq;
    osc2.frequency.value = freq * 2.756; // crystalline glass overtone

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.07, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(panner).connect(bus);
    osc.start(t);
    osc2.start(t);
    osc.stop(t + 0.68);
    osc2.stop(t + 0.68);
  }

  dispose(): void {
    this.channel?.dispose();
    this.channel = null;
  }
}
