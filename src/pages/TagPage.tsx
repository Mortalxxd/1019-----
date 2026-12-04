import type { ReactNode } from 'react'
import Icon from '../icons'
import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import { tagToken, tagTones } from '../data/variables'

const TAG_STYLES = [
  {
    key: 'light',
    label: '浅色',
    className: 'is-light',
    desc: '浅色底 + 同色系文字，列表状态的默认样式，信息密度最高。',
  },
  {
    key: 'soft',
    label: '浅描边',
    className: 'is-soft',
    desc: '浅色底 + 同色系描边，比浅色多一层边界，适合状态需要快速扫读的列表。',
  },
  {
    key: 'outline',
    label: '描边',
    className: 'is-outline',
    desc: '白底 + 同色系描边，视觉最轻，适合浅色底或密集区域。',
  },
  {
    key: 'solid',
    label: '实色',
    className: 'is-solid',
    desc: '第 9 阶饱和底 + 纯白文字，强调程度最高，一屏内控制数量。',
  },
  {
    key: 'pill',
    label: '圆角',
    className: 'is-light is-pill',
    desc: '胶囊外形 + 浅色底，适合筛选项、分类与可点击标签。',
  },
]

const LIST_ROWS = [
  { id: 'GD-20261026-0184', type: '同城配送', tone: 'orange', time: '10:24' },
  { id: 'GD-20261026-0179', type: '跨城运输', tone: 'cyan', time: '10:12' },
  { id: 'GD-20261026-0176', type: '仓储入库', tone: 'purple', time: '09:58' },
  { id: 'GD-20261026-0168', type: '干线运输', tone: 'green', time: '09:31' },
  { id: 'GD-20261026-0155', type: '同城配送', tone: 'red', time: '09:07' },
]

const ICON_TAGS = [
  { tone: 'green', status: '已完成', icon: 'check' },
  { tone: 'amber', status: '待处理', icon: 'clock' },
  { tone: 'red', status: '已异常', icon: 'alert' },
  { tone: 'lime', status: '已归档', icon: 'archive' },
]

const SIZE_ROWS = [
  { item: '高度', spec: '22px', usage: '与 14px 字号配套；列表等紧凑区域不低于 20px' },
  { item: '字号', spec: '14px', usage: '正文字号，不随标签数量放大' },
  { item: '左右内边距', spec: '8px', usage: '与 8px 间距网格一致，各类样式保持统一' },
  { item: '圆角', spec: '4px', usage: '小圆角；圆角标签为胶囊形' },
  { item: '图标 / 状态点', spec: '14px / 4px', usage: '统一继承文字色；图标与文字间距 4px，状态点 6px，关闭图标 12px、与文字间距 2px' },
  { item: '标签间距', spec: '8px', usage: '同行多个标签使用 8px 间距，换行后行距 8px' },
]

const NOTES = [
  '一个标签只表达一个状态，文字控制在 2–4 个汉字；同一业务的状态色在全站保持一致。',
  '10 个色调同取 12 阶色板的固定阶位（浅底 3 / 描边 7 / 实色 9 / 文字 10），因此不同色调并排时亮度与文字对比度一致。',
  '列表默认使用浅色样式；浅描边用于需要快速扫读的状态列；实色只用于当前行或高优先级，一屏不超过 1–2 个。',
  '颜色跟随业务状态而非个人偏好：待接单橙、待处理琥珀、进行中品牌蓝、已完成绿、已异常红，其余状态按工单流转顺序复用紫、天蓝、青、粉、黄绿。',
  '新增状态时先复用已有色调，10 个色调仍不够再扩展色板，不允许在页面内直接写十六进制色值。',
  '状态点与图标二选一，同一列表不要同时使用；图标 14px、状态点 4px，均继承标签文字色。',
  '可关闭标签用于已选筛选条件，关闭按钮与文字同色，悬停时只加深按钮底色，不改变状态语义色。',
  '实色样式取第 9 阶饱和底 + 纯白文字；黄绿第 9 阶过亮且白字仅 1.35:1，单独取第 11 阶深黄绿保持同样亮度。',
  '标签不换行、不使用粗体，避免与列表主字段、页面标题争夺视觉层级。',
]

function toneStatus(key: string): string {
  return tagTones.find((tone) => tone.key === key)?.status ?? ''
}

function TagIcon({ name }: { name: string }) {
  return (
    <span className="tag-icon" aria-hidden="true">
      <Icon name={name} size={14} />
    </span>
  )
}

/** 单个样式 / 形态的展示块：名称、类名、适用场景与效果在同一张卡片内 */
function TagSpec({
  title,
  meta,
  desc,
  children,
}: {
  title: string
  meta: string
  desc: string
  children: ReactNode
}) {
  return (
    <article className="tag-spec">
      <div className="tag-spec-head">
        <h3 className="tag-spec-title">{title}</h3>
        <code className="tag-spec-meta">{meta}</code>
      </div>
      <p className="tag-spec-desc">{desc}</p>
      <div className="tag-spec-preview">{children}</div>
    </article>
  )
}

