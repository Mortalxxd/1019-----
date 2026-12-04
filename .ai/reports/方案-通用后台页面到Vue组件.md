# 方案 · 通用后台页面 → 中台 Vue 组件（v1 计划）

> **后续变更（2026-12-02，晚于本报告）**：
> 1. `中台规范-Vue复用包/` 及其生成器 `scripts/export-design-system.mjs`、`npm run ds:export` 已**整体删除**（用户认定其为遗留不可用方案，见 `D-133`）。报告中所有关于该包的描述仅作历史证据保留，**不再构成任何建议**；原 §5.3「缺陷 A」与附录 A-3「修 `TOKEN_RANGE` 行号截取」一并作废。
> 2. `Menu` 已补进 barrel（`index.ts`），barrel 组件 82 → **83**、props 485 → **493**（`D-134`）。知识库里 `Menu` 现按正常组件处理。


- 制定时间：2026-12-02
- 前置报告：`调研报告-AgentSkills建设.md`（本目录）
- 本阶段状态：**只出方案，不建 Skill、不改源码**
- 已定决策（本轮）：

| 决策 | 取值 | 对方案的影响 |
| --- | --- | --- |
| D1 目标栈边界 | **ds-vue 为主 + Element Plus 兜底** | 必须产出「能力缺口清单 + 回退裁决表」，否则模型会乱选 |
| D2 落地载体 | **业务端安装 `@jiaotongbang/ds-vue`，生成 `<Button>` 式组件调用** | 必须产出「接入手册」（源码包直连、CSS 顺序、peer 依赖）；纯 CSS 路线不再作为主线 |
| D3 主题关系 | **中台变量为唯一真源，业务端 `workspace-theme` 废弃** | 必须产出「变量映射表 + 废弃清单 + 分阶段迁移」，且 Skill 里禁止新增旧主题变量 |
| D4 验收方式 | **你在业务端自跑验收** | 我这边只能做**静态断言**；必须产出「你自己能照着跑的验收清单」 |
| D5 数据层 | **只用本地 mock** | 页面骨架不含 `api/`、`store/`；数据统一走 `const rows = ref([...])` + 注释标注替换点 |

> `D2 = component` 让「接入手册」从可选项变成**第一优先级交付物**——装不上，后面的 Skill 全是空谈。

---

## 1. 交付物总览

```
① 4 个 Skill（markdown，各 < 500 行）
   tb-ds-tokens      变量怎么用（234 亮 + 119 暗）
   tb-ds-components  82 个组件怎么选、怎么调（含 EP 兜底裁决）
   tb-ds-pages       7 类后台页面怎么搭（含 mock 数据约定）
   tb-ds-authoring   组件库自身怎么改（守 ds- 类与校验脚本）

② 1 套生成的知识库（references/tb-ds/v1/，由脚本从源码产出）
   index.md / tokens.md / classes.md / icons.md / patterns.md / components/*.md（82 份）

③ 1 份接入手册（docs/接入-业务端.md）
   安装、别名、CSS 顺序、initTabsIndicator、peer 依赖、常见报错

④ 1 套校验
   scripts/build-skill-*.mjs（生成）+ scripts/verify-skill.mjs（静态断言）
   + 一份你在业务端照着点的《验收清单》
```

---

## 2. 能力边界：ds-vue 能做什么，什么必须回退 Element Plus

> 全部来自源码实测（`packages/ds-vue/src/components/*`），不是按名字猜。

### 2.1 缺口清单（证据）

