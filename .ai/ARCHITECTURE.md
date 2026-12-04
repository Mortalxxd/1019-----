# ARCHITECTURE.md — 架构、目录与数据流

## 总体结构

```
┌──────────────────────── 规范文档站（单页应用，React Router 6）────────────────────────┐
│  src/App.tsx                全部路由（只含规范页；低代码/数据底座已拆成独立 HTML）        │
│  src/components/AppLayout   顶栏（仅品牌 + 主题切换）+ 左侧目录                        │
│  src/pages/*.tsx            每个组件一篇规范（PageHeader + section.card 四段式）      │
│        ↓ 只用                                                                            │
│  src/styles/global.css      :root 语义变量（亮/暗）+ 顶栏/侧栏/通用元素                │
│  src/styles/pages.css       按页面分块的组件类（ds-btn / inp / ds-table / mdl / drw…） │
│  src/data/colors.ts         5 套 12 阶原始色板 + 品牌主色                             │
│  src/data/variables.ts      语义层：色阶职责、token 生成、标签色、中性色分组            │
└───────────────────────────────────────────────────────────────────────────────────┘
                                     ↑ 同一套变量与类名（不复制）
┌──────────────────────── 低代码平台示范应用（独立交付，原 #/lowcode）──────────────────┐
│  src/低代码平台/LowCodeApp.tsx   平台外壳、路由、应用状态、localStorage 持久化         │
│  src/低代码平台/pages/*         业务页面与弹窗                                       │
│  src/低代码平台/styles/*        只写骨架：lowcode.css / api-tab.css / settings-tab.css│
└───────────────────────────────────────────────────────────────────────────────────┘
                                     ↑ 同一套变量与类名（不复制）
┌──────────────────────── 数据底座示范应用（独立交付，原 #/data）───────────────────────┐
│  src/数据底座/DataBaseApp.tsx    外壳、左侧 9 项目录、路由、共享 lowcode.css           │
│  src/数据底座/context.tsx        状态与动作、localStorage（jtb-data-base-v1）          │
│  src/数据底座/pages/*            业务页面（第 1 批 3 页 + 占位页）                     │
│  src/数据底座/styles/data.css    只写骨架：db-shell / db-columns / db-detail …         │
└───────────────────────────────────────────────────────────────────────────────────┘
```

**铁律：** 规范是唯一变量来源；低代码平台与数据底座都不维护第二套皮肤，只写骨架与组合方式。

## 目录结构（src）

```
src/
├── App.tsx                 全部路由（只含规范页；低代码平台 / 数据底座分别由 studio.html、data-platform.html 独立打包，旧版示范应用由 legacy.html 打成留档，D-098 / D-101）
├── components/
│   ├── AppLayout.tsx       顶栏 + 侧边目录，NAV_GROUPS 是新增规范页的唯一登记处
│   ├── PageAnchor.tsx      内容区左侧「本页目录」，自动扫描 h2.section-title
│   ├── PageHeader / ColorScale / TokenTable / SpecTable / CopyButton / ScaleStage / StatusIcon / ThemeSwitch / TopbarNav / DatePicker / TimeRangePicker / Select / Toast / BrandLogo / CloseIcon
│   ├── adminPreviews/      后台样板预览
│   ├── editor/             富文本编辑器外壳
│   └── ui/                 编辑器基础件（button / toolbar / dropdown-menu / popover / separator / input）
├── data/
│   ├── colors.ts           12 阶原始色（改色只动这里 + global.css）
│   ├── variables.ts        语义 token 生成、阶位职责、标签色、中性色分组
│   └── selectOptions.ts    演示用业务选项
├── hooks/                  use-debounce / use-mobile / use-mounted / use-upload-file / use-is-touch-device / useClosingTransition
├── icons/                  ★ 图标唯一来源：index.tsx（图形节点 + Icon 组件 + 分类）、lowcodeSource.tsx、previewSource.tsx
├── lib/                    utils.ts、block-discussion-index.ts、suggestion.ts（编辑器相关）
├── pages/                  规范页（每个组件一页）
├── styles/
│   ├── global.css          :root 全站变量 + 顶栏/侧栏/通用元素
│   ├── pages.css           按页面分块的组件与组件类（最核心）
│   ├── icons.css           图标页与图标展示
│   ├── admin-preview.css   后台样板预览
│   └── editor.css          Tailwind 入口 + token 映射 + 编辑器排版
├── utils/                  clipboard / pressRipple / scrollEdges（固定列两端检测）/ theme
├── plate/                  富文本编辑器内核（plate-kit.tsx / PlateRichText.tsx）
├── ui/                     编辑器用基础组件
├── 低代码平台/              示范应用（见下）
└── 数据底座/                数据底座示范应用（见下）
```

