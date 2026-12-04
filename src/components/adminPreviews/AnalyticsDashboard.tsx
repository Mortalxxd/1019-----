import BrandLogo from '../BrandLogo'
import PreviewIcon from './previewIcons'

const ApIcon = PreviewIcon

const MENU_ITEMS = [
  { icon: 'grid', label: '数据总览', active: true },
  { icon: 'lesson', label: '安全教育培训' },
  { icon: 'users', label: '岗前培训' },
  { icon: 'campaign', label: '违章培训' },
  { icon: 'layers', label: '继续教育' },
  { icon: 'key', label: '两类人员培训' },
  { icon: 'clock', label: '课时管理' },
]

const SETTING_ITEMS = [
  { icon: 'payouts', label: '考试管理' },
  { icon: 'layers', label: '课件管理' },
]

const CONFIG_ITEMS = [
  { icon: 'integrations', label: '培训设置' },
  { icon: 'calendar', label: '年度大纲' },
]

const KPI_ITEMS = [
  { icon: 'users', value: '1,286 人次', delta: '+6.4%', trend: 'up', label: '本月培训人次' },
  { icon: 'trendUp', value: '92.4%', delta: '+2.1%', trend: 'up', label: '培训完成率' },
  { icon: 'clock', value: '87 人', delta: '+12.5%', trend: 'down', label: '违章培训待办' },
  { icon: 'lesson', value: '12.6 学时', delta: '+4.9%', trend: 'up', label: '人均完成课时' },
]

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

const TRAINING_ROWS = [
  {
    name: '陈子豪',
    company: '杭州长运运输集团',
    type: '岗前培训',
    hours: '16 / 16',
    rate: '100%',
    status: '已完成',
    tone: 'success',
  },
  {
    name: '苏婉婷',
    company: '顺达物流有限公司',
    type: '违章培训',
    hours: '8 / 12',
    rate: '67%',
    status: '待补课',
    tone: 'warning',
  },
  {
    name: '周予安',
    company: '浙江快客运输',
    type: '继续教育',
    hours: '22 / 24',
    rate: '92%',
    status: '学习中',
    tone: 'primary',
  },
]

/** 折线用等距采样点 + 中点控制柄生成平滑曲线，形状可控且不需要手写贝塞尔 */
function smoothChart(values: number[], width: number, height: number) {
  const step = width / (values.length - 1)
  const points = values.map((value, index) => [index * step, height - (value / 100) * height] as const)
  let line = `M${points[0][0]},${points[0][1]}`
  for (let index = 0; index < points.length - 1; index += 1) {
    const [x0, y0] = points[index]
    const [x1, y1] = points[index + 1]
    const middle = (x0 + x1) / 2
    line += ` C${middle},${y0} ${middle},${y1} ${x1},${y1}`
  }
  return { line, area: `${line} L${width},${height} L0,${height} Z`, points }
}

const CHART = smoothChart([74, 54, 44, 50, 36, 44, 79, 62, 44, 54, 76, 66], 640, 168)
const MARKER = CHART.points[5]
const MARKER_LEFT = (MARKER[0] / 640) * 100

