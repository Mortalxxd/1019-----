# 组件索引

> 约定：**样式统一在 `src/styles/pages.css`**（`ds-` 前缀），React 实现统一在 `src/components/ds/`，出口 `src/components/ds/index.ts`。
> 下表 props 均从实际源码提取，未提取到的标注「待核实」。

## 0. 先看这里：不要重复造轮子

导入方式：

```tsx
import { Tag, Avatar, DataTable } from '../components/ds'
```

规范页里能看到真实用法：`/components/*`（共 39 个组件规范页）与 `/charts/*`（6 个图表规范页）。

> **规范页里的表格**：一律用 `src/components/SpecTable.tsx`（内部走 `DataTable`，关掉翻页 / 首列吸附 / 单行省略），不要再手写 `<table className="spec-table">`；组件示例页 `TablePage` 的变体演示也已改为 `DataTable` + `tableClassName` / `rowClassName` / `loading` / `footer`（D-099）。

## 1. 通用（general）

| 组件 | 源码 | 主要 props |
| --- | --- | --- |
| `Link` | `ds/general.tsx` | `children` `href?` `onClick?` `disabled?` |
| `Button` | `ds/general.tsx` | `variant?: primary\|secondary\|tertiary\|dashed\|text`（默认 tertiary；**按优先级递减排列：主要 → 次要（蓝描边）→ 三级（灰描边）→ 虚线 → 文字**）`size?: mini\|small\|default\|large`（默认 default）`tone?: success\|warning\|danger`（可叠加在任意 variant 上）`shape?: round\|circle`（circle 只用于纯图标）`long?` `loading?`（→ `.ds-btn-spinner` + `aria-busy`，同时屏蔽点击）`icon?: string`（走 `<Icon>`）`ariaLabel?` + 原生 button 属性 |
| `ButtonGroup` | `ds/general.tsx` | `children` `className?`；相邻按钮去圆角、拼边框 |
| `buttonClass(opts)` | `ds/general.tsx` | 与 `Button` 同参，返回 className 字符串；给 **不能是 `<button>` 的元素**（`<label>` 包文件输入框、`<Link>`）复用同一套按钮类名 |
| `Text` | `ds/general.tsx` | `tone?: primary\|secondary\|tertiary\|disabled\|danger\|success\|warning` `size?: body\|caption\|title-1\|title-2\|title-3` `weight?: regular\|medium\|semibold\|bold` `truncate?` `lines?`（多行截断行数）`code?` `className?`；`truncate` 需要容器有确定宽度，`lines` 优先于它 |
| `Title` | `ds/general.tsx` | `level=3`（决定 h1–h6 语义标签）`size?`（不给则按层级推导：`1\|2` → title-3 / `3` → title-2 / `≥4` → title-1）`weight='semibold'` `className?` |
| `Paragraph` | `ds/general.tsx` | `tone='secondary'` `size='body'` `className?`；行高固定 `--line-height-relaxed` |

> `ds-btn` / `ds-btn-primary` / `is-danger` 这些是 `Button` 内部输出的实现类名，**不要再手写组合**。`Tag` 的 `tone` 是色板名（blue/green/red/amber…），`Button` 的 `tone` 是语义名（success/warning/danger），两者不可混用。

### 图标 `Icon`（不是 `ds/` 里的组件，但有同样硬的规则）

| 项 | 口径 |
| --- | --- |
| 用法 | `import Icon from '../icons'` → `<Icon name="plus" size={16} variant="filled" accent="color-warning-solid" />`；`name` 是 Tabler 名，也接受历史 camelCase 别名 |
| 默认值 | `size=16`（`iconToSvg()` 默认 24）；`variant='outline'`，`filled` 对没有实心版的图标自动退回线性 |
| 图形 | `viewBox="0 0 24 24"`、`stroke-width: 2`、`currentColor`、`round` 端点（由组件统一施加，图标节点里没有任何描边属性） |
| 描边 | 缩放的是整个 24 视框，**实际描边 = `size / 12`**：12→1.0 · 14→1.17 · 16→1.33 · 18→1.5 · 20→1.67 · 24→2 · 32→2.67 |
| 尺寸档 | 图标页网格 `16 / 20 / 24 / 32`（另加 `48 / 96` 看大图）；业务实际使用 9–28（`13 / 14` 最多） |
| 新增 | 只改 `scripts/tabler-icons.config.mjs` 的 `LIBRARY` → `npm run icons:build` → `icons:check` → `icons:picker` → `ds:export`；`src/icons/tablerSource.tsx` 是生成物 |
| 自绘 | 放 `src/icons/custom/<名字>.svg`（实心版 `<名字>-filled.svg`），构建时**优先于** `@tabler/icons`；必须 24 视框、图形落在 2–22、节点不带 `stroke`·`class`·`style` |
| 双色 | 节点写 `fill="var(--icon-accent)"`，且必须落在**挖空的孔**里（`fill-rule="evenodd"` 或反向子路径）；`--icon-accent` 默认 `color-mix(in srgb, currentColor 38%, transparent)`，可由 `<Icon accent="color-warning-solid">` 或祖先覆盖（只认语义变量名）。禁止写死色值、禁止把半透明第二色直接叠在实心上（D-113） |
| 未知名称 | 回退 `help-circle`（不报错，静默降级 —— 所以改完一定跑 `icons:check`） |