| 能力 | ds-vue 现状（实测） | 缺口 | 结论 |
| --- | --- | --- | --- |
| 表格排序 | `DataColumn` 只有 `key/title/width/align/kind/ellipsis/maxWidth/className/fixed/colSpan`，**无 `sortable`** | 无法做列排序 | 需要排序 → `el-table` |
| 表格多选 | `DataTable` 无 `selection` / `rowSelection` / `selectable`；emits 只有 `update:page`、`row-click` | 无批量操作列 | 批量操作 → `el-table` + `type="selection"` |
| 表格树形 | `rows` 是扁平 `Record<string, unknown>[]`，无 `children` / `treeProps` | 无树表 | 树表 → `el-table` `row-key`+`tree-props` |
| 表格合并行 | `colSpan` 支持**跨列**，无 `rowSpan` | 无跨行合并 | 复杂合并 → `el-table` `span-method` |
| 表格虚拟滚动 / 大数据 | 无 | 万级行会卡 | → `el-table-v2` |
| 列显隐 / 列宽拖拽 | 无 | — | → `el-table` + 自写设置面板 |
| 树拖拽 / 懒加载 | `Tree` props 只有 `data/selected/defaultExpandAll/checkable/checkedKeys/defaultCheckedKeys/emptyText` | 无 `draggable`、无 `load` | → `el-tree` |
| 选择器远程搜索 | `Select` 的 `showSearch` 是**本地过滤**（`searchPlaceholder`/`notFoundContent`），无 `remote` / `remote-method` | 远程搜索、防抖、loading 态需自写 | 大数据量下拉 → `el-select` `remote` |
| 选择器清空 | props 里无 `clearable` | 清空需外部加按钮 | → 自研补件 或 `el-select` |
| 表单实例校验 | `Form` 只有 `layout`；`FormItem` 有 `rules` / `value` / `touched`；校验靠 `validateForm()` 纯函数 | 无 `formRef.validate()`、无 `scrollToError`、无动态增删行 | 复杂表单 → `el-form` + `el-form-item` 的 `rules` |
| 上传 | `Upload` 只有 `accept/multiple/maxSizeMB/maxCount/hint/modelValue` | 无拖拽、无 `beforeUpload` 拦截、无进度回调 | 需真上传 → `el-upload`（自研的只做"选文件"） |
| 日期粒度 | 5 个日期组件：日 / 区间 / 日期时间 / 时间 / 时间段 | 无**季度 / 周 / 多月** | → `el-date-picker type="quarter|week"` |
| 国际化 | 组件内默认文案**硬编码中文**：`placeholder: '请选择'`、`searchPlaceholder: '搜索'`、`notFoundContent: '没有匹配的选项'`；`message()` 用 `createApp()` 起**独立 app**，不继承宿主 `vue-i18n` | 无 i18n 注入点 | 多语言场景 → 需改组件（**属源码改动，需你单独立项**） |
| 虚拟列表 | 无 | 长列表（>500 行）需自行处理 | → EP 或自研（P5 议题） |
| 确认框 | 有 `Modal` / `Popconfirm` / `message` | 无 `ElMessageBox.prompt` 式输入确认 | → 用 `Modal` + `Input` 组合 |
| 抽屉内表单 | `Drawer` 有，`Form` 可放 | — | ✅ 覆盖 |
| 表格内分页 | `DataTable` 内建（`pager`、`pageSize`、emit `update:page`）；另有独立 `Pagination` | 有**两套**分页口径 | 需在 Skill 里给出「何时用哪个」的硬规则 |

### 2.2 回退裁决表（直接写进 `tb-ds-components/SKILL.md`）

| 需求特征 | 首选 | 回退 |
| --- | --- | --- |
| 常规列表（≤ 200 行、无排序、无多选） | `DataTable` | — |
| 需要排序 / 多选 / 树形 / 合并行 / 万行 | — | `el-table` / `el-table-v2` |
| 下拉选项 ≤ 50 条 | `Select` | — |
| 下拉选项来自接口 / > 200 条 | — | `el-select` + `remote-method` |
| 树只是展示或单选（无拖拽） | `Tree` / `TreeSelect` | — |
| 树需拖拽排序 / 懒加载 | — | `el-tree` |
| 表单 ≤ 8 个字段、校验规则简单 | `Form` + `FormItem` + `validateForm()` | — |
| 表单需动态增删行 / 跨字段联动 / 滚动定位错误 | — | `el-form` |
| 只选文件不上传 | `Upload` | — |
| 需真实上传、拖拽、进度 | — | `el-upload` |
| 日期精确到天/时间 | 5 个日期组件 | — |
| 季度 / 周 / 多月 | — | `el-date-picker` |
| 提示 / 通知 / 轻确认 | `message` / `notification` / `Popconfirm` | — |
| 需要 i18n 切换 | — | **当前不可行**，见 §2.1 末两行 |

