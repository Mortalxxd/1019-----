import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import { Select } from '../components/ds'
import {
  CITIES,
  PAYMENT_METHODS,
  TRANSPORT_TYPES,
  TRANSPORT_TYPES_GROUPED,
} from '../data/selectOptions'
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

const SIZE_ROWS = [
  { item: '高度', spec: '32px', usage: '默认 32px；小 28px、大 36px' },
  { item: '内边距', spec: '0 10px', usage: '左右 10px，文字与箭头之间保留 8px' },
  { item: '圆角', spec: '4px', usage: '小圆角，与输入框保持一致' },
  { item: '字号', spec: '14px', usage: '三档尺寸统一不小于 14px' },
  { item: '箭头图标', spec: '14px', usage: '默认辅助色，展开时旋转 180° 并转为品牌色' },
  { item: '勾选图标', spec: '14px', usage: '选中项右侧展示，颜色取主题色第 9 阶' },
  { item: '下拉面板', spec: '圆角 6px', usage: '中圆角加二级阴影，内边距 4px' },
  { item: '选项高度', spec: '32px', usage: '圆角 4px，左右内边距 8px' },
  { item: '多选标签', spec: '20px · 圆角 3px', usage: '标签文字用主题色第 9 阶；关闭图标 12px，与触发器内间距 4px' },
]

const TOKEN_ROWS = [
  { token: 'color-bg-white', usage: '选择器与下拉面板背景' },
  { token: 'color-border-2', usage: '常规边框、下拉面板边框（中性色第 6 阶）' },
  { token: 'color-primary-solid', usage: '悬停与聚焦边框、选中文字、勾选图标、多选标签文字（主题色第 9 阶）' },
  { token: 'color-text-1', usage: '已选值文字、选项文字' },
  { token: 'color-text-4', usage: '占位符与禁用文字' },
  { token: 'color-fill-2', usage: '禁用背景、选项悬停背景' },
  { token: 'color-border-1', usage: '禁用边框（第 5 阶）' },
  { token: 'color-danger-border', usage: '错误边框' },
  { token: 'color-danger-text', usage: '错误提示文字' },
  { token: 'color-primary-bg-subtle', usage: '选项选中背景' },
  { token: 'color-primary-bg-hover', usage: '选中项再悬停时的背景' },
  { token: 'color-primary-bg', usage: '多选标签背景' },
]

