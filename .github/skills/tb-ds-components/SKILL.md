---
name: tb-ds-components
description: 交通帮中台 Vue 组件库（@jiaotongbang/ds-vue，83 个组件）的选型与 API 速查。当需要选用中台控件、查 Props/Emits/Slots、写单个控件、或判断「该用自研组件、Element Plus 还是业务端已有的 Avue / vxe-table」时使用。
license: UNLICENSED
compatibility: Vue 3.4+ / Vite 5；组件为源码直出（无构建产物），需在 host 项目编译 TS/SFC，并引入 @jiaotongbang/ds-vue/styles。
metadata:
  version: "1.1.0"
  source: packages/ds-vue/src/index.ts
  components_barrel: "83"
  props_total: "499"
---

# 交通帮中台 · Vue 组件库

> **适用范围**：只适用于 **Vue 3**（`@jiaotongbang/ds-vue`）。
> 本仓库的 **React** 规范站 / 低代码平台 / 数据底座用的是 `src/components/ds`（同名组件、同样类名，但入口不同），**不要**把两者混用；做 React 侧任务时不要加载本 skill。
> **不覆盖**：业务端 `goview` 大屏子工程（Naive UI 2.40）与移动端（Vant 4）——这两处不装 ds-vue，别往那边塞。

## 0. 导入方式

```ts
import '@jiaotongbang/ds-vue/styles' // 应用入口引一次，必须在业务样式之前
import { Button, DataTable, Input, Select, Tag, Modal } from '@jiaotongbang/ds-vue'
import type { DataColumn, SelectOption } from '@jiaotongbang/ds-vue'
```

```ts
// main.ts 里还要初始化一次页签指示条，否则 Tabs 的下划线不动
import { initTabsIndicator } from '@jiaotongbang/ds-vue'
initTabsIndicator()
```

> 用**显式 import**，不依赖 `unplugin-vue-components` 自动导入（两者并存也不冲突）。

最小可用片段：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button, Input } from '@jiaotongbang/ds-vue'

const keyword = ref('')
</script>

<template>
  <div class="demo-row" style="display: flex; gap: var(--space-2)">
    <Input v-model="keyword" placeholder="搜索线路" />
    <Button variant="primary" @click="keyword = ''">查询</Button>
  </div>
