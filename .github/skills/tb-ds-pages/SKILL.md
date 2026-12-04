---
name: tb-ds-pages
description: 用交通帮中台 Vue 组件搭后台页面（数据列表/查询筛选/新增编辑/详情/统计看板/配置管理/多步骤），也用于改造已有的乱页面。当需要生成完整的后台页面、确定页面骨架、处理空载错误无权限四态、约定 mock 数据，或审计一个存量 Vue 后台页面并按中台规范分阶段改造时使用。
license: UNLICENSED
compatibility: Vue 3.4+；页面骨架类（.page/.card/.section-*）来自 @jiaotongbang/ds-vue/styles；数据层默认本地 mock，不含 api/ 与 store/。
metadata:
  version: "1.0.0"
  source: vue/src/pages/*.vue
  reference_pages: "84"
---

# 交通帮中台 · 后台页面生成

> **适用范围**：只适用于用 **Vue 3**（`@jiaotongbang/ds-vue`）写的后台页面。
> 本仓库的 **React** 规范站页面（`src/pages/*.tsx`）写法不同，不要照本文生成；那条线见 `AGENTS.md` 与 `.ai/design-system-index/patterns.md`。

## 0. 开工前：先判定任务类型，再清点

**顺序不能反**：先知道自己在做哪一种活，再决定清点到什么程度。跳过这一步直接写页面，结果一定是「拿骨架改原型」——骨架里没有的东西（宫格、整页详情、页级按钮组、待办入口）会被静默做丢，而且校验器查不出来。

### 0.1 三种任务，三套做法

| 判定 | 典型说法 | 第一动作 | 走哪节 |
| --- | --- | --- | --- |
| **A 新建** | 「做一个 XX 管理页」「表格 + 筛选 + 弹窗」 | 问清字段与操作，选组件 | §1–§7 |
| **B 原地对齐** | 「这页太乱，按中台规范改一下」 | `skills:audit` 出分级报告 | §8.1–8.2 |
| **C 按已有界面重建** | 「照这个原型/业务端重画」「换成中台规范但功能不能少」 | `skills:inventory` 出清点表，**交用户确认后才动手** | §0.2 → §8.3 |

判据只有一条：**有没有一份「必须照样实现」的现成界面**。有 → C（跨多屏、独立交付）或 B（单屏、原地改）；没有 → A。

### 0.2 清点表（C 必做，A/B 按需）

```bash
npm run skills:inventory -- --src <原型或业务端目录> [--nav <导航/路由文件>] [--route </workspace>]
# 产出 .page-inventory/inventory.json + inventory.md（后者给人过目）
```

它抽的是**结构事实**，不猜业务语义：路由与导航分组、每页标题/页签/按钮文案/表格列数/分页与页大小/弹层数/宫格容器数/控件数/交互函数名。

清点表必须**逐层列到四处**，缺一层就等于漏一层功能：

| 层 | 要清的东西 | 漏了会怎样 |
| --- | --- | --- |
| **外壳** | 顶栏一级目录、侧栏分组与子项（含折叠）、页头动作（待办/角标/主题切换/用户菜单）、面包屑分组前缀 | 整组入口被合并，用户第一眼就说「少了很多」 |
| **页面** | 有多少页、每页**路由**、标题、页签、页级按钮 | 整页漏做（本次漏了 3 页） |
| **弹层** | 每个弹层 / 抽屉：标题、页签、步骤、表格、按钮、**二级组件**（如 `ReleaseOperationsDialog → ReleasePanel`） | 弹层被当成「页面的附属」整批漏做——本次 8 个弹层一开始一个没算 |
| **区域** | 页内分区、表格列数、分页规格、内联弹层、宫格 vs 列表、四态 | 形态被替换（宫格→列表、整页详情→弹窗） |

三条读表要点：

- **数量对账那几行先核**：`源 .vue 57 / 页面 6 / 弹层 23 / 子组件 24 / 路由 6`。数字对不上就先别动手，说明目录给错了（设计器面板、图表组件都会被算成「页面」）。
- **一个文件挂多条路由是常态**：`AppCatalog.vue` 同时是 `/workspace`（应用管理）和 `/workspace/design`（应用设计）。这种要按**路由**还原成两个入口，不能按文件算一页。
- **弹层页签常在别的文件里**：页签数组放 `constants.ts`（`MANAGE_TABS`）、或硬编码在模板按钮上，工具已覆盖这几种形状；表格也可能是原生 `<table class="ws-table">`。若某个弹层显示「0 页签」而你知道它有页签，去读它 import 的常量文件，别信表的空列。
- `--route /workspace` 只列该路由前缀下的页面，用于「一次只改一个一级目录」时收窄范围。

**范围声明（硬性）**：清点表里有一列「本次交付」，每行必须填 ✓ / ✗。写 ✗ 的要在「理由」列说明并**交用户确认**。

- 不许自行判断「这层不属于本次范围」。宿主外框（顶栏一级目录）尤其容易被当成「别人的框架」私自排除——用户看到的是一整屏，你不搬就是你少画。
- 只做视觉、不做结构的说法不成立：形态（宫格/列表、整页/弹窗）属于视觉与交互，改它必须先说。

还原完成后用同一条命令验结构：

```bash
npm run skills:check-page -- --dir <交付页面目录> --against .page-inventory/inventory.json [--route /workspace] --shell <外壳文件>
```

`--against` 只查**有没有**（缺页/缺按钮/缺页签/缺表格/缺分页/缺宫格/缺导航分组），查不出形态对不对。报 0 error 才算结构齐；有 warning（原型标题是动态值的条目）要人工确认，不能当它不存在。

两条读结果的口径：

- **`--route` 必须给**：不给就会拿整个模块的原型比对，把别的路由的按钮算成缺口。只改一个一级目录时写 `--route /workspace`。
- **「挂多条路由」的条目降级为提示**：同一文件服务两条路由时，清点表里的按钮是并集，逐条比对必然一片红，此时只提示不报错，按路由人工核。清点表的标题取**路由 `meta.title`**（不是 `<h1>`），否则 `AppDesigner.vue` 的 `<h1>` 也叫「应用管理」，会和 `AppCatalog.vue` 撞名错配。

### 0.3 外壳规格（顶栏 / 侧栏 / 内容区，一律用现成 token）

后台的外壳不是自由发挥的地方：**中台规范已定义尺寸与三态**，照抄即可。自造一套的结果是同为「中台规范」的两个后台观感不同。

| 区域 | 口径 | 用什么 |
| --- | --- | --- |
| 顶栏 | 固定 **64px** 深色（亮暗两套主题下都保持深色），品牌标识 40px + 平台名 `--font-size-title-2`/600/纯白 | `height: var(--topbar-height)`、`background: var(--color-bg-deep)` |
| 一级目录 | 只切模块、不展开下级；`padding: 0 16px`；**常规** 90% 白字无底色 / **悬停** 纯白 + 12% 白底 / **选中** 纯白 + 22% 白底 + 3px 主题色贴底线 | `--color-on-solid-text`、`--color-on-solid-fill`、`--color-on-solid-fill-strong`、`--color-primary-solid` |
| 主题切换 | 两段式开关（亮色 / 暗色），落在深底上只用「白色透明叠加」表达状态 | `--color-on-solid-border` / `-fill` / `-fill-strong` |
| 用户区 | 整块可点，点开是**下拉菜单浮层**（不是裸 `<a>`、不是无响应） | `Popover` + `Menu` 或菜单列表 |
| 侧栏 | 宽 **210px**（`--sidebar-width`）、`padding: 16px 12px`、底色 `--color-surface`、右侧 1px 分隔 | `width: var(--sidebar-width)`、`padding: var(--space-4) var(--space-3)`、`border-right: 1px solid var(--color-border-1)` |
| 侧栏菜单 | `<Menu variant="tree">`：一级承载分组可折叠，二级承载页面；选中用品牌浅底。**图标只给一级**，二级靠缩进（16/28px）与树引导线表达层级 | `Menu`（不要自己写 `<div>` 列表） |
| 内容区 | 上下 32 / 左右 40；后台整屏不设 `max-width` | `padding: var(--space-7) var(--space-8) var(--space-8)` |

判据：**外壳里出现 `48px`、`216px` 这类自造尺寸，或顶栏用主色实底当选中态，就是写错**。

**滚动归属（写错就整页滚，顶栏与侧栏一起跑）：** 外壳 `height: 100vh; height: 100dvh; overflow: hidden`；中间 flex 层 `min-height: 0`；内容区（唯一滚动容器）`flex: 1 1 auto; min-height: 0; overflow-y: auto; scrollbar-gutter: stable`。写成 `min-height: 100vh` 就是这条最常见的错——内容把外壳撑高，document 接管滚动。逐项验收与实测脚本见 `references/acceptance.md` §12。

**侧栏 vs 全局菜单，二选一（别两套叠着上）：**

| 一级目录的形态 | 用什么 | 例 |
| --- | --- | --- |
| 目录内**只有一个页面**，或页面之间没共享上下文 | 全局菜单：顶栏承载分组，左栏只放页面 | 统一管理中心（工作台 / 运营管理 / 平台工具三组） |
| 目录内有**子模块、且子模块共享同一份上下文**（工作空间、企业、项目） | 模块侧栏：顶部放上下文卡（工作空间 / 企业切换），中间放子模块，底部放说明或帮助 | 应用管理（工作空间卡 → 应用工作空间 → 应用管理 / 应用设计） |

原型把模块挂在全局 Element Plus Layout 下、而你要给它加模块侧栏时，这是**设计决策**，不是实现细节：要么照原型不给侧栏，要么给侧栏并在清点表里写明理由交用户确认。**不许两边都做**（顶栏已经有一级目录，左栏再来一遍同名分组，用户会以为点了没反应）。

**一级目录多到放不下时：** 少于 8 个正常排布；8 个及以上或窄屏，用**横向滚动 + 右缘 32px 渐隐**（`mask-image: linear-gradient(to right, black calc(100% - 32px), transparent)`，mask 只用不透明度通道，`black` 不算配色），或把末尾几项折进「更多」。**禁止硬切**——半截字（`应F`）比溢出更像坏了。

> 侧栏 210 是**业务后台**口径；规范站自己的文档导航是 `--doc-sidebar-width`（268），别互相抄。

### 0.4 基础 reset 和字体：**别再手抄，组件库已经带**

`@jiaotongbang/ds-vue/styles`（即 `packages/ds-vue/styles/ds-vue.css`）开头第一段就是完整 reset，源文件是 `src/styles/global.css` 的 `@reset:start / @reset:end` 段：

```css
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { background: var(--color-bg); color: var(--color-text-1);
       font-family: var(--font-family-base); font-size: var(--font-size-body);
       line-height: 1.6; -webkit-font-smoothing: antialiased; }
h1,h2,h3,p,dl,dd,ul { margin: 0; }
button, input, select, textarea { color: inherit; font-family: inherit;
                                  font-size: inherit; line-height: inherit; }
:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }
```

**交付件 / 骨架 CSS 里不要再抄一遍。** 抄了必漏条，这个仓库已经漏了两次（都是同一天）：

| 漏的那条 | 症状 | 实测 |
| --- | --- | --- |
| `box-sizing` | 四周 8px 白边 / 提示条 62px 且三要素不齐 / 表格行 65px | 62 → 43、65 → 48 |
| `button,input,select,textarea { font-family: inherit }` | 磁贴、卡片这类**用原生 `<button>` 做容器**的地方，文字变成 `Arial 13.33px`（Chrome 给表单控件准备了 UA 字体），body 设了 `--font-family-base` 也管不到 | 14px Arial |

两个反直觉点，必须记住：

1. **`body` 上写了 `font-family` ≠ 所有元素都对。** `<button> / <input> / <select> / <textarea>` 不继承字体，只吃 UA 样式。所以「只检查 body」的自查是假的。
2. **越像骨架的 CSS 越容易漏。** 手写 reset 时人只记得 `box-sizing` 和 `body margin`，表单控件那一条总被跳过。

纯 HTML 交付（不引 `ds-vue.css`）才需要手抄，且必须**上面八条一条不少**。

**自查要用实测，不要只看声明**：在浏览器里对 3 个元素取 `getComputedStyle(el).fontFamily` —— 一个 ds-vue 组件（`Button`/`Select`）、一个原生 `<button class="xx-…">` 容器、一个表格单元格；三者都必须回 `"PingFang SC", "Microsoft YaHei", system-ui, sans-serif`。出现 `Arial` / `Times New Roman` 就是这条漏了。

### 0.5 页面骨架（照这个起手）

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button, Card, DataTable, Input, Tag } from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'

interface Row {
  id: string
  name: string
  status: string
  updatedAt: string
}

// TODO 替换为接口请求
const rows = ref<Row[]>([
  { id: 'JT-1001', name: '杭州东 — 宁波南', status: '已启用', updatedAt: '2026-12-01 09:20' },
])
const loading = ref(false)
const keyword = ref('')

const columns: DataColumn[] = [
  { key: 'id', title: '线路编号', width: 120 },
  { key: 'name', title: '线路名称' },
  { key: 'status', title: '状态', width: 100 },
  { key: 'updatedAt', title: '更新时间', width: 160, kind: 'stat' },
]

const filtered = computed(() =>
  rows.value.filter((r) => !keyword.value || r.name.includes(keyword.value)),
)
</script>

<template>
  <div class="page">
    <div>
      <h1 class="page-title">线路管理</h1>
      <p class="page-desc">维护线路基本信息与启用状态。</p>
      <div class="page-header-extra">
        <Button variant="primary">新建线路</Button>
      </div>
    </div>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">筛选</h2>
        <p class="section-desc">按线路名称搜索。</p>
      </div>
      <div style="display: flex; gap: var(--space-2)">
        <Input v-model="keyword" placeholder="搜索线路名称" />
        <Button @click="keyword = ''">重置</Button>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">线路列表</h2>
        <p class="section-desc">共 {{ filtered.length }} 条。</p>
      </div>
      <DataTable :columns="columns" :rows="filtered" :loading="loading" :row-key="(row) => String(row.id)">
        <template #cell-status="{ value }">
          <Tag tone="green">{{ value }}</Tag>
        </template>
      </DataTable>
    </section>
  </div>
</template>
```

要点：
- 根是 `.page`，内容分块 `.card`，每块开头 `.section-head`；页头用 `.page-title` / `.page-desc` / `.page-header-extra`。
- 这些类都在样式表里，**不要**自己写 `<div style="padding: 24px">` 代替 `.card`。
- **块间距只认父级 gap，见 §0.6（硬规则）**：竖排的块用 `.stack` / `.stack-tight`，不要给子组件传 class 或 `style` 求 margin。
- **页签属于卡片头**：`<Tabs>` 放在卡片**内部的顶部**——卡片本身 `padding: 0`，页签条单独一层用中台现成的 **`.tabs-bar`**（左右 24px + 1px 通栏分割线，并且它会把 `.tabs` 自己的下边框关掉），正文再包一层（`16px 24px 24px`）。**不要**放卡片外（会与卡片之间多一条 24px 缝），也**不要**塞进卡片的 padding 区（顶部多 24px 留白）。
  - **分割线只能画一次**：页签自带 `border-bottom: 1px`（线色 `--color-border-1`），容器再画一条就叠成 **2px 双线、深浅两种灰**，看起来像「页签下面压了一条灰线和模块分割线重叠」。容器用 `.tabs-bar` 就一劳永逸；自己造 `xx-card-tabs` 必须补 `.xx-card-tabs .tabs { border-bottom: 0 }`，校验器会拦没有配套的写法。
  - 这条只适用于「卡片头页签 + 筛选 / 表格」这种组合。**单独出现的页签**（页面级、工具栏里、不贴卡片边界）继续用 `.tabs` 自带的下边框，不要套 `.tabs-bar`。
- **尺寸档默认 `normal`，不要自己降档**：`<Pagination>`、`<Button>`、`<Input>`、`<Select>` 一律不写 `small` / `size="small"`。分页器小尺寸是 24px、正常 28px，卡片里再放个 32px 按钮，一屏就出现三套高度，用户一眼看出「尺寸不统一」。**「它在卡片 / 表格里」不是用小尺寸的理由**——只有用户点名某一处要小，才用，并在注释里写明是谁要求的。校验器对每处 `small` 都会给一条提示，属于「每次都要有意识决定」的项。
- **表格一格里两行文字**：主行 `<strong>`，副行用 `.ds-table-sub`（块级、`margin: 0`）。**不要**用 `.page-desc` 当副行——那是页级类，带 8px 上边距，放进单元格就是「副行顶上多一截」。
- **页头**：左侧「标题 + 副标题」与右侧动作区**垂直居中**（`align-items: center`）；`.page-title` 已 `margin: 0`、`.page-desc` 已 `margin: 8px 0 0`，标题↔副标题间距就是 8px，不要再叠 margin/padding。
- **外壳里不放说明性文字**：`统一身份与服务 / 能力建设中`、版本号、数据来源这类「讲现状」的文字一律不要，除非原型里它是业务信息。它们占位置、还容易被当成功能。
- **表格行高 = `--size-row`（48px）**，紧凑档 `--size-row-compact`（44px）。不要用 `td` 的额外 `padding` 把行撑高，也不要给整张表写死 `height`。
- 页面自己的布局（如筛选控件宽度）**可以**写在 `<style scoped>` 的自定义类里——校验器认这种类名，不必为了过校验把宽度塞进模板的 `style=`。颜色 / 字号仍然只能用变量。
- **没有 `PageHeader` 组件**：那是演示站自己的 `vue/src/components/PageHeader.vue`，不在包里。
- `DataTable` 的 `rowKey` 是**必填**（`(row) => string`），漏了行会错位；用 `#cell-<key>="{ row, index, value }"` 时，**`row` 的类型是 `Record<string, unknown>`**，要拿具体类型得写 `row as unknown as 你的类型`（直接 `row as 你的类型` 会报 TS2352）。

### 0.6 块间距只认父级 gap（硬规则，已复发多次）

**症状**：两个内容块之间**贴死 0px**——按钮行压在上一个输入框底边上、结果框贴着「执行试算」按钮、说明段顶着表单。**成因**：容器自己没有纵向间距，靠子元素的 `margin` 顶开；而 reset 已把 `h1~h6 / p / pre` 的 margin 归零，组件根（`Textarea`、`DataTable` 这类多根组件）也不继承外部 `margin` —— 于是「有 margin 的碰巧有间距，没 margin 的立刻贴死」，同一页里一半正常一半 0px。

**写法**：
```vue
<!-- 竖排多块：父级给 gap，子元素一律不带 margin -->
<div class="stack-tight">        <!-- 12px；跨区块用 .stack(16) / .stack-loose(24) -->
  <h3>逻辑扩展</h3>
  <Textarea v-model="code" :rows="12" />
  <div>…按钮行…</div>   <!-- 按钮行也是普通块，靠 gap 排 -->
</div>
```

1. **间距只写在容器上**：`.stack`（16，区块之间）/ `.stack-tight`（12，区块内元素）/ `.stack-loose`（24，大区段）。三个类都自带 `display:flex; flex-direction:column`，单独用即可。节奏三档：页头 → 首个卡片 24、卡片之间 24、卡片内区块 16、区块内元素 12。
2. **`gap` 只管「行列之间」，管不到列内部**。`grid-template-columns: repeat(auto-fit, …)` 的多列布局里，每一列如果自己还堆了「标题 + 输入 + 按钮行 + 结果」，**那一列也要 `class="stack-tight"`**——本次事故就是这样：外层 `gap: 12px` 看着有间距，列内四块全贴死。
3. **禁止三种拼法**：子元素 `margin-top` / `margin-bottom`；给组件传 `style="margin-*"`（多根组件吞 attrs，静默失效）；`> * + *` 或 `+ *` 批量加 margin（一处改动波及全站，与 reset 打架）。只有「贴边框的微调」（如单元格副行 `margin: 0`）才允许写 margin——判断标准是「这块留白属于块与块的关系吗」，是就必须走 gap。
**自检**：从上往下扫一遍，凡是「按钮行 / 结果区 / 说明段 / 第二个输入框」紧贴上边界的地方，就是漏了父级 gap。批量扫法见 `references/acceptance.md` 的「间距体检」脚本。

## 1. 七类页面 → 组件映射

| 页面类型 | 结构 | 主要组件 | 必须覆盖的状态 |
| --- | --- | --- | --- |
| 数据列表 | 页头 + 筛选卡 + 列表卡 | `Input`/`Select`/`DateRangePicker`、`DataTable`、`Tag`、`Dropdown`（行操作） | 空 `Empty` / 加载 `Skeleton` / 错误 `Alert` |
| 查询筛选 | 独立筛选卡，条件多时用可折叠分组 | `Form`+`FormItem`、`Collapse`、`Tag` 回显已选条件 | 无条件的默认态、重置后回到全量 |
| 新增/编辑 | 字段 ≤8 用 `Modal`，>8 用 `Drawer` | `Form`+`FormItem` + 录入组件 + 底部 `Button` | 校验错误 / 提交中 / 关闭确认 |
| 详情 | 页头 + 多张 `Card` | `Descriptions`、`Timeline`（流转）、`Steps`（进度）、`Tabs`（分节） | 加载骨架 / 字段缺失显示「—」 |
| 统计看板 | `Row`/`Col` + 卡片内图表 | `StatCard`/`Statistic`、`Chart`（9 图形） | 空数据 / 时间范围切换 loading / 暗色 |
| 配置管理 | 左 `Menu`/`Tree` + 右 `Form` | `Menu`、`Switch`、`InputNumber`、`ColorPicker`、`IconPicker`、`Upload` | 未保存提示 / 分组折叠 / 只读态 |
| 多步骤 | `Steps` + 分步内容 + 固定底栏 | `Steps`、`Form`、`ResizeBox`（左右分栏） | 步骤校验 / 上一步禁用 / 放弃确认 |
| 目录 / 卡片墙 | 页头 + KPI 条 + 范围页签 + 筛选行 + 卡片墙（可切列表） | `StatCard`、`Tabs`（带计数）、`Input`+`Select`+`Button`、`Dropdown`（卡片更多）、`Tag`、`Pagination` | 两种空态（见下）/ 加载 / 卡片墙与列表双视图 |

> 真实样例页路径（想看实际写法就打开）：`/components/table`、`/components/input`、`/components/form`、`/components/descriptions`、`/charts`、`/components/menu`、`/components/steps`。
> 各页实测用了哪些组件，见 `references/tb-ds/v1/patterns.md` 第 1、2 节。

### 1.1 目录 / 卡片墙页的四条硬口径

这类页（应用中心、模板库、工作台）看着自由，其实最容易出「每页都不一样」的问题。

1. **KPI 条必须一行排满。** 栅格 `repeat(auto-fit, minmax(160px, 1fr))`：4 张卡在 734px 内容区仍能一行（4×160 + 3×16 = 688），窄了才换行。用 `minmax(200px,1fr)` 会掉成 3+1，看着像坏了。KPI 张数 ≤ 4 时固定一行。
2. **KPI 取数口径要跟页签讲清楚。** 范围页签（全部 / 我负责 / 收藏）切换时，KPI 是否跟着变必须二选一并写在页面注释里；原型通常**不变**（全局口径），那就别跟着筛。
3. **卡片图腾必须有区分度，且只有一种画法。** 图标按种子从**字面量图标池**里取（`const APP_ICONS = ['users','building',…]`），底色**必须**用中台骨架 `.app-icon is-<tone>`（渐变圆角方块 + 白图形，见 `tb-ds-tokens` §1.1.1）——不要用「浅底 + 同色图标」的标签画法。十张卡同一个图标、或页面里写 `#1966ff` 当装饰色，都属于「看起来做了其实没做」。
4. **双视图只保留一个分页器。** 卡片墙 / 列表切换时，列表用 `DataTable` 且 `:pager="false"`，页面底部只留自己的 `Pagination`——`DataTable` 自带内建分页，不关就是两个分页器。

## 2. 四态必须写全（最容易漏）

| 状态 | 判定 | 用什么 |
| --- | --- | --- |
| 空 | 请求成功、`rows.length === 0` | `Empty`（可带 `illustration="empty-search"` 之类） |
| 加载 | 首次进入 / 切换筛选 | 表格用 `DataTable` 的 `loading`；骨架用 `Skeleton`；局部用 `Spinner` |
| 错误 | 请求失败 | `Alert tone="danger"` **旁边**放 `Button` 重试；`Alert` 没有插槽，按钮塞进去会被静默丢弃，只剩一条红字。**不要**只弹一个 toast 就留白页 |
| 无权限 | 403 | `Result`（无权限模板），不要显示空表格 |

**空态 / 占位页一律用 `Empty`**：它自带规范的四套缺省页插画（`default` / `search` / `filter` / `data`）。不要拿 `Icon` + 文字 + 一句话自己拼「占位页」——拼出来的既没有插画，语义也对不上（列表空 = `search`/`filter`，功能未开放 = `default`）。

```vue
<!-- 对 -->
<Empty size="lg" title="低代码平台" description="能力建设中，敬请期待。" />
<!-- 错：自拼占位页，没有规范插画 -->
<div class="card"><Icon name="database" /><h2>低代码平台</h2></div>
```

**图标名必须写字面量**：`<Icon name="package" />`。写 `:name="expr"` 校验器查不到，拼错（如 `wand` 不存在）只会静默渲染成 fallback `?`。

```vue
<DataTable v-if="rows.length" :columns="columns" :rows="rows" :loading="loading" />
<Empty v-else-if="!loading" description="还没有线路，先新建一条" />
<Skeleton v-if="loading && !rows.length" :lines="6" />
<Alert v-if="error" tone="danger" :title="error" />
```

### 2.1 空态要分两个分支，别只写一种

目录页 / 列表页的「空」有两种，文案和动作不一样，合成一个就被用户骂「死路」：

| 分支 | 判定 | 文案 + 动作 |
| --- | --- | --- |
| **首个空**（还没有任何数据） | 无筛选条件 + 总数 0 | 引导创建：`还没有应用，先建一个` + 主按钮「创建应用」 |
| **筛选空**（有数据但没命中） | 有筛选条件 + 结果 0 | 给出路：`没有找到匹配的应用` + 「清除筛选」次按钮 + 「创建应用」主按钮 |

判据：点了「清除筛选」必须回到全量；「创建」在两个分支里都在（用户想建的意图不该因为筛不出来而被堵死）。

## 3. 筛选区动作按钮（固定写法，全站一致）

```vue
<Button variant="primary" @click="search">查询</Button>
<Button @click="reset">重置</Button>
```

- **查询** = 主按钮 `variant="primary"`；**重置** = 默认灰描边按钮（**不写 variant**）。
- 两个**都只放文字**，不加图标。
- 只有「更多条件 / 收起」这类**展开动作**才用 `variant="text"`，不要与重置并排混用。
- 判据：查询蓝实底、重置灰框深字、两者都没有图标。不符合就是写错。

## 3.1 表单与弹窗（列数 / 宽度 / 标签间距，三个高频错）

**列数按容器宽度定，不按习惯定。** `Form` 的 `columns` 档位：`1` / `2` / `3` / `'auto'`。

| 场景 | 用什么 |
| --- | --- |
| 弹窗 `size="sm"` / `"md"`（≤ 640px） | `:columns="1"` —— 窄弹窗一行两个字段会把每个字段压到 200px 出头，标签和占位符全挤 |
| 弹窗 `size="lg"` / `"xl"` 且字段 ≥ 6 | `:columns="2"` 或 `:columns="'auto'"` |
| 整页表单（内容区 ≥ 900px） | 默认 `2`，字段很多才 `3` / `'auto'` |

判据：**一行两个字段时，每个字段还放得下「4 字标签 + 24 字占位符」吗？** 放不下就是列数错了。

**表单宽度跟着容器走，不要写死。** `Input` / `Select` 在 `.frm-field` 里已经 `100%` 铺满栅格列。出现「右侧一大片空白」只有两种原因：① 栅格列数不对（上面那张表）；② 自己给控件写了 `width: 240px` 这类固定值。两种都不许。

**标签与必填星号之间不许有空格。** 星号间距由 `.frm-req` 的 `margin-left: 4px` 决定。禁止：

- 在 `label` 文案里带尾部空格或 `&nbsp;`（`label="产品名称 "`）去「调间距」；
- 在模板里把 `{{ label }}` 和 `<i class="frm-req">*</i>` 写在不同行——换行会被压成一个空格，和 4px 外边距叠加成 8-9px，看起来就是个空档。

同理，任何地方都不许用空格/`&nbsp;` 做间距——用 `gap` 或 `margin`。

**标签压在控件上方，不要做成左列。** 弹层字段优先 `Form` + `FormItem`（默认就是 `layout: vertical` + `columns: 2`）。手写「标签 + 控件」行时必须：

- 行方向是列（标签独立一行），栅格 `grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))` —— ≥600px 自然两列、窄弹窗自然一行一个；
- 标签不写固定宽度。`flex: 0 0 96px` 这种左列，7~8 字标签立刻换行，控件被挤到 200px 出头，右侧就是「一大片空白」；
- 标签 `white-space: nowrap`（竖排下不会撑宽），长标签不折行。

**弹层宽度照原型，不按档位拍脑袋。** 原型写了 `width="min(1500px, 96vw)"` / `size="920px"` 就照它——`Drawer` 收数字（`:width="920"`），`Modal` 只有 sm 400 / md 520 / lg 640 / xl 820 四档，取最接近且不小于所需的档。原型没写时按内容反推：表格 `列数 × 140 + 操作列 160`；表单一行一个 480 起、一行两个 720 起。**`lg`(640) 放不下 4 列以上的表格**，会横向滚动、末列（状态 / 操作）被切掉——本项目就是这么把抽屉从 `lg` 改成 `920` 的。

## 4. 数据层约定（默认 mock，不生成 api/ 与 store/）



1. 数据用 `const rows = ref<T[]>([...])`，并在上方写 `// TODO 替换为接口请求`。
2. 不要凭空创建 `src/api/*.js`、`src/store/*.ts`、`axios` 封装——用户没给接口契约时，编出来就是废代码。
3. 时间统一字符串 `YYYY-MM-DD HH:mm`（与中台演示一致），不要 `new Date()` 直接塞进表格。
4. 金额/数量列在 `DataColumn` 里用 `kind: 'number' | 'stat'`，让对齐走右对齐。

## 5. 交互清单（每类页面至少这些）

- 查询 / 重置：重置要把所有筛选字段清空并回到全量。
- 分页：`DataTable` 自带内建分页（`pager` / `pageSize` / `@update:page`）；需要页脚独立分页器时用 `Pagination`。**同一页只用一种**。
- 行操作：≥3 个操作收进 `Dropdown`；危险操作用 `Popconfirm` 二次确认。
- 弹窗关闭：`v-model:open`；有未保存内容时用 `Popconfirm` 拦一道。
- 提交：`Button loading` + 禁止重复点；成功后 `message.success('已保存')`。
- 离开拦截：多步/长表单切步时给「放弃填写」确认。

## 6. 弹层里有页签 → 面板常驻 + 同格叠放（硬规则，弹窗 / 抽屉 / 二级页签同口径）

多页签弹层切页时高度跳动是明确禁止的。做法：**所有面板常驻挂载 + 同格叠放**，高度由最高页签决定。

```css
/* 面板区：高度取最高页签；超视口由面板自己滚。不能用 display:none */
.xx-tab-panels {
  display: grid;
  flex: 0 1 auto;
  min-height: 0;
}
/* 只对面板容器的直接子级生效——这条限定是保命的，见下面第 1 个坑 */
.xx-tab-panels > .xx-tab-panel {
  grid-area: 1 / 1;
  min-width: 0;
  overflow-y: auto;
  scrollbar-gutter: stable;
}
.xx-tab-panels > .xx-tab-panel:not(.is-active) {
  visibility: hidden; /* 不可见、不可聚焦，但仍占位撑高度 */
}
```

禁止：`display: none`、`{tab === 'a' && …}` 条件渲染、`v-if="tab === 'a'"` 链、`key={activeTab}` / `:key="tab"`、用 `opacity: 0` 代替隐藏。
整个弹窗封顶 `max-height: min(calc(100vh - 96px), 85vh)`，标题栏 / 页签栏 / 底栏固定不滚。

**两个必踩的坑：**

1. **叠放规则必须限定父级（`>`）。** 把 `.xx-panel:not(.is-active){visibility:hidden}` 写宽了，弹层里「只是拿这个类当普通容器」的块会被一起隐藏——本项目因此出过整个弹窗空白、查了半天 CSS 的事故。
2. **二级页签同口径。** 弹窗里的分段页签（成员角色 / 发布授权 / 管理员这类）也是页签，一样不许 `v-if` 链；直接再嵌一组 `.xx-panels.is-nested`。

**条件渲染的实际代价**（说服自己别偷这个懒）：面板被销毁重建后，表单填一半切回来是空的、表格分页回第 1 页、滚动位置丢失；同时非活动面板不占位，弹窗高度塌回当前页签，切页签整窗跳动。

**校验器会拦**：面板元素上带 `v-if` 比较页签变量、整份文件走 `v-if` 链、对面板用 `display: none` / `opacity: 0`、叠放规则没写 `>`（最后一条是提示）。**满屏弹层也要留边**：宽 `calc(100vw - 120px)`、高 `calc(100vh - 90px)`（左右 60 / 上下 45）、`--radius-xl` 圆角、`--shadow-hover` + `--color-mask` 遮罩；禁止 `inset: 0` 铺满。**带蒙层的弹层必须锁背景滚动**：打开时把 `body` 和外层那个真正的滚动容器（本项目是 `.ct-main-body`）一起置 `overflow: hidden`，关闭恢复；只锁 `body` 拦不住它（验收见 `acceptance.md` §13）。

## 7. 生成完先自查（26 条，缺一条就别交付）

1. 根是 `.page`，每块是 `.card` + `.section-head`（没有自写 padding 容器）。
2. 无 `#RRGGBB` / `rgb(` / 裸 `px` 字号：`grep -nE '#[0-9a-fA-F]{6}|rgb\(|font-size:[[:space:]]*[0-9]+px' <文件>`。
3. 通用控件是组件，不是 `<button class="ds-btn">`：`grep -n 'class="ds-btn' <文件>`。
4. 图标名都在注册表里（逐个对 `icons.md`）。
5. 四态齐全（空 / 加载 / 错误 / 无权限）。
6. **筛选区固定**：查询 = `variant="primary"`、重置 = 默认灰描边，两者都不带图标（§3）。
7. 用到的 props 都能在 `api.md` 里找到（**没有编造 props**）。
8. 回退 Element Plus 的地方有注释说明原因。
9. `vue-tsc --noEmit` 能过（若项目已配置）。
10. **有清点表就必须 `--against` 过**：`skills:check-page -- --dir <目录> --against .page-inventory/inventory.json` 0 error。这一步查的是「原型有、你有没有」——缺页、缺按钮、缺分组全在这里现形。
11. **清点表「本次交付」列已填满**，每个 ✗ 都有理由且用户确认过。没填就是没清点，不算完成。
12. **外壳与基础排版就位**：顶栏 = `--topbar-height`、侧栏 = `--sidebar-width`、一级目录三态走 `--color-on-solid-*`。reset 由 `ds-vue.css` 提供，**骨架 CSS 里不许再手抄**；有 `--css` 时校验器会拦「只抄一半」（有 `box-sizing` 没有表单控件 `font-family: inherit`）。
13. **空态用 `Empty`、图标名写字面量**：占位页 / 空列表不许 `Icon` + 文字自拼；`<Icon>` 不许 `:name="expr"`（拼错只会渲染成 `?`，校验不到）。数据文件里的图标名同样算数（见第 21 条）。
14. **表单列数 / 宽度 / 标签间距**：窄弹窗（sm/md）`:columns="1"`；控件不写死宽度；标签与星号之间无空格（见 §3.1）。
15. **卡片头页签用 `.tabs-bar`**：页签条只有一条通栏分割线（容器画），`.tabs` 的 `border-bottom` 必须是 0。实测把两条都留着会叠成 2px 双线、而且深浅两种灰。校验器会拦「自造卡头类」与「画了线却没关页签线」。
16. **没有 `small`**：`grep -nE 'small|size="small"' <文件>` 必须为空。分页器 / 按钮 / 输入框默认 normal 档；降档只允许在用户点名的那一处，并写注释说明是谁要求的（校验器对每处 `small` 给提示）。
17. **同一行控件同档同高**：分页器、工具栏这类「一组小方盒」里，页码 / 箭头 / 省略号 / 每页条数选择器 / 跳页输入必须同一个高度，切 `small` 时整组一起变。数一下实际像素（`getComputedStyle(el).height`）而不是看代码——`Pagination` 的 `small` 档曾只压了页码按钮，每页条数选择器还是 28px，一行里一大一小。
18. **字体族实测**：对组件内文字、原生 `<button>` 容器内文字、表格单元格各取一次 `getComputedStyle().fontFamily`，必须回 token 值（见 §0.4）。
19. **页签面板常驻**：`grep -nE 'v-(else-)?if="[^"]*[Tt]ab' <文件>` 为空；面板不用 `:key` 绑页签变量；CSS 里对面板没有 `display: none` / `opacity: 0`，叠放规则写了 `.xx-panels >`（§6）。
20. **弹层表单标签在上、宽度自适应**：标签不写固定宽度，栅格 `minmax(280px, 1fr)`；一列还是两列由容器宽度决定（≥600 两列）（§3.1）。
21. **弹层宽度照原型**：原型给了宽度就照抄；`Drawer` 用数字、`Modal` 取够用的档。里面放 `DataTable` 时不许用 `lg`(640)（§3.1）。校验器对「弹层里有表格却没给足宽度」给提示。
22. **数据文件里的图标名也过注册表**：`icon: '…'` 字面量（mock / 常量池 / 导航配置）都会被打包进页面，拼错只在界面上表现为 `?`。`check-page --dir` 会扫同项目 `src/**/*.{ts,vue}` 一起校验。
23. **外壳二选一**：一级目录内有共享子模块才给模块侧栏，否则用全局菜单；不许顶栏一级目录 + 左栏同名分组重复一遍。一级目录 ≥8 个时用「滚动 + 右缘渐隐」或折进「更多」，不许硬切（§0.3）。
24. **目录 / 卡片墙四条**：KPI 一行排满（`minmax(160px,1fr)`，≤4 张不换行）、KPI 取数口径写清是否随页签变、卡片图腾用 `.app-icon is-<tone>`（渐变磁贴 + 白图形，见 `tb-ds-tokens` §1.1.1）、双视图只留一个分页器（§1.1）。
25. **空态两个分支都在**：首个空（引导创建）与筛选空（清除筛选 + 创建）文案动作不同，点「清除筛选」回全量（§2.1）。
26. **块间距为 0 的一处都没有**：竖排多块用 `.stack` / `.stack-tight`，**多列布局的每一列自己也要 stack**（`gap` 管不到列内）；不许子元素 `margin` 或给组件传 `style="margin-*"` 拼间距。按钮行 / 结果区 / 说明段贴住上一块就是这个问题（§0.6）。

