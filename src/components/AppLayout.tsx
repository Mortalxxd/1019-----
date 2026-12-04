import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import BrandLogo from './BrandLogo'
import Icon from '../icons'
import PageAnchor from './PageAnchor'
import ThemeSwitch from './ThemeSwitch'
import TopbarSearch from './TopbarSearch'
import type { SearchItem } from './TopbarSearch'
import { Menu } from './ds'
import type { MenuItem } from './ds'

interface NavChild {
  label: string
  /** 对应英文名，与中文名之间用一个空格分隔，例如「上传 Upload」 */
  en: string
  path: string
}

interface NavSubGroup {
  key: string
  label: string
  children: NavChild[]
}

interface NavGroup {
  key: string
  label: string
  children?: NavChild[]
  subGroups?: NavSubGroup[]
}

const NAV_GROUPS: NavGroup[] = [
  {
    key: 'color',
    label: '颜色',
    children: [
      { label: '主题色', en: 'Primary', path: '/color/theme' },
      { label: '中性色', en: 'Neutral', path: '/color/neutral' },
      { label: '功能色', en: 'Functional', path: '/color/functional' },
    ],
  },
  {
    key: 'design-variables',
    label: '设计变量',
    children: [
      { label: '颜色变量', en: 'Color', path: '/variables/color' },
      { label: '字体变量', en: 'Font', path: '/variables/font' },
      { label: '尺寸与间距', en: 'Size', path: '/variables/size' },
      { label: '层级与动效', en: 'Motion', path: '/variables/motion' },
      { label: '边框与圆角', en: 'Border', path: '/variables/border' },
      { label: '阴影变量', en: 'Shadow', path: '/variables/shadow' },
    ],
  },
  {
    key: 'charts',
    label: '图表',
    children: [
      { label: '图表总览', en: 'Chart', path: '/charts' },
      { label: '柱形图', en: 'Bar Chart', path: '/charts/bar' },
      { label: '折线图', en: 'Line Chart', path: '/charts/line' },
      { label: '饼图', en: 'Pie Chart', path: '/charts/pie' },
      { label: '散点图', en: 'Scatter Chart', path: '/charts/scatter' },
      { label: '仪表盘与雷达', en: 'Gauge & Radar', path: '/charts/gauge-radar' },
    ],
  },
  {
    key: 'components',
    label: '组件',
    subGroups: [
      {
        key: 'general',
        label: '通用',
        children: [
          { label: '按钮', en: 'Button', path: '/components/button' },
          { label: '图标', en: 'Icon', path: '/components/icon' },
          { label: '链接', en: 'Link', path: '/components/link' },
          { label: '文字排版', en: 'Typography', path: '/components/typography' },
          { label: '表格', en: 'Table', path: '/components/table' },
        ],
      },
      {
        key: 'layout',
        label: '布局',
        children: [
          { label: '分割线', en: 'Divider', path: '/components/divider' },
          { label: '栅格', en: 'Grid', path: '/components/grid' },
          { label: '布局', en: 'Layout', path: '/components/layout' },
          { label: '间距', en: 'Space', path: '/components/space' },
        ],
      },
      {
        key: 'data',
        label: '数据展示',
        children: [
          { label: '数据卡片', en: 'Data Card', path: '/components/data-card' },
          { label: '卡片', en: 'Card', path: '/components/card' },
          { label: '标签', en: 'Tag', path: '/components/tag' },
          { label: '徽标', en: 'Badge', path: '/components/badge' },
          { label: '头像', en: 'Avatar', path: '/components/avatar' },
          { label: '描述列表', en: 'Descriptions', path: '/components/descriptions' },
          { label: '进度条', en: 'Progress', path: '/components/progress' },
          { label: '空状态', en: 'Empty', path: '/components/empty' },
          { label: '加载', en: 'Loading', path: '/components/loading' },
          { label: '骨架屏', en: 'Skeleton', path: '/components/skeleton' },
          { label: '气泡提示', en: 'Tooltip', path: '/components/tooltip' },
          { label: '弹出面板', en: 'Popover', path: '/components/popover' },
          { label: '树', en: 'Tree', path: '/components/tree' },
          { label: '列表', en: 'List', path: '/components/list' },
          { label: '时间轴', en: 'Timeline', path: '/components/timeline' },
          { label: '统计数值', en: 'Statistic', path: '/components/statistic' },
          { label: '日历', en: 'Calendar', path: '/components/calendar' },
          { label: '图片', en: 'Image', path: '/components/image' },
          { label: '轮播', en: 'Carousel', path: '/components/carousel' },
          { label: '评论', en: 'Comment', path: '/components/comment' },
          { label: '水印', en: 'Watermark', path: '/components/watermark' },
          { label: '折叠面板', en: 'Collapse', path: '/components/collapse' },
        ],
      },
      {
        key: 'data-input',
        label: '数据输入',
        children: [
          { label: '输入框', en: 'Input', path: '/components/input' },
          { label: '数字输入框', en: 'InputNumber', path: '/components/input-number' },
          { label: '选择器', en: 'Select', path: '/components/select' },
          { label: '树选择', en: 'TreeSelect', path: '/components/tree-select' },
          { label: '自动补全', en: 'AutoComplete', path: '/components/auto-complete' },
          { label: '标签输入', en: 'InputTag', path: '/components/input-tag' },
          { label: '日期选择', en: 'DatePicker', path: '/components/date-picker' },
          { label: '日期区间', en: 'DateRangePicker', path: '/components/date-range-picker' },
          { label: '日期时间', en: 'DateTimePicker', path: '/components/date-time-picker' },
          { label: '时间选择', en: 'TimePicker', path: '/components/time-picker' },
          { label: '时间段', en: 'TimeRangePicker', path: '/components/time-range-picker' },
          { label: '评分', en: 'Rate', path: '/components/rate' },
          { label: '验证码', en: 'VerificationCode', path: '/components/verification-code' },
          { label: '提及', en: 'Mentions', path: '/components/mentions' },
          { label: '开关', en: 'Switch', path: '/components/switch' },
          { label: '滑块', en: 'Slider', path: '/components/slider' },
          { label: '单选框', en: 'Radio', path: '/components/radio' },
          { label: '复选框', en: 'Checkbox', path: '/components/checkbox' },
          { label: '级联选择', en: 'Cascader', path: '/components/cascader' },
          { label: '图标选择器', en: 'IconPicker', path: '/components/icon-picker' },
          { label: '颜色选择器', en: 'ColorPicker', path: '/components/color-picker' },
          { label: '穿梭框', en: 'Transfer', path: '/components/transfer' },
          { label: '上传', en: 'Upload', path: '/components/upload' },
          { label: '表单', en: 'Form', path: '/components/form' },
          { label: '富文本', en: 'Rich Text', path: '/components/rich-text' },
        ],
      },
      {
        key: 'navigation',
        label: '导航',
        children: [
          { label: '页签', en: 'Tabs', path: '/components/tabs' },
          { label: '面包屑', en: 'Breadcrumb', path: '/components/breadcrumb' },
          { label: '步骤条', en: 'Steps', path: '/components/steps' },
          { label: '分页器', en: 'Pagination', path: '/components/pagination' },
          { label: '菜单', en: 'Menu', path: '/components/menu' },
          { label: '锚点', en: 'Anchor', path: '/components/anchor' },
          { label: '固钉与回到顶部', en: 'Affix', path: '/components/affix' },
          { label: '可拖拽分栏', en: 'ResizeBox', path: '/components/resize-box' },
          { label: '下拉菜单', en: 'Dropdown', path: '/components/dropdown' },
        ],
      },
      {
        key: 'feedback',
        label: '反馈',
        children: [
          { label: '警告提示', en: 'Alert', path: '/components/alert' },
          { label: '全局提示', en: 'Message', path: '/components/message' },
          { label: '通知提醒', en: 'Notification', path: '/components/notification' },
          { label: '气泡确认', en: 'Popconfirm', path: '/components/popconfirm' },
          { label: '结果页', en: 'Result', path: '/components/result' },
          { label: '抽屉弹窗', en: 'Drawer', path: '/components/drawer' },
          { label: '居中弹窗', en: 'Modal', path: '/components/modal' },
        ],
      },
    ],
  },
]