</template>
```

## 1. 选型四步（按顺序走，不要跳）

1. **看分类**（§2）：按意图找到候选组件。
2. **看回退裁决表**（§4）：确认这个场景是否该回退 Element Plus。
3. **读该组件的 `api.md`**：`references/tb-ds/v1/components/<kebab-case>.md`（如 `data-table.md`、`date-range-picker.md`）。
4. **对反模式**（§5）：写完扫一遍，避免"看起来像组件、其实手写类名"。

## 2. 组件分类（83 个，括号内为 props 数）

**通用（8）**：`Button`(11) `ButtonGroup` `Link` `Icon` `DataTable`(12) `Title` `Paragraph` `Text`

**布局（6）**：`Divider` `Space` `Row` `Col` `Layout` `Sider`

**数据展示（22）**：`Card` `StatCard` `Statistic` `Tag` `Badge` `Avatar` `Descriptions` `Progress` `Skeleton` `Spinner` `Empty` `List` `Timeline` `Tree` `Collapse` `Tooltip` `Popover` `Image` `Carousel` `Comment` `Watermark` `Calendar`

**数据输入（29）**：`Input` `Textarea` `InputNumber` `Select`(15) `TreeSelect` `Cascader` `AutoComplete` `InputTag` `Mentions` `VerificationCode` `Transfer` `Upload` `IconPicker` `ColorPicker` `DatePicker` `DateRangePicker` `DateTimePicker` `TimePicker` `TimeRangePicker` `Rate` `Slider` `Switch` `Radio` `RadioGroup` `Checkbox` `CheckboxGroup` `Form` `FormItem` `RichText`

**导航（10）**：`Tabs` `Menu`(11) `Breadcrumb` `Steps` `Pagination` `Anchor` `Affix` `BackTop` `ResizeBox` `Dropdown`

**反馈（5）**：`Alert` `Modal`(10) `Drawer` `Popconfirm` `Result`

**图表（1）**：`Chart`（9 种图形：柱/横柱/折线/面积/堆叠/饼/环/散点/仪表盘/雷达）

**命令式 API**：`message`（`success` / `error` / `warning` / `info` / `loading` / `open` / `destroy`）、`notification`、`buttonClass()`、`validateForm()`。

> 完整清单（含 props/emits/演示页/是否可导入）见 `references/tb-ds/v1/index.md`。
> 4 个内部件（`OverlayShell` / `TreeNodes` / `MessageViewport` / `NotificationViewport`）**不要直接用**。

## 3. 通用约定（写代码前必读）

1. **受控值走 `v-model`**：`<Input v-model="x" />`，不要传 `value` + `@change`。
2. **表格单元格用作用域插槽**：`#cell-<key>="{ row, index, value }"`，没有 `render` 函数、没有 JSX 单元格。
3. **没有 `defineExpose`**：全库 0 个组件暴露 ref 方法，**不要写 `ref.value.validate()` / `.open()`**。校验用 `validateForm()` 纯函数，弹窗用 `v-model:open`。
4. **浮层会 teleport 到 body**：`Select` / `Dropdown` / `Tooltip` / `Popover` / `Date` 系 / `IconPicker` / `ColorPicker` / `AutoComplete` / `Image` / `Modal` / `Drawer`。父级 `overflow: hidden` 裁不到它，但父级 `scoped` 样式也管不到它。
5. **图标唯一入口**：`<Icon name="…" />`，名字必须在注册表内（见 `references/tb-ds/v1/icons.md`，256 个 + 129 个别名）。
6. **不要手写中台类名冒充组件**：`<button class="ds-btn">` 视为未使用组件（判定标准是"调用了导出的组件"）。
7. **弹窗用 `v-model:open`**（`Modal` 已支持：点 X / 按 Esc / 点遮罩会写回模型并同时发 `close`）。要拦截「有未保存内容」就监听 `@close`。
8. **`Dropdown` 的默认插槽就是触发器**，不要再往里塞 `<Button>`（会变成 `role=button` 里套 `button`）。写法：

```vue
<Dropdown :items="[{ key: 'edit', label: '编辑' }, { key: 'del', label: '删除', danger: true }]" @select="onAction">
  更多
</Dropdown>
```

`items` 每项：`key`（必填）/ `label` / `icon` / `shortcut` / `disabled` / `danger` / `divider`（分隔线，为 true 时忽略其余字段）。点即时发 `select(item)`。
9. **对象的字段结构查 `types.md`**（`DataColumn` / `BreadcrumbItem` / `DropdownItem` / `FormRule` / `SelectOption` … 全在里面）。`var(--*)` 只能用 `tokens.md` 里有的名字，写错会被校验拦住。

## 4. ds-vue 优先，其余三套只在特定情况用

选型顺序**不能跳**：先看能不能用 ds-vue；不能，再按下表回退到 Element Plus；**已经在用 Avue / vxe-table 的页面另有一条规则（§4.2），不要套用下面的表**。

### 4.1 Element Plus 兜底

