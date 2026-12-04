import CopyButton from '../components/CopyButton'
import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import TokenTable from '../components/TokenTable'
import { componentSizeTokens, layoutSizeTokens, lineHeightTokens, rowSizeTokens, sizeTokens } from '../data/variables'

const NOTES = [
  '间距统一使用 4 的倍数，不使用 5px、10px 等非规范值。',
  '卡片内边距优先使用 16px 或 24px，页面级留白使用 40px。',
  '组件高度与间距共用同一套数值，避免出现 30px、34px 等不规则尺寸。',
  '紧凑场景可整体降一级，但仍需保持 4 的倍数关系。',
]

export default function SizeVariablesPage() {
  return (
    <div className="page">
      <PageHeader
        title="尺寸与间距"
        description="间距、控件高度与行高的档位，决定界面节奏。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">间距变量</h2>
          <p className="section-desc">
            间距以 4px 为基础递增，数值越大用于越外层的容器关系。「间距示意」按真实像素渲染两个色块之间的量距。
          </p>
        </div>
        <SpecTable
          head={['变量名', '名称', '数值', '间距示意', '典型用途']}
          cellClass={['mono td-strong', undefined, undefined, undefined, 'td-muted']}
          rows={sizeTokens.map((item) => ({
            key: item.token,
            cells: [
              item.token,
              item.name,
              <span className="token-value-cell" key={`${item.token}-value`}>
                <span className="mono">{item.value}</span>
                <CopyButton value={item.value} compact />
              </span>,
              <span className="spacing-preview" aria-hidden="true" key={`${item.token}-preview`}>
                <span className="spacing-block" />
                <span className="spacing-gap" style={{ width: item.value }} />
                <span className="spacing-block" />
              </span>,
              item.usage,
            ],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">组件尺寸</h2>
          <p className="section-desc">组件高度按使用密度划分，同一表单内的控件高度必须一致。</p>
        </div>
        <div className="component-size-grid">
          {componentSizeTokens.map((item) => (
            <div className="component-size-card" key={item.token}>
              <div className="component-size-visual" aria-hidden="true">
                <span className="component-size-box" style={{ height: item.value }}>
                  {item.value}
                </span>
              </div>
              <span className="mono component-size-token">{item.token}</span>
              <span className="component-size-usage">{item.usage}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">表格行高</h2>
          <p className="section-desc">表格默认 48px 行高，列数多时切到 44px 紧凑档；同一页面内不得混用两档。</p>
        </div>
        <div className="component-size-grid">
          {rowSizeTokens.map((item) => (
            <div className="component-size-card" key={item.token}>
              <div className="component-size-visual" aria-hidden="true">
                <span className="component-size-box" style={{ height: item.value }}>
                  {item.value}
                </span>
              </div>
              <span className="mono component-size-token">{item.token}</span>
              <span className="component-size-usage">{item.usage}</span>
            </div>
          ))}
        </div>
        <div className="size-row-demo">
          <SpecTable
            head={['站点', '今日车流', '状态']}
            cellClass={[undefined, 'mono', undefined]}
            rows={[
              {
                key: '绕城高速 · 东段',
                cells: [
                  '绕城高速 · 东段',
                  '12,480',
                  <span className="tag tag-green" key="east-status">
                    正常
                  </span>,
                ],
              },
              {
                key: '机场高速 · 北段',
                cells: [
                  '机场高速 · 北段',
                  '8,932',
                  <span className="tag tag-amber" key="north-status">
                    缓行
                  </span>,
                ],
              },
            ]}
          />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">行高</h2>
          <p className="section-desc">
            正文用 <code className="mono">--size-line</code>（22px，14px 字号的标准行高）；标题与长文用无单位倍数，跟随字号自动缩放。
          </p>
        </div>
        <TokenTable items={lineHeightTokens} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">布局尺寸</h2>
          <p className="section-desc">布局尺寸固定下来后，规范页与业务页面的骨架保持一致。</p>
        </div>
        <TokenTable items={layoutSizeTokens} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">尺寸规范的目的是减少随意取值，不是限制具体页面的信息密度。</p>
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