function groupChildren(group: NavGroup): NavChild[] {
  if (group.children) return group.children
  return group.subGroups?.flatMap((subGroup) => subGroup.children) ?? []
}

/** 顶栏搜索的索引：目录里出现的每一项都能搜到，顺序与左侧目录一致 */
const SEARCH_ITEMS: SearchItem[] = [
  { path: '/', label: '首页', en: 'Home', group: '概览' },
  { path: '/admin-styles', label: '后台风格', en: 'Admin Styles', group: '概览' },
  ...NAV_GROUPS.flatMap((group) =>
    group.children
      ? group.children.map((child) => ({ ...child, group: group.label }))
      : (group.subGroups ?? []).flatMap((subGroup) =>
          subGroup.children.map((child) => ({ ...child, group: group.label, section: subGroup.label })),
        ),
  ),
]

const toMenuItem = (child: NavChild): MenuItem => ({
  key: child.path,
  label: `${child.label} ${child.en}`,
  href: `#${child.path}`,
})

/** 目录项的 key 就是路由 path：选中态直接和 pathname 比，不用 NavLink 的 isActive */
const MENU_ITEMS: MenuItem[] = [
  { key: '/', label: '首页', href: '#/' },
  { key: '/admin-styles', label: '后台风格', href: '#/admin-styles' },
  ...NAV_GROUPS.map((group) => ({
    key: group.key,
    label: group.label,
    children: [
      ...(group.children ?? []).map(toMenuItem),
      ...(group.subGroups ?? []).flatMap((subGroup) => [
        { key: `group-${subGroup.key}`, label: subGroup.label, group: true },
        ...subGroup.children.map(toMenuItem),
      ]),
    ],
  })),
]

