// 光前沿触到物体时的铃音。全部实时合成，无素材。
export function createBells() {
  let ctx = null;
  let out = null;
  let verb = null;

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    out = ctx.createGain();
    out.gain.value = 0.55;
    verb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 2.6);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    verb.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.45;
    out.connect(comp);
    verb.connect(wet).connect(comp);
    comp.connect(ctx.destination);
  }

  return {
    async enable() {
      if (!ctx) init();
      await ctx.resume();
    },
    disable() { ctx?.suspend(); },
    dispose() { ctx?.close(); ctx = null; },
    play(midi, gain, pan) {
      if (!ctx || ctx.state !== 'running' || gain < 0.01) return;
      const t = ctx.currentTime;
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      const bus = ctx.createGain();
      bus.gain.value = gain;
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.9, Math.min(0.9, pan));
      bus.connect(panner);
      panner.connect(out);
      panner.connect(verb);
      const partials = [[1, 1, 2.4], [2.01, 0.32, 1.4], [2.76, 0.18, 0.9], [5.4, 0.07, 0.35]];
      for (const [mul, amp, decay] of partials) {
        const osc = ctx.createOscillator();
        osc.frequency.value = f * mul;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(amp * 0.22, t + 0.006);
        env.gain.exponentialRampToValueAtTime(0.0001, t + decay * (midi < 50 ? 1.8 : 1));
        osc.connect(env).connect(bus);
        osc.start(t);
        osc.stop(t + decay * 1.9 + 0.1);
      }
    },
    get running() { return ctx?.state === 'running'; },
  };
}
