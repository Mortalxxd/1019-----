# 交通帮中台设计规范

中台设计规范的唯一来源：一套 Vite + React + TypeScript 的文档站，构建后输出**单文件 HTML**（`交通帮中台设计规范.html`），可直接分享或发布。

## 项目文档（AI 协作入口）

| 文件 | 内容 |
| --- | --- |
| [`AGENTS.md`](AGENTS.md) | 面向 AI Agent / 协作者的顶层指导：开工前必读、规范红线、任务完成后的动作 |
| [`.ai/README.md`](.ai/README.md) | 项目认知库入口：文档索引、一句话架构、三条不可违反的边界 |
| [`.ai/ARCHITECTURE.md`](.ai/ARCHITECTURE.md) | 目录结构、样式与变量数据流、弹窗体系、构建与发布 |
| [`.ai/RULES.md`](.ai/RULES.md) | 编码红线与流程约束 |
| [`.ai/DECISIONS.md`](.ai/DECISIONS.md) | 关键取舍（ADR 风格，D-001 ~） |
| [`.ai/TASK.md`](.ai/TASK.md) / [`.ai/WORKLOG.md`](.ai/WORKLOG.md) | 任务进度与工作日志（含踩坑记录） |

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 本地开发（http://localhost:5173） |
| `npm run build` | 类型检查 + 构建到 `dist/` |
| `npm run build:file` | 构建并把 CSS/JS 内联成根目录单文件，同时同步到 `.deploy_spec/index.html` |
| `npm run build:studio` | 单独构建低代码平台，输出可 `file://` 双击运行的 `低代码平台界面/index.html` |
| `npm run build:data` | 单独构建数据底座平台，输出 `数据底座平台界面/index.html` |
| `npm run build:legacy` | 构建**旧版后台留档**，输出 `旧版后台界面/index.html`（含早期 `src/低代码平台` + `src/数据底座` 两个示范应用） |
| `npm run spec:obsidian` | 从当前 CSS 重新生成 Obsidian 规范知识库（29 篇） |
| `npm run dev:vue` | Vue 版演示站开发（http://localhost:5180） |
| `npm run build:vue` | 构建 Vue 版演示站，输出可 `file://` 双击运行的 `vue-组件库/index.html` |
| `npm run icons:build` | 从 `scripts/tabler-icons.config.mjs` 重新生成 `src/icons/tablerSource.tsx` |
| `npm run icons:check` | 校验所有 `<Icon name>` 引用与数据里的图标名都能解析 |
| `npm run icons:picker` | 生成根目录 `中台图标选择器.html`（图标多选 / 一键复制 / 导出 JSON） |
| `npm run preview` | 预览 `dist/` |

> Windows 下若提示「禁止运行脚本」，改用 `npm.cmd run <script>`。

## 目录结构

