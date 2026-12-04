import BrandLogo from '../BrandLogo'
import PreviewIcon from './previewIcons'

/**
 * 后台风格 06 · 监管运营台
 *
 * 参考「深色顶栏 + 深色左侧目录」的监管类后台：顶栏与目录共用一层深色底（`--color-bg-deep`），
 * 目录按业务域分组，选中项用主题色浅底 + 主题色文字，右下角留品牌标语与插图位。
 * 内容区走中台卡片口径：一行指标卡 → 趋势 + 占比 → 辖区对比 + 排行。
 * 全部颜色取语义变量，暗色主题下自动跟随，不另设皮肤。
 */

interface NavItem {
  icon: string
  label: string
  active?: boolean
  badge?: number
  expandable?: boolean
}

const NAV: { group?: string; items: NavItem[] }[] = [
  {
    items: [
      { icon: 'home', label: '监管首页', active: true },
      { icon: 'speakerphone', label: '最新快报' },
      { icon: 'alert-triangle', label: '风险提示', badge: 3 },
      { icon: 'database', label: '企业数据' },
      { icon: 'truck', label: '车辆监控' },
    ],
  },
  {
    group: '协同办理',
    items: [
      { icon: 'inbox', label: '信访管理' },
      { icon: 'clipboard-list', label: '信访督办', expandable: true },
      { icon: 'ticket', label: '工单派发', expandable: true },
      { icon: 'message', label: '安全约谈' },
      { icon: 'file-text', label: '文件签署' },
      { icon: 'route', label: '协同任务' },
      { icon: 'target', label: '智能督办', badge: 6 },
    ],
  },
  {
    group: '安全管理',
    items: [
      { icon: 'shield-check', label: '安全检查' },
      { icon: 'settings', label: '系统管理' },
    ],
  },
]

const RANGES = ['近 7 天', '近 30 天', '本月', '本季', '本年']

const KPIS = [
  { icon: 'inbox', tone: 'blue', label: '受理总量', value: '73', unit: '件', foot: '同比 ▲ 40.6%', footTone: 'up' },
  { icon: 'clipboard-list', tone: 'azure', label: '核查总量', value: '60', unit: '件', foot: '同比 ▲ 300.0%', footTone: 'up' },
  { icon: 'alert-triangle', tone: 'red', label: '逾期未反馈', value: '5', unit: '件', foot: '较上期 ▲ 5 件', footTone: 'down' },
  { icon: 'chart-donut', tone: 'green', label: '按时反馈率', value: '63.0', unit: '%', foot: '较上期 ▲ 30.3%', footTone: 'up' },
  { icon: 'clock', tone: 'purple', label: '平均办理时长', value: '4.6', unit: '工作日', foot: '较上期 ▼ 1.3 天', footTone: 'up' },
  { icon: 'shield-check', tone: 'orange', label: '闭环率', value: '96.5', unit: '%', foot: '较上期 ▲ 4.1%', footTone: 'up' },
]

/** 趋势：信访总量 / 办结数 / 逾期未反馈（12 个采样点） */
const TREND = [
  { name: '信访总量', tone: 'primary', values: [1.2, 2.6, 1.9, 2.2, 3.1, 2.4, 3.6, 2.8, 3.2, 4.1, 3.4, 4.8] },
  { name: '办结数', tone: 'teal', values: [0.8, 1.9, 1.4, 1.7, 2.6, 1.9, 2.9, 2.3, 2.6, 3.4, 2.8, 4.1] },
  { name: '逾期未反馈', tone: 'red', values: [0.2, 0.5, 0.3, 0.4, 0.6, 0.4, 0.7, 0.5, 0.6, 0.8, 0.6, 0.9] },
]
const TREND_LABELS = ['10-01', '10-06', '10-11', '10-16', '10-21', '10-26', '10-30']
const TREND_MAX = 5
const TREND_Y = ['5', '4', '3', '2', '1', '0']
const CHART_W = 760
const CHART_H = 168

