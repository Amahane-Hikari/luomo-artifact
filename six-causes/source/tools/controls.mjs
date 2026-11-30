// 次要控件逐一用真实输入验证（主操作路径见 scenarios.mjs）。用法：node tools/controls.mjs
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { launch } from './cdp.mjs';

const BASE = 'http://127.0.0.1:5180';
const shots = fileURLToPath(new URL('../docs/screenshots/controls/', import.meta.url));
mkdirSync(shots, { recursive: true });
const reportFile = fileURLToPath(new URL('../docs/controls.json', import.meta.url));
const only = process.argv[2]?.split(',');
// 只跑部分作品时保留其余结果
const report = only && existsSync(reportFile) ? JSON.parse(readFileSync(reportFile, 'utf8')) : {};
for (const work of only || []) delete report[work];
let failed = 0;
const checker = (work) => (label, ok, actual = '') => {
  (report[work] = report[work] || []).push({ label, ok: !!ok, actual: String(actual) });
  if (!ok) failed++;
  console.log(`${ok ? '✓' : '✗'} ${work}: ${label}${actual === '' ? '' : ` —— ${actual}`}`);
};
const shot = async (p, name) => {
  const png = `${shots}${name}.png`;
  await p.screenshot(png);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-q:v', '4', png.replace(/png$/, 'jpg')]);
  execFileSync('rm', [png]);
};
const center = (p, sel) => p.eval(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
const click = async (p, sel) => p.click(...(await center(p, sel)));
const hold = async (p, x, y, ms) => {
  await p.mouse('mousePressed', x, y);
  await p.sleep(ms);
  await p.mouse('mouseReleased', x, y);
};
const errorsOf = (p) => p.errors().filter((l) => !l.text.includes('favicon')).map((l) => l.text.slice(0, 200));

const TESTS = {
  async 'late-light'(p, check) {
    await p.sleep(8500);
    // 读光龄：悬停在右侧近柱上
    await p.move(1065, 400);
    await p.sleep(500);
    const probe = await p.eval('document.getElementById("probe").textContent');
    check('指针悬停读出"光发于几秒前"', /秒前/.test(probe), probe);
    await shot(p, 'll-probe');
    await click(p, '#b-eye');
    await p.eval('__work.setC(2)');
    await p.sleep(2500);
    await p.drag([[300, 780], [1100, 620]], 380);
    await p.sleep(700);
    await shot(p, 'll-eye');
    check('"眼也等光"开启', (await p.eval('__work.state().eyeDelay')) === 1);
    await click(p, '#b-sound');
    await p.sleep(300);
    check('声音按钮切换', (await p.eval('document.getElementById("b-sound").textContent')) === '声 开');
    const v = await p.eval('document.getElementById("speed").value');
    await p.drag([[1399, 520], [1399, 330]], 300);
    check('拖动右侧光速滑杆', (await p.eval('document.getElementById("speed").value')) !== v);
  },
  async 'drawn-light'(p, check) {
    await p.sleep(6000);
    await click(p, '#b-clear');
    await click(p, '[data-size="2"]');
    const A = (x, y) => p.eval(`__work.paperToScreen(${x}, ${y})`);
    await p.drag([await A(0.2, 0.5), await A(0.8, 0.5)], 600);
    await p.sleep(2500);
    const drawn = await p.eval('__work.state().reliefPct');
    check('粗笔画出一道光', drawn > 0.5, `起伏 ${drawn}%`);
    await click(p, '#t-erase');
    await p.drag([await A(0.15, 0.5), await A(0.85, 0.5)], 700);
    await p.sleep(3000);
    const erased = await p.eval('__work.state().reliefPct');
    check('橡皮擦掉后玻璃回平', erased < drawn * 0.35, `起伏 ${drawn}% → ${erased}%`);
    await click(p, '#b-sound');
    await click(p, '[data-preset="light"]');
    await p.sleep(2500);
    await shot(p, 'dl-guang');
    check('示例"光"成像', (await p.eval('__work.correlation()')) > 0.9);
  },
  async 'snow-letter'(p, check) {
    await p.eval('__work.setMarker(0.85, 0.57)');
    await p.sleep(9000);
    await click(p, '#b-land');
    await p.sleep(1200);
    const first = await p.eval('__work.state()');
    check('落下后信匣出现缩略图', first.letters >= 1 && (await p.eval('document.querySelectorAll(".shelf button").length')) >= 1, `信 ${first.letters}`);
    await click(p, '.shelf button');
    await p.sleep(500);
    const opened = await p.eval('document.getElementById("letter").open');
    check('点缩略图打开旧信', opened);
    if (!opened) return;
    await shot(p, 'sn-letter');
    await click(p, '#letter-again');
    await p.waitFor('__work.state().phase === "regrow"', 5000);
    check('开始照旧信重长', true);
    await p.waitFor('__work.state().phase === "done"', 40000);
    await p.sleep(1200);
    const again = await p.eval('__work.state()');
    check('照旧信重长出同一片（逐格一致）', again.digest && again.digest === first.digest && again.cells === first.cells, `第一次 ${first.cells} 格 #${first.digest}，重长 ${again.cells} 格 #${again.digest}`);
    await click(p, '#b-new');
    await p.sleep(500);
    const bb = await center(p, '#b-breath');
    await p.mouse('mousePressed', ...bb);
    await p.sleep(900);
    const breathing = await p.eval('parseFloat(document.getElementById("breathfog").style.opacity)');
    await p.mouse('mouseReleased', ...bb);
    check('按住呵气出现水汽', breathing > 0.3, `雾层不透明度 ${breathing}`);
  },
  async taut(p, check) {
    await p.sleep(3000);
    // 长按一根弦剪断：找一根离其他节点较远的弦中点
    const pick = await p.eval(`(() => {
      const nodes = Array.from({ length: 12 }, (_, i) => __work.nodeScreen(i));
      let best = null;
      for (let i = 0; i < 24; i++) {
        const [a, b] = __work.cableScreen(i);
        const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const d = Math.min(...nodes.map((n) => Math.hypot(n.x - m.x, n.y - m.y)));
        if (!best || d > best.d) best = { i, d, ...m };
      }
      return best;
    })()`);
    await hold(p, pick.x, pick.y, 900);
    await p.sleep(400);
    check('长按弦剪断', (await p.eval('__work.state().cut')) === 1, `弦 ${pick.i}`);
    await click(p, '#b-mend');
    await p.sleep(1800);
    await click(p, '#b-cut');
    const q = await p.eval(`(() => { const [a, b] = __work.cableScreen(${pick.i}); return [(a.x + b.x) / 2, (a.y + b.y) / 2]; })()`);
    await p.click(q[0], q[1]);
    await p.sleep(400);
    check('剪弦模式下点弦即剪', (await p.eval('__work.state().cut')) === 1);
    await click(p, '#b-mend');
    await p.sleep(1800);
    await click(p, '#b-cut');
    await click(p, '#b-reset');
    await p.sleep(1500);
    check('重放下复位', (await p.eval('__work.state().cut')) === 0);
    await click(p, '#b-sound');
    check('声音可关闭', (await p.eval('document.getElementById("b-sound").textContent')) === '声 关');
    const yaw0 = await p.eval('__work.nodeScreen(0)');
    await p.drag([[150, 450], [420, 450]], 500);
    await p.sleep(800);
    const yaw1 = await p.eval('__work.nodeScreen(0)');
    check('空白处拖动环视', Math.hypot(yaw1.x - yaw0.x, yaw1.y - yaw0.y) > 20);
  },
  async 'slow-stone'(p, check) {
    await p.sleep(2000);
    const before = await p.eval('__work.sample()');
    await click(p, '#b-tilt');
    await p.sleep(700);
    await shot(p, 'ss-tilt');
    const mid = await p.eval('__work.sample()');
    check('倾盆让液体涌动', mid.meanSpeed > before.meanSpeed * 1.8, `平均速度 ${before.meanSpeed} → ${mid.meanSpeed}`);
    // 右键直接落球
    const g = await p.eval('__work.gridToScreen([24, __work.surface, 24])');
    await p.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: g[0], y: g[1], button: 'right', buttons: 2, clickCount: 1 });
    await p.sleep(500);
    await p.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: g[0], y: g[1], button: 'right', buttons: 0, clickCount: 1 });
    await p.sleep(600);
    check('右键直接落球', (await p.eval('__work.sample()')).balls.length === 1);
    const s0 = await p.eval('__work.gridToScreen([24, __work.surface, 24])');
    await p.drag([[150, 300], [380, 320]], 500);
    await p.sleep(800);
    const s1 = await p.eval('__work.gridToScreen([10, __work.surface, 10])');
    check('盆外拖动转视角', Math.hypot(s1[0] - s0[0], s1[1] - s0[1]) > 5);
  },
  async hang(p, check) {
    await p.sleep(3000);
    // 拖一个链节点挂坠
    const node = await p.eval(`(() => { const r = document.getElementById('view').getBoundingClientRect(); return [r.width * 0.5, r.height * 0.66]; })()`);
    const w0 = await p.eval('__work.state().weights');
    await p.drag([node, [node[0], node[1] + 70]], 500);
    await p.sleep(1200);
    const w1 = await p.eval('__work.state().weights');
    check('拖链节点挂上铅坠', w1 > w0, `铅坠 ${w0} → ${w1}`);
    await shot(p, 'hg-weight');
    await click(p, '#b-clear-weights');
    check('取下铅坠', (await p.eval('__work.state().weights')) === 0);
    await p.eval('__work.flip()');
    await p.sleep(8600);
    const h0 = await p.eval('__work.state().hour');
    await p.drag([await center(p, '#hour'), await center(p, '#b-view')], 500);
    check('拨时辰滑杆', (await p.eval('__work.state().hour')) !== h0);
    await click(p, '#b-view');
    await p.sleep(300);
    check('远观按钮', (await p.eval('__work.state().viewMode')) === 'orbit');
    await click(p, '#b-sound-s');
    check('站立阶段声音按钮', (await p.eval('document.getElementById("b-sound-s").textContent')) === '声 开');
  },
  async hub(p, check) {
    await p.sleep(500);
    await click(p, '#b-guide');
    await p.sleep(400);
    check('打开导览弹窗', await p.eval('document.getElementById("guide").open'));
    await shot(p, 'hub-guide');
    await p.key('Escape');
    await p.sleep(300);
    check('Esc 关闭弹窗', !(await p.eval('document.getElementById("guide").open')));
  },
};

const browser = await launch();
try {
  for (const [work, test] of Object.entries(TESTS)) {
    if (only && !only.includes(work)) continue;
    const p = await browser.newPage('desktop');
    const check = checker(work);
    try {
      await p.goto(work === 'hub' ? `${BASE}/` : `${BASE}/works/${work}/`);
      if (work !== 'hub') await p.waitFor('window.__work?.ready', 20000);
      await test(p, check);
      check('无控制台错误', errorsOf(p).length === 0, errorsOf(p)[0] || '');
    } catch (e) {
      check('执行完成', false, e.message);
    }
    await p.close();
  }
} finally {
  writeFileSync(reportFile, JSON.stringify(report, null, 2));
  await browser.close();
}
console.log(failed ? `\n共 ${failed} 项未通过` : '\n全部通过');