```text
src/
  App.tsx                 全部路由
  components/AppLayout.tsx 顶栏 + 侧边目录，NAV_GROUPS 是新增页面的唯一登记处
  components/PageAnchor.tsx 内容区左侧「本页目录」锚点，自动扫描 .page 内的 h2.section-title，可展开收起
  components/             复用件：PageHeader / ColorScale / TokenTable / SpecTable / CopyButton / Select / Toast / StatusIcon / CloseIcon（SpecTable = 规范页表格，内部走中台 DataTable，D-099）
  components/ds/          ★ 中台公共组件库（按 Arco 分类：general / layout / data / display / entry / feedback / navigation，index.ts 统一出口）
  icons/                 项目图标唯一来源：tablerSource.tsx（自动生成）+ index.tsx（Icon 组件与别名解析）+ custom/（自绘 SVG，构建时优先）
  data/colors.ts          5 套 12 阶原始色板 + 品牌主色 #1966FF
  data/variables.ts       语义层：色阶职责、token 生成、标签色、中性色分组
  data/selectOptions.ts   演示用业务选项
  styles/global.css       :root 全站设计变量 + 顶栏/侧栏/通用元素
  styles/pages.css        按页面分块的样式（用注释分段）
  pages/*.tsx             每页一个组件
  components/editor/      富文本编辑器：plate-editor.tsx（挂载与示例内容）、editor-kit.tsx（插件汇总）、plugins/*-kit.tsx
  components/ui/          编辑器界面组件（固定工具栏、气泡工具栏、各下拉、节点渲染、shadcn 基础件）
  hooks/ lib/             编辑器用到的 hook 与工具函数
  styles/editor.css       编辑器 Tailwind 入口 + 中台 token 映射 + 原生控件重置
  utils/                  剪贴板、滚动锁定、固定列滚动两端检测、点击动效
  低代码平台/              按本规范还原的应用工作空间（旧版，已不进产品路由，见「旧版后台留档」）
  数据底座/                按本规范还原的数据管理工作空间（旧版，同上）
  legacy/main.tsx          旧版后台留档入口（只挂 /lowcode/* 与 /data/*）
scripts/build-single-file.mjs  单文件打包
scripts/build-studio.mjs       低代码平台单文件
scripts/build-data-platform.mjs 数据底座平台单文件
scripts/build-legacy.mjs       旧版后台留档单文件
scripts/build-single-file.mjs  单文件打包
scripts/tabler-icons.config.mjs 图标库配置（收录哪些 Tabler 图标、中文名、分类、别名）
scripts/icon-source.mjs          图标图形来源（本地自绘优先，回落 @tabler/icons），两个图标脚本共用
scripts/build-tabler-icons.mjs  图标生成脚本（npm run icons:build）
scripts/check-icons.mjs         图标引用校验（npm run icons:check）
scripts/build-icon-picker.mjs   图标选择器生成脚本（npm run icons:picker）+ scripts/icon-picker/ 的 css/js
中台图标选择器.html             图标选择器单文件（构建产物，勿手改）
旧版后台界面/index.html        旧版后台留档单文件（`npm run build:legacy` 产物，勿手改）
vue/                            Vue 3 版规范演示站（83 个组件页 + 业务示例），构建产物 vue-组件库/index.html
  src/examples/                 业务示例页：不进左侧目录，路由在 vue/src/router.ts 的 exampleRoutes（当前 /examples/route-list 线路管理）
  src/data/nav.ts               左侧目录（由 scripts/build-vue-nav.mjs 从 React 的 NAV_GROUPS 生成，勿手改）
.deploy_spec/index.html        发布入口（构建时自动覆盖，勿手改）
```

## 图标

> **口径速查**：24 视框 / `stroke-width: 2` / `currentColor`，渲染后实际描边 = `size / 12`（16px → 1.33px、24px → 2px、32px → 2.67px）。细则见下面三条。

图标方案统一使用 **Tabler Icons（MIT）**，共收录 252 个常用图标（其中 120 个含实心变体，1 个为含第二色层的双色图标），按 9 个业务分类组织，全部配中文名与检索关键词。