| 需求特征 | 用 ds-vue | 必须回退 Element Plus |
| --- | --- | --- |
| 常规列表（≤200 行、无排序、无多选） | ✅ `DataTable` | — |
| 列排序 / 多选批量 / 树形表格 / 合并行 / 万行虚拟滚动 | — | `el-table` / `el-table-v2` |
| 列显隐、列宽拖拽 | — | `el-table` + 自写设置面板 |
| 下拉选项 ≤50 条 | ✅ `Select` | — |
| 下拉来自接口 / >200 条（远程搜索） | — | `el-select` + `remote-method`（自研 `showSearch` 只是**本地**过滤） |
| 树展示 / 单选（无拖拽） | ✅ `Tree` / `TreeSelect` | — |
| 树需拖拽排序 / 懒加载 | — | `el-tree` |
| 表单 ≤8 字段、规则简单 | ✅ `Form` + `FormItem` + `validateForm()` | — |
| 表单需动态增删行 / 跨字段联动 / 滚动定位错误 | — | `el-form` |
| 只选文件、不真上传 | ✅ `Upload` | — |
| 需拖拽上传 / 真实进度 / 拦截 | — | `el-upload` |
| 日期到天 / 到分钟 / 时间段 | ✅ 5 个日期组件 | — |
| 季度 / 周 / 多月 | — | `el-date-picker` |
| 提示 / 通知 / 轻确认 | ✅ `message` / `notification` / `Popconfirm` | — |
| 需要中英文切换 | — | **当前不可行**：组件默认文案硬编码中文，`message()` 起独立 app 不继承 `vue-i18n` |

**回退时必须写注释**说明为什么，例如：

```vue
<!-- 需要列排序 + 多选批量：自研 DataTable 无 sortable / selection，按规范回退 el-table -->
<el-table :data="rows" @sort-change="onSort" />
```

### 4.2 业务端已有的 Avue / vxe-table：不套上表，也不整页重写

业务端（`form-engine-ui`）除了 Element Plus 还装着 `@smallwei/avue@3.6.1`（**列表页与设计器表单的主力**）和 `vxe-table`（复杂表格）。它们的页面长这样：`<avue-crud :option="option" :data="data" />`——列、搜索、分页、按钮全在 `option` 配置里，没有模板结构。

这条只讲**边界**，不讲怎么改它们：

| 情况 | 怎么做 |
| --- | --- |
| 新增一个后台页面 | 用 ds-vue（§4.1），不要新起 `avue-crud` |
| 改一个已经在用 `avue-crud` / `avue-form` 的页面 | **方向是迁到 ds-vue，但一次只换一屏**：不主动整页重写；换的那一屏要把 `option` 里的列定义、权限码、导出、批量动作逐项还原成 `DataTable` 的 `columns` + `Dropdown` 行操作，单屏验收通过再动下一屏 |
| 同一个页面里 | **不许混两种表格或两种表单体系**。迁移途中要么整屏换完，要么整屏先不动，不要一屏里 `avue-crud` 和 `DataTable` 并列 |
| 复杂表格（合并行 / 虚拟滚动 / 表头分组） | 新页面先用 `el-table`，确实不够再上 `vxe-table`；业务端已经在用 `vxe-table` 的继续用，不主动换 |
| 设计器里的配置面板 | 属于 Avue 的地盘（`option` 驱动的表单），不要塞 ds-vue 控件进去——它不吃 `option` 描述 |

判断口诀：**新页面看需求（ds-vue 优先）；老页面看这一屏原来是谁在管事** —— 有 `option` 对象驱动的就是 Avue，要换就整屏换、换完能独立验收。

### 4.3 迁一屏之前，先把这份清单抄出来

`avue-crud` 的全部行为都藏在 `option` 里，肉眼看模板看不出丢了什么。动手前把 `option` 与页面一起过一遍，迁完逐项打勾——没打勾的不许提交：

- [ ] **列**：字段、标题、宽度、对齐、是否隐藏、是否可排序
- [ ] **行按钮**：每一颗的文案 + 权限码（Avue 常把权限写在 `option` 的按钮配置里，容易整颗丢）
- [ ] **搜索区**：哪些字段进了搜索、是精确还是模糊、默认值
- [ ] **分页**：页大小默认值、是否服务端分页
- [ ] **批量动作**：有没有多选、多选后能干什么
- [ ] **字典映射**：`dicData` 一类的码表 → 迁成 `Tag` / 文案映射时值不能变
- [ ] **导出 / 打印**：是不是 Avue 内建的，若是要单独保留

迁完再验：同一份数据在两边条数一致、同一行的按钮一致、同一个码值显示一致。三者任一不一致，说明清单漏项。

