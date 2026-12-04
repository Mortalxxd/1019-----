import Icon from '../icons'
import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import {
  backgroundTokens,
  borderColorTokens,
  dangerSemanticTokens,
  fillTokens,
  primarySemanticTokens,
  successSemanticTokens,
  textTokens,
} from '../data/variables'

interface BaseMetric {
  icon: string
  tone: string
  label: string
  value: string
  sub: string
}

const BASE_METRICS: BaseMetric[] = [
  { icon: 'order', tone: 'is-primary', label: '今日运单', value: '12,860', sub: '较昨日新增 486 单' },
  { icon: 'truck', tone: 'is-success', label: '在途车辆', value: '3,472', sub: '实时定位 3,401 辆' },
  { icon: 'driver', tone: 'is-neutral', label: '在线司机', value: '8,204', sub: '本月新增 316 人' },
  { icon: 'warehouse', tone: 'is-warning', label: '待装货场站', value: '186', sub: '平均等待 42 分钟' },
  { icon: 'alert', tone: 'is-danger', label: '异常工单', value: '486', sub: '其中超期 32 单' },
]

const TREND_METRICS = [
  { label: '运输收入', value: '¥1,254,600', delta: '20.92%', up: true },
  { label: '新增客户', value: '242', delta: '14.30%', up: true },
  { label: '完成运单', value: '8,642', delta: '6.08%', up: false },
  { label: '平均运价', value: '¥3,286', delta: '9.61%', up: true },
  { label: '取消运单', value: '128', delta: '12.40%', up: false },
]

const COMPARE_METRICS = [
  { label: '本月运输收入', value: '¥23,090.00', compare: '对比去年同期（¥19,340.00）' },
  { label: '本月采购成本', value: '¥14,850.00', compare: '对比去年同期（¥17,580.00）' },
  { label: '本月净利', value: '¥8,240.00', compare: '对比去年同期（¥7,120.00）' },
  { label: '本月总里程', value: '1,284,300', compare: '公里 · 去年同期 1,196,800' },
  { label: '本月总油耗', value: '386,200', compare: '升 · 去年同期 372,400' },
]

const SPLIT_METRICS = [
  {
    title: '运单概览',
    tag: '近 7 日',
    stats: [
      { label: '浏览总量', value: '108,124' },
      { label: '运单总量', value: '6,971' },
      { label: '客户推荐', value: '782' },
      { label: '平均时长', value: '42 分' },
    ],
  },
  {
    title: '客户概览',
    tag: '近 7 日',
    stats: [
      { label: '新增客户', value: '1,264' },
      { label: '活跃客户', value: '8,204' },
      { label: '复购客户', value: '3,146' },
      { label: '流失客户', value: '128' },
    ],
  },
  {
    title: '车辆概览',
    tag: '近 7 日',
    stats: [
      { label: '在途车辆', value: '3,472' },
      { label: '空闲车辆', value: '986' },
      { label: '维修车辆', value: '74' },
      { label: '在线率', value: '74%' },
    ],
  },
  {
    title: '收支概览',
    tag: '近 7 日 · 元',
    stats: [
      { label: '运输收入', value: '86,420' },
      { label: '附加收入', value: '12,860' },
      { label: '理赔支出', value: '3,240' },
      { label: '净收入', value: '73,560' },
    ],
  },
  {
    title: '服务概览',
    tag: '近 7 日',
    stats: [
      { label: '准时率', value: '92.4%' },
      { label: '投诉量', value: '46' },
      { label: '好评量', value: '1,286' },
      { label: '满意度', value: '4.8' },
    ],
  },
]

const RING_METRICS = [
  { label: '车辆装载率', percent: 80, tone: 'is-primary', value: '8,210 车', caption: '目标 85%' },
  { label: '准时交付率', percent: 92, tone: 'is-success', value: '8,642 单', caption: '目标 90%' },
  { label: '异常闭环率', percent: 68, tone: 'is-warning', value: '486 单', caption: '目标 80%' },
  { label: '超期订单率', percent: 12, tone: 'is-danger', value: '128 单', caption: '上限 10%' },
  { label: '车辆在线率', percent: 74, tone: 'is-neutral', value: '3,472 辆', caption: '目标 80%' },
]

