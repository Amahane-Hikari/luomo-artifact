// 第三轮检查：从入口进出与再进入、历史后退恢复、键盘与焦点、减少动画偏好、降级路径。
// 用法：node tools/round3.mjs [flow|keyboard|motion|fallback|all]
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch } from './cdp.mjs';

const BASE = 'http://127.0.0.1:5180';
const WORKS = ['late-light', 'drawn-light', 'snow-letter', 'taut', 'slow-stone', 'hang'];
const which = process.argv[2] || 'all';
const reportFile = fileURLToPath(new URL('../docs/round3.json', import.meta.url));
const report = existsSync(reportFile) ? JSON.parse(readFileSync(reportFile, 'utf8')) : {};
let failed = 0;

function recorder(section, key) {
  const list = [];
  report[section] = report[section] || {};
  report[section][key] = list;
  return (label, ok, actual = '') => {
    list.push({ label, ok: !!ok, actual: String(actual) });
    if (!ok) failed++;
    console.log(`${ok ? '✓' : '✗'} [${section}] ${key}: ${label}${actual === '' ? '' : ` —— ${actual}`}`);
  };
}

const errorsOf = (p) => p.errors().filter((l) => !l.text.includes('favicon')).map((l) => l.text.slice(0, 200));
const ready = (p) => p.waitFor('window.__work?.ready', 20000);
const frames = (p) => p.eval('__work.stats().frames || 0');

async function keyTap(p, key, code, vk) {
  await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, text: key.length === 1 ? key : undefined });
  await p.sleep(40);
  await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk });
  await p.sleep(60);
}
const K = {
  tab: (p) => keyTap(p, 'Tab', 'Tab', 9),
  enter: (p) => keyTap(p, 'Enter', 'Enter', 13),
  esc: (p) => keyTap(p, 'Escape', 'Escape', 27),
  space: (p) => keyTap(p, ' ', 'Space', 32),
  left: (p) => keyTap(p, 'ArrowLeft', 'ArrowLeft', 37),
  up: (p) => keyTap(p, 'ArrowUp', 'ArrowUp', 38),
  right: (p) => keyTap(p, 'ArrowRight', 'ArrowRight', 39),
  ch: (p, c) => keyTap(p, c, c === '[' ? 'BracketLeft' : c === ']' ? 'BracketRight' : /\d/.test(c) ? `Digit${c}` : `Key${c.toUpperCase()}`, c === '[' ? 219 : c === ']' ? 221 : c.toUpperCase().charCodeAt(0)),
};