> 已定（2026-12-03）：Avue → ds-vue 走**分阶段迁移**，不是「保持原样不动」，也不是「一次性全换」。`vxe-table` 与 `el-table`：新页面先用 `el-table`。
> 待确认（不要自己发挥）：工作台「瓷白主题」（`workspace-theme.css` 的多主题 Design Tokens）与中台语义变量如何共存——**当前按两套并行处理**，属规范层决策，等产品/前端负责人拍板。

## 5. 反模式（写完自查）

| ❌ | ✅ |
| --- | --- |
| `<button class="ds-btn ds-btn-primary">` | `<Button variant="primary">` |
| `<input class="inp" />` | `<Input />` |
| `<select class="sel">` | `<Select :options="opts" />` |
| `<input type="checkbox">` | `<Checkbox />` / `<CheckboxGroup />` |
| 自己写 `div` + `display:flex` 排版 | `<Space>` / `<Row>` + `<Col>` |
| 写 `ref.value.validate()` | `validateForm(fields)` 纯函数 |
| `v-html` 塞图标 | `<Icon name="…" />` |
| 直接改 `el-*` 样式去"贴合中台" | 用 ds-vue 同名组件，或按 §4 明确回退 |
| 把 `avue-crud` 页面不打招呼就整页改写成 `DataTable`（或反过来） | 按 §4.2 分阶段迁：一次一屏 + 列/权限码/导出/批量逐项还原 + 单屏验收 |
| 用 `message` 当带标题的通知 | `notification.open({ title, content })` |
| 手动 `setTimeout` 让页签指示条动 | 应用入口调 `initTabsIndicator()` |
| `<Dropdown>` 触发器里嵌 `<Button>` | 触发器放 `<span>` + `<Icon>`（组件已自带交互） |
| `<Modal :footer="false">` 还指望 `#footer` 渲染 | 要自定义底栏就不传 `footer=false` |
| `readonly` 写在小写属性上（`<Input readonly>`） | `<Input read-only>`——kebab 才会绑到 `readOnly` prop |
| 给 `<Modal :width="1500">` 又同时写 `size="lg"` | 二选一：数字宽度走 `:width`，别指望再加档位 |
| 用 `Tag tone="neutral"` / `Alert tone="info"` | `lime`（历史/只读/草稿）/ `primary`（信息）——这两档不存在，见 §7.1 语义表 |
| 给子元素加 `margin-top` / 给组件传 `style="margin-top"` 拼模块间距 | 父级 `.stack` / `.stack-tight` / `.stack-loose`（`gap` 是唯一来源；多根组件还会吞掉 attrs，margin 静默失效） |
| 应用 / 产品图标画成「浅色底 + 同色图标」 | `.app-icon is-<tone>`（渐变磁贴 + 白图形，见 `tb-ds-tokens` §1.1.1） |
| 浮层选项（`Select` 下拉 / `Dropdown` 菜单 / 自动完成）文字用 `--color-text-2`、悬停底用 `--color-fill-1` | `--color-text-1` + 悬停 `--color-fill-2`（`Dropdown` 是基准口径：选项是「可选项」不是次要说明，`fill-1` 在白底弹窗上几乎看不出来）。**选中项悬停保持 `--color-primary-bg-subtle` 不变**：选中底已是反馈，再加深会出现第二种蓝，同一列看着像多选了一行 |
| 用 `display: block` + 固定 `height` + `line-height` 模拟输入框 / 下拉（文字偏上） | `display: flex; align-items: center`（block 元素的单行行盒只有 line-height 那么高，剩下的全落在文字**下方**，看起来就是「占位文字贴着上边」；textarea 才用 block + padding） |
| 自造页签容器时自己写 `border-bottom`，却不管 `.tabs` 的下边框 | 容器用中台 `.tabs-bar`（它画通栏线并关掉 `.tabs` 的线）；必须自造时补 `.xx :deep(.tabs) { border-bottom: 0 }`。否则两条 1px 叠成「页签区深、右侧浅」的一条怪线 |
| 用字符当图标：`＋ 新增`、`‹ 返回`、`数据管理 →`、`{{ name }} ▾`、页签 `label: '〈/〉'` | 一律走 `<Icon>` 或 `Button` 的 `icon` 属性：`icon="plus"` / `icon="arrow-left"` / `icon="edit"`；页签项写 `{ key, icon: 'code', ariaLabel: '源码视图' }`。字符不是图标——尺寸不跟字号走、换字体就变形、读屏念成「加号」 |
| 一个按钮里既有 `icon` 属性、文字里又手打箭头或加号（`<Button icon="arrow-left">‹ 全部租户</Button>`） | 一个按钮**只留一个图标**：要么 `icon="arrow-left"` + 纯文字，要么纯文字。两个箭头并排是明显的重复 |
| 自造全屏弹层铺满视口、且不锁背景滚动 | 见 `tb-ds-pages` §6：留边（`calc(100vw - 120px)` / `calc(100vh - 90px)`）+ 打开时把 `body` **和外壳的滚动容器**（本项目是 `.ct-main-body`）都置 `overflow: hidden`，关闭恢复；只锁 `body` 拦不住真正的滚动容器 |
| 自造弹层/工作区手写 `z-index: 1300` / `1400` 这类大数字 | 必须用层级 token：`--z-mask`(1000) 给「全屏工作区 / 页面级遮罩」，`--z-modal`(1010) 是 `Modal`/`Drawer` 浮层，`--z-message`(1200) 是全局提示。**自造层写大于 1010 的数字，工作区里点开的任何弹窗都会被它盖住**（本项目踩过：工作区 1400，里面所有 Modal 全看不见） |

