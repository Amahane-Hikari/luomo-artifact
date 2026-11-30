// 风声、翻转时的低鸣与落定、脚步。全部合成。
export function createWind() {
  let ctx = null;
  let master = null;
  let noise = null;

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const d = noise.getChannelData(0);
    let b = 0;
    for (let i = 0; i < d.length; i++) {
      b = (b + (Math.random() * 2 - 1) * 0.04) / 1.02;
      d[i] = b * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.value = 420;
    lp.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.value = 0.12;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const depth = ctx.createGain();
    depth.gain.value = 180;
    lfo.connect(depth).connect(lp.frequency);
    lfo.start();
    src.connect(lp).connect(g).connect(master);
    src.start();
  }

  const burst = (freq, gain, decay, type = 'lowpass', delay = 0) => {
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + delay;
    const s = ctx.createBufferSource();
    s.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    s.connect(f).connect(g).connect(master);
    s.start(t, Math.random() * 2);
    s.stop(t + decay + 0.05);
  };

  return {
    async enable() {
      if (!ctx) init();
      await ctx.resume();
    },
    disable() { ctx?.suspend(); },
    rumble(seconds) {
      if (!ctx || ctx.state !== 'running') return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(38, t);
      o.frequency.linearRampToValueAtTime(62, t + seconds);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.22, t + seconds * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + seconds + 0.4);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + seconds + 0.5);
      // 石块逐层归位的细响
      for (let i = 0; i < 26; i++) burst(1200 + Math.random() * 900, 0.05, 0.05, 'bandpass', seconds * (0.35 + (i / 26) * 0.6) + Math.random() * 0.06);
    },
    thud() {
      burst(110, 1.4, 1.6);
      burst(600, 0.18, 0.4);
    },
    step() { burst(900 + Math.random() * 300, 0.12, 0.07, 'bandpass'); },
  };
}
