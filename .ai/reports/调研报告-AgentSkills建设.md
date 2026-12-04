# 调研报告 · 交通帮中台 Agent Skills 建设（前期）

> **后续变更（2026-12-02，晚于本报告）**：
> 1. `中台规范-Vue复用包/` 及其生成器 `scripts/export-design-system.mjs`、`npm run ds:export` 已**整体删除**（用户认定其为遗留不可用方案，见 `D-133`）。报告中所有关于该包的描述仅作历史证据保留，**不再构成任何建议**；原 §5.3「缺陷 A」与附录 A-3「修 `TOKEN_RANGE` 行号截取」一并作废。
> 2. `Menu` 已补进 barrel（`index.ts`），barrel 组件 82 → **83**、props 485 → **493**（`D-134`）。知识库里 `Menu` 现按正常组件处理。


- 调研时间：2026-12-02
- 调研范围：**仅本仓库**（`1019交通帮中台`）= 设计规范站（React）+ 自研 Vue 组件库 `packages/ds-vue` + CSS 复用包 + Obsidian/索引类知识库
- 明确**不在**本次范围：业务端 `form-engine-ui`（Element Plus / Avue / Pinia / Axios / UnoCSS 那一套）。原因见 §4.2 与附录 A-1。
- 本阶段只做调研、读取、分析、计划；**未修改任何现有源码、规范、配置**，只新增本报告文件。
- 结论标注约定：`[实测]` = 本次从文件/构建产物读到；`[文档]` = 仅来自仓库内文档描述，未做代码核实；`待确认` = 无法从现有资料判定。

---

## 0. 结论速览（先看这 8 条）

1. `[实测]` 自研 Vue 组件库实际规模比之前口径更大：`packages/ds-vue/src/components/` 有 **86 个 SFC**，`src/index.ts` 导出 **82 个组件**（含 `Icon`）+ **21 个函数/常量** + **48 个类型**；另有 4 个内部件（`OverlayShell` / `TreeNodes` / `MessageViewport` / `NotificationViewport`）不对外导出。
2. `[实测]` **没有任何一处代码级 API 文档**。规范站按 `AGENTS.md` 规定「不展示组件 API / Props 表 / 代码片段」，`.ai/design-system-index/components.md` 只覆盖 **React** 侧（自述「39 个组件规范页」），Vue 侧 505 个 props 目前**只存在于 `.vue` 源码里**。这是 Skills 建设最大的缺口。
3. `[实测]` Design Tokens 有**一个真源**（`src/styles/global.css` 的 `:root` = **234 个**亮色变量；`:root[data-theme='dark']` = **119 个**暗色覆盖），但有 **5 处派生副本**，其中 2 处已经**过期/损坏**：
   - `中台规范-Vue复用包/tokens.css`：由脚本**硬编码截取 `global.css` 第 1–429 行**生成，而暗色块从第 360 行开始、到第 429 行**还没结束** → 生成的 CSS **大括号不闭合**（3 个 `{` / 2 个 `}`），暗色变量被截断。
   - `中台规范-Vue复用包/design-system.css`：347 个 `ds-*` 类，源文件 `src/styles/pages.css` 已有 **364** 个 → 落后 6 天。
4. `[实测]` 规范/索引类知识库普遍**过期**：`manifest.md` 记 178 个 Token / 39 个组件 / 49 个规范页，实际是 234 / 82 / 84；`patterns.md` 上次更新 2026-11-18，`tokens.md` 2026-11-26，都早于 `pages.css`(12-02)。
5. `[实测]` Vue 站存在 **5 条占位路由**：`/charts/bar|line|pie|scatter|gauge-radar` 在侧栏可见，但路由落到 `UnavailablePage`（页面写「Vue 版尚未接入」）。而首页文案写「83 个页面全部接入，没有占位页」——口径不一致（83 是 registry 条数，侧栏共 88 条）。
6. `[实测]` `packages/ds-vue` **不发构建产物**：`exports["."]` 直接指向 `./src/index.ts`，消费方必须自己编译 TS/Vue；且 `RichText.vue` 用了 6 个 `@tiptap/*` 包，但 `packages/ds-vue/package.json` **没有声明**这些依赖（只有 `@visactor/vchart`）。目标项目装上这个包后，只要 import 到 `RichText` 就会解析失败。
7. `[实测 + 外部源码]` Vercel 参考项目**不是一个能跑的工具**，而是「6 个阶段提示词 + 3 个 bash 校验脚本 + 一份手工示例产物」：输入是**设计系统源码仓库**（读 TS 接口、`package.json` exports、barrel 文件），输出是 `skills/{ds}/SKILL.md` + `references/{ds}/v{N}/{platform}/components/{name}/api.md` 的 hub-and-spoke 目录。真正的「生成」全靠 agent 按提示词写，**质量依赖它的机械校验脚本**（`verify-skills.sh` 5 项检查）。
8. 推荐：**多 Skill + 一个共享知识库**（不是一个大 Skill）。理由与拆分方式见 §9 / §10；最关键的工程前提是**先把「组件与 Token 索引」变成可再生成产物**（§13），否则任何 Skill 都会在两周内过期。

---

## 1. 当前项目技术架构（实测）

### 1.1 仓库定位

`[实测]` 根 `package.json`：`name = jiaotongbang-design-system`，`private`，`type: module`，**依赖主体系是 React 19 + Vite 5.4 + TS 5.5**，用 **npm**（存在 `package-lock.json`）。`pnpm-workspace.yaml` 存在，但注释写明「本仓库自身仍用 npm 开发，这个文件只为让 pnpm 认得包结构」：

```yaml
packages:
  - 'packages/*'
  - 'vue'
```

`[实测]` 三块可交付物：

| 交付物 | 物理位置 | 技术形态 |
| --- | --- | --- |
| 规范站（React） | `src/` → 根 `交通帮中台设计规范.html` | React 19 + react-router + Vite，单文件产物约 10.8 MB |
| 自研 Vue 组件库 | `packages/ds-vue/` | Vue 3.4 SFC + TS，**源码直出**（无构建） |
| Vue 版规范站/演示站 | `vue/` → `vue-组件库/index.html` | Vue 3.4 + vue-router 4 + Vite 5.2，单文件约 3.4 MB |
| CSS 复用包（无组件代码） | `中台规范-Vue复用包/` | `tokens.css` + `design-system.css` + sprite + DOM 契约文档 |
| 其它平台壳 | `src/低代码平台/`、`src/数据底座/`、`低代码平台界面/` 等 | React，规范站的示范应用 |

### 1.2 版本核实（与《前端技术栈.md》的对照）

`[实测]` 本仓库实际（`vue/package.json` + 根 `package.json`）：

| 项 | 本仓库实测 | 《前端技术栈.md》描述的业务端 | 是否一致 |
| --- | --- | --- | --- |
| Vue | `^3.4.27` | `^3.4.27` | ✅ |
| TypeScript | `~5.2.2`（devDep）+ 根 `^5.5.4` | `5.2.2` | ⚠️ 两套（根站 5.5 / Vue 站 5.2） |
| Vite | `^5.2.12`（Vue 站）/ `^5.4.2`（根站） | `5.2.12` | ⚠️ 同上 |
| vue-router | `^4.3.2` | `^4.3.2` | ✅ |
| 包管理 | **npm**（`package-lock.json`） | **pnpm ≥ 8.6.0** | ❌ 不同 |
| Element Plus | **无** | `^2.9.0` | ❌ 本仓库没有 |
| Avue | **无** | `@smallwei/avue@3.6.1` | ❌ 本仓库没有 |
| Pinia / Axios / UnoCSS / SCSS 全局注入 | **无**（`sass` 仅在 devDependencies，无 `.scss` 源文件） | 有 | ❌ 本仓库没有 |
| 图表 | `@visactor/vchart ^2.2.2` | `echarts ^5.4.3` + vchart | ⚠️ 只有 vchart |

`[实测]` 明确证据：三个 manifest（根、`packages/ds-vue`、`vue`）里 `element-plus` / `avue` / `pinia` / `axios` / `unocss` **均无匹配**。

> 结论：**Agent Skills 的「落地工程」和「知识来源」不是同一个仓库**。本仓库是知识与组件源；业务端是使用方。这一点直接决定了 §12（跨工具兼容）与 §13（维护）的设计。

### 1.3 工程化脚本（可复用的自动化底座）

`[实测]` 根 `package.json` 已有 13 个脚本，其中与 Skills 建设强相关的：

| 脚本 | 作用 | 对 Skills 的价值 |
| --- | --- | --- |
| `vue:css` → `scripts/build-vue-css.mjs` | 从 `src/styles/pages.css` 按 `OWNED_PREFIXES` 抽样式，产出 `packages/ds-vue/styles/ds-vue.css` 与 `vue/src/styles/pages.css` | 已是「样式→组件库」的单向同步器，可扩展为「样式→Token/类名索引」 |
| `vue:check` → `scripts/check-vue-css.mjs` | 扫 React tsx + Vue SFC，校验「用到的中台类名在 pages.css 里有样式、且已抽进 ds-vue.css」；本次输出 `✓ 组件用到的 557 个中台类名…` | **现成的「Skill 里写的类名是否真实存在」校验器**原型 |
| `vue:icons` / `icons:check` / `icons:picker` | 图标数据生成与校验 | 图标清单类知识可直接复用 |
| `vue:nav` → `scripts/build-vue-nav.mjs` | 从 React `AppLayout.tsx` 的 `NAV_GROUPS` 生成 `vue/src/data/nav.ts` | **现成的「目录结构单一真源 + 派生」范例**，可照搬给 Skill 索引 |
| `ds:export` → `scripts/export-design-system.mjs` | 生成 `中台规范-Vue复用包/` | 见 §5.3 的缺陷 |
| `spec:obsidian` | 同步 Obsidian 知识库 | 说明本项目已有「规范多端同步」的传统 |