### 低代码平台独立交付（`studio.html` + `src/studio/`）

- **定位：** 把低代码平台做成可脱离规范站单独运行的交付物，外壳仍是中台黑顶栏 + 中台 LOGO。
- **入口：** 根目录 `studio.html`（第二个 Vite 入口）→ `src/studio/main.tsx`；`LowCodeApp` 有 `standalone` 开关，关掉一级目录导航、改显当前模块名、Logo 不回链。
- **产物：** `npm run build:studio` → `低代码平台界面/index.html`（单文件、`file://` 双击可用）；规范站的 `build:file` 产物只含 `index.html`，两者互不影响。

### 旧版后台留档（`legacy.html` + `src/legacy/`）

- **定位：** 早期靠规范站顶栏 tab 打开的 `src/低代码平台`（`lc-`）与 `src/数据底座`（`db-`）两个示范应用已退出产品路由，为能回看历史界面单独打成一份只读留档。
- **入口：** 根目录 `legacy.html`（Vite 入口）→ `src/legacy/main.tsx`，`HashRouter` 只挂 `/lowcode/*` 与 `/data/*`，其余路径重定向到 `/lowcode`。
- **顶栏：** 两个应用内部仍渲染 `TopbarNav`，但传 `items={PLATFORM_ITEMS}`（只有「低代码平台 / 数据底座」，不含「中台规范」）。
- **产物：** `npm run build:legacy` → `旧版后台界面/index.html`（单文件、`file://` 双击可用）。

### 按原型还原的界面工程（`src/低代码平台界面/`）

原型 10 个 HTML 入口收敛成一个路由应用，模块与原型文件的对应关系：

| 页签 / 路由 | 原型来源 | 实现文件 |
| --- | --- | --- |
| 应用管理 `#/apps` | `01-应用管理.html` | `pages/AppManagePage.tsx` |
| 页面管理 `#/design/pages` | `02-页面设计.html` | `pages/DesignPage.tsx` + `pages/design/` 的 `PageOverview`・`PageTree`・`PageEditor`・`PageDialogs`・`FormPaper`・`PageFieldInspector`・`PageSourceView` |
| 数据模型 `#/design/models` | `03-数据模型.html` + `02?tab=models` | `pages/design/ModelsModule.tsx` + `modelDesignData.ts` |
| 流程管理 `#/design/flows` | `04-流程设计.html` + `02?tab=flows` | `pages/design/FlowModule`・`FlowCanvas`・`FlowNodePanel` + `flowDesignData.ts` |
| API 管理 `#/design/api` | `05-应用配置.html?tab=api`（`资源/models-api.js` 的 `ApiPanel`） | `pages/design/ApiModule`・`ApiMockEditor`・`ApiScheduleEditor` + `apiManageData.ts` |
| 门户管理 `#/design/portal` | `05?tab=portal`（`workspace-panels.js` 的 `PortalPanel`） | `pages/design/PortalModule.tsx` + `portalSettingsData.ts` |
| 应用设置 `#/design/settings` | `05?tab=settings`（`portal-settings.js` 的 `SettingsPanel`） | `pages/design/SettingsModule.tsx` + `portalSettingsData.ts` |
| 应用发布 `#/design/release` | `06-应用发布.html`（`app.js` 的 `ReleasePanel` 指向 `workspace-panels.js` 的 `EnvironmentPanel`） | `pages/design/ReleaseModule.tsx` + `releaseData.ts` |
| 企业应用 / 大屏 / 门户预览 | `08-企业应用.html`・`大屏展示.html`・`应用门户预览.html` | 仍为 `PendingPage` 占位 |

分层约定：**每个模块一份数据文件**（类型 + 种子 + 校验/状态机集中），界面文件只做渲染与交互；控件一律取 `src/components/ds`，平台骨架类用 `st-` 前缀。

**大屏设计（`pages/design/ScreenStudio.tsx` + `screen/`）的素材归属**：设计稿切图放 `src/assets/screen/`（当前 `title-plate.png` 标题底板、`title-wing.png` 标题延伸条），由 `screen/screenAssets.ts` import 后导出 `SCREEN_TITLE_PLATE` / `SCREEN_TITLE_WING` 供模板引用；`vite.config.ts` 的 `assetsInlineLimit`（512KB）已把它们内联成 data URI，单文件产物不丢图。**不要**改名塞进 `src/icons` —— 它们是插图不是图形符号。