## 2. 布局（layout）

| 组件 | 源码 | 主要 props |
| --- | --- | --- |
| `Divider` | `ds/layout.tsx` | `vertical?` `dashed?` `align?: center\|left\|right` `children?` |
| `Space` | `ds/layout.tsx` | `direction?: horizontal\|vertical` `size?: SpaceSize` `wrap?` `block?` `align?` `className?` |
| `Row` | `ds/layout.tsx` | `gutter?: sm\|md\|lg\|number`（8 / 16 / 24 或像素数）`align?: start\|center\|end\|stretch` `justify?: start\|center\|end\|between` `wrap=true` `className?`；列间隔用负外边距 + 列内 padding 实现，不用 grid gap |
| `Col` | `ds/layout.tsx` | `span=24` `offset=0` `xs?` `sm?` `md?` `lg?` `xl?`（各断点份数，sm ≥576 / md ≥768 / lg ≥992 / xl ≥1200）；宽度由 CSS 变量 + 断点回退链算出，不给 24×5 个类 |
| `Layout` | `ds/layout.tsx` | `hasSider?`（true 时横向排列）`className?` `children`；只是 flex 外壳，不接管业务骨架 |
| `Sider` | `ds/layout.tsx` | `width=220` `collapsed?` `collapsedWidth=56` `collapsible?` `onCollapse?(collapsed)` `ariaLabel?`；收起靠宽度过渡，内容区自适应 |
| `Affix` | `ds/layout.tsx` | `top=0` `zIndex=20`；基于 `position: sticky`，必须放在滚动容器内部 |
| `BackTop` | `ds/layout.tsx` | `target?: () => HTMLElement \| null`（不给用 window）`threshold=320` `right=24` `bottom=24` `label` |

> ⚠️ `Space` 内部**不要放 `flex: 1` 的子项**：`Space` 有 `width: fit-content`，会让子项塌成 0 宽（骨架条/进度条踩过这个坑）。

## 3. 数据展示（data / display）

| 组件 | 源码 | 主要 props |
| --- | --- | --- |
| `DataTable<T>` | `ds/data.tsx` | `columns: DataColumn<T>[]` `rows` `rowKey` `pageSize=10` `pager=true`（关掉则不渲染底部翻页器，文档表 / 自备分页时用） `stickyFirst=true` `stickyLast='auto'`（末列为操作列时自动固定右侧） `empty?`（默认 `<Empty size="sm" title="暂无数据" />`）`keepHeader?` `tableClassName?`（挂到 `<table>` 的变体类：`is-bordered` / `is-borderless` / `is-stripe` / `is-fixed-header` / `is-mini`）`footer?`（容器内自定义页脚）`loading?`（表体加载遮罩）`minWidth?` `className?` `caption?` `onRowClick?` `rowClassName?` `wrapRef?`；`DataColumn` 支持 `fixed?: 'left' \| 'right'`（显式声明优先于自动判定）、`kind?: 'text' \| 'number' \| 'stat' \| 'check'`（列语义：`stat` 统计/计数/版本号居中、`check` 复选框/开关居中、`number` 金额右对齐，表头与单元格同套对齐，显式 `align` 优先）、`ellipsis`、`maxWidth`、`align`、`width`、`className`、`colSpan`。单元格默认 `nowrap`、超出一行省略；复合单元格用 `.ds-cell-stack`、操作列自动包 `.ds-cell-actions`（按钮不折行） |
| `DataPager` | `ds/data.tsx` | `total` `page` `pageSize` `onChange` || `DataColumn<T>` | `ds/data.tsx` | `key` `title` `render?` `width?` `align?` `ellipsis?` `maxWidth?` `className?` |
| `Tag` | `ds/display.tsx` | `tone=blue` `variant=light` `pill` `dot` `icon` `onClose` |
| `Badge` | `ds/display.tsx` | `count` `max=99` `dot` `tone?: danger\|info\|neutral` `showZero` |
| `Avatar` | `ds/display.tsx` | `name` `src?` `size?: small\|default\|large` `square?` |
| `Descriptions` | `ds/display.tsx` | `items: DescriptionItem[]` `columns?: 1\|2\|3\|4` |
| `Skeleton` | `ds/display.tsx` | `lines=3` `avatar` `title` |
| `Progress` | `ds/display.tsx` | `percent` `tone?: primary\|success\|warning\|danger` `type?: line\|ring` `showText` |
| `Tooltip` | `ds/display.tsx` | `content` `placement?: top\|bottom` `align?: center\|start` |
| `Popover` | `ds/display.tsx` | `content` `title?` `footer?` `placement?` `align?` `open?` `onOpenChange?` |
| `Tree` | `ds/display.tsx` | `data: TreeNodeData[]`（`key` `label` `children?` `extra?` `disabled?` **`icon?` `group?` `selectable?` `actions?`（`{ icon, label, onClick, tone?: primary\|danger }`）**）`selected?` `defaultExpandAll?` `onSelect?` `checkable?` `checkedKeys?` `defaultCheckedKeys?` `onCheck?` `onAdd?` `onEdit?` **`footer?`**；`group: true` 的分组头不可选、无展开箭头、始终展开；行内操作编辑/新增走主色、删除走危险色（`onAdd` / `onEdit` 内置按钮同样是主色），选中行的图标与展开箭头跟随文字变主色；**树内复选框尺寸与其他场景一致（16×16，不要在 `.ds-tree-check` 里覆盖）** |
| `Collapse` | `ds/collapse.tsx` | `items: CollapseItem[]`（`key` `title` `extra?` `children?` `disabled?`）`value?` `defaultValue?` `onChange?` `accordion=false` `ghost=false` `compact=false` `ariaLabel?`；收起时正文挂 `inert` |
| `StatCard` | `ds/display.tsx` | `label` `value` `unit?` `icon?` `tone?: primary\|success\|warning\|danger\|neutral` `hint?` `trend?: {direction, text}` |
| `Card` | `ds/display.tsx` | `title?`（缺省则不渲染标题栏）`subtitle?` `extra?` `footer?` `divided?`（标题栏与页脚各加一条分隔线）`flush?`（去内边距，交给内容自己撑）`borderless?` `className?` `children`；根节点是 `section.card.ds-card`，**不要用 `.card` 当唯一选择器** |
| `List` | `ds/display.tsx` | `data: ListItemData[]`（`key` `title` `description?` `extra?` `icon?` `avatar?` `onClick?`）`size?: default\|sm` `divided=true` `bordered=false` `header?` `footer?` `empty?` `loading?`；给了 `onClick` 时整行渲染成 `<button class="ds-list-item is-clickable">` |
| `Timeline` | `ds/display.tsx` | `items: TimelineItemData[]`（`key` `title` `description?` `time?` `tone?: primary\|success\|warning\|danger\|neutral` `icon?`）`mode?: left\|label`（`label` 把时间独立成左侧一列）；`icon` 走 `<Icon name>` |
| `Statistic` | `ds/display.tsx` | `title?` `value: number\|string` `precision?` `prefix?` `suffix?` `groupSeparator=true`（编号类必须关）`tone?: default\|primary\|success\|warning\|danger` `size?: default\|lg` `hint?` |
| `Calendar` | `ds/display.tsx` | `value?` `defaultValue?`（`YYYY-MM-DD`）`onChange?` `disabledDate?(date)` `onPanelChange?(YYYY-MM)` `ariaLabel?`；周一起头，今天 / 选中 / 禁用三态分开 |
| `Image` | `ds/display.tsx` | `src` `alt?` `width?` `height?` `preview=true` `fallback?` `className?`；预览层 Esc / 点遮罩关闭，加载失败给文字兜底 |

