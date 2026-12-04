# 中台类名清单（`pages.css`）

> **本文件由 `scripts/build-skill-classes.mjs` 生成，不要手改。**
> 来源：`src/styles/pages.css`（唯一实现层）+ `packages/ds-vue/src/components/*.vue`（使用方）
> 源码指纹：`sha1:68c5c256cb06`
> 规模：样式里出现 **704** 个中台类名；组件实际在用 **403** 个；样式有但组件没用 **301** 个（多为页面骨架类）

## 0. 先说结论：类名不是 API

1. **页面里优先用组件**：`<Button>` / `<Input>` / `<DataTable>` …，不要手写 `<button class="ds-btn">`。
2. 类名清单的用途是：① 改组件时确认类是否存在；② 页面骨架类（`.page` / `.card` / `.section-head`）可以直接写在模板上。
3. 状态一律 `is-*` / `has-*`，**不要**用内联 style 表达状态。
4. 新组件必须先在这里有类，再写 SFC；顺序反了样式抽不出来（`npm run vue:check` 会报）。

## 1. 按前缀分组

| 前缀 | 类名数 | 代表 |
| --- | --- | --- |
| `ds-` | 331 | `ds-btn` `ds-btn-dashed` `ds-btn-primary` |
| `is-` | 172 | `is-hover` `is-active` `is-selected` |
| `dsc-` | 28 | `dsc` `dsc-head` `dsc-label` |
| `sel-` | 21 | `sel` `sel-value` `sel-arrow` |
| `frm-` | 20 | `frm-head` `frm-title` `frm-subtitle` |
| `pg-` | 18 | `pg` `pg-total` `pg-size` |
| `mdl-` | 18 | `mdl-stage` `mdl-mask` `mdl` |
| `dp-` | 16 | `dp-trigger-icon` `dp-trigger` `dp-panel` |
| `drw-` | 15 | `drw-mask` `drw-panel` `drw-head` |
| `tag-` | 11 | `tag` `tag-spec` `tag-spec-head` |
| `msg-` | 10 | `msg-stage` `msg-stack` `msg` |
| `trp-` | 10 | `trp-presets` `trp-preset` `trp-cols` |
| `inp-` | 8 | `inp-help` `inp` `inp-field` |
| `alert-` | 7 | `alert` `alert-body` `alert-title` |
| `dtp-` | 7 | `dtp-body` `dtp-calendar` `dtp-times` |
| `tabs-` | 6 | `tabs-bar` `tabs` `tabs-item` |
| `anchor-` | 5 | `anchor-demo-nav` `anchor-demo-body` `anchor-demo-section` |
| `has-` | 1 | `has-indicator` |

## 2. 组件在用的类名（403）

