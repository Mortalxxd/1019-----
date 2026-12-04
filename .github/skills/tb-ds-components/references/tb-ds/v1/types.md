# 类型字段表（@jiaotongbang/ds-vue）

> **本文件由 `scripts/build-skill-index.mjs` 生成，不要手改。**
> 来源：`packages/ds-vue/src`；由 `npm run skills:build` 生成

写组件属性（`columns` / `items` / `options` / `rules` …）前先查这张表。**没有的字段就是没有**，别猜。

## 1. 对象类型（39 个）

### AnchorItem

源码：`packages/ds-vue/src/components/Anchor.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `key` | 是 | `string` | — |
| `label` | 是 | `string` | — |
| `id` | 是 | `string` | 目标锚点 id（不含 #） |

### BreadcrumbItem

源码：`packages/ds-vue/src/components/Breadcrumb.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `label` | 是 | `string` | — |
| `href` | — | `string` | — |
| `clickable` | — | `boolean` | 给了就渲染成可点击的文字（不跳转，交给调用方处理） |

### ButtonClassOptions

源码：`packages/ds-vue/src/components/buttonClass.ts`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `variant` | — | `ButtonVariant` | — |
| `size` | — | `ButtonSize` | — |
| `tone` | — | `ButtonTone` | — |
| `shape` | — | `ButtonShape` | — |
| `long` | — | `boolean` | — |
| `loading` | — | `boolean` | — |
| `className` | — | `string` | — |

### CarouselSlide

源码：`packages/ds-vue/src/components/Carousel.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `key` | 是 | `string` | — |
| `title` | — | `string` | 图片地址或任意文案；需要富内容时用 #slide 插槽 |
| `description` | — | `string` | — |
| `alt` | — | `string` | — |

### CascaderOption

源码：`packages/ds-vue/src/components/Cascader.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `label` | 是 | `string` | — |
| `value` | 是 | `string` | — |
| `children` | — | `CascaderOption[]` | — |
| `disabled` | — | `boolean` | — |

### CollapseItem

源码：`packages/ds-vue/src/components/Collapse.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `key` | 是 | `string` | — |
| `title` | 是 | `string` | — |
| `extra` | — | `string` | 标题右侧附加信息，例如计数、状态标签 |
| `disabled` | — | `boolean` | — |

### DataColumn

源码：`packages/ds-vue/src/components/DataTable.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `key` | 是 | `string` | — |
| `title` | 是 | `string` | — |
| `width` | — | `number \| string` | — |
| `align` | — | `'left' \| 'right' \| 'center'` | — |
| `kind` | — | `'text' \| 'number' \| 'stat' \| 'check'` | 列语义，决定默认水平对齐（显式 align 优先） |
| `ellipsis` | — | `boolean` | 文本列默认截断省略；复合内容列设 false |
| `maxWidth` | — | `number` | — |
| `className` | — | `string` | — |
| `fixed` | — | `'left' \| 'right'` | — |
| `colSpan` | — | `number \| ((row: Record<string, unknown>) => number)` | 单元格跨列 |

### DatePreset

源码：`packages/ds-vue/src/components/DatePicker.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `label` | 是 | `string` | — |
| `value` | 是 | `string \| (() => string)` | — |

### DateRange

源码：`packages/ds-vue/src/components/DateRangePicker.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `start` | 是 | `string` | — |
| `end` | 是 | `string` | — |

### DateRangePreset

源码：`packages/ds-vue/src/components/DateRangePicker.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `label` | 是 | `string` | — |
| `start` | 是 | `string \| (() => string)` | — |
| `end` | 是 | `string \| (() => string)` | — |

### DescriptionItem

源码：`packages/ds-vue/src/components/Descriptions.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `label` | 是 | `string` | — |
| `value` | 是 | `string` | — |
| `block` | — | `boolean` | 独占一行（长文本用） |

### Draft

源码：`packages/ds-vue/src/components/DateTimePicker.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `date` | 是 | `string` | — |
| `hour` | 是 | `string` | — |
| `minute` | 是 | `string` | — |

### DropdownItem

源码：`packages/ds-vue/src/components/Dropdown.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `key` | 是 | `string` | — |
| `label` | — | `string` | — |
| `icon` | — | `string` | — |
| `shortcut` | — | `string` | 右侧快捷键提示 |
| `disabled` | — | `boolean` | — |
| `danger` | — | `boolean` | 破坏性操作：文字转危险色 |
| `divider` | — | `boolean` | 分隔线；为 true 时忽略其余字段 |

### FormRule

源码：`packages/ds-vue/src/components/formRules.ts`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `required` | — | `boolean` | — |
| `min` | — | `number` | 最小长度（字符串） |
| `max` | — | `number` | 最大长度（字符串） |
| `pattern` | — | `RegExp` | — |
| `validator` | — | `(value: string) => string \| undefined` | 自定义校验，返回错误文案即不通过 |
| `message` | — | `string` | — |