## 6. 什么时候读 references

| 情况 | 读什么 |
| --- | --- |
| 要某个组件的全部 props / 默认值 / emits / slots | `references/tb-ds/v1/components/<name>.md` |
| **要知道某个对象的字段结构**（`DataColumn` / `BreadcrumbItem` / `DropdownItem` / `FormRule` / `SelectOption` / `MenuItem` …） | `references/tb-ds/v1/types.md` |
| **要确认某个组件能不能用**（内部件 / 已废弃） | `references/tb-ds/v1/forbidden.md` |
| **想避开常见误用**（每个组件的 ❌/✅ 对照） | `references/tb-ds/v1/anti-patterns.md` |
| 不确定一个组件是否存在、属于哪一类、有没有演示页 | `references/tb-ds/v1/index.md` |
| 要图标名 | `references/tb-ds/v1/icons.md` |
| 要颜色/间距/字号变量 | 交给 `tb-ds-tokens` skill（或读它的 `tokens.md`） |
| 要搭整页 | 用 `tb-ds-pages` skill |

**读取指令**：需要精确 API 时，先按 kebab-case 猜文件名（`DateRangePicker → date-range-picker.md`），读不到再查 `index.md` 的表格；**不要凭记忆写 props**。

## 7. 已知限制（诚实告知，不要绕过）

