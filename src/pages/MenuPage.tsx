import { useState } from 'react'
import Icon from '../icons'
import BrandLogo from '../components/BrandLogo'
import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import ThemeSwitch from '../components/ThemeSwitch'
import { Menu } from '../components/ds'
import type { MenuItem } from '../components/ds'

const PRIMARY_NAV = ['交通帮平台', '统一身份认证', '低代码平台', '智能工作台', '数据底座']

const NAV_STATES = [
  { label: '常规', className: '', desc: '90% 白文字，无底色', token: 'color-on-solid-text' },
  { label: '悬停', className: 'is-hover', desc: '纯白文字 + 12% 白底色', token: 'color-on-solid-fill' },
  {
    label: '选中',
    className: 'is-active',
    desc: '纯白文字 + 22% 白底色，3px 主题色线贴底',
    token: 'color-on-solid-fill-strong',
  },
]

const NAV_SPECS = [
  { item: '导航栏高度', value: '64px', usage: '与顶部标题栏一致，内容垂直居中' },
  { item: '水平内边距', value: '24px', usage: '品牌标识与目录区的外边距' },
  { item: 'Logo 尺寸', value: '28 × 28', usage: '与「交通帮中台」文字间距 10px' },
  { item: '品牌文字', value: '16px / 600', usage: '纯白，字间距 0.01em' },
  {
    item: '目录项高度',
    value: '64px',
    usage: '与导航栏等高、上下顶满，不加圆角；左右内边距 16px，相邻项无间距',
  },
  { item: '目录文字', value: '14px / 400', usage: '选中态加粗到 600，字号不变' },
  { item: '选中指示线', value: '3px', usage: '主题色 9 阶，左右通栏、贴导航栏底边' },
  {
    item: '右侧操作区',
    value: '主题切换',
    usage: '贴右端、与 24px 内边距对齐；亮色 / 暗色两段式，只切换语义变量，不改变布局',
  },
]

const SIDER_GROUPS = [
  { key: 'ops', label: '运营管理', icon: 'package', children: ['工单中心', '派单调度', '司机管理'] },
  { key: 'vehicle', label: '车辆档案', icon: 'truck', children: ['车辆列表', '证件管理', '年检提醒'] },
  { key: 'data', label: '统计分析', icon: 'chart-bar', children: ['运营报表', '服务质量'] },
  { key: 'system', label: '系统设置', icon: 'settings', children: ['账号权限', '操作日志'] },
]

const SIDER_MENU_ITEMS: MenuItem[] = SIDER_GROUPS.map((group) => ({
  key: group.key,
  label: group.label,
  icon: group.icon,
  children: group.children.map((child) => ({ key: child, label: child })),
}))

const SIDER_VARIANTS = [
  {
    key: 'plain' as const,
    label: '基础 · 纯文字',
    hint: '一级目录只放文字与展开箭头，二级目录缩进 16px。适合层级浅、名称自解释的模块。',
  },
  {
    key: 'icon' as const,
    label: '有图标',
    hint: '一级目录 16px 语义图标 + 文字，图标与文字间距 8px；二级目录仍缩进 16px。',
  },
  {
    key: 'tree' as const,
    label: '图标 + 树引导线',
    hint: '在图标基础上给二级目录加 1px 引导线与 9px 支线，缩进 28px，从属关系一眼可辨。',
  },
]

const SIDER_STYLE_SPECS = [
  {
    name: '基础 · 纯文字',
    l1: '文字 + 展开箭头',
    l2: '缩进 16px',
    usage: '层级浅、名称自解释的模块',
  },
  {
    name: '有图标',
    l1: '16px 图标 + 8px 间距 + 文字',
    l2: '缩进 16px，与一级文字左边缘对齐',
    usage: '一级目录多、需要快速扫读识别',
  },
  {
    name: '图标 + 树引导线',
    l1: '16px 图标 + 8px 间距 + 文字',
    l2: '缩进 28px，1px 引导线 + 9px 支线',
    usage: '二级目录多，需要明确从属关系',
  },
]