---

## 2. Vue 组件库资产清单

### 2.1 规模（全量扫描，非抽样）

`[实测]` 扫描方式：脚本遍历 `packages/ds-vue/src/**/*.vue`（共 **87** 个，含 `icons/Icon.vue`），逐文件解析 `<script setup>` 的 `defineProps` / `withDefaults` / `defineEmits` / `defineSlots` / `defineModel` / `defineExpose`，并解析模板里对其它 `ds` 组件的引用。

| 指标 | 数值 | 说明 |
| --- | --- | --- |
| SFC 总数 | 87 | `src/components/` 86 + `src/icons/Icon.vue` 1 |
| `index.ts` 导出的组件 | **82** | 含 `Icon`；另 4 个内部件不导出 |
| 导出的函数/常量 | 21 | `buttonClass` / `validateForm` / `message` / `notification` / `chartPalette` / `initTabsIndicator` / `syncScrollEdges` / 图标工具 7 个等 |
| 导出的类型 | 48 | `DataColumn` / `SelectOption` / `TreeNodeData` / `ChartType` / `FormRule` … |
| props 总数 | **505** | 全部带 TS 类型；`withDefaults` 提供默认值 |
| 有 `defineEmits` 的组件 | 39 | 其余靠 `v-model`（`defineModel`） |
| 有具名插槽的组件 | 12 | 另有大量组件使用默认插槽（脚本只统计具名） |
| 用 `defineExpose` 的组件 | **0** | **没有任何 ref 命令式 API**，交互只能通过 props/v-model/emits |
| 用 `Teleport` 的组件 | 10 | 浮层类：Select/Dropdown/Dialog 系/Date 系/Tooltip/Popover/IconPicker/ColorPicker/AutoComplete/Image |

### 2.2 组件分层（实测的封装/组合关系）

`[实测]` 从模板引用关系还原（`A -> B` 表示 A 的模板里用了 B）：

```
Alert            -> StatusIcon
CheckboxGroup    -> Checkbox
RadioGroup       -> Radio
DataTable        -> Empty, DataPager
Pagination       -> Select
Drawer           -> OverlayShell
Modal            -> OverlayShell, Button, Spinner
Popconfirm       -> Button
Upload           -> Progress
TreeSelect       -> Input, Tree
Tree             -> TreeNodes (递归)
Chart            -> Empty
MessageViewport  -> StatusIcon
NotificationViewport -> StatusIcon
DateRangePicker / DateTimePicker / TimePicker / TimeRangePicker -> Button
```

`[实测]` 结论：
- **存在组合关系，几乎没有继承**。没有 mixin 层、没有基类；共享逻辑走 `composables/`（`floating.ts` 浮层定位、`useFixedPanel.ts`、`useClosingTransition.ts`）与工具文件（`buttonClass.ts`、`treeData.ts`、`dateShared.ts`、`colorUtils.ts`、`formRules.ts`、`messageStore.ts`）。
- **CSS 是唯一的样式实现层**：组件 SFC 内几乎不写样式，全部依赖 `ds-*` 类（`ds-vue.css` 219.5 KB / 364 个 `ds-*` 类）。这意味着 **Skill 必须同时教「用哪个组件」和「类名前缀的所有权」**，否则会出现「手写 `<button class="ds-btn">`」这类假一致。

### 2.3 目录与文件规模（前 15 大组件）

`[实测]` 体积最大的组件（KB / 行数）说明复杂度分布：

| 组件 | KB | 说明 |
| --- | --- | --- |
| `Select.vue` | 12.9 | 浮层 + 键盘 + 多选 |
| `ColorPicker.vue` | 12.4 | 饱和度面 + 色相 + 透明度 + 预设 |
| `DataTable.vue` | 10.3 | 固定列 / 内建分页（含 `DataPager`） |
| `RichText.vue` | 10.0 | Tiptap 封装 |
| `DateTimePicker.vue` | 9.2 | 日期 + 时间双面板 |
| `Dropdown.vue` | 8.6 | 面板定位 + 快捷键 |
| `DateRangePicker.vue` | 8.3 | 双月面板 |
| `TimePicker.vue` / `TimeRangePicker.vue` | 7.9 / 7.5 | 时间面板复用 |
| `Menu.vue` | 6.9 | `plain`/`icon`/`tree` 三形态 |
| `DatePicker.vue` | 6.9 | |
| `IconPicker.vue` | 5.4 | 宫格 + 搜索 |
| `AutoComplete.vue` | 5.2 | |
| `TreeSelect.vue` | 4.8 | 组合 `Tree` + `Input` |
| `Pagination.vue` | 4.6 | 完整分页 |
| `TreeNodes.vue` | 4.5 | 递归渲染（Vue 模板不能自递归的产物） |

---

## 3. 组件分类与数量统计

`[实测]` 分类口径取自 `vue/src/data/nav.ts`（由 `scripts/build-vue-nav.mjs` 从 React `AppLayout.tsx` 的 `NAV_GROUPS` 生成，因此**与规范站目录同源**）：

| 分类 | 目录条目数 | 代表组件 |
| --- | --- | --- |
| 通用 general | 5 | Button / ButtonGroup / Icon / Link / Text·Title·Paragraph |
| 布局 layout | 4 | Divider / Row·Col / Layout·Sider / Space |
| 数据展示 data | 22 | Card / DataTable / DataPager / Tag / Badge / Avatar / Descriptions / Progress / Empty / Spinner / Skeleton / Tooltip / Popover / Tree / List / Timeline / Statistic / StatCard / Calendar / Image / Carousel / Comment / Watermark / Collapse |
| 数据输入 data-input | 25 | Input / Textarea / InputNumber / Select / TreeSelect / AutoComplete / InputTag / Date 系 5 / Rate / VerificationCode / Mentions / Switch / Slider / Radio·RadioGroup / Checkbox·CheckboxGroup / Cascader / IconPicker / ColorPicker / Transfer / Upload / Form·FormItem / RichText |
| 导航 navigation | 9 | Tabs / Breadcrumb / Steps / Pagination / Menu / Anchor / Affix·BackTop / ResizeBox / Dropdown |
| 反馈 feedback | 7 | Alert / message / notification / Popconfirm / Result / Drawer / Modal |
| 图表 charts | 6 条目 / 1 组件 | `Chart` 单组件 + 9 种图形（bar/line/pie/scatter/gauge/radar…） |
| 颜色 | 3 | 主题色 / 中性色 / 功能色 |
| 设计变量 | 6 | 颜色 / 字体 / 尺寸与间距 / 层级与动效 / 边框与圆角 / 阴影 |

`[实测]` **分类口径的两个坑**（Skill 设计必须处理）：
1. 目录条目数（72 个组件页）≠ 导出组件数（82）≠ 侧栏总条目（88）。差额来自：16 个「子组件」在父页演示（`Text`/`Title`/`Paragraph` 在「文字排版」页；`Row`/`Col` 在「栅格」页；`DataTable` 在「表格」页；`CheckboxGroup` 在「复选框」页…）。
2. 有 2 个导出组件**在任何演示页都没出现过**：`DataPager`（只在 `DataTable.vue` 内部用）、`StatusIcon`（只在 `Alert`/`message`/`notification` 内部用）。写 Skill 时若按「目录页」建索引，这 2 个会直接丢失。

### 3.1 成熟度判定（可给 AI 直接用 vs 需要先补文档）

`[实测]` 判据（全部来自源码，不看命名）：

| 级别 | 判据 | 组件 |
| --- | --- | --- |
| A · 可直接用（有独立页 + 有示例 + 类型完整 + 交互闭环） | 有独立演示页、props 带类型与默认值、演示里覆盖了状态/尺寸/禁用 | 约 55 个，例如 Button、Input、Select、DataTable、Modal、Drawer、Tabs、Pagination、Date 系 5、Tree、TreeSelect、Cascader、Upload、Transfer、RichText、Menu、Steps、Result、Alert、message、notification |
| B · 能用但文档薄（页面演示少 / 只演示一种形态） | 有页但示例覆盖窄 | `Comment`、`Watermark`、`Carousel`、`ResizeBox`、`Anchor`、`Affix`、`VerificationCode`、`Mentions`、`InputTag`、`Rate`、`Slider`、`Skeleton`、`Skeleton`、`Statistic`、`StatCard`、`Timeline`、`List`、`Calendar` |
| C · 无独立文档（靠父页） | 无独立页 | `ButtonGroup`、`Text`、`Title`、`Paragraph`、`Spinner`、`Textarea`、`CheckboxGroup`、`RadioGroup`、`FormItem`、`DataTable`、`Row`、`Col`、`Sider`、`BackTop`、`StatusIcon`、`DataPager` |
| D · 待补 | 有页但是占位 | `/charts/bar|line|pie|scatter|gauge-radar` 5 条（Vue 版未接入） |