### Hsva

源码：`packages/ds-vue/src/components/colorUtils.ts`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `h` | 是 | `number` | — |
| `s` | 是 | `number` | — |
| `v` | 是 | `number` | — |

### ListItemData

源码：`packages/ds-vue/src/components/List.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `key` | 是 | `string` | — |
| `title` | 是 | `string` | — |
| `description` | — | `string` | — |
| `extra` | — | `string` | — |
| `icon` | — | `string` | 左侧图标（走图标库唯一来源） |
| `clickable` | — | `boolean` | — |

### MentionOption

源码：`packages/ds-vue/src/components/Mentions.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `value` | 是 | `string` | — |
| `label` | 是 | `string` | — |
| `description` | — | `string` | — |

### MenuItem

源码：`packages/ds-vue/src/components/Menu.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `key` | 是 | `string` | — |
| `label` | 是 | `string` | — |
| `href` | — | `string` | 给了就渲染成 <a>（可用中键新开标签页）；不给则渲染 <button> |
| `icon` | — | `string` | — |
| `badge` | — | `string \| number` | — |
| `children` | — | `MenuItem[]` | — |
| `group` | — | `boolean` | 分组小标题：不可选中、不参与键盘，仅用于切段 |
| `disabled` | — | `boolean` | — |

### MessageItem

源码：`packages/ds-vue/src/components/messageStore.ts`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `id` | 是 | `string` | — |
| `type` | 是 | `MessageType` | — |
| `content` | 是 | `string \| VNode` | — |
| `duration` | 是 | `number` | — |
| `closable` | 是 | `boolean` | — |
| `key` | — | `string` | — |

### MessageOptions

源码：`packages/ds-vue/src/components/messageStore.ts`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `type` | — | `MessageType` | — |
| `duration` | — | `number` | 毫秒；0 或 loading 类型表示不自动关闭。默认 3000 |
| `key` | — | `string` | 同 key 的新消息会替换旧消息（常用于 loading → success 的原地切换） |
| `closable` | — | `boolean` | — |

### MonthCell

源码：`packages/ds-vue/src/components/dateShared.ts`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `year` | 是 | `number` | — |
| `month` | 是 | `number` | — |
| `day` | 是 | `number` | — |
| `iso` | 是 | `string` | — |
| `inMonth` | 是 | `boolean` | — |

### MonthView

源码：`packages/ds-vue/src/components/dateShared.ts`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `year` | 是 | `number` | — |
| `month` | 是 | `number` | — |

### NotificationItem

源码：`packages/ds-vue/src/components/notificationStore.ts`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `id` | 是 | `string` | — |

### NotificationOptions

源码：`packages/ds-vue/src/components/notificationStore.ts`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `title` | 是 | `string \| VNode` | — |
| `description` | — | `string \| VNode` | — |
| `type` | — | `NotificationType` | — |
| `duration` | — | `number` | 毫秒，0 表示不自动关闭；默认 4500 |
| `placement` | — | `NotificationPlacement` | — |
| `action` | — | `VNode` | 右下角操作区，通常放一个文字按钮 |
| `closable` | — | `boolean` | — |
| `key` | — | `string` | 同 key 的新通知替换旧通知 |

### OptionItem

源码：`packages/ds-vue/src/components/CheckboxGroup.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `label` | 是 | `string` | — |
| `value` | 是 | `string` | — |
| `disabled` | — | `boolean` | — |
| `description` | — | `string` | — |

### PanelPosition

源码：`packages/ds-vue/src/components/Select.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `left` | 是 | `number` | — |
| `width` | 是 | `number` | — |
| `maxHeight` | 是 | `number` | — |
| `top` | — | `number` | — |
| `bottom` | — | `number` | — |

### Props

源码：`packages/ds-vue/src/components/Button.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `variant` | — | `ButtonVariant` | — |
| `size` | — | `ButtonSize` | — |
| `tone` | — | `ButtonTone` | — |
| `shape` | — | `ButtonShape` | — |
| `long` | — | `boolean` | — |
| `loading` | — | `boolean` | — |
| `icon` | — | `string` | 图标名，渲染成 <Icon name>，放在文字前 |
| `ariaLabel` | — | `string` | 纯图标按钮的无障碍名（shape="circle" 时必填） |
| `disabled` | — | `boolean` | — |
| `type` | — | `'button' \| 'submit' \| 'reset'` | — |

### Rgb

源码：`packages/ds-vue/src/components/colorUtils.ts`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `r` | 是 | `number` | — |
| `g` | 是 | `number` | — |
| `b` | 是 | `number` | — |

### SelectOption

源码：`packages/ds-vue/src/components/Select.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `label` | 是 | `string` | — |
| `value` | 是 | `string` | — |
| `disabled` | — | `boolean` | — |
| `group` | — | `string` | — |

### SliderMark

源码：`packages/ds-vue/src/components/Slider.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `value` | 是 | `number` | — |
| `label` | 是 | `string` | — |