### 中台公共组件库（`src/components/ds`）

- **定位：** 一切跨页面复用的控件都从这里取，页面不再手写控件标记；分类沿用 Arco（通用 / 布局 / 数据展示 / 数据录入 / 反馈 / 导航）。
- **样式归属：** 全在 `pages.css` 的「组件」段，只用 `ds-` 前缀 + 语义变量；**不写 hex、不写裸字号、圆角只用 `--radius-sm/md/lg/xl`**。
- **不新建视觉：** 组件一律渲染既有类名家族 —— `Divider→.ds-divider`（`is-with-text` / `is-left` / `is-right` / `is-dashed`）、**`Button→.ds-btn` 系列（`variant` / `size` / `tone` / `shape` / `long` / `loading`；`buttonClass()` 给非 `<button>` 元素复用同一套类名）**、`Tag→.tag`、`Input→.inp`、`Textarea→.mdl-textarea`、`Radio/Checkbox→.ds-radio / .ds-checkbox / .ds-check-item`、`Alert→.alert`、`Tabs→.tabs`、`Pagination→.pg`、`DataTable→.ds-table`、`StatCard→.dsc`、`Skeleton→.dsc-skeleton`、`Form/FormItem→.frm-*`、字段说明→`.inp-help`；组件只负责状态与无障碍属性。
- **页签：** `Tabs` 必须复用 `utils/tabsIndicator.ts` 的量测滑块，禁止另写高亮位移逻辑。
- **去重现状：** `低代码平台/ui.tsx` 的 `Switch`、`数据底座/ui.tsx` 的 `DataTable / DataPager / DataColumn`、`PaginationPage` 的本地分页器均已改为再导出引用公共组件，旧导入路径保持可用。
- **落地页：** 每个组件一个规范页（`src/pages/*Page.tsx`），按 Arco 归属挂在对应分组下；不再有聚合的「组件总览」页。新增组件时同步建页并登记到 `NAV_GROUPS`。
- **演示脚手架：** 用 `.demo-stack`（无底色 / 无圆角 / 无内边距）+ `.demo-block` 白卡 + `.demo-grid` / `.demo-row` / `.demo-label` / `.note-list`；**不要用带灰底的 `.demo-panel`**，灰底会压掉进度条、气泡、面板自身的浅色。
- **浮层口径：** 触发器与面板必须 `width: fit-content`（否则被列向 flex 拉满、`left: 50%` 按整行算而偏离）；箭头用 `border` 三角形，不用旋转方块；浮层一律支持点空白 + `Esc` 关闭；气泡最多两行（`max-width: 240px` 自动换行），面板宽度 200–360px 自适应，再宽改用抽屉。
- **反作用提醒：** 给通用容器加 `width: fit-content` 后，要回头检查依赖 `flex: 1` 的内部子项 —— `Space` 里塞 `flex: 1` 会让骨架条、进度条塌成 0 宽。

### 图表模块（`src/components/charts`）

- **定位：** 九种图形（`bar / stacked / line / area / pie / donut / scatter / gauge / radar`）共用一个 `Chart` 组件，`type` 取值与低代码平台大屏的 `ScreenVisualType` 一一对应，大屏换用本组件时是纯替换。
- **出口：** `Chart` 经 `src/components/ds/index.ts` 统一导出；页面示例用 `ChartDemo` + `ChartPreviewProvider` + `ChartThemeBar`（页面级亮 / 暗预览底）。
- **文件分工：** `token.ts`（亮暗令牌）/ `spec.ts`（九种 spec 构造）/ `theme.ts`（向 VChart 注册 `ds-chart-light` / `ds-chart-dark`）/ `ChartHost.tsx`（实例生命周期）/ `Chart.tsx`（对外组件）/ `ChartDemo.tsx`（演示底）。
- **颜色：** 亮色板取中台语义色、暗色板取大屏「深蓝科技」12 色；色值只在 `src/data/colors.ts` 与 `global.css` 的 `--color-chart-*` 里定义，`token.ts` 只做主题映射。
- **样式：** `src/styles/charts.css`，只写容器与演示底骨架（`.chart` / `.chart-demo` / `.chart-palette`），图形在 canvas 上画，不进 CSS。
- **两条硬约束：** ① 尺寸必须交给 VChart 的 `autoFit`，**不能在 spec 里写死 `width` / `height`** —— 写死之后图例不被算进布局，会和坐标轴文字叠在同一行；② 必须注册主题，否则 VChart 退回内置亮色主题，`hoverBackgroundColor` 那块浅灰在深色画布上会盖成一团灰斑。