1. 无 `defineExpose`：所有命令式交互都得靠 `v-model` / emits。
2. `RichText` 依赖 6 个 `@tiptap/*`（已声明为 optional peerDeps）；没装就别用该组件。
3. 组件文案硬编码中文，多语言需改组件源码（属规范/源码变更，要走 `tb-ds-authoring` 流程）。
4. 包是**源码直出**（`exports` 指向 `src/index.ts`）：host 项目需要能编译 TS/SFC，Vite 下必要时 `optimizeDeps.exclude: ['@jiaotongbang/ds-vue']`。
5. 演示站共 84 页 / 83 条登记路由，其中 5 条图表子页（`/charts/bar` 等）仍是占位——**不要把它们当组件文档引用**。
6. **`Modal` 的宽度：`size` 四档（sm 400 / md 520 / lg 640 / xl 820）+ 数字 `:width="1180"`。** 原型常写 `width="min(1500px, 96vw)"` 这类精确值，用数字宽度照抄（组件内部会夹到 `100vw - 32px`，不必自己算）。**没有 `width` 这个 prop 之前**只能取四档，现在别再靠 `xl` 猜。
7. **`Modal` 的 `footer` 与 `#footer` 插槽互斥**：传 `:footer="false"` 时插槽**不渲染**（内部 `v-if="footer"`）。要自定义底栏就别传 `footer=false`。
8. **`Drawer` 与 `Modal` 的 open 绑定已统一为 `v-model:open`**（`defineModel('open')`）。`Drawer` 早期只有 `open` prop + `close` 事件，`v-model:open` 关不掉——老代码见到就顺手改；`verify-skill` 有断言守着这两个组件的绑定方式一致。
9. **`Dropdown` 的触发器是 `<span role="button">`**：不要在里面再放 `<Button>`（会渲染出两层按钮，快照里出现两个同名可点区域）。放 `<span>` + `<Icon name="…" />`。
10. **`Tabs` 的页签项不接受拖放**：原型「把卡片拖到页签上改归属」需要另起一个 drop 区（页签外面套容器监听 `dragover`/`drop`），`Tabs` 本身没有这个能力。
11. **枚举不是缺口，是有语义的**：`Tag` 的 10 个色调各绑一个业务语义（见下面 §7.1），**没有「中性灰」这一档**——「历史 / 已归档 / 只读 / 草稿」用 `lime`，不要新造色调；`Alert` 的「信息」档就是 `tone="primary"`（规范站 Alert 页的 4 档写的是 primary/success/warning/danger，第一档标「信息」），**没有 `info`**。
12. **浮层会锁 `body` 滚动**（`OverlayShell` 内部 `overflow: hidden`）：它已按 `innerWidth - clientWidth` 补 `padding-right` 防宽度抖，**页面不要再自己写 `body { overflow: hidden }`**——两套锁会互相覆盖，关弹窗时恢复错值。页面要避免背景抖动，正确做法是外壳锁高 + 内容区 `scrollbar-gutter: stable`（见 `tb-ds-pages` §0.3）。
13. **「图标 + 文本」的垂直对齐只用一个基准：文本行盒。** 图标容器高度必须**引用文本的行高变量**（`.alert` 的 `--alert-line`、`.msg` 的 `--msg-line`、`.mdl` 的 `--mdl-title-line`），**不要两处各算一个倍数**（图标写 `calc(fs*1.5)`、文本写 `line-height: 1.5`，改字号时必错位，表现是「图标与文字顶对齐」这种很难归因的观感问题）。两种形态：多行时容器 `align-items: flex-start`（图标对齐标题首行）；**只有一行时改 `align-items: center`**（`.alert:not(:has(.alert-desc))` 已内置）。验收拿行盒量，**不要拿文字墨迹量**：中文含标点的长串墨迹中心天然比行盒中心低 0.5px 左右，按墨迹调会把这个伪差当成 bug 去补偿。

### 7.1 标签色调 = 业务语义（先按语义选，别按颜色偏好选）

| tone | 语义 | 典型状态 |
| --- | --- | --- |
| `orange` | 待接单 | 新工单未分配、待抢单 |
| `blue` | 进行中 | 处理中、执行中 |
| `purple` | 待审核 | 等待审核 / 审批 / 复核 |
| `green` | 已完成 | 已完成、已通过、正常 |
| `amber` | 待处理 | 需要跟进、临期提醒 |
| `cyan` | 运输中 | 在途、流转中 |
| `pink` | 待回访 | 待回访、待评价 |
| `sky` | 已派单 | 已分配、已指派 |
| `lime` | 已归档 / 无状态 | 已归档、已关闭、历史数据、只读、草稿 |
| `red` | 已异常 | 异常、失败、超期、需介入 |

`Alert` 的 `tone`：`primary`（信息）/ `success` / `warning` / `danger`，**四档，没有第五档**。要「更轻的提示」用 `variant` 或直接 `message`，不要发明 `info`。
