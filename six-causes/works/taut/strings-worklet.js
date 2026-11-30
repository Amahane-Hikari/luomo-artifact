// 弦合成：每根索一条延迟线（Karplus–Strong），共用节点的弦之间有微弱共振耦合。
const SIZE = 4096;
const VOICES = 64;

class Strings extends AudioWorkletProcessor {
  constructor() {
    super();
    this.v = Array.from({ length: VOICES }, () => ({
      buf: new Float32Array(SIZE), w: 0, freq: 220, target: 220, t60: 3, pan: 0, gain: 1,
      last: 0, quiet: 1e9, near: [], lp: 0,
    }));
    this.port.onmessage = (e) => this.message(e.data);
  }

  message(m) {
    if (m.type === 'params') {
      for (let i = 0; i < m.freqs.length; i++) {
        const v = this.v[i];
        v.target = m.freqs[i];
      }
    } else if (m.type === 'setup') {
      this.v.forEach((v) => { v.buf.fill(0); v.quiet = 1e9; v.last = 0; v.near = []; v.target = 0; });
      m.strings.forEach((s, i) => {
        const v = this.v[i];
        v.pan = s.pan;
        v.t60 = s.t60;
        v.near = s.near;
        v.freq = v.target = s.freq;
      });
    } else if (m.type === 'pan') {
      m.pans.forEach((p, i) => { this.v[i].pan = p; });
    } else if (m.type === 'pluck') {
      const v = this.v[m.voice];
      if (!v || v.freq <= 20) return;
      const D = Math.min(SIZE - 4, sampleRate / v.freq);
      const n = Math.floor(D);
      const peak = Math.max(1, Math.min(n - 1, Math.floor(n * m.pos)));
      // 拨弦初始形状：在拨点处折起的三角波，加少许指甲噪声
      let lp = 0;
      for (let k = 0; k < n; k++) {
        const tri = k < peak ? k / peak : (n - k) / (n - peak);
        const noise = Math.random() * 2 - 1;
        lp += (noise - lp) * (0.25 + 0.6 * m.bright);
        const idx = (v.w - n + k + SIZE) % SIZE;
        v.buf[idx] += (tri * 0.6 + lp * 0.35 * m.bright) * m.amp;
      }
      v.quiet = 0;
    } else if (m.type === 'mute') {
      const v = this.v[m.voice];
      v.buf.fill(0);
      v.quiet = 1e9;
    }
  }

  process(_, outputs) {
    const L = outputs[0][0];
    const R = outputs[0][1] || outputs[0][0];
    L.fill(0);
    if (R !== L) R.fill(0);
    const n = L.length;
    const v = this.v;
    // 频率平滑过渡（滑音）
    for (const s of v) if (s.target > 20) s.freq += (s.target - s.freq) * 0.18;
    for (let i = 0; i < VOICES; i++) {
      const s = v[i];
      // 静音的弦仅在邻弦有声时唤醒（共振）
      let driven = 0;
      for (const j of s.near) if (v[j].quiet < 2) driven = 1;
      if (s.quiet > 40 && !driven) { s.last = 0; continue; }
      if (s.target <= 20) { s.last = 0; continue; }
      const D = Math.max(2, Math.min(SIZE - 4, sampleRate / s.freq - 0.5));
      const loss = Math.pow(0.001, 1 / Math.max(1, s.freq * s.t60));
      const gl = Math.cos((s.pan + 1) * Math.PI / 4) * 0.32;
      const gr = Math.sin((s.pan + 1) * Math.PI / 4) * 0.32;
      let drive = 0;
      for (const j of s.near) drive += v[j].last;
      drive *= 0.00055;
      let energy = 0;
      for (let k = 0; k < n; k++) {
        let r = s.w - D;
        if (r < 0) r += SIZE;
        const i0 = r | 0;
        const f = r - i0;
        const a = s.buf[i0] * (1 - f) + s.buf[(i0 + 1) % SIZE] * f;
        const b = s.buf[(i0 - 1 + SIZE) % SIZE] * (1 - f) + s.buf[i0] * f;
        let y = loss * (a * 0.52 + b * 0.48) + drive;
        if (y > 1.5) y = 1.5; else if (y < -1.5) y = -1.5;
        if (y < 1e-7 && y > -1e-7) y = 0;
        s.buf[s.w] = y;
        s.w = (s.w + 1) % SIZE;
        // 输出做一点高通，去直流
        s.lp += (y - s.lp) * 0.01;
        const out = y - s.lp;
        L[k] += out * gl;
        R[k] += out * gr;
        energy += out * out;
        s.last = out;
      }
      s.quiet = energy / n < 2e-7 ? s.quiet + 1 : 0;
    }
    return true;
  }
}

registerProcessor('taut-strings', Strings);