## 8. 已有界面：原地对齐 与 重建

**判断你在做哪一式**：改动落在原文件、一屏一屏换 → **原地对齐**（8.1–8.2）；产物是新的独立交付件、要跨多屏照原型重画 → **重建**（8.3）。两式共同前提都是 §0.2 的清点表——没清点就不知道要保什么。

### 8.1 先审计，不要先改

```bash
npm run skills:audit -- --dir <存量页面目录> [--md audit.md]
```

它出的是**分级报告**，不是通过/失败（存量项目第一轮不可能全绿，拿 `skills:check-page` 去卡只会得到一屏红字）：

| 级别 | 含义 | 典型项 |
| --- | --- | --- |
| **A 必须改** | 与规范直接冲突，改完才能算「用了中台」 | 模板 / `<style>` 里的色值字面量、px 字号、裸标签 + `ds-` 类冒充组件 |
| **B 建议改** | 影响观感与完整性，不影响编译 | 根不是 `.page`、整页 0 个中台组件、原生表单控件、四态缺、固定 px 宽度过多 |
| **C 不用管** | 列出来是为了让你知道「这些不是问题」 | UnoCSS 原子类、页面自有类、来源不明的项目类 |

报告里最有用的两个数是**组件构成占比**（中台 / Element Plus / Avue / vxe / 原生）和**按 A 类排的页面顺序**——前者估工作量，后者定动刀次序。

