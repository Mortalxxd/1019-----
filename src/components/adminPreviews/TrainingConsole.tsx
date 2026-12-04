import BrandLogo from '../BrandLogo'
import PreviewIcon from './previewIcons'

const MENU = [
  { icon: 'home', label: '首页', active: true },
  { icon: 'grid', label: '数据概览' },
  { icon: 'book', label: '培训管理', expandable: true },
  { icon: 'users', label: '学员管理' },
  { icon: 'folder', label: '课程管理' },
  { icon: 'exam', label: '考试管理' },
  { icon: 'clock', label: '学时管理', expandable: true },
  { icon: 'chat', label: '消息中心', badge: 8 },
  { icon: 'doc', label: '培训档案' },
  { icon: 'sliders', label: '系统设置' },
]

const KPIS = [
  { icon: 'users', tone: 'blue', label: '在册学员总数', value: '12,987', delta: '12.5%', dir: 'up' },
  { icon: 'building', tone: 'green', label: '在册企业总数', value: '8,623', delta: '8.2%', dir: 'up' },
  { icon: 'clock', tone: 'purple', label: '累计培训学时', value: '123,456', delta: '15.3%', dir: 'up' },
  { icon: 'bell', tone: 'orange', label: '待办事项', value: '23', delta: '5.1%', dir: 'down' },
]

const SHARE = [
  { label: '安全教育培训', value: '45.6%', tone: 'primary' },
  { label: '岗前培训', value: '23.4%', tone: 'success' },
  { label: '违章培训', value: '15.3%', tone: 'warning' },
  { label: '继续教育', value: '15.7%', tone: 'muted' },
]

const SHARE_TOTAL = 8623

const NOTICES = [
  { text: '系统将于 2026-11-05 02:00-04:00 进行学时台账维护', date: '11-02' },
  { text: '【功能更新】培训档案支持批量导出与电子签章', date: '10-30' },
  { text: '关于做好冬季道路运输安全培训的通知', date: '10-28' },
  { text: '【重要】11 月批次违章驾驶员补训安排', date: '10-25' },
  { text: '新增学时异常申诉线上处理入口', date: '10-22' },
]

const TODOS = [
  { icon: 'users', tone: 'blue', title: '审核新学员报名申请', tag: '学员管理', tagTone: 'primary', time: '10 分钟前' },
  { icon: 'alert', tone: 'orange', title: '处理学时异常申诉', tag: '学时管理', tagTone: 'warning', time: '30 分钟前' },
  { icon: 'doc', tone: 'green', title: '更新课程资料版本', tag: '内容管理', tagTone: 'success', time: '1 小时前' },
  { icon: 'refresh', tone: 'purple', title: '备份培训档案数据', tag: '系统管理', tagTone: 'purple', time: '2 小时前' },
]

const QUICK = [
  { icon: 'graduation', tone: 'blue', label: '培训班次' },
  { icon: 'users', tone: 'green', label: '学员管理' },
  { icon: 'pie', tone: 'purple', label: '数据分析' },
  { icon: 'book', tone: 'orange', label: '课程管理' },
  { icon: 'sliders', tone: 'blue', label: '系统设置' },
  { icon: 'key', tone: 'green', label: '权限管理' },
  { icon: 'doc', tone: 'purple', label: '日志查看' },
  { icon: 'help', tone: 'orange', label: '帮助中心' },
]

const OVERVIEW = [
  { icon: 'users', tone: 'primary', label: '新增学员', value: '1,987', delta: '12.5%', points: [12, 18, 15, 22, 20, 28, 26, 33] },
  { icon: 'graduation', tone: 'primary', label: '培训班次', value: '8,623', delta: '8.2%', points: [10, 14, 13, 17, 16, 21, 20, 24] },
  { icon: 'clock', tone: 'success', label: '培训人次', value: '12,345', delta: '15.3%', points: [8, 13, 11, 18, 15, 22, 19, 27] },
  { icon: 'cursor', tone: 'warning', label: '课程访问量', value: '56,782', delta: '11.7%', points: [14, 12, 18, 16, 22, 19, 25, 23] },
]

