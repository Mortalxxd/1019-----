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
  warningSemanticTokens,
} from '../data/variables'

interface StateField {
  key: string
  label: string
  className: string
  placeholder?: string
  value?: string
  help?: string
  disabled?: boolean
}

const STATE_FIELDS: StateField[] = [
  { key: 'default', label: '默认', className: '', placeholder: '请输入运单编号' },
  { key: 'hover', label: '悬停', className: 'is-hover', placeholder: '悬停时边框转为主题色' },
  { key: 'focus', label: '聚焦', className: 'is-focus', value: 'YB202610260001' },
  {
    key: 'error',
    label: '错误',
    className: 'is-error',
    value: '1380013',
    help: '请输入 11 位手机号',
  },
  {
    key: 'success',
    label: '成功',
    className: 'is-success',
    value: '浙江省杭州市',
    help: '地址已通过校验',
  },
  { key: 'disabled', label: '禁用', className: 'is-disabled', value: '系统自动生成', disabled: true },
]

const SIZE_FIELDS = [
  { key: 'small', label: '小 28px', className: 'is-sm', placeholder: '小尺寸' },
  { key: 'default', label: '默认 32px', className: '', placeholder: '默认尺寸' },
  { key: 'large', label: '大 36px', className: 'is-lg', placeholder: '大尺寸' },
]

const SIZE_ROWS = [
  { item: '高度', spec: '32px', usage: '默认 32px，小 28px、大 36px' },
  { item: '内边距', spec: '0 10px', usage: '左右 10px，前后缀与文字间距 6px' },
  { item: '圆角', spec: '4px', usage: '与按钮、标签保持一致' },
  { item: '字号', spec: '14px', usage: '三档尺寸统一 14px' },
  { item: '边框', spec: '1px', usage: '聚焦不增加线宽' },
  { item: '图标', spec: '14px', usage: '前缀图标，与文字间距 6px，颜色取辅助文字色' },
  { item: '清除按钮', spec: '圆 18px · 叉 14px', usage: '圆底中性填充；叉 14px 时视觉描边约 1.4px，四周余量 2px' },
]

const TOKEN_ROWS = [
  { token: 'color-bg-white', usage: '输入框背景' },
  { token: 'color-border-2', usage: '常规边框（中性色第 6 阶）' },
  { token: 'color-primary-solid', usage: '悬停与聚焦边框（主题色第 9 阶）' },
  { token: 'color-text-1', usage: '输入值' },
  { token: 'color-text-4', usage: '占位符与禁用文字' },
  { token: 'color-fill-2', usage: '禁用背景' },
  { token: 'color-border-1', usage: '禁用边框（第 5 阶）' },
  { token: 'color-danger-border', usage: '错误边框' },
  { token: 'color-danger-border-hover', usage: '错误态聚焦边框' },
  { token: 'color-danger-text', usage: '错误提示文字' },
  { token: 'color-success-border', usage: '成功态边框' },
  { token: 'color-success-text', usage: '成功提示文字' },
]

const NOTES = [
  '输入框宽度跟随表单栅格，不固定宽度；同一表单内所有输入框高度一致。',
  '边框常规取中性色第 6 阶，悬停与聚焦切换为主题色第 9 阶；聚焦叠加 3px 浅色外发光，不改变输入框尺寸。',
  '错误、成功态在输入框下方补充提示文字，提示文字与边框同语义色，不使用图标以外的额外装饰。',
  '占位符只用于说明输入格式，不承载字段名称；字段名称始终显示在输入框上方或左侧。',
  '禁用输入框使用中性填充底与浅边框，文字降到最浅一档，仍保持可读。',
  '前后缀、图标与清除按钮都放在输入框内部，不改变整体高度与外边框位置。',
  '输入框颜色全部引用语义变量，不直接使用色阶编号或十六进制色值。',
]

const ALL_TOKENS = [
  ...backgroundTokens,
  ...fillTokens,
  ...textTokens,
  ...borderColorTokens,
  ...primarySemanticTokens,
  ...successSemanticTokens,
  ...warningSemanticTokens,
  ...dangerSemanticTokens,
]