### 低代码平台目录

```
src/低代码平台/
├── LowCodeApp.tsx      平台外壳、顶栏账号、路由、应用状态与 localStorage 持久化
├── context.ts          useLowCode（独立模块，避免循环依赖）
├── types.ts            业务数据类型（LcApp / LcPage / LcModel / LcApi / LcInstance …）
├── data.ts             组件库、种子应用、市场模板、STAFF / TENANTS
├── market.ts           市场领域模型与种子数据（商品/套餐/订阅/订单/账单/课时/审计）
├── validation.ts       发布前配置校验
├── ui.tsx              PageHead / Modal / Dialog / StatusTag / Switch / EmptyState / ReadField …（组合件）
├── icons.tsx           转发 src/icons，不维护独立图形
├── assets/banner/      应用市场 banner 素材（插图 + 3 个专属图标，不进图标库）
├── pages/              业务页面与弹窗（AppManagePage / ManageDrawer / AppDrawers / PagesTab / ModelApiTabs / PortalTab / PageDesignerPage / FlowDesigner / FieldPreview / AppEntryDrawer / AppSettingsPage / AppReleasePage / AppMarketPage / MarketLessons）
├── styles/
│   ├── lowcode.css     平台专属布局（约 5.5k 行，全部语义变量）
│   ├── api-tab.css     API 管理三栏 + 能力配置弹窗
│   └── settings-tab.css 应用设置子导航与分区卡片
└── README.md           低代码平台逐模块还原说明（含原型对照与规范折算）
```

### 数据底座目录

```
src/数据底座/
├── DataBaseApp.tsx     外壳：顶栏 + 左侧 9 项目录 + /data/* 路由；引入 lowcode.css 与 data.css
├── context.tsx         状态与动作（源/任务/质量 / 数据集/成员表/授权 / 本体/关系/术语/指标/查询模型 / API 服务）、localStorage 键 jtb-data-base-v2
├── types.ts            业务数据类型（DataSource / IntegrationTask / DatasetGroup / DatasetTable / DataGrant / OntologyObject / MetricDef / ApiService …）
├── data.ts             操作人、下拉选项、状态色映射；formatMoment / nextVersion 工具
├── seed.ts             第 1 批种子（数据源 + 表结构 / 集成任务 + 编排 / 质量批次 / 工作台汇总）
├── seedCatalog.ts      第 2 批种子（数据集 / 成员表与字段 / 发布记录 / 授权 / 本体 / 关系 / 术语 / 指标 / 查询模型 / API 服务）
├── seedBatch3.ts       第 3 批种子（级联任务与运行记录 / 接入通道与接收批次 / 落库表 / 质量规则与达标线）
├── ui.tsx              DataPageHead / DataStatusTag / DataStatCard / DataToolbar / DataEmpty，并转发低代码共享件
├── pages/
│   ├── DataWorkbenchPage.tsx    数据工作台（指标卡 + 待处理 + 资产概况 + 质量检测 + 任务运行）
│   ├── DataSourcePage.tsx       数据源管理（列表 + 详情 + 新增/编辑 + 测试连接 + 读取表结构 + 停用）
│   ├── DataIntegrationPage.tsx  数据集成（任务表 + 新建 + 编排 + 运行记录 + 立即运行 + 启停）
│   ├── DatasetPage.tsx          标准数据集（索引 + 状态机 + 成员表 + 7 个弹窗 + 表详情四页签）
│   ├── SemanticPage.tsx         语义与指标（语义图谱 / 数据图谱 / 指标库 / 术语库 / 多表查询模型）
│   ├── ServicePage.tsx          数据开放服务（列表 + 详情 / 授权 / 编辑 / IP 白名单 / OpenAPI / 删除）
│   ├── CascadePage.tsx          数据级联（任务 / 接收 API / 试跑 / 运行记录）
│   ├── AccessPage.tsx           数据接入（通道 / 凭据复核 / 归属区间 / 接收批次 / 落库与标准化）
│   ├── QualityPage.tsx          数据质量（打分配置 / 总览 / 规则与维度分 / 达标线 / 检测历史）
│   └── PlaceholderPage.tsx      占位页组件（三批已全部还原，暂未引用）
├── styles/data.css     平台专属布局（全部语义变量；内容区 32px / 40px 内边距）
└── README.md           批次进度、各页还原要点与规范折算
```

