/**
 * 交通帮中台组件库 · Vue 3 版出口
 *
 * 与 React 版 `src/components/ds/index.ts` 一一对应：同名组件、同一套 `ds-` 类名、
 * 同一份语义变量。样式入口单独引：`import '@jiaotongbang/ds-vue/styles'`。
 *
 * 用法差异只有一处：React 用 `render(row)` 返回节点，Vue 用同名作用域插槽
 * `#cell-<key>="{ row, index, value }"`；受控值统一走 `v-model`（`modelValue` + `update:modelValue`）。
 */
export { default as Icon } from './icons/Icon.vue'
export {
  ICON_CATEGORIES,
  PROJECT_ICONS,
  getIconDef,
  getIconMeta,
  iconCategoryLabel,
  iconToSvg,
  resolveAccent,
  resolveIconName,
} from './icons/registry'
export type { IconCategoryMeta, ProjectIconMeta } from './icons/registry'

export { default as Button } from './components/Button.vue'
export { default as ButtonGroup } from './components/ButtonGroup.vue'
export { buttonClass } from './components/buttonClass'
export type { ButtonClassOptions, ButtonShape, ButtonSize, ButtonTone, ButtonVariant } from './components/buttonClass'

export { default as Link } from './components/Link.vue'
export { default as Text } from './components/Text.vue'
export { default as Title } from './components/Title.vue'
export { default as Paragraph } from './components/Paragraph.vue'

export { default as Tag } from './components/Tag.vue'
export { default as Tooltip } from './components/Tooltip.vue'
export { default as Spinner } from './components/Spinner.vue'
export { default as Empty } from './components/Empty.vue'
export type { EmptyIllustration } from './components/Empty.vue'

export { default as Input } from './components/Input.vue'
export { default as Textarea } from './components/Textarea.vue'
export { default as Checkbox } from './components/Checkbox.vue'
export { default as CheckboxGroup } from './components/CheckboxGroup.vue'
export { default as Radio } from './components/Radio.vue'
export { default as RadioGroup } from './components/RadioGroup.vue'
export { default as Switch } from './components/Switch.vue'
export { default as Select } from './components/Select.vue'
export type { SelectOption } from './components/Select.vue'

export { default as Form } from './components/Form.vue'
export { default as FormItem } from './components/FormItem.vue'
export { validateField, validateForm } from './components/formRules'
export type { FormRule } from './components/formRules'

export { default as Tabs } from './components/Tabs.vue'
export type { TabItem } from './components/Tabs.vue'
export { default as Menu } from './components/Menu.vue'
export type { MenuItem, MenuVariant } from './components/Menu.vue'
export { default as Pagination } from './components/Pagination.vue'
export { default as Dropdown } from './components/Dropdown.vue'
export type { DropdownItem } from './components/Dropdown.vue'
export type { FloatingPlacement } from './composables/floating'

export { default as DataTable } from './components/DataTable.vue'
export type { DataColumn } from './components/DataTable.vue'
export { default as DataPager } from './components/DataPager.vue'

export { default as Modal } from './components/Modal.vue'
export { default as Drawer } from './components/Drawer.vue'
export { default as StatusIcon } from './components/StatusIcon.vue'
export type { StatusTone } from './components/StatusIcon.vue'

export { message, useMessageCleanup } from './components/message'
export type { MessageItem, MessageOptions, MessageType } from './components/message'
export { notification, useNotificationCleanup } from './components/notification'
export type {
  NotificationItem,
  NotificationOptions,
  NotificationPlacement,
  NotificationType,
} from './components/notification'

export { default as Chart } from './components/Chart.vue'
export { CHART_HEIGHTS, chartPalette, chartPaletteDark } from './charts'
export type { ChartType } from './charts/spec'
export type { ChartDatum } from './charts/spec'
export type { ChartThemeName } from './charts/token'

export { initTabsIndicator } from './utils/tabsIndicator'
export { syncScrollEdges, watchScrollEdges } from './utils/scrollEdges'

