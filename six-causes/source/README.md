# 六种因果 · Six Causalities

六件实时 Web 作品，各自改写一种因果关系，外加一个展览入口。
![六件总览：迟光、引光、雪笺、张弦、缓水急石、倒悬](docs/screenshots/overview.jpg)

零运行时依赖：原生 ES 模块、WebGL 2、WebGPU、Web Audio。没有使用任何外部字体、图片、音频或网络请求：形体、材质与声音全部程序生成，入口页六张定格由本项目画面截取，文字用系统字体。

## 运行

线上版：<https://artifact.luomo.moe/six-causes/>，是网页作品集的第五期，2026-11-30 发布。它只比本地版多一个回到作品集总览的链接。源码收在 GitHub 仓库 [Amahane-Hikari/luomo-artifact](https://github.com/Amahane-Hikari/luomo-artifact) 的 `six-causes/` 目录。

本地运行：

```bash
node server.mjs
```

打开 http://127.0.0.1:5180/（Node 18 以上；`--port` 可换端口）。
建议用新版 Chrome 或 Edge；《缓水急石》需要 WebGPU，其余五件需要 WebGL 2。声音默认关闭或在首次操作后开启，每件都能随时关掉。
2560 宽的屏幕上界面文字偏小，可以把浏览器缩放到 125%（这个尺寸下控件都点得到）。
## 作品与路径

| | 作品 | 路径 | 一句话 |
|-|------|------|--------|
| 一 | 迟光 | `/works/late-light/` | 光速只有几米每秒，你看见的是灯的过去 |
| 二 | 引光 | `/works/drawn-light/` | 你画光要去哪里，玻璃实时求出自己的形状 |
| 三 | 雪笺 | `/works/snow-letter/` | 你经过的天气写进一片雪的形状 |
| 四 | 张弦 | `/works/taut/` | 改变结构的形状，就改变了和声 |
| 五 | 缓水急石 | `/works/slow-stone/` | 缓则为水，急则为石（需要 WebGPU） |
| 六 | 倒悬 | `/works/hang/` | 垂下的链网翻过来，就是能走进去的石拱 |

## 文档

- [`docs/CONCEPTS.md`](docs/CONCEPTS.md)：15 个候选概念、取舍、六件设计方案、差异对照
- [`docs/WORKS.md`](docs/WORKS.md)：每件的创意判断、操作方式、核心机制与技术、哪些是简化
- [`docs/ITERATIONS.md`](docs/ITERATIONS.md)：三轮检查的问题、修改与复验
- [`docs/CURATION.md`](docs/CURATION.md)：跨作品去同质化复查
- `docs/screenshots/`：三种视口的关键状态截图（`overview.jpg` 为总览）；`docs/recordings/`：带声音的录屏。两者共约 23 MB，GitHub 仓库里只收了 `overview.jpg` 和响度数据 `audio-levels.json`

## 目录

```
server.mjs            零依赖静态服务器
site/index.html       展览入口
site/shared/          帧循环与页面生命周期、GL 辅助、数学、指针输入（只做基础设施）
site/works/<名称>/     每件作品独立的界面、样式与逻辑
site/assets/posters/  入口页定格（tools/posters.mjs 生成）
tools/                无头浏览器验证（零依赖的 CDP 客户端）
docs/
```

## 验证

需要 Node 22 以上、ffmpeg、Edge 或 Chrome。先启动服务器。

```bash
node tools/verify.mjs all
```

```bash
node tools/round3.mjs all
```

```bash
node tools/controls.mjs
```

```bash
node tools/occlusion.mjs
```

```bash
node tools/record.mjs
```

```bash
node tools/fps.mjs
```

```bash
node tools/soak.mjs 150
```

分别是：三种视口下的主操作路径（`docs/verification.json`）、入口进出/键盘/减少动画/降级（`docs/round3.json`）、次要控件（`docs/controls.json`）、控件是否点得到（`docs/occlusion.json`）、带声音录屏与响度（`docs/recordings/`）、不截图时的帧间隔（`docs/fps.json`）、长时间运行（`docs/soak.json`）。

环境：Mac mini（M4，16 GB）、macOS 26.4、无头 Edge 158。桌面 1440×900、平板 768×1024、手机 390×844（另看过 844×390 横屏）都是**浏览器模拟视口，不是真机**；另在 Claude 桌面应用内置浏览器（Chromium 156，屏幕 165 Hz）里打开过六件。

线上版用同一台机器的无头 Edge 又复核过一遍。三种视口下主操作路径 105/105，控制台零错误。总目录卡片、进出展厅和六件作品逐件打开共 30 项，全部通过。署名在 7 个页面 × 8 种视口下没有和其他元素重叠。188 个公开文件与本地候选逐个比对哈希，全部一致。

