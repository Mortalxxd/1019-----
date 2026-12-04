import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import {
  backgroundTokens,
  borderColorTokens,
  fillTokens,
  primarySemanticTokens,
  textTokens,
} from '../data/variables'

interface CheckState {
  key: string
  label: string
  className?: string
  checked?: boolean
  disabled?: boolean
}

const STATE_ITEMS: CheckState[] = [
  { key: 'default', label: '默认' },
  { key: 'hover', label: '悬停', className: 'is-hover' },
  { key: 'focus', label: '聚焦', className: 'is-focus' },
  { key: 'checked', label: '选中', checked: true },
  { key: 'disabled', label: '禁用', disabled: true },
  { key: 'checked-disabled', label: '选中禁用', checked: true, disabled: true },
]

const VERTICAL_OPTIONS = [
  { label: '零担运输', checked: true },
  { label: '整车运输', checked: true },
  { label: '冷链运输' },
  { label: '大件运输' },
]

const HORIZONTAL_OPTIONS = ['短信通知', '站内通知', '企微通知']

const SIZE_ROWS = [
  { item: '尺寸', spec: '16 × 16px', usage: '全站统一 16px，不随文字大小缩放' },
  { item: '边框', spec: '1px', usage: '常规态使用中性色第 6 阶，选中后由填充色覆盖' },
  { item: '圆角', spec: '4px', usage: '小圆角，与按钮、标签、输入框保持一致' },
  { item: '勾选符号', spec: '12 × 12px', usage: '白色勾选符号，按比例缩放居中绘制' },
  { item: '选中填充', spec: '主题色 9 阶', usage: '勾选符号使用白色，与填充形成足够对比' },
  { item: '与文字间距', spec: '8px', usage: '文字用正文字号，与控件垂直居中' },
  { item: '点击区域', spec: '整行可点', usage: '控件与文字同属一个点击区域，不必只点方块' },
]

const TOKEN_ROWS = [
  { token: 'color-bg-white', usage: '未选中背景' },
  { token: 'color-border-2', usage: '常规态描边（中性色第 6 阶）' },
  { token: 'color-primary-border', usage: '悬停与聚焦描边' },
  { token: 'color-primary-solid', usage: '选中填充（主题色第 9 阶）' },
  { token: 'color-white', usage: '勾选符号颜色' },
  { token: 'color-text-1', usage: '选项文字' },
  { token: 'color-text-4', usage: '禁用态文字' },
  { token: 'color-fill-2', usage: '禁用态背景' },
  { token: 'color-focus-soft', usage: '聚焦外发光' },
]

const NOTES = [
  '复选框用于多选，同一组内选项彼此独立，可以同时选中多个。',
  '控件与文字连成一个点击区域，点文字等同点控件，避免过小的点击热区。',
  '同一组选项超过 6 个时改为纵向排列，横向排列不超过 4 个并保持等间距。',
  '选中使用主题色第 9 阶实色填充，不叠加渐变、阴影或额外图标。',
  '禁用态只降低可操作性，选项文字仍需可读，不隐藏选项本身。',
  '尺寸固定 16px，不因为容器变窄或字号变化而缩小。',
  '需要全选时在表头或分组顶部提供全选入口，文案与选中数量保持一致。',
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

export default function CheckboxPage() {
  return (
    <div className="page">
      <PageHeader
        title="复选框"
        description="在多个选项中做多选，选中后以主题色实色填充。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础与状态</h2>
          <p className="section-desc">
            默认、悬停、聚焦、选中、禁用、选中禁用六种状态。悬停与聚焦只改变描边和浅色外发光，选中使用主题色实色填充。
          </p>
        </div>
        <div className="demo-panel">
          <div className="chk-demo-grid">
            {STATE_ITEMS.map((item) => (
              <div className="chk-demo-block" key={item.key}>
                <span className="demo-label">{item.label}</span>
                <label className={`ds-check-item${item.disabled ? ' is-disabled' : ''}`}>
                  <input
                    type="checkbox"
                    className={`ds-checkbox${item.className ? ` ${item.className}` : ''}`}
                    defaultChecked={item.checked}
                    disabled={item.disabled}
                  />
                  <span>同意《运输服务协议》</span>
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
            选项较多或文案较长时纵向排列，保证扫读顺序；选项短且不超过 4 个时可横向排列。
          </p>
        </div>
        <div className="demo-panel">
          <div className="chk-demo-grid">
            <div className="chk-demo-block">
              <span className="demo-label">纵向排列 · 推荐用于多选项</span>
              <div className="ds-check-group">
                {VERTICAL_OPTIONS.map((option) => (
                  <label className="ds-check-item" key={option.label}>
                    <input type="checkbox" className="ds-checkbox" defaultChecked={option.checked} />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="chk-demo-block">
              <span className="demo-label">横向排列 · 选项简短且不超过 4 个</span>
              <div className="ds-check-row">
                {HORIZONTAL_OPTIONS.map((option) => (
                  <label className="ds-check-item" key={option}>
                    <input type="checkbox" className="ds-checkbox" defaultChecked={option === '短信通知'} />
                    <span>{option}</span>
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
          <p className="section-desc">背景、描边、选中与文字全部引用语义变量，不直接使用色阶编号。</p>
        </div>
        <SpecTable
          head={['变量名', '色值', '复选框中的用途']}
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
          <p className="section-desc">复选框承担多选，选择和取消都必须明确可逆。</p>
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