| 类名 | 用在哪些组件 | 样式出现次数 |
| --- | --- | --- |
| `alert` | `Alert` `NotificationViewport` | 21 |
| `alert-actions` | `Alert` | 4 |
| `alert-body` | `Alert` | 1 |
| `alert-close` | `Alert` | 8 |
| `alert-desc` | `Alert` | 1 |
| `alert-icon` | `Alert` | 4 |
| `alert-title` | `Alert` | 5 |
| `dp-body` | `DatePicker` `DateRangePicker` | 1 |
| `dp-foot` | `DatePicker` `DateRangePicker` `DateTimePicker` | 1 |
| `dp-foot-actions` | `DateRangePicker` `DateTimePicker` | 1 |
| `dp-grid` | `DatePicker` `DateRangePicker` `DateTimePicker` | 2 |
| `dp-head` | `DatePicker` `DateRangePicker` `DateTimePicker` | 1 |
| `dp-link` | `DatePicker` `DateTimePicker` | 3 |
| `dp-nav` | `DatePicker` `DateRangePicker` `DateTimePicker` | 3 |
| `dp-panel` | `DateRangePicker` `DateTimePicker` | 1 |
| `dp-range-summary` | `DateTimePicker` | 2 |
| `dp-title` | `DatePicker` `DateRangePicker` `DateTimePicker` | 1 |
| `dp-trigger-icon` | `DatePicker` `DateRangePicker` `DateTimePicker` `TimePicker` `TimeRangePicker` `TreeSelect` | 3 |
| `dp-week` | `DatePicker` `DateRangePicker` `DateTimePicker` | 1 |
| `dp-weekday` | `DatePicker` `DateRangePicker` `DateTimePicker` | 1 |
| `drw-body` | `Drawer` | 1 |
| `drw-close` | `Drawer` | 3 |
| `drw-desc` | `Drawer` | 1 |
| `drw-foot` | `Drawer` | 1 |
| `drw-head` | `Drawer` | 1 |
| `drw-head-text` | `Drawer` | 1 |
| `drw-panel` | `Drawer` | 6 |
| `drw-title` | `Drawer` | 1 |
| `ds-anchor-list` | `Anchor` | 1 |
| `ds-anchor-title` | `Anchor` | 1 |
| `ds-autocomplete-option` | `AutoComplete` | 3 |
| `ds-autocomplete-text` | `AutoComplete` | 1 |
| `ds-avatar` | `Avatar` | 4 |
| `ds-backtop` | `BackTop` | 1 |
| `ds-badge` | `Badge` | 4 |
| `ds-badge-wrap` | `Badge` | 2 |
| `ds-breadcrumb-item` | `Breadcrumb` | 4 |
| `ds-btn-group` | `ButtonGroup` | 13 |
| `ds-btn-spinner` | `Button` | 1 |
| `ds-calendar-cell` | `Calendar` | 7 |
| `ds-calendar-grid` | `Calendar` | 1 |
| `ds-calendar-head` | `Calendar` | 1 |
| `ds-calendar-month` | `Calendar` | 1 |
| `ds-calendar-nav` | `Calendar` | 2 |
| `ds-calendar-week` | `Calendar` | 1 |
| `ds-calendar-week-cell` | `Calendar` | 1 |
| `ds-card` | `Card` | 2 |
| `ds-card-extra` | `Card` | 1 |
| `ds-card-foot` | `Card` | 1 |
| `ds-card-head` | `Card` | 2 |
| `ds-card-heading` | `Card` | 1 |
| `ds-card-subtitle` | `Card` | 1 |
| `ds-card-title` | `Card` | 1 |
| `ds-carousel-arrow` | `Carousel` | 4 |
| `ds-carousel-dot` | `Carousel` | 2 |
| `ds-carousel-track` | `Carousel` | 1 |
| `ds-cascader-arrow` | `Cascader` | 1 |
| `ds-cascader-panel` | `Cascader` | 1 |
| `ds-check-group` | `CheckboxGroup` `RadioGroup` | 1 |
| `ds-check-item` | `Checkbox` `Radio` | 2 |
| `ds-check-row` | `CheckboxGroup` `RadioGroup` | 1 |
| `ds-checkbox` | `Checkbox` `Transfer` `TreeNodes` | 7 |
| `ds-col` | `Col` | 5 |
| `ds-collapse` | `Collapse` | 6 |
| `ds-collapse-arrow` | `Collapse` | 3 |
| `ds-collapse-body` | `Collapse` | 2 |
| `ds-collapse-extra` | `Collapse` | 1 |
| `ds-collapse-head` | `Collapse` | 8 |
| `ds-collapse-inner` | `Collapse` | 1 |
| `ds-collapse-title` | `Collapse` | 1 |
| `ds-colorpicker-alpha` | `ColorPicker` | 2 |
| `ds-colorpicker-alpha-fill` | `ColorPicker` | 1 |
| `ds-colorpicker-alpha-thumb` | `ColorPicker` | 2 |
| `ds-colorpicker-area` | `ColorPicker` | 1 |
| `ds-colorpicker-area-black` | `ColorPicker` | 2 |
| `ds-colorpicker-area-white` | `ColorPicker` | 1 |
| `ds-colorpicker-body` | `ColorPicker` | 1 |
| `ds-colorpicker-caret` | `ColorPicker` | 2 |
| `ds-colorpicker-clear` | `ColorPicker` | 2 |
| `ds-colorpicker-foot` | `ColorPicker` | 1 |
| `ds-colorpicker-hex` | `ColorPicker` | 3 |
| `ds-colorpicker-hue` | `ColorPicker` | 2 |
| `ds-colorpicker-hue-thumb` | `ColorPicker` | 1 |
| `ds-colorpicker-panel` | `ColorPicker` | 1 |
| `ds-colorpicker-percent` | `ColorPicker` | 2 |
| `ds-colorpicker-presets` | `ColorPicker` | 1 |
| `ds-colorpicker-swatch-fill` | `ColorPicker` | 1 |
| `ds-colorpicker-thumb` | `ColorPicker` | 1 |
| `ds-comment-actions` | `Comment` | 1 |
| `ds-comment-author` | `Comment` | 1 |
| `ds-comment-avatar` | `Comment` | 1 |
| `ds-comment-children` | `Comment` | 1 |
| `ds-comment-content` | `Comment` | 1 |
| `ds-comment-head` | `Comment` | 1 |
| `ds-comment-main` | `Comment` | 1 |
| `ds-comment-side` | `Comment` | 1 |
| `ds-comment-time` | `Comment` | 1 |
| `ds-desc-item` | `Descriptions` | 2 |
| `ds-desc-label` | `Descriptions` | 1 |
| `ds-desc-value` | `Descriptions` | 1 |
| `ds-divider` | `Divider` | 8 |
| `ds-divider-vertical` | `Divider` | 1 |
| `ds-dropdown-check` | `Dropdown` | 1 |
| `ds-dropdown-divider` | `Dropdown` | 1 |
| `ds-dropdown-footer` | `Dropdown` | 1 |
| `ds-dropdown-item` | `Dropdown` | 10 |
| `ds-dropdown-label` | `Dropdown` | 1 |
| `ds-dropdown-shortcut` | `Dropdown` | 1 |
| `ds-dropdown-trigger` | `Dropdown` | 3 |
| `ds-empty` | `Empty` | 4 |
| `ds-empty-desc` | `Empty` | 1 |
| `ds-empty-extra` | `Empty` | 1 |
| `ds-empty-graphic` | `Empty` | 5 |
| `ds-empty-title` | `Empty` | 1 |
| `ds-iconpicker-caret` | `IconPicker` | 2 |
| `ds-iconpicker-cell` | `IconPicker` | 5 |
| `ds-iconpicker-empty` | `IconPicker` | 1 |
| `ds-iconpicker-grid` | `IconPicker` | 1 |
| `ds-iconpicker-panel` | `IconPicker` | 1 |
| `ds-iconpicker-placeholder` | `IconPicker` | 1 |
| `ds-iconpicker-search` | `IconPicker` | 4 |
| `ds-image-close` | `Image` | 2 |
| `ds-image-fallback` | `Image` | 1 |
| `ds-image-full` | `Image` | 1 |
| `ds-image-mask` | `Image` | 1 |
| `ds-inputtag-remove` | `InputTag` | 2 |
| `ds-inputtag-text` | `InputTag` | 1 |
| `ds-layout` | `Layout` | 1 |
| `ds-layout-sider` | `Sider` | 1 |
| `ds-layout-sider-toggle` | `Sider` | 2 |
| `ds-link` | `Link` | 2 |
| `ds-list` | `List` | 3 |
| `ds-list-desc` | `List` | 1 |
| `ds-list-empty` | `List` | 1 |
| `ds-list-extra` | `List` | 1 |
| `ds-list-foot` | `List` | 2 |
| `ds-list-head` | `List` | 2 |
| `ds-list-icon` | `List` | 1 |
| `ds-list-main` | `List` | 1 |
| `ds-list-title` | `List` | 1 |
| `ds-mentions-desc` | `Mentions` | 1 |
| `ds-mentions-input` | `Mentions` | 1 |
| `ds-mentions-name` | `Mentions` | 1 |
| `ds-mentions-option` | `Mentions` | 2 |
| `ds-menu` | `Menu` | 8 |
| `ds-menu-badge` | `Menu` | 3 |
| `ds-menu-caption` | `Menu` | 1 |
| `ds-menu-chevron` | `Menu` | 3 |
| `ds-menu-icon` | `Menu` | 5 |
| `ds-menu-item` | `Menu` | 23 |
| `ds-menu-text` | `Menu` | 1 |
| `ds-notification` | `NotificationViewport` | 4 |
| `ds-notification-action` | `NotificationViewport` | 1 |
| `ds-notification-body` | `NotificationViewport` | 1 |
| `ds-notification-close` | `NotificationViewport` | 2 |
| `ds-notification-desc` | `NotificationViewport` | 1 |
| `ds-notification-icon` | `NotificationViewport` | 3 |
| `ds-notification-region` | `NotificationViewport` | 4 |
| `ds-notification-title` | `NotificationViewport` | 1 |
| `ds-num` | `InputNumber` | 5 |
| `ds-num-affix` | `InputNumber` | 1 |
| `ds-num-input` | `InputNumber` | 3 |
| `ds-num-step` | `InputNumber` | 3 |
| `ds-num-steppers` | `InputNumber` | 3 |
| `ds-overlay-layer` | `OverlayShell` | 7 |
| `ds-overlay-mask` | `OverlayShell` | 1 |
| `ds-overlay-panel` | `OverlayShell` | 4 |
| `ds-pager` | `DataPager` | 1 |
| `ds-paragraph` | `Paragraph` | 1 |
| `ds-popover` | `Popconfirm` `Popover` | 2 |
| `ds-popover-body` | `Popover` | 1 |
| `ds-popover-foot` | `Popconfirm` `Popover` | 1 |
| `ds-popover-panel` | `Popconfirm` `Popover` | 5 |
| `ds-popover-title` | `Popconfirm` `Popover` | 1 |
| `ds-progress-bar` | `Progress` | 4 |
| `ds-progress-ring` | `Progress` | 6 |
| `ds-progress-text` | `Progress` | 1 |
| `ds-progress-track` | `Progress` | 1 |
| `ds-radio` | `Radio` | 9 |
| `ds-rate-star` | `Rate` | 4 |
| `ds-rate-star-fill` | `Rate` | 1 |
| `ds-rate-stars` | `Rate` | 1 |
| `ds-rate-text` | `Rate` | 1 |
| `ds-rate-total` | `Rate` | 1 |
| `ds-resizebox-extra` | `ResizeBox` | 1 |
| `ds-resizebox-grip` | `ResizeBox` | 1 |
| `ds-resizebox-handle` | `ResizeBox` | 1 |
| `ds-resizebox-main` | `ResizeBox` | 1 |
| `ds-result-desc` | `Result` | 1 |
| `ds-result-extra` | `Result` | 1 |
| `ds-result-graphic` | `Result` | 1 |
| `ds-result-title` | `Result` | 1 |
| `ds-row` | `Row` | 9 |
| `ds-rte-body` | `RichText` | 22 |
| `ds-rte-btn` | `RichText` | 5 |
| `ds-rte-foot` | `RichText` | 1 |
| `ds-rte-group` | `RichText` | 3 |
| `ds-rte-toolbar` | `RichText` | 1 |
| `ds-slider-fill` | `Slider` | 3 |
| `ds-slider-main` | `Slider` | 1 |
| `ds-slider-mark` | `Slider` | 1 |
| `ds-slider-marks` | `Slider` | 1 |
| `ds-slider-rail` | `Slider` | 2 |
| `ds-slider-thumb` | `Slider` | 3 |
| `ds-slider-track` | `Slider` | 4 |
| `ds-slider-value` | `Slider` | 1 |
| `ds-space` | `Space` | 3 |
| `ds-spinner` | `Spinner` | 1 |
| `ds-spinner-sr` | `Spinner` | 1 |
| `ds-statistic` | `Statistic` | 1 |
| `ds-statistic-affix` | `Statistic` | 1 |
| `ds-statistic-hint` | `Statistic` | 1 |
| `ds-statistic-title` | `Statistic` | 1 |
| `ds-statistic-value` | `Statistic` | 6 |
| `ds-step-dot` | `Steps` | 10 |
| `ds-step-line` | `Steps` | 5 |
| `ds-steps` | `Steps` | 22 |
| `ds-switch` | `Switch` | 6 |
| `ds-switch-thumb` | `Switch` | 3 |
| `ds-table-expand-toggle` | `DataTable` | 1 |
| `ds-table-expand-trigger` | `DataTable` | 1 |
| `ds-table-loading` | `DataTable` | 1 |
| `ds-table-loading-wrap` | `DataTable` | 1 |
| `ds-table-spinner` | `DataTable` | 1 |
| `ds-table-wrap` | `DataTable` | 1 |
| `ds-text` | `Text` | 15 |
| `ds-textarea-count` | `Textarea` | 1 |
| `ds-timeline-body` | `Timeline` | 1 |
| `ds-timeline-desc` | `Timeline` | 1 |
| `ds-timeline-dot` | `Timeline` | 5 |
| `ds-timeline-head` | `Timeline` | 1 |
| `ds-timeline-label` | `Timeline` | 1 |
| `ds-timeline-rail` | `Timeline` | 1 |
| `ds-timeline-time` | `Timeline` | 1 |
| `ds-timeline-title` | `Timeline` | 1 |
| `ds-tip` | `Tooltip` | 9 |
| `ds-title` | `Title` | 4 |
| `ds-transfer-empty` | `Transfer` | 1 |
| `ds-transfer-head` | `Transfer` | 1 |
| `ds-transfer-list` | `Transfer` | 1 |
| `ds-transfer-ops` | `Transfer` | 1 |
| `ds-tree` | `Tree` | 1 |
| `ds-tree-action` | `TreeNodes` | 6 |
| `ds-tree-actions` | `TreeNodes` | 2 |
| `ds-tree-empty` | `Tree` | 1 |
| `ds-tree-extra` | `TreeNodes` | 3 |
| `ds-tree-footer` | `Tree` | 1 |
| `ds-tree-label` | `TreeNodes` | 2 |
| `ds-tree-node` | `TreeNodes` | 1 |
| `ds-tree-wrap` | `Tree` | 1 |
| `ds-treeselect-empty` | `TreeSelect` | 1 |
| `ds-treeselect-search` | `TreeSelect` | 1 |
| `ds-treeselect-tree` | `TreeSelect` | 1 |
| `ds-upload-input` | `Upload` | 1 |
| `ds-upload-list` | `Upload` | 1 |
| `ds-upload-name` | `Upload` | 1 |
| `ds-upload-remove` | `Upload` | 2 |
| `ds-upload-size` | `Upload` | 1 |
| `ds-watermark` | `Watermark` | 1 |
| `dsc` | `StatCard` | 7 |
| `dsc-head` | `StatCard` | 1 |
| `dsc-label` | `StatCard` | 2 |
| `dsc-meta` | `StatCard` | 1 |
| `dsc-skeleton` | `Skeleton` | 1 |
| `dsc-skeleton-line` | `Skeleton` | 4 |
| `dsc-sub` | `StatCard` | 2 |
| `dsc-value` | `StatCard` | 5 |
| `dtp-body` | `DateTimePicker` | 1 |
| `dtp-calendar` | `DateTimePicker` | 1 |
| `dtp-col` | `DateTimePicker` | 1 |
| `dtp-col-title` | `DateTimePicker` | 1 |
| `dtp-list` | `DateTimePicker` | 1 |
| `dtp-times` | `DateTimePicker` | 1 |
| `frm-control` | `FormItem` | 2 |
| `frm-field` | `FormItem` | 7 |
| `frm-grid` | `Form` | 8 |
| `frm-label` | `FormItem` | 2 |
| `inp` | `Cascader` `Input` | 18 |
| `inp-affix` | `Cascader` `Input` | 2 |
| `inp-clear` | `AutoComplete` `Input` `TimePicker` `TreeSelect` | 2 |
| `inp-count` | `Textarea` | 1 |
| `is-active` | `AutoComplete` `Carousel` `Dropdown` `IconPicker` `Mentions` `Menu` `RichText` `Steps` `Tabs` | 42 |
| `is-bar` | `Progress` | 1 |
| `is-block` | `Descriptions` `Space` | 3 |
| `is-bordered` | `List` | 4 |
| `is-borderless` | `Card` | 3 |
| `is-bottom` | `Popover` `Tooltip` | 3 |
| `is-caption` | `Paragraph` `Text` `Title` | 1 |
| `is-card` | `Tabs` | 4 |
| `is-center` | `DataTable` | 4 |
| `is-checked` | `Transfer` | 1 |
| `is-circle` | `Skeleton` | 1 |
| `is-clamp` | `Text` | 1 |
| `is-closable` | `Tag` | 1 |
| `is-code` | `Text` | 1 |
| `is-compact` | `Collapse` | 3 |
| `is-custom` | `Empty` | 1 |
| `is-danger` | `Dropdown` `Paragraph` `Statistic` `Text` | 24 |
| `is-dashed` | `Divider` | 1 |
| `is-disabled` | `Calendar` `Checkbox` `Collapse` `DatePicker` `DateRangePicker` `DateTimePicker` `Input` `InputNumber` `Link` `Menu` `Paragraph` `Radio` `Select` `Text` | 32 |
| `is-divided` | `Card` `List` | 2 |
| `is-dot` | `Badge` `Steps` | 15 |
| `is-drawer` | `Drawer` | 4 |
| `is-empty` | `Calendar` `DataTable` | 7 |
| `is-end` | `DataPager` | 3 |
| `is-error` | `Input` `Select` `Steps` `Textarea` | 15 |
| `is-expanded` | `Menu` | 6 |
| `is-finish` | `Steps` | 6 |
| `is-fixed-left` | `DataTable` | 10 |
| `is-fixed-right` | `DataTable` | 10 |
| `is-floating` | `Select` | 1 |
| `is-focus` | `Select` | 4 |
| `is-ghost` | `Collapse` | 4 |
| `is-group-active` | `Menu` | 7 |
| `is-horizontal` | `Layout` `Menu` | 11 |
| `is-hover` | `Select` | 14 |
| `is-icon-only` | `Tabs` | 2 |
| `is-in-range` | `DateRangePicker` | 2 |
| `is-info` | `Badge` | 1 |
| `is-l1` | `Menu` | 19 |
| `is-l2` | `Menu` | 9 |
| `is-large` | `Avatar` | 1 |
| `is-lg` | `Input` `Select` `Skeleton` `Statistic` | 9 |
| `is-link` | `Breadcrumb` | 2 |
| `is-modal` | `Modal` | 1 |
| `is-multiple` | `Select` | 3 |
| `is-neutral` | `Badge` | 3 |
| `is-next` | `Carousel` | 1 |
| `is-nowrap` | `Row` | 1 |
| `is-on` | `Switch` | 4 |
| `is-open` | `Collapse` `Select` `TreeNodes` | 12 |
| `is-pill` | `Tag` | 1 |
| `is-prev` | `Carousel` | 1 |
| `is-primary` | `Statistic` `TreeNodes` | 13 |
| `is-range` | `DateRangePicker` `DateTimePicker` | 1 |
| `is-range-end` | `DateRangePicker` | 4 |
| `is-range-start` | `DateRangePicker` | 4 |
| `is-right` | `DataTable` | 3 |
| `is-secondary` | `Paragraph` `Text` | 1 |
| `is-segment` | `Tabs` | 3 |
| `is-selected` | `ColorPicker` `DatePicker` `DateRangePicker` `DateTimePicker` `Dropdown` `IconPicker` `Select` | 18 |
| `is-sm` | `Input` `InputNumber` `List` `Menu` `Select` `Skeleton` `Switch` `Tabs` | 22 |
| `is-small` | `Avatar` | 1 |
| `is-span-2` | `FormItem` | 6 |
| `is-square` | `Avatar` | 1 |
| `is-start` | `Popover` `Tooltip` | 4 |
| `is-success` | `Input` `Paragraph` `Statistic` `Text` | 18 |
| `is-tertiary` | `Paragraph` `Text` | 1 |
| `is-title-1` | `Paragraph` `Text` `Title` | 1 |
| `is-title-2` | `Paragraph` `Text` `Title` | 1 |
| `is-title-3` | `Paragraph` `Text` `Title` | 1 |
| `is-today` | `DatePicker` `DateRangePicker` `DateTimePicker` | 2 |
| `is-track` | `Progress` | 1 |
| `is-tree` | `Menu` | 6 |
| `is-vertical` | `Space` `Steps` `Tabs` | 25 |
| `is-warning` | `Paragraph` `Statistic` `Text` | 18 |
| `is-with-text` | `Divider` | 6 |
| `is-wrap` | `Space` | 1 |
| `mdl` | `Modal` | 9 |
| `mdl-body` | `Modal` | 1 |
| `mdl-close` | `Modal` | 7 |
| `mdl-desc` | `Modal` | 2 |
| `mdl-subhead` | `Modal` | 2 |
| `mdl-textarea` | `Mentions` `Textarea` | 5 |
| `mdl-title` | `Modal` | 1 |
| `msg-close` | `MessageViewport` | 2 |
| `msg-icon` | `MessageViewport` | 4 |
| `msg-spinner` | `Spinner` | 4 |
| `msg-text` | `MessageViewport` | 1 |
| `pg` | `DataPager` | 5 |
| `pg-arrow` | `DataPager` `Pagination` | 4 |
| `pg-items` | `DataPager` `Pagination` | 2 |
| `pg-jump` | `DataPager` `Pagination` | 6 |
| `pg-jump-arrow` | `DataPager` `Pagination` | 4 |
| `pg-jump-dots` | `DataPager` `Pagination` | 1 |
| `pg-jump-input` | `Pagination` | 3 |
| `pg-jumper` | `Pagination` | 1 |
| `pg-simple-text` | `Pagination` | 2 |
| `pg-size` | `Pagination` | 1 |
| `pg-total` | `DataPager` `Pagination` | 1 |
| `sel` | `Select` | 19 |
| `sel-arrow` | `Select` | 3 |
| `sel-dropdown` | `Select` | 1 |
| `sel-option` | `Select` | 5 |
| `sel-search` | `Select` | 2 |
| `sel-state` | `Select` | 1 |
| `sel-tag-close` | `Select` | 2 |
| `sel-wrap` | `DatePicker` `DateRangePicker` `DateTimePicker` `Select` `TimePicker` `TimeRangePicker` `TreeSelect` | 1 |
| `tabs` | `Tabs` | 18 |
| `tabs-badge` | `Tabs` | 2 |
| `tabs-icon` | `Tabs` | 3 |
| `tabs-item` | `Tabs` | 19 |
| `tag` | `Tag` `Title` | 16 |
| `tag-close` | `Tag` | 2 |
| `tag-dot` | `Tag` | 1 |
| `trp-col` | `TimePicker` `TimeRangePicker` | 1 |
| `trp-col-title` | `TimePicker` `TimeRangePicker` | 1 |
| `trp-cols` | `TimePicker` `TimeRangePicker` | 1 |
| `trp-foot` | `TimePicker` `TimeRangePicker` | 1 |
| `trp-foot-actions` | `TimePicker` `TimeRangePicker` | 1 |
| `trp-list` | `TimePicker` `TimeRangePicker` | 1 |
| `trp-presets` | `TimeRangePicker` | 1 |
| `trp-summary` | `TimePicker` `TimeRangePicker` | 1 |

