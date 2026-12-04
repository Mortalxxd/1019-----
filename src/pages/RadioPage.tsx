import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import {
  backgroundTokens,
  borderColorTokens,
  fillTokens,
  primarySemanticTokens,
  textTokens,
} from '../data/variables'

interface RadioState {
  key: string
  label: string
  className?: string
  checked?: boolean
  disabled?: boolean
}

const STATE_ITEMS: RadioState[] = [
  { key: 'default', label: '默认' },
  { key: 'hover', label: '悬停', className: 'is-hover' },
  { key: 'focus', label: '聚焦', className: 'is-focus' },
  { key: 'checked', label: '选中', checked: true },
  { key: 'disabled', label: '禁用', disabled: true },
  { key: 'checked-disabled', label: '选中禁用', checked: true, disabled: true },
]

const VERTICAL_OPTIONS = [
  { label: '自有车辆', checked: true },
  { label: '外协车辆' },
  { label: '合作车队' },
]

const HORIZONTAL_OPTIONS = [
  { label: '现结' },
  { label: '月结', checked: true },
  { label: '到付' },
]

const SIZE_ROWS = [
  { item: '尺寸', spec: '16 × 16px', usage: '全站统一 16px，不随文字大小缩放' },
  { item: '边框', spec: '1px', usage: '常规态使用中性色第 6 阶，选中后由填充色覆盖' },
  { item: '圆角', spec: '全圆角', usage: '单选框为圆形，区别于复选框的 4px 圆角' },
  { item: '选中填充', spec: '主题色 9 阶', usage: '内部圆点使用白色，直径 6px' },
  { item: '与文字间距', spec: '8px', usage: '文字与控件垂直居中' },
  { item: '点击区域', spec: '整行可点', usage: '整行都可点，不必只点在圆点上' },
]

const TOKEN_ROWS = [
  { token: 'color-bg-white', usage: '未选中背景' },
  { token: 'color-border-2', usage: '常规态描边（中性色第 6 阶）' },
  { token: 'color-primary-border', usage: '悬停与聚焦描边' },
  { token: 'color-primary-solid', usage: '选中填充（主题色第 9 阶）' },
  { token: 'color-white', usage: '内部圆点颜色' },
  { token: 'color-text-1', usage: '选项文字' },
  { token: 'color-text-4', usage: '禁用态文字' },
  { token: 'color-fill-2', usage: '禁用态背景' },
  { token: 'color-focus-soft', usage: '聚焦外发光' },
]

const NOTES = [
  '单选框用于互斥单选，同一组内只有一项可以被选中，与复选框的多选语义不混用。',
  '同一组选项归为一组，方向键才能在组内切换。',
  '一组单选框必须有默认选中项；没有合理默认值时先提供「请选择」的空态，再让用户选择。',
  '选项数量为 2–4 个且文案简短时使用单选框；超过 5 个改用选择器，避免占用过多纵向空间。',
  '选中使用主题色第 9 阶实色填充，不叠加渐变、阴影或额外图标。',
  '禁用态只降低可操作性，选项文字仍需可读，不隐藏选项本身。',
  '尺寸固定 16px，不因为容器变窄或字号变化而缩小。',
  '鼠标点击时播放一次性向外扩散的聚焦光晕，键盘聚焦才保留 3px 外发光；点击后不保留常驻描边。',
]

const ALL_TOKENS = [
  ...backgroundTokens,
  ...fillTokens,
  ...textTokens,
  ...borderColorTokens,
  ...primarySemanticTokens,
]

function tokenValue(token: string): string {
  return ALL_TOKENS.find((item) => item.token === token)?.value ?? ''
}

export default function RadioPage() {
  return (
    <div className="page">
      <PageHeader
        title="单选框"
        description="在互斥的小选项里挑一个，选中态清晰不混淆。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础与状态</h2>
          <p className="section-desc">
            六种状态一眼可辨：悬停与聚焦有描边强调，选中是主题色实心圆点。
          </p>
        </div>
        <div className="demo-panel">
          <div className="chk-demo-grid">
            {STATE_ITEMS.map((item) => (
              <div className="chk-demo-block" key={item.key}>
                <span className="demo-label">{item.label}</span>
                <label className={`ds-check-item${item.disabled ? ' is-disabled' : ''}`}>
                  <input
                    type="radio"
                    name={`radio-state-${item.key}`}
                    className={`ds-radio${item.className ? ` ${item.className}` : ''}`}
                    defaultChecked={item.checked}
                    disabled={item.disabled}
                  />
                  <span>按运单结算</span>
                </label>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">排列方式</h2>
          <p className="section-desc">
            选项为 2–4 个时可选横向排列，文案较长时纵向排列，同一组内间距保持一致。
          </p>
        </div>
        <div className="demo-panel">
          <div className="chk-demo-grid">
            <div className="chk-demo-block">
              <span className="demo-label">纵向排列 · 文案较长</span>
              <div className="ds-check-group">
                {VERTICAL_OPTIONS.map((option) => (
                  <label className="ds-check-item" key={option.label}>
                    <input
                      type="radio"
                      name="radio-vertical"
                      className="ds-radio"
                      defaultChecked={option.checked}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="chk-demo-block">
              <span className="demo-label">横向排列 · 2–4 个短选项</span>
              <div className="ds-check-row">
                {HORIZONTAL_OPTIONS.map((option) => (
                  <label className="ds-check-item" key={option.label}>
                    <input
                      type="radio"
                      name="radio-horizontal"
                      className="ds-radio"
                      defaultChecked={option.checked}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">尺寸与结构</h2>
          <p className="section-desc">控件尺寸、边框、圆角与间距固定，不跟随容器或字号变化。</p>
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
          <p className="section-desc">背景、描边、选中与文字的颜色，全站保持一致。</p>
        </div>
        <SpecTable
          head={['变量名', '色值', '单选框中的用途']}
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
          <p className="section-desc">单选框的语义是互斥，选择新的选项会取消旧选项。</p>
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
