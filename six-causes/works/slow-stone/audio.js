// 水声与石声：落球按撞击速度在"扑通"和"当"之间过渡；搅动时有随速度变化的流声。
export function createSplash() {
  let ctx = null;
  let master = null;
  let stirGain = null;
  let stirFilter = null;
  let noiseBuf = null;

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      last = last * 0.82 + w * 0.18;
      d[i] = w * 0.5 + last * 1.6;
    }
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    stirFilter = ctx.createBiquadFilter();
    stirFilter.type = 'bandpass';
    stirFilter.frequency.value = 320;
    stirFilter.Q.value = 1.4;
    stirGain = ctx.createGain();
    stirGain.gain.value = 0;
    src.connect(stirFilter).connect(stirGain).connect(master);
    src.start();
  }

  const burst = (t, { freq, q, gain, decay, type = 'bandpass', pan = 0 }) => {
    if (gain < 0.001) return;   // 指数渐变的目标不能为 0（最重的撞击里液声分量恰好归零）
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    src.connect(f).connect(g).connect(p).connect(master);
    src.start(t, Math.random());
    src.stop(t + decay + 0.05);
  };
  const tone = (t, { freq, end, gain, decay, pan = 0 }) => {
    if (gain < 0.001) return;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(end, t + decay);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    o.connect(g).connect(p).connect(master);
    o.start(t);
    o.stop(t + decay + 0.05);
  };

  return {
    async enable() {
      if (!ctx) init();
      await ctx.resume();
    },
    disable() { ctx?.suspend(); },
    impact(speed, pan) {
      if (!ctx || ctx.state !== 'running') return;
      const t = ctx.currentTime;
      const hard = Math.min(1, Math.max(0, (speed - 1.4) / 1.6));
      // 液：低沉扑通 + 气泡
      tone(t, { freq: 190, end: 70, gain: 0.35 * (1 - hard * 0.6), decay: 0.28, pan });
      burst(t + 0.02, { freq: 520, q: 0.8, gain: 0.22 * (1 - hard), decay: 0.35, pan });
      // 石：清脆敲击
      if (hard > 0.05) {
        burst(t, { freq: 2600, q: 5, gain: 0.5 * hard, decay: 0.07, pan });
        tone(t, { freq: 820, end: 640, gain: 0.18 * hard, decay: 0.12, pan });
        burst(t + 0.05 + Math.random() * 0.03, { freq: 1700, q: 7, gain: 0.25 * hard, decay: 0.05, pan });
      }
    },
    stir(speed) {
      if (!ctx || ctx.state !== 'running') return;
      const t = ctx.currentTime;
      const s = Math.min(3, speed);
      stirGain.gain.setTargetAtTime(Math.min(0.16, s * 0.12), t, 0.06);
      stirFilter.frequency.setTargetAtTime(260 + s * s * 380, t, 0.08);
      if (s > 1.6 && Math.random() < 0.12) burst(t, { freq: 1500 + Math.random() * 2000, q: 8, gain: 0.08, decay: 0.04 });
    },
  };
}