### StepItem

源码：`packages/ds-vue/src/components/Steps.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `title` | 是 | `string` | — |
| `description` | — | `string` | — |
| `status` | — | `'wait' \| 'process' \| 'finish' \| 'error'` | — |

### TabItem

源码：`packages/ds-vue/src/components/Tabs.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `key` | 是 | `string` | — |
| `label` | — | `string` | — |
| `icon` | — | `string` | — |
| `ariaLabel` | — | `string` | — |
| `badge` | — | `string \| number` | — |
| `disabled` | — | `boolean` | — |

### TimelineItemData

源码：`packages/ds-vue/src/components/Timeline.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `key` | 是 | `string` | — |
| `title` | 是 | `string` | — |
| `description` | — | `string` | — |
| `time` | — | `string` | 时间文本 |
| `tone` | — | `TimelineTone` | — |
| `icon` | — | `string` | 自定义节点图标；不给则画圆点 |

### TimeRange

源码：`packages/ds-vue/src/components/TimeRangePicker.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `start` | 是 | `string` | — |
| `end` | 是 | `string` | — |

### TimeRangePreset

源码：`packages/ds-vue/src/components/TimeRangePicker.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `label` | 是 | `string` | — |
| `start` | 是 | `string` | — |
| `end` | 是 | `string` | — |

### TransferItem

源码：`packages/ds-vue/src/components/Transfer.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `key` | 是 | `string` | — |
| `label` | 是 | `string` | — |
| `disabled` | — | `boolean` | — |

### TreeNodeAction

源码：`packages/ds-vue/src/components/treeData.ts`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `icon` | 是 | `string` | — |
| `label` | 是 | `string` | — |
| `onClick` | 是 | `() => void` | — |
| `tone` | — | `'primary' \| 'danger'` | — |

### TreeNodeData

源码：`packages/ds-vue/src/components/treeData.ts`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `key` | 是 | `string` | — |
| `label` | 是 | `string` | — |
| `children` | — | `TreeNodeData[]` | — |
| `disabled` | — | `boolean` | — |
| `extra` | — | `string` | 行尾附加内容，如数量、状态 |
| `icon` | — | `string` | — |
| `group` | — | `boolean` | 分组头：无展开箭头、不可选中、始终展开子项 |
| `selectable` | — | `boolean` | — |
| `actions` | — | `TreeNodeAction[]` | 悬停出现的行内操作；每次点击只触发自己，不会连带选中 |

### UploadFile

源码：`packages/ds-vue/src/components/Upload.vue`

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `uid` | 是 | `string` | — |
| `name` | 是 | `string` | — |
| `size` | 是 | `number` | — |
| `status` | 是 | `'uploading' \| 'done' \| 'error'` | — |
| `percent` | 是 | `number` | — |
| `originFile` | — | `File` | 原始文件：需要读取内容的场景（如导入 GeoJSON）用它 |

## 2. 联合类型（19 个，可直接当可选值用）

| 类型 | 取值 |
| --- | --- |
| `ButtonShape` | 'default' \| 'round' \| 'circle' |
| `ButtonSize` | 'mini' \| 'small' \| 'default' \| 'large' |
| `ButtonTone` | 'default' \| 'success' \| 'warning' \| 'danger' |
| `ButtonVariant` | 'primary' \| 'secondary' \| 'tertiary' \| 'dashed' \| 'text' |
| `EmptyIllustration` | keyof typeof ILLUSTRATIONS |
| `GutterSize` | 'sm' \| 'md' \| 'lg' |
| `MenuVariant` | 'plain' \| 'icon' \| 'tree' |
| `MessageType` | 'success' \| 'error' \| 'warning' \| 'info' \| 'loading' |
| `NotificationPlacement` | 'top-right' \| 'top-left' \| 'bottom-right' \| 'bottom-left' |
| `NotificationType` | 'success' \| 'error' \| 'warning' \| 'info' |
| `SpaceSize` | 'sm' \| 'md' \| 'lg' |
| `StatusTone` | 'primary' \| 'success' \| 'warning' \| 'danger' |
| `TagTone` | \| 'orange' \| 'blue' \| 'purple' \| 'green' \| 'amber' \| 'cyan' \| 'pink' \| 'sky' \| 'lime' \| 'red' |
| `TagVariant` | 'light' \| 'soft' \| 'outline' \| 'solid' |
| `TextSize` | 'body' \| 'caption' \| 'title-1' \| 'title-2' \| 'title-3' |
| `TextTone` | 'primary' \| 'secondary' \| 'tertiary' \| 'disabled' \| 'danger' \| 'success' \| 'warning' |
| `TextWeight` | 'regular' \| 'medium' \| 'semibold' \| 'bold' |
| `TimelineTone` | 'primary' \| 'success' \| 'warning' \| 'danger' \| 'neutral' |
| `Tone` | 'primary' \| 'success' \| 'warning' \| 'danger' \| 'loading' |