> 说明：A/B 的边界是**我的主观划分**（依据是演示页里出现的形态数量），源码里没有「成熟度」字段。若需要硬指标，建议改为「页内出现的状态组合数」由脚本统计（见 §13）。

---

## 4. Element Plus / Avue / 自研组件 关系分析

### 4.1 本仓库内可确证的部分

`[实测]` 本仓库**完全不含** Element Plus / Avue。因此在本仓库范围内，三者关系只有一条可确证：

- 自研组件 = `ds-vue`（82 导出）+ `ds-vue.css`（364 类）+ 语义变量（234 亮 / 119 暗）。**没有第三方 UI 库参与**，不存在「Element Plus 之上再包一层」的实现。

### 4.2 为什么不能就地分析业务端（明确说明需要什么）

`[文档]` `C:\Users\SSS\Desktop\前端技术栈.md` 描述业务端是 `form-engine-ui` + `packages/*` 的 pnpm monorepo，UI 为 Element Plus + Avue，另有大屏子工程 `goview`（Naive UI）。这份文档能提供的只有**选型清单**，无法支撑以下判断（这些都需要读业务端源码）：

1. Avue 到底承担哪些页面（`avue-crud` 列表？`avue-form` 配置面板？），自研组件是否已被业务端真实引用；
2. Element Plus 的哪些能力被「改写/覆盖」（如全局 `ElConfigProvider`、主题变量覆盖、`unplugin-element-plus` 样式注入顺序）；
3. 业务端是否存在**自研 vs EP 的功能重叠**（例如自研 `DataTable` 与 `el-table`、自研 `Select` 与 `el-select` 同时存在时该用哪个）；
4. 业务端能否直接吃 `@jiaotongbang/ds-vue`（别名、`optimizeDeps`、CSS 引入顺序、peer 依赖）；
5. 真实页面写法（列表页/表单弹窗/详情页/看板）——这是「页面生成」类 Skill 的模板来源。

**最低限度所需资料（按性价比排序，任选其一即可推进 80%）**：

| 方案 | 需要的文件 | 能解锁的分析 |
| --- | --- | --- |
| ① 只读路径 | 仓库根目录绝对路径 | 全部 |
| ② 三个文本 | `form-engine-ui/package.json`、`pnpm-workspace.yaml`、`src/views` 两层目录树 | §4.1 的 1/2/4 项；分类盘点 |
| ③ 三个代表文件 | 一个 `avue-crud` 列表页、一个含 `el-dialog` + 表单的页面、一个详情/看板页的 `.vue` 源码 | 「页面生成」模板 + EP/Avue/自研的真实混用方式 |

> 这三种方案都不会把整仓暴露给分析，也不违反「不扫描无关目录」的约束。

### 4.3 在缺少业务端资料的前提下，仍可先定的规则框架

`[建议]` 以下优先级规则**由本仓库事实推导**，可在拿到业务端后微调，但现在就可以写进 Skill：

1. **中台自研优先**：凡是 `ds-vue` 有的控件（按钮、输入、选择、表格、弹窗、抽屉、页签、分页、标签、空态、加载、树、日期…），一律用 `ds-vue`，不允许 Element Plus 同名控件混用。
2. **EP 只做自研没有的**：例如 `el-color-picker` 之外的能力、`ElMessageBox` 的少数确认形态（自研有 `Modal`/`Popconfirm`，因此默认不用）、`el-upload` 的高级能力（自研 `Upload` 存在，默认用自研）。
3. **Avue 只做低代码/配置驱动**：`avue-crud` 只用于「元数据驱动」的通用 CRUD 场景；需要像素级贴合中台规范时，改用 `DataTable` + `Form` 手写。
4. **三者不得交叉嵌套皮肤**：不允许在 EP 组件上再套 `ds-` 类改外观（会造成两套变量打架）。

> 这 4 条是「规则草案」，需业务端源码验证后落定（见附录 A-1）。

---

## 5. Design Tokens 现状

### 5.1 真源与命名（实测）

`[实测]` **唯一真源**：`src/styles/global.css`
- `:root { … }`（第 1–359 行）：**234 个**变量（唯一名 234）
- `:root[data-theme='dark'] { … }`（第 360 行起）：**119 条**声明（另在 @media 里覆盖 1 条 `--sidebar-width`）

分组（按变量名前缀统计，亮色段）：

| 组 | 数量 | 例 |
| --- | --- | --- |
| `--color-*` | 263 条声明 | `--color-bg-1`、`--color-primary-solid`、`--color-tag-blue-bg` |
| `--shadow-*` | 22 | `--shadow-1/2/3`、`--shadow-hover`、`--shadow-special` |
| `--chart-*` | 16 | 图表主题色 |
| `--font-*` | 14 | 字号 / 行高 / 字重 |
| `--size-*` | 10 | 控件高度档 |
| `--space-*` | 8 | 4/8/12/16/24… |
| `--app-*` / `--sidebar-*` / `--topbar-*` / `--content-*` | 7 + 2 + 1 + 1 | 应用壳尺寸 |
| `--z-*` | 6 | 层级刻度 |
| `--radius-*` | 4 | 4 / 6 / 8 / 12 |
| `--breakpoint-*` | 4 | 640 / 900 / 1024 / 1279 |
| `--duration-*` / `--ease-*` | 4 + 3 | 动效 |

命名风格：`--{域}-{语义}-{状态/强度}`，如 `--color-primary-bg-hover`、`--color-danger-border-subtle`。**跨框架一致**：同一批变量被 React 站与 Vue 站共用。

### 5.2 结构化 Token 数据（供页面渲染，不是真源）

`[实测]` `src/data/variables.ts`（20.9 KB）定义 `TokenItem { token, name, value, usage }` 与 `TokenGroup`，按组给中文名、值与用途；`src/data/colors.ts`（16.1 KB）存 12 阶原始色板。二者被规范站的「设计变量」6 个页面消费。`packages/ds-vue/src/data/` 中**存在同名副本**（`variables.ts` 20.9 KB、`colors.ts` 16.1 KB），是 Vue 站为了让单文件构建不跨包引用而复制的 → **第 1 处重复定义**。

### 5.3 副本清单与一致性（关键风险）

`[实测]` 同一批 Token 在仓库里有 **5 份**：

| # | 位置 | 形态 | 生成方式 | 一致性 |
| --- | --- | --- | --- | --- |
| 1 | `src/styles/global.css` | CSS 真源 | 手写 | ✅ 真源（234 亮 / 119 暗） |
| 2 | `packages/ds-vue/src/data/variables.ts` + `colors.ts` | TS 数据 | 手工复制 | ⚠️ 与 #1 无自动校验 |
| 3 | `packages/ds-vue/styles/ds-vue.css` | 抽出的组件样式（含 `var()` 引用） | `npm run vue:css` | ✅ 有 `vue:check` 校验类名 |
| 4 | `中台规范-Vue复用包/tokens.css` | CSS 变量 | `npm run ds:export`，**按行号截取 1–429** | ❌ **截断损坏**（见下） |
| 5 | `中台规范-Vue复用包/design-system.css` | 组件样式 | 同上 | ⚠️ 347 类 vs 源 364 类（过期） |

**缺陷 A（阻断级）**：`scripts/export-design-system.mjs:23` `const TOKEN_RANGE = [1, 429]`，而 `global.css` 现在是 1521 行、暗色块从第 360 行开始，**第 429 行还在暗色块内部**。实测产物 `中台规范-Vue复用包/tokens.css`：`{` 3 个 / `}` 2 个，最后一行停在 `--color-tag-blue-border` → 任何按 `README` 接入的业务项目，**暗色主题都不完整**。

**缺陷 B**：`中台规范-Vue复用包/README.md` 自述「204 个语义变量 / 451 个类 / 252 图标 + 80 别名」，与当前实测（234 / 364 / 256）不符 —— 文档与产物一起过期。

**缺陷 C**：`_tokens` 无机器可读的单一导出（没有 `tokens.json`）。跨工具复用（Stylelint / UnoCSS / Figma / Skill）目前只能靠正则抠 CSS。

### 5.4 暗色模式

`[实测]` 单点开关：`<html data-theme="dark">`（`vue/src/utils/theme.ts` + 规范站同款）。暗色不重建色板，而是「彩色透明叠加 + 实色底不动」（`global.css:355-359` 注明）。**119 个覆盖**；另有 `--sidebar-width` 在 `@media (max-width:1024px)` 里改为 248px。

---

## 6. 设计规范完整度

### 6.1 已有的规范能力（实测/文档）