## 样式与变量数据流

```
colors.ts（12 阶原始色）
  → variables.ts（语义 token：bg-subtle / border / solid / text-strong …）
  → global.css :root { --color-* / --font-size-* / --radius-* / --shadow-* }（亮色）
            :root[data-theme='dark'] { … }（暗色接管）
  → pages.css（组件类） + pages/*.tsx（页面）
  → 低代码平台（复用类名，必要时在 styles/*.css 写骨架）
  → 数据底座（复用类名 + 低代码平台 ui.tsx 共享件，必要时在 styles/data.css 写骨架）
```

- **12 阶色板职责**：1–2 背景、3–5 交互（默认/悬停/选中）、6–8 边框、9–10 实色（默认/悬停）、11–12 文本；第 9 阶固定为品牌主色 `#1966FF`。
- **语义后缀**：`bg-subtle / bg / bg-hover / bg-selected / border-subtle / border / border-hover / solid / solid-hover / text / text-strong`。
- **中性色**走 `color-border-1~4` / `color-fill-1~4` / `color-text-1~4` / `color-bg-1~5`，不用 12 阶命名。
- 改色只动 `colors.ts` + `global.css`；页面里出现 HEX 就是 bug。
- **唯一豁免**：`.ds-colorpicker*`（颜色选择器）里的纯白/纯黑蒙版、色相光谱渐变、透明网格是「颜色空间常量」——它们描述颜色空间本身而非主题色，必须写死 `#FFFFFF` / `#000000`，用语义变量会在暗色主题下算错。除此之外任何组件都不许出现常量色，见 D-104。

## 交互动效口径

- 状态类过渡统一 **180ms ease**（悬停、选中色、描边、底色），面板/页面进场统一 **200–240ms 淡入 + 4px 上浮**（`page-in` / `tab-panel-in`）。
- 页签（`.tabs`）：整组只有**一条**容器级高亮滑块 `.tabs::before`，位置由 `src/utils/tabsIndicator.ts` 量测后写进 `--tabs-indicator-x/y/w/h`，滑动 **260ms `cubic-bezier(.4,0,.2,1)`**（`transform` + `width` 同步）。下划线式 = 2px 主题色条、卡片式 = 白色卡片、胶囊分段 = 白色胶囊，**三种变体都是横向滑动**；可关闭页签每项自带描边，不参与滑动。
- 滑块量测的触发源有四个（改之前先读 `tabsIndicator.ts`）：`MutationObserver`（切换/增删）、`IntersectionObserver`（弹窗打开等可见性变化）、120ms 定时器（后台标签页 rAF 暂停兜底）、`verifyLater`（弹窗首帧布局未稳定）。
- 新增页签变体**不要**再给 `.tabs-item::after` 画高亮，统一改容器 `::before` 的几何与配色即可；灰底一类「被滑过」的层用 `.tabs-item::before { z-index: -1 }`（配合 `.tabs { isolation: isolate }`）画到滑块之下。
- 需要内容区跟着动效时，面板用 `.tab-panel` 并用 `key={activeTab}` 让其重挂载；系统开启「减少动态效果」时由 `prefers-reduced-motion` 统一退化为瞬切。

## 图标架构

- `src/icons/index.tsx` 是唯一来源：`TABLER_ICONS`（图形节点，**24 × 24 视框**、`stroke-width: 2`、`currentColor`，由 `npm run icons:build` 从 `scripts/tabler-icons.config.mjs` + `@tabler/icons` 生成到 `tablerSource.tsx`）+ 分类数组 + `Icon` 组件（默认 16px，未知名称回退 `help-circle`；历史 camelCase 名走 `ICON_ALIASES`）。因为 viewBox 固定 24、描边固定 2，**渲染后的实际描边 = size / 12**（16px → 1.33px、24px → 2px）。
- **图形来源有两级**：`scripts/icon-source.mjs` 先读 `src/icons/custom/<name>.svg`（自绘，实心版 `<name>-filled.svg`），取不到再回落 `node_modules/@tabler/icons`。`icons:build` 与 `icons:picker` 共用这一份实现，避免两边漏图标。
- **双色契约**：自绘节点里写 `fill="var(--icon-accent)"` 即为第二色层；`global.css` 把 `--icon-accent` 定义为 `color-mix(in srgb, currentColor 38%, transparent)`（在**使用它的元素**上求值，因此亮暗主题、主色按钮反白、深色画布全自动成立）。`<Icon accent="color-warning-solid">` 只做局部覆盖，值只认语义变量名。第二色层必须落在**挖空的孔**里，叠在实心上会因同色合成而不可见（D-113）。
- 低代码平台通过 `src/低代码平台/icons.tsx` 转发；数据底座直接 `import { Icon } from '../../低代码平台/icons'`；设计稿专属插图/图标放 `src/低代码平台/assets/banner/`，**不登记到图标库**。