> 规则只写这 12 行，**不写「都可以用 EP」**——否则模型会全用 EP，中台规范就白费了。

### 2.3 ds-vue 的真实优势（写进 Skill 的"为什么不用 EP"）

1. **视觉零偏差**：组件不写样式，全靠 `ds-*` 类 + 234 个语义变量；EP 需要 `ElConfigProvider` + 变量覆写才能接近，且永远差一点。
2. **暗色开箱**：`html[data-theme="dark"]` 一处切换全部生效（源码 119 条暗色覆盖）。
3. **状态类齐全**：`is-active / is-disabled / is-error / is-open / is-selected` 这套命名统一，便于生成代码时断言。
4. **`message()` 零配置**：不用 `app.use()`，首次调用自动挂 host app（`components/message.ts`）。

---

## 3. 四个 Skill 的职责与骨架

### 3.1 `tb-ds-tokens`

```yaml
---
name: tb-ds-tokens
description: 交通帮中台设计变量（234 个亮色 + 119 个暗色覆盖）。当需要选颜色、字号、行高、间距、圆角、阴影、层级、动效时长，或要判断「这个色值/px 是否该写成变量」时使用。含暗色规则与常见反例对照。
metadata:
  version: "1.0.0"
  generated_from: "src/styles/global.css@<sha>"
---
```

正文结构（预算 ≈ 180 行）：

1. **硬规则 5 条**：只用 `--*`；禁 `#RRGGBB`/`rgb()`；字号 ≥ 14px；圆角只用 4/6/8/12；改色只动 `colors.ts` + `global.css`。
2. **按意图查表**（不是全量罗列）：要"主色实底"→`--color-primary-solid`；"浅底标签"→`--color-*-bg`；"分隔线"→`--color-border-1`…
3. **暗色三条**：不改色板、浅底用彩色透明叠加、实色底不动。
4. **反例对照表**（10 组）：`#1966FF` → `--color-primary-solid`；`padding: 12px` → `var(--space-3)`；`border-radius: 6px` → `var(--radius-md)`…
5. **什么时候读 `references/tb-ds/v1/tokens.md`**：需要精确值 / 变量名不确定 / 暗色下取值。
6. **兜底**：变量不在表里 → 回 `global.css` 查，**不许自造**。

### 3.2 `tb-ds-components`

```yaml
---
name: tb-ds-components
description: 交通帮中台 Vue 组件库（@jiaotongbang/ds-vue，82 个导出组件）的选型与 API 参考。当需要选用中台控件、查 Props/Emits/Slots、或判断「该用自研组件还是 Element Plus」时使用。含真实源码提取的 API、状态类与反模式。
metadata:
  version: "1.0.0"
  generated_from: "packages/ds-vue/src/index.ts@<sha>"
---
```

正文结构（预算 ≈ 300 行）：

1. **导入方式 + 3 行最小示例**（含 `<script setup lang="ts">`、显式 import、`@ds-vue/styles` 已全局引入的假设）。
2. **选型 4 步**：先看分类表 → 再看回退裁决表（§2.2）→ 再读该组件 `api.md` → 最后查反模式。
3. **82 组件分类表**（一行一个：中文名 / 英文名 / 一句话用途 / 有无独立页）。
4. **通用约定**：受控走 `v-model`；表格单元格用 `#cell-<key>` 作用域插槽；**无 `defineExpose`，不要写 `ref.value.xxx()`**；浮层组件会 teleport 到 body，样式不要写在父级作用域里。
5. **回退裁决表**（§2.2 的 12 行）。
6. **反模式 8 条**：手写 `<button class="ds-btn">`、自己拼 flex 代替 `Space`、用 `div` 当按钮、`v-html` 塞图标、直接改 EP 样式覆盖中台、`defineExpose` 调用、忘记 `Icon` 只接受注册表里的名字、把 `message` 当 `notification` 用。
7. **按需读**：`references/tb-ds/v1/components/<name>/api.md`。

