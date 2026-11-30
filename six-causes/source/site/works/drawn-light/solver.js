// 折射反问题：找到势函数 u，使映射 T(x) = x + ∇u(x) 把均匀光照搬运成目标亮度 t(y)。
// 即求解 det(I + D²u(x)) · t(x + ∇u(x)) = 1。用阻尼不动点迭代：
//   ∇²δ = -τ · (det·t - 1)（诺伊曼边界，DCT 精确求解），u ← u + δ。
// 薄透镜近似下，u 与玻璃出射面高度成正比。

export function createDCT(N) {
  // 长度 N（2 的幂）的 DCT-II / DCT-III（Makhoul 方法，复数 FFT）
  const cos = new Float64Array(N / 2);
  const sin = new Float64Array(N / 2);
  for (let i = 0; i < N / 2; i++) {
    cos[i] = Math.cos((-2 * Math.PI * i) / N);
    sin[i] = Math.sin((-2 * Math.PI * i) / N);
  }
  const rev = new Uint32Array(N);
  const bits = Math.log2(N);
  for (let i = 0; i < N; i++) {
    let r = 0;
    for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
    rev[i] = r;
  }
  const wr = new Float64Array(N);
  const wi = new Float64Array(N);
  for (let k = 0; k < N; k++) {
    wr[k] = Math.cos((-Math.PI * k) / (2 * N));
    wi[k] = Math.sin((-Math.PI * k) / (2 * N));
  }
  const re = new Float64Array(N);
  const im = new Float64Array(N);

  function fft(inverse) {
    for (let i = 0; i < N; i++) {
      const j = rev[i];
      if (j > i) {
        let t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    for (let len = 2; len <= N; len <<= 1) {
      const half = len >> 1;
      const step = N / len;
      for (let i = 0; i < N; i += len) {
        for (let k = 0; k < half; k++) {
          const c = cos[k * step];
          const s = inverse ? -sin[k * step] : sin[k * step];
          const a = i + k;
          const b = a + half;
          const tr = re[b] * c - im[b] * s;
          const ti = re[b] * s + im[b] * c;
          re[b] = re[a] - tr; im[b] = im[a] - ti;
          re[a] += tr; im[a] += ti;
        }
      }
    }
  }

  return {
    // X_k = Σ x_n cos(π k (2n+1) / 2N)
    forward(src, offset, stride, dst) {
      for (let n = 0; n < N / 2; n++) {
        re[n] = src[offset + 2 * n * stride];
        re[N - 1 - n] = src[offset + (2 * n + 1) * stride];
      }
      im.fill(0);
      fft(false);
      for (let k = 0; k < N; k++) dst[offset + k * stride] = re[k] * wr[k] - im[k] * wi[k];
    },
    // 逆变换：x_n = (1/N) X_0 + (2/N) Σ_{k≥1} X_k cos(...)
    inverse(src, offset, stride, dst) {
      for (let k = 0; k < N; k++) {
        const a = src[offset + k * stride];
        const b = k === 0 ? 0 : src[offset + (N - k) * stride];
        // V_k = (X_k - i X_{N-k}) e^{iπk/2N}
        const c = wr[k];
        const s = -wi[k];
        re[k] = a * c + b * s;
        im[k] = a * s - b * c;
      }
      fft(true);
      for (let n = 0; n < N / 2; n++) {
        dst[offset + 2 * n * stride] = re[n] / N;
        dst[offset + (2 * n + 1) * stride] = re[N - 1 - n] / N;
      }
    },
  };
}

export function createSolver(N = 256) {
  const u = new Float64Array(N * N);
  const target = new Float64Array(N * N).fill(1);
  const rhs = new Float64Array(N * N);
  const tmp = new Float64Array(N * N);
  const delta = new Float64Array(N * N);
  const dct = createDCT(N);
  const lambda = new Float64Array(N);
  for (let k = 0; k < N; k++) lambda[k] = (2 * Math.cos((Math.PI * k) / N) - 2) * N * N;

  const at = (i, j) => u[(j < 0 ? 0 : j >= N ? N - 1 : j) * N + (i < 0 ? 0 : i >= N ? N - 1 : i)];

  function sample(field, x, y) {
    // x, y 为 [0,1] 归一化坐标（格心采样）
    let fx = x * N - 0.5;
    let fy = y * N - 0.5;
    fx = fx < 0 ? 0 : fx > N - 1.001 ? N - 1.001 : fx;
    fy = fy < 0 ? 0 : fy > N - 1.001 ? N - 1.001 : fy;
    const i = fx | 0;
    const j = fy | 0;
    const tx = fx - i;
    const ty = fy - j;
    const p = j * N + i;
    return (field[p] * (1 - tx) + field[p + 1] * tx) * (1 - ty) + (field[p + N] * (1 - tx) + field[p + N + 1] * tx) * ty;
  }

  function poisson(f, out) {
    for (let j = 0; j < N; j++) dct.forward(f, j * N, 1, tmp);
    for (let i = 0; i < N; i++) dct.forward(tmp, i, N, tmp);
    for (let l = 0; l < N; l++) {
      for (let k = 0; k < N; k++) {
        const d = lambda[k] + lambda[l];
        tmp[l * N + k] = d === 0 ? 0 : tmp[l * N + k] / d;
      }
    }
    for (let i = 0; i < N; i++) dct.inverse(tmp, i, N, tmp);
    for (let j = 0; j < N; j++) dct.inverse(tmp, j * N, 1, out);
  }

  const N2 = N * N;

  return {
    N,
    u,
    target,
    setTarget(t) {
      // 归一化到均值 1
      let sum = 0;
      for (let k = 0; k < N2; k++) sum += t[k];
      const s = N2 / sum;
      for (let k = 0; k < N2; k++) target[k] = t[k] * s;
    },
    reset() { u.fill(0); },
    // 一次迭代，返回残差均方根
    step(tau = 0.7) {
      let err = 0;
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const c = at(i, j);
          const l = at(i - 1, j), r = at(i + 1, j), d = at(i, j - 1), up = at(i, j + 1);
          const uxx = (l + r - 2 * c) * N * N;
          const uyy = (d + up - 2 * c) * N * N;
          const uxy = ((at(i + 1, j + 1) - at(i - 1, j + 1) - at(i + 1, j - 1) + at(i - 1, j - 1)) * N * N) / 4;
          const gx = ((r - l) * N) / 2;
          const gy = ((up - d) * N) / 2;
          const det = (1 + uxx) * (1 + uyy) - uxy * uxy;
          const t = sample(target, (i + 0.5) / N + gx, (j + 0.5) / N + gy);
          let res = det * t - 1;
          res = res > 1.5 ? 1.5 : res < -0.85 ? -0.85 : res;
          // 翻折（det 过小）时强行摊开
          if (det < 0.08) res = -0.85;
          rhs[j * N + i] = -tau * res;
          err += res * res;
        }
      }
      poisson(rhs, delta);
      for (let k = 0; k < N2; k++) u[k] += delta[k];
      return Math.sqrt(err / N2);
    },
    // 梯度场（映射偏移），格心
    gradient(out) {
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const k = j * N + i;
          out[k * 4] = ((at(i + 1, j) - at(i - 1, j)) * N) / 2;
          out[k * 4 + 1] = ((at(i, j + 1) - at(i, j - 1)) * N) / 2;
          out[k * 4 + 2] = u[k];
          const c = u[k];
          out[k * 4 + 3] = (at(i - 1, j) + at(i + 1, j) + at(i, j - 1) + at(i, j + 1) - 4 * c) * N * N;
        }
      }
      return out;
    },
    // 前向检验：把均匀光线按 T 落点做双线性泼溅，得到实际亮度
    forwardImage(M = N, samples = 4) {
      const img = new Float64Array(M * M);
      const S = N * Math.sqrt(samples);
      for (let jj = 0; jj < S; jj++) {
        for (let ii = 0; ii < S; ii++) {
          const x = (ii + 0.5) / S;
          const y = (jj + 0.5) / S;
          const i = Math.min(N - 1, (x * N) | 0);
          const j = Math.min(N - 1, (y * N) | 0);
          const tx = x + ((at(i + 1, j) - at(i - 1, j)) * N) / 2;
          const ty = y + ((at(i, j + 1) - at(i, j - 1)) * N) / 2;
          let px = tx * M - 0.5;
          let py = ty * M - 0.5;
          const a = Math.floor(px), b = Math.floor(py);
          const fx = px - a, fy = py - b;
          const add = (q, r, w) => { if (q >= 0 && r >= 0 && q < M && r < M) img[r * M + q] += w; };
          add(a, b, (1 - fx) * (1 - fy));
          add(a + 1, b, fx * (1 - fy));
          add(a, b + 1, (1 - fx) * fy);
          add(a + 1, b + 1, fx * fy);
        }
      }
      const k = (M * M) / (S * S);
      for (let q = 0; q < img.length; q++) img[q] *= k;
      return img;
    },
  };
}