## 弹窗与状态（数据底座）

- 数据底座复用低代码平台的弹窗壳件（`Modal` / `Dialog` / `SectionCard` / `EmptyState` / `Labelled` / `ReadField` / `Switch`），因此 `DataBaseApp.tsx` 必须引入 `../低代码平台/styles/lowcode.css`。
- 状态集中在 `context.tsx`（`useDataBase()`），持久化键 `jtb-data-base-v1`；种子来自 `seed.ts`，清空 `localStorage` 即恢复。
- 连接测试为四段模拟（网络连通 → 身份认证 → 数据库可用 → Schema 读取）：密码错误止于认证，源无表止于 Schema；读取表结构要求「已连通」。
- 弹窗统一居中（用户于 2026-05 确认），不再使用原型里的右侧抽屉。
- 新增图标：加节点 + 加分类 + 图标规范页自动统计展示。

## 弹窗体系（低代码平台）

- 页面级子路由已移除，全部二级界面用居中弹窗：`.lc-dialog.is-sm/md/lg/xl/2xl`。
- `2xl` = 95vw × 95vh，用于「应用设计」「页面设计」；其余按内容分级限宽。
- 通用壳件：`ui.tsx` 的 `Dialog`（`drw-head` / `drw-body` / `drw-foot`）与 `Modal`（`mdl-head` / `mdl-body` / `mdl-foot`）。
- 设计 / 管理类弹窗的框架规则见 `.ai/DECISIONS.md` D-009 ~ D-012。

## 状态与持久化（低代码平台）

- 应用数据存 `localStorage`（`LowCodeApp.tsx` 的 `STORAGE_KEY`）：`{ apps, operatorId, installedMarketIds, market }`。
- 设计弹窗打开时复制一份**草稿**，改动先落草稿；关闭时提示「继续编辑 / 放弃修改 / 保存并关闭」，保存才写回工作空间（`DECISIONS.md` D-005）。
- 清空 `localStorage` 可恢复种子数据（`data.ts` 的 `SEED_APPS` / `market.ts` 种子）。

## 构建与运行

| 用途 | 命令 | 产物 / 说明 |
| --- | --- | --- |
| 本地开发 | `npm run dev` | Vite，默认 5173（可 `-- --host 127.0.0.1 --port 5181`） |
| 类型检查 | `npx tsc --noEmit` | `strict` + `noUnusedLocals` + `noUnusedParameters` |
| 构建 | `npm run build` | `tsc --noEmit` + `vite build --base=./` → `dist/` |
| 单文件 | `npm run build:file` | 内联 CSS/JS → 根目录 `交通帮中台设计规范.html`，同步 `.deploy_spec/index.html` |
| 预览 | `npm run preview` | 预览 `dist/` |
| 知识库 | `npm run spec:obsidian` | 从当前 CSS 重新生成 Obsidian 29 篇 |

- `vite.config.ts`：`assetsInlineLimit: 512KB`（图片内联，保证单文件用 `file://` 打开不丢资源）、`emptyOutDir: true`、别名 `@ → src`。
- Windows PowerShell 下 `npm` 可能被策略拦截，用 `npm.cmd run <script>`；`npm.cmd ... 2>&1 | Select-Object` 捕获 stderr 时退出码可能显示 1，需看输出是否 `✓ built`。

## 组件样式导出包（已删除，2026-12-02）

- 旧方案：根目录 `中台规范-Vue复用包/`（只给 `tokens.css` / `design-system.css` / sprite / DOM 契约文档，不给组件代码），由 `npm run ds:export`（`scripts/export-design-system.mjs`）生成。
- 删除原因：脚本按**行号**切片（`global.css` 1–429 行、`pages.css` 2031–7751 + 8754–11063），源文件一变长产物就截断——实测 `tokens.css` 大括号不闭合、暗色块只到一半，`design-system.css` 比真源少 17 个类。它同时与 `packages/ds-vue` 形成两套并行交付通道，容易让人（和 AI）用错。
- 现状：目录、脚本、`ds:export` 脚本项、`README.md` 的介绍段一并移除。给 Vue 项目的**唯一**通道是组件包 `packages/ds-vue`（源码直出）+ `@jiaotongbang/ds-vue/styles`，见 `README.md`「给其他技术栈复用」与 `.github/skills/README.md`。
- 知识库侧不再引用它；Token 与类名索引改由 `npm run skills:build` 从真源**按块解析**生成（`scripts/build-skill-tokens.mjs` / `build-skill-classes.mjs`）。