| 维度 | 覆盖情况 | 载体 |
| --- | --- | --- |
| 颜色 | ✅ 主题色 / 中性色 / 功能色 / 12 阶色板 | `src/pages/*ColorPage.tsx`、Vue 同名页 |
| 字体 | ✅ 字号 / 行高 / 字重 | 字体变量页 + `--font-*` |
| 间距 / 尺寸 | ✅ `--space-*`、`--size-*` | 尺寸与间距页 |
| 圆角 / 边框 | ✅ 4/6/8/12 | 边框与圆角页 |
| 阴影 | ✅ 6 档 | 阴影变量页 |
| 层级 / 动效 | ✅ `--z-*`、`--duration-*`、`--ease-*` | 层级与动效页 |
| 响应式断点 | ✅ 4 档 + 降级规则（4 列→2 列→1 列） | `GridPage.tsx`（React）；Vue 的栅格页有同内容 |
| 组件用法 | ✅ 每页固定「说明 → 效果展示 → 案例 → 注意事项」 | 84 个页面 |
| 页面骨架 | ✅ `.page` / `.card` / `.section-head` | `global.css` + 复用包 `components.md` |
| 交互规格 | ✅ 页签指示条 / 浮层定位 / 过渡 / 固定列投影 / 弹窗协议 | `中台规范-Vue复用包/behavior.md`（10.4 KB） |
| 页面模式 | ⚠️ 有但**过期且面向 React** | `.ai/design-system-index/patterns.md`（12 类，2026-11-18） |
| 后台样板 | ⚠️ 仅 React | `src/pages/AdminStylesPage.tsx` + `src/styles/admin-preview.css`（116.6 KB） |

### 6.2 缺失或不足（影响 AI 生成质量）

`[实测]` 未找到对应规范页面或文档：

1. **组件 API 规范**（Props/Emits/Slots 表）——按 `AGENTS.md` 是**有意不做**（规范站只讲外观/交互/用法，代码级说明放 `.ai/design-system-index/`），但那份索引只覆盖 React。
2. **无障碍（a11y）规范**：全仓 `无障碍|a11y` 仅 **3 处**命中（分散在组件页注意事项里），没有独立条目（焦点顺序、键盘可达、`aria-label` 必填规则、对比度要求）。
3. **文案/微文案规范**：按钮动词、空态文案、错误提示句式没有成文规则。
4. **表单排版细则**：标签宽度、必填星号、错误提示位置、栅格列数在表单里的落地——散落在 `FormPage`/`InputPage` 的注意事项里，未收敛成规则。
5. **表格细则**：列宽策略、固定列边界、行高密度、分页口径（`DataTable` 内建分页 vs `Pagination` 独立）没有并列对比说明。
6. **内容密度 / 信息层级**规范（一张卡里最多几个操作、表格最多几列）。
7. **Vue 侧页面模式**：`patterns.md` 里的 12 类模式全是 React 写法（`section className="card"`），Vue 的对应写法（`<section class="card">` + `demo-block`）没有成文。
8. **图表规范**：Vue 站 5 条图形子页是占位。

> 这些缺口不是「必须补齐才能做 Skill」，但决定了 **Skill 里必须显式写「不知道就回源码/回页面确认」的兜底**，否则模型会自己编。

---

## 7. 组件文档完整度

### 7.1 逐项核对结果（实测）

| 检查项 | 结果 |
| --- | --- |
| 页面文件数 | 84（含 `OverviewPage`、`UnavailablePage`） |
| 已注册路由 | 83（含首页 `/`） |
| 侧栏目录条目 | 88 → **5 条落到占位页**（`/charts/bar|line|pie|scatter|gauge-radar`） |
| 导出组件（82）中有独立页 | 66 |
| 导出组件仅在父页演示 | 14（`Text`/`Title`/`Paragraph`/`Textarea`/`Spinner`/`CheckboxGroup`/`RadioGroup`/`FormItem`/`DataTable`/`Row`/`Col`/`Sider`/`BackTop`/`ButtonGroup`） |
| 导出组件**完全无演示** | 2（`DataPager`、`StatusIcon`） |
| 页面里有 Props/API 表 | **0**（`AGENTS.md` 明令禁止） |
| `.ai/design-system-index` 覆盖 Vue | **0 处提及**（`Select-String 'Vue'` = 0 命中） |
| 文档与源码不一致（已确认） | `manifest.md` 178 Token（实 234）、39 组件（实 82）、49 页（实 84）；`patterns.md` 49 页 / 243 次 `section.card`；复用包 README 204 变量 / 451 类 / 252 图标 |

### 7.2 结论

- **「界面/交互/用法」文档：强**。84 页、每页四段结构、真实可交互演示，这是本仓库最大的资产，也是 Skill 里 `examples/` 的直接来源。
- **「代码级 API」文档：零**。505 个 props、39 组 emits、48 个类型，**只在源码里**。这是 Skill 建设必须先解决的**第一块基础设施**（见 §13 P1）。
- **「页面级组合」文档：弱且过期**，且没有 Vue 版。

---

## 8. Vercel 参考项目源码机制分析

> 来源：`vercel-labs/design-systems-to-agent-skills`，默认分支 `main`，HEAD `0e541bc`（2026-05-01）。**已逐个文件读取**（GitHub contents API），不是靠 README 推测。

### 8.1 它到底是什么

`[实测]` 仓库**没有** `package.json`、没有 lockfile、没有 CI、没有 CLI、没有测试。根目录只有 `.gitignore`、`LICENSE`、`README.md` 和四个目录：

```
commands/   # 7 个 markdown「提示词」，不是 skill
  1-interview.md  2-extract.md  2b-usage-analysis.md  3-prd.md
  4-generate.md   5-assets.md   port.md
docs/       # architecture / stages / output-structure / context-management / adapting
example/    # 一份手工造的完整示例产物（虚构的 acme-ui）
scripts/    # 3 个 bash：extract-asset-names.sh / generate-loop.sh / verify-skills.sh
```

即：**它是一套方法论 + 提示词 + 校验脚本**，不是一个能 `npm i` 的工具。

### 8.2 六个阶段（真实 I/O 契约）

`[实测]` 依据 `docs/stages.md` + 各 `commands/*.md`：

| 阶段 | 输入 | 产出（落 `context/{ds}/`） |
| --- | --- | --- |
| 1 Interview | 人 | `01-decisions.md`（6 类决策：Identity / Scope / Categories / Technical / Output structure / Environment） |
| 2 Extract | **设计系统源码仓库**（读 TS 接口、函数体、barrel、`package.json` exports） | `02-verified-facts/{component}.md`（固定 13 段：Import / TypeScript Interface / Props / Inherited Props / Type Restrictions / Responsive Props / Compound Components / Nesting Pattern / Tokens / Style Imports / Data Attributes / Behavioral Notes / **Uncertainties**） |
| 2b Usage（可选） | **消费方仓库** | 记录包装组件、被改的默认值、绕坑注释、transform 工具 |
| 3 PRD | 上面两者 | `03-closed-prd/`（5 份：file manifest、content structure、wave plan、success criteria、subagent template）「零未决问题」 |
| 4 Generate | PRD | `skills/{ds}/references/...`，分波：Wave1 基建 → Wave2 guides → Wave3 组件（**每批 8 个**，一批一 session） |
| 5 Assets | 源码里的 name 数组 / barrel / 目录 | `assets/{type}/{platform}/api.md` 目录 |
| 6 Verify | 生成结果 + verified-facts | `stage6-verification.md` |

`[实测]` 一条硬规则（`2-extract.md`）：**「If you can't find a prop's default value, write "unknown" — not a guess.」**

### 8.3 三个脚本的真实作用

| 脚本 | 真实行为 | 依赖 |
| --- | --- | --- |
| `verify-skills.sh` | **确定性校验 5 项**：①文件齐（`api.md` + `examples/`）②**import 路径与 `imports.md` 逐条 diff** ③结构段存在（`## Import`/`## Named Exports`/`## Anti-patterns`）④每个组件都出现在 `index.md` ⑤资产目录行数与事实一致 | `bash/grep/sed/awk` |
| `generate-loop.sh` | 批量跑 Stage 4：读进度文件 → 起**新的** agent 进程 → 扫描磁盘更新进度 → `git commit` | 外部 agent CLI（默认 `claude -p`） |
| `extract-asset-names.sh` | 从 name 数组抠名字 → `sort -u` → awk 转 PascalCase → 输出 markdown 行 | `grep/awk/sed` |

`[实测]` 已知问题：`sed -i ''` 是 macOS/BSD 语法，**GNU sed 会失败**；`generate-loop.sh` 默认 `--dangerously-skip-permissions`。

### 8.4 产物结构（hub-and-spoke）

`[实测]` 依据 `docs/output-structure.md`：

```
skills/{ds}/
├── SKILL.md                     # 枢纽：包名、快速开始、路由矩阵表
└── references/
    ├── guidelines/              # 与具体 DS 无关：a11y / performance / security
    └── {ds}/v{N}/               # 带版本命名空间
        ├── index.md             # 目录 + Top Mistakes 表
        ├── components.md        # 分类清单
        ├── guides/{tokens,imports}.md
        └── components/{name}/{platform}/api.md + examples/
```

单个 `api.md` 的固定结构：`## Import` / `## Named Exports` / `## Props` / `## TypeScript Interface` / `## Inherited Props` / `## Anti-patterns`（WRONG/CORRECT 成对）/ `## Related`。

`[实测]` 一个自相矛盾处：`docs/output-structure.md` 与 `4-generate.md` 都要求 SKILL.md **必须有 YAML frontmatter**，但仓库里唯一那份 `example/skills/acme-ui/SKILL.md`（1,488 B）**没有 frontmatter**。

### 8.5 Agent Skills 标准（agentskills.io）

> `agentskills.io` 从本机**连不上**（TCP 超时）。以下取自官方文档站的开源源仓库 `agentskills/agentskills`（Mintlify 文档源）+ Wayback 快照，两处文本一致。