## 3. 组件在用但样式里没有（54，多为纯布局占位，不报错）

`chart`、`dp-panel-range`、`dp-presets`、`ds-affix`、`ds-anchor`、`ds-autocomplete`、`ds-breadcrumb`、`ds-calendar`、`ds-carousel`、`ds-cascader`、`ds-colorpicker`、`ds-comment`、`ds-desc`、`ds-dropdown-panel`、`ds-iconpicker`、`ds-list-body`、`ds-mentions`、`ds-menu-group`、`ds-menu-label`、`ds-modal-size-`、`ds-popconfirm-body`、`ds-popover-trigger`、`ds-radio-group`、`ds-resizebox`、`ds-result`、`ds-statistic-number`、`ds-table-root`、`ds-textarea-wrap`、`ds-timeline${props.mode`、`ds-transfer`、`ds-transfer-col`、`ds-tree-check`、`ds-tree-icon`、`ds-treeselect-panel`、`ds-upload`、`ds-watermark-wrap`、`dsc-skeleton-row`、`dtp-panel`、`frm-req`、`is-`、`is-${item.tone`、`is-align-`、`is-collapsed`、`is-cols-`、`is-icon`、`is-inline`、`is-justify-`、`is-text`、`is-truncate`、`mdl-foot`、`mdl-head`、`sel-option-label`、`tabs-label`、`trp-panel`