const SIDER_SPECS = [
  {
    item: '一级目录',
    value: '40px',
    indent: '左右 12px',
    default: '文字用次级文字色',
    hover: '填充 1 阶底色（已选项不响应悬停）',
    active: '展开时用正文色；含选中子项时主题色 9 阶 + 500',
  },
  {
    item: '二级目录',
    value: '36px',
    indent: '缩进 16px，左右内边距 12px',
    default: '文字用次级文字色',
    hover: '填充 1 阶底色（已选项不响应悬停）',
    active: '主题浅底 + 主题色 9 阶文字 + 500',
  },
  {
    item: '目录图标',
    value: '16 × 16',
    indent: '与文字间距 8px',
    default: '三级文字色',
    hover: '跟随文字，次级文字色',
    active: '展开时用正文色；选中（一级含子项 / 二级选中）与文字同色，即主题色 9 阶',
  },
  {
    item: '树引导线',
    value: '1px',
    indent: '引导线距左 20px，支线 9px',
    default: '中性描边色',
    hover: '不随交互变化',
    active: '与二级目录选中态无关，只表达层级从属',
  },
]

const CONTENT_TABS = [
  {
    key: 'all',
    label: '全部工单',
    badge: '128',
    desc: '近 30 天内创建的全部运单工单，含待处理、进行中、已完成与异常。',
    metrics: [
      { label: '今日新增', value: '18' },
      { label: '平均响应', value: '12 分钟' },
      { label: '完成率', value: '92%' },
    ],
  },
  {
    key: 'pending',
    label: '待处理',
    badge: '12',
    desc: '已提交但尚未分配调度员的工单，需在 30 分钟内接单。',
    metrics: [
      { label: '超时待处理', value: '2' },
      { label: '平均等待', value: '8 分钟' },
      { label: '最早提交', value: '09:14' },
    ],
  },
  {
    key: 'doing',
    label: '进行中',
    badge: '5',
    desc: '已接单并处于运输途中的工单，可查看实时位置与节点。',
    metrics: [
      { label: '在途车辆', value: '5' },
      { label: '今日到达', value: '3' },
      { label: '异常预警', value: '0' },
    ],
  },
  {
    key: 'done',
    label: '已完成',
    desc: '已签收并完成回单的工单，会计入当月结算。',
    metrics: [
      { label: '本月完成', value: '88' },
      { label: '准时率', value: '96%' },
      { label: '待对账', value: '6' },
    ],
  },
  {
    key: 'exception',
    label: '异常工单',
    badge: '3',
    desc: '出现延误、货损或拒收的工单，需客服跟进并记录处理结果。',
    metrics: [
      { label: '延误', value: '2' },
      { label: '货损', value: '1' },
      { label: '处理中', value: '2' },
    ],
  },
]

const TAB_VARIANTS = [
  {
    key: 'line',
    label: '下划线（默认）',
    note: '内容区一级切换，2px 主题色指示条贴内容区顶线；切换时指示条横向滑动到新页签（260ms，同时补齐宽度），文字颜色 180ms 过渡',
  },
  {
    key: 'card',
    label: '卡片式',
    note: '需要明显区块边界时使用，激活页签与内容区连成一体；切换时白色卡片沿页签横向滑动 260ms，文字颜色 180ms 过渡',
  },
  {
    key: 'segment',
    label: '胶囊分段',
    note: '同层级视图快速切换，2–5 项、文案短；切换时白色胶囊横向滑动到新页签 260ms，文字颜色 180ms 过渡',
  },
  {
    key: 'page',
    label: '页签（可关闭）',
    note: '多页签工作台，可关闭，至少保留一个；每个页签自带描边，不做滑动，切换时描边与文字色 180ms 过渡',
  },
]

const ICON_TABS = [
  { key: 'list', label: '列表视图', icon: 'grid' as const },
  { key: 'board', label: '看板视图', icon: 'board' as const },
  { key: 'chart', label: '统计视图', icon: 'chart' as const },
]

