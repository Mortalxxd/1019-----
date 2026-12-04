import { useState } from 'react'
import { ColorScaleGrid, ColorScaleTable } from '../components/ColorScale'
import CopyButton from '../components/CopyButton'
import PageHeader from '../components/PageHeader'
import { useToast } from '../components/Toast'
import { blueScale, brandPrimary, hexToRgb } from '../data/colors'

type ButtonState = 'default' | 'hover' | 'active' | 'disabled'

const BUTTON_STATES: { key: ButtonState; label: string }[] = [
  { key: 'default', label: '默认' },
  { key: 'hover', label: '悬停' },
  { key: 'active', label: '按下' },
  { key: 'disabled', label: '禁用' },
]

const MENU_ITEMS = ['线路管理', '车辆调度', '数据看板']

const NOTES = [
  '不要随意改变品牌主色，色阶变化应沿既有体系进行。',
  '不要用单一色阶解决所有界面状态，背景、边框与文字应各司其职。',
  '不要将浅色背景色直接当作主按钮颜色，实色操作固定使用 9–10 阶。',
  '文字与背景必须具备足够对比度，浅色底上的文字优先使用 11–12 阶。',
  '色阶用途是推荐规则，不能替代具体场景下的可读性验证。',
]

export default function ThemeColorPage() {
  const { showToast } = useToast()
  const [buttonState, setButtonState] = useState<ButtonState>('default')
  const [activeMenu, setActiveMenu] = useState(MENU_ITEMS[0])

  const buttonClassName = [
    'demo-primary-btn',
    buttonState === 'hover' ? 'is-hover' : '',
    buttonState === 'active' ? 'is-active' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const handleDemoLink = () => {
    showToast('文字链接示例，仅用于展示视觉状态')
  }

  return (
    <div className="page">
      <PageHeader
        title="主题色"
        description="品牌主色及其 12 阶，用于主操作与选中态。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">品牌主题色</h2>
          <p className="section-desc">品牌主色是整套色阶的基准，对应 12 阶体系中的第 9 阶。</p>
        </div>
        <div className="brand-showcase">
          <div className="brand-swatch" style={{ background: brandPrimary.hex }}>
            <span className="brand-swatch-token">Brand Primary</span>
            <div className="brand-swatch-bottom">
              <span className="brand-swatch-name">{brandPrimary.name}</span>
              <span className="brand-swatch-hex mono">{brandPrimary.hex}</span>
            </div>
          </div>
          <dl className="brand-meta">
            <div className="meta-row">
              <dt>颜色名称</dt>
              <dd>{brandPrimary.name}</dd>
            </div>
            <div className="meta-row">
              <dt>十六进制</dt>
              <dd className="mono meta-hex">
                {brandPrimary.hex}
                <CopyButton value={brandPrimary.hex} compact />
              </dd>
            </div>
            <div className="meta-row">
              <dt>RGB 值</dt>
              <dd className="mono">{hexToRgb(brandPrimary.hex)}</dd>
            </div>
            <div className="meta-row">
              <dt>用途</dt>
              <dd>{brandPrimary.usage}</dd>
            </div>
            <div className="meta-row">
              <dt>标签</dt>
              <dd>
                <span className="tag tag-light">{brandPrimary.token}</span>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">12 阶色阶</h2>
          <p className="section-desc">
            围绕品牌主色建立 12 阶蓝色体系：低阶承载背景与状态，中阶用于边框，9–10 阶用于实色操作，11–12
            阶用于强调文字。
          </p>
        </div>
        <ColorScaleGrid items={blueScale} badgeStep={9} badgeText="主色" />
        <p className="section-footnote">
          色阶 9 固定为品牌主色 {brandPrimary.hex}。各阶用途为推荐语义，文字与背景的实际对比度需要在具体场景中验证。
        </p>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">用途说明</h2>
          <p className="section-desc">语义表与上方色板共用同一份颜色数据，色值保持一致。</p>
        </div>
        <ColorScaleTable items={blueScale} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">界面示例</h2>
          <p className="section-desc">以下示例仅用于展示主题色在界面中的视觉状态，可实际悬停、聚焦与点击体验。</p>
        </div>

        <div className="demo-grid">
          <div className="demo-block demo-block-wide">
            <div className="demo-label-row">
              <span className="demo-label">主按钮状态</span>
              <div className="state-switch" role="group" aria-label="切换主按钮状态">
                {BUTTON_STATES.map((state) => (
                  <button
                    type="button"
                    key={state.key}
                    className={`state-switch-btn${buttonState === state.key ? ' is-active' : ''}`}
                    aria-pressed={buttonState === state.key}
                    onClick={() => setButtonState(state.key)}
                  >
                    {state.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="demo-stage">
              <button type="button" className={buttonClassName} disabled={buttonState === 'disabled'}>
                提交订单
              </button>
              <span className="demo-hint">
                {buttonState === 'default'
                  ? '保持「默认」时可真实悬停体验悬停态'
                  : `当前为「${BUTTON_STATES.find((item) => item.key === buttonState)?.label}」状态预览`}
              </span>
            </div>
          </div>

          <div className="demo-block">
            <span className="demo-label">文字链接</span>
            <div className="demo-stage demo-stage-row">
              <div className="demo-state">
                <span className="state-caption">默认</span>
                <button type="button" className="demo-link" onClick={handleDemoLink}>
                  查看线路详情
                </button>
              </div>
              <div className="demo-state">
                <span className="state-caption">悬停</span>
                <button type="button" className="demo-link is-hover" onClick={handleDemoLink}>
                  查看线路详情
                </button>
              </div>
            </div>
          </div>

          <div className="demo-block">
            <span className="demo-label">选中菜单项</span>
            <div className="demo-stage">
              <div className="demo-menu">
                {MENU_ITEMS.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={`demo-menu-item${activeMenu === item ? ' is-selected' : ''}`}
                    onClick={() => setActiveMenu(item)}
                    aria-pressed={activeMenu === item}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="demo-block">
            <span className="demo-label">输入框</span>
            <div className="demo-stage">
              <div className="demo-state">
                <span className="state-caption">默认</span>
                <input className="demo-input" placeholder="请输入线路名称" aria-label="线路名称示例" />
              </div>
              <div className="demo-state">
                <span className="state-caption">聚焦</span>
                <input
                  className="demo-input is-focus"
                  defaultValue="沪宁高速"
                  readOnly
                  aria-label="聚焦状态示例"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">色阶提供的是稳定的语义基础，具体搭配仍需结合场景判断。</p>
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
