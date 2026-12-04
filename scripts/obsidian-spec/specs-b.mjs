import { GI, PG } from './specs-a.mjs'
import { iconCatalog } from './gen.mjs'

export const specsB = [
  {
    file: '11-栅格',
    title: '栅格',
    aliases: ['Grid'],
    tags: ['中台规范', '组件', '布局'],
    source: 'src/pages/GridPage.tsx · src/styles/pages.css',
    route: '/components/grid',
    summary: '页面级栅格：以 24 栅格为基准、8px gutter，按内容区宽度自适应；组件内部用 flex/grid 局部排布。',
    variants: [
      '页面区块划分：常用 24 / 12 / 8 / 6 列（即 1、1/2、1/3、1/4 宽）。',
      '间距：列间 gutter 16px（卡片列表）、24px（区块之间）。',
      '断点：≥1440 四列 → ≥1180 三列 → ≥900 两列 → <900 单列。',
      '对齐：顶部对齐为默认；竖向居中只在单行区块使用。',
    ],
    rules: [
      '卡片网格统一 `grid-template-columns: repeat(auto-fill, minmax(268px, 1fr))`，不要写死列数。',
      '栅格只负责页面骨架，组件内部的三段式（左标签/中内容/右操作）用 flex。',
      '同一屏内 gutter 保持一致，禁止 12/20/28 混用。',
    ],
    css: [],
  },
  {
    file: '12-间距',
    title: '间距',
    aliases: ['Space', 'Spacing'],
    tags: ['中台规范', '组件', '布局'],
    source: 'src/pages/SpacePage.tsx',
    route: '/components/space',
    summary: '间距规范：4 的倍数，场景化取值（组件内 / 组件间 / 区块间 / 页面级），不提供 Space 包裹组件，直接用 flex gap。',
    variants: [
      '组件内元素：4 / 6 / 8（图标与文字 4~6，行内元素 8）。',
      '同组组件之间：12 / 16。',
      '区块之间：24 / 32。',
      '页面级：上下 32、左右 40（低代码平台等内容区同样适用）。',
    ],
    rules: [
      '优先用父级 `display:flex; gap: 8px`，不要用 margin 相互挤压。',
      '同一列表项内 padding 与 gap 不要混用超过两级。',
      '表格单元格内边距固定 `8px 16px`，不要在单元格里再套 padding。',
    ],
    tokens: ['--radius-'],
  },
  {
    file: '13-分割线',
    title: '分割线 Divider',
    aliases: ['Divider'],
    tags: ['中台规范', '组件', '布局'],
    source: 'src/styles/pages.css',
    route: '/components/divider',
    summary: '一像素中性分割线，横向用于区块分隔，纵向用于行内元素分组。',
    structure: `<div class="ds-divider"></div>

<!-- 带文案 -->
<div class="ds-divider is-with-text"><span>或</span></div>

<!-- 纵向（行内分组） -->
<span class="ds-divider-vertical"></span>`,
    variants: [
      '横向：`.ds-divider` 高 0 + 1px `--color-border-2` 上边框，宽度 100%。',
      '虚线：`.ds-divider.is-dashed`。',
      '带文案：`.ds-divider.is-with-text`，可用 `is-left` / `is-right` 调整文案位置。',
      '纵向：`.ds-divider-vertical`，高 14px、宽 1px，用于行内元素分组。',
    ],
    rules: [
      '表格、列表项之间用 `border-bottom: 1px solid var(--color-border-1)`，不要额外插分割线元素。',
      '分割线不承担层级，浮层分隔用阴影。',
    ],
    css: [{ file: PG, include: [/^\.ds-divider/, /^\.divider-vertical/] }],
  },
  {
    file: '20-按钮 Button',
    title: '按钮 Button',
    aliases: ['Button', 'ds-btn'],
    tags: ['中台规范', '组件', '通用'],
    source: 'src/styles/pages.css · src/pages/ButtonPage.tsx',
    route: '/components/button',
    summary: '按钮：5 种类型（主 / 次 / 虚线 / 描边 / 文字）× 4 种尺寸 × 3 种语义色，支持图标、加载、禁用、按钮组。',
    structure: `<button type="button" class="ds-btn ds-btn-primary">主按钮</button>
<button type="button" class="ds-btn ds-btn-secondary">次按钮</button>
<button type="button" class="ds-btn ds-btn-dashed">虚线按钮</button>
<button type="button" class="ds-btn ds-btn-outline">描边按钮</button>
<button type="button" class="ds-btn ds-btn-text">文字按钮</button>

<!-- 语义色 -->
<button type="button" class="ds-btn ds-btn-primary is-danger">删除</button>

<!-- 尺寸 + 形状 -->
<button type="button" class="ds-btn ds-btn-primary ds-btn-small">小按钮</button>
<button type="button" class="ds-btn ds-btn-primary ds-btn-round">圆角</button>
<button type="button" class="ds-btn ds-btn-primary ds-btn-circle" aria-label="新增">+</button>
<button type="button" class="ds-btn ds-btn-primary ds-btn-long">通栏</button>

<!-- 加载 / 禁用 -->
<button type="button" class="ds-btn ds-btn-primary is-loading" disabled>提交中</button>

<!-- 按钮组 -->
<div class="ds-btn-group">
  <button type="button" class="ds-btn ds-btn-outline">左</button>
  <button type="button" class="ds-btn ds-btn-outline">中</button>
  <button type="button" class="ds-btn ds-btn-outline">右</button>
</div>`,
    props: [
      ['class', 'string', '—', '`ds-btn` + 类型 + 尺寸/形状/语义修饰类'],
      ['disabled', 'boolean', 'false', '禁用后不透明度 0.4，不响应点击'],
      ['is-loading', 'class', '—', '显示 `.ds-btn-spinner`，同时置 `disabled`'],
      ['aria-label', 'string', '—', '圆形图标按钮必须提供'],
    ],
    variants: [
      '默认尺寸：高 32px、左右内边距 16px、字号 14px；`ds-btn-small` 28/12；`ds-btn-large` 36/20；`ds-btn-mini` 24/8。',
      '图标：`.ds-btn` 内 `gap:6px`，图标 16px（小按钮 14px）。',
      '状态：hover 变色、active 下沉 1px、disabled 0.4 透明、focus-visible 有 3px 外发光。',
      '按钮组：相邻按钮共享圆角，重叠 1px 描边。',
    ],
    rules: [
      '一屏只允许一个 `.ds-btn-primary`（主操作），次要操作降级为 secondary/outline。',
      '危险操作必须叠 `is-danger`，不要用 primary 假装。',
      '文字按钮只用于次要/行内操作，不用于表单提交。',
      '按钮文字不加标点，动作类用动词开头（新建、保存、导出）。',
      '提交中有且只有一个按钮进入 `is-loading`，其余按钮同时禁用。',
    ],
    css: [{ file: PG, include: [/^\.ds-btn/] }],
  },
  {
    file: '21-图标 Icon',
    title: '图标 Icon',
    aliases: ['Icon', '图标库'],
    tags: ['中台规范', '组件', '通用'],
    source: 'src/icons/index.tsx · src/icons/tablerSource.tsx（icons:build 生成）· src/styles/icons.css',
    route: '/components/icon',
    summary: '项目唯一图标来源：252 个 24×24 视框线性图标（stroke-width 2、currentColor，其中 120 个含实心变体、1 个为双色），由 Tabler Icons 与本地自绘经 `npm run icons:build` 生成，通过 `<Icon>` 组件按需渲染。',
    structure: `<!-- 组件用法（推荐） -->
<Icon name="plus" size={16} />

<!-- 双色：第二色由 --icon-accent 下发，可局部覆盖 -->
<Icon name="certificate" size={24} variant="filled" accent="color-warning-solid" />

<!-- 等价 HTML（图标页「复制 SVG」的产物） -->
<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
     fill="none" stroke="currentColor" stroke-width="2"
     stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
  <path d="M12 5l0 14" /> <path d="M5 12l14 0" />
</svg>`,
    tsx: `import Icon from '../icons'

<Icon name="search" size={14} />
<Icon name="calendar" size={16} />
<Icon name="building" size={20} />
<Icon name="plus" size={24} variant="filled" />  // 仅 120 个有实心版
// 不传 size 默认 16`,
    variants: [
      '尺寸：网格档位 16 / 20 / 24 / 32；实际业务里正文操作用 14–16、工具栏 16–18、空状态与强调入口 20–24。着色用 `color`（图标跟随 `currentColor`）。',
      '**描边随尺寸缩放**：viewBox 固定 24、`stroke-width` 固定 2，因此渲染后的实际描边 = `size / 12` —— 12px→1.0、14px→1.17、16px→1.33、18px→1.5、20px→1.67、24px→2、32px→2.67。组件不提供按尺寸改描边的开关。',
      '形态：默认线性；`variant="filled"` 只对有实心变体的图标生效，其余自动退回线性。',
      '分类（9 个）：操作与编辑、方向与导航、数据与文件、表单与内容、交通与物流、人员与组织、业务与流程、状态与反馈、设备与终端。',
      '**双色**：自绘节点写 `fill="var(--icon-accent)"` 即为第二色层。默认值 `color-mix(in srgb, currentColor 38%, transparent)` 随主题、主色按钮反白、深色画布自动变化；要换真正的第二个色相时用 `accent="语义变量名"`（如 `color-warning-solid`、`color-white`），只接受语义变量，不接受写死色值。',
      '新增图标：在 `scripts/tabler-icons.config.mjs` 的 `LIBRARY` 里加一行 `[Tabler 图标名, 中文名, 分类, 检索关键词]`（需要兼容旧写法再补 `ALIASES`），然后依次跑 `npm run icons:build` → `icons:check` → `icons:picker` → `ds:export`。`tablerSource.tsx` 是生成物，不手改。',
      '自绘 SVG 入库：放 `src/icons/custom/<名字>.svg`（实心版 `<名字>-filled.svg`），构建时优先于上游。要求 24 视框、图形落在 2–22 区间、节点不带 `stroke` / `class` / `style`；实心版可只给图形不给描边。',
      '图标库页面（`/components/icon`）支持中文 / 英文 / 关键词搜索、9 分类筛选、线性↔实心、尺寸切换与复制完整 SVG；含第二色层的图标在详情弹窗里另有三种第二色的对照预览。',
    ],
    rules: [
      '业务代码里**禁止**再内联散装 SVG，一律走图标库。',
      '同一屏幕内图标尺寸不超过 2 种。',
      '图标与文字并排时 gap 4~6px，图标不参与换行（`flex:none`）。',
      '不要为「描边看起来细」而手写 `stroke-width` 覆盖；需要更粗/更细请改尺寸档，或在规范层统一调整。',
      '**双色的第二色必须落在挖空的孔里**（`fill-rule="evenodd"` 或反向子路径）。半透明的同色第二层直接叠在实心上会完全看不见 —— 同色合成。',
      '第二色只认 `--icon-accent` 与语义变量名；图标节点里写死 `#RRGGBB` 会被 `icons:check` 拦下。',
      'banner、插画等一次性装饰图标不进图标库，放各自 `assets`。',
    ],
    tokens: ['--color-text-'],
    extra: iconCatalog(),
  },
  {
    file: '22-标签 Tag',
    title: '标签 Tag',
    aliases: ['Tag', '标签'],
    tags: ['中台规范', '组件', '数据展示'],
    source: 'src/styles/pages.css（覆盖 global.css 同名类）· src/pages/TagPage.tsx',
    route: '/components/tag',
    summary: '标签：10 个色调 × 4 种形态（浅底 / 柔和 / 描边 / 实色），用于状态、分类与计数，高度 22px。',
    structure: `<span class="tag is-blue">进行中</span>
<span class="tag is-green is-soft">已完成</span>
<span class="tag is-red is-outline">已驳回</span>
<span class="tag is-purple is-solid">VIP</span>

<!-- 圆角胶囊 + 可关闭 -->
<span class="tag is-blue is-pill">标签</span>
<span class="tag is-blue is-closable">可关闭<button class="tag-close" aria-label="移除">×</button></span>

<!-- 带圆点 / 图标 -->
<span class="tag is-green"><i class="tag-dot"></i>在线</span>`,
    variants: [
      '色调：`is-orange` / `is-blue` / `is-purple` / `is-green` / `is-amber` / `is-cyan` / `is-pink` / `is-sky` / `is-lime` / `is-red`。',
      '形态：`is-light`（浅底 + 描边，默认）/ `is-soft`（浅底无描边）/ `is-outline`（描边 + 文字色）/ `is-solid`（实色底 + 白字）。',
      '形状：`is-pill` 左右全圆角；`is-closable` 显示关闭按钮。',
      '尺寸：高 22px、左右内边距 8px、字号 14px（覆盖 `global.css` 的 24px 版本）。',
    ],
    rules: [
      '状态语义固定：进行中=blue、成功/已完成=green、警告=amber、失败/驳回=red、草稿=neutral（不叠色调类）。',
      '实色（`is-solid`）只用于全屏唯一的强调标签，列表里默认用浅底。',
      '标签文字不超过 6 个字，超长用省略号并给 `title`。',
      '标签不做点击热区；需要点击请用 `.ds-btn-text` 或链接。',
    ],
    tokens: ['--color-tag-'],
    css: [{ file: GI, include: [/^\.tag$/, /^\.tag\./] }, { file: PG, include: [/^\.tag/, /^\.tag-spec/], exclude: [/^\.tag-spec/] }],
  },
  {
    file: '23-输入框 Input',
    title: '输入框 Input',
    aliases: ['Input', 'inp'],
    tags: ['中台规范', '组件', '数据输入'],
    source: 'src/styles/pages.css · src/pages/InputPage.tsx',
    route: '/components/input',
    summary: '输入框：32px 高、4px 圆角、1px 描边，支持前后缀、清空、错误/成功态、只读与三种尺寸。',
    structure: `<label class="inp">
  <input type="text" placeholder="请输入企业名称" />
</label>

<!-- 前后缀 + 清空 -->
<label class="inp">
  <span class="inp-affix">https://</span>
  <input type="text" value="jtb" />
  <button type="button" class="inp-clear" aria-label="清空">×</button>
</label>

<!-- 状态 -->
<label class="inp is-error"><input type="text" value="必填项" /></label>
<p class="inp-help is-error">该字段不能为空</p>

<label class="inp is-disabled"><input type="text" disabled value="不可编辑" /></label>
<label class="inp is-readonly"><input type="text" readonly value="只读" /></label>

<!-- 尺寸 -->
<label class="inp is-sm"><input placeholder="小" /></label>
<label class="inp is-lg"><input placeholder="大" /></label>`,
    props: [
      ['class', 'string', '—', '`inp` + 状态/尺寸修饰类'],
      ['is-error / is-success', 'class', '—', '错误 / 成功描边，配合 `.inp-help` 文案'],
      ['is-disabled / is-readonly', 'class', '—', '禁用灰底 / 只读浅底'],
      ['is-sm / is-lg', 'class', '—', '28px / 36px 高'],
    ],
    variants: [
      '默认高 32px、内边距 0 10px、圆角 `--radius-sm`、描边 `--color-border-2`。',
      'hover 加深描边，focus-within 变主题色 1px + 3px 柔光。',
      '错误态描边 `--color-danger-border`，帮助文案 `--color-danger-text`。',
    ],
    rules: [
      '输入框永远包在 `<label class="inp">` 里，保证整块可点。',
      '必填用 `.frm-req`（红色星号）标注，不要写在 placeholder 里。',
      '帮助文案在控件下方 4px，错误文案替换帮助文案而不是叠加。',
      '数字输入右对齐并加 `inputmode="numeric"`。',
    ],
    css: [{ file: PG, include: [/^\.inp/], exclude: [/^\.inp-demo-grid/, /^\.inp-field/] }],
  },
  {
    file: '24-选择器 Select',
    title: '选择器 Select',
    aliases: ['Select', 'sel'],
    tags: ['中台规范', '组件', '数据输入'],
    source: 'src/components/Select.tsx · src/styles/pages.css',
    route: '/components/select',
    summary: '选择器：受控组件，支持单选/多选、分组、搜索、三种尺寸、错误与只读态；下拉层自动翻转定位。',
    structure: `<div class="sel" tabindex="0">
  <span class="sel-value">青禾运输（示例）</span>
  <svg class="sel-arrow">…</svg>
</div>

<!-- 展开态 -->
<div class="sel is-open">…</div>
<div class="sel-dropdown">
  <div class="sel-group-title">企业</div>
  <div class="sel-option is-selected">青禾运输（示例）</div>
  <div class="sel-option">云岚物流</div>
  <div class="sel-divider"></div>
  <div class="sel-option is-disabled">已停用企业</div>
</div>

<!-- 多选 -->
<div class="sel is-multiple">
  <div class="sel-tags">
    <span class="sel-tag">安全管理<button class="sel-tag-close">×</button></span>
  </div>
</div>`,
    tsx: `<Select
  ariaLabel="当前企业"
  value={enterpriseId}
  options={[{ label: '青禾运输（示例）', value: 'qinghe' }]}
  onChange={(value) => setEnterpriseId(String(value))}
/>

// 多选 + 尺寸
<Select multiple size="sm" options={options} value={ids} onChange={setIds} />`,
    props: [
      ['options', 'SelectOption[]', '—', '`{ label, value, disabled?, group? }`'],
      ['value / defaultValue', 'string | string[]', '—', '受控 / 非受控'],
      ['onChange', '(value) => void', '—', '多选回传数组'],
      ['placeholder', 'string', '请选择', '占位文案'],
      ['multiple', 'boolean', 'false', '多选标签模式'],
      ['size', "'sm' | 'default' | 'lg'", 'default', '28 / 32 / 36 高'],
      ['disabled / error / readOnly', 'boolean', 'false', '禁用 / 错误 / 只读'],
      ['ariaLabel', 'string', '—', '无可见 label 时必填'],
    ],
    rules: [
      '选项超过 8 条时开启搜索；超过 20 条必须分组。',
      '下拉不要用于「是/否」这类二元选择，用单选按钮。',
      '多选值超过 3 个时折叠为「N 项已选」+ tooltip。',
      '选择器宽度跟随表单栅格，不写死像素。',
    ],
    css: [{ file: PG, include: [/^\.sel/], exclude: [/^\.sel-demo-grid/, /^\.sel-field/, /^\.sel-panel-demo/, /^\.sel-wrap/] }],
  },
]