function toPoints(values: number[]) {
  return values.map((value, index) => {
    const x = (index / (values.length - 1)) * CHART_W
    const y = CHART_H - 8 - (value / TREND_MAX) * (CHART_H - 24)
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

const TREND_SERIES = TREND.map((item) => ({ ...item, path: smooth(toPoints(item.values)) }))

/** 来源平台（环形占比，半径 52） */
const SOURCES = [
  { label: '12345 热线', value: '78.1%', count: '57', tone: 'primary', ratio: 0.781 },
  { label: '12328 热线', value: '13.7%', count: '10', tone: 'teal', ratio: 0.137 },
  { label: '信访窗口', value: '8.2%', count: '6', tone: 'purple', ratio: 0.082 },
]

/** 各辖区办理情况：已反馈 / 待反馈 / 逾期 */
const DISTRICTS = [
  { name: '客运', done: 17, pending: 0, overdue: 0, total: 17 },
  { name: '货运', done: 11, pending: 0, overdue: 0, total: 11 },
  { name: '维修', done: 10, pending: 0, overdue: 0, total: 10 },
  { name: '驾培', done: 8, pending: 0, overdue: 0, total: 8 },
  { name: '出租', done: 6, pending: 0, overdue: 1, total: 7 },
  { name: '公交', done: 5, pending: 1, overdue: 0, total: 6 },
  { name: '物流', done: 6, pending: 0, overdue: 0, total: 6 },
]
const DISTRICT_MAX = 18

/** 诉求类型分布（环形占比，半径 46） */
const TYPES = [
  { label: '投诉', ratio: 0.329, tone: 'primary' },
  { label: '咨询', ratio: 0.301, tone: 'teal' },
  { label: '举报', ratio: 0.151, tone: 'green' },
  { label: '建议', ratio: 0.082, tone: 'orange' },
  { label: '其他', ratio: 0.137, tone: 'purple' },
]

/** 逾期件率排行 */
const OVERDUE_RANK = [
  { name: '出租', rate: '17.6%', detail: '3 / 17', ratio: 0.176, tone: 'red' },
  { name: '公交', rate: '12.5%', detail: '1 / 8', ratio: 0.125, tone: 'orange' },
  { name: '货运', rate: '9.1%', detail: '1 / 11', ratio: 0.091, tone: 'orange' },
  { name: '维修', rate: '8.0%', detail: '1 / 12', ratio: 0.08, tone: 'primary' },
  { name: '驾培', rate: '0.0%', detail: '0 / 6', ratio: 0, tone: 'muted' },
]

/** 办结时长分布 */
const DURATION = [
  { label: '1 天', value: 11, ratio: 0.26, tone: 'primary' },
  { label: '2–3 天', value: 18, ratio: 0.43, tone: 'primary' },
  { label: '4–5 天', value: 7, ratio: 0.17, tone: 'orange' },
  { label: '5 天以上', value: 6, ratio: 0.14, tone: 'red' },
]

const RING_R = 52
const RING_C = 2 * Math.PI * RING_R
const RING_SEGS = (() => {
  let offset = 0
  return SOURCES.map((item) => {
    const dash = RING_C * item.ratio
    const seg = { ...item, dash, offset: -offset }
    offset += dash
    return seg
  })
})()

const TYPE_R = 46
const TYPE_C = 2 * Math.PI * TYPE_R
const TYPE_SEGS = (() => {
  let offset = 0
  return TYPES.map((item) => {
    const dash = TYPE_C * item.ratio
    const seg = { ...item, dash, offset: -offset }
    offset += dash
    return seg
  })
})()

export default function OpsConsole() {
  return (
    <div className="ops-canvas">
      <header className="ops-top">
        <span className="ops-brand">
          <BrandLogo size={28} variant="invert" />
          <b className="ops-brand-name">交通帮 · 运营监管台</b>
        </span>
        <i className="ops-top-split" />
        <span className="ops-top-sub">道路运输安全监管服务平台</span>

        <div className="ops-top-actions">
          <span className="ops-top-link">版本说明</span>
          <span className="ops-top-link">更新通告</span>
          <span className="ops-org">
            <PreviewIcon name="building-store" size={15} />
            清河区交通运输局
            <PreviewIcon name="chevron-down" size={12} />
          </span>
          <span className="ops-top-icon">
            <PreviewIcon name="bell" size={17} />
            <i className="ops-top-dot" />
          </span>
          <span className="ops-user">
            <span className="ops-avatar">林</span>
            <span className="ops-user-text">
              <b>林悦</b>
              <em>监管员</em>
            </span>
          </span>
        </div>
      </header>

      <div className="ops-body">
        <aside className="ops-side">
          <nav className="ops-nav">
            {NAV.map((section, sectionIndex) => (
              <div className="ops-nav-block" key={section.group ?? `top-${sectionIndex}`}>
                {section.group ? <span className="ops-nav-group">{section.group}</span> : null}
                {section.items.map((item) => (
                  <span className={`ops-nav-item${item.active ? ' is-active' : ''}`} key={item.label}>
                    <PreviewIcon name={item.icon} size={16} />
                    <span className="ops-nav-label">{item.label}</span>
                    {item.badge ? <i className="ops-nav-badge">{item.badge}</i> : null}
                    {item.expandable ? (
                      <span className="ops-nav-arrow">
                        <PreviewIcon name="chevron-down" size={11} />
                      </span>
                    ) : null}
                  </span>
                ))}
              </div>
            ))}
          </nav>

          <div className="ops-side-foot">
            <span className="ops-slogan-art" aria-hidden="true">
              <i className="ops-art-block is-a" />
              <i className="ops-art-block is-b" />
              <i className="ops-art-block is-c" />
              <i className="ops-art-win" />
            </span>
            <span className="ops-slogan">
              数据赋能治理
              <br />
              科技服务民生
            </span>
          </div>
        </aside>

        <main className="ops-main">
          <div className="ops-head">
            <h3 className="ops-title">监管看板</h3>
            <span className="ops-ranges">
              {RANGES.map((range, index) => (
                <span className={`ops-range${index === 4 ? ' is-active' : ''}`} key={range}>
                  {range}
                </span>
              ))}
            </span>
            <span className="ops-dates">
              <span className="ops-date">2026-10-04</span>
              <i className="ops-date-split" />
              <span className="ops-date">2026-11-02</span>
              <span className="ops-date-icon">
                <PreviewIcon name="calendar" size={14} />
              </span>
            </span>
            <span className="ops-filter">
              全部诉求类型
              <PreviewIcon name="chevron-down" size={12} />
            </span>
            <span className="ops-filter">
              全部辖区
              <PreviewIcon name="chevron-down" size={12} />
            </span>
            <span className="ops-export">
              <PreviewIcon name="file-text" size={14} />
              导出
            </span>
          </div>

          <section className="ops-kpis">
            {KPIS.map((kpi) => (
              <div className="ops-kpi" key={kpi.label}>
                <span className={`ops-kpi-icon is-${kpi.tone}`}>
                  <PreviewIcon name={kpi.icon} size={18} />
                </span>
                <span className="ops-kpi-body">
                  <span className="ops-kpi-label">{kpi.label}</span>
                  <span className="ops-kpi-value">
                    {kpi.value}
                    <em>{kpi.unit}</em>
                  </span>
                  <span className={`ops-kpi-foot is-${kpi.footTone}`}>{kpi.foot}</span>
                </span>
              </div>
            ))}
          </section>

          <section className="ops-row is-main">
            <div className="ops-card is-wide">
              <div className="ops-card-head">
                <h4 className="ops-card-title">
                  <PreviewIcon name="chart-line" size={16} />
                  信访趋势
                  <span className="ops-card-sub">按日统计 · 近 30 天</span>
                </h4>
                <div className="ops-legend">
                  {TREND.map((item) => (
                    <span className="ops-legend-item" key={item.name}>
                      <i className={`ops-legend-line is-${item.tone}`} />
                      {item.name}
                    </span>
                  ))}
                </div>
              </div>
              <div className="ops-trend">
                <div className="ops-trend-y">
                  {TREND_Y.map((label) => (
                    <span key={label}>{label}</span>
                  ))}
                </div>
                <div className="ops-trend-plot">
                  <svg
                    className="ops-trend-svg"
                    viewBox={`0 0 ${CHART_W} ${CHART_H}`}
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <g className="ops-trend-grid">
                      {[0, 1, 2, 3, 4, 5].map((index) => (
                        <line key={index} x1="0" y1={(index / 5) * CHART_H} x2={CHART_W} y2={(index / 5) * CHART_H} />
                      ))}
                    </g>
                    {TREND_SERIES.map((item) => (
                      <path key={item.name} className={`ops-trend-line is-${item.tone}`} d={item.path} />
                    ))}
                  </svg>
                  <div className="ops-trend-x">
                    {TREND_LABELS.map((label) => (
                      <span key={label}>{label}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="ops-card">
              <div className="ops-card-head">
                <h4 className="ops-card-title">
                  <PreviewIcon name="chart-donut" size={16} />
                  来源平台分布
                </h4>
                <span className="ops-card-hint">共 3 个渠道</span>
              </div>
              <div className="ops-ring-wrap">
                <div className="ops-ring">
                  <svg viewBox="0 0 132 132" aria-hidden="true">
                    <circle className="ops-ring-track" cx="66" cy="66" r={RING_R} />
                    {RING_SEGS.map((seg) => (
                      <circle
                        key={seg.label}
                        className={`ops-ring-seg is-${seg.tone}`}
                        cx="66"
                        cy="66"
                        r={RING_R}
                        strokeDasharray={`${seg.dash} ${RING_C - seg.dash}`}
                        strokeDashoffset={seg.offset}
                      />
                    ))}
                  </svg>
                  <div className="ops-ring-center">
                    <strong>73</strong>
                    <span>受理总量</span>
                  </div>
                </div>
                <div className="ops-legend is-block">
                  {SOURCES.map((item) => (
                    <span className="ops-legend-row" key={item.label}>
                      <i className={`ops-legend-dot is-${item.tone}`} />
                      <span className="ops-legend-name">{item.label}</span>
                      <b>{item.count}</b>
                      <em>{item.value}</em>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="ops-row">
            <div className="ops-card is-wide">
              <div className="ops-card-head">
                <h4 className="ops-card-title">
                  <PreviewIcon name="chart-bar" size={16} />
                  各辖区办理情况
                </h4>
                <div className="ops-legend">
                  <span className="ops-legend-item">
                    <i className="ops-legend-dot is-primary" />
                    已反馈
                  </span>
                  <span className="ops-legend-item">
                    <i className="ops-legend-dot is-orange" />
                    待反馈
                  </span>
                  <span className="ops-legend-item">
                    <i className="ops-legend-dot is-red" />
                    逾期
                  </span>
                </div>
              </div>
              <div className="ops-bars">
                {DISTRICTS.map((item) => (
                  <span className="ops-bar-row" key={item.name}>
                    <span className="ops-bar-name">{item.name}</span>
                    <span className="ops-bar-track">
                      <i
                        className="ops-bar-seg is-primary"
                        style={{ width: `${(item.done / DISTRICT_MAX) * 100}%` }}
                      />
                      <i
                        className="ops-bar-seg is-orange"
                        style={{ width: `${(item.pending / DISTRICT_MAX) * 100}%` }}
                      />
                      <i
                        className="ops-bar-seg is-red"
                        style={{ width: `${(item.overdue / DISTRICT_MAX) * 100}%` }}
                      />
                    </span>
                    <span className="ops-bar-total">{item.total} 件</span>
                    <span className="ops-bar-rate">{Math.round((item.done / item.total) * 100)}%</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="ops-card">
              <div className="ops-card-head">
                <h4 className="ops-card-title">
                  <PreviewIcon name="chart-pie" size={16} />
                  诉求类型分布
                </h4>
                <span className="ops-card-hint">共 8 类</span>
              </div>
              <div className="ops-ring-wrap is-compact">
                <div className="ops-ring is-small">
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <circle className="ops-ring-track" cx="60" cy="60" r={TYPE_R} />
                    {TYPE_SEGS.map((seg) => (
                      <circle
                        key={seg.label}
                        className={`ops-ring-seg is-${seg.tone}`}
                        cx="60"
                        cy="60"
                        r={TYPE_R}
                        strokeDasharray={`${seg.dash} ${TYPE_C - seg.dash}`}
                        strokeDashoffset={seg.offset}
                      />
                    ))}
                  </svg>
                  <div className="ops-ring-center">
                    <strong>73</strong>
                    <span>总件数</span>
                  </div>
                </div>
                <div className="ops-type-list">
                  {TYPES.map((item) => (
                    <span className="ops-type-row" key={item.label}>
                      <i className={`ops-legend-dot is-${item.tone}`} />
                      {item.label}
                      <em>{Math.round(item.ratio * 100)}%</em>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="ops-row is-tail">
            <div className="ops-card">
              <div className="ops-card-head">
                <h4 className="ops-card-title">
                  <PreviewIcon name="clock" size={16} />
                  办结时长分布
                </h4>
                <span className="ops-card-hint">办结 42 件</span>
              </div>
              <div className="ops-hbars">
                {DURATION.map((item) => (
                  <span className="ops-hbar" key={item.label}>
                    <span className="ops-hbar-name">{item.label}</span>
                    <span className="ops-hbar-track">
                      <i className={`ops-hbar-fill is-${item.tone}`} style={{ width: `${item.ratio * 140}%` }} />
                    </span>
                    <span className="ops-hbar-value">{item.value} 件</span>
                    <em className="ops-hbar-pct">{Math.round(item.ratio * 100)}%</em>
                  </span>
                ))}
              </div>
            </div>

            <div className="ops-card">
              <div className="ops-card-head">
                <h4 className="ops-card-title">
                  <PreviewIcon name="alert-triangle" size={16} />
                  逾期件率排行
                </h4>
                <span className="ops-card-hint">平均 10%</span>
              </div>
              <div className="ops-hbars">
                {OVERDUE_RANK.map((item) => (
                  <span className="ops-hbar" key={item.name}>
                    <span className="ops-hbar-name">{item.name}</span>
                    <span className="ops-hbar-track">
                      <i className={`ops-hbar-fill is-${item.tone}`} style={{ width: `${item.ratio * 220}%` }} />
                    </span>
                    <span className="ops-hbar-value">{item.rate}</span>
                    <em className="ops-hbar-pct">{item.detail}</em>
                  </span>
                ))}
              </div>
            </div>

            <div className="ops-card is-rank">
              <div className="ops-card-head">
                <h4 className="ops-card-title">
                  <PreviewIcon name="target" size={16} />
                  智能督办 TOP 5
                </h4>
                <span className="ops-card-hint">按超期天数</span>
              </div>
              <div className="ops-rank">
                {['清河客运集团 · 3 天', '云岚物流 · 3 天', '恒安驾培 · 2 天', '城东维修 · 8 小时', '滨江出租 · 6 小时'].map(
                  (item, index) => (
                    <span className="ops-rank-row" key={item}>
                      <i className={`ops-rank-no is-${index < 3 ? 'hot' : 'normal'}`}>{index + 1}</i>
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