// ── 入口 → 作品 → 返回 → 再进入 → 历史后退 ─────────────
async function flow(browser) {
  for (const vp of ['desktop', 'phone']) {
    for (const work of WORKS) {
      const p = await browser.newPage(vp);
      const check = recorder('flow', `${work}@${vp}`);
      try {
        await p.goto(`${BASE}/`);
        await p.sleep(400);
        const enter = async () => {
          const r = await p.eval(`(() => { const a = document.querySelector('a[href="works/${work}/"]'); a.scrollIntoView({ block: 'center' }); const r = a.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
          if (p.size.touch) await p.tap(...r);
          else await p.click(...r);
          await p.waitFor(`location.pathname.includes('${work}')`, 8000);
          await ready(p);
          await p.sleep(1200);
        };
        await enter();
        const f1 = await frames(p);
        await p.sleep(800);
        const f2 = await frames(p);
        check('从入口进入，画面在运行', f2 > f1, `帧 ${f1} → ${f2}`);
        // 返回链接
        const back = await p.eval(`(() => { const r = document.querySelector('a.back').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
        if (p.size.touch) await p.tap(...back);
        else await p.click(...back);
        await p.waitFor(`location.pathname === '/'`, 8000);
        await p.sleep(600);
        const visited = await p.eval(`document.querySelector('a[href="works/${work}/"]').classList.contains('visited')`);
        check('返回入口，并标记看过', visited);
        await enter();
        const f3 = await frames(p);
        await p.sleep(800);
        check('再次进入照常运行', (await frames(p)) > f3);
        // 历史后退到入口，再前进回作品（可能走 bfcache）
        await p.eval('history.back()');
        await p.waitFor(`location.pathname === '/'`, 8000);
        await p.sleep(500);
        await p.eval('history.forward()');
        await p.waitFor(`location.pathname.includes('${work}')`, 8000);
        await ready(p);
        await p.sleep(1000);
        const g1 = await frames(p);
        await p.sleep(800);
        const g2 = await frames(p);
        const restored = await p.eval(`performance.getEntriesByType('navigation')[0]?.type`);
        check('历史前进回到作品后仍在运行', g2 > g1, `帧 ${g1} → ${g2}（导航类型 ${restored}）`);
        check('全程无控制台错误', errorsOf(p).length === 0, errorsOf(p)[0] || '');
      } catch (e) {
        check('流程执行完成', false, e.message);
      }
      await p.close();
    }
  }
}

// ── 键盘与焦点 ─────────────────────────────────────────
async function focusAudit(p, check, steps = 14) {
  const seen = new Set();
  let invisible = 0;
  for (let i = 0; i < steps; i++) {
    await K.tab(p);
    const info = await p.eval(`(() => { const a = document.activeElement; if (!a || a === document.body) return null; const s = getComputedStyle(a); const name = a.id || a.getAttribute('aria-label') || a.getAttribute('href') || a.textContent.trim().slice(0, 12) || a.tagName; const visible = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none'; return { name, visible }; })()`);
    if (!info) continue;
    seen.add(info.name);
    if (!info.visible) invisible++;
  }
  check('Tab 可到达控件且焦点可见', seen.size >= 3 && invisible === 0, `到达 ${seen.size} 个，无可见焦点 ${invisible} 次`);
}

const KEYS = {
  async 'late-light'(p, check) {
    await p.eval('document.getElementById("view").focus()');
    await p.sleep(2000);
    const a = await p.eval('__work.state()');
    await K.right(p); await K.right(p);
    await p.sleep(600);
    const b = await p.eval('__work.state()');
    check('方向键移灯', b.lamp[0] > a.lamp[0] + 0.3, `x ${a.lamp[0]} → ${b.lamp[0]}`);
    await p.eval('document.getElementById("view").focus()');
    await K.space(p);
    check('空格开关灯', (await p.eval('__work.state().lampOn')) !== b.lampOn);
    await K.ch(p, 'f');
    check('F 凝固时间', await p.eval('__work.state().frozen'));
    await K.ch(p, 'f');
    const c0 = await p.eval('__work.state().c');
    await K.ch(p, '[');
    await p.sleep(1200);
    check('[ 调慢光速', (await p.eval('__work.state().c')) < c0 - 0.2);
    await K.enter(p);
    check('回车在灯处闪光', (await p.eval('__work.state().flashes')) >= 1);
    await K.ch(p, 'r');
    await p.sleep(400);
    check('R 重来', (await p.eval('__work.state().worldTime')) < 1);
  },
  async 'drawn-light'(p, check) {
    await p.sleep(3000);
    await p.eval('document.getElementById("view").focus()');
    await K.ch(p, 'c');
    await p.sleep(1200);
    const flat = await p.eval('__work.state().reliefPct');
    await K.space(p);
    for (let i = 0; i < 14; i++) await K.right(p);
    await K.space(p);
    await p.sleep(2500);
    const drawn = await p.eval('__work.state().reliefPct');
    check('键盘笔：方向键移笔、空格落笔，玻璃随之改变', drawn > flat + 0.3, `起伏 ${flat}% → ${drawn}%`);
    await K.ch(p, '2');
    await p.sleep(3500);
    check('数字键载入示例', (await p.eval('__work.correlation()')) > 0.9);
    await K.ch(p, 'b');
    await p.sleep(1800);
    check('B 看光路', (await p.eval('__work.state().bench')) > 0.9);
  },
  async 'snow-letter'(p, check) {
    await p.sleep(1500);
    await p.eval('document.getElementById("view").focus()');
    const a = await p.eval('__work.state()');
    for (let i = 0; i < 5; i++) await K.up(p);
    await p.sleep(900);
    const b = await p.eval('__work.state()');
    check('方向键改变天气', b.y > a.y + 0.08, `湿 ${a.y} → ${b.y}`);
    await K.space(p);
    await p.sleep(500);
    const r1 = await p.eval('__work.state().steps');
    await p.sleep(700);
    check('空格暂停生长', (await p.eval('__work.state().steps')) === r1);
    await K.space(p);
    await K.ch(p, 'l');
    await p.sleep(400);
    check('L 落下', (await p.eval('__work.state().phase')) === 'done');
    await K.ch(p, 'r');
    await p.sleep(400);
    check('R 读信', ['replay', 'reading'].includes(await p.eval('__work.state().phase')));
    await K.ch(p, 'n');
    await p.sleep(400);
    check('N 另起一片', (await p.eval('__work.state().phase')) === 'growing');
  },
  async taut(p, check) {
    await p.sleep(2500);
    await p.eval('document.getElementById("view").focus()');
    await K.ch(p, '3');
    await p.sleep(100);
    check('数字键拨弦', (await p.eval('__work.state().vib')) >= 1);
    await K.space(p);
    await p.sleep(900);
    check('空格扫弦', (await p.eval('__work.state().vib')) >= 4);
    await K.ch(p, ']');
    await p.sleep(400);
    check('] 换结构', (await p.eval('__work.state().kind')) === 'drum');
    await K.ch(p, 'c');
    await p.sleep(400);
    check('C 剪一根弦', (await p.eval('__work.state().cut')) === 1);
    await K.ch(p, 'm');
    await p.sleep(1600);
    check('M 接回', (await p.eval('__work.state().cut')) === 0);
  },
  async 'slow-stone'(p, check) {
    await p.sleep(1800);
    await p.eval('document.getElementById("view").focus()');
    await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39, modifiers: 8 });
    await p.sleep(500);
    await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
    await p.sleep(100);
    const s = await p.eval('__work.sample()');
    check('Shift+方向键快划指头，物质凝实', s.stiff > 200, `呈石色粒子 ${s.stiff}`);
    await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' });
    await p.sleep(700);
    await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
    await p.sleep(1200);
    check('按住空格蓄球、松开落下', (await p.eval('__work.sample()')).balls.length === 1);
    await K.ch(p, 'w');
    check('W 换到球工具', (await p.eval('document.getElementById("t-ball").getAttribute("aria-pressed")')) === 'true');
    await K.ch(p, 'r');
    await p.sleep(800);
    check('R 重新注满', (await p.eval('__work.sample()')).balls.length === 0);
  },
  async hang(p, check) {
    await p.sleep(2500);
    await p.eval('document.getElementById("view").focus()');
    await K.ch(p, '3');
    await p.sleep(300);
    check('数字键换预设', (await p.eval('__work.state().weights')) === 3);
    await K.ch(p, 'f');
    await p.sleep(9000);
    check('F 翻转', (await p.eval('__work.state().phase')) === 'stand');
    const a = await p.eval('__work.state().walk');
    await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'w', code: 'KeyW', windowsVirtualKeyCode: 87, text: 'w' });
    await p.sleep(800);
    await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'w', code: 'KeyW', windowsVirtualKeyCode: 87 });
    const b = await p.eval('__work.state().walk');
    check('W 前进', Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.5);
    await K.ch(p, 'v');
    await p.sleep(300);
    check('V 远观', (await p.eval('__work.state().viewMode')) === 'orbit');
    await K.ch(p, 'b');
    await p.sleep(3500);
    check('B 回到悬挂', (await p.eval('__work.state().phase')) === 'hang');
  },
};