## Vue 版演示站（`vue/`，独立交付）

- 定位：`@jiaotongbang/ds-vue` 的组件演示站（83 页），信息架构与 React 规范站一致；左侧目录 `vue/src/data/nav.ts` 由 `scripts/build-vue-nav.mjs` 从 `src/components/AppLayout.tsx` 的 `NAV_GROUPS` 生成，**不要手改**。
- 命令：`npm run dev:vue`（5180）/ `npm run build:vue`（`vue-tsc --noEmit` + `vite build` → 内联成 `vue-组件库/index.html`，`file://` 可直接打开）。
- 别名：`vue/vite.config.ts` 同时提供 `@ds-vue` 与 `@jiaotongbang/ds-vue`（以及两者的 `/styles`）→ `packages/ds-vue` 源码；tsconfig 的 `paths` 同步（`tsconfig.examples.json` 里也有一份，见 D-137）。
- `vue/src/examples/`：业务示例页（如 `RouteListPage.vue` 线路管理）。路由登记在 `vue/src/router.ts` 的 `exampleRoutes`，**不进左侧目录**——目录是规范站结构，业务示例只能深链访问。

## Agent Skills 知识库（`.github/skills/`，2026-12-02）

- 定位：给「要按本规范写 Vue 页面 / 改 `packages/ds-vue`」的 AI 用的知识库，4 个 skill（`tb-ds-tokens` / `tb-ds-components` / `tb-ds-pages` / `tb-ds-authoring`）。**只覆盖 Vue 侧**，React 侧仍走 `.ai/design-system-index/`。接入说明见 `.github/skills/README.md`。
- 目录：每个 skill 自带 `references/tb-ds/v1/`（一层深，便于整目录拷到别的仓库）；`tb-ds-pages/examples/` 是 7 个可编译页面样例。
- 生成器：`scripts/build-skill-{tokens,index,icons,classes,patterns}.mjs`，由 `npm run skills:build` 串起来；产物**不手改**，唯一例外是 `components/<name>.md` 里 `<!-- MANUAL:START/END -->` 包住的「反模式」段。
- 校验：`scripts/verify-skill.mjs` 8 条断言（组件名 / 类名 / 变量 / 图标 / 引用路径 / frontmatter / 行数 / **源码指纹**）；`scripts/verify-skill-examples.mjs` 校验页面样例 + 任意目录（`npm run skills:check-page -- --dir <dir>`）。
- 新鲜度：产物写 `> 源码指纹：sha1:xxxx`（JSON 里 `sourceHash`），由 `scripts/lib/skill-fingerprint.mjs` 与生成器共用。**不用 mtime**——git checkout / 复制会改 mtime 但内容不变。
- 跨工具：VS Code Copilot 读 `.github/skills`（已实测可发现）；Claude Code 读 `.claude/skills`，本仓库用 Windows 目录联接指过去（`npm run skills:link`，`.claude/skills` 已 gitignore）；Cursor / Codex 的 skills 目录**未核实**，只靠根 `AGENTS.md` 的桥接段引导。

## 发布流程

1. `npm run build:file` 同时更新根目录单文件与 `.deploy_spec/index.html`。
2. **只能发布 `.deploy_spec/` 目录**（`entryHtml: index.html`）。项目根目录的 `index.html` 是 Vite 开发模板（引用 `/src/main.tsx`），静态托管会白屏。
3. 已注册应用 `wbapp_BO2mx41CjmlIR3T64dyecN`（域名前缀 `jtbztgf`）；分享链接需带 `?sharecode=`。

## Obsidian 知识库

- 输出目录：`D:\BaiduSyncdisk\OSD_0826\XD\中台设计规范`（可用 `JTB_VAULT` 覆盖）。
- 生成器：`scripts/obsidian-spec/`（`gen.mjs` 解析 CSS → `specs-a/b/c.mjs` 定义 29 篇结构与摘录规则 → `run.mjs` 落盘）。
- 每篇包含：frontmatter（title / tags / source / route）+ 结构（可直接拷贝的 HTML）+ 规格与可选值 + 使用规则 + 类名速查 + **CSS 源码原文（1:1 引用）**。
- 规范改动后必须重跑，否则知识库与实现脱节。