interface SidebarNavProps {
  openKeys: string[]
  onOpenChange: (keys: string[]) => void
  onNavigate?: () => void
}

function SidebarNav({ openKeys, onOpenChange, onNavigate }: SidebarNavProps) {
  const { pathname } = useLocation()

  return (
    <Menu
      ariaLabel="设计规范目录"
      items={MENU_ITEMS}
      activeKey={pathname}
      openKeys={openKeys}
      onOpenChange={onOpenChange}
      onSelect={() => onNavigate?.()}
    />
  )
}

export default function AppLayout() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const [openKeys, setOpenKeys] = useState<string[]>(['color', 'design-variables', 'components'])
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    // 路由变化时展开对应的一级目录，并回到页面顶部
    setOpenKeys((previous) => {
      const next = new Set(previous)
      if (pathname.startsWith('/color')) next.add('color')
      if (pathname.startsWith('/variables')) next.add('design-variables')
      if (pathname.startsWith('/components')) next.add('components')
      return [...next]
    })
    setDrawerOpen(false)
    // 滚动容器是内容区本身，顶部导航与左侧目录不参与滚动
    mainRef.current?.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="返回交通帮中台规范首页">
          <span className="brand-logo" aria-hidden="true">
            <BrandLogo size={40} />
          </span>
          <span className="brand-name">交通帮中台规范</span>
        </Link>
        <div className="topbar-right">
          <TopbarSearch items={SEARCH_ITEMS} />
          <ThemeSwitch />
        </div>
      </header>

      <div className="app-body">
        <aside className="sidebar">
          <SidebarNav openKeys={openKeys} onOpenChange={setOpenKeys} />
        </aside>

        <main className="main" ref={mainRef}>
          <div className="content">
            <div className="content-inner">
              <PageAnchor />
              <Outlet />
            </div>
          </div>
        </main>
      </div>

      <button
        type="button"
        className="sidebar-trigger"
        onClick={() => setDrawerOpen(true)}
        aria-label="打开设计规范目录"
      >
        <Icon name="menu" size={15} />
        目录
      </button>

      {drawerOpen && <div className="drawer-mask" onClick={() => setDrawerOpen(false)} />}
      <aside className={`sidebar-drawer${drawerOpen ? ' is-open' : ''}`}>
        <div className="drawer-head">
          <span className="drawer-title">设计规范目录</span>
          <button
            type="button"
            className="drawer-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="关闭目录"
          >
            <Icon name="close" size={20} />
          </button>
        </div>
        <SidebarNav openKeys={openKeys} onOpenChange={setOpenKeys} onNavigate={() => setDrawerOpen(false)} />
      </aside>
    </div>
  )
}