const MENU_SPECS = [
  { item: '顶部一级目录', value: '高 64px，深色底', usage: '承载模块切换，选中项整高填充 + 3px 贴底线' },
  { item: '左侧一级目录', value: '高 40px，左右 12px', usage: '可展开收起，含选中子项时文字转主题色 9 阶' },
  { item: '左侧二级目录', value: '高 36px，缩进 16px', usage: '选中使用主题浅底 + 9 阶文字' },
  {
    item: '左侧边栏风格',
    value: '纯文字 / 图标 / 树引导线',
    usage: '三种风格任选其一在整条边栏内统一使用；图标 16px，引导线 1px 中性描边色',
  },
  { item: '内容区页签', value: '高 40px，间距 32px', usage: '默认下划线样式，2px 指示条贴内容区顶线' },
  { item: '卡片式页签', value: '高 36px，左右 16px', usage: '上圆角 4px，激活页签白底并与内容区连成一体' },
  { item: '胶囊分段', value: '高 28px，容器高 32px', usage: '容器填充 2 阶，激活项白底 + 轻阴影' },
  { item: '可关闭页签', value: '高 32px，左右 12/8px', usage: '激活项 9 阶描边与文字，关闭图标 16px 热区' },
  { item: '页签徽标', value: '14px 字号，18px 高', usage: '数量放右侧，激活时切主题色浅底' },
  { item: '层级职责', value: '模块 / 页面 / 视图', usage: '顶部切模块、左侧切页面、页签切同页视图，不重复表达' },
]

const MENU_NOTES = [
  '三层导航职责不重叠：顶部一级目录只切模块，左侧边栏切页面，内容区页签只切同一页面的视图。',
  '同一时刻每层只允许一个选中项；左侧二级目录选中时，其一级目录必须同步高亮。',
  '页签数量控制在 7 个以内，超出时把低频视图收进「更多」下拉，不做横向滚动堆叠。',
  '页签切换只更新内容区，不刷新整页，并保留筛选、排序与分页状态。',
  '可关闭页签至少保留一个，关闭当前页签后焦点移到右侧相邻页签。',
  '深色顶部导航栏内不使用白色卡片页签，避免出现两层不同底色的选中表达。',
]

function ViewIcon({ kind }: { kind: 'grid' | 'board' | 'chart' }) {
  return <Icon name={kind} size={14} />
}

