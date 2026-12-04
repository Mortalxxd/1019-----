import PageHeader from '../components/PageHeader'
import TokenTable from '../components/TokenTable'
import { borderWidthTokens, radiusTokens } from '../data/variables'

const NOTES = [
  '容器默认使用 1px 边框，2px 仅用于选中态与重点区域。',
  '圆角随容器层级递增：控件 4px、菜单 6px、卡片与弹窗 8px。',
  '表格单元格内部不额外增加圆角，圆角只作用于最外层容器。',
  '50% 圆角仅用于头像、状态点与圆形图标。',
]

export default function BorderVariablesPage() {
  return (
    <div className="page">
      <PageHeader
        title="边框与圆角"
        description="边框宽度与圆角共同决定容器层级，两者需配合。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">边框宽度</h2>
          <p className="section-desc">边框越粗表示状态越强，常规内容只使用 1px。</p>
        </div>
        <div className="border-preview-grid">
          {borderWidthTokens.map((item) => (
            <div className="border-preview-card" key={item.token}>
              <div
                className="border-preview-box"
                style={{ borderWidth: item.value, borderStyle: 'solid', borderColor: 'var(--color-brand)' }}
                aria-hidden="true"
              />
              <span className="mono border-token">{item.token}</span>
              <span className="border-meta">
                <span className="mono border-value">{item.value}</span>
                <span className="border-usage">{item.usage}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">圆角变量</h2>
          <p className="section-desc">层级越高、面积越大的容器使用越大的圆角，保证视觉递进关系。</p>
        </div>
        <div className="radius-preview-grid">
          {radiusTokens.map((item) => (
            <div className="radius-preview-card" key={item.token}>
              <div
                className="radius-preview-shape"
                style={{ borderRadius: item.value }}
                aria-hidden="true"
              />
              <span className="mono radius-token">{item.token}</span>
              <span className="mono radius-value">{item.value}</span>
            </div>
          ))}
        </div>
        <TokenTable items={radiusTokens} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">边框与圆角的取值必须来自变量，不在页面中直接书写数值。</p>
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
