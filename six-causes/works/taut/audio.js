export function createInstrument() {
  let ctx = null;
  let node = null;
  let master = null;
  let pendingSetup = null;
  let loading = null;

  async function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    await ctx.audioWorklet.addModule(new URL('./strings-worklet.js', import.meta.url));
    node = new AudioWorkletNode(ctx, 'taut-strings', { numberOfInputs: 0, outputChannelCount: [2] });
    master = ctx.createGain();
    master.gain.value = 0.9;
    const body = ctx.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = 240;
    body.gain.value = 3;
    body.Q.value = 0.8;
    const verb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 2.2);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.6) * 0.8;
    }
    verb.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    node.connect(body).connect(master);
    body.connect(verb).connect(wet).connect(master);
    master.connect(comp).connect(ctx.destination);
    if (pendingSetup) node.port.postMessage(pendingSetup);
  }

  return {
    async enable() {
      if (!loading) loading = init();
      await loading;
      await ctx.resume();
    },
    suspend() { ctx?.suspend(); },
    get running() { return !!ctx && ctx.state === 'running' && !!node; },
    setup(strings) {
      pendingSetup = { type: 'setup', strings };
      node?.port.postMessage(pendingSetup);
    },
    params(freqs) { node?.port.postMessage({ type: 'params', freqs }); },
    pans(pans) { node?.port.postMessage({ type: 'pan', pans }); },
    pluck(voice, amp, pos = 0.25, bright = 0.5) { if (this.running) node.port.postMessage({ type: 'pluck', voice, amp, pos, bright }); },
    mute(voice) { node?.port.postMessage({ type: 'mute', voice }); },
    // 剪断时的"啪"
    snap() {
      if (!this.running) return;
      const t = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.06);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.12));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1800;
      const g = ctx.createGain();
      g.gain.value = 0.35;
      src.connect(hp).connect(g).connect(master);
      src.start(t);
    },
  };
}