- 维护入口：`scripts/tabler-icons.config.mjs`，每项 `[Tabler 图标名, 中文名, 分类, 关键词]`；改完执行 `npm run icons:build`（生成 `src/icons/tablerSource.tsx`，生成物不手改）。
- 图形口径：**24×24 视框、`stroke-width: 2`、`currentColor`、圆角端点**（由 `<Icon>` 统一施加，单个图标节点里不带描边属性）。`Icon` 默认 `size=16`，`iconToSvg()` 默认 `size=24`。因为 viewBox 与描边都是固定值，**渲染后的实际描边 = `size / 12`**：12px→1.0、14px→1.17、16px→1.33、18px→1.5、20px→1.67、24px→2、32px→2.67；组件没有「按尺寸调描边」的开关。
- 自绘 SVG 入库的前提：放 `src/icons/custom/<名字>.svg`（实心版 `<名字>-filled.svg`），构建时优先于 `@tabler/icons`。要求 24 视框、图形落在 2–22 之间（留 2px 让 2px 描边不出血）、节点上不写 `stroke` / `class` / `style`；第二色写 `fill="var(--icon-accent)"`，且必须落在挖空的孔里（`fill-rule="evenodd"` 或反向子路径），直接叠在实心上会因同色合成而不可见。
- 双色：`--icon-accent` 默认 `color-mix(in srgb, currentColor 38%, transparent)`，随主题、主色按钮反白、深色画布自动变化；需要真正的第二个色相时用 `<Icon accent="color-warning-solid">`（只接受语义变量名，写死色值会被 `icons:check` 拦下）。
- 使用方式：`<Icon name="truck-delivery" size={16} />`，实心变体加 `variant="filled"`。
- 历史 `camelCase` 名称（`arrowLeft`、`checkCircle` 等）通过 `ALIASES` 兼容，新代码请直接写 Tabler 名。
- 图标页（`#/components/icon`）支持中文/英文/关键词搜索、分类筛选、线性/实心切换；点击图标弹出白底大图，右上角可复制完整 SVG。弹窗继承网格当前的形态与尺寸（尺寸档位是网格 `16 / 20 / 24 / 32` 的超集，另加 `48 / 96` 看大图）。页面文案只讲「交通帮中台通用图标」，**不在界面上标注第三方图标来源**（源信息只保留在 `src/icons/index.tsx` 的注释与本 README 中）。
- 新增图标时同时更新 `ALIASES` 指向（如需要）并跑一次 `npm run icons:check`。

### 图标选择器（独立工具）

双击根目录 `中台图标选择器.html` 即可用（不需要服务器），用于「按业务挑图标 → 一键复制 / 导出」：

- 数据与 `<Icon name>` 同源：图标清单来自 `scripts/tabler-icons.config.mjs`，图形来自 `@tabler/icons`，颜色/字号/圆角/阴影来自 `global.css` 的语义变量（亮色 + 暗色都跟随）。
- 搜索中文名 / 英文名 / 关键词 / 历史别名；按 9 个分类筛选；线性 / 实心切换（实心只列出 119 个有实心变体的图标）；尺寸 16 / 20 / 24 / 32 / 40 预览。
- 点卡片多选（状态存 `localStorage`，刷新不丢）；卡片右上角「复制」直接复制单个图标名。
- 底部已选区支持：复制名称、复制 `<Icon name="…" />` 组件写法、复制 SVG、复制 JSON、导出 JSON 文件、清空。
- 图标库有增删后执行 `npm run icons:picker` 重新生成。

## 中台公共组件库

跨页面复用的控件统一放 `src/components/ds/`，页面不再手写控件标记；分组沿用 Arco 的组件分类：

| 分组 | 组件 |
| --- | --- |
| 通用 general | Button / ButtonGroup、Link |
| 布局 layout | Divider、Space |
| 数据展示 data / display | DataTable、DataPager、Tag、Badge、Avatar、Descriptions、Skeleton、Progress、Tooltip、Popover、Tree、StatCard |
| 数据录入 entry | Input、Textarea、Select、Radio / RadioGroup、Checkbox / CheckboxGroup、Switch、Cascader、IconPicker、Transfer、Upload、Form / FormItem |
| 反馈 feedback | Alert、Result、Popconfirm、Message |
| 导航 navigation | Breadcrumb、Steps、Tabs、Pagination、Dropdown / DropdownButton |
| 浮层 overlay | Modal、Drawer |
| 状态 status | Empty、EmptyInline、Spinner、Loading |