`[实测]` 硬性约束：

| 项 | 规定 |
| --- | --- |
| 布局 | `skill-name/SKILL.md`（必需）+ `scripts/` `references/` `assets/`（可选） |
| `name` | ≤64 字符；仅 `a-z0-9-`；不得以连字符开头/结尾；**不得连续连字符**；**必须与父目录同名** |
| `description` | ≤1024 字符，非空，要写「做什么 + 何时用」；官方明确点名 `Helps with PDFs.` 是**反例** |
| 可选字段 | `license`、`compatibility`(≤500)、`metadata`(string→string，版本放这里，**标准本身没有 version 字段**)、`allowed-tools`(实验) |
| 渐进披露 | 元数据 ~100 tokens 常驻；`SKILL.md` 正文 **<5000 tokens / <500 行**；`references/` 按需加载 |
| 引用规则 | 相对路径、**一层深**（避免深链） |
| 校验工具 | `skills-ref validate ./my-skill`（Python，官方自称「demo 用途，不保证生产」） |

`[实测]` 目录位置（**仅这两个是核实过的**）：
- **Claude Code**：`.claude/skills/<name>/SKILL.md`（项目）、`~/.claude/skills/`（个人）、plugin、`--add-dir`。
- **GitHub Copilot**：`.github/skills`、`.claude/skills`、`.agents/skills`（项目）；`~/.copilot/skills`、`~/.agents/skills`（个人）；`.copilot/skills`（dotfiles 云会话）。
- **Cursor / Codex / Gemini CLI 等**：**UNVERIFIED**（未取到官方 skills 发现目录；Cursor 文档目前只讲 `.cursor/rules/*.mdc` 规则）。
- `AGENTS.md` **不属于** Agent Skills 规范。

### 8.6 可直接复用 vs 必须重做

| 机制 | 对 Vue 组件库 | 结论 |
| --- | --- | --- |
| hub-and-spoke 产物结构（SKILL.md + references + 版本命名空间） | 直接可用 | ✅ 复刻 |
| `api.md` 七段式（Import/Props/Interface/Anti-patterns…） | 直接可用，且正好补本仓库「零 API 文档」的缺口 | ✅ 复刻，字段按 Vue 改（Props/Emits/Slots/Expose） |
| `02-verified-facts` 的「写 unknown 不要猜」 | 直接可用 | ✅ 写进模板 |
| 分波 + 每批 8 个 + 一批一 session | 可用，但我们可做得更好：**用脚本抽取代替 LLM 读取**（见 §13） | 🔁 改造 |
| `verify-skills.sh` 的 5 项校验 | 思路照搬；实现换 Node（本仓库已有 `check-vue-css.mjs` 同款思路） | 🔁 换实现（Windows 无 bash 保证） |
| `generate-loop.sh`（起 claude 进程） | ❌ 不适用（Windows + 我们要用 DeepSeek API + VS Code） | ❌ 不复用 |
| Stage 1 交互式访谈（6 类决策） | 可简化：我们已有答案（包名、框架、目录） | 🔁 精简成一次确认 |
| Stage 2b 消费方扫描 | **有价值但需业务端仓库** | ⏸ 等 §4 资料 |

---

## 9. 单 Skill vs 多 Skill

### 9.1 对比

| 维度 | 方案一：一个大 Skill | 方案二：多个 Skill + 共享知识库 |
| --- | --- | --- |
| 触发精度 | ❌ 差。`description` 只有一个，无法同时命中「我要写个列表页」和「我要给 Tag 加个形态」 | ✅ 每个 skill 有独立 description，命中面窄而准 |
| 常驻上下文 | ❌ 要么元数据很泛，要么一激活就吃掉大段正文 | ✅ 各 skill 只带自己那部分 |
| 500 行硬约束 | ❌ 设计规范 + 82 组件 + 页面生成 + 组件开发，压不进 500 行 / 5000 tokens | ✅ 每块都能压进 |
| 维护成本 | ❌ 任一处变更都要改同一个大文件，冲突面大 | ✅ 改哪块动哪块（但**共享知识库必须单点**） |
| 一致性风险 | ✅ 只有一个文件，不会互相矛盾 | ⚠️ 需要「共享知识库唯一 + 校验器」兜住（这是唯一代价） |
| 跨工具兼容 | 相同 | 相同（都是目录 + SKILL.md） |
| 我们的规模 | 82 组件 / 234 Token / 84 页 —— **明显超出单 Skill 承载** | 匹配 |

### 9.2 建议

`[建议]` **方案二：4 个 Skill + 1 个共享知识库（namespace 版本化）**。划分依据是「任务形态不同、加载时机不同、失败方式不同」：

| Skill | 何时被激活 | 失败表现（决定必须独立的原因） |
| --- | --- | --- |
| `tb-ds-tokens` | 写样式 / 定颜色 / 问「用什么变量」 | 自造 `#RRGGBB`、自造 `--color-gray-500` |
| `tb-ds-components` | 选组件 / 查 props / 写一个控件 | 手写 `<button class="ds-btn">`、漏 teleport、事件名写错 |
| `tb-ds-pages` | 「做一个列表页 / 表单页 / 看板」 | 自己拼布局、漏空态/加载态、分页口径乱 |
| `tb-ds-authoring` | 「给组件库新增/改造一个组件」 | 绕过 `ds-` 类、在 SFC 里写内联样式、不加 `vue:check` |

> 不建议再拆细（例如「表单 Skill」「表格 Skill」）：组件之间交叉引用频繁（`TreeSelect`→`Tree`、`DataTable`→`DataPager`），拆开会让模型反复跨 skill 猜。

---

## 10. 推荐的 Skill 整体架构

```
                     ┌───────────────────────────────────────────┐
                     │  共享知识库 (generated, 只读, 带版本号)      │
                     │  references/tb-ds/v1/                     │
                     │    index.md        组件总表(82)            │
                     │    tokens.md       234+119 变量            │
                     │    classes.md      364 个 ds-* 类          │
                     │    icons.md        256 图标 + 别名         │
                     │    patterns.md     页面模式(列表/表单/详情) │
                     └───────────────▲───────────────────────────┘
                                     │ 引用（相对路径，一层深）
   ┌──────────────┬──────────────┬───┴──────────┬──────────────────┐
   │ tb-ds-tokens │tb-ds-components│ tb-ds-pages │ tb-ds-authoring  │
   │ 变量怎么用    │ 组件怎么选/怎么调 │ 页面怎么搭   │ 组件怎么造/怎么改  │
   └──────────────┴──────────────┴──────────────┴──────────────────┘
                                     │
                     ┌───────────────▼───────────────┐
                     │ scripts/ (Node, 可跑可校验)     │
                     │  build-index.mjs  → 生成知识库   │
                     │  verify-skill.mjs → 校验引用     │
                     └───────────────────────────────┘
```

### 10.1 每个 Skill 的职责 / 输入 / 输出

| Skill | 职责 | 输入 | 输出 | 依赖 |
| --- | --- | --- | --- | --- |
| `tb-ds-tokens` | 让模型只用存在的变量；教「语义变量优先、不做像素硬编码」；给暗色规则 | 需求描述（要什么颜色/间距/阴影） | 变量名清单 + 反例对照（`#1966FF` → `--color-primary-solid`） | 知识库 `tokens.md` |
| `tb-ds-components` | 按意图选组件 + 给出真实 props/emits/slots + 反模式 | 要做什么控件、需要什么行为 | 组件名 + import 行 + 最小可用代码片段 + 坑列表 | 知识库 `index.md`、每组件 `api.md` |
| `tb-ds-pages` | 把业务需求落成符合规范的页面骨架 | 页面类型（列表/筛选/表单/详情/看板/配置/多步） | 页面结构 + 用到的组件清单 + 状态清单（空/载/错/无权限） | 上两个 skill；`patterns.md` |
| `tb-ds-authoring` | 新增/改造组件时守住规范 | 组件需求 + 现状 | 实现顺序（先 `pages.css` 类 → 再 SFC → 再 `index.ts` → 再 `vue:css`/`vue:check`/`vue:nav`） | 知识库 `classes.md` + 仓库脚本 |

### 10.2 为什么知识库要「生成」而不是「手写」

`[实测]` 三个反例已经发生在本仓库：`tokens.md` 落后 8 天、`manifest.md` 计数错、复用包产物截断。**手工维护的索引必然过期**。而本仓库已经有三个「从源码派生文档」的成熟脚本（`build-vue-nav` / `build-vue-css` / `check-vue-css`），把索引生成接上去是**增量**工作，不是新体系。

---

## 11. 推荐目录结构

```
<repo-root>/
├── .github/skills/                      # Copilot / 通用入口（§12）
│   ├── tb-ds-tokens/SKILL.md
│   ├── tb-ds-components/SKILL.md
│   ├── tb-ds-pages/SKILL.md
│   └── tb-ds-authoring/SKILL.md
├── .claude/skills/                      # Claude Code（符号链接或同内容副本）
│   └── …同上 4 个…
└── packages/ds-vue/skills/              # 也可以随包发布（可选）
```

单个 skill 内部（以 `tb-ds-components` 为例）：

