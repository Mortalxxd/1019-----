# 大屏 → Figma 交付物

本目录有**两套**本地插件交付物，都不依赖 MCP 额度：

| 子目录 | 用途 | 入口 |
| --- | --- | --- |
| `plugin/` | 低代码平台「区县交通安全监管大屏」→ 1920×1080 原生图层 | `Plugins → Development → 交通帮大屏导入` |
| `illustration/` | 状态插画（成功 / 失败）→ 240×168 原生图层 | `Plugins → Development → 交通帮状态插画导入` |

插画的用法与配色见 [illustration/README.md](./illustration/README.md)。

以下是大屏那一套的说明。

把低代码平台「区县交通安全监管大屏」（`低代码平台界面/index.html#/design/pages?app=district-screen`）产出到 Figma 画板：

- 目标文件：`Fs7zc9wPDVBKm52SlUxIQI`（安驾融合平台）
- 目标节点：`3069:4118`「低代码大屏设计」1920 × 1080

## 为什么不是 MCP 直写

本仓库配置的 Figma MCP 在 **Starter 计划** 下额度已耗尽（`use_figma` 直接返回
`You've reached the Figma MCP tool call limit on the Starter plan`）。限额是**账号计划层**的限制，
换 Figma 桌面版也不会解除；但桌面版可以运行**本地开发插件**，插件走 Figma 自己的 Plugin API，
不消耗 MCP 额度。所以这里备了两条不依赖 MCP 的路。

## 用法 A：装本地插件（推荐，产出原生图层）

1. 打开 [Figma 桌面版](https://www.figma.com/downloads/)（网页版跑不了本地插件）。
2. 打开目标文件，**选中目标 Frame「低代码大屏设计」**（不选就在当前页新建一个 1920×1080 的壳）。
3. 菜单 `Plugins → Development → Import plugin from manifest…` → 选本目录的
   `plugin/manifest.json`。
4. `Plugins → Development → 交通帮大屏导入` 运行。

产出结构：

```
区县交通安全监管大屏（Frame 1920×1080）
├─ 00 顶部标题栏
├─ 01 在营车辆 … 10 教育培训      ← 每块都是 Frame：渐变底 + 描边 + 8 圆角
│   ├─ 强调条 / 面板标题 / 分割线   ← 原生 Rectangle + Text
│   ├─ 图形                        ← import 进来的可编辑矢量（图表件）
│   └─ 文字                        ← 原生 Text，套「大屏/*」文本样式
```

同时会建：

- 变量集 `大屏 Token`：`color/*` 10 个颜色变量、`space/*`、`radius/*` 6 个数值变量
- 色板样式 `大屏/*` 8 个、文本样式 `大屏/*` 6 个（大标题 50 / 指标 44 / 面板标题 15 / 正文 13 / 说明 12 / 轴标签 11）
- 字体优先 `PingFang SC`，缺字时依次回退 `Microsoft YaHei` → `Noto Sans SC` → `Inter`

插件**幂等**：重复运行会先删掉页面上所有同名「区县交通安全监管大屏」，再重建，不会叠图层。

宿主判定：选中大屏本身或其任何子层时，会向上找到大屏的父级（如「低代码大屏设计」）作为宿主，
所以反复运行不会层层嵌套；什么都没选时落在当前页面根。

运行时注意（2026-11-25 实测踩过）：

- 插件清单用 `documentAccess: "dynamic-page"`，**已发布样式的赋值必须走异步**
  （`setTextStyleIdAsync` / `getLocalTextStylesAsync` / `getLocalPaintStylesAsync`），
  同步 setter 会直接抛 `Cannot call with documentAccess: dynamic-page`。
- 地图区县标签画在 `<g transform>` 里，坐标是组内局部值，**不能**当原生文本导出，
  否则会散到面板外（`build-figma-export.mjs` 的 `rawText()` 专为此设，固定走矢量）。
- 样式与变量都做「存在即复用」，第二次运行不会产生重复的 `大屏/*` 样式。

## 用法 B：直接拖 SVG（无插件环境）

把 `区县交通安全监管大屏.svg` 拖进 Figma 画板即可。已是分层命名的矢量：

```
00 背景 / 01 顶部标题栏 / 01 问题隐患 / 02 在营车辆 / 03 企业风险分布 / … / 10 教育培训
```

注意：Figma 导入 SVG 时**文字会转成轮廓**（不可编辑文字），要可编辑文字请走用法 A。

## 效果已落地到画板

`Fs7zc9wPDVBKm52SlUxIQI` 的「低代码大屏设计」里已经生成了可编辑大屏（2026-11-25）。
要重新生成：改 `spec.mjs` / builder / `plugin/logic.js` 后 `node figma-export/build-figma-export.mjs`，
再在 Figma 里 `Plugins → Development → 交通帮大屏导入` 跑一次（幂等，不叠图层）。

## 改规格后重新生成

```bash
node figma-export/build-figma-export.mjs
```

一次产出三份文件：

| 文件 | 作用 |
| --- | --- |
| `区县交通安全监管大屏.svg` | 整幅设计稿，分层命名 |
| `dist/screen-spec.json` | 图层清单（面板框 / 图表件 SVG / 原生文本坐标），供排查 |
| `plugin/code.js` | 由 `plugin/logic.js` + `dist/screen-spec.json` 拼成的插件脚本（勿手改） |

（`_preview.html` 是本地目检用的 0.5 倍预览页，不参与交付，可删。）

- 改坐标 / 色值 / 示例数据 → 只改 [spec.mjs](./spec.mjs)
- 改绘制方式（图表怎么画） → 改 [build-figma-export.mjs](./build-figma-export.mjs)
- 改 Figma 侧生成逻辑（变量、样式、图层结构） → 改 [plugin/logic.js](./plugin/logic.js)

## 规范化口径

与中台规范一致的部分：

- 色值全部取自 `spec.mjs` 的 `TOKEN`（对应 `SCREEN_THEMES.deepblue`），不散落硬编码
- 字号阶梯 50 / 44 / 18 / 15 / 13 / 12 / 11，最小 11（大屏按 1920 设计稿，比后台 14 起的小一号是既有大屏口径）
- 圆角 8（面板）/ 4·6（小元素），间距 16（`padCard`）、面板头 40（`headHeight`）
- 文本全部原生 Text + 文本样式；图表几何为矢量，可改色改形状

为提升信息密度做的增强（**非**原大屏原型内容，需注意口径）：

- 「辖区企业分布」面板内，地图居中后右侧留白补了「区县企业数 TOP5」榜单
- 「隐患发现趋势」补了「车辆 / 人员」图例

如要严格对齐原型（不加这两处），把 `drawMap` 里的 `drawCountyRail` 调用与 `drawStackedBar` 里的
`legend` 去掉重新生成即可。