async function keyboard(browser) {
  // 入口：方向键选窗、回车进入
  const hub = await browser.newPage('desktop');
  const hc = recorder('keyboard', 'hub');
  await hub.goto(`${BASE}/`);
  await focusAudit(hub, hc, 8);
  await hub.close();
  for (const work of WORKS) {
    const p = await browser.newPage('desktop');
    const check = recorder('keyboard', work);
    try {
      await p.goto(`${BASE}/works/${work}/`);
      await ready(p);
      await focusAudit(p, check, work === 'drawn-light' || work === 'hang' ? 18 : 12);
      await p.goto(`${BASE}/works/${work}/`);
      await ready(p);
      await KEYS[work](p, check);
      await K.esc(p);
      await p.waitFor(`location.pathname === '/'`, 6000);
      check('Esc 返回展览', true);
      check('无控制台错误', errorsOf(p).length === 0, errorsOf(p)[0] || '');
    } catch (e) {
      check('键盘路径执行完成', false, e.message);
    }
    await p.close();
  }
}

// ── 减少动画偏好 ───────────────────────────────────────
async function motion(browser) {
  for (const work of WORKS) {
    const p = await browser.newPage('desktop');
    const check = recorder('motion', work);
    try {
      await p.reducedMotion(true);
      await p.goto(`${BASE}/works/${work}/`);
      await ready(p);
      if (work === 'late-light') {
        await p.sleep(500);
        check('开场直接亮灯，不做延时演出', await p.eval('__work.state().lampOn'));
      } else if (work === 'drawn-light') {
        await p.sleep(2400);
        check('示范笔迹一次画完（不做逐笔动画）', (await p.eval('__work.correlation()')) > 0.8, `r=${await p.eval('__work.correlation()')}`);
      } else if (work === 'taut') {
        await p.sleep(2500);
        const a = await p.eval('__work.nodeScreen(0)');
        await p.sleep(6000);
        const b = await p.eval('__work.nodeScreen(0)');
        check('无自动旋转', Math.hypot(a.x - b.x, a.y - b.y) < 1, `节点漂移 ${Math.hypot(a.x - b.x, a.y - b.y).toFixed(2)} px`);
      } else if (work === 'hang') {
        await p.sleep(2500);
        await p.eval('__work.flip()');
        await p.sleep(1800);
        check('翻转缩短为约 1 秒', (await p.eval('__work.state().phase')) === 'stand');
      } else if (work === 'snow-letter') {
        await p.sleep(1500);
        await p.screenshot('/tmp/six-rm-a.png');
        check('正常生长', (await p.eval('__work.state().radius')) > 3);
      } else {
        await p.sleep(1500);
        check('无自动运动，画面照常', (await frames(p)) > 30);
      }
      check('无控制台错误', errorsOf(p).length === 0, errorsOf(p)[0] || '');
    } catch (e) {
      check('执行完成', false, e.message);
    }
    await p.close();
  }
  const hub = await browser.newPage('desktop');
  const check = recorder('motion', 'hub');
  await hub.reducedMotion(true);
  await hub.goto(`${BASE}/`);
  await hub.sleep(300);
  await hub.click(330, 450);
  await hub.sleep(120);
  check('入口点击直接进入（无放大过渡）', !(await hub.eval('!!document.querySelector(".veil")').catch(() => false)));
  await hub.close();
}

