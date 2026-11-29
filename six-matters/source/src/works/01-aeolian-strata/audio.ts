import type { AudioChannel, AudioHub } from '../../core/audio';

export class AeolianAudio {
  private channel: AudioChannel | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private gritGain: GainNode | null = null;
  private gritFilter: BiquadFilterNode | null = null;
  private sources: AudioBufferSourceNode[] = [];
  private hub: AudioHub;
  private active = false;

  constructor(hub: AudioHub) {
    this.hub = hub;
  }

  private ensureInit(): boolean {
    if (this.channel) return true;
    const ch = this.hub.createChannel(0.8);
    if (!ch) return false;
    this.channel = ch;
    const { ctx, bus } = ch;

    // 2-second pink-ish wind noise buffer
    const len = ctx.sampleRate * 2;
    const windBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const wd = windBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      wd[i] = (b0 + b1 + b2 + white * 0.08) * 0.45;
    }

    // Sparse granular sand crackle buffer
    const gritBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const gd = gritBuf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      gd[i] = Math.random() < 0.018 ? (Math.random() * 2 - 1) * 0.9 : 0;
    }

    const windSrc = ctx.createBufferSource();
    windSrc.buffer = windBuf;
    windSrc.loop = true;
    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 420;
    this.windFilter.Q.value = 1.6;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0;
    windSrc.connect(this.windFilter).connect(this.windGain).connect(bus);
    windSrc.start();

    const gritSrc = ctx.createBufferSource();
    gritSrc.buffer = gritBuf;
    gritSrc.loop = true;
    this.gritFilter = ctx.createBiquadFilter();
    this.gritFilter.type = 'highpass';
    this.gritFilter.frequency.value = 2400;
    this.gritGain = ctx.createGain();
    this.gritGain.gain.value = 0;
    gritSrc.connect(this.gritFilter).connect(this.gritGain).connect(bus);
    gritSrc.start();

    this.sources = [windSrc, gritSrc];
    this.active = true;
    return true;
  }

  update(eroding: boolean, erosionIntensity: number, hardness: number): void {
    if (!this.hub.isEnabled()) {
      if (this.windGain && this.channel) {
        const now = this.channel.ctx.currentTime;
        this.windGain.gain.setTargetAtTime(0, now, 0.06);
        this.gritGain?.gain.setTargetAtTime(0, now, 0.05);
      }
      return;
    }
    if (!this.ensureInit() || !this.channel || !this.windGain || !this.windFilter || !this.gritGain || !this.gritFilter) {
      return;
    }
    const now = this.channel.ctx.currentTime;
    const baseAmbient = 0.025;
    const targetWind = eroding ? 0.16 + 0.22 * erosionIntensity : baseAmbient;
    const targetFreq = eroding ? 360 + hardness * 640 + erosionIntensity * 280 : 280;
    const targetGrit = eroding ? 0.05 + erosionIntensity * (0.28 + 0.18 * (1 - hardness)) : 0;

    this.windGain.gain.setTargetAtTime(targetWind, now, 0.05);
    this.windFilter.frequency.setTargetAtTime(targetFreq, now, 0.06);
    this.gritGain.gain.setTargetAtTime(targetGrit, now, 0.04);
    this.gritFilter.frequency.setTargetAtTime(1900 + hardness * 2400, now, 0.06);
  }

  dispose(): void {
    if (!this.active) return;
    this.active = false;
    for (const s of this.sources) {
      try {
        s.stop();
        s.disconnect();
      } catch {
        // ignore
      }
    }
    this.sources = [];
    this.channel?.dispose();
    this.channel = null;
  }
}
