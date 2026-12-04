import { Link } from 'react-router-dom'
import Icon from '../icons'
import PageHeader from '../components/PageHeader'
import { blueScale, brandPrimary } from '../data/colors'

const PRINCIPLES = [
  {
    title: '一致性',
    description: '相同的设计问题采用统一的视觉规则，减少团队之间的理解偏差。',
  },
  {
    title: '可读性',
    description: '清晰的信息层级优先于装饰效果，保证文字与背景始终可辨认。',
  },
  {
    title: '可复用性',
    description: '规范以变量和语义的方式沉淀，可在不同产品页面中重复使用。',
  },
  {
    title: '可扩展性',
    description: '新增规范时遵循已有的页面与分类结构，不重复建设同类内容。',
  },
]

const VARIABLE_PREVIEWS = [
  { label: '颜色', content: <span className="preview-color" /> },
  { label: '字体', content: <span className="preview-type">Aa</span> },
  {
    label: '间距',
    content: (
      <span className="preview-spacing">
        <i />
        <i />
        <i />
      </span>
    ),
  },
  { label: '圆角', content: <span className="preview-radius" /> },
]

export default function OverviewPage() {
  return (
    <div className="page">
      <PageHeader
        title="交通帮中台设计系统"
        description="统一的设计规范入口：原则、变量与组件一览。"
        extra={
          <div className="meta-chips">
            <div className="meta-chip">
              <span className="meta-chip-label">系统名称</span>
              <span className="meta-chip-value">交通帮中台设计系统</span>
            </div>
            <div className="meta-chip">
              <span className="meta-chip-label">主题色</span>
              <span className="meta-chip-value mono">
                <span className="inline-swatch" style={{ background: brandPrimary.hex }} />
                {brandPrimary.hex}
              </span>
            </div>
            <div className="meta-chip">
              <span className="meta-chip-label">当前阶段</span>
              <span className="meta-chip-value">基础规范建设</span>
            </div>
          </div>
        }
      />

      <section className="entry-grid" aria-label="规范分类入口">
        <Link to="/color/theme" className="entry-card">
          <div className="entry-card-head">
            <h2 className="entry-title">颜色</h2>
            <span className="entry-arrow" aria-hidden="true">
              <Icon name="arrowRight" size={14} />
            </span>
          </div>
          <p className="entry-desc">定义品牌主题色、中性色、功能色的色阶体系和使用规则。</p>
          <div className="entry-preview entry-preview-color" aria-hidden="true">
            {blueScale
              .filter((item) => [1, 3, 5, 7, 9, 11].includes(item.step))
              .map((item) => (
                <span key={item.step} className="preview-bar" style={{ background: item.hex }} />
              ))}
          </div>
          <span className="entry-link">查看颜色规范</span>
        </Link>

        <Link to="/variables/color" className="entry-card">
          <div className="entry-card-head">
            <h2 className="entry-title">设计变量</h2>
            <span className="entry-arrow" aria-hidden="true">
              <Icon name="arrowRight" size={14} />
            </span>
          </div>
          <p className="entry-desc">统一管理颜色、字体、尺寸、边框圆角与阴影变量。</p>
          <div className="entry-preview entry-preview-variables" aria-hidden="true">
            {VARIABLE_PREVIEWS.map((item) => (
              <div className="preview-tile" key={item.label}>
                <span className="preview-tile-visual">{item.content}</span>
                <span className="preview-tile-label">{item.label}</span>
              </div>
            ))}
          </div>
          <span className="entry-link">查看设计变量</span>
        </Link>
      </section>

      <section className="card principles-card">
        <div className="section-head">
          <h2 className="section-title">系统设计原则</h2>
          <p className="section-desc">以下原则用于判断新增规范是否与现有体系保持一致。</p>
        </div>
        <div className="principles-grid">
          {PRINCIPLES.map((item, index) => (
            <div className="principle-item" key={item.title}>
              <span className="principle-index mono">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="principle-title">{item.title}</h3>
                <p className="principle-desc">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
