export const GI = 'src/styles/global.css'
export const PG = 'src/styles/pages.css'

const INDEX_ROWS = [
  ['按钮 Button', '20-按钮 Button', '/components/button'],
  ['图标 Icon', '21-图标 Icon', '/components/icon'],
  ['标签 Tag', '22-标签 Tag', '/components/tag'],
  ['输入框 Input', '23-输入框 Input', '/components/input'],
  ['选择器 Select', '24-选择器 Select', '/components/select'],
  ['单选 / 复选', '25-单选与复选 Radio-Checkbox', '/components/radio'],
  ['表单 Form', '26-表单 Form', '/components/form'],
  ['日期与时间范围', '27-日期与时间范围 DatePicker', '（表单内）'],
  ['表格 Table', '30-表格 Table', '/components/table'],
  ['分页器 Pagination', '31-分页器 Pagination', '/components/pagination'],
  ['数据卡片 Data Card', '32-数据卡片 Data Card', '/components/data-card'],
  ['选项卡 Tabs', '33-选项卡 Tabs', '（低代码平台/市场页）'],
  ['菜单 Menu', '40-菜单 Menu', '/components/menu'],
  ['警告提示 Alert', '41-警告提示 Alert', '/components/alert'],
  ['全局提示 Message', '42-全局提示 Message', '/components/message'],
  ['轻提示 Toast', '43-轻提示 Toast', '（组件内）'],
  ['居中弹窗 Modal', '44-居中弹窗 Modal', '/components/modal'],
  ['抽屉弹窗 Drawer', '45-抽屉弹窗 Drawer', '/components/drawer'],
]

