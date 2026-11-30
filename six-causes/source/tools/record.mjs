// 录屏（含界面与声音）：CDP 截屏帧 + 页面内截取 Web Audio 输出，用 ffmpeg 合成 mp4，并测量响度。
// 用法：node tools/record.mjs [作品名,…]   录屏期间帧率会下降，性能数据以 verify/soak 为准。
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './cdp.mjs';

const outDir = fileURLToPath(new URL('../docs/recordings/', import.meta.url));
mkdirSync(outDir, { recursive: true });
const reportFile = join(outDir, 'audio-levels.json');
const report = existsSync(reportFile) ? JSON.parse(readFileSync(reportFile, 'utf8')) : {};

// 把所有连到扬声器的声音节点同时分流到一个可录制的流
const TAP = `(() => {
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    const r = connect.call(this, dest, ...rest);
    if (dest instanceof AudioDestinationNode) {
      const ctx = dest.context;
      if (!ctx.__tap) { ctx.__tap = ctx.createMediaStreamDestination(); window.__audioCtx = ctx; }
      connect.call(this, ctx.__tap);
    }
    return r;
  };
})();`;

const button = async (p, sel) => {
  const [x, y] = await p.eval(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  await p.click(x, y);
};

const CLIPS = {
  'late-light': {
    lead: 8000,
    sound: (p) => button(p, '#b-sound'),
    run: async (p) => {
      await p.sleep(800);
      await p.eval('__work.setLamp(false)');
      await p.sleep(2600);
      await p.eval('__work.flash(1.2, 2.6, -8)');
      await p.sleep(1700);
      await p.eval('__work.flash(-2.4, 1.4, -14)');
      await p.sleep(2600);
      await p.drag([[420, 640], [760, 560], [860, 520]], 1400);
      await p.sleep(1800);
      await p.eval('__work.setC(2)');
      await p.sleep(900);
      await p.drag([[260, 700], [560, 640], [1040, 560]], 420);
      await p.sleep(2800);
    },
  },
  'drawn-light': {
    lead: 5500,
    sound: (p) => button(p, '#b-sound'),
    run: async (p) => {
      await p.eval('__work.clear()');
      await p.sleep(900);
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const t = (i / 40) * Math.PI * 2;
        const x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        pts.push(await p.eval(`__work.paperToScreen(${0.5 + x * 0.018}, ${0.52 + y * 0.018})`));
      }
      await p.drag(pts, 2600);
      await p.sleep(1800);
      const [x, y, w] = await p.eval('(() => { const r = document.getElementById("inset").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; })()');
      await p.drag([[x - w * 0.15, y - w * 0.1], [x + w * 0.1, y + w * 0.05]], 1600);
      await p.sleep(1600);
      await p.eval('__work.setDistance(1.6)');
      await p.sleep(1500);
      await p.eval('__work.setDistance(1.0)');
      await p.sleep(900);
      await button(p, '#b-bench');
      await p.sleep(3000);
    },
  },
  'snow-letter': {
    lead: 300,
    sound: (p) => button(p, '#b-sound'),
    run: async (p) => {
      await p.eval('__work.setMarker(0.14, 0.12)');
      await p.sleep(4500);
      await p.eval('__work.setMarker(0.5, 0.88)');
      await p.sleep(4500);
      await p.eval('__work.setMarker(0.85, 0.11)');
      await p.sleep(4000);
      await p.eval('__work.land()');
      await p.sleep(600);
      await p.eval('__work.read()');
      await p.sleep(5000);
    },
  },
  taut: {
    lead: 2800,
    sound: (p) => button(p, '#b-sound').then(() => button(p, '#b-sound')),
    run: async (p) => {
      await p.sleep(500);
      await p.drag([[540, 240], [900, 560]], 900);
      await p.sleep(1400);
      await p.drag([[900, 300], [540, 520]], 500);
      await p.sleep(1400);
      const nodes = await p.eval('Array.from({ length: 12 }, (_, i) => __work.nodeScreen(i))');
      const top = nodes.reduce((a, b) => (b.y < a.y ? b : a));
      await p.mouse('mousePressed', top.x, top.y);
      for (let i = 1; i <= 70; i++) {
        await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: top.x + Math.sin(i / 11) * 150, y: top.y - (i / 70) * 70, button: 'left', buttons: 1 });
        await p.sleep(30);
      }
      await p.mouse('mouseReleased', top.x, top.y - 70);
      await p.sleep(1800);
      await p.eval('__work.cut(3)');
      await p.sleep(900);
      await p.eval('__work.cut(9)');
      await p.sleep(1800);
      await p.eval('__work.mend()');
      await p.sleep(2400);
    },
  },
  'slow-stone': {
    lead: 2000,
    sound: (p) => button(p, '#b-sound'),
    run: async (p) => {
      const G = (x, z) => p.eval(`__work.gridToScreen([${x}, __work.surface, ${z}])`);
      const circle = [];
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI * 1.7;
        circle.push(await G(23.5 + 10 * Math.cos(a), 23.5 + 10 * Math.sin(a)));
      }
      await p.drag(circle, 3200);
      await p.sleep(600);
      await p.drag([await G(9, 37), await G(37, 11)], 150);
      await p.sleep(1800);
      await p.eval('__work.drop(16, 28, 1.2)');
      await p.sleep(2000);
      await p.eval('__work.drop(30, 22, 18)');
      await p.sleep(2600);
      await p.eval('__work.tilt()');
      await p.sleep(2200);
    },
  },
  hang: {
    lead: 2200,
    sound: (p) => button(p, '#b-sound-h'),
    run: async (p) => {
      await p.sleep(1200);
      await p.eval('__work.window(4, 10)');
      await p.sleep(900);
      await p.eval('__work.flip()');
      await p.sleep(9200);
      await p.eval('__work.setWalk(0.7, 3.1, Math.PI + 0.2, 0.45)');
      for (let i = 0; i <= 40; i++) {
        await p.eval(`__work.setHour(${(8.5 + (i / 40) * 8).toFixed(2)})`);
        await p.sleep(90);
      }
      await p.sleep(400);
      await p.eval('__work.setViewMode("orbit"); __work.setHour(9.4)');
      await p.sleep(2600);
    },
  },
};