/* ---- 第二批：布局 / 数据展示 / 反馈（2026-12-02） ---- */
export { default as Divider } from './components/Divider.vue'
export { default as Space } from './components/Space.vue'
export type { SpaceSize } from './components/Space.vue'
export { default as Row } from './components/Row.vue'
export type { GutterSize } from './components/Row.vue'
export { default as Col } from './components/Col.vue'
export { default as Layout } from './components/Layout.vue'
export { default as Sider } from './components/Sider.vue'
export { default as Card } from './components/Card.vue'
export { default as Badge } from './components/Badge.vue'
export { default as Avatar } from './components/Avatar.vue'
export { default as Descriptions } from './components/Descriptions.vue'
export type { DescriptionItem } from './components/Descriptions.vue'
export { default as Skeleton } from './components/Skeleton.vue'
export { default as Progress } from './components/Progress.vue'
export { default as Statistic } from './components/Statistic.vue'
export { default as List } from './components/List.vue'
export type { ListItemData } from './components/List.vue'
export { default as Timeline } from './components/Timeline.vue'
export type { TimelineItemData, TimelineTone } from './components/Timeline.vue'
export { default as Collapse } from './components/Collapse.vue'
export type { CollapseItem } from './components/Collapse.vue'
export { default as Popover } from './components/Popover.vue'
export { default as Alert } from './components/Alert.vue'
export { default as Result } from './components/Result.vue'
export { default as Breadcrumb } from './components/Breadcrumb.vue'
export type { BreadcrumbItem } from './components/Breadcrumb.vue'
export { default as Steps } from './components/Steps.vue'
export type { StepItem } from './components/Steps.vue'
/* ---- 第三批：数据录入补件 / 展示补件（2026-12-02） ---- */
export { default as InputNumber } from './components/InputNumber.vue'
export { default as Slider } from './components/Slider.vue'
export type { SliderMark } from './components/Slider.vue'
export { default as Rate } from './components/Rate.vue'
export { default as Image } from './components/Image.vue'
export { default as Watermark } from './components/Watermark.vue'
export { default as Carousel } from './components/Carousel.vue'
export type { CarouselSlide } from './components/Carousel.vue'
export { default as Comment } from './components/Comment.vue'
export { default as Affix } from './components/Affix.vue'
export { default as BackTop } from './components/BackTop.vue'
export { default as Popconfirm } from './components/Popconfirm.vue'
/* ---- 第四批：树族 / 数据录入补件 / 展示补件（2026-12-02） ---- */
export { default as Tree } from './components/Tree.vue'
export type { TreeNodeData, TreeNodeAction } from './components/treeData'
export { default as TreeSelect } from './components/TreeSelect.vue'
export { default as Cascader } from './components/Cascader.vue'
export type { CascaderOption } from './components/Cascader.vue'
export { default as AutoComplete } from './components/AutoComplete.vue'
export { default as InputTag } from './components/InputTag.vue'
export { default as VerificationCode } from './components/VerificationCode.vue'
export { default as Mentions } from './components/Mentions.vue'
export type { MentionOption } from './components/Mentions.vue'
export { default as Transfer } from './components/Transfer.vue'
export type { TransferItem } from './components/Transfer.vue'
export { default as Upload } from './components/Upload.vue'
export type { UploadFile } from './components/Upload.vue'
export { default as IconPicker } from './components/IconPicker.vue'
export { default as ColorPicker } from './components/ColorPicker.vue'
export { default as StatCard } from './components/StatCard.vue'
export { default as Calendar } from './components/Calendar.vue'
export { default as Anchor } from './components/Anchor.vue'
export type { AnchorItem } from './components/Anchor.vue'
export { default as ResizeBox } from './components/ResizeBox.vue'
/* ---- 第五批：日期族（2026-12-02） ---- */
export { default as DatePicker } from './components/DatePicker.vue'
export type { DatePreset } from './components/DatePicker.vue'
export { default as DateRangePicker } from './components/DateRangePicker.vue'
export type { DateRange, DateRangePreset } from './components/DateRangePicker.vue'
export { default as DateTimePicker } from './components/DateTimePicker.vue'
export { default as TimePicker } from './components/TimePicker.vue'
export { default as TimeRangePicker } from './components/TimeRangePicker.vue'
export type { TimeRange, TimeRangePreset } from './components/TimeRangePicker.vue'
/* ---- 富文本（Tiptap，2026-12-02） ---- */
export { default as RichText } from './components/RichText.vue'