- 样式全在 `src/styles/pages.css` 末尾的「组件库」段，只用 `ds-` 前缀与语义变量；封装只加状态与无障碍属性，**不新建视觉**——已有类名家族必须复用：`Button→.ds-btn` 系列（`variant`/`size`/`tone`/`shape`/`long`/`loading`，非 `<button>` 元素用 `buttonClass()` 复用同一套类名）、`Divider→.ds-divider`、`Tag→.tag`、`Input→.inp`、`Textarea→.mdl-textarea`、`Alert→.alert`、`Tabs→.tabs`、`Pagination→.pg`、`DataTable→.ds-table`、`StatCard→.dsc`、`Skeleton→.dsc-skeleton`、`Form→.frm-*`、字段说明→`.inp-help`。
- **裸标签 + 中台类名视为未遵循规范**：`<button className="ds-btn ds-btn-primary">`、`<input className="inp">`、`<input type="checkbox">`、`<select className="sel">` 都不允许；判定标准是「调用了 `src/components/ds` 导出的组件」，不是「写了中台类名」。
- `Tabs` 必须复用 `utils/tabsIndicator.ts` 的量测滑块，禁止另写高亮位移逻辑。
- 落地方式：**一个组件一个规范页**，按 Arco 归属挂在对应目录分组下（不再有聚合的组件总览页）。每页结构统一为「形态与状态 → 业务场景 → 与其他控件的分工 → 使用注意事项」，demo 用 `.demo-stack`（无底色 / 无圆角 / 无内边距）+ `.demo-block` 白卡 + `.demo-grid` / `.demo-label` / `.demo-row` / `.note-list`；**不要用带灰底的 `.demo-panel`**，灰底会压掉进度条、气泡、面板这类自身带浅色的内容。
- 浮层类组件的定位口径：触发器与面板都必须 `width: fit-content`，否则作为列向 flex 子项会被 `align-items: stretch` 拉满整行，`left: 50%` 就会按整行算而偏离触发器；箭头用 `border` 三角形，不要用 `rotate(45deg)` 的方块。
- 去重现状：低代码平台的 `Switch`、数据底座的 `DataTable / DataPager`、分页器页的本地分页器都已改为引用公共组件，旧导入路径保持可用。

## 给其他技术栈复用

> **旧方案已删除（2026-12-02）。** 曾经有一个 `中台规范-Vue复用包/`（只给 CSS + sprite + DOM 契约、不给组件代码），
> 靠 `scripts/export-design-system.mjs` 按**行号**从 `global.css` / `pages.css` 切片生成；因行号随源文件漂移而产物截断、过期，
> 且与 `packages/ds-vue` 形成两套并行通道，已整体移除（含 `npm run ds:export`）。
> 现在给 Vue 项目的唯一通道是组件包 [`.github/skills/README.md`](.github/skills/README.md) 里描述的那套：
> `packages/ds-vue` + `@jiaotongbang/ds-vue/styles`。

## 富文本编辑器

「数据输入 › 富文本」的编辑器**整包移植 Plate 官方 playground 模板**（`templates/plate-playground-template`），除 AI 相关模块外全部保留原件：固定工具栏、气泡工具栏、块拖拽、斜杠命令、表格、媒体、代码块、公式、评论、建议、导入导出、文本模式切换等。只改两处：颜色换成中台设计变量，示例内容换成中文业务文档。

依赖：`platejs` 与全部 `@platejs/*` 插件包；界面件 `@udecode/cn`、`@radix-ui/*`、`radix-ui`、`cmdk`、`sonner`、`react-day-picker`、`react-dnd`、`react-player`、`lowlight`、`tailwindcss`、`lucide-react` 等（与模板 `package.json` 一致）。