> `Tag` 的 `tone` 取值：`blue` / `green` / `amber` / `orange` / `cyan` / `sky` / `purple` / `pink` / `lime` / `red`（对应 `--color-tag-*`）。

## 4. 数据录入（entry）

| 组件 | 源码 | 主要 props |
| --- | --- | --- |
| `Input` | `ds/entry.tsx` | `value` `defaultValue` `onChange` `placeholder` `size?: small\|default\|large` `type?`（text/number/date/time/datetime-local/password/tel/email）`disabled` `error` `success` `prefixIcon` `prefixText` `suffixText` `clearable` `ariaLabel` `maxLength?` `min?` `max?` `list?` `readOnly?` `autoFocus?` `className?`（挂到 `.inp` 容器）`onClick?` `onKeyDown?` `onBlur?` `onFocus?` `inputRef?`（需要快捷键聚焦时用，例如顶栏搜索 `Ctrl K`） |
| `Textarea` | `ds/entry.tsx` | `value` `defaultValue` `onChange` `onBlur?` `placeholder` `rows=3` `maxLength?` `disabled` `readOnly?` `error` `ariaLabel?` `className?`（挂到 `.ds-textarea-wrap`） |
| `Radio` / `RadioGroup` | `ds/entry.tsx` | `label?`（可省略：表格/矩阵里裸用）`ariaLabel?`（无 label 时无障碍名，必填语义）`checked` `onChange` / `options` `value` `direction?: vertical\|horizontal` |
| `Checkbox` / `CheckboxGroup` | `ds/entry.tsx` | `label?`（可省略：表格/矩阵里裸用）`ariaLabel?` `checked` `disabled?` `onChange(boolean)` / `options` `value: string[]` `direction?` |
| `Switch` | `ds/entry.tsx` | `checked` `onChange(next)` `label`（仅作 `aria-label`，不渲染可见文字）`disabled` `size?: default\|sm`；内钮固定白色 `--color-switch-thumb`，暗色下不跟随 `--color-bg-white`（那是深色表面） |
| `Cascader` | `ds/entry.tsx` | `options: CascaderOption[]` `placeholder='请选择'` `defaultValue?` `onChange?` |
| `IconPicker` | `ds/entry.tsx` | `value: string` `onChange(name)` `options: string[]`（图标名）`ariaLabel` `placeholder='未选图标'` `disabled` `columns=8`；浮层用 `ds/floating.ts` 的 `useFixedPanel`，宫格 + 搜索 |
| `ColorPicker` | `ds/entry.tsx` | `value: string`（六位 `#RRGGBB`，空串=未选）`onChange(hex)` `presets?: string[]` `alpha?: boolean`（显示透明度条 + 百分比输入）`alphaValue?: number`（0–100 受控）`onAlphaChange?(percent)` `allowClear?` `disabled?` `ariaLabel` `placeholder='未选择'` `className?`；**透明度是独立取值，不拼进色值**；浮层同为 `useFixedPanel`，面板内是 饱和度与明度面 + 色相条 +（可选）透明度条 + 十六进制输入 + 百分比输入 + 预设色板；底部固定为「六位色值 + 独立百分比输入（可选）+ 清除（可选）」三段，色值输入框是唯一可压缩项（`flex: 1 1 0` + `min-width: 0`），色相圆点靠 `.ds-colorpicker-hue-thumb { left: 6px }` 与 12px 轨道中心对齐（D-106）；Esc 收起，方向键微调（Shift 加速）；面板里的纯白/纯黑蒙版与色相光谱是**颜色空间常量**，不占语义变量（D-104） |
| `Transfer` | `ds/entry.tsx` | `dataSource` `value?` `defaultTargets?` `onChange?` `sourceTitle='待选'` `targetTitle='已选'` |
| `Upload` | `ds/entry.tsx` | `accept?` `multiple` `maxSizeMB=20` `maxCount=5` `hint?` `value?` `defaultValue?` `onChange(files)`；`UploadFile` 含 `originFile?: File`（需要读文件内容时用它，不要再写裸 `<input type="file">`） |
| `Form` / `FormItem` | `ds/entry.tsx` | `layout?: vertical\|horizontal` / `label` `required` `hint?` `error?` `span?` |
| `TreeSelect` | `ds/entry.tsx` | `treeData: TreeNodeData[]` `value?: string` `onChange?(key, node?)` `placeholder` `searchable=true`（面板顶部检索框）`defaultExpandAll=true` `disabled?` `clearable?`；只回填节点 key，展示文案由树反查 |
| `AutoComplete` | `ds/entry.tsx` | `value?` `defaultValue?` `onChange?(text)`（每次输入都回调，远端联想用）`onSelect?(text)`（点选或回车确认）`options: string[]` `showAllOnFocus=true` `size?` `disabled?` `error?` `clearable?` `ariaLabel?`；面板宽度跟随输入框，↑ ↓ / Enter / Esc 可用 |
| `InputTag` | `ds/entry.tsx` | `value?: string[]` `defaultValue?` `onChange?(tags)` `placeholder` `maxCount?` `disabled?` `error?` `ariaLabel?`；回车与中英文逗号都能成词，空输入框退格删最后一个，重复值静默忽略 |
| `TimePicker` | `components/TimePicker.tsx`（经 `ds/index.ts` 导出） | `value?: string`（`HH:mm`）`defaultValue?` `onChange?(value)` `minuteStep=5` `hourStep=1` `placeholder` `disabled?` `clearable?` `ariaLabel?`；面板是「时 / 分」两列 + 确定回填，复用 `.trp-*` 样式 |
| `DatePicker` | `components/DatePicker.tsx`（经 `ds/index.ts` 导出） | `value?: string`（`YYYY-MM-DD`）`defaultValue?` `onChange?(value)` `placeholder` `disabled?` `disabledDate?(iso) => boolean`（置灰不可点）`presets?: DatePreset[]`（`label` + `value: string \| (() => string)`，函数用于「今天 / 本周一」这类相对日期）`ariaLabel?`；面板左侧 88px 竖列放快捷项、宽度 288→384，日历固定 42 格 |
| `DateRangePicker` | `components/DateRangePicker.tsx`（经 `ds/index.ts` 导出） | `value?: DateRange`（`{start,end}`）`defaultValue?` `onChange?(value)` `placeholder='请选择日期区间'` `disabled?` `disabledDate?(iso)` `presets?: DateRangePreset[]`（`label` + 两端各 `string \| (() => string)`）`ariaLabel?`；两次点选（起点→终点），反向自动对调，完整后点任意一天重开新区间；点「确定」才回填，未选满时确定禁用 |
| `DateTimePicker` | `components/DateTimePicker.tsx`（经 `ds/index.ts` 导出） | `value?: string`（`YYYY-MM-DD HH:mm`）`defaultValue?` `onChange?(value)` `placeholder` `disabled?` `disabledDate?(iso)` `minuteStep=5` `ariaLabel?`；左侧月历 + 右侧「时 / 分」双列（列高 236、行高 28），打开时两列自动滚到当前值，底栏「此刻」+ 取消 / 确定 |
| `TimeRangePicker` | `components/TimeRangePicker.tsx`（经 `ds/index.ts` 导出） | `value?: TimeRange`（`{start,end}`，均为 `HH:mm`）`defaultValue?` `onChange?(value)` `placeholder='请选择时间段'` `step=30`（分钟档位，槽位数 = 1440/step）`presets?: TimeRangePreset[]`（默认全天 / 上午 / 下午 / 夜间）`disabled?` `ariaLabel?`；两列各点一头，开始晚于结束时把结束推到下一档，点「确定」才回填 |
| `Rate` | `ds/entry.tsx` | `value?` `defaultValue=0` `onChange?(value)` `count=5` `allowHalf?` `disabled?` `readOnly?` `showText?` `ariaLabel?`；只读态不出 `role="button"`，星星走 `<Icon name="star" variant="filled">` |
| `InputNumber` | `ds/entry.tsx` | `value: number \| null` `onChange(v, raw?)` `min?` `max?` `step=1` `precision?` `prefix?` `suffix?` `placeholder='请输入'` `size?: small\|default\|large` `disabled?` `error?` `ariaLabel?`；失焦时才收口 `precision`（输入中不打断），越界自动夹到 `min`/`max`，清空回 `null`（不是 NaN） |
| `Slider` | `ds/entry.tsx` | `value`（受控，可不传即非受控）`defaultValue=0` `onChange(v, raw?)` `min=0` `max=100` `step=1` `disabled?` `showValue=true` `formatValue?(v)` `marks?: number[]`（或 `{value,label}[]`）`ariaLabel?`；轨道自绘（不用原生 `range` 外观），键盘 ←/→/Home/End 可用 |

