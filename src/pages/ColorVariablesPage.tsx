import { useState } from 'react'
import { Link } from 'react-router-dom'
import CopyButton from '../components/CopyButton'
import Icon from '../icons'
import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import { readableTextColor } from '../data/colors'
import type { TokenGroup } from '../data/variables'
import {
  RADIX_LAYERS,
  neutralColorGroups,
  scalePalettes,
  semanticTokenForStep,
} from '../data/variables'

const RELATED_PAGES = [
  { label: '字体变量', path: '/variables/font' },
  { label: '尺寸与间距', path: '/variables/size' },
  { label: '边框与圆角', path: '/variables/border' },
  { label: '阴影变量', path: '/variables/shadow' },
]

const USAGE_NOTES = [
  '页面与组件优先引用语义变量，不直接写死色值。',
  '第 9 阶只用于实色强调与主要操作，不作为大面积页面背景。',
  '输入框等交互控件常规边框取中性色第 6 阶（color-border-2），悬停与聚焦切换为主题色第 9 阶（color-primary-solid），聚焦再叠加浅色外发光。',
  '第 11、12 阶是同色系文字层，后台通用正文仍使用中性色文本系统。',
  '暗色主题不重建色板：只重映射语义变量，浅底类改为透明叠加，实色底与固定深色表面保持不变。',
  '警告色第 9 阶必须搭配深色文字；对比度不足时改用第 11 阶文字色。',
  '新增主题色时先确定完整 12 阶色板，再映射同一批语义变量。',
]

/** 暗色主题的关键变量映射，取值与 global.css 的 data-theme="dark" 一致 */
const DARK_RULES = [
  '只切换语义变量：根元素加 data-theme="dark"，页面与组件样式零改动，换主题不需要逐个组件改色值。',
  '背景层级反转：页面底最深，越往上的容器越亮；文字方向相反，越亮代表层级越高。',
  '浅底类变量（bg / bg-hover / bg-selected / border-subtle）改为彩色透明叠加，避免深色界面上出现整块高亮白底。',
  '实色底与固定深色表面不随主题变化：第 9、10 阶与顶部标题栏保持原值，白字对比度与品牌识别稳定。',
  '中性阶不重建色板：填充与描边改用白色透明叠加，天然适配任意深色底；标签色板由实色按 20% / 45% 叠加生成浅底与描边，文字向白色混合提亮。',
  '阴影在深色下靠加深表达层级，遮罩透明度由 35% 提升到 60%。',
]

const DARK_TOKEN_MAP = [
  { token: 'color-bg-1', duty: '页面底色', light: '#F7F8FA', dark: '#121317' },
  { token: 'color-bg-white', duty: '卡片 / 弹窗表面', light: '#FFFFFF', dark: '#1D1E23' },
  { token: 'color-bg-4', duty: '表头 / 组件底', light: '#EFF0F3', dark: '#26272D' },
  { token: 'color-fill-2', duty: '悬停底色 / 弱边框', light: '#EFF0F3', dark: '白色 8% 叠加' },
  { token: 'color-border-2', duty: '常规边框', light: '#D8D9E0', dark: '白色 12% 叠加' },
  { token: 'color-text-1', duty: '主要文字', light: '#1E1F24', dark: '#F0F1F5' },
  { token: 'color-text-2', duty: '次要文字', light: '#62636B', dark: '#B9BBC4' },
  { token: 'color-text-3', duty: '辅助文字', light: '#8B8D97', dark: '#8B8D97' },
  { token: 'color-text-4', duty: '占位 / 禁用文字', light: '#B9BBC5', dark: '#61636C' },
  { token: 'color-primary-bg-subtle', duty: '主题色浅底', light: '#ECF3FF', dark: '主题色 16% 叠加' },
  { token: 'color-primary-text', duty: '主题色强调文字', light: '#0E44C0', dark: '#79A4FF' },
  { token: 'color-primary-solid', duty: '主题色实色底', light: '#1966FF', dark: '#1966FF（不变）' },
  { token: 'color-bg-deep', duty: '顶部标题栏', light: '#1E1F24', dark: '#1D1E23（仍为深色）' },
  { token: 'color-nav-bg', duty: '品牌深色顶栏', light: '#1C4C9C', dark: '#1C4C9C（固定深色）' },
  { token: 'color-nav-bg-deep', duty: '品牌深色侧栏', light: '#163A6E', dark: '#163A6E（固定深色）' },
]