### 3.3 `tb-ds-pages`

```yaml
---
name: tb-ds-pages
description: 用交通帮中台 Vue 组件搭后台页面（列表/筛选/新增编辑/详情/看板/配置/多步）。当需要生成一个完整的后台页面、或判断页面骨架、状态处理与 mock 数据约定时使用。含 7 类页面的真实骨架与四态要求。
metadata:
  version: "1.0.0"
  generated_from: "vue/src/pages/*.vue@<sha>"
---
```

正文结构（预算 ≈ 350 行）：

1. 页面骨架模板（`.page` → 页头 → `Card`×N → `.section-head`），**给出 Vue 版可直接抄的 30 行**。
2. 7 类页面：每类 = 组件映射 + 关键决策 + 一个 20–40 行的骨架片段。
3. **四态必填**：空（`Empty`）/ 加载（`Skeleton` 或 `Spinner`）/ 错误（`Alert`）/ 无权限（`Result`）；给出各态的判定条件写法。
4. **mock 约定**（D5）：`const rows = ref<Row[]>([...])`、`const loading = ref(false)`、`// TODO 替换为接口` 注释；禁止生成 `api/`、`store/`。
5. **交互清单**：查询/重置、分页、行操作、批量（若用 EP）、弹窗关闭与返回、离开确认、表单提交态。
6. **弹窗页签高度锁定**（引用 `AGENTS.md` H1–H6，必须照抄那条 CSS）。
7. **自检 8 条**（生成完先自查，见 §8.2）。

### 3.4 `tb-ds-authoring`

```yaml
---
name: tb-ds-authoring
description: 在交通帮中台组件库内新增或改造 Vue 组件时使用。当需要加一个 ds- 组件、扩展现有组件的 Props/Emits/Slots、或修组件样式时使用。含 'pages.css → SFC → index.ts → 校验脚本' 的真实顺序与红线。
metadata:
  version: "1.0.0"
  generated_from: "scripts/check-vue-css.mjs@<sha>"
---
```

正文顺序（预算 ≈ 200 行）：

1. **六步法**：① 在 `src/styles/pages.css` 写 `ds-*` 类（唯一实现层）→ ② 写 SFC，只组合类名 → ③ `packages/ds-vue/src/index.ts` 导出 + 类型 → ④ `npm run vue:css` 抽样式 → ⑤ `npm run vue:check`（类名所有权）→ ⑥ `npx vue-tsc --noEmit`。
2. **红线**：SFC 内不写样式、不引第三方 UI 库、不新造颜色、`defineExpose` 保持 0（除非明确需要命令式 API）。
3. **命名**：组件 PascalCase、类 `ds-`、状态 `is-`、尺寸档独立类。
4. **提交流程**：改完必须给 dev 深链 + 验收卡（沿用 `AGENTS.md` 交付节奏）。

---

## 4. 知识库文件与生成来源

| 文件 | 内容 | 生成来源 | 生成脚本 |
| --- | --- | --- | --- |
| `index.md` | 82 组件 × 分类 × 是否有独立页 × 是否被其它组件引用（内部件标记） | `src/index.ts` + SFC 模板引用关系 | `build-skill-index.mjs` |
| `components/<name>/api.md` | 该组件的 Props（名/类型/默认值）/ Emits / Slots / `defineModel` / 反模式占位 | 该 SFC 的 `<script setup>` | 同上 |
| `tokens.md` + `tokens.json` | 234 亮 + 119 暗，含中文名与用途 | `global.css` 的 `:root` / `:root[data-theme]` 块（**按块解析，不按行号**） | `build-skill-tokens.mjs` |
| `classes.md` | 364 个 `ds-*` 类 × 归属前缀 × 是否组件内部 | `src/styles/pages.css` | `build-skill-classes.mjs` |
| `icons.md` | 256 图标 + 别名 + 分类 | `packages/ds-vue/src/icons/tablerSource.ts` | `build-skill-icons.mjs` |
| `patterns.md` | 7 类页面骨架 + 真实示例页路径 | `vue/src/pages/*.vue` 统计 + 人工校订 | `build-skill-patterns.mjs` |

