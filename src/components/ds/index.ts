/**
 * 中台组件库出口（按 Arco 的组件分类分组）：
 * - general 通用：Link / Button / ButtonGroup
 * - layout 布局：Divider / Space
 * - data 数据展示：DataTable（表格）/ DataPager / DataColumn
 * - display 数据展示：Tag / Badge / Avatar / Descriptions / Skeleton / Progress / Tooltip / Popover / Tree / StatCard
 * - entry 数据录入：Input / Textarea / Radio / RadioGroup / Checkbox / CheckboxGroup / Switch / Cascader / Transfer / Upload / Form / FormItem
 * - feedback 反馈：Alert / Result / Popconfirm
 * - navigation 导航：Breadcrumb / Steps / Tabs / Pagination / Dropdown / DropdownButton
 *
 * 样式统一在 styles/pages.css 的「组件库」段，命名前缀 ds-；组件只引用语义变量。
 */
export { Divider, Space, Row, Col, Layout, Sider, Affix, BackTop, ResizeBox } from './layout'
export type {
  SpaceSize,
  RowProps,
  ColProps,
  GutterSize,
  SiderProps,
  BackTopProps,
  ResizeBoxProps,
} from './layout'

export { Link, Button, ButtonGroup, buttonClass, Text, Title, Paragraph } from './general'
export type {
  ButtonProps,
  ButtonClassOptions,
  ButtonVariant,
  ButtonSize,
  ButtonTone,
  ButtonShape,
  TextProps,
  TextTone,
  TextSize,
  TextWeight,
} from './general'

export { DataTable, DataPager } from './data'
export type { DataColumn } from './data'

export {
  Tag,
  Badge,
  Avatar,
  Descriptions,
  Skeleton,
  Progress,
  Tooltip,
  Popover,
  Tree,
  StatCard,
  Card,
  List,
  Timeline,
  Statistic,
  Calendar,
  Image,
  Watermark,
  Carousel,
  Comment,
} from './display'
export type {
  TagTone,
  TagVariant,
  TagProps,
  DescriptionItem,
  TreeNodeData,
  CardProps,
  ListItemData,
  TimelineItemData,
  TimelineTone,
  StatisticProps,
  CalendarProps,
  ImageProps,
  WatermarkProps,
  CarouselProps,
  CarouselSlide,
  CommentProps,
} from './display'

export {
  Input,
  Textarea,
  Radio,
  RadioGroup,
  Checkbox,
  CheckboxGroup,
  Switch,
  Cascader,
  Transfer,
  Upload,
  Form,
  FormItem,
  IconPicker,
  ColorPicker,
  InputNumber,
  Slider,
  AutoComplete,
  InputTag,
  TreeSelect,
  Rate,
  VerificationCode,
  Mentions,
  validateField,
  validateForm,
} from './entry'
export type {
  InputProps,
  OptionItem,
  CascaderOption,
  TransferItem,
  UploadFile,
  IconPickerProps,
  ColorPickerProps,
  InputNumberProps,
  SliderProps,
  SliderMark,
  AutoCompleteProps,
  InputTagProps,
  TreeSelectProps,
  RateProps,
  VerificationCodeProps,
  MentionsProps,
  MentionOption,
  FormRule,
} from './entry'

export { Alert, Result, Popconfirm } from './feedback'

export { Breadcrumb, Steps, Tabs, Pagination, Dropdown, DropdownButton, Menu, Anchor } from './navigation'
export type {
  BreadcrumbItem,
  StepItem,
  TabItem,
  TabsVariant,
  PaginationProps,
  DropdownItem,
  DropdownPlacement,
  MenuItem,
  MenuProps,
  MenuVariant,
  AnchorItem,
} from './navigation'
export { Empty, EmptyInline, Spinner, Loading } from './status'
export type { EmptyProps, EmptyIllustration, SpinnerProps, LoadingProps } from './status'
export { Collapse } from './collapse'
export type { CollapseItem, CollapseProps } from './collapse'
export { Modal, Drawer, DrawerField, OverlaySection, OverlayHint } from './overlay'
export type { ModalProps, DrawerProps } from './overlay'

export { message, useMessageCleanup } from './message'
export type { MessageType, MessageOptions } from './message'
export { notification, useNotificationCleanup } from './notification'
export type { NotificationType, NotificationPlacement, NotificationOptions } from './notification'
/* 基础控件：实现已成熟，放在 components 根目录；此处只做统一出口再导出，避免重复实现 */
export { default as Select } from '../Select'
export type { SelectOption, SelectProps } from '../Select'
export { default as DatePicker } from '../DatePicker'
export type { DatePickerProps, DatePreset } from '../DatePicker'
export { default as DateRangePicker } from '../DateRangePicker'
export type { DateRange, DateRangePickerProps, DateRangePreset } from '../DateRangePicker'
export { default as DateTimePicker } from '../DateTimePicker'
export type { DateTimePickerProps } from '../DateTimePicker'
export { default as TimeRangePicker } from '../TimeRangePicker'
export type { TimeRange, TimeRangePickerProps, TimeRangePreset } from '../TimeRangePicker'
export { default as TimePicker } from '../TimePicker'
export type { TimePickerProps } from '../TimePicker'
export { default as PageHeader } from '../PageHeader'
export type { PageHeaderProps } from '../PageHeader'

/* 图表：九种图形共用一个组件，`type` 与大屏的组件类型一一对应 */
export { default as Chart } from '../charts/Chart'
export type { ChartProps, ChartDatum, ChartType, ChartThemeName } from '../charts/Chart'
export { CHART_HEIGHTS, chartPalette, chartPaletteDark } from '../charts'
export type { ChartColor } from '../charts'