- 页面只负责说明与容器，编辑器本体在 `src/components/editor/plate-editor.tsx`。
- 路径别名 `@/*` → `src/*`，模板源码的 `@/components/...` 引用无需改写（`tsconfig.json` 与 `vite.config.ts` 均已配置）。
- 颜色在 `src/styles/editor.css`：`@theme inline` 把 `--background / --primary / --border / --accent` 等映射到中台 token（`--color-bg-white`、`--color-primary-solid`、`--color-border-1` 等），暗色随 `[data-theme='dark']` 自动切换，不再维护第二套色值。
- Tailwind 仍只引 `theme` + `utilities` 两层，不引 preflight；原生控件重置写在 `@layer base`。**`@layer theme, base, components, utilities;` 必须写在 `@import` 之前**，否则 base 会盖掉 utilities（曾导致 `border` 全部失效）。
- AI 相关文件已删除：`ai-chat-editor / ai-menu / ai-node / ai-toolbar-button / ghost-text / use-chat / ai-kit / copilot-kit / settings-dialog`，工具栏与右键菜单中的 AI 入口一并移除。
- **功能显隐集中在 `src/components/editor/editor-features.ts`**：导入导出、折叠、代码块、行内代码、代码绘图、Excalidraw、视频/音频/附件上传入口、高亮、批注、模式切换、更多菜单（键盘输入）、选中文字后的气泡工具条，目前只隐藏入口，插件与渲染代码全部保留；从 `HIDDEN_BLOCK_TYPES` / `HIDDEN_MARKS` / `HIDDEN_MEDIA_TYPES` 移除对应项，或把 `SHOW_FILE_COMMANDS` / `SHOW_COMMENT_TOOLBAR` / `SHOW_MODE_SWITCH` / `SHOW_MORE_MENU` / `SHOW_FLOATING_TOOLBAR` 改回 `true` 即可恢复，菜单里的空分组会自动消失。
- 固定工具栏用 `flex-wrap` 支持换行（外层与内层按钮容器都要带 `flex-wrap`，只加外层不生效）；块样式组顺序为 行高 → 减少缩进 → 增加缩进 → 对齐 → 有序 → 无序 → 待办；编辑器外框为 1px `color-border-2`（中性色 6 阶，与输入框一致）+ 8px 圆角。
- 文案全部中文（插入菜单分类、媒体占位、更多菜单、右键菜单、表情词条在 `src/components/ui/emoji-i18n.ts`）；语言名、表情原名等专有名词保留英文。
- 本地文件上传走 `src/hooks/use-upload-file.ts` 的本地实现（`URL.createObjectURL` + 进度模拟），不依赖外部上传服务。
- 图标统一用 `lucide-react`；页面文案不出现实现细节与技术名词。


## 规范数据流

`colors.ts`（12 阶原始色）→ `variables.ts`（语义 token / 阶位职责）→ `global.css` 的 `:root`（CSS 变量）→ `pages.css` + `pages/*.tsx`（页面呈现）。
改色值只动 `colors.ts` 与 `global.css`，不要在页面里写死 HEX。

## 新增一页规范

1. 在 `src/pages/` 按现有骨架新建页面：`PageHeader` + 若干 `section.card`（`section-head` 标题与说明 → `demo-*` 交互示例 / `spec-table` 规格表 → `section-footnote`），末段一般含「颜色变量对照」和「使用注意事项」。
2. `src/App.tsx` 增加路由。
3. `src/components/AppLayout.tsx` 的 `NAV_GROUPS` 增加目录项（颜色 / 设计变量 / 组件·通用·布局·数据展示·数据输入·反馈），标题中文 + 一个空格 + 英文。
4. `src/styles/pages.css` 在对应注释分块下补样式。

页面左侧的「本页目录」由 `PageAnchor` 自动根据 `h2.section-title` 生成锚点，新页面只要用同一标题结构就自动生效，无需额外登记。

## 项目图标库

[`src/icons/`](src/icons) 是全项目图标的唯一来源，文档页入口为 `#/components/icon`。

- 所有图标通过 `Icon` 组件按名称引用：`<Icon name="search" size={16} />`。
- 图形节点集中在 [`src/icons/index.tsx`](src/icons/index.tsx)，按操作、方向、数据、表单、业务流程、状态、对象分类。
- 低代码平台、后台样板、按钮与通用组件均从该入口引用，修改图标节点会同步影响所有使用位置。
- 颜色使用 `currentColor`，尺寸由 `size` 控制；页面内不重复手写同一 SVG。
- 新增图标时，在图形节点中补充名称，并加入对应分类数组，文档页会自动统计与展示。

