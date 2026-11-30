// 为展览入口拍六张定格：驱动每件作品到代表性状态，隐藏界面后截图，再用 ffmpeg 压成 JPEG。
// 用法：先启动服务器，再 node tools/posters.mjs [--base http://127.0.0.1:5180]
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launch } from './cdp.mjs';

const base = process.argv.includes('--base') ? process.argv[process.argv.indexOf('--base') + 1] : 'http://127.0.0.1:5180';
const out = fileURLToPath(new URL('../site/assets/posters/', import.meta.url));
mkdirSync(out, { recursive: true });
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;

const HIDE = `(() => { const s = document.createElement('style'); s.textContent = 'header, nav, footer, a.back, .hint, .readout, #inset span, #inset em, .sky, .shelf, .score, .gauge, .panel, #flip, #tip, #probe, #hand, .frozen-tag, #timeline, .tools { visibility: hidden !important; }'; document.head.appendChild(s); })()`;

const shots = {
  'late-light': async (p) => {
    // 超光速拖灯后的马赫锥
    await p.sleep(6000);
    await p.eval('__work.setLamp(false); __work.setC(2.0)');
    await p.sleep(9000);
    await p.drag([[300, 880], [620, 800], [1150, 720]], 420);
    await p.sleep(900);
  },
  'drawn-light': async (p) => {
    await p.sleep(6000);
    await p.eval('__work.preset("swallow")');
    await p.sleep(4200);
  },
  'snow-letter': async (p) => {
    await p.sleep(600);
    await p.eval('__work.setMarker(0.14, 0.12)');
    await p.sleep(9000);
    await p.eval('__work.setMarker(0.5, 0.88)');
    await p.sleep(14000);
    await p.eval('__work.setMarker(0.85, 0.11)');
    await p.sleep(13000);
    await p.eval('__work.setMarker(0.87, 0.57)');
    await p.sleep(9000);
  },
  taut: async (p) => {
    await p.sleep(3000);
    await p.drag([[560, 300], [900, 560]], 350);
    await p.sleep(90);
  },
  'slow-stone': async (p) => {
    // 缓搅之后猛划一下：同一盆里同时看得见水、稠液和石
    await p.sleep(2600);
    const G = (x, z) => p.eval(`__work.gridToScreen([${x}, __work.surface, ${z}])`);
    const circle = [];
    for (let i = 0; i <= 24; i++) { const t = (i / 24) * Math.PI * 1.6; circle.push(await G(23.5 + 9 * Math.cos(t), 23.5 + 9 * Math.sin(t))); }
    await p.drag(circle, 2500);
    await p.sleep(1200);
    await p.drag([await G(8, 34), await G(20, 30), await G(32, 22), await G(40, 12)], 160);
  },
  hang: async (p) => {
    await p.sleep(2000);
    await p.eval('__work.flip()');
    await p.sleep(5200);
    await p.eval('__work.setViewMode("orbit"); __work.setHour(9.4)');
    await p.sleep(2600);
  },
};

const browser = await launch();
try {
  for (const [name, drive] of Object.entries(shots)) {
    if (only && only !== name) continue;
    const page = await browser.newPage({ width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    await page.goto(`${base}/works/${name}/`);
    await page.waitFor('window.__work?.ready', 15000);
    await page.eval(HIDE);
    await drive(page);
    const png = `${out}${name}.png`;
    await page.screenshot(png);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', 'scale=1200:-2', '-q:v', '4', `${out}${name}.jpg`]);
    rmSync(png);
    console.log('poster', name, page.errors().length ? page.errors() : '');
    await page.close();
  }
} finally {
  await browser.close();
}