**反模式段不自动生成**：`api.md` 里 `## Anti-patterns` 由人工/模型写一次，之后只被动更新（否则每次重生成会丢）。

---

## 5. 页面生成契约（D5 = mock）

### 5.1 统一文件骨架

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button, DataTable, Input, Select, Card, Empty } from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'

interface Row { id: string; name: string; status: string; updatedAt: string }

// TODO 替换为接口请求
const rows = ref<Row[]>([
  { id: 'JT-1001', name: '杭州东 — 宁波南', status: '已启用', updatedAt: '2026-12-01 09:20' },
])
const loading = ref(false)
const keyword = ref('')
const status = ref('')

const columns: DataColumn[] = [
  { key: 'id', title: '线路编号', width: 120 },
  { key: 'name', title: '线路名称' },
  { key: 'status', title: '状态', width: 100 },
  { key: 'updatedAt', title: '更新时间', width: 160, kind: 'stat' },
]

const filtered = computed(() => rows.value.filter((r) => (!keyword.value || r.name.includes(keyword.value)) && (!status.value || r.status === status.value)))
</script>
```

### 5.2 7 类页面映射（与报告 §14.1 一致，此处为「生成用」精简版）

| 页面 | 骨架 | 必用组件 | 必须覆盖的状态 |
| --- | --- | --- | --- |
| 列表 | `.page` + 页头 + 筛选卡 + 列表卡 | `Input`/`Select`/`DateRangePicker`、`DataTable`、`Tag`、`Dropdown` | 空/加载/错误 |
| 筛选 | 独立筛选卡 + 折叠更多 | `Form`/`FormItem`、`Collapse`、`Tag` 回显 | 无条件时的默认态 |
| 新增/编辑 | `Modal`（≤6 字段）或 `Drawer`（>6 字段） | `Form`/`FormItem`、录入类、`Button` | 校验错误/提交中/关闭确认 |
| 详情 | `.page` + 多张 `Card` | `Descriptions`、`Timeline`、`Steps`、`Tabs` | 加载骨架/字段缺失「—」 |
| 看板 | `Row`/`Col` + `Card` 内 `Chart` | `StatCard`/`Statistic`、`Chart` | 空数据/时间切换/暗色 |
| 配置 | 左 `Menu`/`Tree` + 右 `Form` | `Menu`、`Switch`、`InputNumber`、`ColorPicker`、`IconPicker` | 未保存提示/只读态 |
| 多步 | `Steps` + 分步内容 + 固定底栏 | `Steps`、`Form`、`ResizeBox` | 步骤校验/上一步禁用/放弃确认 |

### 5.3 生成时必须遵守（写进 SKILL.md 的硬规则，来源 `AGENTS.md`）

1. 页面根 `.page`，分块 `.card` + `.section-head`；禁止自写 padding 容器。
2. 颜色/间距/字号/圆角/阴影只用 `--*`；禁 `#RRGGBB`、`rgb()`、`px` 字号。
3. 通用控件必须是 `ds-vue` 组件；`<label>`/`<a>` 需要按钮外观用 `buttonClass()`。
4. 图标只用 `<Icon name="…" />`，名字必须在注册表内。
5. 最小字号 14px；圆角 4/6/8/12。
6. 弹窗内有页签 → 必须 grid 叠放 + `visibility: hidden`（H1–H6），禁 `display:none`。
7. 四态齐全（空/加载/错误/无权限）。
8. 拿不准的 props → 读 `components/<name>/api.md`，**不许编**。