const SPARK_METRICS = [
  { label: '近 7 日运单量', value: '8,642', delta: '6.20%', up: true, path: 'M0 27 16 21 33 25 50 14 66 18 83 9 100 12' },
  { label: '近 7 日运输收入', value: '¥1,254,600', delta: '20.92%', up: true, path: 'M0 30 16 24 33 27 50 18 66 11 83 14 100 5' },
  { label: '近 7 日新增客户', value: '242', delta: '14.30%', up: true, path: 'M0 28 16 28 33 22 50 24 66 15 83 16 100 8' },
  { label: '近 7 日总里程', value: '128,430', delta: '2.40%', up: false, path: 'M0 10 16 15 33 12 50 20 66 17 83 25 100 28' },
  { label: '近 7 日总油耗', value: '38,620', delta: '3.10%', up: false, path: 'M0 8 16 13 33 18 50 15 66 22 83 24 100 30' },
]

const EMPHASIS_METRICS = [
  { label: '今日运输收入', value: '¥86,420', sub: '环比 +12.80%', bars: [32, 48, 38, 56, 44, 68, 52, 86] },
  { label: '今日完成运单', value: '1,286', sub: '环比 +8.40%', bars: [40, 34, 52, 46, 62, 50, 74, 92] },
  { label: '今日在线车辆', value: '742', sub: '环比 +3.20%', bars: [28, 42, 36, 54, 48, 60, 66, 80] },
  { label: '今日新增客户', value: '96', sub: '环比 +16.50%', bars: [24, 38, 32, 44, 58, 52, 70, 88] },
  { label: '今日异常工单', value: '12', sub: '环比 -4.60%', bars: [56, 48, 62, 44, 50, 38, 34, 26] },
]

const STATE_CARDS = [
  { key: 'default', name: '默认', value: '12,860', sub: '今日运单' },
  { key: 'hover', name: '悬停', value: '12,860', sub: '今日运单', className: 'is-hover' },
  { key: 'selected', name: '选中', value: '12,860', sub: '今日运单', className: 'is-selected' },
  { key: 'loading', name: '加载中', loading: true },
  { key: 'empty', name: '暂无数据', empty: true },
]

const SIZE_ROWS = [
  { item: '一行卡片数', spec: '5', usage: '容器宽度 1120px 时单卡约 193px，不足时按 3 / 2 / 1 列降级' },
  { item: '卡片间距', spec: '16px', usage: '与页面栅格间距保持一致' },
  { item: '卡片内边距', spec: '16px', usage: '各类卡片统一，不因内容多少调整' },
  { item: '卡片圆角', spec: '8px', usage: '与外层卡片、弹窗保持一致' },
  { item: '图标容器', spec: '28 × 28px', usage: '圆角 6px，使用浅色语义背景' },
  { item: '数值字号', spec: '20px / 600', usage: '对比卡与迷你图表卡降为 18px，环形卡降为 16px' },
  { item: '标签与说明', spec: '14px', usage: '标签文字 3，说明文字 3，不与数值争层级' },
  { item: '环形图', spec: '48 × 48px', usage: '线宽 5px，中心展示百分比' },
  { item: '迷你图表', spec: '高 36px', usage: '面积折线或 8 根柱状，不展示坐标轴' },
]

const TOKEN_ROWS = [
  { token: 'color-bg-white', usage: '卡片背景' },
  { token: 'color-border-1', usage: '卡片描边（边框族最弱一档）' },
  { token: 'color-text-1', usage: '数值' },
  { token: 'color-text-3', usage: '标签、说明与对比文案' },
  { token: 'color-text-4', usage: '无数据占位符' },
  { token: 'color-primary-bg', usage: '图标浅底' },
  { token: 'color-primary-solid', usage: '环形进度、趋势线与强调卡底色' },
  { token: 'color-success-bg', usage: '上涨徽标背景' },
  { token: 'color-success-text', usage: '上涨徽标文字' },
  { token: 'color-danger-bg', usage: '下跌徽标背景' },
  { token: 'color-danger-text', usage: '下跌徽标文字' },
  { token: 'color-fill-2', usage: '加载骨架、环形轨道' },
]

const NOTES = [
  '一行固定 5 个卡片，间距 16px；容器不足时整行降级为 3 / 2 / 1 列，不压缩单个卡片的字号与内边距。',
  '一张卡片只表达一个指标，标签不超过 8 个汉字；数值使用千分位，金额带币种符号，比率带百分号。',
  '数值使用等宽数字，保证同一行卡片的数值位数与小数点纵向对齐。',
  '涨跌徽标只表达数值方向：上升用绿色、下降用红色；业务好坏在说明文案中表达，不通过改色表达。',
  '卡片不可点击时不做悬停反馈；可跳转时悬停只改变边框并上浮 2px，同屏只保留一层阴影。',
  '强调卡一屏最多 1–2 张，仅用于当期最关键指标，整行使用会失去强调意义。',
  '迷你图表只表达趋势形状，不承担精确读数；需要对比具体数值时改用图表或表格。',
  '加载中保留卡片尺寸并展示骨架，避免布局跳动；无数据时数值位置显示「—」并说明原因，不隐藏整张卡片。',
]

