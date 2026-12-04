import type { Component } from 'vue'
import AffixPage from './AffixPage.vue'
import AnchorPage from './AnchorPage.vue'
import AutoCompletePage from './AutoCompletePage.vue'
import CalendarPage from './CalendarPage.vue'
import DatePickerPage from './DatePickerPage.vue'
import DateRangePickerPage from './DateRangePickerPage.vue'
import DateTimePickerPage from './DateTimePickerPage.vue'
import TimePickerPage from './TimePickerPage.vue'
import TimeRangePickerPage from './TimeRangePickerPage.vue'
import CascaderPage from './CascaderPage.vue'
import ColorPickerPage from './ColorPickerPage.vue'
import IconPickerPage from './IconPickerPage.vue'
import InputTagPage from './InputTagPage.vue'
import MentionsPage from './MentionsPage.vue'
import ResizeBoxPage from './ResizeBoxPage.vue'
import StatCardPage from './StatCardPage.vue'
import TransferPage from './TransferPage.vue'
import TreePage from './TreePage.vue'
import TreeSelectPage from './TreeSelectPage.vue'
import UploadPage from './UploadPage.vue'
import BorderVariablesPage from './BorderVariablesPage.vue'
import ColorVariablesPage from './ColorVariablesPage.vue'
import FontVariablesPage from './FontVariablesPage.vue'
import FunctionalColorPage from './FunctionalColorPage.vue'
import MotionVariablesPage from './MotionVariablesPage.vue'
import NeutralColorPage from './NeutralColorPage.vue'
import ShadowVariablesPage from './ShadowVariablesPage.vue'
import SizeVariablesPage from './SizeVariablesPage.vue'
import ThemeColorPage from './ThemeColorPage.vue'
import VerificationCodePage from './VerificationCodePage.vue'
import AlertPage from './AlertPage.vue'
import CarouselPage from './CarouselPage.vue'
import CommentPage from './CommentPage.vue'
import ImagePage from './ImagePage.vue'
import InputNumberPage from './InputNumberPage.vue'
import AvatarPage from './AvatarPage.vue'
import BadgePage from './BadgePage.vue'
import BreadcrumbPage from './BreadcrumbPage.vue'
import CardPage from './CardPage.vue'
import CollapsePage from './CollapsePage.vue'
import DescriptionsPage from './DescriptionsPage.vue'
import DividerPage from './DividerPage.vue'
import GridPage from './GridPage.vue'
import LayoutPage from './LayoutPage.vue'
import ListPage from './ListPage.vue'
import PopconfirmPage from './PopconfirmPage.vue'
import RichTextPage from './RichTextPage.vue'
import RatePage from './RatePage.vue'
import SliderPage from './SliderPage.vue'
import WatermarkPage from './WatermarkPage.vue'
import PopoverPage from './PopoverPage.vue'
import ProgressPage from './ProgressPage.vue'
import ResultPage from './ResultPage.vue'
import SkeletonPage from './SkeletonPage.vue'
import SpacePage from './SpacePage.vue'
import StatisticPage from './StatisticPage.vue'
import StepsPage from './StepsPage.vue'
import TimelinePage from './TimelinePage.vue'
import ButtonPage from './ButtonPage.vue'
import ChartPage from './ChartPage.vue'
import CheckboxPage from './CheckboxPage.vue'
import DrawerPage from './DrawerPage.vue'
import DropdownPage from './DropdownPage.vue'
import EmptyPage from './EmptyPage.vue'
import FormPage from './FormPage.vue'
import IconPage from './IconPage.vue'
import InputPage from './InputPage.vue'
import LinkPage from './LinkPage.vue'
import LoadingPage from './LoadingPage.vue'
import MenuPage from './MenuPage.vue'
import MessagePage from './MessagePage.vue'
import ModalPage from './ModalPage.vue'
import NotificationPage from './NotificationPage.vue'
import OverviewPage from './OverviewPage.vue'
import PaginationPage from './PaginationPage.vue'
import RadioPage from './RadioPage.vue'
import SelectPage from './SelectPage.vue'
import SwitchPage from './SwitchPage.vue'
import TablePage from './TablePage.vue'
import TabsPage from './TabsPage.vue'
import TagPage from './TagPage.vue'
import TooltipPage from './TooltipPage.vue'
import TypographyPage from './TypographyPage.vue'