---

## 6. 接入手册（D2 = component，这是你唯一能自己跑的部分）

### 6.1 安装（三种方式，按你业务端实际情况选）

| 方式 | 命令 | 前提 |
| --- | --- | --- |
| A. workspace 直连（推荐） | 在业务端 `pnpm-workspace.yaml` 的 `packages` 里加本仓库路径，然后 `pnpm add @jiaotongbang/ds-vue@workspace:*` | 两个仓库在同一磁盘、pnpm |
| B. file: 依赖 | `pnpm add @jiaotongbang/ds-vue@file:../1019交通帮中台/packages/ds-vue` | 路径稳定 |
| C. 复制源码 | 把 `packages/ds-vue/src` + `styles` 拷进业务端 `src/libs/ds-vue` | 不想引外部包 |

### 6.2 必做的 4 件事（漏一个就白屏/掉样式）

```ts
// 1) main.ts —— 样式最先，且只有一次
import '@jiaotongbang/ds-vue/styles'

// 2) 标签页指示条（Tabs 组件依赖这个全局初始化）
import { initTabsIndicator } from '@jiaotongbang/ds-vue'
initTabsIndicator()

// 3) 主题挂在 <html> 上，不是 body
// index.html: <html lang="zh-CN" data-theme="light">
```

```ts
// 4) vite.config.ts —— 源码包直连必须放行，否则预构建报错
export default defineConfig({
  optimizeDeps: { exclude: ['@jiaotongbang/ds-vue'] },
})
```

### 6.3 依赖补装（源码里已存在但包未声明的）

`RichText` 用到 6 个包，`packages/ds-vue/package.json` 里**没有**：

```bash
pnpm add @tiptap/vue-3 @tiptap/starter-kit @tiptap/extension-underline \
         @tiptap/extension-link @tiptap/extension-text-align @tiptap/extension-placeholder
```

> 只用非富文本组件时可以不装；但 `import { RichText }` 会立刻失败。根治方案见 §10 的 Q3。

### 6.4 常见报错对照

| 报错 | 原因 | 处理 |
| --- | --- | --- |
| `Failed to resolve import "@jiaotongbang/ds-vue"` | 未安装或 workspace 路径不对 | 走 §6.1 |
| 组件能显示但无样式 | 忘了 `import '@jiaotongbang/ds-vue/styles'`，或顺序被后续样式覆盖 | 把该 import 放到 `main.ts` 第一行 |
| 页签下划线不动 | 没调 `initTabsIndicator()` | §6.2 第 2 步 |
| `Cannot find module '@tiptap/vue-3'` | 未装富文本依赖 | §6.3 |
| 暗色不生效 | `data-theme` 挂在 `body` 上 | 改挂 `<html>` |
| 浮层被父级 `overflow:hidden` 裁掉 | 浮层 teleport 到 body，裁剪来自宿主容器 | 检查宿主容器，不要给 `overflow:hidden` |

---

## 7. 主题替换执行计划（D3 = replace）

> 这条风险最高：业务端现有页面会「变脸」。必须分三阶段，不能一把梭。

### 7.1 阶段划分

| 阶段 | 做什么 | 风险 | 回滚 |
| --- | --- | --- | --- |
| **T1 只接管组件层** | 只引入 `tokens.css`/`ds-vue.css`；`ds-*` 组件用中台变量；业务外壳（侧栏/顶栏/工作台）继续用旧 `workspace-theme` | 低。可能出现「中台组件 + 旧外壳」色差 | 删 import 即回滚 |
| **T2 变量名对齐** | 把旧 `--ws-*` / `--work-*` 变量做一张映射表，值指向中台变量：`--ws-brand: var(--color-primary-solid)` | 中。撞名变量会串味 | 保留旧文件，注释切换 |
| **T3 删旧变量** | 旧主题文件只留空壳或删掉；`AGENTS.md`/Skill 里禁新增 | 高。漏改的页面会失色 | git revert |