const TAG_VARIANTS = [
  {
    key: 'dot',
    title: '状态点',
    meta: '.tag-dot',
    desc: '在文字前加 4px 圆点强化状态识别，与图标二选一，同一列表不混用。',
  },
  {
    key: 'icon',
    title: '带图标',
    meta: '.tag-icon',
    desc: '图标 14px 且继承文字色，用于补充动作或来源语义，一列只保留一种图标。',
  },
  {
    key: 'closable',
    title: '可关闭',
    meta: '.is-closable',
    desc: '用于已选筛选条件，关闭按钮与文字同色，悬停只加深按钮底色。',
  },
  {
    key: 'pill-closable',
    title: '圆角可关闭',
    meta: '.is-pill .is-closable',
    desc: '胶囊外形搭配关闭按钮，常见于筛选条与搜索条件区。',
  },
]

export default function TagPage() {
  return (
    <div className="page">
      <PageHeader
        title="标签"
        description="标记列表里的业务状态，色调区分状态类别。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">列表状态标签</h2>
          <p className="section-desc">
            列表中状态列默认使用浅色样式，同一列只出现状态色，不混入操作色；状态文字与标签颜色一一对应。
          </p>
        </div>
        <SpecTable
          head={['工单编号', '业务类型', '状态', '更新时间']}
          cellClass={['mono', 'td-muted', undefined, 'mono td-muted']}
          rows={LIST_ROWS.map((row) => ({
            key: row.id,
            cells: [
              row.id,
              row.type,
              <span className={`tag is-light is-${row.tone}`} key={`${row.id}-status`}>
                {toneStatus(row.tone)}
              </span>,
              row.time,
            ],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">标签样式</h2>
          <p className="section-desc">
            每种样式独立成卡：标题给出样式名称，说明写明适用场景，下方为该样式在 10 个色调下的实际效果。样式之间只改变底色、描边与圆角，色调由 <span className="mono">标签专用色板</span> 统一给定，不随样式改动。
          </p>
        </div>
        <div className="demo-panel">
          <div className="tag-spec-grid">
            {TAG_STYLES.map((style) => (
              <TagSpec key={style.key} title={style.label} meta={`.${style.className.split(' ').join(' .')}`} desc={style.desc}>
                {tagTones.map((tone) => (
                  <span className={`tag ${style.className} is-${tone.key}`} key={tone.key}>
                    {tone.status}
                  </span>
                ))}
              </TagSpec>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">状态点与图标</h2>
          <p className="section-desc">
            在同一套色调与样式之上叠加语义元素：状态点、图标都继承标签文字色，可关闭标签用于已选筛选条件，关闭按钮与文字同色。
          </p>
        </div>
        <div className="demo-panel">
          <div className="tag-spec-grid">
            {TAG_VARIANTS.map((variant) => (
              <TagSpec key={variant.key} title={variant.title} meta={variant.meta} desc={variant.desc}>
                {variant.key === 'dot' &&
                  tagTones.map((tone) => (
                    <span className={`tag is-light is-${tone.key}`} key={tone.key}>
                      <span className="tag-dot" aria-hidden="true" />
                      {tone.status}
                    </span>
                  ))}
                {variant.key === 'icon' &&
                  ICON_TAGS.map((item) => (
                    <span className={`tag is-light is-${item.tone}`} key={item.status}>
                      <TagIcon name={item.icon} />
                      {item.status}
                    </span>
                  ))}
                {variant.key === 'closable' &&
                  tagTones.map((tone) => (
                    <span className={`tag is-soft is-${tone.key} is-closable`} key={tone.key}>
                      {tone.status}
                      <button type="button" className="tag-close" aria-label={`移除${tone.status}标签`}>
                        <Icon name="close" size={12} />
                      </button>
                    </span>
                  ))}
                {variant.key === 'pill-closable' &&
                  tagTones.map((tone) => (
                    <span className={`tag is-light is-pill is-${tone.key} is-closable`} key={tone.key}>
                      {tone.status}
                      <button type="button" className="tag-close" aria-label={`移除${tone.status}标签`}>
                        <Icon name="close" size={12} />
                      </button>
                    </span>
                  ))}
              </TagSpec>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">尺寸与结构</h2>
          <p className="section-desc">标签固定为 22px 高、14px 字号，圆角与间距跟随设计变量，不因色调不同而改变尺寸。</p>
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
          <p className="section-desc">
            10 个色调全部取自安驾融合平台 12 阶色板，阶位固定：浅底第 3 阶、描边第 7 阶、实色第 9 阶、文字第 10 阶；实色底文字统一纯白。切换样式不改变色调，也不新增独立色值。
          </p>
        </div>
        <SpecTable
          head={['色调', '状态', '浅色背景 · 第 3 阶', '描边 · 第 7 阶', '实色底 · 第 9 阶', '文字 · 第 10 阶']}
          cellClass={['td-strong', undefined, undefined, undefined, undefined, undefined]}
          rows={tagTones.map((tone) => ({
            key: tone.key,
            cells: [
              tone.name,
              <span className={`tag is-light is-${tone.key}`} key={`${tone.key}-status`}>
                {tone.status}
              </span>,
              ...(['bg', 'border', 'solid', 'text'] as const).map((part) => {
                const token = tagToken(tone.key, part)
                return (
                  <span className="table-color" key={`${tone.key}-${part}`}>
                    <span className="table-swatch" style={{ background: `var(--${token})` }} aria-hidden="true" />
                    <span className="mono">{token}</span>
                  </span>
                )
              }),
            ],
          }))}
        />
        <ul className="note-list">
          {tagTones.map((tone) => (
            <li className="note-item" key={tone.key}>
              <span className="note-dot" aria-hidden="true" />
              {tone.name} · {tone.status}：{tone.usage}
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">标签是辅助信息，规则越克制，列表的主次关系越清晰。</p>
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