## 核心约定

- **12 阶色板**：1–2 背景、3–5 交互（默认/悬停/选中）、6–8 边框、9–10 实色（默认/悬停）、11–12 文本；第 9 阶固定为品牌主色。
- **语义后缀**：`bg-subtle / bg / bg-hover / bg-selected / border-subtle / border / border-hover / solid / solid-hover / text / text-strong`。
- **中性色**走 `color-border-1~4`（按深浅编号，1 = 中性色 5 阶最弱，4 = 8 阶最强）、`color-fill-1~4`、`color-text-1~4`、`color-bg-1~5`，不用 12 阶命名。
- **表单控件边框**：常规取 `color-border-2`（中性色 6 阶），悬停与聚焦切到 `color-primary-solid`（主题色 9 阶）并叠加 3px 浅色外发光。
- **标签**独立体系：10 色调 × 4 档，绑定业务状态（待接单 / 进行中 / 待审核 …）。
- 全站最小字号 14px；等宽字体暂未启用（`.mono` 仅用 tabular-nums）；圆角 4/6/8/12；顶栏 64 / 侧栏 240 / 内容 1280（实际内容宽 1200）。

## 发布

1. `npm run build:file` 会同时更新根目录单文件和 `.deploy_spec/index.html`。
2. 发布时**必须使用 `.deploy_spec/` 目录**（`entryHtml: index.html`），**不要用项目根目录**：根目录的 `index.html` 是 Vite 开发模板（`/src/main.tsx`），静态托管不编译 TSX，线上会白屏。
3. 已注册应用：`wbapp_BO2mx41CjmlIR3T64dyecN`（域名前缀 `jtbztgf`）；分享链接访问需带 `?sharecode=`。

## 低代码平台示例

[`src/低代码平台/`](src/低代码平台) 是按本规范还原的应用工作空间（原 `#/lowcode` 示范应用）。自 2026-11-25 起规范站不再内嵌路由这两个平台（D-098），该目录保留作参考实现；对外交付的是 `src/低代码平台界面/`。它不维护独立色板与组件皮肤：

- 颜色、字体、尺寸、圆角、阴影全部引用 `global.css` 的 `:root` 语义变量；
- 按钮、输入框、选择器、标签、表格、弹窗、抽屉、页签一律调用 `src/components/ds` 的中台组件（`Button` / `Input` / `Select` / `Tag` / `DataTable` / `Modal` / `Drawer` / `Tabs` …），再往下的样式仍来自 `pages.css`；
- 平台专属布局只在 `src/低代码平台/styles/lowcode.css` 中写骨架，不写死 HEX。

因此后续调整本规范的组件样式或语义变量时，低代码平台会自动同步。详细约束见 [低代码平台 README](src/低代码平台/README.md)。

### 独立交付：`低代码平台界面/index.html`

`npm run build:studio` 会把低代码平台单独打成一个可脱离规范站运行的 HTML：入口是根目录 `studio.html` → `src/studio/main.tsx`（`HashRouter`），渲染 `src/低代码平台界面/StudioApp`；产物 `低代码平台界面/index.html` 单文件、无外部请求，双击即可使用。规范站顶栏的「低代码平台」就是新标签打开这份文件。

### 按原型还原的低代码平台界面（`src/低代码平台界面/`）

[`src/低代码平台界面/`](src/低代码平台界面) 是按原型 `一底座文件/…/低代码平台原型` 逐页还原的独立工程（入口 `studio.html`，产物 `低代码平台界面/index.html`），原型 10 个 HTML 入口收敛成一个路由应用：