> `FormItem` 的星号**一律在标签文字右侧、间距 4px**（`.frm-req` 的 `margin-left: 4px`），与 `layout` 无关；`.frm-req` 已显式 `font-style: normal`，避免 `<i>` 默认斜体。`.inp-help` 只有字号无颜色，需要辅助色时加 `.frm-field > .inp-help { color: var(--color-text-3) }`。

## 4.5 图表（charts）

九种图形共用一个组件，`type` 取值与低代码平台大屏的 `ScreenVisualType` 一一对应。

| 组件 | 源码 | 主要 props |
| --- | --- | --- |
| `Chart` | `components/charts/Chart.tsx`（经 `ds/index.ts` 导出） | `type: 'bar' \| 'stacked' \| 'line' \| 'area' \| 'pie' \| 'donut' \| 'scatter' \| 'gauge' \| 'radar'` `data: ChartDatum[]`（`{ label, value, series? }`）`theme?: 'light' \| 'dark'`（默认 light）`height=280` `palette?: string[]`（覆盖内置 12 色）`legend?`（不传按类型与系列数自动判断）`label?`（饼 / 环默认关，柱形开启时自动省掉数值轴）`smooth?`（折线 / 面积平滑）`horizontal?`（柱形横向）`max=100`（仪表盘上限）`unit?` `emptyText='暂无数据'` `onPick?(datum)` `ariaLabel?`；空数据显示中台 `Empty` |
| `ChartDemo` | `components/charts/ChartDemo.tsx` | `title` `hint?` `theme?`（固定底色，不跟随页面开关）+ 全部 `Chart` props；规范站演示底，暗色底带 `is-chart-dark-surface` |
| `ChartPreviewProvider` / `ChartThemeBar` | 同上 | 页面级亮 / 暗预览底状态与分段开关，放在 `PageHeader` 的 `extra` 位 |
| `CHART_HEIGHTS` | `components/charts/token.ts` | `sm=200` `md=280` `lg=340` |
| `chartPalette` / `chartPaletteDark` | `data/colors.ts` | 亮 / 暗各 12 位，逐位对应 `global.css` 的 `--color-chart-1..12` |

