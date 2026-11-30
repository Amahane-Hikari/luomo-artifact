// 天气图 → 模型参数。图上 x：冷→暖，y：干→湿（示意量，不对应真实气象读数）。
// 锚点参数由 GPU 实际扫参挑选，中间按反距离加权插值。
export const ANCHORS = [
  { x: 0.14, y: 0.10, name: '六角板', glyph: 'plate', p: { rho: 0.5, beta: 2.3, alpha: 0.2, theta: 0.02, kappa: 0.03, mu: 0.03, gamma: 0.0005 } },
  { x: 0.85, y: 0.11, name: '扇板', glyph: 'broad', p: { rho: 0.8, beta: 2.6, alpha: 0.6, theta: 0.015, kappa: 0.05, mu: 0.015, gamma: 0.0005 } },
  { x: 0.50, y: 0.36, name: '厚枝', glyph: 'sector', p: { rho: 0.36, beta: 1.09, alpha: 0.01, theta: 0.0001, kappa: 0.0001, mu: 0.14, gamma: 0.00001 } },
  { x: 0.13, y: 0.60, name: '枝板', glyph: 'stellar', p: { rho: 0.6, beta: 2.0, alpha: 0.4, theta: 0.03, kappa: 0.02, mu: 0.02, gamma: 0.0005 } },
  { x: 0.87, y: 0.57, name: '侧枝星', glyph: 'side', p: { rho: 0.5, beta: 1.3, alpha: 0.08, theta: 0.025, kappa: 0.003, mu: 0.07, gamma: 0.00005 } },
  { x: 0.50, y: 0.88, name: '蕨枝', glyph: 'fern', p: { rho: 0.635, beta: 1.6, alpha: 0.4, theta: 0.025, kappa: 0.005, mu: 0.015, gamma: 0.0005 } },
  { x: 0.88, y: 0.94, name: '羽枝', glyph: 'feather', p: { rho: 0.4, beta: 1.06, alpha: 0.35, theta: 0.112, kappa: 0.002, mu: 0.06, gamma: 0.0001 } },
  { x: 0.10, y: 0.95, name: '密枝', glyph: 'dense', p: { rho: 0.9, beta: 1.75, alpha: 0.4, theta: 0.04, kappa: 0.008, mu: 0.02, gamma: 0.0005 } },
];

// 下落中的雪不断遇到新鲜空气：水汽向当前湿度缓慢恢复
export const RELAX = 0.00025;

const KEYS = ['rho', 'beta', 'alpha', 'theta', 'kappa', 'mu', 'gamma'];

export function paramsAt(x, y) {
  let total = 0;
  const out = {};
  for (const k of KEYS) out[k] = 0;
  for (const a of ANCHORS) {
    const d2 = (a.x - x) ** 2 + (a.y - y) ** 2;
    const w = 1 / (d2 * d2 + 1e-6);
    total += w;
    for (const k of KEYS) out[k] += a.p[k] * w;
  }
  for (const k of KEYS) out[k] /= total;
  return out;
}

export function describe(x, y) {
  const t = x < 0.36 ? '很冷' : x > 0.64 ? '微寒' : '清冷';
  const h = y < 0.33 ? '干燥' : y > 0.66 ? '湿润' : '微潮';
  let best = ANCHORS[0], bd = 1e9;
  for (const a of ANCHORS) {
    const d = (a.x - x) ** 2 + (a.y - y) ** 2;
    if (d < bd) { bd = d; best = a; }
  }
  return { air: `${t}而${h}`, form: best.name };
}

// 天气图上的小图形（SVG 路径，中心原点，半径约 10）
export function glyphPath(kind) {
  const arm = (fn) => Array.from({ length: 6 }, (_, k) => fn((k * Math.PI) / 3)).join(' ');
  const P = (r, a) => `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
  const hex = (r) => `M${Array.from({ length: 6 }, (_, k) => P(r, (k * Math.PI) / 3)).join(' L')} Z`;
  switch (kind) {
    case 'plate': return hex(8);
    case 'sector': return arm((a) => `M0,0 L${P(10, a - 0.22)} L${P(11, a)} L${P(10, a + 0.22)} Z`);
    case 'broad': return arm((a) => `M0,0 L${P(7, a - 0.3)} L${P(10.5, a - 0.13)} L${P(9, a)} L${P(10.5, a + 0.13)} L${P(7, a + 0.3)} Z`);
    case 'stellar': return arm((a) => `M0,0 L${P(11, a)} M${P(6, a)} l${(3.5 * Math.cos(a + 1.05)).toFixed(1)},${(3.5 * Math.sin(a + 1.05)).toFixed(1)} M${P(6, a)} l${(3.5 * Math.cos(a - 1.05)).toFixed(1)},${(3.5 * Math.sin(a - 1.05)).toFixed(1)}`);
    case 'side': return arm((a) => `M0,0 L${P(11, a)} M${P(4, a)} l${(3 * Math.cos(a + 1.05)).toFixed(1)},${(3 * Math.sin(a + 1.05)).toFixed(1)} M${P(4, a)} l${(3 * Math.cos(a - 1.05)).toFixed(1)},${(3 * Math.sin(a - 1.05)).toFixed(1)} M${P(7.5, a)} l${(4 * Math.cos(a + 1.05)).toFixed(1)},${(4 * Math.sin(a + 1.05)).toFixed(1)} M${P(7.5, a)} l${(4 * Math.cos(a - 1.05)).toFixed(1)},${(4 * Math.sin(a - 1.05)).toFixed(1)}`);
    case 'fern':
    case 'dense': {
      const n = kind === 'dense' ? 5 : 4;
      return arm((a) => {
        let s = `M0,0 L${P(11, a)}`;
        for (let i = 1; i <= n; i++) {
          const r = (i / (n + 1)) * 11;
          const l = (11 - r) * 0.45;
          for (const g of [1.05, -1.05]) s += ` M${P(r, a)} l${(l * Math.cos(a + g)).toFixed(1)},${(l * Math.sin(a + g)).toFixed(1)}`;
        }
        return s;
      });
    }
    default: return arm((a) => `M0,0 L${P(11, a)} M${P(5, a)} l${(2.5 * Math.cos(a + 1.05)).toFixed(1)},${(2.5 * Math.sin(a + 1.05)).toFixed(1)} M${P(8, a)} l${(2.5 * Math.cos(a - 1.05)).toFixed(1)},${(2.5 * Math.sin(a - 1.05)).toFixed(1)}`);
  }
}
