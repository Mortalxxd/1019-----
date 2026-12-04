import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import AvatarPage from './pages/AvatarPage'
import BadgePage from './pages/BadgePage'
import BreadcrumbPage from './pages/BreadcrumbPage'
import CascaderPage from './pages/CascaderPage'
import CardPage from './pages/CardPage'
import ColorPickerPage from './pages/ColorPickerPage'
import TypographyPage from './pages/TypographyPage'
import SliderPage from './pages/SliderPage'
import InputNumberPage from './pages/InputNumberPage'
import TreeSelectPage from './pages/TreeSelectPage'
import TimePickerPage from './pages/TimePickerPage'
import DatePickerPage from './pages/DatePickerPage'
import DateRangePickerPage from './pages/DateRangePickerPage'
import DateTimePickerPage from './pages/DateTimePickerPage'
import TimeRangePickerPage from './pages/TimeRangePickerPage'
import AutoCompletePage from './pages/AutoCompletePage'
import InputTagPage from './pages/InputTagPage'
import ListPage from './pages/ListPage'
import TimelinePage from './pages/TimelinePage'
import StatisticPage from './pages/StatisticPage'
import RatePage from './pages/RatePage'
import AffixPage from './pages/AffixPage'
import AnchorPage from './pages/AnchorPage'
import NotificationPage from './pages/NotificationPage'
import ImagePage from './pages/ImagePage'
import ChartOverviewPage from './pages/ChartOverviewPage'
import BarChartPage from './pages/BarChartPage'
import LineChartPage from './pages/LineChartPage'
import PieChartPage from './pages/PieChartPage'
import ScatterChartPage from './pages/ScatterChartPage'
import GaugeRadarPage from './pages/GaugeRadarPage'
import CalendarPage from './pages/CalendarPage'
import WatermarkPage from './pages/WatermarkPage'
import CarouselPage from './pages/CarouselPage'
import CommentPage from './pages/CommentPage'
import ResizeBoxPage from './pages/ResizeBoxPage'
import VerificationCodePage from './pages/VerificationCodePage'
import MentionsPage from './pages/MentionsPage'
import IconPickerPage from './pages/IconPickerPage'
import DescriptionsPage from './pages/DescriptionsPage'
import LinkPage from './pages/LinkPage'
import LoadingPage from './pages/LoadingPage'
import PopconfirmPage from './pages/PopconfirmPage'
import PopoverPage from './pages/PopoverPage'
import ProgressPage from './pages/ProgressPage'
import ResultPage from './pages/ResultPage'
import SkeletonPage from './pages/SkeletonPage'
import StepsPage from './pages/StepsPage'
import SwitchPage from './pages/SwitchPage'
import TabsPage from './pages/TabsPage'
import TooltipPage from './pages/TooltipPage'
import TransferPage from './pages/TransferPage'
import TreePage from './pages/TreePage'
import UploadPage from './pages/UploadPage'
import CollapsePage from './pages/CollapsePage'
import AlertPage from './pages/AlertPage'
import AdminStylesPage from './pages/AdminStylesPage'
import BorderVariablesPage from './pages/BorderVariablesPage'
import ButtonPage from './pages/ButtonPage'
import CheckboxPage from './pages/CheckboxPage'
import ColorVariablesPage from './pages/ColorVariablesPage'
import DataCardPage from './pages/DataCardPage'
import DividerPage from './pages/DividerPage'
import DrawerPage from './pages/DrawerPage'
import FontVariablesPage from './pages/FontVariablesPage'
import EmptyPage from './pages/EmptyPage'
import FormPage from './pages/FormPage'
import FunctionalColorPage from './pages/FunctionalColorPage'
import GridPage from './pages/GridPage'
import IconPage from './pages/IconPage'
import InputPage from './pages/InputPage'
import LayoutPage from './pages/LayoutPage'
import MessagePage from './pages/MessagePage'
import MenuPage from './pages/MenuPage'
import DropdownPage from './pages/DropdownPage'
import ModalPage from './pages/ModalPage'
import NeutralColorPage from './pages/NeutralColorPage'
import OverviewPage from './pages/OverviewPage'
import PaginationPage from './pages/PaginationPage'
import RadioPage from './pages/RadioPage'
import RichTextPage from './pages/RichTextPage'
import SelectPage from './pages/SelectPage'
import ShadowVariablesPage from './pages/ShadowVariablesPage'
import MotionVariablesPage from './pages/MotionVariablesPage'
import SizeVariablesPage from './pages/SizeVariablesPage'
import SpacePage from './pages/SpacePage'
import TablePage from './pages/TablePage'
import TagPage from './pages/TagPage'
import ThemeColorPage from './pages/ThemeColorPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/admin-styles" element={<AdminStylesPage />} />
        <Route path="/charts" element={<ChartOverviewPage />} />
        <Route path="/charts/bar" element={<BarChartPage />} />
        <Route path="/charts/line" element={<LineChartPage />} />
        <Route path="/charts/pie" element={<PieChartPage />} />
        <Route path="/charts/scatter" element={<ScatterChartPage />} />
        <Route path="/charts/gauge-radar" element={<GaugeRadarPage />} />
        <Route path="/color/theme" element={<ThemeColorPage />} />
        <Route path="/color/neutral" element={<NeutralColorPage />} />
        <Route path="/color/functional" element={<FunctionalColorPage />} />
        <Route path="/variables/color" element={<ColorVariablesPage />} />
        <Route path="/variables/font" element={<FontVariablesPage />} />
        <Route path="/variables/size" element={<SizeVariablesPage />} />
        <Route path="/variables/motion" element={<MotionVariablesPage />} />
        <Route path="/variables/border" element={<BorderVariablesPage />} />
        <Route path="/variables/shadow" element={<ShadowVariablesPage />} />
        <Route path="/components/link" element={<LinkPage />} />
        <Route path="/components/badge" element={<BadgePage />} />
        <Route path="/components/avatar" element={<AvatarPage />} />
        <Route path="/components/descriptions" element={<DescriptionsPage />} />
        <Route path="/components/empty" element={<EmptyPage />} />
        <Route path="/components/loading" element={<LoadingPage />} />
        <Route path="/components/skeleton" element={<SkeletonPage />} />
        <Route path="/components/progress" element={<ProgressPage />} />
        <Route path="/components/tooltip" element={<TooltipPage />} />
        <Route path="/components/popover" element={<PopoverPage />} />
        <Route path="/components/tree" element={<TreePage />} />
        <Route path="/components/collapse" element={<CollapsePage />} />
        <Route path="/components/switch" element={<SwitchPage />} />
        <Route path="/components/cascader" element={<CascaderPage />} />
            <Route path="/components/icon-picker" element={<IconPickerPage />} />
        <Route path="/components/color-picker" element={<ColorPickerPage />} />
        <Route path="/components/input-number" element={<InputNumberPage />} />
        <Route path="/components/tree-select" element={<TreeSelectPage />} />
        <Route path="/components/time-picker" element={<TimePickerPage />} />
        <Route path="/components/date-picker" element={<DatePickerPage />} />
        <Route path="/components/date-range-picker" element={<DateRangePickerPage />} />
        <Route path="/components/date-time-picker" element={<DateTimePickerPage />} />
        <Route path="/components/time-range-picker" element={<TimeRangePickerPage />} />
        <Route path="/components/auto-complete" element={<AutoCompletePage />} />
        <Route path="/components/input-tag" element={<InputTagPage />} />
        <Route path="/components/list" element={<ListPage />} />
        <Route path="/components/timeline" element={<TimelinePage />} />
        <Route path="/components/statistic" element={<StatisticPage />} />
        <Route path="/components/rate" element={<RatePage />} />
        <Route path="/components/affix" element={<AffixPage />} />
        <Route path="/components/anchor" element={<AnchorPage />} />
        <Route path="/components/notification" element={<NotificationPage />} />
        <Route path="/components/image" element={<ImagePage />} />
        <Route path="/components/calendar" element={<CalendarPage />} />
        <Route path="/components/watermark" element={<WatermarkPage />} />
        <Route path="/components/carousel" element={<CarouselPage />} />
        <Route path="/components/comment" element={<CommentPage />} />
        <Route path="/components/resize-box" element={<ResizeBoxPage />} />
        <Route path="/components/verification-code" element={<VerificationCodePage />} />
        <Route path="/components/mentions" element={<MentionsPage />} />
        <Route path="/components/slider" element={<SliderPage />} />
        <Route path="/components/card" element={<CardPage />} />
        <Route path="/components/typography" element={<TypographyPage />} />
        <Route path="/components/transfer" element={<TransferPage />} />
        <Route path="/components/upload" element={<UploadPage />} />
        <Route path="/components/tabs" element={<TabsPage />} />
        <Route path="/components/breadcrumb" element={<BreadcrumbPage />} />
        <Route path="/components/steps" element={<StepsPage />} />
        <Route path="/components/popconfirm" element={<PopconfirmPage />} />
        <Route path="/components/result" element={<ResultPage />} />
        <Route path="/components/button" element={<ButtonPage />} />
        <Route path="/components/icon" element={<IconPage />} />
        <Route path="/components/table" element={<TablePage />} />
        <Route path="/components/divider" element={<DividerPage />} />
        <Route path="/components/grid" element={<GridPage />} />
        <Route path="/components/layout" element={<LayoutPage />} />
        <Route path="/components/space" element={<SpacePage />} />
        <Route path="/components/data-card" element={<DataCardPage />} />
        <Route path="/components/tag" element={<TagPage />} />
        <Route path="/components/input" element={<InputPage />} />
        <Route path="/components/select" element={<SelectPage />} />
        <Route path="/components/radio" element={<RadioPage />} />
        <Route path="/components/checkbox" element={<CheckboxPage />} />
        <Route path="/components/form" element={<FormPage />} />
        <Route path="/components/rich-text" element={<RichTextPage />} />
        <Route path="/components/pagination" element={<PaginationPage />} />
        <Route path="/components/menu" element={<MenuPage />} />
        <Route path="/components/dropdown" element={<DropdownPage />} />
        <Route path="/components/alert" element={<AlertPage />} />
        <Route path="/components/message" element={<MessagePage />} />
        <Route path="/components/drawer" element={<DrawerPage />} />
        <Route path="/components/modal" element={<ModalPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