### 7.2 迁移前必须先做的两件事（需要你提供素材）

1. **变量撞名普查**：把 `workspace-theme.css` 的变量名拉一份清单（前 20–30 行就够），我用脚本比对 234 个中台变量，输出「同名不同值」（危险）/「同名同值」（可安全删）/「旧有中台没有」（需保留在业务层）。
2. **一张真实页面截图**：确认 T1 之后的色差是否可接受（决定 T1 是否需要额外的过渡层）。

### 7.3 Skill 里如何写（D3 的落地约束）

- `tb-ds-tokens` 增加一节「**禁止事项**」：不得新增 `--ws-*`；不得在组件里写死业务主题色；业务外壳要改色 → 改 `--app-*` / `--sidebar-*` / `--topbar-*` 这 12 个中台变量（源码里确实存在这组变量）。
- `tb-ds-pages` 增加一句：「页面不得自带主题，主题只由 `<html data-theme>` 决定」。

---

## 8. 校验体系（D4 = 你在业务端验收，我只能做静态断言）

### 8.1 我这边能保证的（确定性，不需要跑业务端）

`scripts/verify-skill.mjs` 8 条断言：

1. Skill 文本里出现的每个组件名 ∈ `index.ts` 导出集合（82）；
2. 每个 `ds-*` 类名 ∈ `pages.css` 实际选择器（364）；
3. 每个 `--var` ∈ `global.css` 变量集合（234 + 119）；
4. 每个图标名 ∈ 图标注册表；
5. 每个相对引用文件存在；
6. 4 个 `SKILL.md` frontmatter 合规（`name` == 目录名、≤64、`description` ≤1024）；
7. 每个 `SKILL.md` < 500 行；
8. `generated_from` 哈希 == 当前源码哈希（新鲜度）。

生成物额外做**语法级**检查（在不写你仓库的临时目录里）：用 `@vue/compiler-sfc` 解析每个生成片段，确保 SFC 能解析、`<script setup>` 能过 `tsc --noEmit` 的最小子集。

### 8.2 你在业务端照着点的验收清单（每类页面 6 条）

**列表页**
1. 首屏无数据时是否显示 `Empty`（不是空白表格）；
2. 筛选后行数变化、清空筛选能恢复；
3. 分页切换后表格滚动回顶部；
4. 状态列是 `Tag`（不是纯文字）；
5. 窄屏（< 1280）表格是否横向滚动而非挤压文字；
6. 暗色切换后表格/标签/分页无白块。

**表单页**
1. 必填项留空提交 → 字段下方出现错误文案（不是只有红框）；
2. 提交中按钮进入 loading 且不可重复点；
3. ESC / 点遮罩是否按预期关闭（有关闭确认则弹确认）；
4. 关闭后再次打开，表单值已重置；
5. 字段 ≤ 8 个时是 `Modal`，> 8 个是 `Drawer`；
6. 校验失败时焦点/滚动能定位到第一个错误字段。

**详情/看板**
1. 字段缺失显示「—」而非空白；
2. 图表在暗色下文字可读；
3. 时间范围切换有 loading；
4. 长文本不撑破卡片。

**通用**
1. 全页无 `#RRGGBB`、无 `px` 字号（`grep -nE '#[0-9a-fA-F]{6}|font-size:\s*[0-9]+px'`）；
2. 无裸 `<button class="ds-btn">`（`grep -n 'class="ds-btn'`）；
3. 无编造的图标名（`Icon name=` 逐个对照 `icons.md`）。

> 这份清单会作为 `docs/验收清单.md` 一并交付，你逐条打勾即可。

---

## 9. 分阶段路线图（在报告附录 B 基础上按本轮决策修订）