**实现约束（踩过的坑，见 D-125）：** ① 尺寸交给 VChart `autoFit`，spec 里**不写** `width`/`height`（写了图例不占布局、会和坐标轴文字叠行）；② 必须经 `charts/theme.ts` 注册 `ds-chart-light` / `ds-chart-dark`（不注册会退回内置亮色主题，`hoverBackgroundColor` 在深色底上盖出灰斑）；③ 主题按 `theme` prop 取，**不读全站语义变量** —— 暗色图表要能在亮色页面里演示。

## 5. 反馈（feedback）

| 组件 | 源码 | 主要 props |
| --- | --- | --- |
| `Alert` | `ds/feedback.tsx` | `tone?: StatusTone` `title` `description?` `actions?` `closable?` `showIcon` `onClose?` |
| `Result` | `ds/feedback.tsx` | `status?: StatusTone` `title` `description?` `extra?`；插图按 `status` 取 `src/assets/result/result-{success\|warning\|danger\|primary}.svg`（`?raw` 内联，源图来自 Figma 画板 114×114），固定 114×114，配色全走功能色阶变量 |
| `Popconfirm` | `ds/feedback.tsx` | `title` `description?` `confirmText='确定'` `cancelText='取消'` `onConfirm` |

## 6. 导航（navigation）

