# 组件总索引（@jiaotongbang/ds-vue）

> **本文件由 `scripts/build-skill-index.mjs` 生成，不要手改。**
> 来源：`packages/ds-vue/src/index.ts` + 87 个 SFC + `vue/src/data/nav.ts` + `vue/src/pages/registry.ts`；由 `npm run skills:build` 生成
> 源码指纹：`sha1:7ee7dcf6cc04`
> 规模：**83** 个组件从 barrel 导出（另有 0 个仅深路径可用、4 个内部件）/ **500** 个 props / **48** 个组件有 emits / **3** 个组件有 v-model

## 0. 导入方式

```ts
import { Button, DataTable, Input, Select } from '@jiaotongbang/ds-vue'
import type { DataColumn, SelectOption } from '@jiaotongbang/ds-vue'
// 样式在应用入口引一次：import '@jiaotongbang/ds-vue/styles'
```

## 1. 通用约定（写代码前必读）

1. **受控走 `v-model`**，不要传 `value` + `@change`。
2. **表格单元格用作用域插槽**：`#cell-<key>="{ row, index, value }"`，没有 `render` 函数。
3. **没有 `defineExpose`**：不要写 `ref.value.xxx()`，交互只能通过 props / v-model / emits。
4. 浮层类组件（Select / Dropdown / Tooltip / Popover / Date 系 / IconPicker / ColorPicker / AutoComplete / Image / Modal / Drawer）会 teleport 到 body，父级 `overflow: hidden` 裁不到它，但**父级 scoped 样式也管不到它**。
5. 图标只用 `<Icon name="…" />`，名字必须在图标注册表内（见 `icons.md`）。

## 2. 分类总表

### 通用（8）

| 组件 | props | emits | v-model | 演示页 | 详情 |
| --- | --- | --- | --- | --- | --- |
| `Button` | 10 | — | — | `/components/button` | [api](button.md) |
| `ButtonGroup` | 0 | — | — | `/components/button` | [api](button-group.md) |
| `DataTable` | 13 | update:page row-click | — | `/components/table` | [api](data-table.md) |
| `Icon` | 5 | — | — | `/components/icon` | [api](icon.md) |
| `Link` | 2 | — | — | `/components/link` | [api](link.md) |
| `Paragraph` | 2 | — | — | `/components/typography` | [api](paragraph.md) |
| `Text` | 6 | — | — | `/components/typography` | [api](text.md) |
| `Title` | 3 | — | — | `/components/typography` | [api](title.md) |

### 布局（6）

| 组件 | props | emits | v-model | 演示页 | 详情 |
| --- | --- | --- | --- | --- | --- |
| `Col` | 7 | — | — | `/components/grid` | [api](col.md) |
| `Divider` | 3 | — | — | `/components/divider` | [api](divider.md) |
| `Layout` | 1 | — | — | `/components/layout` | [api](layout.md) |
| `Row` | 4 | — | — | `/components/grid` | [api](row.md) |
| `Sider` | 5 | collapse | — | `/components/layout` | [api](sider.md) |
| `Space` | 5 | — | — | `/components/space` | [api](space.md) |

### 数据展示（22）

| 组件 | props | emits | v-model | 演示页 | 详情 |
| --- | --- | --- | --- | --- | --- |
| `Avatar` | 4 | — | — | `/components/avatar` | [api](avatar.md) |
| `Badge` | 5 | — | — | `/components/badge` | [api](badge.md) |
| `Calendar` | 4 | update:modelValue panel-change change | — | `/components/calendar` | [api](calendar.md) |
| `Card` | 5 | — | — | `/components/card` | [api](card.md) |
| `Carousel` | 6 | — | — | `/components/carousel` | [api](carousel.md) |
| `Collapse` | 7 | update:modelValue change | — | `/components/collapse` | [api](collapse.md) |
| `Comment` | 4 | — | — | `/components/comment` | [api](comment.md) |
| `Descriptions` | 2 | — | — | `/components/descriptions` | [api](descriptions.md) |
| `Empty` | 4 | — | — | `/components/empty` | [api](empty.md) |
| `Image` | 6 | — | — | `/components/image` | [api](image.md) |
| `List` | 7 | select | — | `/components/list` | [api](list.md) |
| `Popover` | 4 | update:modelValue | — | `/components/popover` | [api](popover.md) |
| `Progress` | 4 | — | — | `/components/progress` | [api](progress.md) |
| `Skeleton` | 3 | — | — | `/components/skeleton` | [api](skeleton.md) |
| `Spinner` | 3 | — | — | `/components/loading` | [api](spinner.md) |
| `StatCard` | 7 | — | — | `/components/data-card` | [api](stat-card.md) |
| `Statistic` | 10 | count-down-end | — | `/components/statistic` | [api](statistic.md) |
| `Tag` | 6 | close | — | `/components/tag` | [api](tag.md) |
| `Timeline` | 2 | — | — | `/components/timeline` | [api](timeline.md) |
| `Tooltip` | 3 | — | — | `/components/tooltip` | [api](tooltip.md) |
| `Tree` | 9 | select check | — | `/components/tree` | [api](tree.md) |
| `Watermark` | 5 | — | — | `/components/watermark` | [api](watermark.md) |

