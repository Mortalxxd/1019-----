import { useId } from 'react'
import BrandLogo from '../BrandLogo'
import PreviewIcon from './previewIcons'

const RAIL = [
  { icon: 'home', label: '首页', active: true },
  { icon: 'users', label: '学员' },
  { icon: 'book', label: '课程' },
  { icon: 'graduation', label: '培训' },
  { icon: 'exam', label: '考试' },
  { icon: 'clock', label: '学时' },
  { icon: 'trendUp', label: '报表' },
  { icon: 'chat', label: '消息' },
  { icon: 'sliders', label: '设置' },
]

const SUB_NAV = [
  {
    group: '培训运营',
    items: [
      { label: '概览', active: true },
      { label: '班级运营' },
      { label: '课程运营' },
      { label: '学员运营' },
    ],
  },
  {
    group: '企业管理',
    items: [{ label: '企业客户' }, { label: '考试运营' }, { label: '学时台账' }, { label: '证书管理' }],
  },
  {
    group: '分析工具',
    items: [{ label: '数据看板' }, { label: '消息任务' }, { label: '违章预警' }],
  },
]

const TOP_ACTIONS = [
  { icon: 'chat', label: '消息', badge: 2 },
  { icon: 'help', label: '帮助' },
  { icon: 'doc', label: '反馈' },
  { icon: 'download', label: '下载' },
]

const HERO_STATS = [
  { label: '视频观看', value: '16,986' },
  { label: '新学员', value: '13,092' },
  { label: '结业通过', value: '12,930' },
]

const FIGURES = [
  { label: '待复训学员', value: '12,831', foot: [['日增', '2.09%'], ['环比', '12.6%']], tone: 'warning' },
  { label: '在册企业', value: '1,286', foot: [['月增', '1.28%'], ['覆盖', '86.4%']], tone: 'primary' },
  { label: '老学员总数', value: '8,431', foot: [['日增', '1.62%'], ['复训', '32.8%']], tone: 'success' },
  { label: '企业管理员', value: '2,930', foot: [['日增', '0.42%'], ['活跃', '68.2%']], tone: 'purple' },
]

const ACT_METRICS = [
  { label: '企业学习活跃', value: '38.2%', desc: '超过同行优质企业 50%', trend: 'up' },
  { label: '学员复训活跃', value: '27.3%', desc: '超过同行优质企业 40%', trend: 'up' },
  { label: '课程内容活跃', value: '18.7%', desc: '低于同行优质企业 26%', trend: 'down' },
]

const PLANS = [
  { title: '提升企业学习活跃', rate: '25.62%', tip: '提升量 30% 可得 ★★' },
  { title: '提升学员复训活跃', rate: '40.84%', tip: '提升量 40% 可得 ★★' },
  { title: '提升课程完课率', rate: '26.86%', tip: '提升量 60% 可得 ★★' },
]

const STRATEGIES = ['提升学员、管理员与企业的月环比增速', '拓展安全培训场景带来的活跃学员', '增加学员、管理员与企业的用户规模']

const TOOLS = [
  { icon: 'bell', label: '开班通知', tone: 'blue' },
  { icon: 'gift', label: '学时提醒', tone: 'orange' },
  { icon: 'crown', label: '复训礼包', tone: 'red' },
  { icon: 'book', label: '课程推荐', tone: 'purple' },
  { icon: 'alert', label: '违章预警', tone: 'cyan' },
  { icon: 'award', label: '结业证书', tone: 'green' },
]

const SPARK_SMALL = [26, 34, 28, 41, 36, 49, 44, 58]
const SPARK_BOOST = [18, 26, 22, 34, 30, 44, 52, 62, 56, 70, 66, 78]

/**
 * 迷你趋势图：Catmull-Rom 转贝塞尔做平滑曲线，带面积渐变与最高点标记，
 * 颜色由外层 tone 类（currentColor）决定。
 */