const ALL_TOKENS = [
  ...backgroundTokens,
  ...fillTokens,
  ...textTokens,
  ...borderColorTokens,
  ...primarySemanticTokens,
  ...successSemanticTokens,
  ...dangerSemanticTokens,
]

const RING_RADIUS = 24
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function tokenValue(token: string): string {  return ALL_TOKENS.find((item) => item.token === token)?.value ?? ''
}

function CardIcon({ name }: { name: string }) {
  return <Icon name={name} size={24} />
}

function DeltaBadge({ up, delta }: { up: boolean; delta: string }) {
  return (
    <span className={`dsc-badge ${up ? 'is-up' : 'is-down'}`}>
      <Icon name={up ? 'arrow-up' : 'arrow-down'} size={12} /> {delta}
    </span>
  )
}

export default function DataCardPage() {
  return (
    <div className="page">
      <PageHeader
        title="数据卡片"
        description="把关键指标压缩成可快速扫读的单元，用于工作台与数据看板。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础指标卡</h2>
          <p className="section-desc">
            图标 + 标签 + 数值，一张卡片只承载一个核心指标。图标统一 28px 放在右上角，用浅色语义底区分业务域，数值是唯一视觉重心。
          </p>
        </div>
        <div className="demo-panel">
          <div className="dsc-row">
            {BASE_METRICS.map((metric) => (
              <article className="dsc" key={metric.label}>
                <div className="dsc-head">
                  <span className="dsc-label">{metric.label}</span>
                  <span className={`dsc-icon ${metric.tone}`}>
                    <CardIcon name={metric.icon} />
                  </span>
                </div>
                <span className="dsc-value">{metric.value}</span>
                <span className="dsc-sub">{metric.sub}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">趋势指标卡</h2>
          <p className="section-desc">
            在数值下方补充同环比徽标。徽标颜色只跟随数值方向，上升用成功色、下降用危险色，避免同一行出现过多强调色。
          </p>
        </div>
        <div className="demo-panel">
          <div className="dsc-row">
            {TREND_METRICS.map((metric) => (
              <article className="dsc" key={metric.label}>
                <span className="dsc-label">{metric.label}</span>
                <span className="dsc-value">{metric.value}</span>
                <div className="dsc-meta">
                  <DeltaBadge up={metric.up} delta={metric.delta} />
                  <span className="dsc-sub">较上月</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">对比指标卡</h2>
          <p className="section-desc">
            数值下方固定一行对比说明，用于同比、预算达成或目标差额。对比对象写在括号内，单位放在说明开头，保证数值本身干净可读。
          </p>
        </div>
        <div className="demo-panel">
          <div className="dsc-row">
            {COMPARE_METRICS.map((metric) => (
              <article className="dsc" key={metric.label}>
                <span className="dsc-label">{metric.label}</span>
                <span className="dsc-value is-sm">{metric.value}</span>
                <span className="dsc-sub">{metric.compare}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">明细统计卡</h2>
          <p className="section-desc">
            同一主题的多个指标收纳在一张卡片内，用分隔线分成 4 行明细，数值右对齐。适合在概览卡旁补充明细，不再叠加图标与徽标。
          </p>
        </div>
        <div className="demo-panel">
          <div className="dsc-row">
            {SPLIT_METRICS.map((metric) => (
              <article className="dsc" key={metric.title}>
                <div className="dsc-split-head">
                  <span className="dsc-label">{metric.title}</span>
                  <span className="dsc-split-tag">{metric.tag}</span>
                </div>
                <div className="dsc-split-list">
                  {metric.stats.map((stat) => (
                    <span className="dsc-split-row" key={stat.label}>
                      <span className="dsc-split-name">{stat.label}</span>
                      <span className="dsc-split-value">{stat.value}</span>
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">环形进度卡</h2>
          <p className="section-desc">
            环形进度表达达成率或占比，中心显示百分比，右侧保留标签、实际数值与目标。进度色只使用语义色，同一行不出现两种以上强调色。
          </p>
        </div>
        <div className="demo-panel">
          <div className="dsc-row">
            {RING_METRICS.map((metric) => (
              <article className="dsc" key={metric.label}>
                <span className="dsc-label">{metric.label}</span>
                <div className="dsc-ring-row">
                  <span className="dsc-ring">
                    <svg viewBox="0 0 60 60" aria-hidden="true">
                      <circle className="dsc-ring-track" cx="30" cy="30" r={RING_RADIUS} fill="none" strokeWidth="5" />
                      <circle
                        className={`dsc-ring-fill ${metric.tone}`}
                        cx="30"
                        cy="30"
                        r={RING_RADIUS}
                        fill="none"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeDasharray={`${(metric.percent / 100) * RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
                      />
                    </svg>
                    <span className="dsc-ring-text">{metric.percent}%</span>
                  </span>
                  <span className="dsc-ring-info">
                    <span className="dsc-value is-sm">{metric.value}</span>
                    <span className="dsc-sub">{metric.caption}</span>
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">迷你图表卡</h2>
          <p className="section-desc">
            数值加一条面积折线，仅表达近 7 日的走势形状，不展示坐标轴与刻度。需要精确读数时使用图表组件，不放大这张卡片。
          </p>
        </div>
        <div className="demo-panel">
          <div className="dsc-row">
            {SPARK_METRICS.map((metric) => (
              <article className="dsc" key={metric.label}>
                <span className="dsc-label">{metric.label}</span>
                <span className="dsc-value is-sm">{metric.value}</span>
                <div className="dsc-meta">
                  <DeltaBadge up={metric.up} delta={metric.delta} />
                  <span className="dsc-sub">较上周</span>
                </div>
                <svg className="dsc-spark" viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true">
                  <path className="dsc-spark-area" d={`${metric.path} L100 36 L0 36 Z`} />
                  <path className="dsc-spark-line" d={metric.path} vectorEffect="non-scaling-stroke" />
                </svg>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">强调指标卡</h2>
          <p className="section-desc">
            使用品牌实色底承载当期最关键指标，文字与图表统一转为白色。一屏最多 1–2 张，整行使用会让强调失效。
          </p>
        </div>
        <div className="demo-panel">
          <div className="dsc-row">
            {EMPHASIS_METRICS.map((metric) => (
              <article className="dsc is-emphasis" key={metric.label}>
                <span className="dsc-label">{metric.label}</span>
                <span className="dsc-value">{metric.value}</span>
                <span className="dsc-sub">{metric.sub}</span>
                <span className="dsc-bars" aria-hidden="true">
                  {metric.bars.map((height, index) => (
                    <span
                      key={`${metric.label}-${index}`}
                      className={`dsc-bar${index === metric.bars.length - 1 ? ' is-active' : ''}`}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">卡片状态</h2>
          <p className="section-desc">
            默认态不加阴影；悬停只在可跳转时出现；选中使用主题色第 2 阶背景；加载与无数据都必须保留卡片尺寸。
          </p>
        </div>
        <div className="demo-panel">
          <div className="dsc-row">
            {STATE_CARDS.map((card) => (
              <article className={`dsc${card.className ? ` ${card.className}` : ''}`} key={card.key}>
                <span className="dsc-label">{card.name}</span>
                {card.loading ? (
                  <span className="dsc-skeleton" aria-hidden="true">
                    <span className="dsc-skeleton-line is-lg" />
                    <span className="dsc-skeleton-line is-sm" />
                  </span>
                ) : card.empty ? (
                  <>
                    <span className="dsc-value is-empty">—</span>
                    <span className="dsc-sub">暂无数据 · 数据同步中</span>
                  </>
                ) : (
                  <>
                    <span className="dsc-value">{card.value}</span>
                    <span className="dsc-sub">{card.sub}</span>
                  </>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">尺寸与结构</h2>
          <p className="section-desc">单卡尺寸由一行 5 列与 16px 间距推导，所有类型共用同一套内边距、圆角与字号层级。</p>
        </div>
        <SpecTable
          head={['项目', '规格', '说明']}
          cellClass={['td-strong', 'td-strong mono', 'td-muted']}
          rows={SIZE_ROWS.map((row) => ({
            key: row.item,
            cells: [row.item, row.spec, row.usage],
          }))}
        />
        <p className="section-footnote">容器可用宽度 1120px 时，单卡宽度约 193px；上表尺寸均按该宽度校验。</p>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">颜色变量</h2>
          <p className="section-desc">卡片配色全部引用语义变量，不直接使用色阶编号或独立色值。</p>
        </div>
        <SpecTable
          head={['变量名', '色值', '卡片中的用途']}
          cellClass={['mono td-strong', undefined, 'td-muted']}
          rows={TOKEN_ROWS.map((row) => {
            const value = tokenValue(row.token)
            return {
              key: row.token,
              cells: [
                row.token,
                <span className="table-color" key={value}>
                  <span className="table-swatch" style={{ background: value }} aria-hidden="true" />
                  <span className="mono">{value}</span>
                </span>,
                row.usage,
              ],
            }
          })}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">数据卡片的密度高于普通卡片，规则越统一，扫读成本越低。</p>
        </div>
        <ul className="note-list">
          {NOTES.map((note) => (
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