### 数据输入（29）

| 组件 | props | emits | v-model | 演示页 | 详情 |
| --- | --- | --- | --- | --- | --- |
| `AutoComplete` | 10 | update:modelValue change select | — | `/components/auto-complete` | [api](auto-complete.md) |
| `Cascader` | 5 | update:modelValue change | — | `/components/cascader` | [api](cascader.md) |
| `Checkbox` | 5 | update:modelValue change | — | `/components/checkbox` | [api](checkbox.md) |
| `CheckboxGroup` | 4 | update:modelValue change | — | `/components/checkbox` | [api](checkbox-group.md) |
| `ColorPicker` | 8 | update:modelValue update:alphaValue alpha-change change | — | `/components/color-picker` | [api](color-picker.md) |
| `DatePicker` | 7 | update:modelValue change | — | `/components/date-picker` | [api](date-picker.md) |
| `DateRangePicker` | 7 | update:modelValue change | — | `/components/date-range-picker` | [api](date-range-picker.md) |
| `DateTimePicker` | 7 | update:modelValue change | — | `/components/date-time-picker` | [api](date-time-picker.md) |
| `Form` | 2 | — | — | `/components/form` | [api](form.md) |
| `FormItem` | 9 | — | — | `/components/form` | [api](form-item.md) |
| `IconPicker` | 6 | update:modelValue change | — | `/components/icon-picker` | [api](icon-picker.md) |
| `Input` | 20 | update:modelValue change blur focus click keydown | — | `/components/input` | [api](input.md) |
| `InputNumber` | 12 | update:modelValue blur | — | `/components/input-number` | [api](input-number.md) |
| `InputTag` | 7 | update:modelValue change | — | `/components/input-tag` | [api](input-tag.md) |
| `Mentions` | 8 | update:modelValue change | — | `/components/mentions` | [api](mentions.md) |
| `Radio` | 6 | update:modelValue change | — | `/components/radio` | [api](radio.md) |
| `RadioGroup` | 5 | update:modelValue change | — | `/components/radio` | [api](radio-group.md) |
| `Rate` | 8 | update:modelValue change | — | `/components/rate` | [api](rate.md) |
| `RichText` | 5 | update:modelValue change | — | `/components/rich-text` | [api](rich-text.md) |
| `Select` | 15 | update:modelValue change search | — | `/components/select` | [api](select.md) |
| `Slider` | 8 | update:modelValue | — | `/components/slider` | [api](slider.md) |
| `Switch` | 5 | update:modelValue change | — | `/components/switch` | [api](switch.md) |
| `Textarea` | 10 | update:modelValue change blur | — | `/components/form` | [api](textarea.md) |
| `TimePicker` | 10 | update:modelValue change | — | `/components/time-picker` | [api](time-picker.md) |
| `TimeRangePicker` | 7 | update:modelValue change | — | `/components/time-range-picker` | [api](time-range-picker.md) |
| `Transfer` | 6 | update:modelValue change | — | `/components/transfer` | [api](transfer.md) |
| `TreeSelect` | 8 | update:modelValue change | — | `/components/tree-select` | [api](tree-select.md) |
| `Upload` | 7 | update:modelValue change | — | `/components/upload` | [api](upload.md) |
| `VerificationCode` | 6 | update:modelValue change complete | — | `/components/verification-code` | [api](verification-code.md) |

### 导航（10）

| 组件 | props | emits | v-model | 演示页 | 详情 |
| --- | --- | --- | --- | --- | --- |
| `Affix` | 2 | — | — | `/components/affix` | [api](affix.md) |
| `Anchor` | 5 | — | — | `/components/anchor` | [api](anchor.md) |
| `BackTop` | 5 | — | — | `/components/affix` | [api](back-top.md) |
| `Breadcrumb` | 2 | select | — | `/components/breadcrumb` | [api](breadcrumb.md) |
| `Dropdown` | 6 | select | open | `/components/dropdown` | [api](dropdown.md) |
| `Menu` | 8 | update:openKeys select | — | `/components/menu` | [api](menu.md) |
| `Pagination` | 10 | update:page update:pageSize change | — | `/components/pagination` | [api](pagination.md) |
| `ResizeBox` | 4 | update:modelWidth width-change | — | `/components/resize-box` | [api](resize-box.md) |
| `Steps` | 4 | — | — | `/components/steps` | [api](steps.md) |
| `Tabs` | 7 | update:modelValue change | — | `/components/tabs` | [api](tabs.md) |

