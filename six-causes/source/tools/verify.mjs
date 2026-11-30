// 真实浏览器验证：逐个作品 × 视口执行操作路径，截图、记录预期/实际、控制台错误与帧率。
// 用法：node tools/verify.mjs [作品名|all] [--viewports desktop,tablet,phone] [--out docs/screenshots]
//      [--base http://127.0.0.1:5180] [--report docs/verification.json]（--out 与 --report 可为绝对路径）
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { launch } from './cdp.mjs';
import { SCENARIOS } from './scenarios.mjs';

const args = process.argv.slice(2);
const flag = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const target = args[0] && !args[0].startsWith('--') ? args[0] : 'all';
const viewports = flag('viewports', 'desktop,tablet,phone').split(',');
const root = fileURLToPath(new URL('../', import.meta.url));
const out = resolve(root, flag('out', 'docs/screenshots'));
const base = flag('base', 'http://127.0.0.1:5180');
const works = target === 'all' ? Object.keys(SCENARIOS) : target.split(',');
const reportFile = resolve(root, flag('report', 'docs/verification.json'));
const report = existsSync(reportFile) ? JSON.parse(readFileSync(reportFile, 'utf8')) : {};

const browser = await launch();
let failed = 0;
try {
  for (const work of works) {
    for (const vp of viewports) {
      const page = await browser.newPage(vp);
      const entry = { checks: [], errors: [], fps: null, at: new Date().toISOString() };
      const dir = join(out, work);
      mkdirSync(dir, { recursive: true });
      const shot = async (name) => {
        const png = join(dir, `${vp}-${name}.png`);
        await page.screenshot(png);
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', vp === 'desktop' ? 'scale=1440:-2' : vp === 'tablet' ? 'scale=768:-2' : 'scale=585:-2', '-q:v', '4', png.replace(/\.png$/, '.jpg')]);
        rmSync(png);
      };
      const check = (label, ok, actual) => {
        entry.checks.push({ label, ok: !!ok, actual });
        if (!ok) failed++;
      };
      try {
        await page.goto(`${base}/works/${work}/`);
        await page.waitFor('window.__work?.ready', 20000);
        await SCENARIOS[work](page, { shot, check });
        entry.fps = await page.eval('__work.stats()');
      } catch (e) {
        check('场景执行完成', false, e.message);
      }
      entry.errors = page.errors().filter((l) => !l.text.includes('favicon')).map((l) => l.text.slice(0, 300));
      report[work] = report[work] || {};
      report[work][vp] = entry;
      const ok = entry.checks.filter((c) => c.ok).length;
      console.log(`${work} @${vp}: ${ok}/${entry.checks.length} 通过, 错误 ${entry.errors.length}, fps ${entry.fps?.fps} p95 ${entry.fps?.p95Ms}ms`);
      for (const c of entry.checks) if (!c.ok) console.log(`   ✗ ${c.label} —— ${c.actual}`);
      for (const err of entry.errors.slice(0, 3)) console.log(`   ! ${err}`);
      await page.close();
      writeFileSync(reportFile, JSON.stringify(report, null, 2));
    }
  }
} finally {
  await browser.close();
}
console.log(failed ? `共 ${failed} 项未通过` : '全部通过');
