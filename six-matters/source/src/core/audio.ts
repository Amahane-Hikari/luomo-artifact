export interface AudioChannel {
  ctx: AudioContext;
  bus: GainNode;
  dispose: () => void;
}

export class AudioHub {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = false;
  private listeners = new Set<(enabled: boolean) => void>();

  isEnabled(): boolean {
    return this.enabled;
  }

  onChange(cb: (enabled: boolean) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private emit(): void {
    for (const cb of this.listeners) cb(this.enabled);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  async setEnabled(next: boolean): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      this.enabled = false;
      this.emit();
      return false;
    }
    this.enabled = next;
    if (next && ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        this.enabled = false;
      }
    }
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.enabled ? 0.72 : 0.0001, now, 0.035);
    this.emit();
    return this.enabled;
  }

  async toggle(): Promise<boolean> {
    return this.setEnabled(!this.enabled);
  }

  async unlockIfEnabled(): Promise<void> {
    if (!this.enabled || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        // ignore autoplay rejections until explicit gesture
      }
    }
  }

  createChannel(initialGain = 0.85): AudioChannel | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return null;
    const bus = ctx.createGain();
    bus.gain.value = initialGain;
    bus.connect(this.masterGain);
    let disposed = false;
    return {
      ctx,
      bus,
      dispose: () => {
        if (disposed) return;
        disposed = true;
        try {
          const now = ctx.currentTime;
          bus.gain.cancelScheduledValues(now);
          bus.gain.setTargetAtTime(0, now, 0.02);
          window.setTimeout(() => {
            try {
              bus.disconnect();
            } catch {
              // ignore already disconnected
            }
          }, 90);
        } catch {
          try {
            bus.disconnect();
          } catch {
            // ignore
          }
        }
      },
    };
  }
}