| 组件 | 源码 | 主要 props |
| --- | --- | --- |
| `Menu` | `ds/navigation.tsx` | `items: MenuItem[]`（`key` `label` `href?`(给了渲染 `<a>`，否则 `<button>`) `icon?` `badge?` `children?` `group?` `disabled?`）`activeKey?` `onSelect?(key, item)` `openKeys?` `defaultOpenKeys?` `onOpenChange?` `variant?: plain\|icon\|tree` `size?: default\|sm` `ariaLabel?`；`group: true` 的条目是分组小标题；有 `children` 即可折叠，父项自动 `is-group-active` |
| `Anchor` | `ds/navigation.tsx` | `items: AnchorItem[]`（`key` `label` `id`）`title?` `offsetTop=80` `getContainer?()` `ariaLabel?`；IntersectionObserver 做滚动高亮，给了容器就只滚容器 |
| `Breadcrumb` | `ds/navigation.tsx` | `items: BreadcrumbItem[]` `separator='/'` |
| `Steps` | `ds/navigation.tsx` | `items: StepItem[]`（`title` `description?` `status?: 'wait'\|'process'\|'finish'\|'error'`）`current=0` `direction?: horizontal\|vertical` **`type?: 'default'\|'dot'`**（`dot` 只渲染 8px 圆点、不渲染序号与对勾，状态靠颜色 + 光环；进行中自动挂 `aria-current="step"`） |
| `Tabs` | `ds/navigation.tsx` | `items: TabItem[]`（`key` `label?` **`icon?` `ariaLabel?`** `badge?` `disabled?`）`value?` `defaultValue?` `onChange?` `variant: line\|card\|segment` **`size?: 'md'\|'sm'`（行内小号）`vertical?`（竖排侧栏）** `ariaLabel?`；`icon` 且无 `label` 时走 `.is-icon-only`（图标按钮组，必须给 `ariaLabel`） |
| `Pagination` | `ds/navigation.tsx` | `total` `page` `pageSize` `onChange` `onPageSizeChange?` `showTotal` `showSizeChanger` `showJumper` `simple` `small` `alignEnd` `pageSizes` |
| `Dropdown` | `ds/navigation.tsx` | `children`（触发器，**`aria-*` 与点击/键盘事件用 `cloneElement` 注入到子元素，不套 `role=button`**）`items: DropdownItem[]`（`key` `label?` `icon?` `shortcut?` `disabled?` `danger?` `divider?` `onSelect?`）`trigger?: click\|hover` `placement?: bottom-start\|bottom-end\|top-start\|top-end` `disabled?` `selectedKey?`（命中项打勾 + `role=menuitemradio`）`open?` `onOpenChange?` `footer?` `ariaLabel='操作菜单'`；**面板 portal 到 body + `position: fixed`**，空间不足自动翻转、水平夹在视口内，层级 `--z-dropdown`；键盘 `↓↑`/`Home`/`End`/`Enter`/`Space`/`Esc` |
| `DropdownButton` | `ds/navigation.tsx` | `label` `onClick?` `items` `variant?` `size?` `loading?` `disabled?` `menuLabel='更多操作'` + Dropdown 的 `trigger`/`placement`/`footer`/`selectedKey`；左侧主按钮立刻执行，右侧箭头展开同一份菜单。两块用 `.ds-btn-split` + `.ds-split-main` / `.ds-split-more` 拼成一个控件：衔接处直角、描边重叠 1px（只有一条线）、箭头区左右内边距 8px |

## 7. 无 React 封装但可直接用的中台类

这些只有 CSS 类实现（在 `pages.css`），业务页直接用 class 即可，**不要**再包一层：

| 类别 | 类名 | 结构 |
| --- | --- | --- |
| 按钮 | 已组件化，见下表 `Button`；`ds-btn` 系列是组件内部的实现类名，不要再手写组合 | 用 `<Button variant size tone shape long loading icon>`；非 `<button>` 元素用 `buttonClass()` |
| 输入框 | `inp` / `inp-field` / `inp-help` | `.inp-field > .inp + .inp-help` |
| 选择器 | `sel` / `sel-wrap` / `sel-field` | `.sel-wrap` gap 2px |
| 标签 | `tag` + `tag-blue/green/amber/...` + `is-light` | 也可用 `<Tag>` |
| 表格 | `ds-table` / `ds-table-num` / `ds-table-muted` / `ds-table-actions` / `ds-table-link` / `is-compact` | `<table className="ds-table">` |
| 弹窗 | `mdl` > `mdl-head`(`mdl-title` + `mdl-close`) / `mdl-desc` / `mdl-body` / `mdl-foot` | 见 `patterns.md` |
| 抽屉 | `drw` > `drw-head`(`drw-title` + `drw-close`) / `drw-body` / `drw-foot` | 见 `patterns.md` |
| 页签 | `tabs` > `tabs-item.is-active` / `tabs-badge` | `has-indicator` 有横滑动效 |
| 下拉菜单 | `ds-dropdown` > `ds-dropdown-trigger` / `ds-dropdown-panel` > `ds-dropdown-item` (+`is-active`/`is-disabled`/`is-danger`/`is-selected`) / `ds-dropdown-divider` / `ds-dropdown-shortcut` / `ds-dropdown-check` / `ds-dropdown-footer` | 用 `<Dropdown>`；面板 portal 到 body |
| 步骤条（点状） | `ds-steps.is-dot`（+`is-vertical`） | 用 `<Steps type="dot">` |
| 分页 | `pg` > `pg-total` / `pg-items` > `pg-arrow` `pg-item.is-active` `pg-jump` | 复杂场景用 `<Pagination>` |
| 文本域 | `mdl-textarea` | |

