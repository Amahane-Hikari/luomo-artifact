// 每件作品的可复现操作路径。鼠标视口用鼠标事件，平板/手机视口用触摸事件。
// 每个步骤可调用 shot(名称) 截图；check(说明, 条件, 实测值) 记录预期与实际。

const pos = (p, fx, fy) => [p.size.width * fx, p.size.height * fy];

async function drag(p, points, ms) {
  if (p.size.touch) await p.touchDrag(points, ms);
  else await p.drag(points, ms);
}
async function tap(p, x, y) {
  if (p.size.touch) await p.tap(x, y);
  else await p.click(x, y);
}
// 分步手势：按下、沿折线移动（可多段，段间手指停住）、抬起
async function press0(p, [x, y]) {
  if (p.size.touch) await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  else await p.mouse('mousePressed', x, y);
}
async function glide(p, pts, ms) {
  const n = Math.max(2, Math.round(ms / 16));
  for (let i = 1; i <= n; i++) {
    const u = (i / n) * (pts.length - 1);
    const k = Math.min(pts.length - 2, Math.floor(u));
    const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * (u - k);
    const y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * (u - k);
    if (p.size.touch) await p.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
    else await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 });
    await p.sleep(16);
  }
}
async function release(p, [x, y]) {
  if (p.size.touch) await p.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  else await p.mouse('mouseReleased', x, y);
}
const rect = (p, sel) => p.eval(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; })()`);
async function press(p, sel) {
  const [x, y] = await rect(p, sel);
  await tap(p, x, y);
}

export const SCENARIOS = {
  async 'late-light'(p, { shot, check }) {
    await p.sleep(2600);
    await shot('01-光前沿扫过');
    await p.sleep(7600);
    await shot('02-颜色即时间');
    let s = await p.eval('__work.state()');
    check('开场 3 米/秒，灯已点亮', s.c === 3 && s.lampOn, `c=${s.c} lampOn=${s.lampOn}`);
    // 拖动移灯
    const before = s.lamp;
    await drag(p, [pos(p, 0.5, 0.82), pos(p, 0.3, 0.7), pos(p, 0.72, 0.66)], 900);
    await p.sleep(700);
    s = await p.eval('__work.state()');
    const moved = Math.hypot(s.lamp[0] - before[0], s.lamp[2] - before[2]);
    check('拖动地面后灯位置改变', moved > 0.8, `位移 ${moved.toFixed(2)} 米`);
    await press(p, '#b-lamp');
    await p.sleep(1800);
    await shot('03-黑暗扩散');
    s = await p.eval('__work.state()');
    check('按"灯"后熄灭', !s.lampOn, `lampOn=${s.lampOn}`);
    await p.sleep(6000);
    await tap(p, ...pos(p, 0.62, 0.45));
    await p.sleep(1100);
    await shot('04-闪光球壳');
    s = await p.eval('__work.state()');
    check('点按产生闪光', s.flashes >= 1, `flashes=${s.flashes}`);
    await press(p, '#b-freeze');
    const t0 = (await p.eval('__work.state()')).worldTime;
    await p.sleep(1600);
    await drag(p, [pos(p, 0.6, 0.4), pos(p, 0.45, 0.52)], 500);
    await p.sleep(1200);
    await shot('05-凝固剖视');
    const t1 = (await p.eval('__work.state()')).worldTime;
    check('凝固时世界时间不走', Math.abs(t1 - t0) < 0.05, `${t0} → ${t1}`);
    await press(p, '#b-freeze');
    // 超光速
    await p.eval('__work.setC(2)');
    await press(p, '#b-lamp');
    await p.sleep(6000);
    await drag(p, [pos(p, 0.15, 0.9), pos(p, 0.45, 0.8), pos(p, 0.85, 0.7)], 420);
    await p.sleep(900);
    s = await p.eval('__work.state()');
    check('快速拖动超过光速（启用多解扫描）', s.scan && s.maxSpeed > s.c, `灯速 ${s.maxSpeed} m/s，光速 ${s.c} m/s`);
    await shot('06-超光速马赫锥');
    await press(p, '#b-reset');
    await p.sleep(500);
    s = await p.eval('__work.state()');
    check('重来后回到初始（世界时间归零、无闪光）', s.worldTime < 1.2 && s.flashes === 0 && s.c > 2.5, `t=${s.worldTime} flashes=${s.flashes} c=${s.c}`);
  },

  async 'drawn-light'(p, { shot, check }) {
    await p.sleep(6000);
    await shot('01-示范弯月');
    let s = await p.eval('__work.state()');
    check('求解器收敛', s.err < 0.005, `残差 ${s.err}`);
    let r = await p.eval('__work.correlation()');
    check('焦散图与墨稿相关系数 > 0.95', r > 0.95, `r=${r}`);
    await press(p, '#b-clear');
    await p.sleep(700);
    // 手绘一个圆和一条斜线
    const circle = [];
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      circle.push(await p.eval(`__work.paperToScreen(${0.5 + 0.24 * Math.cos(a)}, ${0.55 + 0.24 * Math.sin(a)})`));
    }
    await drag(p, circle, 1400);
    await drag(p, [await p.eval('__work.paperToScreen(0.2, 0.16)'), await p.eval('__work.paperToScreen(0.82, 0.26)')], 500);
    await p.sleep(3000);
    await shot('02-手绘之后');
    s = await p.eval('__work.state()');
    r = await p.eval('__work.correlation()');
    check('手绘图形被光拼出（相关系数）', r > 0.9, `r=${r} 残差 ${s.err}`);
    await p.eval('__work.setDistance(1.6)');
    await p.sleep(900);
    await shot('03-纸距1.6焦线');
    await p.eval('__work.setDistance(1.0)');
    await p.sleep(1200);
    // 按压观察片：按住时光图偏离墨稿，松手后自行复原
    const [ix, iy, iw] = await rect(p, '#inset');
    const rBefore = await p.eval('__work.correlation()');
    const pt = [ix - iw * 0.05, iy - iw * 0.06];
    if (p.size.touch) await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pt[0], y: pt[1] }] });
    else await p.mouse('mousePressed', ...pt);
    await p.sleep(900);
    await shot('03b-按住玻璃');
    const rDent = await p.eval('__work.correlation()');
    if (p.size.touch) await p.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    else await p.mouse('mouseReleased', ...pt);
    await p.sleep(2500);
    const rHealed = await p.eval('__work.correlation()');
    check('按压玻璃扰乱光图，松手后自行复原', rDent < rBefore - 0.015 && rHealed > rBefore - 0.01, `相关系数 前 ${rBefore} 按住 ${rDent} 松手后 ${rHealed}`);
    await press(p, '#b-bench');
    await p.sleep(2200);
    await shot('04-光路');
    s = await p.eval('__work.state()');
    check('看光路切换到侧视', s.bench > 0.95, `bench=${s.bench}`);
    await press(p, '#b-bench');
  },

  async 'snow-letter'(p, { shot, check }) {
    await p.sleep(900);
    const [cx, cy, cw, ch] = await rect(p, '#chart');
    const at = (x, y) => [cx - cw / 2 + cw * (0.07 + x * 0.86), cy + ch / 2 - ch * (0.07 + y * 0.86)];
    await drag(p, [at(0.3, 0.35), at(0.14, 0.12)], 500);
    await p.sleep(8000);
    await shot('01-板状内核');
    let s = await p.eval('__work.state()');
    check('在天气图上拖动后天气改变', Math.abs(s.x - 0.14) < 0.08 && Math.abs(s.y - 0.12) < 0.08, `天气 (${s.x}, ${s.y})`);
    await drag(p, [at(0.14, 0.12), at(0.5, 0.88)], 500);
    await p.sleep(12000);
    await shot('02-换湿后长出枝臂');
    await drag(p, [at(0.5, 0.88), at(0.85, 0.11)], 500);
    await p.sleep(9000);
    await shot('03-末端长出扇板');
    s = await p.eval('__work.state()');
    check('冰晶随时间长大', s.radius > 60, `半径 ${s.radius} 格，阶段 ${s.phase}`);
    await p.eval('__work.land()');
    await p.sleep(800);
    await press(p, '#b-read');
    await p.sleep(5000);
    await shot('04-读信回放');
    s = await p.eval('__work.state()');
    check('落下后可读信回放', s.phase === 'replay' || s.phase === 'reading', `阶段 ${s.phase}`);
    await p.sleep(7000);
    if (!p.size.touch) {
      await p.move(...pos(p, 0.4, 0.4));
      await p.sleep(700);
      await shot('05-指读一处');
    }
    check('落下的雪收进信匣', s.letters >= 1, `信匣 ${s.letters} 封`);
    await press(p, '#b-new');
    await p.sleep(900);
    s = await p.eval('__work.state()');
    check('另起一片后从冰核重新开始', s.phase === 'growing' && s.radius < 20, `阶段 ${s.phase} 半径 ${s.radius}`);
  },

  async taut(p, { shot, check }) {
    await p.sleep(3000);
    await shot('01-静置');
    const eq = await p.eval('__work.state().freqs');
    await drag(p, [pos(p, 0.36, 0.3), pos(p, 0.64, 0.56)], 380);
    await p.sleep(150);
    await shot('02-扫弦');
    let s = await p.eval('__work.state()');
    check('首次操作后声音启动', s.sound, `audio=${s.sound}`);
    check('扫弦拨响多根弦', s.vib >= 3, `振动中 ${s.vib} 根`);
    const nodes = await p.eval('Array.from({length: 12}, (_, i) => __work.nodeScreen(i))');
    const top = nodes.reduce((a, b) => (b.y < a.y ? b : a));
    const pts = [[top.x, top.y], [top.x + p.size.width * 0.1, top.y - p.size.height * 0.04]];
    if (p.size.touch) {
      await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1] }] });
      for (let i = 1; i <= 20; i++) {
        await p.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: pts[0][0] + (pts[1][0] - pts[0][0]) * (i / 20), y: pts[0][1] + (pts[1][1] - pts[0][1]) * (i / 20) }] });
        await p.sleep(16);
      }
    } else {
      await p.mouse('mousePressed', ...pts[0]);
      for (let i = 1; i <= 20; i++) {
        await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pts[0][0] + (pts[1][0] - pts[0][0]) * (i / 20), y: pts[0][1] + (pts[1][1] - pts[0][1]) * (i / 20), button: 'left', buttons: 1 });
        await p.sleep(16);
      }
    }
    await p.sleep(700);
    await shot('03-拉节点');
    const pulled = await p.eval('__work.state().freqs');
    const shift = Math.max(...eq.map((f, i) => (f && pulled[i] ? Math.abs(12 * Math.log2(pulled[i] / f)) : 0)));
    check('拉节点时音高随几何变化', shift > 1, `最大偏移 ${shift.toFixed(2)} 半音`);
    if (p.size.touch) await p.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    else await p.mouse('mouseReleased', ...pts[1]);
    await p.sleep(3500);
    await p.eval('__work.cut(3); __work.cut(9)');
    await p.sleep(2000);
    await shot('04-剪弦重组');
    s = await p.eval('__work.state()');
    check('剪断两根弦', s.cut === 2, `cut=${s.cut}`);
    await press(p, '#b-mend');
    await p.sleep(2400);
    s = await p.eval('__work.state()');
    const back = Math.max(...eq.map((f, i) => (f && s.freqs[i] ? Math.abs(12 * Math.log2(s.freqs[i] / f)) : 9)));
    check('接回后恢复原音高', s.cut === 0 && back < 0.5, `cut=${s.cut} 最大偏差 ${back.toFixed(2)} 半音`);
    await press(p, '[data-kind="tower"]');
    await p.sleep(2800);
    await shot('05-叠塔');
    s = await p.eval('__work.state()');
    check('切换结构', s.kind === 'tower', `kind=${s.kind}`);
  },

  async 'slow-stone'(p, { shot, check }) {
    await p.sleep(2200);
    await shot('01-静置液面');
    let s = await p.eval('__work.sample()');
    check('静置时无凝实、无数值异常', s.jammed < s.surface * 0 + 2000 && s.nan === 0, `凝实粒子 ${s.jammed}，NaN ${s.nan}`);
    const G = (x, z) => p.eval(`__work.gridToScreen([${x}, __work.surface, ${z}])`);
    const circle = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 1.6;
      circle.push(await G(23.5 + 9 * Math.cos(a), 23.5 + 9 * Math.sin(a)));
    }
    // 分四段画圈，采样和截图时手指停住：无头浏览器截图期间到达的触摸坐标会被按像素比缩小，
    // 让指头瞬移、凭空"猛划"。
    let maxJam = 0;
    await press0(p, circle[0]);
    for (let seg = 0; seg < 4; seg++) {
      await glide(p, circle.slice(seg * 6, seg * 6 + 7), 750);
      maxJam = Math.max(maxJam, (await p.eval('__work.sample()')).stiff);
      if (seg === 2) await shot('02-缓搅如水');
    }
    await release(p, circle[24]);
    maxJam = Math.max(maxJam, (await p.eval('__work.sample()')).stiff);
    check('缓慢搅动保持液态（五次采样）', maxJam < 300, `呈石色粒子最多 ${maxJam}`);
    await p.sleep(800);
    await drag(p, [await G(9, 37), await G(37, 11)], 150);
    s = await p.eval('__work.sample()');
    const fastJam = s.jammed;
    await p.sleep(2500);
    s = await p.eval('__work.sample()');
    check('猛划瞬间大量凝实，停手后化回液体', fastJam > 2500 && s.jammed < fastJam * 0.3, `猛划时 ${fastJam}，2.5 秒后 ${s.jammed}`);
    // 证据截图另划一次、划完立刻拍：读回全部粒子要几百毫秒，期间石头会化掉大半
    await drag(p, [await G(37, 37), await G(9, 11)], 150);
    await shot('03-猛划成石');
    await p.sleep(2500);
    // 球：低处与高处
    await press(p, '#t-ball');
    const c = await G(18, 28);
    await tap(p, c[0], c[1]);
    await p.sleep(1400);
    s = await p.eval('__work.sample()');
    const low = s.balls[s.balls.length - 1];
    check('低处落球沉入', low && low.y < 8, `球高 ${low?.y}（液面约 ${s.surface}）`);
    const d = await G(30, 22);
    if (p.size.touch) {
      await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: d[0], y: d[1] }] });
      await p.sleep(1700);
      await shot('04-蓄高');
      await p.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await p.mouse('mousePressed', d[0], d[1]);
      await p.sleep(1700);
      await shot('04-蓄高');
      await p.mouse('mouseReleased', d[0], d[1]);
    }
    const trace = [];
    for (let i = 0; i < 9; i++) {
      await p.sleep(80);
      const q = await p.eval('__work.sample()');
      trace.push(q.balls[q.balls.length - 1]);
      if (i === 4) await shot('05-撞击成壳');
    }
    const bounced = trace.some((b) => b && b.vy > 0.5);
    check('高处落球弹起（撞击瞬间成壳）', bounced, `竖直速度序列 ${trace.map((b) => b?.vy).join(' ')}`);
    await press(p, '#b-reset');
    await p.sleep(1000);
    s = await p.eval('__work.sample()');
    check('重新注满后无球、液面复位', s.balls.length === 0 && s.nan === 0, `球 ${s.balls.length}`);
  },

  async hang(p, { shot, check }) {
    await p.sleep(3500);
    await shot('01-悬挂找形');
    let s = await p.eval('__work.state()');
    check('链网垂下并稳定', s.height > 3 && s.energy < 0.01, `高 ${s.height} 米 动能 ${s.energy}`);
    // 点外圈切换支点
    const plan = await p.eval(`(() => { const r = document.querySelector('#plan').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width / 224]; })()`);
    const a = (4 / 48) * Math.PI * 2;
    const before = s.supports;
    await tap(p, plan[0] + Math.cos(a) * 103 * plan[2], plan[1] + Math.sin(a) * 103 * plan[2]);
    await p.sleep(1500);
    s = await p.eval('__work.state()');
    check('点平面外圈增加支点', s.supports === before + 2, `支点节点 ${before} → ${s.supports}`);
    const b = (30.5 / 48) * Math.PI * 2;
    await tap(p, plan[0] + Math.cos(b) * 60 * plan[2], plan[1] + Math.sin(b) * 60 * plan[2]);
    await p.sleep(300);
    s = await p.eval('__work.state()');
    check('点平面格子开窗', s.windows > 0, `窗格 ${s.windows}`);
    await press(p, '#flip');
    await p.sleep(1900);
    await shot('02-翻转途中');
    await p.sleep(6800);
    await shot('03-走入');
    s = await p.eval('__work.state()');
    check('翻转完成进入站立阶段', s.phase === 'stand', `phase=${s.phase}`);
    const w0 = s.walk;
    if (p.size.touch) await p.tap(...pos(p, 0.5, 0.86));
    else {
      await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'w', code: 'KeyW', windowsVirtualKeyCode: 87 });
      await p.sleep(900);
      await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'w', code: 'KeyW', windowsVirtualKeyCode: 87 });
    }
    await p.sleep(1500);
    s = await p.eval('__work.state()');
    const walked = Math.hypot(s.walk[0] - w0[0], s.walk[1] - w0[1]);
    check(p.size.touch ? '点地面走过去' : '按 W 前进', walked > 0.4, `移动 ${walked.toFixed(2)} 米`);
    await p.eval('__work.setWalk(0.7, 3.1, Math.PI + 0.2, 0.5); __work.setHour(10.6)');
    await p.sleep(1500);
    await shot('04-仰看天窗');
    await p.eval('__work.setHour(16.4)');
    await p.sleep(1500);
    await shot('05-黄昏光斑');
    await press(p, '#b-view');
    await p.eval('__work.setHour(9.4)');
    await p.sleep(2500);
    await shot('06-远观');
    await press(p, '#b-back');
    await p.sleep(3500);
    s = await p.eval('__work.state()');
    check('回到悬挂可继续修改', s.phase === 'hang', `phase=${s.phase}`);
  },
};
