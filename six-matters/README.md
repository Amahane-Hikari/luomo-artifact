# 六物工坊 / SIX MATTERS — 数字艺术与创意技术展览

> 本系列六件原创数字体验与展览入口由 **Gemini 4 Neon xHigh** 独立构思、设计与生成。

围绕实时三维图形、物理材料、光学折射、化学时延、磁场张力与空间声律实现的六件原创 Web 实时体验作品，支持本地离线及静态子路径部署运行。

## 快速运行

环境要求：Node.js `>= 20`（实测验证环境为 Node `v24.19.0`、npm `11.17.0`、Windows 现代支持 WebGL2 的浏览器）。

```bash
npm install
npm run dev      # 本地开发服务，默认 http://localhost:5173
```

生产构建与预览：

```bash
npm run build    # TypeScript 类型检查 + Vite 生产打包
npm run preview  # 预览 dist 构建产物，默认 http://localhost:4173
```

运行自动化多视口与实机交互复验（使用本机 Edge）：

```bash
node scripts/inspect-exhibition.mjs round3
```

## 展览入口与六件作品访问路径

项目同时支持标准路径与 Hash 路由（刷新或直达均可用）：

| 编号 | 作品名称 | 访问路径 | 核心媒介与技术 | 核心操作方式 |
| :--- | :--- | :--- | :--- | :--- |
| **入口** | **六物工坊 / SIX MATTERS** | `/` | 建筑编目栅格 + 6 组独立实时 2D 标本预览画布 | 点击展签或按数字键 `1`–`6` 进入；右上角切换全局声音 |
| **01** | **风蚀岩层 / Aeolian Strata** | `/aeolian-strata`（或 `/#/aeolian-strata`） | WebGL2 `TEXTURE_3D`（84³）实时局部更新 + 3D 光线步进自阴影/地面透光投影 + 飞沙粒子 + 风蚀音频合成 | 按住拖动发射定向风沙吹蚀软岩层（切换细风刀/宽风沙）；右键、方向键或切至「环绕检视」360° 观察掏空的穿洞；`1/2/3` 切换地质剖面 |
| **02** | **焦散织光 / Caustic Basin** | `/caustic-basin`（或 `/#/caustic-basin`） | WebGL2 2D 浅水波 PDE + 132,300 光子色散泼溅 FBO + 双通道高斯滤波 + 4 件防碰撞 3D 光学玻璃体 | 拖动玻璃三棱镜/凹凸透镜/波纹条（滚轮或 `Q/E` 旋转），拖动空白水面激起波纹，调节入射光角滑杆重组池底色散焦散 |
| **03** | **折痕记忆 / Crease Memory** | `/crease-memory`（或 `/#/crease-memory`） | Three.js + 自研 3D XPBD 不可伸长薄壳纸面求解器（刚性距离投影 + 二面角弯折塑性记忆）+ 动态折痕纹理 + 纸张摩擦声 | 「划山折/划谷折」在纸面两点刻下永久折痕；「提折纸角」直接抓起纸角拉升翻折，显露朱砂背面并累积塑性记忆；支持「压平(留痕)」与「换新棉纸」 |
| **04** | **银盐暗房 / Silver Halide** | `/silver-halide`（或 `/#/silver-halide`） | WebGL2 三幕暗房管线：软阴影光圈盲曝积分 FBO + 2D 晃动显影液波动方程 + 局部银盐 H-D 还原曲线 + 定影截断与印样留存 | 第一幕摆位/旋转 5 件标本并按住「曝光」（`Space`）盲曝；第二幕「浸入显影液」后拖动盘面摇晃药液加速显影；在黑化前按「投入定影」（`F`）切白灯检视并挂上晾干印样 |
| **05** | **磁流对峙 / Ferrofluid Dish** | `/ferrofluid-dish`（或 `/#/ferrofluid-dish`） | WebGL2 3D 隐式曲面光线步进 + 偶极子磁场与同极斥力裂谷场 + 尖锥 Rosensweig 尖峰 + 暗场柔光箱 IBL + 电磁嗡鸣 | 拖动红(N)/蓝(S)磁极迫近对峙（异极架起共振液桥，同极撕出干涸不锈钢裂谷）；单击或按 `F` 翻转极性；按住 `Space` 充磁脉冲；点击空盘投放新磁极 |
| **06** | **曲率赋格 / Geodesic Fugue** | `/geodesic-fugue`（或 `/#/geodesic-fugue`） | Three.js 96×96 弹性引力膜 + `fwidth` 抗锯齿等高线与声律扩散光环 + 辛积分轨道 + Web Audio 纯律物理模态合成 | 按住曲面压出深浅不一的引力井（长按越深，单击已有井口弹性回弹释放）；切换「拉斥力峰」或「发黄铜球/发玻璃球」拖动弹射轨道，穿过等高线触发纯律泛音与扩散光环 |

## 目录结构

```text
six-matters/
├── index.html                  # 应用入口（含内联 SVG favicon，零外部网络请求）
├── docs/
│   ├── CURATORIAL_DESIGN.md    # 第一阶段：12 个候选概念、6 件定案方案与横向差异对照表
│   └── VERIFICATION_LOG.md     # 第三/四阶段：三轮实机检查、迭代记录、性能实测与跨作品策展审查
├── scripts/
│   └── inspect-exhibition.mjs  # Playwright + Edge 多视口截图、实机交互测试与遥测采集脚本
├── evidence/
│   ├── round1/                 # 第一轮实机多视口截图与 report.json
│   ├── round2/                 # 第二轮实机多视口截图与 report.json
│   └── round3/                 # 第三轮终检全量 32 张多视口截图、report.json 与状态演变短片
└── src/
    ├── main.ts                 # 确定性路由与作品切换资源回收（WebGL/Three/RAF/Audio）
    ├── core/                   # WebGL2 能力检测、WebAudio 总线、帧率遥测、无障碍基础样式
    ├── lobby/                  # 统一展览入口与 6 组独立标本动态预览
    └── works/
        ├── 01-aeolian-strata/
        ├── 02-caustic-basin/
        ├── 03-crease-memory/
        ├── 04-silver-halide/
        ├── 05-ferrofluid-dish/
        └── 06-geodesic-fugue/
```

## 素材与依赖说明

- 运行时零外部字体、CDN、远程图片或在线 API 依赖；所有着色器、纸纹、岩石体素、暗房标本、光学棱镜与 Web Audio 声音均由原创代码实时程序化生成。
- 第三方依赖仅限 `three`（MIT License）以及开发期构建工具 `vite`、`typescript`、`playwright-core`。
