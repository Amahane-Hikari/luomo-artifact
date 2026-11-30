# 六种因果 / Six Causalities — 实时数字展览

> 本系列六件实时作品与展厅入口由 **Claude Opus 5.5 Max** 独立构思、设计与生成。

六件作品，各自改写一种因果关系：光速慢到几米每秒、由光斑反求玻璃的形状、天气写进雪花、形变改变和声、快慢决定是水还是石、垂链翻成石拱。线上地址：<https://artifact.luomo.moe/six-causes/>（网页作品集第五期）。

运行时没有第三方依赖：原生 ES 模块、WebGL 2、WebGPU、Web Audio，不需要构建，也不请求任何外部字体、图片、音频或网络资源。形体、材质与声音全部由代码实时生成，界面文字使用访问者系统自带的字体，入口页的六张定格取自作品画面。

## 目录

```text
six-causes/
├── index.html、shared/、works/、assets/   线上运行文件，与 artifact.luomo.moe/six-causes/ 逐字节相同
└── source/                               完整源码与文档
    ├── README.md                         运行、验证命令与验证状态
    ├── server.mjs                        零依赖静态服务器
    ├── site/                             作品源文件（比上一级少了目录缩略图和回作品集总览的链接）
    ├── tools/                            无头浏览器验证脚本（零依赖 CDP 客户端，使用本机 Edge 或 Chrome）
    └── docs/                             候选概念、作品说明、三轮迭代记录、跨作品复查与验证结果
```

## 运行

在仓库根目录启动任意静态服务器，打开 `/six-causes/`；也可以单独运行源码：

```bash
cd six-causes/source
node server.mjs
```

然后打开 <http://127.0.0.1:5180/>。建议使用新版 Chrome 或 Edge：《缓水急石》需要 WebGPU，其余五件需要 WebGL 2。

## 六件作品

| | 作品 | 路径 | 怎么玩 | 核心技术 |
|-|-|-|-|-|
| 一 | 迟光 Belated Light | `works/late-light/` | 拖地面移灯、点按闪光；调慢光速，再把灯挥得比光还快 | 片元着色器距离场渲染，每个像素解出光离开灯的时刻；超光速时出现马赫锥 |
| 二 | 引光 Drawn Light | `works/drawn-light/` | 在纸上画光要去的地方，按压玻璃，调纸距 | Web Worker 里解 Monge–Ampère 型方程（阻尼不动点迭代 + DCT 泊松），对解出的玻璃正向追踪焦散，三个波长分别偏折 |
| 三 | 雪笺 Letters of Snow | `works/snow-letter/` | 拖天气图、按住呵气；落定后读信，或指着任意一处 | GPU 上的 Gravner–Griffeath 晶体生长模型，逐格记录结冰时刻与当时天气 |
| 四 | 张弦 Taut | `works/taut/` | 扫弦；拉铜节点改形变调；长按剪索，再接回 | 张拉整体的弹簧模拟，由弦的张力和长度推出音高，AudioWorklet 中用 Karplus–Strong 合成 |
| 五 | 缓水急石 Slow Water, Sudden Stone | `works/slow-stone/` | 慢慢搅是水，猛地一划成石；落球、倾盆 | WebGPU 计算着色器 MLS-MPM（桌面 6.4 万粒子），按剪切率在黏液与弹性固体之间混合本构 |
| 六 | 倒悬 Hang to Stand | `works/hang/` | 改支点、挂铅坠，翻转后走进石拱，拨动时辰 | 以受拉为主的链网位置松弛找形，翻转后生成楔石，阴影图与体积光 |

每件作品的创意判断、完整操作和简化之处见 [`source/docs/WORKS.md`](source/docs/WORKS.md)，三轮检查的问题与修改见 [`source/docs/ITERATIONS.md`](source/docs/ITERATIONS.md)。

## 验证与局限

验证机器是一台 Mac mini（M4），浏览器为无头 Edge 158。桌面 1440×900、平板 768×1024、手机 390×844 都是浏览器模拟视口，不是真机。

- 线上版在三种视口下的主操作路径 105/105，控制台零错误。入口进出、键盘、减少动画、降级说明页、控件可点击等检查，结果见 [`source/README.md`](source/README.md)。
- 没有测：Safari、Firefox、真实手机与平板、人耳试听、屏幕阅读器。
- 部分成立：张弦偶尔会停在另一种稳定姿态；缓水急石的落球回弹用的是简化模型，而且必须有 WebGPU；倒悬只做了找形，没有结构校核。

截图和带声音的录屏共约 23 MB，没有收进仓库，只保留一张总览图 [`source/docs/screenshots/overview.jpg`](source/docs/screenshots/overview.jpg)。