```
tb-ds-components/
├── SKILL.md                             # ≤500 行，只放「路由矩阵 + 硬规则 + 兜底」
├── references/
│   └── ds-vue/
│       ├── index.md                     # 82 组件 × 分类 × 是否有演示页
│       ├── tokens.md                    # 生成
│       ├── classes.md                   # 生成
│       ├── patterns.md                  # 页面模式（给 tb-ds-pages 共享）
│       └── components/
│           ├── button/api.md            # Props/Emits/Slots/反模式
│           └── …82 个…
├── examples/
│   ├── form-field.vue
│   └── table-with-pager.vue
└── scripts/
    └── verify.mjs                       # 校验本 skill 里引用的组件/类/变量真实存在
```

`SKILL.md` frontmatter（严格按标准，字段已核对）：

```yaml
---
name: tb-ds-components
description: 交通帮中台 Vue 组件库（@jiaotongbang/ds-vue，82 个组件）的选型与用法参考。当需要选用中台控件、查 Props/Emits/Slots、或判断「该用自研组件还是 Element Plus」时使用；包含真实源码提取的 API、状态类与反模式。
metadata:
  version: "1.0.0"
  generated_from: "packages/ds-vue/src/index.ts@<sha>"
  tokens_rev: "234+119"
---
```

`[实测]` 注意 `name` 必须与目录同名、只能小写字母数字连字符 → `tb-ds-components` 合规；中文名放 `description`。

---

## 12. 跨 AI 工具兼容方案

### 12.1 三层分离（不要把「生成 SKILL.md」当成兼容完成）

| 层 | 内容 | 是否需要为每个工具重做 |
| --- | --- | --- |
| ① 通用 Skill 本体 | 目录 + SKILL.md + references + scripts（纯 markdown/相对路径） | ❌ 一份，全部工具共用 |
| ② 加载目录 | 各工具去哪找 skill | ✅ 需要（表见下） |
| ③ 工具特有调用 | 命令/子代理/权限/模型 | ⚠️ 少量（本方案不依赖任何工具特有语法） |

### 12.2 各工具落点

| 工具 | 加载目录 | 证据强度 |
| --- | --- | --- |
| **VS Code + Copilot** | `.github/skills/`、`.claude/skills/`、`.agents/skills/`（项目）；`~/.copilot/skills`（个人） | ✅ 官方文档核实 |
| **GitHub Copilot CLI / 云会话** | 同上；云会话读 dotfiles 里的 `.copilot/skills` | ✅ |
| **Claude Code** | `.claude/skills/`、`~/.claude/skills/`、plugin、`--add-dir` | ✅ |
| **OpenAI Codex** | **UNVERIFIED**（未取到官方 skills 目录文档） | ⚠️ |
| **Cursor** | **UNVERIFIED**；已知 `.cursor/rules/*.mdc` 需要 frontmatter，纯 `.md` 会被忽略 | ⚠️ |
| 其它（Gemini CLI / OpenCode / Junie / Roo…） | 官方 client 列表存在这些名字，但**目录未逐一核实** | ⚠️ |

`[建议]` 落地策略：
1. **主副本放 `.github/skills/`**（VS Code + Copilot 是你当前环境，且它同时认 `.claude/` 与 `.agents/`）。
2. **`.claude/skills/` 用目录联接**（Windows `mklink /J`）指向同一份，避免双份漂移；若目标工具不认联接，再退化为构建时复制。
3. **加一层 `AGENTS.md` 桥接**：`AGENTS.md` 不属于 Skills 规范，但 VS Code / Cursor / Codex 都读它 → 在根 `AGENTS.md` 加 5 行「本仓库有 4 个 skill，位置在 …，何时用哪个」，让不支持 skills 的工具也能被引导到 `SKILL.md`。
4. **不要依赖工具特有语法**（不写 `allowed-tools`、不写 Claude 专有段落），保持纯 markdown + 相对路径。

### 12.3 「让目标项目真能用上组件库」——这一条最容易被忽略

`[实测]` 现状有三个硬障碍，任何「生成页面」的 Skill 都必须写清：

1. **包不发构建产物**：`exports["."] → ./src/index.ts`。业务端若用 pnpm workspace + Vite，可以直连源码；若走 registry 安装（`file:`/tarball），需要 `optimizeDeps.exclude` 或 `resolve.alias`，否则预构建会失败。
2. **样式必须单独引入且顺序敏感**：`import '@jiaotongbang/ds-vue/styles'` 必须在项目自身样式**之前**；`tokens` → `design-system` 在复用包路线里顺序也不能反（`中台规范-Vue复用包/README.md` 明写「tokens 必须在最前」）。
3. **依赖未声明**：`RichText.vue` 依赖 6 个 `@tiptap/*`，`packages/ds-vue/package.json` 未声明 → 消费方一 import 就报 `Failed to resolve`。要么改 `peerDependencies`（需你同意，属源码改动），要么在 Skill 里写「用到富文本时先装这 6 个包」。
4. `@visactor/vchart` 已声明为 `dependencies`，体积大；只用非图表组件时也会被拉进来（可改成 optional peer，但同样是源码改动）。

> 本阶段不改源码，这 3-4 条会以「Skill 已知限制」形式记录，并在附录 A 里作为需你确认的改造项。

---

## 13. 后续自动化维护方案

### 13.1 生成器（P1，最优先）

| 生成器 | 输入 | 输出 | 复用现有能力 |
| --- | --- | --- | --- |
| `build-skill-index.mjs` | `packages/ds-vue/src/index.ts` + 各 SFC 的 `<script setup>`（props/emits/slots/`defineModel`） | `references/ds-vue/index.md` + 82 个 `api.md` | 本次调研已写出原型脚本（正则 + TS 类型块解析，见附录 C） |
| `build-skill-tokens.mjs` | `src/styles/global.css`（**解析 `:root` 块，不再按行号截**） | `references/ds-vue/tokens.md` + `tokens.json` | 替换 `export-design-system.mjs` 的 `TOKEN_RANGE` 硬编码 |
| `build-skill-classes.mjs` | `src/styles/pages.css` | `references/ds-vue/classes.md`（364 类 × 归属前缀 × 是否组件内部） | `build-vue-css.mjs` 的 `OWNED_PREFIXES` |
| `build-skill-patterns.mjs` | `vue/src/pages/*.vue`（统计 `.card`/`demo-block`/`demo-panel` 组合）+ `.ai/design-system-index/patterns.md` | `patterns.md`（Vue 版） | 新写，但结构照 `patterns.md` |

### 13.2 校验器（P2，防幻觉）

`verify-skill.mjs` 逐条断言（全部是**确定性检查**，不需要 LLM）：

1. skill 里出现的每个组件名 ∈ `index.ts` 导出集合；
2. 每个类名 ∈ `pages.css` 实际选择器集合（可直接复用 `check-vue-css.mjs` 的 `OWNED` 正则）；
3. 每个 `--var` ∈ `global.css` 变量集合；
4. 每个图标名 ∈ 图标注册表；
5. 每个相对引用文件真实存在（`references/…`、`examples/…`）；
6. `SKILL.md` frontmatter 合规（`name` 与目录同名、≤64、`description` ≤1024）；
7. `SKILL.md` 行数 < 500；
8. 生成物里的 `generated_from` 哈希 == 当前源码哈希（**内容新鲜度**，比 mtime 可靠）。

> 本仓库 `check-vue-css.mjs` 已经证明这套「类名集合对比」在本项目可行（本次运行输出 `✓ 557 个类名`）。

### 13.3 变更触发

| 变更 | 触发动作 |
| --- | --- |
| 改 `packages/ds-vue/src/**` | 重跑 `build-skill-index` → `verify-skill` → 失败则 CI 红 |
| 改 `global.css` / `colors.ts` | 重跑 tokens 生成器；**并修掉 `export-design-system.mjs` 的行号截取** |
| 改 `pages.css` | 重跑 classes + `vue:css` + `vue:check` |
| 改 `vue/src/pages/**`（新增页面/演示） | 重写该 skill 的 `examples/` 引用；更新 index 的「有演示页」列 |
| 废弃组件 | 在 `index.ts` 移除导出 + 在 `api.md` 顶部加 `> DEPRECATED: 用 X 代替` + `verify-skill` 检查 Skill 文本中不再出现旧名 |

### 13.4 版本与变更记录

`[实测]` 标准**没有** `version` 字段 → 用 `metadata.version` + 目录命名空间 `references/ds-vue/v1/`（照 Vercel 做法）。
建议再维护 `packages/ds-vue/skills/CHANGELOG.md`：每次 Regenerate 记 `日期 / 源码 sha / 变更组件数 / 新增或删除的 API 行数`。

---

## 14. 页面生成能力（F 部分）

### 14.1 七类页面的组件映射（建议，基于本仓库现状）