## 待核实

- 各组件在**暗色主题**下的实际观感（Token 已覆盖，但未逐组件截图核对）。
- `Tabs` 的 `variant` 全部取值（源码里是 `TabsVariant` 联合类型，本次只确认 `line` 常用；需要时读 `ds/navigation.tsx`）。
- `StatusTone` 的完整取值集合（`Alert` / `Result` 共用）。
- `SpaceSize` 的档位定义。

## 8. 状态反馈（2026-11-18 新增，已在 `ds/index.ts` 导出）

源码 `src/components/ds/status.tsx`；样式在 `pages.css` 的「组件库 · 状态反馈」段；插图在 `src/assets/empty/*.svg`（`currentColor`，随主题变色，通过 `?raw` 内联）。

| 组件 | 主要 props |
| --- | --- |
| `Empty` | `size?: 'sm'\|'default'\|'lg'`（默认 default）`illustration?: 'default'\|'search'\|'filter'\|'data'\|ReactNode`（默认 default）`title?: ReactNode`（默认「暂无数据」）`description?: ReactNode` `extra?: ReactNode` |
| `EmptyInline` | `text?: string`（默认「暂无数据」）—— 只有一两行高的窄位置（下拉无匹配、下拉面板）专用；整块表体为空时改用 `Empty size="sm"` |
| `Spinner` | `size?: 'sm'\|'default'\|'lg'`（14/18/26px，复用 `.msg-spinner`）`tone?: 'primary'\|'inherit'`（默认 primary）`label?: string`（`""` = 状态由父级文字表达，不播报） |
| `Loading` | `loading: boolean` `tip?: ReactNode` `mode?: 'inline'\|'block'\|'page'`（默认 inline）`minHeight?: number` `children?: ReactNode`（block 模式被遮罩的内容） |

约定：

- `mode="inline"` 时 `loading=false` 直接返回 `null`（不占位）；
- `mode="block"` 需要父级 `position: relative`，遮罩用 `--z-sticky`、白色 72% 叠加；
- `mode="page"` 用 `position: fixed` + `--z-mask`，**只用于首屏或阻断式等待**；
- 尊重 `prefers-reduced-motion`（转圈降速到 1.6s）。\r\n- **转圈只有一个来源**：直接复用全局提示的 `.msg-spinner`（18px / 3px / `msg-spin` 0.8s linear），不得另建圆环。

规范页：`/components/empty`、`/components/loading`。
## 9. 浮层交互（2026-11-18 新增，已在 `ds/index.ts` 导出）

源码 `src/components/ds/overlay.tsx`（Modal / Drawer）+ `src/components/ds/message.tsx`（Message）。
**面板视觉复用既有 `.mdl` / `.drw-panel`，本节组件只提供全屏层与行为**；样式在 `pages.css` 的「组件库 · 浮层交互」段。
可交互演示：`ModalPage` / `DrawerPage` / `MessagePage` 的第一个 section（组件在 `src/components/OverlayPlaygrounds.tsx`）。

| 组件 | 主要 props |
| --- | --- |
| `Modal` | `open` `title?` `description?` `children?` `subHeader?`（固定副标题区，弹窗内页签放这里，不随内容滚动）`footer?: ReactNode \| null`（`null`=无底部；底部按钮一律走这里，禁止塞进 `.mdl-body`）`size?: 'sm'\|'md'\|'lg'\|'xl'`=400/520/640/820（沿用既有口径：确认 400，表单 520/640/820） `maskClosable=true` `keyboard=true` `closable=true` `loading?`（加载中禁止关闭）`onClose` `afterClose?` `className?` `ariaLabel?` |
| `Drawer` | `open` `title?` `description?` `children?` `footer?` `width?: number \| 'sm'\|'default'\|'lg'`=320/420/560 `maskClosable=true` `keyboard=true` `closable=true` `onClose` `afterClose?` |
| `DrawerField` | `label` `children` —— 抽屉里的信息行 |
| `OverlaySection` | `title` `extra?` `children` —— 浮层内小节 |
| `OverlayHint` | `icon?` `children` —— 浮层内提示行 |
| `message`（单例） | `message.success/error/warning/info/loading(content, opts?)`、`message.open({content, type, duration?, key?, closable?})`、`message.destroy(id?)`。**图标用既有 `StatusIcon`、盒子用既有 `.msg is-{tone}`、加载用既有 `.msg-spinner`，不自建视觉** |
| `notification` | `ds/notification.tsx` | `notification.open/success/error/warning/info({ title, description?, type?, duration=4500, placement?: top-right \| top-left \| bottom-right \| bottom-left, action?, closable?, key? })`、`notification.close(id)`、`notification.destroy()`、`useNotificationCleanup()`；与 `message` 同款命令式 + portal host；**语义图标复用 `StatusIcon`（与 `message` 同一套实心徽标），容器 20×首行行高、与 `.msg-icon` 同口径**（D-115） |
| `useMessageCleanup` | 组件卸载时自动 `message.destroy()`，避免提示带到下一屏 |