## 4. 样式有但组件没用（301，页面骨架 / 旧版遗留，别在组件里新用）

**ds-**（100）：`ds-anchor-link`、`ds-autocomplete-panel`、`ds-breadcrumb-sep`、`ds-btn`、`ds-btn-circle`、`ds-btn-dashed`、`ds-btn-default`、`ds-btn-large`、`ds-btn-long`、`ds-btn-primary`、`ds-btn-round`、`ds-btn-secondary`、`ds-btn-small`、`ds-btn-split`、`ds-btn-tertiary`、`ds-btn-text`、`ds-btn-tint`、`ds-card-body`、`ds-carousel-dots`、`ds-carousel-slide`、`ds-cascader-col`、`ds-cascader-option`、`ds-cell-actions`、`ds-cell-ellipsis`、`ds-cell-stack`、`ds-collapse-content`、`ds-collapse-item`、`ds-colorpicker-preset`、`ds-colorpicker-swatch`、`ds-colorpicker-trigger`、`ds-colorpicker-value`、`ds-dropdown`、`ds-dropdown-icon-space`、`ds-empty-inline`、`ds-iconpicker-trigger`、`ds-image`、`ds-inputtag`、`ds-inputtag-chip`、`ds-layout-demo-body`、`ds-layout-demo-caption`、`ds-layout-demo-head`、`ds-layout-demo-main`、`ds-list-item`、`ds-loading-box`、`ds-loading-host`、`ds-loading-overlay`、`ds-loading-tip`、`ds-mentions-panel`、`ds-menu-children`、`ds-message`、`ds-modal-size-lg`、`ds-modal-size-md`、`ds-modal-size-xl`、`ds-overlay-hint`、`ds-overlay-section-head`、`ds-overlay-section-title`、`ds-progress`、`ds-rate`、`ds-rte`、`ds-slider`、`ds-split-main`、`ds-split-more`、`ds-step`、`ds-table`、`ds-table-actions`、`ds-table-check-col`、`ds-table-expanded`、`ds-table-filter`、`ds-table-hint`、`ds-table-key`、`ds-table-muted`、`ds-table-num`、`ds-table-page`、`ds-table-page-ellipsis`、`ds-table-pagination`、`ds-table-pagination-main`、`ds-table-pagination-size`、`ds-table-pagination-total`、`ds-table-scroll`、`ds-table-sort`、`ds-table-state`、`ds-table-state-grid`、`ds-table-strong`、`ds-table-toolbar`、`ds-table-toolbar-text`、`ds-table-variant`、`ds-table-variant-grid`、`ds-timeline`、`ds-timeline-item`、`ds-timeline-line`、`ds-transfer-item`、`ds-transfer-panel`、`ds-tree-children`、`ds-tree-footer-extra`、`ds-tree-row`、`ds-tree-toggle`、`ds-upload-drop`、`ds-upload-item`、`ds-vcode`、`ds-vcode-cell`