| 页面类型 | 骨架 | 主要组件 | 状态必须覆盖 |
| --- | --- | --- | --- |
| 数据列表页 | `.page` → 页头 + `Card`×2（筛选区 / 列表区） | `Form`+`FormItem`+`Input`/`Select`/`DateRangePicker`（筛选）、`DataTable`（内建分页）、`Pagination`（外部替选）、`Tag`/`Badge`（状态列）、`Dropdown`（行操作） | 空态 `Empty`、加载 `Skeleton`/`Spinner`、错误 `Alert`、无权限 `Result` |
| 查询筛选页 | 同上，筛选区单独一张卡 | `Input`/`Select`/`DateRangePicker`/`Cascader` + `Button`（查询/重置） | 折叠更多条件（`Collapse`）、已选条件回显 `Tag` |
| 新增/编辑表单 | `Modal`（居中）或 `Drawer`（侧滑）或独立页 | `Form`+`FormItem`+ 录入类组件；`Modal`/`Drawer` 底栏按钮 | 校验错误（`FormItem` error）、提交中（`Button loading`）、离开确认（`Popconfirm`） |
| 详情页 | `.page` + `Card`×N | `Descriptions`、`Timeline`（流转）、`Tag`、`Steps`（进度）、`Tabs`（分节） | 加载骨架、字段缺失「—」、长文本折叠 |
| 统计看板 | 栅格 + `Card` 内 `Chart` | `Row`/`Col`、`StatCard`/`Statistic`、`Chart`（9 图形） | 空数据 `Empty`、时间范围切换、暗色主题 |
| 配置管理页 | 左侧 `Menu`/`Tree` + 右侧表单 | `Menu`/`Tree`、`Form`、`Switch`、`InputNumber`、`ColorPicker`、`IconPicker`、`Upload` | 未保存提示、分组折叠、只读态 |
| 多步骤业务页 | `Steps` + 分步内容 + 固定底栏 | `Steps`、`Tabs`（替代）、`Form`、`ResizeBox`（左右分栏） | 步骤校验、上一步/下一步禁用、放弃确认 |

> 这套映射**不是从业务端抄的**，是从规范站演示页的既有组合归纳的；与业务端真实写法的一致性待 §4 资料确认。

### 14.2 生成时必须遵守的硬规则（建议直接写进 `tb-ds-pages/SKILL.md`）

1. 页面根必须是 `.page`，分块必须用 `.card` + `.section-head`（禁止自己写 `<div style="padding:…">`）。
2. 颜色/间距/字号/圆角/阴影**只能**取 `--*` 变量；禁止 `#RRGGBB`、`rgb()`、`px` 字号（`AGENTS.md` 红线 3）。
3. 通用控件**必须**是 `ds-vue` 组件；`<label>`/`<a>` 需要按钮外观时用 `buttonClass()`（红线 5）。
4. 图标只用 `<Icon name="…" />`（红线 6）；最小字号 14px、圆角只用 4/6/8/12（红线 7）。
5. 弹窗里有页签时，必须照「弹窗高度锁定」条款（H1–H6）写：grid 叠放 + `visibility: hidden`，禁 `display:none` / 条件渲染。
6. 每个页面必须显式处理：**空 / 加载 / 错误 / 无权限** 四态。
7. 拿不准就**回源码/回页面确认**，不许编 props。

---

## 15. 风险与未知项

| # | 风险 | 影响 | 对策 |
| --- | --- | --- | --- |
| R1 | 业务端不可读 | EP/Avue 边界、真实页面模板、安装可行性全部无法实证 | 附录 A-1（要 3 个文件即可推进 80%） |
| R2 | 索引手工维护必过期（已发生 3 次） | Skill 教错 API → 生成代码编译失败 | §13 生成器 + 哈希新鲜度校验 |
| R3 | `tokens.css` 截断 | 暗色主题缺失变量 | 改 `TOKEN_RANGE` 为「解析 CSS 块」（需你同意改脚本） |
| R4 | 包依赖未声明（Tiptap） | 消费方 import 即失败 | 改 `peerDependencies` 或 Skill 显式提示 |
| R5 | DeepSeek + VS Code 的组合 | 模型对长 `references/` 的按需加载不一定稳（渐进披露依赖 agent 主动读文件） | SKILL.md 里用**明确的读取指令**（`Read references/… if …`），并把最常用内容前置到 SKILL.md |
| R6 | 5 条占位图表路由 | 若 skill 引用「柱形图页」会把模型带到占位页 | 生成知识库时**排除占位路由**；或先补齐这 5 页 |
| R7 | `ds-vue` 无构建产物 | 无法发布到私有 registry；只能源码引用 | 定 P5 再议（要不要加 `tsc`/`vite lib` 构建） |
| R8 | 组件成熟度无机器指标 | Skill 无法自动标注「别用这个」 | 用演示页形态数 + 是否有独立页作为代理指标 |
| R9 | 标准本身在演进 | 目录名/字段可能变 | 锁定 `metadata.version`，`verify-skill` 里校验 frontmatter |
| R10 | 权限/沙箱 | `agentskills.io` 本站不可达；部分工具目录未核实 | 只用核实过的两个工具目录做主线 |

`待确认` 清单见附录 A。

---

# 附录 A ·《待我确认的问题清单》

> 只列**无法从源码确定**的事项。能从源码读到的，我都已经直接写进正文。

## A-1 业务端工程是否纳入（**最高优先**）

- **问题**：是否提供业务端 `form-engine-ui` 的可读路径，或替代资料（3 个文件 / 3 个代表页面）？
- **为什么需要**：见 §4.2。没有它，「Element Plus / Avue / 自研三者的职责与优先级」只能停在规则草案；「页面生成」只能照规范站演示页归纳，无法对齐业务端真实写法；也无法验证业务端是否真的能引用 `ds-vue`。
- **可选**：
  1. 给仓库根路径（只读）—— 分析最完整。
  2. 给 `package.json` + `pnpm-workspace.yaml` + `src/views` 两层目录树 —— 能定职责与优先级。
  3. 给 3 个代表页面源码 —— 能定页面模板。
  4. 明确「暂不纳入」—— 报告按 ds-vue-only 交付（本文即此口径）。
- **推荐**：先给 **2**（最小泄露面、能解锁 80%），等 Skill 真要生成页面时再给 **3**。

## A-2 知识库的「生成物」要不要进版本库

- **问题**：`references/ds-vue/*.md` 是提交到 git（可 review、可追溯），还是构建时生成（永不入库）？
- **为什么需要**：影响 review 流程与 `.gitignore`，两者不能混。
- **可选**：① 入库（含 `generated_from` 哈希，CI 校验是否过期）；② 不入库（`prebuild` 生成，CI 只跑校验）。
- **推荐**：**①入库**。理由：Skill 要被人和 AI 同时 review；纯构建期生成会让「为什么这个 skill 说 A 而源码是 B」无法 diff 定位。

## A-3 是否修 `scripts/export-design-system.mjs` 的行号截取

- **问题**：允许把 `TOKEN_RANGE = [1, 429]` 改成「解析 `:root` 与 `:root[data-theme]` 两个块」吗？（属源码改动，本阶段未动）
- **为什么需要**：现在产出物**是坏的**（大括号不闭合、暗色变量被截断）。Skill 若引用它，等于把 bug 复制进知识库。
- **可选**：① 修脚本（10 行内改动）；② 不修，Skill 直接读 `global.css`；③ Skill 生成自己的 `tokens.json`，不复用这个包。
- **推荐**：**①修**（顺带补 `README.md` 的 204/451/252 计数）。

## A-4 Skill 放在哪个仓库

- **问题**：Skill 放在本仓库（`1019交通帮中台/.github/skills/`），还是放在业务端仓库？
- **为什么需要**：决定「谁是知识源」与「谁负责重新生成」。
- **可选**：① 放本仓库（知识源同仓，改组件即改 skill）；② 放业务端（使用方就近，但要跨仓同步）；③ 本仓库生成 + 发布到业务端（最规范，成本最高）。
- **推荐**：**①**。本仓库是唯一真源，且已有生成脚本；业务端按需用 `mklink`/复制接入。

## A-5 是否引入 `skills-ref` 做标准校验

- **问题**：要不要装 `skills-ref`（Python）做 frontmatter 校验？
- **为什么需要**：官方校验器，但官方自称「demo 用途」；你环境是 Windows + Node 为主。
- **可选**：① 装（标准合规最稳）；② 不装，自己写 8 条 `verify-skill.mjs`（§13.2）；③ 两者都留（自研为主，`skills-ref` 做交叉验证）。
- **推荐**：**②**（无新依赖；8 条规则已覆盖标准里的硬约束）。

## A-6 图标/图表这类「大清单」放 references 还是 assets

- **问题**：256 个图标清单（含别名）放 `references/icons.md`（会让模型按需读，但文件大），还是 `assets/icons.json`（体积小、需脚本查）？
- **为什么需要**：影响 token 预算与检索准确率。
- **可选**：① `references/icons.md` 分组摘要 + `assets/icons.json` 全量；② 全部 markdown。
- **推荐**：**①**（摘要给人/AI 看，全量给脚本查）。

## A-7 5 条图表占位路由怎么处理

- **问题**：Skill 生成索引时，`/charts/bar|line|pie|scatter|gauge-radar` 是排除，还是先补齐 Vue 页面？
- **为什么需要**：现状是「侧栏有、页面空」，模型会以为有文档。
- **可选**：① 索引排除并标 `TODO`；② 先补 5 页（属功能开发，工作量中等）；③ 合并成 1 页（"九种图形" 已在 `/charts` 演示）。
- **推荐**：**①**（本阶段），后续按 ③ 收敛（`/charts` 已覆盖 9 种图形，5 个子页是 React 站历史结构）。

## A-8 是否需要「组件成熟度」字段