function tokenValue(token: string): string {
  return ALL_TOKENS.find((item) => item.token === token)?.value ?? ''
}

export default function InputPage() {
  return (
    <div className="page">
      <PageHeader
        title="输入框"
        description="收集单行文本与数值，用于表单的基础录入。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础与状态</h2>
          <p className="section-desc">
            默认、悬停、聚焦、错误、成功、禁用六种状态。默认与悬停统一使用主题色第 9 阶边框，错误、成功与禁用切换为对应功能色，聚焦态额外叠加浅色外发光。
          </p>
        </div>
        <div className="demo-panel">
          <div className="inp-demo-grid">
            {STATE_FIELDS.map((field) => (
              <div className="inp-field" key={field.key}>
                <span className="inp-field-label">{field.label}</span>
                <div className={`inp${field.className ? ` ${field.className}` : ''}`}>
                  <input
                    type="text"
                    placeholder={field.placeholder}
                    defaultValue={field.value}
                    disabled={field.disabled}
                    aria-label={field.label}
                  />
                </div>
                {field.help && (
                  <span className={`inp-help${field.className === 'is-error' ? ' is-error' : ' is-success'}`}>
                    {field.help}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">尺寸</h2>
          <p className="section-desc">输入框提供小、默认、大三档，高度为 28 / 32 / 36px，同一表单内不混用。</p>
        </div>
        <div className="demo-panel">
          <div className="inp-demo-grid">
            {SIZE_FIELDS.map((field) => (
              <div className="inp-field" key={field.key}>
                <span className="inp-field-label">{field.label}</span>
                <div className={`inp${field.className ? ` ${field.className}` : ''}`}>
                  <input type="text" placeholder={field.placeholder} aria-label={field.label} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">前后缀与操作</h2>
          <p className="section-desc">
            图标、币种、单位与清除按钮都收纳在输入框内部，使用辅助文字色；清除按钮悬停时使用浅色填充，不改变输入框边框。
          </p>
        </div>
        <div className="demo-panel">
          <div className="inp-demo-grid">
            <div className="inp-field">
              <span className="inp-field-label">前缀图标</span>
              <div className="inp">
                <span className="inp-affix" aria-hidden="true">
                  <Icon name="search" size={14} />
                </span>
                <input type="text" placeholder="搜索运单号、客户名称" aria-label="搜索" />
              </div>
            </div>
            <div className="inp-field">
              <span className="inp-field-label">前缀文字</span>
              <div className="inp">
                <span className="inp-affix">¥</span>
                <input type="text" defaultValue="1,254,600" aria-label="金额" />
              </div>
            </div>
            <div className="inp-field">
              <span className="inp-field-label">后缀单位</span>
              <div className="inp">
                <input type="text" defaultValue="86,420" aria-label="月收入" />
                <span className="inp-affix">元/月</span>
              </div>
            </div>
            <div className="inp-field">
              <span className="inp-field-label">清除按钮</span>
              <div className="inp is-focus">
                <input type="text" defaultValue="YB202610260001" aria-label="运单编号" />
                <button type="button" className="inp-clear" aria-label="清空运单编号">
                  <Icon name="close" size={14} strokeWidth={2.4} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">结构规格</h2>
          <p className="section-desc">高度由尺寸档决定，内边距、圆角、边框与图标尺寸在三档之间保持一致。</p>
        </div>
        <SpecTable
          head={['项目', '规格', '说明']}
          cellClass={['td-strong', 'td-strong mono', 'td-muted']}
          rows={SIZE_ROWS.map((row) => ({
            key: row.item,
            cells: [row.item, row.spec, row.usage],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">颜色变量</h2>
          <p className="section-desc">输入框的背景、边框、文字与状态提示全部引用语义变量，不直接使用色阶编号。</p>
        </div>
        <SpecTable
          head={['变量名', '色值', '输入框中的用途']}
          cellClass={['mono td-strong', undefined, 'td-muted']}
          rows={TOKEN_ROWS.map((row) => {
            const value = tokenValue(row.token)
            return {
              key: row.token,
              cells: [
                row.token,
                <span className="table-color" key="value">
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
          <p className="section-desc">输入框是表单中使用频率最高的控件，状态规则必须保持一致。</p>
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