| 页签 / 路由 | 原型来源 | 状态 |
| --- | --- | --- |
| 应用管理 `#/apps` | `01-应用管理.html` | 待验收 |
| 页面管理 `#/design/pages` | `02-页面设计.html` | 待验收 |
| 数据模型 `#/design/models` | `03-数据模型.html` | 待验收 |
| 流程管理 `#/design/flows` | `04-流程设计.html` | 待验收 |
| API 管理 `#/design/api` | `05-应用配置.html?tab=api` | 待验收 |
| 门户管理 `#/design/portal` | `05?tab=portal` | 待验收 |
| 应用设置 `#/design/settings` | `05?tab=settings` | 待验收 |
| 应用发布 `#/design/release` | `06-应用发布.html` | 待验收 |
| 企业应用 / 大屏展示 / 应用门户预览 | `08-企业应用.html` 等 | 待处理（占位） |

- 控件一律取 `src/components/ds`（含 `Button` / `Input` / `Textarea` / `Select` / `Checkbox` / `Radio` / `Switch` / `Tabs` / `Tree` / `DataTable` / `Modal` / `message` / `Empty`），**不手写裸标签配中台类名**；
- 颜色、字号、圆角、阴影只用语义变量，平台骨架类统一 `st-` 前缀；
- 每个模块一份数据文件（类型 + 种子 + 校验/状态机），界面文件只做渲染与交互。

## 数据底座示例

[`src/数据底座/`](src/数据底座) 是按 `一底座文件/交通安全一底座_v1.74_需求与原型/原型/data/` 还原的数据管理工作空间（原 `#/data` 示范应用，现规范站不再内嵌路由，保留作参考实现），同样不维护独立皮肤：

- 颜色、字体、尺寸、圆角、阴影全部引用 `global.css` 的 `:root` 语义变量；
- 按钮、输入框、选择器、标签、表格、指标卡调用 `src/components/ds` 的中台组件，弹窗与空态复用低代码平台的共享件；
- 左侧目录与原型一致（数据工作台 / 数据源管理 / 数据集成 / 标准数据集 / 语义与指标 / 数据开放服务 / 数据级联 / 数据接入 / 数据质量）；
- 三批全部交付：第 1 批（工作台、数据源、集成）、第 2 批（标准数据集、语义与指标、数据开放服务）、第 3 批（数据级联、数据接入、数据质量）。

详细约束见 [数据底座 README](src/数据底座/README.md)。

规范站顶栏**不再有任何平台入口**（只有品牌 + 主题切换）：`交通帮中台设计规范.html`、`低代码平台界面/index.html`、`数据底座平台界面/index.html` 是三份彼此独立的交付物，各自双击打开，互不引用（D-098）。低代码平台的所有二级界面仍为居中弹窗（应用编辑、页面编辑为视口 95% × 95%，其余按 sm / md / lg / xl 分级限宽）。

## 数据底座平台（独立交付）

- 入口：`data-platform.html`（dev：`http://localhost:5173/data-platform.html#/data/workbench`）
- 产物：`npm run build:data` → `数据底座平台界面/index.html`（单文件，`file://` 可直接打开）
- 范围：数据底座 8 页（工作台 / 数据源 / 集成 / 标准数据集 / 质量 / 语义与指标 / 数据服务 / 数据级联）
  + 统一身份认证 13 页；视觉与控件全部走中台规范，骨架前缀 `dp-`。

## 旧版后台留档（独立交付）

早期那两个靠规范站顶栏 tab 打开的示范应用（`src/低代码平台/`、`src/数据底座/`，骨架前缀 `lc-` / `db-`）已退出产品路由，为了能回看历史界面，单独打成一份留档单文件：

- 入口：`legacy.html`（dev：`http://localhost:5173/legacy.html#/lowcode`）
- 源码：`src/legacy/main.tsx`（只挂 `/lowcode/*` 与 `/data/*` 两条路由，顶栏只留「低代码平台 / 数据底座」两个切换项）
- 产物：`npm run build:legacy` → `旧版后台界面/index.html`（单文件，`file://` 可直接打开）
- 定位：**只读留档，不参与产品交付**，新界面请用 `低代码平台界面/` 与 `数据底座平台界面/`。
