import { Link } from 'react-router-dom'
import Icon from '../icons'
import { ColorScaleGrid, ColorScaleTable } from '../components/ColorScale'
import PageHeader from '../components/PageHeader'
import { neutralScale } from '../data/colors'

const ROLE_CARDS = [
  {
    title: '背景与容器',
    tokens: [neutralScale[0].hex, neutralScale[1].hex, neutralScale[2].hex],
    description: '页面、卡片与组件底色按层级递进，避免大面积使用高饱和颜色。',
  },
  {
    title: '边框与分隔',
    tokens: [neutralScale[4].hex, neutralScale[5].hex, neutralScale[6].hex, neutralScale[7].hex],
    description: '第 5–8 阶依次为 color-border-1 至 color-border-4，编号越大分隔越强。',
  },
  {
    title: '文字层级',
    tokens: [neutralScale[11].hex, neutralScale[10].hex, neutralScale[8].hex],
    description: '主要文字、次要正文、占位文字形成三级阅读层级。',
  },
]

const NOTES = [
  '中性色统一带轻微冷调，不要混入纯灰或暖灰，避免界面出现色温差异。',
  '同一页面内文字层级不超过三级，层级过多会削弱信息主次。',
  '正文与关键数据使用 12 阶，说明文字使用 11 阶，占位符使用 9 阶。',
  '边框不要使用 12 阶等深色，深色边框会抢占内容视觉权重。',
  '中性色背景上的功能色文字需单独验证对比度，不能直接套用色阶编号。',
]

export default function NeutralColorPage() {
  return (
    <div className="page">
      <PageHeader
        title="中性色"
        description="承担背景、容器、边框与文字层级，用得最多的一组。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">12 阶色阶</h2>
          <p className="section-desc">
            色阶取自安驾融合平台颜色规范：1–5 阶用于背景，6–8 阶用于边框与禁用态，9–12
            阶用于文字。编号越大，颜色越深。
          </p>
        </div>
        <ColorScaleGrid items={neutralScale} badgeStep={12} badgeText="正文" />
        <p className="section-footnote">
          12 阶为主要文字色 {neutralScale[11].hex}，11 阶为次要正文 {neutralScale[10].hex}，9 阶为占位文字{' '}
          {neutralScale[8].hex}。
        </p>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">界面角色</h2>
          <p className="section-desc">同一组色阶分别承担背景、边框和文字职责，不跨职责混用。</p>
        </div>
        <div className="color-role-grid">
          {ROLE_CARDS.map((card) => (
            <div className="color-role-card" key={card.title}>
              <div className="color-role-bars" aria-hidden="true">
                {card.tokens.map((hex) => (
                  <span className="color-role-bar" key={hex} style={{ background: hex }} />
                ))}
              </div>
              <h3 className="color-role-title">{card.title}</h3>
              <p className="color-role-desc">{card.description}</p>
              <div className="color-role-tokens">
                {card.tokens.map((hex) => (
                  <span className="mono color-role-token" key={hex}>
                    {hex}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">色阶用途说明</h2>
          <p className="section-desc">语义表与上方色板共用同一份颜色数据，色值保持一致。</p>
        </div>
        <ColorScaleTable items={neutralScale} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">中性色决定界面的基础质感，应保持稳定，不随单页需求临时调整。</p>
        </div>
        <ul className="note-list">
          {NOTES.map((note) => (
            <li key={note} className="note-item">
              <span className="note-dot" aria-hidden="true" />
              {note}
            </li>
          ))}
        </ul>
        <div className="section-actions">
          <Link to="/variables/color" className="btn btn-outline">
            查看颜色变量
            <Icon name="arrowRight" size={13} />
          </Link>
        </div>
      </section>
    </div>
  )
}