/** 变体演示用的小页签：自己持有选中态，切换时才能看到过渡动效 */
function VariantTabs({
  className,
  items,
  label,
}: {
  className?: string
  items: Array<{ label: string; badge?: string }>
  label: string
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  return (
    <div className={['tabs', className].filter(Boolean).join(' ')} role="tablist" aria-label={label}>
      {items.map((item, index) => (
        <button
          key={item.label}
          type="button"
          role="tab"
          aria-selected={activeIndex === index}
          className={`tabs-item${activeIndex === index ? ' is-active' : ''}`}
          onClick={() => setActiveIndex(index)}
        >
          {item.label}
          {item.badge && <span className="tabs-badge">{item.badge}</span>}
        </button>
      ))}
    </div>
  )
}

function SiderDemo({ variant, label }: { variant: 'plain' | 'icon' | 'tree'; label: string }) {
  const [openKeys, setOpenKeys] = useState<string[]>(['ops'])
  const [activeChild, setActiveChild] = useState('工单中心')

  return (
    <div className="sider-demo-col">
      <span className="demo-label">{label}</span>
      <aside className="sider-demo" aria-label={`${label} 左侧边栏演示`}>
        <Menu
          variant={variant}
          items={SIDER_MENU_ITEMS}
          activeKey={activeChild}
          openKeys={openKeys}
          onOpenChange={setOpenKeys}
          onSelect={setActiveChild}
          ariaLabel={`${label} 目录`}
        />
      </aside>
      <p className="sider-demo-hint">
        当前选中：<span className="mono">{activeChild}</span>
      </p>
    </div>
  )
}

export default function MenuPage() {
  const [activeNav, setActiveNav] = useState(PRIMARY_NAV[0])

  const [activeTab, setActiveTab] = useState(CONTENT_TABS[0].key)
  const [iconTab, setIconTab] = useState(ICON_TABS[0].key)
  const [pageTabs, setPageTabs] = useState(['工单中心', '派单调度', '车辆列表'])
  const [activePageTab, setActivePageTab] = useState('工单中心')

  const currentTab = CONTENT_TABS.find((tab) => tab.key === activeTab) ?? CONTENT_TABS[0]

  const closePageTab = (tab: string) => {
    if (pageTabs.length <= 1) return
    const next = pageTabs.filter((item) => item !== tab)
    setPageTabs(next)
    if (activePageTab === tab) setActivePageTab(next[0])
  }

  return (
    <div className="page">
      <PageHeader
        title="菜单"
        description="组织层级与切换视图的多层导航。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">顶部导航</h2>
          <p className="section-desc">
            深色主题，固定 64px：左侧为品牌标识与平台名称，右侧依次排列一级目录；一级目录只切换模块，不展开下级。
          </p>
        </div>
        <div className="demo-panel">
          <div className="nav-bar-demo">
            <div className="nav-bar-brand">
              <BrandLogo size={28} />
              <span className="nav-bar-brand-name">交通帮中台</span>
            </div>
            <nav className="nav-bar-menu" aria-label="一级目录">
              {PRIMARY_NAV.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`nav-bar-item${activeNav === item ? ' is-active' : ''}`}
                  onClick={() => setActiveNav(item)}
                  aria-current={activeNav === item ? 'page' : undefined}
                >
                  {item}
                </button>
              ))}
            </nav>
            <div className="nav-bar-actions">
              <ThemeSwitch />
            </div>
          </div>
          <p className="demo-hint">
            点击目录切换选中态，鼠标悬停查看悬停态；右侧为主题切换，可直接切换整站的亮色 / 暗色取值。
          </p>
          <div className="nav-state-list">
            {NAV_STATES.map((state) => (
              <div className="nav-state-row" key={state.label}>
                <span className="nav-state-label">{state.label}</span>
                <div className="nav-state-stage">
                  <span className={`nav-bar-item${state.className ? ` ${state.className}` : ''}`}>
                    {PRIMARY_NAV[0]}
                  </span>
                </div>
                <span className="nav-state-desc">{state.desc}</span>
                <span className="mono nav-state-token">{state.token}</span>
              </div>
            ))}
          </div>
        </div>
        <SpecTable
          head={['项目', '取值', '说明']}
          cellClass={['td-strong', 'mono', undefined]}
          rows={NAV_SPECS.map((row) => ({
            key: row.item,
            cells: [row.item, row.value, row.usage],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">左侧边栏</h2>
          <p className="section-desc">
            宽 240px：一级目录承载模块下的分组，可展开收起；二级目录承载具体页面，选中态使用品牌浅底。提供纯文字、有图标、图标 + 树引导线三种风格，同一条边栏内不混用。三种风格共用同一套菜单规范，规范站、低代码平台与数据底座的侧栏保持一致。
          </p>
        </div>
        <div className="demo-panel">
          <div className="sider-demo-grid">
            {SIDER_VARIANTS.map((variant) => (
              <SiderDemo key={variant.key} variant={variant.key} label={variant.label} />
            ))}
          </div>
          <ul className="sider-demo-notes">
            {SIDER_VARIANTS.map((variant) => (
              <li key={variant.key}>
                <span className="td-strong">{variant.label}</span>
                {variant.hint}
              </li>
            ))}
            <li>
              <span className="td-strong">通用交互</span>
              点击一级目录展开或收起二级目录，箭头同步旋转；点击二级目录切换当前页面，选中项使用品牌浅底，其所属一级目录同步高亮。
            </li>
          </ul>
        </div>
        <SpecTable
          head={['风格', '一级目录', '二级目录', '适用场景']}
          cellClass={['td-strong', undefined, undefined, undefined]}
          rows={SIDER_STYLE_SPECS.map((row) => ({
            key: row.name,
            cells: [row.name, row.l1, row.l2, row.usage],
          }))}
        />
        <SpecTable
          head={['层级', '高度', '内边距', '默认', '悬停', '选中']}
          cellClass={['td-strong', 'mono', 'mono', undefined, undefined, undefined]}
          rows={SIDER_SPECS.map((row) => ({
            key: row.item,
            cells: [row.item, row.value, row.indent, row.default, row.hover, row.active],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">内容区页签</h2>
          <p className="section-desc">
            页面内的视图切换使用下划线页签：默认 40px 高、32px 间距，激活项 2px 主题色指示条贴在内容区顶线上，右侧可带数量徽标。切换时指示条沿页签横向滑动（260ms）、文字与徽标颜色 180ms 过渡，内容区面板 200ms 淡入上浮。
          </p>
        </div>
        <div className="demo-panel">
          <div className="menu-page-demo">
            <div className="menu-page-head">
              <h3 className="menu-page-title">工单中心</h3>
              <p className="menu-page-sub">共 128 条工单 · 数据更新于 10:02 · 当前视图：{currentTab.label}</p>
            </div>
            <div className="tabs" role="tablist" aria-label="工单视图">
              {CONTENT_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  className={`tabs-item${activeTab === tab.key ? ' is-active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                  {tab.badge && <span className="tabs-badge">{tab.badge}</span>}
                </button>
              ))}
            </div>
            <div className="tab-panel" role="tabpanel" aria-label={currentTab.label} key={currentTab.key}>
              <h4 className="tab-panel-title">{currentTab.label}</h4>
              <p className="tab-panel-desc">{currentTab.desc}</p>
              <div className="tab-panel-metrics">
                {currentTab.metrics.map((metric) => (
                  <div className="tab-panel-metric" key={metric.label}>
                    <span className="tab-panel-metric-label">{metric.label}</span>
                    <span className="tab-panel-metric-value">{metric.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">页签样式</h2>
          <p className="section-desc">
            下划线用于一级视图切换；卡片式用于需要区块边界的场景；胶囊分段用于 2–5 项短文案；页签（可关闭）用于多页签工作台；图标页签用于视图形态切换。
          </p>
        </div>
        <div className="demo-panel">
          <div className="menu-variant-list">
            <div className="menu-variant">
              <span className="demo-label">下划线</span>
              <VariantTabs
                label="下划线页签演示"
                items={[
                  { label: '全部订单' },
                  { label: '待发货' },
                  { label: '运输中', badge: '6' },
                  { label: '已完成' },
                ]}
              />
              <p className="menu-variant-note">{TAB_VARIANTS[0].note}</p>
            </div>

            <div className="menu-variant">
              <span className="demo-label">卡片式</span>
              <VariantTabs
                className="is-card"
                label="卡片式页签演示"
                items={[{ label: '基本信息' }, { label: '运输明细' }, { label: '费用结算' }, { label: '操作记录' }]}
              />
              <p className="menu-variant-note">{TAB_VARIANTS[1].note}</p>
            </div>

            <div className="menu-variant">
              <span className="demo-label">胶囊分段</span>
              <VariantTabs
                className="is-segment"
                label="胶囊分段演示"
                items={[{ label: '近 7 天' }, { label: '近 30 天' }, { label: '本季度' }]}
              />
              <p className="menu-variant-note">{TAB_VARIANTS[2].note}</p>
            </div>

            <div className="menu-variant">
              <span className="demo-label">页签（可关闭）</span>
              <div className="tabs is-page">
                {pageTabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`tabs-item${activePageTab === tab ? ' is-active' : ''}`}
                    onClick={() => setActivePageTab(tab)}
                  >
                    {tab}
                    <span
                      className="tabs-close"
                      role="button"
                      tabIndex={0}
                      aria-label={`关闭 ${tab}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        closePageTab(tab)
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.stopPropagation()
                          closePageTab(tab)
                        }
                      }}
                    >
                      <svg viewBox="0 0 12 12" width="10" height="10" fill="none" aria-hidden="true">
                        <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                      </svg>
                    </span>
                  </button>
                ))}
              </div>
              <p className="menu-variant-note">
                {TAB_VARIANTS[3].note}　当前剩余 {pageTabs.length} 个页签
              </p>
            </div>

            <div className="menu-variant">
              <span className="demo-label">图标页签</span>
              <div className="tabs is-icon">
                {ICON_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`tabs-item${iconTab === tab.key ? ' is-active' : ''}`}
                    onClick={() => setIconTab(tab.key)}
                  >
                    <ViewIcon kind={tab.icon} />
                    {tab.label}
                  </button>
                ))}
              </div>
              <p className="menu-variant-note">图标 14px，与文字间距 6px；图标继承文字色，激活时同步转主题色。</p>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">菜单规范</h2>
          <p className="section-desc">三层导航与五种页签形态的尺寸、颜色口径，页面内不再自定义。</p>
        </div>
        <SpecTable
          head={['项目', '取值', '说明']}
          cellClass={['td-strong', 'mono', undefined]}
          rows={MENU_SPECS.map((row) => ({
            key: row.item,
            cells: [row.item, row.value, row.usage],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">使用规则</h2>
          <p className="section-desc">层级职责、选中唯一性与页签数量约束。</p>
        </div>
        <ul className="note-list">
          {MENU_NOTES.map((note) => (
            <li key={note} className="note-item">
              <span className="note-dot" aria-hidden="true" />
              {note}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