**is-**（95）：`is-1`、`is-2`、`is-3`、`is-ai`、`is-align-center`、`is-align-end`、`is-align-start`、`is-align-stretch`、`is-amber`、`is-baseline`、`is-between`、`is-blue`、`is-bold`、`is-bottom-left`、`is-bottom-right`、`is-bulleted`、`is-child`、`is-clear`、`is-clickable`、`is-closing`、`is-cols-2`、`is-cols-3`、`is-cols-auto`、`is-confirm`、`is-current`、`is-cyan`、`is-default`、`is-down`、`is-editor-empty`、`is-emphasis`、`is-fixed-header`、`is-flip`、`is-flush`、`is-focused`、`is-form`、`is-form-1`、`is-form-2`、`is-form-3`、`is-fullscreen`、`is-green`、`is-group`、`is-head`、`is-inherit`、`is-justify-between`、`is-justify-center`、`is-justify-end`、`is-justify-start`、`is-label`、`is-leaf`、`is-left`、`is-lime`、`is-locked`、`is-loose`、`is-medium`、`is-mini`、`is-narrow`、`is-new`、`is-num`、`is-ordered`、`is-outline`、`is-outside`、`is-over`、`is-page`、`is-pink`、`is-placeholder`、`is-press`、`is-pressing`、`is-previewable`、`is-purple`、`is-readonly`、`is-red`、`is-regular`、`is-second`、`is-semibold`、`is-short`、`is-size`、`is-sky`、`is-soft`、`is-solid`、`is-span-3`、`is-stack`、`is-static`、`is-stripe`、`is-sub`、`is-table`、`is-tall`、`is-tight`、`is-title`、`is-top-left`、`is-top-right`、`is-two-line`、`is-up`、`is-value`、`is-weak`、`is-wide`

