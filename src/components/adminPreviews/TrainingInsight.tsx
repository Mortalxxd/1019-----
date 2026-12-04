import BrandLogo from '../BrandLogo'
import PreviewIcon from './previewIcons'

const MENU = [
  { label: '培训工作台', icon: 'home', active: true },
  {
    label: '培训管理',
    icon: 'book',
    expanded: true,
    children: ['培训计划', '培训班次', '课时统计', '学习记录'],
  },
  { label: '学员管理', icon: 'users' },
  { label: '课程资源', icon: 'folder' },
  { label: '考试测评', icon: 'exam' },
  { label: '数据分析', icon: 'pie' },
  { label: '培训档案', icon: 'doc' },
]

const FILTERS = ['安全教育培训', '岗前培训', '违章培训', '继续教育', '两类人员培训', '课时管理', '考试测评']

const METRICS = [
  { icon: 'shield', value: '128', label: '培训企业数' },
  { icon: 'users', value: '4,286', label: '在册学员' },
  { icon: 'book', value: '126', label: '已开培训班' },
  { icon: 'clock', value: '18,540', label: '累计学时' },
  { icon: 'checkCircle', value: '3,912', label: '学时达标人数' },
]

const BRANCHES = [
  { name: '杭州分公司', value: 52 },
  { name: '宁波分公司', value: 46 },
  { name: '温州分公司', value: 38 },
  { name: '绍兴分公司', value: 34 },
  { name: '嘉兴分公司', value: 28 },
  { name: '湖州分公司', value: 22 },
  { name: '台州分公司', value: 16 },
  { name: '金华分公司', value: 12 },
]

const SUMMARY = [
  { icon: 'users', value: '712', label: '当日培训人次', compare: '较昨日 +18', trend: 'up', tone: 'green' },
  { icon: 'book', value: '38', label: '本月新增学员', compare: '较上月 +2', trend: 'up', tone: 'orange' },
  { icon: 'graduation', value: '17,754', label: '当年培训人次', compare: '较去年 +6', trend: 'up', tone: 'blue' },
  { icon: 'checkCircle', value: '207', label: '当年学时达标', compare: '较去年 -8', trend: 'down', tone: 'red' },
]

const TREND_POINTS = [42, 58, 47, 52, 61, 55, 48, 63]
const TREND_LABELS = ['09-01', '09-08', '09-15', '09-22', '09-29', '10-06', '10-13', '10-20']

const HOT_COURSES = [
  { name: '道路运输安全法规解读', count: 205 },
  { name: '防御性驾驶技术', count: 189 },
  { name: '企业安全生产主体责任', count: 96 },
  { name: '典型事故案例警示', count: 78 },
  { name: '应急处置与救援', count: 63 },
  { name: '职业健康与防护', count: 41 },
  { name: '违章行为再教育', count: 24 },
  { name: '岗前培训标准课程', count: 9 },
]

const RESOURCES = [
  { icon: 'shield', title: '道路运输安全法规', desc: '收录行业法规与地方条例解读，支持按章节学习与学时记录。' },
  { icon: 'doc', title: '企业安全管理制度', desc: '安全生产责任制、隐患排查等制度模板，可直接引用为培训教材。' },
  { icon: 'alert', title: '典型事故案例', desc: '按车型、场景归类的事故复盘，配套处置要点与考核题。' },
  { icon: 'graduation', title: '职业健康教育', desc: '驾驶员职业病防护与心理调适内容，纳入年度继续教育计划。' },
]

const TREND_WIDTH = 620
const TREND_HEIGHT = 132
const POINT_STEP = TREND_WIDTH / (TREND_POINTS.length - 1)
const TREND_LINE = TREND_POINTS.map((value, index) => {
  const x = index * POINT_STEP
  const y = TREND_HEIGHT - (value / 80) * TREND_HEIGHT
  return [x, y] as const
})
const TREND_PATH = TREND_LINE.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
const TREND_AREA = `${TREND_PATH} L${TREND_WIDTH},${TREND_HEIGHT} L0,${TREND_HEIGHT} Z`
const ACTIVE_POINT = TREND_LINE[5]