export default function AnalyticsDashboard() {
  return (
    <div className="ap-canvas">
      <div className="ap-frame">
        <aside className="ap-side">
          <div className="ap-brand">
            <BrandLogo size={22} />
            <span className="ap-brand-name">交通帮中台</span>
            <span className="ap-brand-collapse">
              <ApIcon name="collapse" size={15} />
            </span>
          </div>

          <div className="ap-search">
            <ApIcon name="search" size={14} />
            <span className="ap-search-placeholder">搜索课程、学员或培训班</span>
          </div>

          <p className="ap-side-label">培训管理</p>
          <ul className="ap-menu">
            {MENU_ITEMS.map((item) => (
              <li key={item.label} className={`ap-menu-item${item.active ? ' is-active' : ''}`}>
                <ApIcon name={item.icon} size={15} />
                {item.label}
              </li>
            ))}
          </ul>

          <p className="ap-side-label">考试与课件</p>
          <ul className="ap-menu">
            {SETTING_ITEMS.map((item) => (
              <li key={item.label} className="ap-menu-item">
                <ApIcon name={item.icon} size={15} />
                {item.label}
              </li>
            ))}
          </ul>

          <p className="ap-side-label">设置</p>
          <ul className="ap-menu">
            {CONFIG_ITEMS.map((item) => (
              <li key={item.label} className="ap-menu-item">
                <ApIcon name={item.icon} size={15} />
                {item.label}
              </li>
            ))}
          </ul>

          <div className="ap-plan">
            <span className="ap-plan-icon">
              <ApIcon name="crown" size={16} />
            </span>
            <p className="ap-plan-title">当前授权 · 标准版</p>
            <p className="ap-plan-sub">剩余 1,580 个学员席位</p>
            <span className="ap-plan-btn">
              升级旗舰版
              <ApIcon name="arrowRight" size={13} />
            </span>
          </div>
        </aside>

        <div className="ap-main">
          <header className="ap-topbar">
            <div className="ap-navbtns">
              <span className="ap-iconbtn">
                <ApIcon name="arrowLeft" size={14} />
              </span>
              <span className="ap-iconbtn">
                <ApIcon name="arrowRight" size={14} />
              </span>
            </div>
            <div className="ap-crumb">
              <span>交通安全云课堂</span>
              <ApIcon name="chevronRight" size={12} />
              <span className="ap-crumb-current">数据总览</span>
            </div>
            <div className="ap-topbar-right">
              <span className="ap-iconbtn">
                <ApIcon name="moon" size={15} />
              </span>
              <span className="ap-iconbtn">
                <ApIcon name="sun" size={15} />
              </span>
              <span className="ap-iconbtn ap-bell">
                <ApIcon name="bell" size={15} />
                <i className="ap-bell-dot" />
              </span>
              <span className="ap-avatar">张</span>
            </div>
          </header>

          <div className="ap-content">
            <div className="ap-head">
              <div className="ap-head-text">
                <h3 className="ap-title">安全教育培训总览</h3>
                <p className="ap-subtitle">汇总本月各企业的培训人次、课时完成与违章补训情况。</p>
              </div>
              <div className="ap-head-actions">
                <span className="ap-select">
                  本月
                  <ApIcon name="chevronDown" size={13} />
                </span>
                <span className="ap-primary-btn">
                  <ApIcon name="plus" size={14} />
                  新建培训班
                </span>
              </div>
            </div>

            <div className="ap-kpis">
              {KPI_ITEMS.map((item) => (
                <div className="ap-card ap-kpi" key={item.label}>
                  <div className="ap-kpi-top">
                    <span className="ap-kpi-icon">
                      <ApIcon name={item.icon} size={15} />
                    </span>
                    <div className="ap-kpi-text">
                      <span className="ap-kpi-value">
                        {item.value}
                        <em className={`ap-badge is-${item.trend}`}>{item.delta}</em>
                      </span>
                      <span className="ap-kpi-label">{item.label}</span>
                    </div>
                  </div>
                  <div className="ap-kpi-foot">
                    查看详情
                    <ApIcon name="arrowRight" size={14} />
                  </div>
                </div>
              ))}
            </div>

            <div className="ap-row2">
              <div className="ap-card ap-chart-card">
                <div className="ap-card-head">
                  <h4 className="ap-card-title">课时完成趋势</h4>
                  <span className="ap-select is-sm">
                    近 12 个月
                    <ApIcon name="chevronDown" size={13} />
                  </span>
                </div>
                <div className="ap-chart-summary">
                  <span className="ap-figure">8,435 学时</span>
                  <em className="ap-badge is-up">+3.2%</em>
                  <span className="ap-legend">
                    <i className="ap-dot is-primary" />
                    完成课时
                  </span>
                </div>
                <div className="ap-chart">
                  <div className="ap-chart-y">
                    <span>1,200</span>
                    <span>900</span>
                    <span>600</span>
                    <span>300</span>
                    <span>0</span>
                  </div>
                  <div className="ap-chart-plot">
                    <svg viewBox="0 0 640 168" preserveAspectRatio="none" aria-hidden="true">
                      <defs>
                        <linearGradient id="apArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--color-primary-solid)" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="var(--color-primary-solid)" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <g className="ap-grid">
                        <line x1="0" y1="0" x2="640" y2="0" />
                        <line x1="0" y1="42" x2="640" y2="42" />
                        <line x1="0" y1="84" x2="640" y2="84" />
                        <line x1="0" y1="126" x2="640" y2="126" />
                        <line x1="0" y1="167" x2="640" y2="167" />
                      </g>
                      <rect className="ap-band" x="253" y="0" width="86" height="168" />
                      <path className="ap-area" d={CHART.area} fill="url(#apArea)" />
                      <path className="ap-line" d={CHART.line} />
                      <circle className="ap-marker" cx={MARKER[0]} cy={MARKER[1]} r="3.6" />
                    </svg>
                    <div className="ap-tooltip" style={{ left: `${MARKER_LEFT}%` }}>
                      <span className="ap-tooltip-range">3–4 月</span>
                      <span className="ap-tooltip-row">
                        完成课时 <b>1,248 学时</b>
                      </span>
                    </div>
                    <div className="ap-chart-x">
                      {MONTHS.map((month) => (
                        <span key={month}>{month}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="ap-card ap-donut-card">
                <div className="ap-card-head">
                  <h4 className="ap-card-title">学时达标率</h4>
                  <span className="ap-iconbtn is-sm">
                    <ApIcon name="more" size={15} />
                  </span>
                </div>
                <div className="ap-chart-summary">
                  <span className="ap-figure">1,286 人</span>
                  <em className="ap-badge is-up">+4.9%</em>
                </div>
                <div className="ap-donut-wrap">
                  <svg viewBox="0 0 140 140" className="ap-donut" aria-hidden="true">
                    <circle className="ap-donut-track" cx="70" cy="70" r="54" />
                    <circle className="ap-donut-seg is-primary" cx="70" cy="70" r="54" strokeDasharray="296 340" />
                    <circle className="ap-donut-seg is-success" cx="70" cy="70" r="54" strokeDasharray="24 340" strokeDashoffset="-300" />
                    <circle className="ap-donut-seg is-warning" cx="70" cy="70" r="54" strokeDasharray="12 340" strokeDashoffset="-328" />
                  </svg>
                  <div className="ap-donut-center">
                    <span className="ap-donut-value">88%</span>
                    <span className="ap-donut-label">达标率</span>
                  </div>
                </div>
                <div className="ap-legend-row">
                  <span className="ap-legend">
                    <i className="ap-dot is-primary" />
                    已达标
                  </span>
                  <span className="ap-legend">
                    <i className="ap-dot is-success" />
                    提前完成
                  </span>
                  <span className="ap-legend">
                    <i className="ap-dot is-warning" />
                    学时不足
                  </span>
                </div>
              </div>
            </div>

            <div className="ap-card ap-payments">
              <div className="ap-payments-head">
                <div>
                  <h4 className="ap-card-title">培训记录</h4>
                  <p className="ap-payments-sub">本月已归档 19 期培训班，共 1,286 人次。</p>
                </div>
                <div className="ap-payments-actions">
                  <span className="ap-search is-inline">
                    <ApIcon name="search" size={14} />
                    <span className="ap-search-placeholder">搜索学员或企业</span>
                  </span>
                  <span className="ap-ghost-btn">
                    筛选
                    <ApIcon name="filter" size={14} />
                  </span>
                  <span className="ap-ghost-btn">
                    <ApIcon name="calendar" size={14} />
                    本月
                    <ApIcon name="chevronDown" size={13} />
                  </span>
                </div>
              </div>
              <table className="ap-table">
                <thead>
                  <tr>
                    <th className="ap-check">
                      <span className="ap-checkbox" />
                    </th>
                    <th>学员姓名</th>
                    <th>所属企业</th>
                    <th>培训类型</th>
                    <th>已修课时</th>
                    <th className="ap-right">完成率</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  {TRAINING_ROWS.map((row) => (
                    <tr key={row.name}>
                      <td className="ap-check">
                        <span className="ap-checkbox" />
                      </td>
                      <td className="ap-strong">{row.name}</td>
                      <td className="ap-muted">{row.company}</td>
                      <td>{row.type}</td>
                      <td className="mono">{row.hours}</td>
                      <td className="ap-right ap-strong">{row.rate}</td>
                      <td>
                        <span className={`ap-pill is-${row.tone}`}>{row.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
