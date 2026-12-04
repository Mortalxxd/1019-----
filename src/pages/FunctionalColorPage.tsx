import { ColorScaleGrid } from '../components/ColorScale'
import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import type { FunctionalColor } from '../data/colors'
import { functionalColors } from '../data/colors'

const KEY_STEPS = [3, 6, 9, 10, 11]

const CHART_TOKENS = [
  { token: '--chart-1' },
  { token: '--chart-2' },
  { token: '--chart-3' },
  { token: '--chart-4' },
  { token: '--chart-5' },
  { token: '--chart-6' },
  { token: '--chart-7' },
  { token: '--chart-8' },
]

const NOTES = [
  '功能色只表达状态，不承担品牌强调，主要操作仍使用品牌主题色。',
  '同一页面内不要同时出现多种高饱和功能色，避免状态信号互相干扰。',
  '成功、警告、危险必须配合图标或文字说明，不能只依赖颜色区分。',
  '浅色状态背景使用 3 阶，图标与文字使用 11 阶，确保信息可读。',
  '危险色仅用于错误与高风险操作，不要用于普通删除入口的默认状态。',
]

const STATUS_DEMOS = [
  {
    key: 'success',
    label: '成功',
    text: '线路数据已同步完成。',
    tag: '已完成',
  },
  {
    key: 'warning',
    label: '警告',
    text: '3 条线路的运营资质将在 7 天后到期。',
    tag: '临期提醒',
  },
  {
    key: 'danger',
    label: '危险',
    text: '车辆调度失败，请检查司机排班信息。',
    tag: '调度失败',
  },
]

function FunctionalScaleBlock({ item }: { item: FunctionalColor }) {
  return (
    <div className="functional-scale">
      <div className="functional-scale-head">
        <span className="functional-dot" style={{ background: item.hex }} aria-hidden="true" />
        <div>
          <h2 className="section-title">{item.name} 12 阶</h2>
          <p className="section-desc">
            基准色 <span className="mono">{item.hex}</span> 位于第 9 阶，用于{item.usage}。
          </p>
        </div>
      </div>
      <ColorScaleGrid items={item.scale} badgeStep={9} badgeText={item.name} />
      <SpecTable
        head={['关键色阶', '颜色值', '用途']}
        cellClass={['mono td-step', undefined, undefined]}
        minWidth={560}
        rows={item.scale
          .filter((step) => KEY_STEPS.includes(step.step))
          .map((step) => ({
            key: String(step.step),
            cells: [
              String(step.step).padStart(2, '0'),
              <span className="table-color" key={`${step.step}-hex`}>
                <span className="table-swatch" style={{ background: step.hex }} />
                <span className="mono">{step.hex}</span>
              </span>,
              step.usage,
            ],
          }))}
      />
    </div>
  )
}

export default function FunctionalColorPage() {
  return (
    <div className="page">
      <PageHeader
        title="功能色"
        description="成功、警告、危险三色，用来表达状态与风险。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">功能色总览</h2>
          <p className="section-desc">
            三种功能色各自独立成 12 阶体系，第 9 阶为基准色，语义与使用场景互不替代。
          </p>
        </div>
        <div className="functional-overview">
          {functionalColors.map((item) => (
            <div className={`functional-overview-card is-${item.key}`} key={item.key}>
              <span className="functional-overview-bar" style={{ background: item.hex }} />
              <div className="functional-overview-body">
                <div className="functional-overview-head">
                  <h3 className="functional-overview-name">{item.name}</h3>
                  <span className="mono functional-overview-hex">{item.hex}</span>
                </div>
                <p className="functional-overview-usage">{item.usage}</p>
                <p className="functional-overview-desc">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        {functionalColors.map((item, index) => (
          <div className={index > 0 ? 'functional-scale-divider' : undefined} key={item.key}>
            <FunctionalScaleBlock item={item} />
          </div>
        ))}
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">状态展示</h2>
          <p className="section-desc">
            浅色背景搭配 11 阶文字，是功能色在提示条与标签中的常见组合。
          </p>
        </div>
        <div className="status-demo-grid">
          {STATUS_DEMOS.map((demo) => {
            const color = functionalColors.find((item) => item.key === demo.key)
            if (!color) return null
            return (
              <div className={`status-demo is-${demo.key}`} key={demo.key}>
                <span className="status-demo-label">{demo.label}</span>
                <div className="status-demo-alert">
                  <span className="status-demo-dot" style={{ background: color.hex }} aria-hidden="true" />
                  {demo.text}
                </div>
                <div className="status-demo-tags">
                  <span className="status-tag" style={{ background: color.scale[2].hex, color: color.scale[10].hex }}>
                    {demo.tag}
                  </span>
                  <span
                    className="status-tag status-tag-solid"
                    style={{ background: color.hex }}
                  >
                    {demo.label}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">图表色阶</h2>
          <p className="section-desc">
            多序列图表最多使用 8 个颜色，依次取用 <code className="mono">--chart-1</code> 至{' '}
            <code className="mono">--chart-8</code>。色值全部来自既有标签实色，暗色主题下自动重映射，不需要另配一套。
          </p>
        </div>
        <div className="chart-swatches">
          {CHART_TOKENS.map((item) => (
            <div className="chart-swatch" key={item.token}>
              <span className="chart-swatch-block" style={{ background: `var(${item.token})` }} aria-hidden="true" />
              <span className="mono chart-swatch-name">{item.token}</span>
            </div>
          ))}
        </div>
        <div className="demo-stack chart-demo">
          <div className="chart-bars" aria-hidden="true">
            {[62, 88, 46, 74, 38, 56, 30, 20].map((height, index) => (
              <span
                className="chart-bar"
                key={height}
                style={{ height: `${height}%`, background: `var(--chart-${index + 1})` }}
              />
            ))}
          </div>
          <p className="demo-note">
            序列顺序固定：主指标取 <code className="mono">--chart-1</code>，超过 8 个类目时把长尾合并为「其他」，使用{' '}
            <code className="mono">--chart-8</code>。
          </p>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">功能色传达的是状态判断，误用会直接影响用户对结果的判断。</p>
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