## 数据底座平台（独立站，2026-11-24）

```
data-platform.html                     入口（照 studio.html）
src/data-platform/main.tsx             挂载：global.css + pages.css + dataPlatform.css + DataProvider + HashRouter
src/数据底座平台界面/
  DataPlatformApp.tsx                  外壳：中台顶栏 + 平台入口切换 + 分组左侧菜单 + 路由表（#/data/* + #/iam/*）
  icons.tsx                            转发 src/低代码平台/icons（图标唯一来源）
  styles/dataPlatform.css              骨架样式，前缀 dp-（含弹窗高度锁定覆盖 .dp-shell .mdl）
  data/types.ts                        领域类型（字段名沿用原型 n/st/t）
  data/seed/dataSeed.ts                原型数据域初始态（脚本生成）
  data/seed/iamSeed.ts                 原型身份域初始态（脚本生成）
  data/seed/fixtureSeed.ts
  data/store.tsx                       AppState + localStorage(dp:state:v3) + audit
  data/selectors.ts                    派生统计（工作台 6 卡、待办、资产概况、质量评估与总览、任务端点）
  data/flowMeta.ts                     17 类编排节点元数据与默认配置
  components/ui.tsx                    PageHead / Card / Note / Status / Field / KeyValue / TabPanels / Section
  pages/data/*.tsx                     工作台 / 数据源 / 集成 / 编排 / 数据集 / 质量 / 语义 / 服务 / 级联
  pages/data/flow/*.tsx                节点配置面板、字段推导
  pages/iam/*.tsx                      身份 13 页 + shared.tsx（ScopeBar / 权限码映射 / 组织树）
scripts/build-data-platform.mjs        单文件构建 → 数据底座平台界面/index.html
```

- 构建：`npm run build:data`（先 `tsc --noEmit`，再 vite 单入口 inlineDynamicImports，内联 CSS/JS）。
- 数据流：原型初始态 → seed → `DataProvider`（内存 + localStorage）→ 选择器派生 → 页面。
- 页面不写死计数：所有数字从 `selectors` 派生，改一处数据全站同步。

## 大屏 → Figma 交付物（2026-11-25）

```
figma-export/
  spec.mjs                     规格唯一来源：TOKEN（deepblue 主题 + 字号/间距/圆角）+ HEADER + DATA + PANELS + MAP_VALUES
  build-figma-export.mjs       node 脚本，一次产出三份文件
  plugin/logic.js              Figma 插件逻辑模板（变量 / 文本样式 / 原生文本 / 面板 Frame）
  plugin/manifest.json         本地开发插件清单
  plugin/code.js               生成物：SPEC JSON + logic.js（勿手改）
  dist/screen-spec.json        生成物：图层清单（面板框 / 图表件 SVG / 原生文本坐标）
  区县交通安全监管大屏.svg       生成物：整幅设计稿，分层命名
  README.md                    两种用法（本地插件 / 拖 SVG）与规范化口径
```

- 触发场景：把 `studio.html#/design/pages?app=district-screen` 的大屏产出到 Figma 画板（`Fs7zc9wPDVBKm52SlUxIQI` / node `3069:4118`）。
- 为什么不走 Figma MCP：Starter 计划额度耗尽，`use_figma` 直接报限额；限额在账号计划层，桌面版也不解除，但桌面版能跑本地插件（Plugin API，不耗 MCP 额度）。
- 落地方式（2026-11-25 已跑通）：Computer Use 操作 Figma 桌面版 → `Ctrl+K` 搜 `Import plugin from manifest…` 导入 `plugin/manifest.json` → 再搜插件名运行。画板 `Fs7zc9wPDVBKm52SlUxIQI` 的「低代码大屏设计」内已生成可编辑大屏。
- 视觉校验：Figma 的 `Export → PNG`（会弹独立的「另存为」窗口，文件名可填绝对路径），本地看图比 `getScreenshot` 可靠。
- 生成方式：`node figma-export/build-figma-export.mjs`。改坐标/色值/数据只改 `spec.mjs`；改绘制改 builder；改 Figma 侧结构改 `plugin/logic.js`。
- 地图数据源仍是 `src/低代码平台界面/screen/geo/chengdu.json`，不另存副本。