| 阶段 | 目标 | 关键交付 | 验收 | 依赖 |
| --- | --- | --- | --- | --- |
| **P0** 决策固化（0.5 天） | 把 D1–D5 写进 `.ai/TASK.md`；确认 Q1/Q2/Q3（§10） | 决策记录 | 有明确答复 | 无 |
| **P1** 生成器（2–3 天） | 82 个 `api.md` + `tokens.md`/`json` + `classes.md` + `icons.md` + `index.md` | 5 个 `build-skill-*.mjs` + 知识库 | ①82/82 覆盖 ②props 合计 505 ③Token 234+119 ④类 364 | P0 |
| **P2** 4 个 SKILL.md + 校验器（1–2 天） | 4 个 skill（各 <500 行）+ `verify-skill.mjs` | skill 目录树 | 8 条断言全绿 + 负向测试（写假组件名必须报错） | P1 |
| **P3** 7 类页面模板（2 天） | 7 个可编译的页面骨架 + `docs/验收清单.md` | `examples/` + 清单 | 我这边：`compiler-sfc` 解析通过 + 静态断言；你那边：照清单点一遍 | P2 |
| **P4** 接入手册 + 跨工具（1 天） | `docs/接入-业务端.md` + `.github/skills` 与 `.claude/skills` 联接 + `AGENTS.md` 桥接 | 手册 + 实测记录 | 在 VS Code 里问「做个列表页」能命中 skill | P2 |
| **P5** 主题迁移支持（需你资料，2 天） | 变量映射表 + 撞名报告 + T1/T2/T3 步骤 | 映射表 + 报告 | 你按 T1 接入后色差可接受 | P3、§7.2 素材 |

> P3 的「你验收」意味着我这边无法闭环：生成物我会保证「能解析 + 只引用真实存在的组件/类/变量」，但**视觉效果必须你在业务端看**。

---

## 10. 需要你确认的三个遗留问题（本轮新增）

| # | 问题 | 为什么必须问 | 选项与推荐 |
| --- | --- | --- | --- |
| Q1 | 业务端是否已装 `unplugin-vue-components` 自动导入？ | 决定生成代码写不写 `import { Button } from '@jiaotongbang/ds-vue'`。自动导入 + 显式 import 混用会导致重复注册/样式重复注入 | ① 显式 import（**推荐**，最稳，与自动导入并存也不冲突）② 依赖自动导入，代码里不写 import ③ 我给你两套模板 |
| Q2 | 是否接受「首批 7 类页面用**交通行业示例实体**」（线路/班次/车辆/工单）作为模板？ | 没有业务实体，我只能用示例；示例若偏离业务，你后续要改的地方多 | ① 用交通行业示例（**推荐**）② 你给一份字段清单（哪 5 个字段+类型+枚举值）③ 用通用 `id/name/status/updatedAt` |
| Q3 | `packages/ds-vue` 的 3 个打包缺陷，是否授权我在 P1 顺带修？ | ①符号：`exports` 直指 `src/index.ts`（无构建）②`@tiptap/*` 未声明 ③`@visactor/vchart` 是硬依赖（体积） | ① 只修 ②（补 `peerDependencies`，10 行内，**推荐**）② ① ② ③ 都修（要加 lib 构建，工作量大）③ 都不修，只在手册里写「自行补装」 |

---

## 11. 风险

| 风险 | 触发条件 | 缓解 |
| --- | --- | --- |
| 模型全用 EP，中台规范失效 | D1 的兜底规则写松 | §2.2 只给 12 行裁决表 + `verify-skill` 断言「EP 组件出现处必须有对应注释说明缺口」 |
| 生成物在业务端装不上 | `optimizeDeps`/别名/CSS 顺序 | §6 手册 + 4 类常见报错对照 |
| 主题替换把现有页面搞花 | T1 直接进 T3 | 严格三阶段 + 映射表先行 |
| 我无法验收视觉 | D4 | 交付《验收清单》+ 截图对照（你截图我判断） |
| 知识库再次过期 | 手工维护 | P1 生成器 + 哈希断言 |
| i18n 需求突然出现 | 业务端接多语言 | 需改组件（属源码改动），单独立项 |