function stepLabel(step: number) {
  return String(step).padStart(2, '0')
}

function TokenGroupBlock({ group }: { group: TokenGroup }) {
  return (
    <div className="token-group">
      <div className="token-group-head">
        <h3 className="token-group-title">{group.title}</h3>
        <p className="token-group-desc">{group.description}</p>
      </div>
      <div className="token-grid">
        {group.items.map((item) => (
          <div className="token-card" key={item.token}>
            <span className="token-swatch" style={{ background: `var(--${item.token})` }} aria-hidden="true" />
            <div className="token-body">
              <div className="token-line">
                <span className="mono token-name" title={item.token}>
                  {item.token}
                </span>
                <CopyButton value={item.value} compact />
              </div>
              <span className="mono token-value">{item.value}</span>
              <span className="token-usage">{item.usage}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ColorVariablesPage() {
  const [activeKey, setActiveKey] = useState(scalePalettes[0].key)
  const palette = scalePalettes.find((item) => item.key === activeKey) ?? scalePalettes[0]

  return (
    <div className="page">
      <PageHeader
        title="颜色变量"
        description="颜色按 12 阶组织：色阶供取值，语义变量供使用。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">两层颜色管理</h2>
          <p className="section-desc">
            先保留每套颜色的 1–12 阶原始色阶，再按用途定义语义变量。页面与组件只消费语义变量，换主题时无需逐个组件改色值。
          </p>
        </div>
        <div className="layer-grid">
          <div className="layer-card">
            <div className="layer-head">
              <h3 className="layer-title">原始色阶</h3>
              <span className="layer-badge mono">1–12 阶</span>
            </div>
            <p className="layer-desc">
              每套颜色固定 12 阶，命名与语义职责一一对应，是颜色系统的唯一取值来源。
            </p>
            <div className="layer-tokens">
              {scalePalettes.map((item) => (
                <span className="mono layer-token" key={item.key}>
                  {item.rawPrefix}-1 … {item.rawPrefix}-12
                </span>
              ))}
            </div>
          </div>
          <div className="layer-card">
            <div className="layer-head">
              <h3 className="layer-title">语义变量</h3>
              <span className="layer-badge mono">color-*</span>
            </div>
            <p className="layer-desc">
              用用途代替编号，组件只关心「实色背景」或「交互边框」，不关心背后取第几阶。
            </p>
            <div className="layer-tokens">
              {['color-primary-bg', 'color-primary-border', 'color-primary-solid', 'color-primary-text'].map(
                (token) => (
                  <span className="mono layer-token" key={token}>
                    {token}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">语义职责</h2>
          <p className="section-desc">
            12 阶不是把一种颜色从浅到深平均分成 12 份，而是按真实界面的使用场景分配语义职责。以下为浅色主题的分组与各套色板的逐阶定义。
          </p>
        </div>
        <div className="radix-groups">
          {RADIX_LAYERS.map((layer) => (
            <div className="radix-group" key={layer.key}>
              <div className="radix-group-title">
                {layer.title}
                <span className="mono radix-group-range">{layer.range}</span>
              </div>
              <p className="radix-group-desc">{layer.description}</p>
            </div>
          ))}
        </div>

        <div className="scale-tabs" role="tablist" aria-label="12 阶色板">
          {scalePalettes.map((item) => (
            <button
              type="button"
              role="tab"
              aria-selected={item.key === palette.key}
              className={`scale-tab${item.key === palette.key ? ' is-active' : ''}`}
              key={item.key}
              onClick={() => setActiveKey(item.key)}
            >
              <span className="scale-tab-dot" style={{ background: item.scale[8].hex }} aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="palette-head">
          <h3 className="palette-title">
            {palette.label}
            <span className="mono palette-prefix">{palette.rawPrefix}-1 … {palette.rawPrefix}-12</span>
          </h3>
          <p className="palette-desc">{palette.description}</p>
        </div>

        <SpecTable
          head={['阶梯', '色值', '语义职责', '语义变量', '应用示例']}
          cellClass={[undefined, undefined, 'palette-role', undefined, 'td-muted']}
          minWidth={940}
          rows={palette.scale.map((step) => {
            const tokens = semanticTokenForStep(palette, step.step)
            return {
              key: String(step.step),
              cells: [
                <span
                  className="step-chip"
                  style={{ background: step.hex, color: readableTextColor(step.hex) }}
                  key={`${step.step}-chip`}
                >
                  {stepLabel(step.step)}
                </span>,
                <span className="table-color" key={`${step.step}-hex`}>
                  <span className="table-swatch" style={{ background: step.hex }} aria-hidden="true" />
                  <span className="mono">{step.hex}</span>
                  <CopyButton value={step.hex} compact />
                </span>,
                <>
                  <span className="palette-role-name">{step.name}</span>
                  <span className="palette-role-summary">{step.summary}</span>
                </>,
                tokens.length > 0 ? (
                  <span className="palette-token-list" key={`${step.step}-tokens`}>
                    {tokens.map((token) => (
                      <span className="mono palette-token" key={token}>
                        {token}
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="td-muted" key={`${step.step}-empty`}>
                    —
                  </span>
                ),
                step.scenario,
              ],
            }
          })}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">中性色变量</h2>
          <p className="section-desc">
            中性色承担后台的页面背景、容器、边框与文字层级，取值全部来自中性色 12 阶色板。色块按当前主题渲染，变量值一列统一标注亮色取值，暗色映射见「暗色主题」。
          </p>
        </div>
        {neutralColorGroups.map((group) => (
          <TokenGroupBlock group={group} key={group.key} />
        ))}
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">暗色主题</h2>
          <p className="section-desc">
            标题栏右侧的「亮色 / 暗色」开关切换整站主题。参考 arco.design 的做法：不维护第二套色板，只把语义变量整体重映射，组件与页面不需要区分主题。
          </p>
        </div>
        <ul className="note-list">
          {DARK_RULES.map((note) => (
            <li key={note} className="note-item">
              <span className="note-dot" aria-hidden="true" />
              {note}
            </li>
          ))}
        </ul>
        <SpecTable
          head={['语义变量', '职责', '亮色取值', '暗色取值']}
          cellClass={['mono', undefined, undefined, undefined]}
          rows={DARK_TOKEN_MAP.map((row) => ({
            key: row.token,
            cells: [
              row.token,
              row.duty,
              <span className="table-color" key={`${row.token}-light`}>
                <span className="table-swatch" style={{ background: row.light }} aria-hidden="true" />
                <span className="mono">{row.light}</span>
              </span>,
              <span className="table-color" key={`${row.token}-dark`}>
                {row.dark.startsWith('#') ? (
                  <span className="table-swatch" style={{ background: row.dark.split('（')[0] }} aria-hidden="true" />
                ) : null}
                <span className="mono">{row.dark}</span>
              </span>,
            ],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">使用规则</h2>
          <p className="section-desc">颜色系统的价值在于职责稳定，而不是色值数量。</p>
        </div>
        <ul className="note-list">
          {USAGE_NOTES.map((note) => (
            <li key={note} className="note-item">
              <span className="note-dot" aria-hidden="true" />
              {note}
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">相关变量</h2>
          <p className="section-desc">颜色变量与其余变量分类共同构成完整的设计变量体系。</p>
        </div>
        <div className="section-actions">
          {RELATED_PAGES.map((item) => (
            <Link to={item.path} className="btn btn-outline" key={item.path}>
              {item.label}
              <Icon name="arrowRight" size={13} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