### 反馈（5）

| 组件 | props | emits | v-model | 演示页 | 详情 |
| --- | --- | --- | --- | --- | --- |
| `Alert` | 5 | close | — | `/components/alert` | [api](alert.md) |
| `Drawer` | 8 | after-close close | open | `/components/drawer` | [api](drawer.md) |
| `Modal` | 10 | after-close close confirm | open | `/components/modal` | [api](modal.md) |
| `Popconfirm` | 4 | confirm | — | `/components/popconfirm` | [api](popconfirm.md) |
| `Result` | 3 | — | — | `/components/result` | [api](result.md) |

### 图表（1）

| 组件 | props | emits | v-model | 演示页 | 详情 |
| --- | --- | --- | --- | --- | --- |
| `Chart` | 13 | pick | — | `/charts` | [api](chart.md) |

### （无独立页）（2）

| 组件 | props | emits | v-model | 演示页 | 详情 |
| --- | --- | --- | --- | --- | --- |
| `DataPager` | 3 | change | — | `/components/table` | [api](data-pager.md) |
| `StatusIcon` | 2 | — | — | — | [api](status-icon.md) |

## 3. 有 SFC 但**没有**从 barrel 导出（用深路径才能引）

（无）

## 4. 内部件（组件之间借用，**页面不要直接用**）

| 组件 | 源码 | 被谁用 |
| --- | --- | --- |
| `MessageViewport` | `packages/ds-vue/src/components/MessageViewport.vue` | — |
| `NotificationViewport` | `packages/ds-vue/src/components/NotificationViewport.vue` | — |
| `OverlayShell` | `packages/ds-vue/src/components/OverlayShell.vue` | `Drawer` `Modal` |
| `TreeNodes` | `packages/ds-vue/src/components/TreeNodes.vue` | `Tree` `TreeNodes` |

## 5. 函数与常量导出

| 名称 | 用途提示 |
| --- | --- |
| `ICON_CATEGORIES` | — |
| `PROJECT_ICONS` | — |
| `getIconDef` | — |
| `getIconMeta` | — |
| `iconCategoryLabel` | — |
| `iconToSvg` | — |
| `resolveAccent` | — |
| `resolveIconName` | — |
| `buttonClass` | 给不能是 <button> 的元素复用按钮类名 |
| `validateField` | 单字段校验 |
| `validateForm` | 表单整体校验（Form 没有实例方法 validate） |
| `message` | 全局轻提示，零配置（首次调用自动挂 host app） |
| `useMessageCleanup` | — |
| `notification` | 通知提醒，带标题与操作 |
| `useNotificationCleanup` | — |
| `CHART_HEIGHTS` | — |
| `chartPalette` | 图表亮色主题色板 |
| `chartPaletteDark` | 图表暗色主题色板 |
| `initTabsIndicator` | 必须在应用入口调用一次，否则 Tabs 指示条不动 |
| `syncScrollEdges` | 同步滚动边缘阴影 |
| `watchScrollEdges` | 监听滚动边缘 |

## 6. 类型导出

`IconCategoryMeta`、`ProjectIconMeta`、`ButtonClassOptions`、`ButtonShape`、`ButtonSize`、`ButtonTone`、`ButtonVariant`、`EmptyIllustration`、`SelectOption`、`FormRule`、`TabItem`、`MenuItem`、`MenuVariant`、`DropdownItem`、`FloatingPlacement`、`DataColumn`、`StatusTone`、`MessageItem`、`MessageOptions`、`MessageType`、`NotificationItem`、`NotificationOptions`、`NotificationPlacement`、`NotificationType`、`ChartType`、`ChartDatum`、`ChartThemeName`、`SpaceSize`、`GutterSize`、`DescriptionItem`、`ListItemData`、`TimelineItemData`、`TimelineTone`、`CollapseItem`、`BreadcrumbItem`、`StepItem`、`SliderMark`、`CarouselSlide`、`TreeNodeData`、`TreeNodeAction`、`CascaderOption`、`MentionOption`、`TransferItem`、`UploadFile`、`AnchorItem`、`DatePreset`、`DateRange`、`DateRangePreset`、`TimeRange`、`TimeRangePreset`

> 字段结构见 `types.md`（每个 interface / type 的字段名、类型、是否可选、说明）。写组件属性时先查那张表，不要靠猜。