const NOTES = [
  '点击触发器展开下拉面板，再次点击、点击面板外部或按 Esc 均可关闭。',
  '支持键盘操作：聚焦后按 Enter 或空格展开，↑ / ↓ 移动高亮，Enter 选中，Tab 关闭。',
  '选择器用于从有限选项中选择，选项超过 8 个时提供搜索；需要自由输入时改用输入框。',
  '未选择时用辅助色占位文字，已选择时用正文色，占位符不承载字段名称。',
  '边框常规取中性色第 6 阶，悬停与聚焦切换为主题色第 9 阶，聚焦再叠加浅色外发光，展开时箭头旋转并转为品牌色。',
  '下拉面板与触发器左对齐、宽度一致，阴影用二级阴影，不叠加多重阴影。',
  '选项文字用主文字色，悬停使用中性填充（比页底深一阶，白底面板上也看得出高亮），选中使用品牌浅色底与品牌色文字并在右侧显示勾选，禁用选项降为辅助色且不可点击。',
  '面板空间不足时向上展开，最大高度 288px，超出部分在面板内滚动。',
  '多选时已选项以标签形式回填到触发器内部，超出单行时触发器高度自适应。',
  '错误提示固定显示在选择器下方，使用危险色文字，不改变选择器高度。',
  '选择器颜色与表单内其他控件一致，不单独自定色值。',
  '全站选择器的尺寸与状态色保持一致，同一表单内不出现两种规格。',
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

export default function SelectPage() {
  return (
    <div className="page">
      <PageHeader
        title="选择器"
        description="从预设选项里选一项或多项，点开下拉即选。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础与状态</h2>
          <p className="section-desc">
            默认、悬停、聚焦、已选择、错误、禁用六种状态，均可在页面上直接点击展开下拉。未选择时使用占位符文字色，已选择时使用正文色，错误态在下方补充提示。
          </p>
        </div>
        <div className="demo-panel">
          <div className="sel-demo-grid">
            <div className="sel-field">
              <span className="sel-field-label">默认</span>
              <Select options={TRANSPORT_TYPES} placeholder="请选择运输类型" ariaLabel="运输类型" />
            </div>
            <div className="sel-field">
              <span className="sel-field-label">悬停</span>
              <Select
                options={TRANSPORT_TYPES}
                placeholder="请选择运输类型"
                visualState="hover"
                ariaLabel="运输类型-悬停"
              />
            </div>
            <div className="sel-field">
              <span className="sel-field-label">聚焦</span>
              <Select
                options={TRANSPORT_TYPES}
                placeholder="请选择运输类型"
                visualState="focus"
                ariaLabel="运输类型-聚焦"
              />
            </div>
            <div className="sel-field">
              <span className="sel-field-label">已选择</span>
              <Select options={TRANSPORT_TYPES} defaultValue="零担运输" ariaLabel="运输类型-已选择" />
            </div>
            <div className="sel-field">
              <span className="sel-field-label">错误</span>
              <Select
                options={PAYMENT_METHODS}
                placeholder="请选择结算方式"
                error
                helperText="结算方式不能为空"
                ariaLabel="结算方式"
              />
            </div>
            <div className="sel-field">
              <span className="sel-field-label">禁用</span>
              <Select options={TRANSPORT_TYPES} placeholder="暂不可选" disabled ariaLabel="运输类型-禁用" />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">选项检索</h2>
          <p className="section-desc">
            超过 8 个选项就不要让人肉眼找：展开即出现检索框，输入即时收窄，无匹配时给一句空态而不是空盒子。选项由接口拉取时用加载态占位。
          </p>
        </div>
        <div className="demo-panel">
          <div className="sel-demo-grid">
            <div className="sel-field">
              <span className="sel-field-label">可检索</span>
              <Select
                options={CITIES}
                placeholder="输入关键字筛选城市"
                showSearch
                searchPlaceholder="搜索城市"
                ariaLabel="城市-可检索"
              />
            </div>
            <div className="sel-field">
              <span className="sel-field-label">加载中</span>
              <Select options={[]} placeholder="正在拉取城市" loading ariaLabel="城市-加载中" />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">尺寸</h2>
          <p className="section-desc">与小、默认、大三档输入框同高，同一表单内选择器与输入框保持同一尺寸。</p>
        </div>
        <div className="demo-panel">
          <div className="sel-demo-grid">
            <div className="sel-field">
              <span className="sel-field-label">小 28px</span>
              <Select options={TRANSPORT_TYPES} size="sm" placeholder="小尺寸" ariaLabel="小尺寸运输类型" />
            </div>
            <div className="sel-field">
              <span className="sel-field-label">默认 32px</span>
              <Select options={TRANSPORT_TYPES} placeholder="默认尺寸" ariaLabel="默认尺寸运输类型" />
            </div>
            <div className="sel-field">
              <span className="sel-field-label">大 36px</span>
              <Select options={TRANSPORT_TYPES} size="lg" placeholder="大尺寸" ariaLabel="大尺寸运输类型" />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">多选</h2>
          <p className="section-desc">
            多选时已选值以标签回填到触发器内部，标签使用品牌浅色底、主题色第 9 阶文字与 3px 圆角，点击标签上的关闭图标即可移除；触发器高度随标签行数自适应，箭头保持垂直居中。
          </p>
        </div>
        <div className="demo-panel">
          <div className="sel-demo-grid">
            <div className="sel-field">
              <span className="sel-field-label">已选 2 项</span>
              <Select
                multiple
                options={CITIES}
                defaultValue={['杭州市', '宁波市']}
                ariaLabel="城市-多选已选"
              />
            </div>
            <div className="sel-field">
              <span className="sel-field-label">未选择</span>
              <Select multiple options={CITIES} placeholder="请选择城市" ariaLabel="城市-多选未选" />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">下拉面板</h2>
          <p className="section-desc">
            点击触发器展开真实下拉面板：选项按常用 / 其他分组并带分隔线，选中项使用品牌浅色底并在右侧显示勾选，禁用项降为辅助色且不可点击。面板向上或向下展开由可用空间决定。
          </p>
        </div>
        <div className="demo-panel">
          <div className="sel-panel-demo">
            <span className="sel-field-label">分组 · 选中 · 禁用</span>
            <Select
              options={TRANSPORT_TYPES_GROUPED}
              defaultValue="冷链运输"
              ariaLabel="运输类型-分组"
            />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">结构规格</h2>
          <p className="section-desc">触发器与输入框共用同一套高度、圆角与内边距；下拉面板使用中圆角与二级阴影悬浮于页面之上。</p>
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
          <p className="section-desc">选择器、下拉面板与选项状态的颜色全站统一，不单独自定色阶。</p>
        </div>
        <SpecTable
          head={['变量名', '色值', '选择器中的用途']}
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
          <p className="section-desc">选择器的状态与输入框一一对应，避免同一表单内出现两种交互反馈。</p>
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
