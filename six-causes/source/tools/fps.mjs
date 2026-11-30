// 不截图时的帧间隔：每件作品在三种视口下进入、做一次代表性操作，再测 5 秒。
// 用法：node tools/fps.mjs   （verify.mjs 的帧率包含截图造成的停顿，这里单独量）
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch } from './cdp.mjs';

const ACT = {
  'late-light': '__work.flash(1.2, 2.6, -8)',
  'drawn-light': '__work.preset("swallow")',
  'snow-letter': '__work.setMarker(0.14, 0.12)',
  taut: '__work.cut(3)',
  'slow-stone': '__work.drop(24, 24, 14)',
  hang: '__work.flip()',
};

const browser = await launch();
const report = {};
try {
  for (const [work, act] of Object.entries(ACT)) {
    for (const vp of ['desktop', 'tablet', 'phone']) {
      const p = await browser.newPage(vp);
      await p.goto(`http://127.0.0.1:5180/works/${work}/`);
      await p.waitFor('window.__work?.ready', 20000);
      await p.sleep(4000);
      await p.eval(act);
      await p.sleep(500);
      await p.sleep(5000);          // stats() 取最近 120 帧，此时不含加载与操作瞬间
      const s = await p.eval('__work.stats()');
      (report[work] ||= {})[vp] = s;
      console.log(`${work} @${vp}: ${s.fps} fps, p95 ${s.p95Ms} ms`);
      await p.close();
    }
  }
} finally {
  writeFileSync(fileURLToPath(new URL('../docs/fps.json', import.meta.url)), JSON.stringify(report, null, 2));
  await browser.close();
}