/** 本月 / 上月两条趋势线（12 个采样点） */
const TREND_CURRENT = [3400, 4200, 3800, 5200, 4600, 6100, 5600, 6400, 5900, 6800, 7200, 8600]
const TREND_PREV = [2600, 3300, 3100, 3900, 3700, 4300, 4000, 4600, 4200, 4900, 5100, 6000]
const TREND_LABELS = ['10-01', '10-06', '10-11', '10-16', '10-21', '10-26', '10-30']
const TREND_MAX = 10000
const TREND_Y = ['10,000', '8,000', '6,000', '4,000', '2,000', '0']

const CHART_W = 640
const CHART_H = 186
const CHART_PAD = 8

function toPoints(values: number[]) {
  return values.map((value, index) => {
    const x = (index / (values.length - 1)) * CHART_W
    const y = CHART_H - CHART_PAD - (value / TREND_MAX) * (CHART_H - CHART_PAD * 2)
    return [x, y] as const
  })
}

function smooth(points: readonly (readonly [number, number])[]) {
  let path = `M${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    path += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return path
}

const CUR_POINTS = toPoints(TREND_CURRENT)
const PRE_POINTS = toPoints(TREND_PREV)
const CUR_PATH = smooth(CUR_POINTS)
const PRE_PATH = smooth(PRE_POINTS)
const CUR_AREA = `${CUR_PATH} L${CHART_W},${CHART_H} L0,${CHART_H} Z`
const TOOLTIP_INDEX = 5
const TOOLTIP_POINT = CUR_POINTS[TOOLTIP_INDEX]

/** 迷你曲线（无坐标轴，用于数据概览行） */
function MiniLine({ points, tone }: { points: number[]; tone: string }) {
  const width = 72
  const height = 24
  const max = Math.max(...points)
  const min = Math.min(...points)
  const span = max - min || 1
  const coords = points.map((point, index) => {
    const x = (index / (points.length - 1)) * width
    const y = height - 3 - ((point - min) / span) * (height - 6)
    return [x, y] as const
  })
  return (
    <svg className={`wbc-mini is-${tone}`} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <path className="wbc-mini-line" d={smooth(coords)} />
    </svg>
  )
}

/** 环图分段（半径 54，周长 339.3） */
const RING_R = 54
const RING_C = 2 * Math.PI * RING_R
const RING_SEGS = [
  { tone: 'primary', ratio: 0.456 },
  { tone: 'success', ratio: 0.234 },
  { tone: 'warning', ratio: 0.153 },
  { tone: 'muted', ratio: 0.157 },
]
let ringOffset = 0
const RING_CIRCLES = RING_SEGS.map((seg) => {
  const dash = RING_C * seg.ratio
  const circle = { tone: seg.tone, dash, offset: -ringOffset }
  ringOffset += dash
  return circle
})

export default function TrainingConsole() {
  return (
    <div className="wbc-canvas">
      <aside className="wbc-side">
        <div className="wbc-brand">
          <span className="wbc-brand-logo">
            <BrandLogo size={20} />
          </span>
          交通帮 · 培训中台
        </div>

        <nav className="wbc-menu">
          {MENU.map((item) => (
            <span className={`wbc-menu-item${item.active ? ' is-active' : ''}`} key={item.label}>
              <PreviewIcon name={item.icon} size={18} />
              {item.label}
              {item.expandable ? (
                <span className="wbc-menu-chevron">
                  <PreviewIcon name="chevronDown" size={12} />
                </span>
              ) : null}
              {item.badge ? <i className="wbc-menu-badge">{item.badge}</i> : null}
            </span>
          ))}
        </nav>

        <div className="wbc-side-foot">
          <span className="wbc-version">版本 v1.0.0</span>
        </div>
      </aside>

      <div className="wbc-right">
        <header className="wbc-top">
          <span className="wbc-top-icon">
            <PreviewIcon name="menu" size={18} />
          </span>
          <span className="wbc-crumb">首页</span>

          <span className="wbc-search">
            <PreviewIcon name="search" size={15} />
            搜索功能、数据、内容...
            <span className="wbc-search-tail">
              <PreviewIcon name="search" size={14} />
            </span>
          </span>

          <div className="wbc-top-actions">
            <span className="wbc-top-icon is-dot">
              <PreviewIcon name="bell" size={17} />
              <i className="wbc-top-badge" />
            </span>
            <span className="wbc-top-icon">
              <PreviewIcon name="help" size={17} />
            </span>
            <span className="wbc-user">
              <span className="wbc-avatar">张</span>
              <span className="wbc-user-text">
                <b>张明</b>
                <em>培训主管</em>
              </span>
              <PreviewIcon name="chevronDown" size={12} />
            </span>
          </div>
        </header>

        <main className="wbc-main">
          <section className="wbc-hero">
            <div className="wbc-hero-copy">
              <h3 className="wbc-hero-title">上午好，管理员 👋</h3>
              <p className="wbc-hero-desc">欢迎使用交通帮培训管理台，数据驱动培训，智能引领安全</p>
              <div className="wbc-hero-chips">
                <span className="wbc-hero-chip">本月培训 128 期</span>
                <span className="wbc-hero-chip">学时达标率 92.4%</span>
              </div>
            </div>
          </section>

          <section className="wbc-kpis">
            {KPIS.map((kpi) => (
              <div className="wbc-kpi" key={kpi.label}>
                <span className={`wbc-kpi-icon is-${kpi.tone}`}>
                  <PreviewIcon name={kpi.icon} size={22} />
                </span>
                <span className="wbc-kpi-body">
                  <span className="wbc-kpi-label">{kpi.label}</span>
                  <strong className="wbc-kpi-value">{kpi.value}</strong>
                  <span className="wbc-kpi-foot">
                    较昨日
                    <em className={`wbc-delta is-${kpi.dir}`}>
                      {kpi.dir === 'up' ? '▲' : '▼'} {kpi.delta}
                    </em>
                  </span>
                </span>
              </div>
            ))}
          </section>

          <section className="wbc-row2">
            <div className="wbc-card">
              <div className="wbc-card-head">
                <h4 className="wbc-card-title">
                  <PreviewIcon name="trendUp" size={16} />
                  培训人次趋势
                </h4>
                <span className="wbc-select">
                  近 30 天
                  <PreviewIcon name="chevronDown" size={12} />
                </span>
              </div>
              <div className="wbc-legend-row">
                <span className="wbc-legend-item">
                  <i className="wbc-legend-line is-primary" />
                  本月
                </span>
                <span className="wbc-legend-item">
                  <i className="wbc-legend-line is-dashed" />
                  上月
                </span>
              </div>
              <div className="wbc-trend">
                <div className="wbc-trend-y">
                  {TREND_Y.map((label) => (
                    <span key={label}>{label}</span>
                  ))}
                </div>
                <div className="wbc-trend-plot">
                  <svg className="wbc-trend-svg" viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="wbcTrendArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-primary-solid)" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="var(--color-primary-solid)" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <g className="wbc-trend-grid">
                      {[0, 1, 2, 3, 4, 5].map((index) => (
                        <line key={index} x1="0" y1={(index / 5) * CHART_H} x2={CHART_W} y2={(index / 5) * CHART_H} />
                      ))}
                    </g>
                    <path className="wbc-trend-area" d={CUR_AREA} fill="url(#wbcTrendArea)" />
                    <path className="wbc-trend-line is-prev" d={PRE_PATH} />
                    <path className="wbc-trend-line is-cur" d={CUR_PATH} />
                  </svg>
                  <span
                    className="wbc-trend-marker"
                    style={{
                      left: `${((TOOLTIP_POINT[0] / CHART_W) * 100).toFixed(2)}%`,
                      top: `${((TOOLTIP_POINT[1] / CHART_H) * 100).toFixed(2)}%`,
                    }}
                  />
                  <div
                    className="wbc-trend-tip"
                    style={{
                      left: `${((TOOLTIP_POINT[0] / CHART_W) * 100).toFixed(2)}%`,
                      top: `${((TOOLTIP_POINT[1] / CHART_H) * 100).toFixed(2)}%`,
                    }}
                  >
                    <span className="wbc-trend-tip-date">10-20</span>
                    <span className="wbc-trend-tip-row">
                      <i className="wbc-legend-dot is-primary" />
                      本月 <b>6,100</b>
                    </span>
                    <span className="wbc-trend-tip-row">
                      <i className="wbc-legend-dot is-muted" />
                      上月 <b>4,300</b>
                    </span>
                  </div>
                  <div className="wbc-trend-x">
                    {TREND_LABELS.map((label) => (
                      <span key={label}>{label}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="wbc-card">
              <div className="wbc-card-head">
                <h4 className="wbc-card-title">
                  <PreviewIcon name="pie" size={16} />
                  培训类型占比
                </h4>
              </div>
              <div className="wbc-share">
                <div className="wbc-ring">
                  <svg viewBox="0 0 140 140" aria-hidden="true">
                    <circle className="wbc-ring-track" cx="70" cy="70" r={RING_R} />
                    {RING_CIRCLES.map((seg) => (
                      <circle
                        key={seg.tone}
                        className={`wbc-ring-seg is-${seg.tone}`}
                        cx="70"
                        cy="70"
                        r={RING_R}
                        strokeDasharray={`${seg.dash} ${RING_C - seg.dash}`}
                        strokeDashoffset={seg.offset}
                      />
                    ))}
                  </svg>
                  <div className="wbc-ring-center">
                    <span className="wbc-ring-label">总计</span>
                    <strong className="wbc-ring-value">{SHARE_TOTAL.toLocaleString()}</strong>
                  </div>
                </div>
                <div className="wbc-legend">
                  {SHARE.map((item) => (
                    <span className="wbc-legend-row" key={item.label}>
                      <i className={`wbc-legend-dot is-${item.tone}`} />
                      {item.label}
                      <b className="wbc-legend-value">{item.value}</b>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="wbc-card">
              <div className="wbc-card-head">
                <h4 className="wbc-card-title">
                  <PreviewIcon name="bell" size={16} />
                  系统公告
                </h4>
                <span className="wbc-more">
                  查看更多
                  <PreviewIcon name="chevronRight" size={12} />
                </span>
              </div>
              <div className="wbc-notices">
                {NOTICES.map((notice) => (
                  <span className="wbc-notice" key={notice.text}>
                    <i className="wbc-notice-dot" />
                    <span className="wbc-notice-text">{notice.text}</span>
                    <span className="wbc-notice-date">{notice.date}</span>
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section className="wbc-row3">
            <div className="wbc-card">
              <div className="wbc-card-head">
                <h4 className="wbc-card-title">
                  <PreviewIcon name="checkCircle" size={16} />
                  待办事项
                </h4>
                <span className="wbc-more">
                  全部待办
                  <PreviewIcon name="chevronRight" size={12} />
                </span>
              </div>
              <div className="wbc-todos">
                {TODOS.map((todo) => (
                  <span className="wbc-todo" key={todo.title}>
                    <span className={`wbc-todo-icon is-${todo.tone}`}>
                      <PreviewIcon name={todo.icon} size={15} />
                    </span>
                    <span className="wbc-todo-title">{todo.title}</span>
                    <i className={`wbc-tag is-${todo.tagTone}`}>{todo.tag}</i>
                    <span className="wbc-todo-time">{todo.time}</span>
                    <PreviewIcon name="chevronRight" size={12} />
                  </span>
                ))}
              </div>
            </div>

            <div className="wbc-card">
              <div className="wbc-card-head">
                <h4 className="wbc-card-title">
                  <PreviewIcon name="grid" size={16} />
                  快捷入口
                </h4>
              </div>
              <div className="wbc-quick">
                {QUICK.map((item) => (
                  <span className={`wbc-quick-item is-${item.tone}`} key={item.label}>
                    <span className="wbc-quick-icon">
                      <PreviewIcon name={item.icon} size={18} />
                    </span>
                    {item.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="wbc-card">
              <div className="wbc-card-head">
                <h4 className="wbc-card-title">
                  <PreviewIcon name="trendUp" size={16} />
                  本月培训数据概览
                </h4>
                <span className="wbc-more">
                  更多指标
                  <PreviewIcon name="chevronRight" size={12} />
                </span>
              </div>
              <div className="wbc-ov">
                {OVERVIEW.map((row) => (
                  <span className="wbc-ov-row" key={row.label}>
                    <span className={`wbc-ov-icon is-${row.tone}`}>
                      <PreviewIcon name={row.icon} size={14} />
                    </span>
                    <span className="wbc-ov-label">{row.label}</span>
                    <strong className="wbc-ov-value">{row.value}</strong>
                    <MiniLine points={row.points} tone={row.tone} />
                    <em className={`wbc-delta is-up`}>▲ {row.delta}</em>
                  </span>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