export default function TrainingInsight() {
  return (
    <div className="ti-canvas">
      <aside className="ti-side">
        <div className="ti-brand">
          <BrandLogo size={22} />
          <b>安全培训 2.0</b>
        </div>
        <div className="ti-menu-head">
          项目菜单
          <span className="ti-menu-collapse">
            <PreviewIcon name="sidebar" size={14} />
          </span>
        </div>
        <nav className="ti-menu">
          {MENU.map((item) => (
            <div className="ti-menu-group" key={item.label}>
              <div className={`ti-menu-item${item.active ? ' is-active' : ''}`}>
                <PreviewIcon name={item.icon} size={15} />
                <span className="ti-menu-label">{item.label}</span>
                {item.children && (
                  <span className="ti-menu-chevron">
                    <PreviewIcon name="chevronDown" size={12} />
                  </span>
                )}
              </div>
              {item.expanded && item.children && (
                <div className="ti-sub">
                  {item.children.map((child) => (
                    <div className="ti-sub-item" key={child}>
                      {child}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </aside>

      <div className="ti-main">
        <header className="ti-header">
          <span className="ti-icon-btn is-badge">
            <PreviewIcon name="chat" size={16} />
            <i className="ti-badge-dot" />
          </span>
          <span className="ti-icon-btn is-badge">
            <PreviewIcon name="bell" size={16} />
            <i className="ti-badge-dot is-soft" />
          </span>
          <span className="ti-user">
            <span className="ti-avatar">张</span>
            张管理
            <PreviewIcon name="chevronDown" size={12} />
          </span>
        </header>

        <div className="ti-content">
          <div className="ti-filters">
            {FILTERS.map((filter, index) => (
              <span className={`ti-filter${index === 0 ? ' is-active' : ''}`} key={filter}>
                {filter}
              </span>
            ))}
          </div>

          <div className="ti-searchbar">
            <span className="ti-search-input">
              <span className="ti-search-text">搜索企业、学员或培训班</span>
            </span>
            <span className="ti-search-btn">
              <PreviewIcon name="search" size={15} />
              搜索
            </span>
          </div>

          <div className="ti-metrics">
            {METRICS.map((metric) => (
              <div className="ti-metric" key={metric.label}>
                <span className="ti-metric-icon">
                  <PreviewIcon name={metric.icon} size={26} />
                </span>
                <span className="ti-metric-value">{metric.value}</span>
                <span className="ti-metric-label">{metric.label}</span>
              </div>
            ))}
          </div>

          <div className="ti-row-a">
            <section className="ti-card ti-bars-card">
              <div className="ti-card-head">
                <h4 className="ti-card-title">各分公司培训完成情况</h4>
                <div className="ti-card-tools">
                  <span className="ti-deadline">数据截止：2026-10-30 09:00</span>
                  <span className="ti-toggle">
                    <span className="ti-toggle-item is-active">本月</span>
                    <span className="ti-toggle-item">本年</span>
                  </span>
                </div>
              </div>
              <div className="ti-bars">
                <div className="ti-bars-y">
                  <span>60</span>
                  <span>45</span>
                  <span>30</span>
                  <span>15</span>
                  <span>0</span>
                </div>
                <div className="ti-bars-plot">
                  <div className="ti-bars-grid">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="ti-bars-cols">
                    {BRANCHES.map((branch) => (
                      <div className="ti-bar-item" key={branch.name}>
                        <div className="ti-bar-track">
                          <span className="ti-bar" style={{ height: `${(branch.value / 60) * 100}%` }} />
                        </div>
                        <span className="ti-bar-label">{branch.name}</span>
                      </div>
                    ))}
                  </div>
                  <div className="ti-bar-tip" style={{ left: `${(100 / BRANCHES.length) * 0.5}%` }}>
                    <span className="ti-tip-title">杭州分公司</span>
                    <span className="ti-tip-row">
                      <i className="ti-tip-dot" />
                      52 期
                    </span>
                  </div>
                </div>
              </div>
              <div className="ti-legend">
                <i className="ti-dot is-primary" />
                培训期数
              </div>
            </section>

            <section className="ti-summary">
              <h4 className="ti-card-title">培训数据统计</h4>
              <div className="ti-summary-grid">
                {SUMMARY.map((item) => (
                  <div className={`ti-sum-card is-${item.tone}`} key={item.label}>
                    <span className="ti-sum-icon">
                      <PreviewIcon name={item.icon} size={18} />
                    </span>
                    <span className="ti-sum-label">{item.label}</span>
                    <span className="ti-sum-value">{item.value}</span>
                    <span className={`ti-sum-compare is-${item.trend}`}>
                      {item.compare}
                      <PreviewIcon name={item.trend === 'up' ? 'trendUp' : 'alert'} size={11} />
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="ti-row-b">
            <section className="ti-card ti-trend-card">
              <div className="ti-card-head">
                <h4 className="ti-card-title">月度学时趋势</h4>
                <div className="ti-card-tools">
                  <span className="ti-deadline">数据截止：2026-10-30 09:00</span>
                  <span className="ti-toggle">
                    <span className="ti-toggle-item">本月</span>
                    <span className="ti-toggle-item is-active">本年</span>
                  </span>
                </div>
              </div>
              <div className="ti-trend">
                <div className="ti-trend-y">
                  <span>80</span>
                  <span>60</span>
                  <span>40</span>
                  <span>20</span>
                  <span>0</span>
                </div>
                <div className="ti-trend-plot">
                  <div className="ti-trend-grid">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                  <svg viewBox={`0 0 ${TREND_WIDTH} ${TREND_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="tiArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-warning-solid)" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="var(--color-warning-solid)" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path className="ti-trend-area" d={TREND_AREA} fill="url(#tiArea)" />
                    <path className="ti-trend-line" d={TREND_PATH} />
                    {TREND_LINE.map(([x, y], index) => (
                      <circle
                        className={`ti-trend-dot${index === 5 ? ' is-active' : ''}`}
                        key={x}
                        cx={x}
                        cy={y}
                        r={index === 5 ? 4 : 2.6}
                      />
                    ))}
                  </svg>
                  <div className="ti-trend-tip" style={{ left: `${(ACTIVE_POINT[0] / TREND_WIDTH) * 100}%` }}>
                    <span className="ti-tip-title">10-04 ~ 10-10</span>
                    <span className="ti-tip-row">
                      <i className="ti-tip-dot is-warning" />
                      1,248 学时
                    </span>
                  </div>
                  <div className="ti-trend-x">
                    {TREND_LABELS.map((label) => (
                      <span key={label}>{label}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="ti-legend">
                <i className="ti-dot is-warning" />
                学时合计
              </div>
            </section>

            <section className="ti-card ti-hot-card">
              <div className="ti-card-head">
                <h4 className="ti-card-title">热门课程排行</h4>
                <span className="ti-link">查看全部</span>
              </div>
              <ol className="ti-hot-list">
                {HOT_COURSES.map((course, index) => (
                  <li className="ti-hot-item" key={course.name}>
                    <span className={`ti-hot-index is-${index < 3 ? 'top' : 'normal'}`}>{index + 1}</span>
                    <span className="ti-hot-name">{course.name}</span>
                    <span className="ti-hot-track">
                      <i style={{ width: `${(course.count / HOT_COURSES[0].count) * 100}%` }} />
                    </span>
                    <span className="ti-hot-count">{course.count} 次</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <section className="ti-card ti-res-card">
            <h4 className="ti-card-title">培训资源库</h4>
            <div className="ti-res-grid">
              {RESOURCES.map((item) => (
                <div className="ti-res-item" key={item.title}>
                  <span className="ti-res-head">
                    <span className="ti-res-icon">
                      <PreviewIcon name={item.icon} size={16} />
                    </span>
                    <b>{item.title}</b>
                  </span>
                  <em>{item.desc}</em>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
