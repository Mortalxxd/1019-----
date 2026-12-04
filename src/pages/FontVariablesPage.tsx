import PageHeader from '../components/PageHeader'
import TokenTable from '../components/TokenTable'
import { fontFamilyTokens, fontSizeTokens, fontWeightTokens } from '../data/variables'

const NOTES = [
  '全站最小字号为 14px，辅助文字、说明文案与正文同为 14px；信息拥挤时优先减少内容，而不是缩小字号。',
  '小尺寸组件（迷你按钮、小尺寸分页等）只压缩高度、内边距与间距，字号仍为 14px。',
  '标题与正文的字号差建议不超过两级，避免层级跳跃过大。',
  '36px 是本系统最大字号，仅用于数据看板与关键指标，不用于常规后台页面。',
  '色值、编号等需要纵向对齐的内容预留等宽字体，当前版本暂不应用。',
]

export default function FontVariablesPage() {
  return (
    <div className="page">
      <PageHeader
        title="字体变量"
        description="字体族、字号与字重的统一口径，保证文字层级一致。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">字体家族</h2>
          <p className="section-desc">
            界面统一使用基础字体族，不引入其他字体；等宽字体暂不应用，所有文字均使用基础字体族。
          </p>
        </div>
        <TokenTable items={fontFamilyTokens} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">字号变量</h2>
          <p className="section-desc">
            字号按用途划分为辅助、正文、标题与展示四个层级，全站最小字号为 14px；14px 只保留「辅助文字」与「正文」两个变量，同值不再按用途拆成多个；弹窗标题单独使用 17px 一档，介于标题 1 与标题 2 之间。
          </p>
        </div>
        <div className="type-list">
          {fontSizeTokens.map((item) => (
            <div className="type-row" key={item.token}>
              <span className="type-sample" style={{ fontSize: item.value }}>
                交通帮中台
              </span>
              <span className="type-meta">
                <span className="mono type-token">{item.token}</span>
                <span className="type-usage">{item.usage}</span>
              </span>
              <span className="mono type-value">{item.value}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">字重变量</h2>
          <p className="section-desc">字重用于强调信息层级，同一页面内不建议同时使用三种以上字重。</p>
        </div>
        <div className="weight-list">
          {fontWeightTokens.map((item) => (
            <div className="weight-row" key={item.token}>
              <span className="weight-sample" style={{ fontWeight: Number(item.value) }}>
                交通帮中台 Design System
              </span>
              <span className="weight-meta">
                <span className="mono weight-token">{item.token}</span>
                <span className="weight-usage">{item.usage}</span>
              </span>
              <span className="mono weight-value">{item.value}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">字体规范决定界面的阅读节奏，应在所有后台页面中保持一致。</p>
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