### 8.2 五个阶段（每阶段可独立验收，不要跳）

1. **盘**：跑 `skills:audit`，把报告交给页面 owner 过一遍。C 类里「来源不明」的类让他确认真身（多半是他们自己的 scss），确认过的不再出现。存量页跨多屏时，同时跑一次 `skills:inventory`，把**页数 / 导航分组 / 每页按钮数**对一遍——审计只看单页质量，看不见「少做了两页」。
2. **定边界**：逐页回答一个问题——**这一屏只做视觉对齐，还是要换组件体系？**
   - 只对齐视觉（配色、间距、圆角）→ 改 A 类 + `<style>` 里的字面值换成变量，**不动组件**。改动小、风险低。
   - 换组件体系（`el-*` → ds-vue）→ 按 `tb-ds-components` §4 裁决：能用 ds-vue 的换，该回退 EP 的留住并写注释。`avue-crud` 页面按 §4.3 的检查单逐项迁移。
   - **一屏只能选一种，不许半屏**。
3. **改一屏**：以 `examples/` 里同类型页面为骨架重排（列表 / 筛选 / 表单 / 详情 / 看板 / 配置 / 多步），四态补全，筛选区按钮按 §3。**一次只提交一屏**。
4. **验一屏**：`npm run skills:check-page -- --dir <这一屏所在目录>` 必须 **0 问题**（此时它才是严格模式，因为这一屏已经是中台页面了）；再按 `references/acceptance.md` 走一遍肉眼项；最后 `vue-tsc`。
5. **锁**：在这屏文件头写一行注释（`<!-- 已按中台规范对齐，改动前看 .github/skills/tb-ds-pages -->`），下一个 AI / 同事不会又把它改回去。