**dsc-**（20）：`dsc-badge`、`dsc-bar`、`dsc-bars`、`dsc-icon`、`dsc-ring`、`dsc-ring-fill`、`dsc-ring-info`、`dsc-ring-row`、`dsc-ring-text`、`dsc-ring-track`、`dsc-row`、`dsc-spark`、`dsc-spark-area`、`dsc-spark-line`、`dsc-split-head`、`dsc-split-list`、`dsc-split-name`、`dsc-split-row`、`dsc-split-tag`、`dsc-split-value`

**sel-**（13）：`sel-demo-grid`、`sel-divider`、`sel-field`、`sel-field-label`、`sel-group-title`、`sel-help`、`sel-option-check`、`sel-option-tip`、`sel-panel-demo`、`sel-placeholder`、`sel-tag`、`sel-tags`、`sel-value`

**frm-**（16）：`frm-actions`、`frm-detail-actions`、`frm-detail-foot`、`frm-detail-main`、`frm-detail-title-row`、`frm-head`、`frm-ro-field`、`frm-ro-grid`、`frm-ro-label`、`frm-ro-tags`、`frm-ro-value`、`frm-ro-variant`、`frm-ro-variant-list`、`frm-ro-variant-note`、`frm-subtitle`、`frm-title`

**pg-**（7）：`pg-item`、`pg-scene`、`pg-scene-body`、`pg-scene-meta`、`pg-scene-name`、`pg-scene-note`、`pg-state`

