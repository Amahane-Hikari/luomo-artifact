# 第三方许可与素材说明

## Three.js

本项目包含三份 Three.js：`art-of-the-web/vendor/` 中的 r170（用于「晷」和「可见之声」），`afterform/vendor/` 中的 r170（用于「断层书」「借光池」「影的复数」），以及打包于 `six-matters/` 中的 `0.183.2`（用于「折痕记忆」和「曲率赋格」）。Three.js 按 MIT 许可发布，版权声明和完整许可见 [art-of-the-web/vendor/three.LICENSE](art-of-the-web/vendor/three.LICENSE) 与 [afterform/vendor/three.LICENSE](afterform/vendor/three.LICENSE)。

## 六种因果 / Six Causalities（`six-causes/`）

`six-causes/` 系列的六件实时作品、展厅入口、着色器、模拟、程序化声音、验证脚本与文档均由 **Claude Opus 5.5 Max** 独立构思与生成。运行时不加载第三方库、外部字体、CDN 或远程资源，界面文字使用访问者系统自带的字体，入口页定格与目录缩略图取自作品画面。按本项目 MIT 许可发布。

## 余态 / Afterform（`afterform/`）

`afterform/` 系列的六件作品与展厅入口由 **GPT-6.2 Astra Ultra** 生成。随附的 Three.js r170 以及 Archivo、IBM Plex Mono、Cormorant Garamond 三款字体（SIL OFL 1.1）的用途与完整许可见 [afterform/THIRD_PARTY.md](afterform/THIRD_PARTY.md)；其余原创部分按本项目 MIT 许可发布。

## 六物工坊 / SIX MATTERS（`six-matters/`）

`six-matters/` 系列的六件实时数字体验作品、展厅入口、着色器、物理求解器、程序化音频与文档均由 **Gemini 4 Neon xHigh** 独立构思与生成，运行时无外部字体、CDN 或远程资源依赖，按本项目 MIT 许可发布。

## 字体

`art-of-the-web/assets/fonts/` 中的字体文件来自 Fontsource，各字体按 SIL Open Font License 1.1 授权。下表链接到随项目分发的原始完整许可文本（包含各自的版权声明及适用的保留字体名），并记录该文本在 Google Fonts 官方仓库固定提交中的来源及 SHA-256。许可文本按原样保留。

| 字体 | 随附许可 | 上游来源 | SHA-256 |
|---|---|---|---|
| Jost | [jost.txt](art-of-the-web/licenses/fonts/jost.txt) | [Google Fonts OFL](https://github.com/google/fonts/blob/29b4ec6df2522a8aee279414b78a07910b065874/ofl/jost/OFL.txt) | `1af3438a4d5f0ed2bdbc5751a5a67ebf6d537334161184b7fbb68503ef0ea0c5` |
| Archivo | [archivo.txt](art-of-the-web/licenses/fonts/archivo.txt) | [Google Fonts OFL](https://github.com/google/fonts/blob/29b4ec6df2522a8aee279414b78a07910b065874/ofl/archivo/OFL.txt) | `108b4e57c9c796d3d38d0428ca7ee39de47ad93187302718d9b2d8864b9b716b` |
| IBM Plex Mono | [ibmplexmono.txt](art-of-the-web/licenses/fonts/ibmplexmono.txt) | [Google Fonts OFL](https://github.com/google/fonts/blob/29b4ec6df2522a8aee279414b78a07910b065874/ofl/ibmplexmono/OFL.txt) | `7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da` |
| IBM Plex Sans Condensed | [ibmplexsanscondensed.txt](art-of-the-web/licenses/fonts/ibmplexsanscondensed.txt) | [Google Fonts OFL](https://github.com/google/fonts/blob/29b4ec6df2522a8aee279414b78a07910b065874/ofl/ibmplexsanscondensed/OFL.txt) | `7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da` |
| IM Fell English | [imfellenglish.txt](art-of-the-web/licenses/fonts/imfellenglish.txt) | [Google Fonts OFL](https://github.com/google/fonts/blob/29b4ec6df2522a8aee279414b78a07910b065874/ofl/imfellenglish/OFL.txt) | `2a3ca501fc4d5efcad9798531e3e06962b1e20c60e464f6cbd6c17630112c773` |
| IM Fell English SC | [imfellenglishsc.txt](art-of-the-web/licenses/fonts/imfellenglishsc.txt) | [Google Fonts OFL](https://github.com/google/fonts/blob/29b4ec6df2522a8aee279414b78a07910b065874/ofl/imfellenglishsc/OFL.txt) | `2a3ca501fc4d5efcad9798531e3e06962b1e20c60e464f6cbd6c17630112c773` |
| Cormorant Garamond | [cormorantgaramond.txt](art-of-the-web/licenses/fonts/cormorantgaramond.txt) | [Google Fonts OFL](https://github.com/google/fonts/blob/29b4ec6df2522a8aee279414b78a07910b065874/ofl/cormorantgaramond/OFL.txt) | `60700d351cac4650c51f3f9db318d2a420f8b45052dba2715eb5fec41f0f6956` |

## 插画、数据与浏览器权限

- 「黄昏、忘れ物係にて」的五张插画由图像生成模型根据本项目设定生成。原图位于 `art-of-the-web/assets/src-illustration/`，网站使用的版本位于 `art-of-the-web/works/tasogare/img/`。项目自有插画与缩略图按本项目 MIT 许可发布。
- 作品中的品牌、人物、机构和示例数据为虚构或合成；「初动」的波形、台站和地震事件均为程序生成，不代表真实观测。
- 部分作品使用浏览器 `localStorage` 保存交互状态，数据保存在访问者本机的浏览器中。项目页面不将这些状态上传。
- 「可见之声」的麦克风功能只在访问者主动选择开启并获得浏览器授权后使用，可再次关闭；没有授权时可使用页面提供的替代交互。

本项目原创代码、文档与项目自有图片的许可见 [LICENSE](LICENSE)。第三方资源遵循各自的许可条款。