### 8.3 重建：照已有界面重画（独立交付件）

改的不是原文件，而是按原型另做一套（换框架、换组件库、做成单文件交付、给别的平台用）。**这式的风险不是「改坏」，是「做丢」**——没人会发现少了什么，因为没人拿原版逐条对。

铁律：

1. **清点表先行，用户确认后才动手**（§0.2）。范围声明没填满就开工 = 违规。
2. **外壳与页面一起算**。顶栏一级目录、侧栏分组、页头动作（待办/角标/主题/用户菜单）、面包屑前缀，都是「用户看得见的东西」。宿主外框不搬，必须在清点表里写 ✗ + 理由 + 用户点头；不许默不作声。
3. **形态跟你走不了**。原型是宫格就画宫格，是整页详情就不要改成弹窗，是页签就不要改成下拉。形态不是「可以优化的细节」，它决定用户点几下。
4. **字段与文案照抄**，包括 `—`、`待设置`、`无开通依据` 这类兜底文案——它们通常是业务约定，不是随手写的。
5. **不许加原型没有的模块**。统计卡、概览图、额外的筛选下拉，一个都不许自己加；要加先问。
6. **页面顺序**：外壳 → 入口最多的一页 → 其余。每做完一页跑一次 `--against`，别攒到最后。

做完给验收时列三样：清点表（含 ✓/✗ 与理由）、`--against` 输出、哪些形态是照抄哪些是自己决定的。