**mdl-**（11）：`mdl-close-state`、`mdl-close-state-label`、`mdl-field`、`mdl-form-grid`、`mdl-grid`、`mdl-icon`、`mdl-label`、`mdl-label-required`、`mdl-mask`、`mdl-overlay`、`mdl-stage`

**dp-**（3）：`dp-day`、`dp-preset`、`dp-trigger`

**drw-**（7）：`drw-field`、`drw-label`、`drw-mask`、`drw-overlay`、`drw-size-grid`、`drw-size-item`、`drw-size-label`

**tag-**（8）：`tag-icon`、`tag-spec`、`tag-spec-desc`、`tag-spec-grid`、`tag-spec-head`、`tag-spec-meta`、`tag-spec-preview`、`tag-spec-title`

**msg-**（6）：`msg`、`msg-action`、`msg-live-layer`、`msg-stack`、`msg-stage`、`msg-token-second`

**trp-**（2）：`trp-preset`、`trp-time`

**inp-**（4）：`inp-demo-grid`、`inp-field`、`inp-field-label`、`inp-help`

**dtp-**（1）：`dtp-time`

**tabs-**（2）：`tabs-bar`、`tabs-close`

**anchor-**（5）：`anchor-demo-body`、`anchor-demo-nav`、`anchor-demo-section`、`anchor-demo-text`、`anchor-demo-title`

**has-**（1）：`has-indicator`

## 5. 改样式时的自检

```bash
npm run vue:css     # 从 pages.css 抽样式到 ds-vue.css
npm run vue:check   # 组件用到的类名是否都有样式
npx vue-tsc --noEmit
```