/**
 * 已接入 Vue 版的页面登记表。
 *
 * 这里用**静态导入**而不是动态 import：演示站最终要打成单文件 HTML，
 * 动态 import 会拆出独立 chunk，file:// 下取不到那些 chunk 就会白屏。
 * 目录里的其余条目统一落到「未接入」页，不用占位演示冒充完成。
 */
export const READY_PAGES: Record<string, Component> = {
  '/color/theme': ThemeColorPage,
  '/color/neutral': NeutralColorPage,
  '/color/functional': FunctionalColorPage,
  '/variables/color': ColorVariablesPage,
  '/variables/font': FontVariablesPage,
  '/variables/size': SizeVariablesPage,
  '/variables/motion': MotionVariablesPage,
  '/variables/border': BorderVariablesPage,
  '/variables/shadow': ShadowVariablesPage,
  '/components/affix': AffixPage,
  '/components/alert': AlertPage,
  '/components/anchor': AnchorPage,
  '/components/auto-complete': AutoCompletePage,
  '/components/calendar': CalendarPage,
  '/components/cascader': CascaderPage,
  '/components/color-picker': ColorPickerPage,
  '/components/data-card': StatCardPage,
  '/components/date-picker': DatePickerPage,
  '/components/date-range-picker': DateRangePickerPage,
  '/components/date-time-picker': DateTimePickerPage,
  '/components/time-picker': TimePickerPage,
  '/components/time-range-picker': TimeRangePickerPage,
  '/components/icon-picker': IconPickerPage,
  '/components/input-tag': InputTagPage,
  '/components/mentions': MentionsPage,
  '/components/resize-box': ResizeBoxPage,
  '/components/transfer': TransferPage,
  '/components/tree': TreePage,
  '/components/tree-select': TreeSelectPage,
  '/components/upload': UploadPage,
  '/components/verification-code': VerificationCodePage,
  '/components/avatar': AvatarPage,
  '/components/badge': BadgePage,
  '/components/breadcrumb': BreadcrumbPage,
  '/components/card': CardPage,
  '/components/collapse': CollapsePage,
  '/components/descriptions': DescriptionsPage,
  '/components/divider': DividerPage,
  '/components/grid': GridPage,
  '/components/layout': LayoutPage,
  '/components/list': ListPage,
  '/components/popconfirm': PopconfirmPage,
  '/components/popover': PopoverPage,
  '/components/rich-text': RichTextPage,
  '/components/rate': RatePage,
  '/components/progress': ProgressPage,
  '/components/result': ResultPage,
  '/components/skeleton': SkeletonPage,
  '/components/slider': SliderPage,
  '/components/space': SpacePage,
  '/components/statistic': StatisticPage,
  '/components/steps': StepsPage,
  '/components/timeline': TimelinePage,
  '/': OverviewPage,
  '/charts': ChartPage,
  '/components/button': ButtonPage,
  '/components/checkbox': CheckboxPage,
  '/components/carousel': CarouselPage,
  '/components/comment': CommentPage,
  '/components/drawer': DrawerPage,
  '/components/dropdown': DropdownPage,
  '/components/empty': EmptyPage,
  '/components/form': FormPage,
  '/components/icon': IconPage,
  '/components/image': ImagePage,
  '/components/input': InputPage,
  '/components/input-number': InputNumberPage,
  '/components/link': LinkPage,
  '/components/loading': LoadingPage,
  '/components/menu': MenuPage,
  '/components/message': MessagePage,
  '/components/modal': ModalPage,
  '/components/notification': NotificationPage,
  '/components/pagination': PaginationPage,
  '/components/radio': RadioPage,
  '/components/select': SelectPage,
  '/components/switch': SwitchPage,
  '/components/table': TablePage,
  '/components/tabs': TabsPage,
  '/components/tag': TagPage,
  '/components/tooltip': TooltipPage,
  '/components/typography': TypographyPage,
  '/components/watermark': WatermarkPage,
}

export const READY_PATHS = Object.keys(READY_PAGES)