export const specsA = [
  {
    file: '00-中台设计规范总览',
    title: '中台设计规范总览',
    aliases: ['交通帮中台设计规范', 'Design System Index'],
    tags: ['中台规范', '设计系统', 'index'],
    source: 'src/styles/global.css + src/styles/pages.css + src/components',
    route: '/',
    summary: '交通帮中台设计规范的唯一入口。用于其他平台**1:1 引用**（拷贝源码），不是风格参考。',
    callout: [
      '> [!important] 引用方式',
      '> 1. 拷贝 [[01-接入指南-1比1引用]] 中列出的文件到目标项目；',
      '> 2. 页面只写类名 + 语义变量，**禁止**任何裸色值（`#RRGGBB` / `rgb()`）与自造尺寸；',
      '> 3. 需要新组件时先在本库补规范，再回到业务项目使用。',
    ].join('\n'),
    variants: [
      '**规范分成两层**：`global.css`（变量 + 基础骨架 + 少量通用类）、`pages.css`（组件类，全部消费语义变量）。',
      '**主题**：`:root` 与 `:root[data-theme=\'dark\']` 双套映射，切换主题只切 `data-theme`，业务样式零改动。',
      '**最小字号 14px**，正文与辅助同级，靠字重与文字色分层。',
      '**圆角只用 4 / 6 / 8 / 12**，阴影只用 5 档 `--shadow-*`。',
      '**间距基数为 4**，常用 4 / 8 / 12 / 16 / 24 / 32。',
    ],
    rules: [
      '组件类名统一 `ds-` 前缀（`ds-btn` / `ds-table` / `ds-radio` / `ds-checkbox` / `ds-divider`），其余组件用语义短名（`inp` / `sel` / `tag` / `tabs` / `mdl` / `drw` / `msg` / `alert` / `pg` / `dsc`）。',
      '组件根节点可直接带状态类：`is-active` / `is-hover` / `is-focus` / `is-error` / `is-disabled` / `is-readonly` / `is-open` / `is-selected`。',
      '所有图标来自统一图标库 [[21-图标 Icon]]，不在业务里内联散装 SVG。',
    ],
    extra: [
      '## 笔记目录',
      '',
      '| 分组 | 笔记 | 规范页路由 |',
      '| --- | --- | --- |',
      '| 接入 | [[01-接入指南-1比1引用]] | — |',
      '| 设计变量 | [[02-设计变量-颜色]] / [[03-设计变量-字体]] / [[04-设计变量-尺寸圆角边框阴影]] | `/variables/*` |',
      '| 布局 | [[10-布局与骨架]] / [[11-栅格]] / [[12-间距]] / [[13-分割线]] | `/components/layout · grid · space · divider` |',
      ...INDEX_ROWS.map(([name, note, route]) => `| 组件 | [[${note}]] | \`${route}\` |`),
      '| 交互 | [[50-交互细节与状态]] | — |',
      '| 资产 | [[90-代码资产清单]] | — |',
      '',
      '## 组件清单（按规范页分组）',
      '',
      '| 分组 | 组件 |',
      '| --- | --- |',
      '| 通用 | 按钮 / 图标 / 表格 |',
      '| 布局 | 分割线 / 栅格 / 布局 / 间距 |',
      '| 数据展示 | 数据卡片 / 标签 |',
      '| 数据输入 | 输入框 / 选择器 / 单选框 / 复选框 / 表单 |',
      '| 导航 | 分页器 / 菜单 |',
      '| 反馈 | 警告提示 / 全局提示 / 抽屉弹窗 / 居中弹窗 |',
    ].join('\n'),
  },

  {
    file: '01-接入指南-1比1引用',
    title: '接入指南：1:1 引用中台组件',
    aliases: ['How to reuse design system'],
    tags: ['中台规范', '接入', 'guide'],
    source: 'src/styles、src/components、src/utils',
    summary: '把中台组件搬到其他平台的完整步骤：拷贝哪些文件、依赖什么、怎么初始化主题、怎么验证。',
    variants: [
      '技术栈：React 18 + TypeScript + 原生 CSS 类名（**不依赖任何 UI 框架**，可移植到 Vue / 原生 HTML）。',
      '样式入口顺序：`global.css` → `pages.css`（顺序不能反，`pages.css` 会覆盖 `global.css` 中的同名类，例如 `.tag`）。',
    ],
    rules: [
      '**必拷**：`src/styles/global.css`、`src/styles/pages.css`。',
      '**按需拷**：`src/components/*`（Select / DatePicker / TimeRangePicker / Toast / CopyButton / ThemeSwitch / PageAnchor 等）、`src/utils/*`（theme / clipboard / useClosingTransition / pressRipple / scrollEdges）、`src/icons`（图标统一来源）。',
      '**不要拷**：`src/pages/*`（这是规范站的展示页）、`src/styles/admin-preview.css`（后台样板预览专用）、`src/低代码平台/**`。',
      '**主题**：`<html data-theme="dark">` 切暗色；`src/utils/theme.ts` 提供读写与系统偏好跟随。',
      '**图标**：`import Icon from \'../icons\'` → `<Icon name="plus" size={16} />`，尺寸只用 14 / 16 / 20 / 24 / 32。',
      '**字体**：`--font-family-base` 已包含 PingFang SC / Microsoft YaHei / system-ui，无需额外引入字体文件。',
    ],
    extra: [
      '## 三步接入',
      '',
      '```bash',
      '# 1. 拷贝样式与组件（示例）',
      'cp src/styles/global.css  <target>/src/styles/',
      'cp src/styles/pages.css   <target>/src/styles/',
      'cp -r src/components      <target>/src/',
      'cp -r src/icons           <target>/src/',
      'cp -r src/utils           <target>/src/',
      '```',
      '',
      '```tsx',
      "// 2. 入口按顺序引入样式（main.tsx）",
      "import './styles/global.css'",
      "import './styles/pages.css'",
      '```',
      '',
      '```html',
      '<!-- 3. 直接写类名即可，不需要任何 Provider（Toast 除外） -->',
      '<button class="ds-btn ds-btn-primary">保存</button>',
      '```',
      '',
      '> [!warning] 已知约束',
      '> - `pages.css` 中的 `.tag` 高度为 22px，覆盖了 `global.css` 中的 24px 版本，请以 [[22-标签 Tag]] 为准。',
      '> - 弹窗/抽屉依赖 `useClosingTransition` 做退场动画，直接拷贝组件时不要漏掉该 hook。',
      '> - 关闭图标尺寸：常规 28×28（内层 SVG 20×20），紧凑 26×26（内层 SVG 20×20），见 [[50-交互细节与状态]]。',
    ].join('\n'),
  },

  {
    file: '02-设计变量-颜色',
    title: '设计变量 · 颜色',
    aliases: ['Color Tokens', '颜色变量'],
    tags: ['中台规范', '设计变量', '颜色'],
    source: 'src/styles/global.css',
    route: '/variables/color · /color/theme · /color/neutral · /color/functional',
    summary: '语义化颜色变量：中性色 5 档、品牌蓝 11 档、成功/警告/危险各 11 档、标签 10 色调 × 4 档，浅色与暗色双套映射。',
    variants: [
      '**中性**：`--color-bg-1..5`、`--color-fill-1..4`、`--color-border-1..4`、`--color-text-1 / 2 / 2-weak / 3 / 4`。',
      '**品牌蓝**：`-bg-subtle` → `-bg` → `-bg-hover` → `-bg-selected` → `-border-subtle` → `-border` → `-border-hover` → `-solid` → `-solid-hover` → `-text` → `-text-strong`。',
      '**功能色**：`success / warning / danger` 与品牌蓝同构 11 档。',
      '**标签色**：`orange / blue / purple / green / amber / cyan / pink / sky / lime / red` × `bg / border / solid / text`。',
      '**基础层**：`--color-white`（固定纯白）、`--color-bg-deep`（固定深色表面）、`--color-mask`、`--color-focus-soft`、`--color-focus-ring`、`--color-on-solid-*`。',
    ],
    rules: [
      '页面背景用 `--color-bg-1`，容器表面用 `--color-bg-white` / `--color-surface`。',
      '正文 `--color-text-1`，次要 `--color-text-2`，辅助/说明 `--color-text-3`，占位/失效 `--color-text-4`。',
      '实色按钮底 `--color-primary-solid` + 文字固定 `--color-white`；不要用 `--color-primary-text` 当底。',
      '**禁止裸色**：所有颜色必须走变量，暗色主题才能自动接管。',
    ],
    tokens: ['--color-bg-', '--color-fill-', '--color-border-1', '--color-border-2', '--color-border-3', '--color-border-4', '--color-text-', '--color-primary-', '--color-success-', '--color-warning-', '--color-danger-', '--color-tag-', '--color-white', '--color-bg-deep', '--color-mask', '--color-focus-', '--color-on-solid'],
    css: [{ file: GI, include: [/^:root$/, /^:root\[data-theme='dark'\]$/] }],
  },

  {
    file: '03-设计变量-字体',
    title: '设计变量 · 字体与字号',
    aliases: ['Font Tokens', '字体变量'],
    tags: ['中台规范', '设计变量', '字体'],
    source: 'src/styles/global.css',
    route: '/variables/font',
    summary: '字体族、字号、字重、行高与字形层级规则。全站最小字号 14px，层级靠字重与文字色区分。',
    variants: [
      '字体族：`--font-family-base: PingFang SC, Microsoft YaHei, system-ui, sans-serif`；等宽 `--font-family-mono`。',
      '字号：`--font-size-caption 14` / `--font-size-body 14` / `--font-size-title-1 16` / `--font-size-dialog-title 17` / `--font-size-title-2 20` / `--font-size-title-3 24` / `--font-size-display-1 36`。',
      '字重：`light 300` / `regular 400` / `medium 500` / `semibold 600` / `bold 700`。',
      '正文行高 1.6；表格/表单控件行高 1.5 或 22px；标题行高 1.2 ~ 1.4。',
    ],
    rules: [
      '`--font-size-caption` 与 `--font-size-body` 同为 14px，差别只在用途语义，不再拆更小字号。',
      '弹窗标题专用 `--font-size-dialog-title`（17px），不要用 18/19 等自造值。',
      '标题层级优先用 16/20/24/36 四档，超过 36 需要走品牌展示页另行定义。',
      '中英文混排不额外加字距，仅小号全大写英文标签可用 `letter-spacing: 0.02em ~ 0.14em`。',
    ],
    tokens: ['--font-family', '--font-size-', '--font-weight-'],
  },

  {
    file: '04-设计变量-尺寸圆角边框阴影',
    title: '设计变量 · 尺寸 / 圆角 / 边框 / 阴影',
    aliases: ['Size Radius Border Shadow Tokens', '尺寸变量'],
    tags: ['中台规范', '设计变量', '尺寸'],
    source: 'src/styles/global.css',
    route: '/variables/size · /variables/border · /variables/shadow',
    summary: '间距基数 4、圆角 4 档、边框 4 档、阴影 5 档，以及页面骨架的尺寸变量。',
    variants: [
      '间距：基数 4，常用 **4 / 8 / 12 / 16 / 24 / 32**（页面级上下 32、左右 40）。',
      '圆角：`--radius-sm 4` / `--radius-md 6` / `--radius-lg 8` / `--radius-xl 12`。',
      '边框：`--color-border-1..4` 由弱到强；半透明层 `--color-border-translucent-soft / -translucent / -strong`。',
      '阴影：`--shadow-xs`（静止细边）/ `--shadow-sm`（卡片）/ `--shadow-card`（品牌微光卡）/ `--shadow-hover`（悬浮）/ `--shadow-toast`（浮层）。',
      '骨架：`--topbar-height 64` / `--sidebar-width 240` / `--content-max 1280`（内容 1200 + 左右各 40）。',
    ],
    rules: [
      '控件统一高度：默认 32px，`is-sm` 28px，`is-lg` 36px，mini 24px；表格行高 48px。',
      '圆角与控件高度绑定：输入类 4px（`--radius-sm`），卡片/弹窗 8px（`--radius-lg`），标签 4px。',
      '阴影只表达层级，不用于装饰；同一层级不要叠加两种阴影。',
    ],
    tokens: ['--radius-', '--shadow-', '--topbar-height', '--sidebar-width', '--content-max'],
  },

  {
    file: '10-布局与骨架',
    title: '布局与骨架（顶栏 / 侧栏 / 内容区）',
    aliases: ['Layout', 'App Shell'],
    tags: ['中台规范', '组件', '布局'],
    source: 'src/components/AppLayout.tsx · src/styles/global.css',
    route: '/components/layout',
    summary: '后台基础骨架：固定顶栏 64px + 左侧栏 240px + 主内容区（内容上限 1280px，上下 32px、左右 40px）。',
    structure: `<div class="app-shell">
  <header class="topbar">
    <a class="brand" href="/">交通帮中台</a>
    <nav class="topbar-nav">…一级目录…</nav>
    <div class="topbar-right">…账户/主题…</div>
  </header>
  <div class="app-body">
    <aside class="sidebar">…分组导航…</aside>
    <main class="main">
      <div class="content">
        <div class="content-inner">…页面内容…</div>
      </div>
    </main>
  </div>
</div>`,
    variants: [
      '顶栏：高 `--topbar-height`（64px），固定深色表面 `--color-bg-deep`，品牌标识 + 一级目录 + 右侧账户区。',
      '侧栏：宽 `--sidebar-width`（240px），白底、独立滚动，分组标题 + 二级导航。',
      '内容区：`--content-max` 1280px 居中，内部上下留白 32px、左右 40px。',
      '窄屏（≤1024px）：侧栏收进 `sidebar-drawer` 抽屉，顶部出现 `sidebar-trigger` 汉堡按钮。',
    ],
    rules: [
      '页面第一层永远是 `.page`（标题 + 描述），标题用 `--font-size-title-3`，描述用 `--color-text-2`。',
      '内容宽度不要写死，交给 `.content` 的 `max-width` 与 `padding`。',
      '一级目录超过 4 个时仍用顶栏横向排列，不改成左侧手风琴。',
    ],
    css: [
      { file: GI, include: [/^\.app-shell/, /^\.topbar/, /^\.app-body/, /^\.sidebar$/, /^\.sidebar-nav/, /^\.main$/, /^\.content/, /^\.page$/, /^\.page-title/, /^\.page-desc/, /^\.page-header-extra/, /^\.brand/, /^\.card$/] },
      { file: PG, include: [/^\.sidebar-trigger/, /^\.sidebar-drawer/, /^\.drawer-mask$/, /^\.drawer-head$/, /^\.drawer-title$/, /^\.drawer-close$/] },
    ],
  },
]