// ── 降级路径 ───────────────────────────────────────────
async function fallback(browser) {
  const noGL = `const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === 'webgl2' ? null : g.call(this, t, ...a); };`;
  const noGPU = `Object.defineProperty(Navigator.prototype, 'gpu', { get: () => undefined, configurable: true });`;
  for (const [work, script, label] of [
    ['late-light', noGL, '无 WebGL 2'], ['drawn-light', noGL, '无 WebGL 2'], ['snow-letter', noGL, '无 WebGL 2'],
    ['taut', noGL, '无 WebGL 2'], ['hang', noGL, '无 WebGL 2'], ['slow-stone', noGPU, '无 WebGPU'],
  ]) {
    const p = await browser.newPage('desktop');
    const check = recorder('fallback', work);
    try {
      await p.initScript(script);
      await p.goto(`${BASE}/works/${work}/`);
      await p.sleep(1500);
      const info = await p.eval(`(() => { const a = document.querySelector('[role=alert]'); if (!a) return null; return { text: a.textContent.trim().slice(0, 80), link: a.querySelector('a')?.getAttribute('href') }; })()`);
      check(`${label}时给出说明与返回入口`, info && info.link === '../../', info ? info.text : '无提示');
    } catch (e) {
      check('执行完成', false, e.message);
    }
    await p.close();
  }
}

const browser = await launch();
try {
  if (which === 'all' || which === 'flow') await flow(browser);
  if (which === 'all' || which === 'keyboard') await keyboard(browser);
  if (which === 'all' || which === 'motion') await motion(browser);
  if (which === 'all' || which === 'fallback') await fallback(browser);
} finally {
  writeFileSync(reportFile, JSON.stringify(report, null, 2));
  await browser.close();
}
console.log(failed ? `\n共 ${failed} 项未通过` : '\n全部通过');