const only = process.argv[2]?.split(',');
const browser = await launch();
try {
  for (const [name, clip] of Object.entries(CLIPS)) {
    if (only && !only.includes(name)) continue;
    const page = await browser.newPage({ width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await page.initScript(TAP);
    await page.goto(`http://127.0.0.1:5180/works/${name}/`);
    await page.waitFor('window.__work?.ready', 20000);
    await page.sleep(clip.lead);
    await clip.sound(page);
    await page.waitFor('window.__audioCtx && window.__audioCtx.state === "running"', 5000).catch(() => {});

    const frames = [];
    const off = page.on('Page.screencastFrame', (f) => {
      frames.push({ data: f.data, ts: f.metadata.timestamp });
      page.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
    });
    await page.send('Page.startScreencast', { format: 'jpeg', quality: 72, maxWidth: 1280, maxHeight: 800, everyNthFrame: 2 });
    const audioStart = await page.eval(`(() => {
      if (!window.__audioCtx) return 0;
      const rec = new MediaRecorder(window.__audioCtx.__tap.stream, { mimeType: 'audio/webm;codecs=opus' });
      window.__chunks = [];
      rec.ondataavailable = (e) => window.__chunks.push(e.data);
      window.__rec = rec;
      rec.start(250);
      return Date.now() / 1000;
    })()`);
    await clip.run(page);
    await page.send('Page.stopScreencast');
    off();
    const audio = audioStart
      ? await page.eval(`new Promise((res) => { window.__rec.onstop = async () => { const b = new Blob(window.__chunks); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); res(btoa(s)); }; window.__rec.stop(); })`)
      : null;
    const errors = page.errors().filter((l) => !l.text.includes('favicon')).map((l) => l.text.slice(0, 200));
    await page.close();

    const tmp = join(tmpdir(), `six-rec-${name}-${process.pid}`);
    mkdirSync(tmp, { recursive: true });
    frames.sort((a, b) => a.ts - b.ts);
    const list = [];
    frames.forEach((f, i) => {
      const file = join(tmp, `f${String(i).padStart(5, '0')}.jpg`);
      writeFileSync(file, Buffer.from(f.data, 'base64'));
      const dur = i + 1 < frames.length ? Math.max(0.001, frames[i + 1].ts - f.ts) : 0.04;
      list.push(`file '${file}'`, `duration ${dur.toFixed(4)}`);
    });
    list.push(`file '${join(tmp, `f${String(frames.length - 1).padStart(5, '0')}.jpg`)}'`);
    writeFileSync(join(tmp, 'list.txt'), list.join('\n'));
    const mp4 = join(outDir, `${name}.mp4`);
    const args = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(tmp, 'list.txt')];
    if (audio) {
      writeFileSync(join(tmp, 'a.webm'), Buffer.from(audio, 'base64'));
      args.push('-itsoffset', (audioStart - frames[0].ts).toFixed(3), '-i', join(tmp, 'a.webm'), '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '128k');
    }
    args.push('-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4);
    execFileSync('ffmpeg', args);

    let levels = { recorded: false };
    if (audio) {
      const r = spawnSync('ffmpeg', ['-hide_banner', '-i', join(tmp, 'a.webm'), '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
      const mean = r.stderr.match(/mean_volume: (-?[\d.]+) dB/);
      const max = r.stderr.match(/max_volume: (-?[\d.]+) dB/);
      levels = { recorded: true, meanDb: mean ? Number(mean[1]) : null, maxDb: max ? Number(max[1]) : null };
    }
    const seconds = frames.length ? frames[frames.length - 1].ts - frames[0].ts : 0;
    report[name] = { ...levels, seconds: +seconds.toFixed(1), frames: frames.length, errors };
    writeFileSync(reportFile, JSON.stringify(report, null, 2));
    rmSync(tmp, { recursive: true, force: true });
    console.log(name, `${seconds.toFixed(1)} 秒 ${frames.length} 帧`, levels.recorded ? `声音 均值 ${levels.meanDb} dB 峰值 ${levels.maxDb} dB` : '无声音', errors.length ? errors : '');
  }
} finally {
  await browser.close();
}