### 8.4 三个硬约束

- **不做「顺手重构」**：改造范围 = 审计报告里列出、owner 认过的项。看到别的问题先记下来，不要当场改。
- **不换业务逻辑**：字段、校验、接口、权限码、埋点一个都不能动。改造只碰「长什么样」和「用什么组件」。
- **不改公共组件去迁就某页**：需要新能力走 `tb-ds-authoring`，不要在页面里 hack 组件。

## 9. 什么时候读 references

| 情况 | 读什么 |
| --- | --- |
| 要看「某类页面实际用了哪些组件、几张卡」 | `references/tb-ds/v1/patterns.md` |
| **要抄一个能过类型检查的完整页面** | `examples/`（7 个页面，见 `examples/README.md`） |
| **交付前逐条自查** | `references/acceptance.md`（《页面验收清单》） |
| 要确认某组件的 props / slots | 同目录下 `tb-ds-components` skill 的 `components/<name>.md` |
| 要选颜色/间距/字号 | `tb-ds-tokens` skill |
| 要判断能不能用某个控件（EP 兜底） | `tb-ds-components` skill 的「回退裁决表」 |

**读取指令**：不确定结构长什么样时，先读 `examples/01-list.vue`（最常见）或对应类型那一个，再动手写；不要凭空发明骨架。

## 10. 边界（不要越界）

- 只生成**页面**，不改组件库；组件缺能力 → 走 `tb-ds-authoring`。
- 不新增依赖、不改 `package.json`。
- 不生成路由文件（用户的 router 结构未知）；页面写完告诉用户"挂在哪个路由"由他决定。
- **不整页重写已经在用 `avue-crud` / `avue-form` 的页面**。业务端这两套是主力，`option` 对象驱动、没有模板结构；把它们换成 `DataTable` + `Form` 等于重写（列配置、权限码、导出、批量动作全要跟着改）。**方向是迁到 ds-vue，但一次只换一屏**，单屏验收通过再动下一屏，见 `tb-ds-components` §4.2。