### 行为约定（已实测）

- **层级**：遮罩 `--z-mask`(1000)、面板 `--z-modal`(1010)、Message / Toast `--z-message`(1200)。
- **滚动锁定**：打开时 `body.overflow=hidden`，多层嵌套只锁一次，全部关闭后恢复原值。
- **焦点**：打开后焦点进入面板；Tab / Shift+Tab 在面板内循环；关闭后焦点回到触发元素。
- **关闭方式**：右上角 ×、点遮罩、ESC，三者都可按 props 单独关闭。
- **`loading` 时禁止关闭**（ESC / 遮罩 / × 均无效），避免半途中断。
- **关闭动画**：240ms（`--duration-slow`），由 `useClosingTransition` 驱动 `is-closing`。
- **Message**：顶部居中、最多 5 条（超出顶掉最旧）、默认 3000ms、`loading` 与 `duration:0` 不自动关闭、同 `key` 原地替换。
- **Toast 不变**：仍走既有 `useToast`（底部、单条、2s、success/error）。仅把 `.toast-region` 的 `z-index` 由裸值 `100` 改为 `var(--z-message)`，否则会被新增的 Modal 盖住。

### 使用限制

- Modal 内不要再套 Modal；确实需要时用 Drawer + Modal 组合，并注意焦点顺序。
- 只有右侧抽屉，不提供左侧（规范未定义）。
- `size` 的 `xl`(820) 在窄屏会被视口 padding 压窄（预期行为）。
- Drawer 右侧贴边、上下不留白；`width` 传数字时不走预设档。
### 说明

- 上述 API 只记录在本文件，**规范站页面不展示**（见 `AGENTS.md`「规范站定位」）。
- 规范站的 Modal / Drawer / Message 页面使用各自既有的交互演示，不另设「组件演示」章节。
## 10. 基础控件统一出口（2026-11-18 新增）

这三个组件实现早已成熟，位于 `components/` 根目录；本轮只把它们**纳入 `ds/index.ts` 统一出口**，未重写、未改样式：

| 组件 | 源码 | 主要 props |
| --- | --- | --- |
| `Select` | `components/Select.tsx` | `options` `value?` `defaultValue?` `onChange?` `placeholder?` `multiple?` `size?: sm\|default\|lg` `disabled?` `error?` `helperText?` `ariaLabel?`（portal + 键盘 + 多选 + 定位） |
| `DatePicker` | `components/DatePicker.tsx` | `value?` `defaultValue?` `onChange?` `placeholder?` `ariaLabel?` `disabled?` `disabledDate?` `presets?`（见第 4 节完整条目） |
| `TimeRangePicker` | `components/TimeRangePicker.tsx` | `value?: TimeRange` `defaultValue?` `onChange?` `placeholder?` `ariaLabel?` `step=30` `presets?` `disabled?`（默认 30 分钟档 = 48 时段 + 4 组预设） |

规范站中 `SelectPage` / `FormPage` / `ModalPage` / `DrawerPage` 已全部改为从 `../components/ds` 取这三个组件（原先直接指向根目录文件），**已验证运行时正常**。

### 补齐 Arco 对照缺口（D-112）

| 组件 | 源码 | 关键 props |
| --- | --- | --- |
| `Watermark` | `ds/display.tsx` | `text: string \| string[]` `opacity?` `gap?` `rotate?` `fontSize?` `color?` `className?`（`pointer-events: none`，只做文字水印） |
| `Carousel` | `ds/display.tsx` | `slides: { key, content }[]` `autoPlay?` `interval?` `defaultIndex?` `showDots?` `showArrows?` `ariaLabel?`（悬停暂停 + 键盘 ←→） |
| `Comment` | `ds/display.tsx` | `author` `avatar?` `datetime?` `content` `actions?` `children?`（一层嵌套） |
| `ResizeBox` | `ds/layout.tsx` | `width?` `defaultWidth?` `minWidth?` `maxWidth?` `onWidthChange?` `extra?`（拖拽 + 键盘 ←→ 步进 16px） |
| `VerificationCode` | `ds/entry.tsx` | `length?` `value?` `onChange?` `size?` `disabled?` `ariaLabel?`（自动跳格 / 粘贴 / 退格） |
| `Mentions` | `ds/entry.tsx` | `value?` `onChange?` `options: { name, desc? }[]` `rows?` `placeholder?` `ariaLabel?`（`@` 触发，值为纯文本） |
| `validateField` / `validateForm` | `ds/entry.tsx` | `(value, rules)` / `(values, schema)`；规则类型 `FormRule` |

**能力补充（同一批，D-112）**：`Menu` 的 `mode="horizontal"`；`Select` 的 `showSearch` / `searchPlaceholder` / `onSearch` / `loading` / `notFoundContent`；`TimePicker` 的 `showSeconds` / `secondStep`；`DataTable` 的 `expandable: { render }`；`FormItem` 的 `rules` / `value` / `touched`（必填星号与错误文案自动推导）；`Statistic` 的 `countDown` / `onCountDownEnd`。