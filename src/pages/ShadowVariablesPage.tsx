import PageHeader from '../components/PageHeader'
import { shadowTokens } from '../data/variables'

const NOTES = [
  '阴影用于表达浮层高度，静态卡片优先使用边框区分层级。',
  '同一页面内不建议同时出现三种以上阴影，避免层级混乱。',
  '卡片悬停只增加一级阴影，不叠加位移与缩放等多种效果。',
  '阴影颜色保持低透明度中性色，不使用品牌色大面积投影。',
]

export default function ShadowVariablesPage() {
  return (
    <div className="page">
      <PageHeader
        title="阴影变量"
        description="用三层阴影区分卡片、下拉与弹窗的层级。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">阴影变量</h2>
          <p className="section-desc">阴影值从轻到重依次对应悬浮、浮层与高层级容器。</p>
        </div>
        <div className="shadow-grid">
          {shadowTokens.map((item) => (
            <div className="shadow-card" key={item.token}>
              <div className="shadow-stage" aria-hidden="true">
                <span className="shadow-box" style={{ boxShadow: item.value }} />
              </div>
              <div className="shadow-info">
                <span className="mono shadow-token">{item.token}</span>
                <span className="mono shadow-value">{item.value}</span>
                <span className="shadow-usage">{item.usage}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">阴影是层级信号，不应作为装饰手段反复堆叠。</p>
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