function Spark({ points, tone, className }: { points: number[]; tone: string; className: string }) {
  const gradientId = `wbSpark${useId().replace(/[:]/g, '')}`
  const width = 120
  const height = 34
  const pad = 5
  const max = Math.max(...points)
  const min = Math.min(...points)
  const span = max - min || 1
  const coords = points.map((point, index) => {
    const x = (index / (points.length - 1)) * width
    const y = height - pad - ((point - min) / span) * (height - pad * 2)
    return [x, y] as const
  })
  let line = `M${coords[0][0].toFixed(1)},${coords[0][1].toFixed(1)}`
  for (let i = 0; i < coords.length - 1; i += 1) {
    const p0 = coords[i - 1] ?? coords[i]
    const p1 = coords[i]
    const p2 = coords[i + 1]
    const p3 = coords[i + 2] ?? p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    line += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  /** 标记点放在峰值上，和参考图一致 */
  const peakIndex = points.indexOf(max)
  const peak = coords[peakIndex]
  return (
    <span className={`wb-spark-wrap is-${tone}${className ? ` ${className}` : ''}`}>
      <svg className="wb-spark" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.3" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="wb-spark-area" d={`${line} L${width},${height} L0,${height} Z`} fill={`url(#${gradientId})`} />
        <path className="wb-spark-line" d={line} />
      </svg>
      <i
        className="wb-spark-marker"
        style={{
          left: `${((peakIndex / (points.length - 1)) * 100).toFixed(2)}%`,
          top: `${((peak[1] / height) * 100).toFixed(2)}%`,
        }}
      />
    </span>
  )
}

export default function TrainingWorkbench() {
  return (
    <div className="wb-canvas">
      <aside className="wb-rail">
        <span className="wb-logo">
          <BrandLogo size={22} />
        </span>
        <nav className="wb-rail-nav">
          {RAIL.map((item) => (
            <span className={`wb-rail-item${item.active ? ' is-active' : ''}`} key={item.label}>
              <PreviewIcon name={item.icon} size={20} />
              {item.label}
            </span>
          ))}
        </nav>
      </aside>

      <div className="wb-right">
        <header className="wb-top">
          <span className="wb-quick">
            <PreviewIcon name="search" size={15} />
            常用功能快速直达
          </span>
          <div className="wb-top-right">
            {TOP_ACTIONS.map((action) => (
              <span className="wb-top-btn" key={action.label}>
                <span className="wb-top-icon">
                  <PreviewIcon name={action.icon} size={17} />
                  {action.badge ? <i className="wb-top-badge">{action.badge}</i> : null}
                </span>
                {action.label}
              </span>
            ))}
            <span className="wb-user">
              <span className="wb-avatar">张</span>
              <span className="wb-user-text">
                <b>交通帮运输集团</b>
                <em>张明 · 培训主管</em>
              </span>
              <PreviewIcon name="chevronDown" size={12} />
            </span>
          </div>
        </header>

        <div className="wb-panel">
          <aside className="wb-sub">
            {SUB_NAV.map((group) => (
              <div className="wb-sub-group" key={group.group}>
                <span className="wb-sub-title">{group.group}</span>
                {group.items.map((item) => (
                  <span className={`wb-sub-item${item.active ? ' is-active' : ''}`} key={item.label}>
                    {item.label}
                  </span>
                ))}
              </div>
            ))}
          </aside>

          <main className="wb-main">
          <div className="wb-main-head">
            <div>
              <h3 className="wb-main-title">培训运营概览</h3>
              <p className="wb-main-desc">今天实时更新的培训数据反馈，更多数据请至 培训分析 查看</p>
            </div>
            <span className="wb-head-date">数据截止 2026-10-30 09:00</span>
          </div>

          <div className="wb-hero">
            <div className="wb-hero-main">
              <span className="wb-hero-more">
                <PreviewIcon name="menu" size={14} />
              </span>
              <span className="wb-hero-label">
                课程学习人次
                <PreviewIcon name="help" size={13} />
              </span>
              <strong className="wb-hero-value">38,892</strong>
              <span className="wb-hero-compare">昨日全天 全平台 27,987 人次</span>
              <div className="wb-hero-stats">
                {HERO_STATS.map((stat) => (
                  <span className="wb-hero-stat" key={stat.label}>
                    <em>{stat.label}</em>
                    <b>{stat.value}</b>
                  </span>
                ))}
              </div>
            </div>

            <div className="wb-hero-card">
              <span className="wb-hero-card-label">
                新增学员
                <PreviewIcon name="help" size={13} />
              </span>
              <strong className="wb-hero-card-value">7,086</strong>
              <span className="wb-hero-card-tip">今日报名 · 持续增长中</span>
              <Spark points={SPARK_SMALL} tone="primary" className="wb-spark-sm" />
            </div>

            <div className="wb-hero-card">
              <span className="wb-hero-card-label">
                回访学员
                <PreviewIcon name="help" size={13} />
              </span>
              <strong className="wb-hero-card-value">23,092</strong>
              <span className="wb-hero-card-tip">较上周 +22.09%</span>
              <Spark points={SPARK_SMALL} tone="primary" className="wb-spark-sm" />
            </div>

            <div className="wb-hero-card is-split">
              <div className="wb-hero-split-row">
                <span className="wb-hero-card-label">未完成学员</span>
                <strong className="wb-hero-card-value is-sm">2,930</strong>
              </div>
              <div className="wb-hero-split-row">
                <span className="wb-hero-card-label">学时达标</span>
                <strong className="wb-hero-card-value is-sm">3,092</strong>
              </div>
            </div>
          </div>

          <div className="wb-figures">
            {FIGURES.map((figure) => (
              <div className={`wb-figure is-${figure.tone}`} key={figure.label}>
                <span className="wb-figure-label">{figure.label}</span>
                <strong className="wb-figure-value">{figure.value}</strong>
                <span className="wb-figure-foot">
                  {figure.foot.map(([name, value]) => (
                    <em key={name}>
                      {name} <b>{value}</b>
                    </em>
                  ))}
                </span>
              </div>
            ))}
          </div>

          <section className="wb-block">
            <div className="wb-block-head">
              <div>
                <h4 className="wb-block-title">培训活跃度</h4>
                <p className="wb-block-desc">活跃度越高，平台给到的课程资源位越多，最多可获得 2 倍资源曝光</p>
              </div>
              <div className="wb-tabs">
                <span className="wb-tab">学习人气</span>
                <span className="wb-tab">高活跃</span>
                <span className="wb-tab is-active">
                  <PreviewIcon name="star" size={14} />
                  标杆企业奖励
                </span>
              </div>
            </div>

            <div className="wb-act">
              <div className="wb-act-main">
                <div className="wb-act-title">
                  <b>标杆企业</b>
                  <span className="wb-stars">
                    {[0, 1, 2, 3, 4].map((index) => (
                      <PreviewIcon name="star" size={13} key={index} />
                    ))}
                  </span>
                </div>
                <p className="wb-act-tip">本期统计时间 10.01 - 10.30，活跃度提升越多，可获得越多奖励</p>
                <div className="wb-act-metrics">
                  {ACT_METRICS.map((metric) => (
                    <div className="wb-act-metric" key={metric.label}>
                      <span className="wb-act-metric-label">
                        {metric.label}
                        <PreviewIcon name="help" size={13} />
                      </span>
                      <span className="wb-act-metric-row">
                        <strong className={`wb-act-metric-value is-${metric.trend}`}>{metric.value}</strong>
                        <span className="wb-act-metric-stars">
                          {[0, 1].map((index) => (
                            <PreviewIcon name="star" size={12} key={index} />
                          ))}
                        </span>
                      </span>
                      <span className="wb-act-metric-desc">{metric.desc}</span>
                    </div>
                  ))}
                </div>
                <span className="wb-link">查看活跃度提升攻略</span>
              </div>

              <div className="wb-act-tools">
                <div className="wb-card-head">
                  <h5 className="wb-card-title">工具奖励</h5>
                  <PreviewIcon name="help" size={13} />
                </div>
                <div className="wb-tool-row">
                  <span className="wb-tool-item">
                    <span className="wb-tool-icon is-blue">
                      <PreviewIcon name="bell" size={16} />
                    </span>
                    <span className="wb-tool-text">
                      <b>开班通知</b>
                      <em>未配置</em>
                    </span>
                  </span>
                  <span className="wb-tool-item">
                    <span className="wb-tool-icon is-orange">
                      <PreviewIcon name="gift" size={16} />
                    </span>
                    <span className="wb-tool-text">
                      <b>学时提醒</b>
                      <em>未配置</em>
                    </span>
                  </span>
                </div>
              </div>

              <div className="wb-act-boost">
                <div className="wb-card-head">
                  <h5 className="wb-card-title">
                    学员 · 老学员 · 管理员
                    <span className="wb-boost-tag">加速</span>
                  </h5>
                  <span className="wb-boost-status">曝光中</span>
                </div>
                <Spark points={SPARK_BOOST} tone="warning" className="wb-spark-boost" />
                <div className="wb-boost-foot">
                  <span className="wb-boost-label">当日学习次数</span>
                  <strong className="wb-boost-value">28,822</strong>
                  <span className="wb-boost-compare">较上周 +9,290</span>
                </div>
              </div>
            </div>
          </section>

          <section className="wb-block">
            <div className="wb-block-head">
              <div>
                <h4 className="wb-block-title">活跃提升计划</h4>
                <p className="wb-block-desc">数据更新时间：2026-10-30，可使用以下计划提升活跃度，自定义场景带来的提升也会统计在内</p>
              </div>
              <span className="wb-link">全部计划</span>
            </div>
            <div className="wb-plans">
              {PLANS.map((plan) => (
                <div className="wb-plan" key={plan.title}>
                  <div className="wb-plan-title">
                    {plan.title}
                    <span className="wb-plan-tag">NEW</span>
                  </div>
                  <span className="wb-plan-label">进班增幅</span>
                  <div className="wb-plan-row">
                    <strong className="wb-plan-value">{plan.rate}</strong>
                    <span className="wb-plan-tip">{plan.tip}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="wb-bottom">
            <div className="wb-bottom-card">
              <h5 className="wb-card-title">活跃解读</h5>
              <p className="wb-act-tip">活跃学员、管理员与企业访客的月环比增速，达到 30% 可得 ★★，可达 40% 可得 ★★★</p>
              <div className="wb-dist">
                <span className="wb-dist-label">建言分布</span>
                <span className="wb-dist-track">
                  <i style={{ width: '38%' }} />
                </span>
                <span className="wb-dist-value">38%</span>
              </div>
              <div className="wb-lock">
                <span className="wb-lock-icon">
                  <PreviewIcon name="key" size={14} />
                </span>
                即将开启
              </div>
            </div>

            <div className="wb-bottom-card">
              <div className="wb-card-head">
                <h5 className="wb-card-title">核心策略（3）</h5>
                <span className="wb-link">查看全部</span>
              </div>
              <ul className="wb-strategy">
                {STRATEGIES.map((strategy) => (
                  <li className="wb-strategy-item" key={strategy}>
                    <span className="wb-strategy-dot" />
                    <span className="wb-strategy-title">{strategy}</span>
                    <span className="wb-strategy-link">查看策略</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="wb-bottom-card">
              <div className="wb-card-head">
                <h5 className="wb-card-title">建议工具</h5>
                <span className="wb-link">更多工具</span>
              </div>
              <div className="wb-tools-grid">
                {TOOLS.map((tool) => (
                  <span className="wb-tools-item" key={tool.label}>
                    <span className={`wb-tools-icon is-${tool.tone}`}>
                      <PreviewIcon name={tool.icon} size={18} />
                    </span>
                    {tool.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </main>
        </div>
      </div>
    </div>
  )
}