## 验证状态

下表由 `docs/` 里的结果文件直接生成（主操作路径最后一次运行：2026-11-30）。帧率为不截图时最近 120 帧的平均值（`fps.json`），三种视口依次为 桌面 / 平板 / 手机。

| 作品 | 主操作路径（桌面/平板/手机） | 帧率 fps | 长时间运行（桌面约 150 秒，反复做重操作） | 录屏声音峰值 |
|---|---|---|---|---|
| 迟光 | 7/7 · 7/7 · 7/7 | 60 / 60 / 60 | 31 次操作，错误 0，55–59 fps，JS 堆 2–3 MB，GPU 进程 109→128 MB | -14 dB |
| 引光 | 5/5 · 5/5 · 5/5 | 60 / 60 / 60 | 43 次操作，错误 0，60–60 fps，JS 堆 6–11 MB，GPU 进程 132→111 MB | -20.3 dB |
| 雪笺 | 5/5 · 5/5 · 5/5 | 60 / 51 / 60 | 43 次操作，错误 0，60–60 fps，JS 堆 7–16 MB，GPU 进程 128→130 MB | -24 dB |
| 张弦 | 6/6 · 6/6 · 6/6 | 60 / 60 / 60 | 37 次操作，错误 0，55–60 fps，JS 堆 3–6 MB，GPU 进程 100→97 MB | -8.3 dB |
| 缓水急石 | 6/6 · 6/6 · 6/6 | 58 / 60 / 60 | 40 次操作，错误 0，56–58 fps，JS 堆 1–9 MB，GPU 进程 120→138 MB | -12 dB |
| 倒悬 | 6/6 · 6/6 · 6/6 | 60 / 60 / 60 | 30 次操作，错误 0，60–60 fps，JS 堆 2–17 MB，GPU 进程 129→111 MB | -5.4 dB |

- 从入口进入、返回、再进入、历史后退恢复：60/60（`round3.json`）
- 键盘操作与可见焦点：47/47（`round3.json`）
- 减少动画偏好：13/13（`round3.json`）
- 无 WebGL 2 / WebGPU 时的说明页：6/6（`round3.json`）
- 次要控件（剪弦、读信、照旧信重长逐格一致、挂坠、滑杆等）：34/34（`controls.json`）
- 控件是否点得到（桌面、平板、手机、横屏手机）：303/303（`occlusion.json`）
- 截图：`docs/screenshots/<作品>/` 三种视口的关键状态；`hub/` 入口页四种尺寸；`wide/` 本机屏幕大小 2560×1300。
- 录屏：`docs/recordings/*.mp4`，含界面与声音（录屏时帧率会下降，性能以上表为准）。

性能数字只代表这台 M4 上的无头浏览器（60 Hz）。另有两点：缓水急石在连续落球、倾盆时约 8% 的帧超过 25 毫秒（平均约 55 fps，改动前后一样）；雪笺在干冷天气长大时无头环境约 52 fps，剩下的长帧来自无头环境的读回延迟。高刷屏行为另在内置浏览器（165 Hz）里实测过。

## 尚未完成或未验证

**没有测**

- Safari、Firefox、真实手机和平板。本机没有 Firefox，Safari 的远程自动化没有开启（我没有改系统设置）；手机、平板、横屏都是 Edge 里的模拟视口，触摸用的是模拟触摸事件。
- 其他机器的性能。帧率只在一台 Mac mini（M4，16 GB）上测过；推测缓水急石（6.4 万粒子）和雪笺（大尺寸浮点纹理）在集显或手机上最先吃力。
- 高刷新率下的完整操作路径。自动化只能跑 60 Hz；165 Hz 屏上只实测了缓水急石的缓搅与猛划、雪笺生长时的帧率，以及六件能否正常运行。
- 人耳试听。声音只从录屏里测了信号和响度，没有人听过音色与音量平衡。
- 屏幕阅读器。控件有标签和按下状态，各作品有一处实时提示区，但没有用读屏软件实际走过；画面本身的内容读屏拿不到。
- 外部模型的独立审查。没有请其他模型审查代码。

**部分成立（细节见 [`docs/WORKS.md`](docs/WORKS.md)）**

- 张弦：拉扯或剪断后“多数情形”回到原来的音；有时会停在另一种稳定姿态，需要“重放下”。
- 缓水急石：高处落球的回弹由一个简化的硬壳模型给出；凝实处的石质靠着色实现，近看仍偏像碎瓷。需要 WebGPU，没有简化版。
- 倒悬：只做了找形，没有结构校核；室内石色层次偏单一。
- 迟光的多次反射、引光的薄透镜、雪笺的天气与晶形都是艺术化近似。
