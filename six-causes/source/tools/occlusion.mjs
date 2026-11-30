// 遮挡检查：每个可见控件的中心点上，最顶层元素必须就是它自己（否则用户点不到）。
// 用法：node tools/occlusion.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch, VIEWPORTS } from './cdp.mjs';

const BASE = 'http://127.0.0.1:5180';
const SIZES = {
  ...VIEWPORTS,
  landscape: { width: 844, height: 390, deviceScaleFactor: 2, mobile: true, touch: true },
};

const PROBE = `(() => {
  const els = [...document.querySelectorAll('a[href], button, input, [role=button], #chart, #plan path[data-s="4"], #plan path[data-i="4"][data-j="10"]')];
  const bad = [];
  let total = 0;
  for (const el of els) {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) continue;
    let r = el.getBoundingClientRect();
    if (el.closest('dialog:not([open])')) continue;
    if (r.width < 2 || r.height < 2) continue;
    if (el.closest('.shelf') || el.closest('main')) el.scrollIntoView({ block: 'nearest' });
    r = el.getBoundingClientRect();
    let x = r.left + r.width / 2, y = r.top + r.height / 2;
    // 扇形的 SVG 格子用路径中点
    if (el.tagName === 'path') { const m = el.getScreenCTM(); const b = el.getBBox(); const a = Math.atan2(b.y + b.height / 2, b.x + b.width / 2); const rad = Math.hypot(b.x + b.width / 2, b.y + b.height / 2); const pt = new DOMPoint(Math.cos(a) * rad, Math.sin(a) * rad).matrixTransform(m); x = pt.x; y = pt.y; }
    total++;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { bad.push({ el: el.id || el.textContent.trim().slice(0, 10) || el.tagName, why: '超出视口' }); continue; }
    const top = document.elementFromPoint(x, y);
    const ok = top && (top === el || el.contains(top) || (el.closest('label') && el.closest('label').contains(top)));
    if (!ok) bad.push({ el: el.id || el.getAttribute('aria-label') || el.textContent.trim().slice(0, 10) || el.tagName, why: '被 ' + (top ? (top.id || top.className?.baseVal || top.className || top.tagName) : '空') + ' 挡住' });
  }
  return { total, bad };
})()`;

const STATES = {
  '': [async (p) => p.sleep(400)],
  'late-light': [async (p) => p.sleep(1500)],
  'drawn-light': [async (p) => p.sleep(1500)],
  'snow-letter': [
    async (p) => p.sleep(1500),
    async (p) => { await p.eval('__work.land()'); await p.sleep(500); await p.eval('__work.read()'); await p.sleep(500); },
  ],
  taut: [async (p) => p.sleep(1500)],
  'slow-stone': [async (p) => p.sleep(1500)],
  hang: [
    async (p) => p.sleep(1500),
    async (p) => { await p.eval('__work.flip()'); await p.sleep(5200); },
  ],
};

const report = {};
let failed = 0;
const browser = await launch();
try {
  for (const [vp, size] of Object.entries(SIZES)) {
    for (const [work, states] of Object.entries(STATES)) {
      const p = await browser.newPage(size);
      await p.goto(work ? `${BASE}/works/${work}/` : `${BASE}/`);
      if (work) await p.waitFor('window.__work?.ready', 20000);
      for (let i = 0; i < states.length; i++) {
        await states[i](p);
        const r = await p.eval(PROBE);
        const key = `${work || 'hub'}@${vp}#${i + 1}`;
        report[key] = r;
        if (r.bad.length) {
          failed += r.bad.length;
          console.log(`✗ ${key}: ${r.bad.map((b) => `${b.el}（${b.why}）`).join('、')}`);
        } else console.log(`✓ ${key}: ${r.total} 个控件均可点到`);
      }
      await p.close();
    }
  }
} finally {
  writeFileSync(fileURLToPath(new URL('../docs/occlusion.json', import.meta.url)), JSON.stringify(report, null, 2));
  await browser.close();
}
console.log(failed ? `\n共 ${failed} 处点不到` : '\n全部可点');