- **问题**：要不要在 `index.ts` 或独立 JSON 里给每个组件标 `stable / beta / internal`？
- **为什么需要**：`DataPager`、`StatusIcon` 这类内部件，Skill 不标就会教模型直接用。
- **可选**：① 加独立 `packages/ds-vue/meta.json`（不动源码语义）；② 在 `index.ts` 分组注释里标（已有「第二批/第三批」注释，可扩展）；③ 只在生成器里按「是否被其它组件引用」自动推断。
- **推荐**：**③ + ①**（自动推断 + 允许人工覆盖）。

## A-9 交付形态

- **问题**：Skill 只交付 markdown，还是连生成/校验脚本一起交付？
- **为什么需要**：只有 markdown = 只能手工维护（必然过期）；带脚本 = 可回归。
- **可选**：① 只 markdown；② markdown + `scripts/build-skill-*.mjs` + `verify-skill.mjs`。
- **推荐**：**②**（脚本进 `scripts/`，与现有 `vue:check` 同级）。

## A-10 语言与术语

- **问题**：SKILL.md 正文用中文、英文还是双语？
- **为什么需要**：DeepSeek 对中英混合稳定；但 `name`/目录必须英文。
- **可选**：① 中文为主（团队可读）；② 英文（跨模型最稳）；③ 中文正文 + 英文 API 段。
- **推荐**：**①**（团队全中文语境，且 `AGENTS.md`/规范站都是中文；API 段天然英文）。

---

# 附录 B ·《分阶段开发路线图》

> 每阶段独立验收，可单独停。P0 不产生代码。

### P0 · 知识基线与缺陷修复确认（0.5 天）

- **目标**：把「知识源是否可信」这件事定死。
- **任务**：① 确认 A-3（是否修 tokens 截取脚本）、A-7（占位路由处置）；② 产出一份「已知不一致清单」（本文 §5.3 / §7.1 已列）。
- **输入**：本报告。
- **交付物**：确认结论（写在 `.ai/TASK.md`）。
- **验收**：两条决策有明确答复，且 `global.css` 变量数（234+119）作为后续基线写入。
- **依赖**：无。
- **风险**：若 A-3 选「不修」，Skill 必须绕开复用包，知识库与交付包会分叉。

### P1 · 组件与 Token 索引生成器（2–3 天）

- **目标**：让 82 个组件的 props/emits/slots 与 234+119 个 Token 变成**可再生成**的 markdown。
- **任务**：① 写 `scripts/build-skill-index.mjs`（解析 SFC `<script setup>`，输出 `index.md` + 82 个 `api.md`）；② 写 `scripts/build-skill-tokens.mjs`（解析 `:root` 块 → `tokens.md` + `tokens.json`）；③ 写 `scripts/build-skill-classes.mjs`（364 个 `ds-*` 类）。
- **输入**：`packages/ds-vue/src/**`、`src/styles/global.css`、`src/styles/pages.css`。
- **交付物**：`references/ds-vue/{index,tokens,classes}.md` + 82 个 `api.md` + 3 个脚本。
- **验收**：① 82 个 `api.md` 覆盖 100% 导出组件；② 每个 `api.md` 的 props 数与源码解析数一致（本次基线：505）；③ Token 数 = 234/119；④ 中台类名数 = 700（`ds-` 331）。
- **依赖**：P0。
- **风险**：SFC 解析用正则，遇到新写法（`defineProps` 变量别名、泛型）会漏 → 校验器必须先跑通。

### P2 · Skill 骨架 + 校验器（1–2 天）

- **目标**：4 个 `SKILL.md` 落地（正文压到 500 行内），并有确定性校验。
- **任务**：① 写 4 个 SKILL.md（§10 的职责表）；② 写 `scripts/verify-skill.mjs`（§13.2 的 8 条）；③ 双目录联接（`.github/skills` ← `.claude/skills`）。
- **输入**：P1 产物。
- **交付物**：`skills/` 目录树 + `verify-skill.mjs`。
- **验收**：① `node scripts/verify-skill.mjs` 全绿；② 每个 SKILL.md < 500 行、frontmatter 合规、`name` == 目录名；③ 故意写一个不存在的组件名，校验器必须报错（负向测试）。
- **依赖**：P1。
- **风险**：SKILL.md 容易写成百科全书 → 超过 500 行就必须拆到 references。

### P3 · 真实回归：用 Skill 生成 3 个页面（2 天）

- **目标**：验证「Skill 真的能让模型不出错」。
- **任务**：用 `tb-ds-pages` 生成「列表页 / 表单弹窗 / 看板」各 1 个，放在 `vue/src/pages/__skilltest/`（临时，验收后删）；跑 `vue-tsc --noEmit` + `vue:check`。
- **输入**：P2 产物。
- **交付物**：3 个页面 + 一份「模型犯的错」清单。
- **验收**：① `vue-tsc` 零错误；② 不出现 `#RRGGBB`/裸 `px` 字号/裸 `<button class="ds-btn">`（用脚本 grep 断言）；③ 四态齐全。
- **依赖**：P2。
- **风险**：DeepSeek 可能不主动读 references → 触发 P2 的「读取指令」重写（这是最可能出现的一次返工）。

### P4 · 跨工具移植与文档（1 天）

- **目标**：至少 2 个工具能真实加载。
- **任务**：① VS Code Copilot 实测（`.github/skills`）；② Claude Code 实测（`.claude/skills` 联接）；③ 在根 `AGENTS.md` 加桥接段；④ 写「如何接入」一页。
- **输入**：P3 产物。
- **交付物**：接入说明 + 实测截图/日志。
- **验收**：在两个工具里各问一句「用中台组件做一个列表页」，都能命中对应 skill 并给出正确 import。
- **依赖**：P2（P3 可并行）。
- **风险**：Codex / Cursor 目录未核实 → 本阶段不承诺。

### P5 · 自动化闭环 + 业务端接入（3 天，需 A-1 资料）

- **目标**：变更即同步；业务端真的用上。
- **任务**：① `build-skill-*` + `verify-skill` 串成一个 `npm run skills:build`；② 加新鲜度断言（源码 sha vs `generated_from`）；③ 业务端接入 `ds-vue`（依赖声明、样式顺序、Tiptap 处理）；④ 若业务端可读，补 `tb-ds-*` 的 EP/Avue 边界段。
- **输入**：A-1 资料 + P1–P4。
- **交付物**：CI 脚本 + 业务端接入提交（若授权）。
- **验收**：① 改一个组件 props 后，`skills:build` 能自动更新并让 `verify-skill` 过/失败；② 业务端能渲染一个 `ds-vue` 页面且 `vue-tsc` 通过。
- **依赖**：P1、P3、A-1。
- **风险**：业务端构建（pnpm + Vite + EP 样式注入）与源码包直连可能冲突，需要 `optimizeDeps` 调参。

---

# 附录 C · 证据索引（本次调研用到的文件与产物）

**本仓库源码（实测）**

- `package.json`、`pnpm-workspace.yaml`、`vue/package.json`、`packages/ds-vue/package.json`
- `packages/ds-vue/src/index.ts`（82 组件导出 / 21 函数 / 48 类型）
- `packages/ds-vue/src/components/*.vue`（86 个 SFC，505 props）
- `packages/ds-vue/src/components/RichText.vue`（6 个 `@tiptap/*` 未声明依赖）
- `packages/ds-vue/styles/ds-vue.css`（219.5 KB，364 个 `ds-*` 类）
- `src/styles/global.css`（1521 行；`:root` 234 变量；`:root[data-theme='dark']` 从 360 行起，119 变量）
- `src/styles/pages.css`（295.5 KB，364 个 `ds-*` 类）
- `src/styles/admin-preview.css`（116.6 KB，仅 React `AdminStylesPage` 使用）
- `src/data/colors.ts`、`src/data/variables.ts`
- `vue/src/data/nav.ts`（88 条路径，由 `build-vue-nav.mjs` 生成）
- `vue/src/pages/registry.ts`（83 条）
- `vue/src/router.ts`（未注册路径 → `UnavailablePage`）
- `vue/vite.config.ts`（alias 顺序敏感）、`vue/tsconfig.json`
- `scripts/export-design-system.mjs`（`TOKEN_RANGE = [1, 429]` → 截断 bug）
- `scripts/build-vue-css.mjs`、`scripts/check-vue-css.mjs`、`scripts/build-vue-nav.mjs`
- `中台规范-Vue复用包/{README,tokens.css,design-system.css,components.md,behavior.md}`（含截断与过期）
- `.ai/design-system-index/{README,tokens,components,patterns,manifest}.md`（React-only，计数过期）

**外部参考（源码级）**

- `vercel-labs/design-systems-to-agent-skills@0e541bc`（commands/ 6 阶段、docs/ 5 篇、example/ 产物、scripts/ 3 个 bash）
- `agentskills/agentskills`（`docs/specification.mdx`、`docs/skill-creation/best-practices.mdx`、`skills-ref/`）+ Wayback 快照
- Claude Code 官方 skills 文档、GitHub Copilot 官方 agent-skills 文档（目录位置）

**本次生成的审计中间产物（会话临时，不入库）**

- `ds-vue-inventory.json`：87 个 SFC 的 props/emits/slots/models/expose/组合关系
- `audit-dsvue.mjs`、`audit-coverage.mjs`：抽取与覆盖率脚本原型（P1 可直接演化成 `build-skill-index.mjs`）
