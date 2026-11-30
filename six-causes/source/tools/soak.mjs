// 长时间运行：每件作品持续若干秒并反复执行重操作，记录帧率、JS 堆与浏览器 GPU 进程内存。
// 用法：node tools/soak.mjs [秒数=150] [作品名,…]   只跑部分作品时保留其余结果
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch } from './cdp.mjs';

const SECONDS = Number(process.argv[2] || 150);
const out = fileURLToPath(new URL('../docs/soak.json', import.meta.url));

const ACTIONS = {
  async 'late-light'(p, i) {
    await p.drag([[300 + (i % 3) * 200, 760], [1100 - (i % 3) * 150, 640]], i % 2 ? 300 : 1200);
    await p.eval(`__work.flash(${(i % 5) - 2}, 2, ${-4 - (i % 6) * 2})`);
    if (i % 7 === 6) await p.eval('__work.setLamp(false)');
  },
  async 'drawn-light'(p, i) {
    await p.eval(`__work.preset(['moon', 'light', 'swallow'][${i % 3}])`);
    if (i % 4 === 3) await p.eval('__work.setBench(true)');
    if (i % 4 === 0) await p.eval('__work.setBench(false)');
  },
  async 'snow-letter'(p, i) {
    const s = await p.eval('__work.state()');
    if (s.phase !== 'growing') await p.eval('__work.newCrystal()');
    else await p.eval(`__work.setMarker(${[0.14, 0.85, 0.5, 0.87][i % 4]}, ${[0.12, 0.11, 0.88, 0.57][i % 4]})`);
    if (i % 5 === 4) await p.eval('__work.land(); __work.read()');
  },
  async taut(p, i) {
    await p.drag([[540, 280], [900, 580]], 300);
    if (i % 3 === 2) await p.eval(`__work.load(['icosa', 'drum', 'tower'][${i % 9} % 3])`);
    if (i % 4 === 1) await p.eval('__work.cut(2); setTimeout(() => __work.mend(), 1500)');
  },
  async 'slow-stone'(p, i) {
    const G = (x, z) => p.eval(`__work.gridToScreen([${x}, __work.surface, ${z}])`);
    await p.drag([await G(10, 36), await G(36, 12)], 180);
    await p.eval(`__work.drop(${12 + (i % 4) * 7}, ${14 + (i % 3) * 9}, ${i % 2 ? 18 : 1.2})`);
    if (i % 6 === 5) await p.eval('__work.reset()');
    if (i % 5 === 2) await p.eval('__work.tilt()');
  },
  async hang(p, i) {
    const s = await p.eval('__work.state()');
    if (s.phase === 'hang') {
      if (i % 2) await p.eval(`__work.preset(['six', 'four', 'three'][${i % 3}])`);
      await p.eval('__work.flip()');
    } else if (s.phase === 'stand' && i % 3 === 2) await p.eval('__work.back()');
    else if (s.phase === 'stand') await p.eval(`__work.setHour(${8 + (i % 8)})`);
  },
};

const only = process.argv[3]?.split(',');
const report = only && existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {};
const browser = await launch({ extraArgs: ['--enable-precise-memory-info'] });
const gpuRss = () => {
  const lines = execFileSync('ps', ['-Ao', 'rss=,command='], { encoding: 'utf8' }).split('\n');
  const line = lines.find((l) => l.includes(browser.profile) && l.includes('--type=gpu-process'));
  return line ? Math.round(Number(line.trim().split(/\s+/)[0]) / 1024) : null;
};
try {
  for (const [work, act] of Object.entries(ACTIONS)) {
    if (only && !only.includes(work)) continue;
    const page = await browser.newPage('desktop');
    const samples = [];
    await page.goto(`http://127.0.0.1:5180/works/${work}/`);
    await page.waitFor('window.__work?.ready', 20000);
    await page.sleep(1500);
    const start = Date.now();
    let i = 0;
    let next = 0;
    while ((Date.now() - start) / 1000 < SECONDS) {
      const t = (Date.now() - start) / 1000;
      if (t >= next) {
        const st = await page.eval('__work.stats()');
        const heap = await page.eval('Math.round(performance.memory.usedJSHeapSize / 1048576)');
        samples.push({ t: Math.round(t), fps: st.fps, p95: st.p95Ms, heapMB: heap, gpuMB: gpuRss() });
        next += 30;
      }
      try {
        await act(page, i++);
      } catch (e) {
        samples.push({ t: Math.round(t), error: e.message.slice(0, 200) });
      }
      await page.sleep(work === 'hang' ? 5000 : 3500);
    }
    const st = await page.eval('__work.stats()');
    samples.push({ t: Math.round((Date.now() - start) / 1000), fps: st.fps, p95: st.p95Ms, heapMB: await page.eval('Math.round(performance.memory.usedJSHeapSize / 1048576)'), gpuMB: gpuRss() });
    const errors = page.errors().filter((l) => !l.text.includes('favicon')).map((l) => l.text.slice(0, 200));
    report[work] = { actions: i, samples, errors };
    console.log(work, `操作 ${i} 次, 错误 ${errors.length}`, samples.map((s) => (s.error ? `!${s.error}` : `${s.t}s:${s.fps}fps/${s.heapMB}MB/gpu${s.gpuMB}`)).join('  '));
    writeFileSync(out, JSON.stringify(report, null, 2));
    await page.close();
  }
} finally {
  await browser.close();
}
