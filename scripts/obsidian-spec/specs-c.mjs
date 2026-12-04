import { GI, PG } from './specs-a.mjs'

export const specsC = [
  {
    file: '25-单选与复选 Radio-Checkbox',
    title: '单选与复选 Radio / Checkbox',
    aliases: ['Radio', 'Checkbox', '单选框', '复选框'],
    tags: ['中台规范', '组件', '数据输入'],
    source: 'src/styles/pages.css · src/pages/RadioPage.tsx · src/pages/CheckboxPage.tsx',
    route: '/components/radio · /components/checkbox',
    summary: '基于原生 input 的自绘控件：16px 方/圆、2px 描边，选中填充主题色；标签行统一 `.ds-check-item`。',
    structure: `<!-- 单选 -->
<label class="ds-check-item">
  <input class="ds-radio" type="radio" name="mode" checked />
  <span>按企业授权</span>
</label>

<!-- 复选 -->
<label class="ds-check-item">
  <input class="ds-checkbox" type="checkbox" />
  <span>启用消息通知</span>
</label>

<!-- 分组（横排 / 竖排） -->
<div class="ds-check-group">
  <label class="ds-check-item"><input class="ds-checkbox" type="checkbox" /><span>安全</span></label>
  <label class="ds-check-item"><input class="ds-checkbox" type="checkbox" /><span>调度</span></label>
</div>

<!-- 禁用 -->
<label class="ds-check-item is-disabled">
  <input class="ds-checkbox" type="checkbox" disabled /><span>不可选</span>
</label>`,
    variants: [
      '控件 16×16，圆角 4px（复选）/ 全圆（单选），描边 2px `--color-border-3`。',
      '选中：填充 `--color-primary-solid`，白色对勾/圆点，hover 提亮，pressing 缩放 0.92。',
      '禁用：描边与文字降到 40%，选中态变灰底。',
      '与文字间距 8px，行高 22px，整行可点。',
    ],
    rules: [
      '选项 ≤4 且互斥用单选；多值用复选；选项 >7 用选择器。',
      '复选组必须有组标题或字段标签，不要裸放。',
      '不要自造开关样式，需要开关时用 Switch 规范（后续补充）。',
      '禁用态要给出原因（帮助文案或 tooltip）。',
    ],
    css: [{ file: PG, include: [/^\.ds-radio/, /^\.ds-checkbox/, /^\.ds-check-item/, /^\.ds-check-group/, /^\.ds-check-row/] }],
  },
  {
    file: '26-表单 Form',
    title: '表单 Form',
    aliases: ['Form', 'frm'],
    tags: ['中台规范', '组件', '数据输入'],
    source: 'src/styles/pages.css · src/pages/FormPage.tsx',
    route: '/components/form',
    summary: '表单骨架：横向 96px 标签 + 控件，纵向铺满；支持 1/2/3 列栅格、只读详情态与底部操作区。',
    structure: `<div class="frm-demo">
  <div class="frm-head">
    <h3 class="frm-title">新增企业</h3>
    <p class="frm-subtitle">带 * 为必填项</p>
  </div>

  <div class="frm-grid is-horizontal">
    <div class="frm-field">
      <label class="frm-label"><i class="frm-req">*</i>企业名称</label>
      <div class="frm-control">
        <label class="inp"><input placeholder="请输入企业名称" /></label>
      </div>
    </div>
    <div class="frm-field is-span-2">…跨两列…</div>
  </div>

  <div class="frm-actions">
    <button type="button" class="ds-btn ds-btn-primary">保存</button>
    <button type="button" class="ds-btn ds-btn-outline">取消</button>
  </div>
</div>

<!-- 只读详情 -->
<div class="frm-ro-grid">
  <div class="frm-ro-field">
    <span class="frm-ro-label">企业名称</span>
    <span class="frm-ro-value">青禾运输（示例）</span>
  </div>
</div>`,
    variants: [
      '横向（默认）：标签固定 96px 右对齐，控件占剩余宽度。',
      '纵向：标签在控件上方，用于窄栏或抽屉内。',
      '栅格：`frm-grid` 默认 2 列，`is-horizontal` 行内两列，字段可用 `is-span-2 / is-span-3` 跨列。',
      '字段间距：行间 16px，列间 24px；操作区顶部 24px 并有 1px 分隔线。',
    ],
    rules: [
      '必填项在标签前加 `.frm-req`，不要用 placeholder 提示必填。',
      '校验错误就近显示在控件下方，并在提交时聚焦第一个错误字段。',
      '只读详情用 `frm-ro-*`，不要用 disabled 输入框伪装。',
      '主操作固定在右下（左对齐时可跟随表单），一屏只有一个主按钮。',
    ],
    css: [{ file: PG, include: [/^\.frm-/], exclude: [/^\.frm-ro-variant/, /^\.frm-detail/] }],
  },
  {
    file: '27-日期与时间范围 DatePicker',
    title: '日期选择与时间范围 DatePicker / TimeRangePicker',
    aliases: ['DatePicker', 'TimeRangePicker', '日期', '时间范围'],
    tags: ['中台规范', '组件', '数据输入'],
    source: 'src/components/DatePicker.tsx · src/components/TimeRangePicker.tsx · src/styles/pages.css',
    route: '/components/form（组合使用）',
    summary: '日期选择（日历面板）与时间范围选择（预设 + 双列时间）两个受控组件，浮层自动翻转。',
    tsx: `// 日期
<DatePicker value={date} onChange={setDate} placeholder="选择日期" ariaLabel="开始日期" />

// 时间范围
<TimeRangePicker
  value={range}                       // { start: '08:00', end: '18:00' }
  onChange={setRange}
  ariaLabel="作业时间段"
/>`,
    props: [
      ['value / defaultValue', 'string', '—', 'DatePicker：`YYYY-MM-DD`'],
      ['onChange', '(value) => void', '—', '回传选择结果'],
      ['value / defaultValue', 'TimeRange', '—', 'TimeRangePicker：`{ start, end }`'],
      ['placeholder', 'string', '请选择', '触发器占位文案'],
      ['disabled', 'boolean', 'false', '禁用'],
      ['ariaLabel', 'string', '—', '无可见标签时必填'],
    ],
    variants: [
      '触发器复用 `.inp` 的外观（32px 高、4px 圆角），右侧日历图标 `dp-trigger-icon`。',
      '日历面板：`.dp-panel` 320px 宽，星期表头 12px 文字，日期格 32×32，今天有描边，选中为主题实色。',
      '时间范围面板：`.trp-panel` 左侧预设（最近 7 天/本月…），右侧双列时间，底部显示摘要。',
      '浮层定位：默认贴触发器下方 4px，空间不足自动向上翻转。',
    ],
    rules: [
      '日期区间筛选统一放在表格工具条右侧，不放在列头。',
      '时间统一 24 小时制 `HH:mm`，跨度跨天时用日期 + 时间两个字段。',
      '不要用文本框让用户手输日期。',
    ],
    css: [{ file: PG, include: [/^\.dp-/, /^\.trp-/] }],
  },
  {
    file: '30-表格 Table',
    title: '表格 Table',
    aliases: ['Table', 'ds-table'],
    tags: ['中台规范', '组件', '通用'],
    source: 'src/styles/pages.css · src/pages/TablePage.tsx',
    route: '/components/table',
    summary: '数据表格：48px 行高、表头浅底、支持斑马纹/边框/迷你、行选中与禁用、固定列、排序筛选、空态与内置分页。',
    structure: `<div class="ds-table-wrap">
  <table class="ds-table">
    <thead>
      <tr>
        <th class="ds-table-check-col"><input class="ds-checkbox" type="checkbox" /></th>
        <th>企业名称</th>
        <th class="is-right">车辆数</th>
        <th class="is-right">操作</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="ds-table-check-col"><input class="ds-checkbox" type="checkbox" /></td>
        <td><div class="ds-table-strong">青禾运输</div><div class="ds-table-muted">QH-001</div></td>
        <td class="ds-table-num">128</td>
        <td class="is-right">
          <div class="ds-table-actions">
            <button type="button" class="ds-btn ds-btn-text">详情</button>
            <button type="button" class="ds-btn ds-btn-text">编辑</button>
          </div>
        </td>
      </tr>
      <tr class="is-selected">…</tr>
      <tr class="is-disabled">…</tr>
    </tbody>
  </table>
</div>

<!-- 空态 -->
<div class="ds-table-empty"><strong>暂无数据</strong></div>`,
    variants: [
      '尺寸：默认行高 48px；`is-mini` 40px；单元格内边距 `8px 16px`。',
      '外观：`is-bordered` 全边框 / `is-borderless` 去横线 / `is-stripe` 斑马纹。',
      '行状态：`is-hover`、`is-selected`、`is-disabled`、`is-compact`、`is-loose`。',
      '列：`.is-center` / `.is-right` 对齐；`.is-fixed-left` / `.is-fixed-right` 固定列（配合 `.ds-table-scroll`）。',
      '单元格内容：`.ds-table-strong`（主字段）、`.ds-table-muted`（次字段）、`.ds-table-num`（数字等宽右对齐）、`.ds-table-key`（键名）。',
      '工具条：`.ds-table-toolbar` + `.ds-table-toolbar-text`；排序 `.ds-table-sort`；筛选 `.ds-table-filter`。',
      '内置分页：`.ds-table-pagination`（总数 / 每页条数 / 页码），与 [[31-分页器 Pagination]] 视觉一致。',
    ],
    rules: [
      '数字列右对齐、金额保留千分位；文本列左对齐，绝不居中长文本。',
      '首列不排序，主键列固定左侧；操作列固定右侧且不超过 3 个动作（多者收进「更多」）。',
      '空态文案要说清下一步（如「暂无车辆，先新增车辆」），不要只写「暂无数据」。',
      '表格左右不加圆角，外层容器 `.ds-table-wrap` 负责描边与滚动。',
      '一页默认 20 条，超过 1000 行必须服务端分页。',
    ],
    css: [{ file: PG, include: [/^\.ds-table/], exclude: [/^\.ds-table-variant/, /^\.ds-table-state/, /^\.ds-table-fixed-demo/] }],
  },
  {
    file: '31-分页器 Pagination',
    title: '分页器 Pagination',
    aliases: ['Pagination', 'pg'],
    tags: ['中台规范', '组件', '导航'],
    source: 'src/styles/pages.css · src/pages/PaginationPage.tsx',
    route: '/components/pagination',
    summary: '分页器：总数 + 每页条数 + 页码 + 跳页，支持 5 页折叠、小尺寸与简单模式。',
    structure: `<div class="pg">
  <span class="pg-total">共 128 条</span>
  <div class="pg-size">
    <div class="sel"><span class="sel-value">20 条/页</span></div>
  </div>
  <div class="pg-items">
    <button class="pg-arrow" aria-label="上一页">‹</button>
    <button class="pg-item is-active">1</button>
    <button class="pg-item">2</button>
    <button class="pg-item">3</button>
    <button class="pg-jump" aria-label="向后 5 页">…</button>
    <button class="pg-item">13</button>
    <button class="pg-arrow" aria-label="下一页">›</button>
  </div>
  <div class="pg-jumper">跳至 <input class="pg-jump-input" /> 页</div>
</div>

<!-- 简单模式 / 小尺寸 -->
<div class="pg is-sm">
  <span class="pg-simple-text">第 <strong>3</strong> / 12 页</span>
</div>`,
    variants: [
      '默认：32px 方形页码（`pg-item`），当前页主题实色底白字。',
      '折叠：超过 7 页显示首末 + 当前 ±2 + `pg-jump` 省略。',
      '小尺寸：`.pg.is-sm` 控件 28px。',
      '简单模式：`.pg-simple-text` 只显示「第 X / Y 页」。',
    ],
    rules: [
      '分页器默认右对齐放在表格下方；表格内置分页直接复用 `.ds-table-pagination`。',
      '总数未知时省略 `pg-total`，不要写 0。',
      '每页条数可选 10/20/50/100，默认 20。',
      '切换分页保持滚动位置在表格顶部。',
    ],
    css: [{ file: PG, include: [/^\.pg/], exclude: [/^\.pg-scene/, /^\.pg-state/] }],
  },
  {
    file: '32-数据卡片 Data Card',
    title: '数据卡片 Data Card',
    aliases: ['Data Card', 'dsc', '指标卡'],
    tags: ['中台规范', '组件', '数据展示'],
    source: 'src/styles/pages.css · src/pages/DataCardPage.tsx',
    route: '/components/data-card',
    summary: '指标卡：标签 + 数值 + 副文案 + 环比徽标 + 图标，支持环形进度、迷你柱/折线、拆分列表与骨架屏。',
    structure: `<article class="dsc">
  <header class="dsc-head">
    <span class="dsc-label">可用课时</span>
    <span class="dsc-icon is-primary">…</span>
  </header>
  <div class="dsc-value">1,280</div>
  <div class="dsc-sub">购买 1,200 · 赠送 80</div>
  <span class="dsc-badge is-up">+12.4%</span>
</article>

<!-- 强调卡 -->
<article class="dsc is-emphasis">…</article>`,
    variants: [
      '结构：`dsc-head`（标签 + 图标）/ `dsc-value`（28px 数字）/ `dsc-sub`（说明）/ `dsc-badge`（环比）/ `dsc-meta`（脚注）。',
      '图表区：`.dsc-ring`（环形进度）、`.dsc-spark`（迷你折线）、`.dsc-bars`（迷你柱）。',
      '变体：`.is-emphasis` 深色强调、`.is-hover` 悬浮、`.is-selected` 选中、`.dsc-skeleton` 加载。',
      '图标底色语义：`is-primary` / `is-success` / `is-warning` / `is-danger` / `is-neutral`。',
    ],
    rules: [
      '一张卡片只表达一个指标，数字最多 5 位有效数字，超出用千分位或单位换算。',
      '环比涨跌用徽标而非彩色数字，涨=绿、跌=红，需要明确基准周期。',
      '指标卡组在一行时高度对齐，数值位数差异不影响高度。',
      '加载态用骨架屏，不要显示 0。',
    ],
    css: [{ file: PG, include: [/^\.dsc/] }],
  },
  {
    file: '33-选项卡 Tabs',
    title: '选项卡 Tabs',
    aliases: ['Tabs', '页签'],
    tags: ['中台规范', '组件', '导航'],
    source: 'src/styles/pages.css · src/低代码平台/styles/lowcode.css',
    route: '（低代码平台 / 应用市场页使用）',
    summary: '页签：默认下划线态 40px 高，另提供卡片、分段、页面级三种形态，支持徽标与图标 + 文字。',
    structure: `<div class="tabs" role="tablist">
  <button class="tabs-item is-active" role="tab" aria-selected="true">应用目录</button>
  <button class="tabs-item" role="tab" aria-selected="false">应用套餐</button>
  <button class="tabs-item" role="tab" aria-selected="false">
    我的订阅<span class="tabs-badge">3</span>
  </button>
</div>

<!-- 其他形态 -->
<div class="tabs is-card">…</div>
<div class="tabs is-segment">…</div>
<div class="tabs is-page">…</div>

<!-- 图标 + 文字（图标与文字间距 4~6px，右内边距 2px） -->
<div class="tabs is-icon">
  <button class="tabs-item is-active"><Icon name="grid" size={16} />页面管理</button>
</div>`,
    variants: [
      '默认（下划线）：高 40px，间距 32px，激活项主题色 + 2px 下划线。',
      '`is-card`：卡片式分页签，用于抽屉内多模块切换。',
      '`is-segment`：分段控件，用于视图切换（卡片/列表）。',
      '`is-page`：页面级大页签，用于一级业务分区。',
      '徽标：`.tabs-badge` 显示计数；关闭：`.tabs-close`。',
    ],
    rules: [
      '页签 2~5 个最合适，超过 7 个改用侧边导航。',
      '页签切换不刷新整页，保留滚动位置；带未保存内容时切换要先确认。',
      '图标 + 文字页签的图标统一 16px，`gap:6px`，`.tabs-item` 右内边距 2px。',
      '页签文案 2~5 字，禁止换行。',
    ],
    css: [{ file: PG, include: [/^\.tabs/] }],
  },
  {
    file: '40-菜单 Menu',
    title: '菜单 Menu（顶部导航 / 侧边导航）',
    aliases: ['Menu', 'nav'],
    tags: ['中台规范', '组件', '导航'],
    source: 'src/components/AppLayout.tsx · src/styles/global.css · src/styles/pages.css',
    route: '/components/menu',
    summary: '两套导航：顶栏一级目录（横向、深色表面）与侧边二级导航（240px、分组 + 折叠），均支持激活态与展开态。',
    structure: `<nav class="topbar-nav" aria-label="一级目录">
  <a class="topbar-nav-item is-active" href="/">中台规范</a>
  <a class="topbar-nav-item" href="/lowcode">低代码平台</a>
</nav>

<nav class="sidebar-nav" aria-label="目录">
  <div class="nav-group">
    <button class="nav-item nav-item-parent is-expanded">
      <span class="nav-item-label">组件</span>
      <span class="nav-chevron">‹</span>
    </button>
    <ul class="nav-children">
      <li class="nav-subgroup-title">通用</li>
      <li><a class="nav-item nav-item-child is-active" href="/components/button">按钮</a></li>
    </ul>
  </div>
</nav>`,
    variants: [
      '顶栏一级目录：高 64px，深色表面 `--color-bg-deep`，激活项底部 2px 主题色指示条。',
      '侧栏：宽 `--sidebar-width`，父项 40px 高，子项 36px 高，缩进 16px。',
      '分组标题：`.nav-subgroup-title` 使用 `--color-text-4`（比正文低一阶），14px。',
      '展开箭头：`.nav-chevron` 旋转 90° 表示展开。',
    ],
    rules: [
      '一级目录最多 5 项，二级不超过 12 项；更多内容用页面内页签。',
      '激活态同时体现在图标/文字颜色与左侧/底部指示条，不只改颜色。',
      '侧栏折叠状态要本地持久化，刷新后保持。',
      '面包屑与侧栏层级保持一致，不出现跳跃层级。',
    ],
    css: [
      { file: GI, include: [/^\.topbar-nav/, /^\.sidebar-nav/, /^\.nav-/] },
      { file: PG, include: [/^\.nav-bar/, /^\.nav-item/, /^\.nav-group/, /^\.nav-children/, /^\.nav-subgroup/, /^\.nav-chevron/] },
    ],
  },
  {
    file: '41-警告提示 Alert',
    title: '警告提示 Alert',
    aliases: ['Alert', 'alert'],
    tags: ['中台规范', '组件', '反馈'],
    source: 'src/styles/pages.css · src/pages/AlertPage.tsx',
    route: '/components/alert',
    summary: '页面内常驻提示块：图标 + 标题 + 描述 + 操作，四类语义色，可关闭。',
    structure: `<div class="alert is-warning">
  <span class="alert-icon">…</span>
  <div class="alert-body">
    <div class="alert-title">资料待补全</div>
    <p class="alert-desc">补充道路运输经营许可证后即可发布。</p>
    <div class="alert-actions">
      <button type="button" class="ds-btn ds-btn-outline ds-btn-small">去补充</button>
    </div>
  </div>
  <button type="button" class="alert-close" aria-label="关闭">×</button>
</div>`,
    variants: [
      '语义：`is-primary`（信息）/ `is-success` / `is-warning` / `is-danger`。',
      '结构可选：只有标题、标题 + 描述、再加操作按钮。',
      '内边距 12px 16px，圆角 `--radius-md`，图标 16px 与标题基线对齐。',
    ],
    rules: [
      '常驻提示用 Alert，一次操作的结果用 [[42-全局提示 Message]]。',
      '同一页面同类提示只保留一条，多条合并。',
      '危险提示必须给出可执行动作（如「前往修改」）。',
      '关闭按钮只在提示可忽略时出现。',
    ],
    css: [{ file: PG, include: [/^\.alert/], exclude: [/^\.alert-demo-list/] }],
  },
  {
    file: '42-全局提示 Message',
    title: '全局提示 Message',
    aliases: ['Message', 'msg', '内联提示'],
    tags: ['中台规范', '组件', '反馈'],
    source: 'src/styles/pages.css · src/pages/MessagePage.tsx',
    route: '/components/message',
    summary: '操作结果反馈条：40px 高起、图标 + 文案 + 可选操作/关闭，用于表单提交、批量操作等场景。',
    structure: `<div class="msg is-success" role="status">
  <span class="msg-icon">✓</span>
  <span class="msg-text">已保存 12 条记录</span>
  <button type="button" class="msg-action">查看</button>
  <button type="button" class="msg-close" aria-label="关闭">×</button>
</div>

<!-- 加载中 -->
<div class="msg"><span class="msg-spinner"></span><span class="msg-text">正在导入…</span></div>`,
    variants: [
      '语义：`is-primary` / `is-success` / `is-warning` / `is-danger`（图标与描边随之变色）。',
      '最大宽度 480px，最小高度 40px，内边距 10px 16px，圆角 `--radius-md`，阴影 `--shadow-toast`。',
      '操作按钮最多 1 个，关闭按钮可选。',
    ],
    rules: [
      '成功反馈 2.4 秒自动消失；错误反馈常驻直到用户处理。',
      '文案一句话说清「做了什么 + 结果」，不写「操作成功」这类空话。',
      '批量操作显示成功/失败条数，失败可展开明细。',
    ],
    css: [{ file: PG, include: [/^\.msg/], exclude: [/^\.msg-stage/, /^\.msg-stack/, /^\.msg-token/, /^\.msg-live-layer/] }],
  },
  {
    file: '43-轻提示 Toast',
    title: '轻提示 Toast',
    aliases: ['Toast', 'toast'],
    tags: ['中台规范', '组件', '反馈'],
    source: 'src/components/Toast.tsx · src/styles/global.css',
    route: '（业务页调用 useToast）',
    summary: '全局瞬时提示：深色胶囊浮层，2.4 秒自动消失，支持成功/错误两类。',
    tsx: `const { showToast } = useToast()

showToast('已保存')
showToast('请填写企业名称', 'error')`,
    structure: `<!-- 运行时由 ToastProvider 渲染在 .toast-region 内 -->
<div class="toast-region" aria-live="polite">
  <div class="toast"><span class="toast-icon">✓</span>已保存</div>
  <div class="toast toast-error"><span class="toast-icon">!</span>保存失败</div>
</div>`,
    props: [
      ['showToast', '(message, type?) => void', '—', '`type: \'success\' | \'error\'`，默认 success'],
      ['ToastProvider', 'ReactNode', '—', '在应用根节点包裹一次'],
    ],
    variants: [
      '默认（成功）：深色底 `--color-text-1` + 白字；错误：`--color-danger-solid` 底。',
      '内边距 10px 16px，圆角 `--radius-md`，阴影 `--shadow-toast`，入场 0.2s 上浮。',
      '位置：顶部居中，距顶 24px，多条纵向堆叠 8px。',
    ],
    rules: [
      '只用于「无需用户决策」的即时反馈，需要用户确认请用弹窗。',
      '同一时刻最多 1 条，新消息替换旧消息。',
      '文案不超过 20 字，不带句号。',
    ],
    css: [{ file: GI, include: [/^\.toast/] }],
  },
  {
    file: '44-居中弹窗 Modal',
    title: '居中弹窗 Modal',
    aliases: ['Modal', 'mdl', '弹窗'],
    tags: ['中台规范', '组件', '反馈'],
    source: 'src/styles/pages.css · src/pages/ModalPage.tsx',
    route: '/components/modal',
    summary: '居中弹窗：默认 400px，三种尺寸与三档表单宽度；标题 + 关闭图标 + 内容 + 底部操作，支持确认型与表单型。',
    structure: `<div class="mdl-overlay">
  <div class="mdl">
    <div class="mdl-head">
      <div class="mdl-icon is-primary">…</div>
      <h2 class="mdl-title">新增企业</h2>
      <button type="button" class="mdl-close" aria-label="关闭">×</button>
    </div>
    <div class="mdl-body">
      <p class="mdl-desc">填写企业基本信息，保存后可继续配置权限。</p>
      <div class="mdl-form-grid is-2">
        <div class="mdl-field">
          <label class="mdl-label"><i class="mdl-label-required">*</i>企业名称</label>
          <label class="inp"><input placeholder="请输入" /></label>
        </div>
      </div>
    </div>
    <div class="mdl-foot">
      <button type="button" class="ds-btn ds-btn-outline">取消</button>
      <button type="button" class="ds-btn ds-btn-primary">确定</button>
    </div>
  </div>
</div>`,
    variants: [
      '尺寸：默认 `max-width: 400px`；`is-form-1/2/3` 分别对应 1/2/3 列表单宽度（约 480 / 640 / 880）。',
      '确认型：`.mdl.is-confirm` 收窄头部、隐藏描述间距，图标用 `is-primary` / `is-danger`。',
      '最大高度 `calc(100vh - 96px)`，内容区滚动、底部按钮固定。',
      '关闭图标：28×28 外框，内层 SVG 20×20；紧凑版 `is-sm` 26×26。',
      '遮罩：`--color-mask`，点击遮罩关闭（危险操作可禁用）。',
    ],
    rules: [
      '一屏只允许一个弹窗，弹窗内不再叠抽屉。',
      '标题动词化（新增企业 / 删除应用），不用「提示」「确认」这类泛词。',
      '底部按钮顺序：次要（取消）在左，主要（确定）在右；危险操作主按钮用 `is-danger`。',
      '表单弹窗必须做未保存拦截，关闭时二次确认。',
      '内容超过一屏时正文滚动，标题与底部固定。',
    ],
    css: [{ file: PG, include: [/^\.mdl/], exclude: [/^\.mdl-stage/, /^\.mdl-grid/, /^\.mdl-close-state/] }],
  },
  {
    file: '45-抽屉弹窗 Drawer',
    title: '抽屉弹窗 Drawer',
    aliases: ['Drawer', 'drw', '侧滑'],
    tags: ['中台规范', '组件', '反馈'],
    source: 'src/styles/pages.css · src/pages/DrawerPage.tsx',
    route: '/components/drawer',
    summary: '右侧抽屉：默认 420px，支持 sm/lg 宽度，头部标题 + 关闭、内容滚动、底部操作固定，退场有滑动动画。',
    structure: `<div class="drw-overlay">
  <div class="drw-panel">
    <div class="drw-head">
      <div class="drw-head-text">
        <h2 class="drw-title">应用详情</h2>
        <p class="drw-desc">固定版本快照，不随设计草稿变化。</p>
      </div>
      <button type="button" class="drw-close" aria-label="关闭">×</button>
    </div>
    <div class="drw-body">…内容…</div>
    <div class="drw-foot">
      <button type="button" class="ds-btn ds-btn-outline">关闭</button>
      <button type="button" class="ds-btn ds-btn-primary">保存</button>
    </div>
  </div>
</div>`,
    variants: [
      '宽度：默认 420px，`is-sm` 360px，`is-lg` 640px；高度铺满并贴右边缘。',
      '头部：标题 17px（`--font-size-dialog-title`），描述 14px `--color-text-2`。',
      '内容区 `.drw-body` 独立滚动，底部 `.drw-foot` 固定并带 1px 上边框。',
      '退场：`is-closing` 时整体右滑淡出 180ms（配合 `useClosingTransition`）。',
    ],
    rules: [
      '内容多、需要对照主界面时用抽屉；短表单用 [[44-居中弹窗 Modal]]。',
      '抽屉内不再叠第二层抽屉；需要二级详情时用抽屉内页签。',
      '标题右侧可放状态标签，但不再放副标题之外的信息。',
      '关闭按钮固定在右上，滚动时不动。',
    ],
    css: [{ file: PG, include: [/^\.drw/], exclude: [/^\.drw-stage/, /^\.drw-size-/] }],
  },
  {
    file: '50-交互细节与状态',
    title: '交互细节与状态',
    aliases: ['Interaction', '状态规范'],
    tags: ['中台规范', '交互'],
    source: 'src/styles/*.css · src/utils/*',
    route: '—',
    summary: '全站统一的按压、聚焦、悬停、关闭图标尺寸、加载与骨架等交互细节，避免各页面各写一套。',
    variants: [
      '**可点元素按压**：`active` 时整体 `transform: scale(0.98)`（按钮/卡片）或 `scale(0.92)`（单选、复选、图标按钮）。',
      '**聚焦**：`:focus-visible` 使用 3px `--color-focus-ring` 外发光，键盘可达。',
      '**悬停**：颜色变化 0.18s ease，不做位移；卡片可叠加 `--shadow-hover`。',
      '**关闭图标**：常规 28×28 外框 + 内层 SVG 20×20；紧凑 26×26 + 20×20。`.mdl-close` / `.drw-close` 已内置 `padding:0; flex:none`。',
      '**加载**：按钮内 `ds-btn-spinner` 14px；区块用骨架屏 `.dsc-skeleton`；表格 `.ds-table-loading`。',
      '**滚动边界**：`scrollEdges` 为横向滚动容器加 `is-scroll-start/end`，用于固定列阴影。',
    ],
    rules: [
      '任何异步操作都要有 loading + 成功/失败反馈三态。',
      '禁用态不隐藏元素，只降透明度（0.4）并加 `aria-disabled`。',
      '动效时长统一 0.18s ~ 0.2s，只做颜色/透明度/位移，不做弹跳。',
      '点击热区不小于 28×28；图标按钮必须有 `aria-label`。',
    ],
    extra: [
      '## 工具函数（可直接拷贝）',
      '',
      '| 文件 | 作用 |',
      '| --- | --- |',
      '| `src/utils/theme.ts` | 读写主题、跟随系统偏好 |',
      '| `src/utils/clipboard.ts` | 复制文本（带降级） |',
      '| `src/utils/useClosingTransition.ts` | 浮层退场动画状态机 |',
      '| `src/utils/pressRipple.ts` | 按压反馈（兼容触屏） |',
      '| `src/utils/scrollEdges.ts` | 横向滚动边界检测 |',
    ].join('\n'),
  },
  {
    file: '90-代码资产清单',
    title: '代码资产清单',
    aliases: ['Assets', '文件清单'],
    tags: ['中台规范', '资产'],
    source: 'src/**',
    summary: '规范对应的所有源码文件、体积与职责，按「必拷 / 按需 / 不要拷」分组。',
    variants: [
      '**必拷**：`src/styles/global.css`（33KB，变量 + 骨架）、`src/styles/pages.css`（156KB，全部组件类）。',
      '**按需**：`src/components`（Select / DatePicker / TimeRangePicker / Toast / CopyButton / ThemeSwitch / PageAnchor / BrandLogo / StatusIcon / CloseIcon 等）、`src/utils`、`src/icons`（123 图标）。',
      '**不要拷**：`src/pages/**`（规范展示页）、`src/styles/admin-preview.css`（后台样板）、`src/低代码平台/**`、`src/data/**`（展示用数据）。',
    ],
    rules: [
      '拷组件时连带 `src/icons` 与 `src/utils`，否则会出现图标/主题缺失。',
      '`pages.css` 内部已按「基础 → 组件 → 页面」顺序编排，保持顺序拷贝即可。',
      '升级规范时优先整体替换两个 CSS 文件，再对齐自定义覆盖。',
    ],
    extra: [
      '## 文件明细',
      '',
      '| 文件 | 体积 | 职责 |',
      '| --- | --- | --- |',
      '| `src/styles/global.css` | 33 KB | 颜色/字体/尺寸/阴影变量、暗色映射、body 重置、顶栏/侧栏/内容区骨架、toast、卡片 |',
      '| `src/styles/pages.css` | 156 KB | 20+ 组件类（ds-btn / inp / sel / tag / ds-table / pg / tabs / mdl / drw / msg / alert / dsc / frm / dp / trp …） |',
      '| `src/styles/icons.css` | 8 KB | 图标库展示页专用（搜索、网格、复制） |',
      '| `src/icons/index.tsx` | 6 KB | 图标导出与分类（节点在 lowcodeSource / previewSource） |',
      '| `src/components/Select.tsx` | 10 KB | 选择器（单选/多选/分组/搜索/翻转定位） |',
      '| `src/components/DatePicker.tsx` | 8.5 KB | 日期面板 |',
      '| `src/components/TimeRangePicker.tsx` | 9.4 KB | 时间范围面板 |',
      '| `src/components/Toast.tsx` | 1.8 KB | ToastProvider + useToast |',
      '| `src/components/CopyButton.tsx` | 1.3 KB | 复制按钮 |',
      '| `src/components/PageAnchor.tsx` | 5.1 KB | 页内锚点导航 |',
      '| `src/components/ThemeSwitch.tsx` | 1 KB | 明暗主题切换 |',
      '| `src/utils/*` | 5 KB | 主题、剪贴板、退场动画、按压、滚动边界 |',
    ].join('\n'),
  },
]
