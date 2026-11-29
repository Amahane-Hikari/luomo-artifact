import type { AudioChannel, AudioHub } from '../../core/audio';

export class FerroAudio {
  private channel: AudioChannel | null = null;
  private oscMain: OscillatorNode | null = null;
  private oscHarm: OscillatorNode | null = null;
  private gainMain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private hub: AudioHub;

  constructor(hub: AudioHub) {
    this.hub = hub;
  }

  private ensure(): boolean {
    if (this.channel) return true;
    const ch = this.hub.createChannel(0.6);
    if (!ch) return false;
    this.channel = ch;
    const { ctx, bus } = ch;

    this.oscMain = ctx.createOscillator();
    this.oscMain.type = 'sawtooth';
    this.oscMain.frequency.value = 55;

    this.oscHarm = ctx.createOscillator();
    this.oscHarm.type = 'triangle';
    this.oscHarm.frequency.value = 110.4;

    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 180;
    this.filter.Q.value = 4.5;

    this.gainMain = ctx.createGain();
    this.gainMain.gain.value = 0;

    this.oscMain.connect(this.filter);
    this.oscHarm.connect(this.filter);
    this.filter.connect(this.gainMain).connect(bus);
    this.oscMain.start();
    this.oscHarm.start();
    return true;
  }

  update(fieldTension: number, repulsionStress: number, surge: number): void {
    if (!this.hub.isEnabled()) {
      if (this.gainMain && this.channel) {
        this.gainMain.gain.setTargetAtTime(0, this.channel.ctx.currentTime, 0.06);
      }
      return;
    }
    if (!this.ensure() || !this.channel || !this.oscMain || !this.oscHarm || !this.filter || !this.gainMain) {
      return;
    }
    const t = this.channel.ctx.currentTime;
    const baseFreq = 52 + fieldTension * 16 + surge * 24;
    this.oscMain.frequency.setTargetAtTime(baseFreq, t, 0.08);
    // Repulsion creates subtle detuned electromagnetic beating
    this.oscHarm.frequency.setTargetAtTime(baseFreq * (2.0 + repulsionStress * 0.055), t, 0.08);
    this.filter.frequency.setTargetAtTime(140 + fieldTension * 240 + surge * 360, t, 0.06);
    this.gainMain.gain.setTargetAtTime(0.055 + fieldTension * 0.065 + surge * 0.075, t, 0.07);
  }

  playFlip(isNorth: boolean): void {
    if (!this.hub.isEnabled()) return;
    if (!this.ensure() || !this.channel) return;
    const { ctx, bus } = this.channel;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isNorth ? 140 : 210, t);
    osc.frequency.exponentialRampToValueAtTime(isNorth ? 260 : 95, t + 0.14);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

    osc.connect(g).connect(bus);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  dispose(): void {
    try {
      this.oscMain?.stop();
      this.oscHarm?.stop();
    } catch {
      // ignore
    }
    this.oscMain = null;
    this.oscHarm = null;
    this.channel?.dispose();
    this.channel = null;
  }
}
