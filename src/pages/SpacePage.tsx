import type { ReactNode } from 'react'
import { Button, DataTable } from '../components/ds'
import Icon from '../icons'
import PageHeader from '../components/PageHeader'

interface ScaleStep {
  value: string
  token: string
  usage: string
}

/** 10 档间距阶梯，取值为 4 的倍数，与 size-1 ~ size-10 一一对应 */
const SCALE: ScaleStep[] = [
  { value: '4px', token: 'size-1', usage: '图标与文字、状态点与文字之间，紧贴但不相接' },
  { value: '8px', token: 'size-2', usage: '同一组的按钮、标签、复选框彼此的间隔' },
  { value: '12px', token: 'size-3', usage: '紧凑列表的行内间距、表单项内部元素' },
  { value: '16px', token: 'size-4', usage: '表单字段之间、表格单元格左右的常规留白' },
  { value: '20px', token: 'size-5', usage: '工具栏与内容之间、紧凑卡片之间' },
  { value: '24px', token: 'size-6', usage: '卡片内边距、页面区块之间的间距' },
  { value: '28px', token: 'size-7', usage: '大区块内部留白' },
  { value: '32px', token: 'size-8', usage: '内容区上下的过渡留白' },
  { value: '36px', token: 'size-9', usage: '大模块之间的分隔' },
  { value: '40px', token: 'size-10', usage: '页面内容区左右留白' },
]

interface CoreStep {
  value: string
  token: string
  title: string
  desc: string
  demo: 'icon' | 'group' | 'field' | 'block'
}

/** 日常页面最常用的四档：从上到下依次是更小的层级 */
const CORE: CoreStep[] = [
  {
    value: '4px',
    token: 'size-1',
    title: '图标间距',
    desc: '图标、状态点与文字之间，紧贴但不相接。',
    demo: 'icon',
  },
  {
    value: '8px',
    token: 'size-2',
    title: '组内间距',
    desc: '同一组的按钮、标签、复选框彼此的间隔。',
    demo: 'group',
  },
  {
    value: '16px',
    token: 'size-4',
    title: '内容间距',
    desc: '表单字段之间、表格单元格左右的常规留白。',
    demo: 'field',
  },
  {
    value: '24px',
    token: 'size-6',
    title: '区块间距',
    desc: '卡片内边距与页面区块之间的分隔。',
    demo: 'block',
  },
]

const ALIGNS = [
  { key: 'start', label: '顶部对齐', className: 'is-start' },
  { key: 'center', label: '居中对齐', className: 'is-center' },
  { key: 'end', label: '底部对齐', className: 'is-end' },
  { key: 'baseline', label: '基线对齐', className: 'is-baseline' },
]

const NOTES = [
  '间距只取 4 的倍数，从阶梯里选，不做 10px、18px 这类临时值。',
  '先判断层级再取值：组内间距 < 卡片内边距 < 区块间距，层级不可倒挂。',
  '相邻两组的间距必须明显大于组内间距，否则分组关系会被视觉抹平。',
  '同一页面内同一类间距只用一个值，例如所有卡片内边距都用 24px。',
  '间距统一由容器留白产生，不用空元素硬撑。',
  '需要压缩信息密度时，优先减少内容，而不是把间距降到 4px 以下。',
]

function TruckIcon() {
  return <Icon name="truck" size={14} />
}

function CoreDemo({ demo }: { demo: CoreStep['demo'] }) {
  if (demo === 'icon') {
    return (
      <span className="sp-chip-icon">
        <TruckIcon />
      </span>
    )
  }
  if (demo === 'group') {
    return (
      <>
        <span className="sp-chip">待接单</span>
        <span className="sp-chip">运输中</span>
      </>
    )
  }
  if (demo === 'field') {
    return (
      <>
        <span className="sp-chip-input" />
        <span className="sp-chip-input" />
      </>
    )
  }
  return (
    <>
      <span className="sp-chip-block" />
      <span className="sp-chip-block" />
    </>
  )
}

interface CaseNote {
  label: string
  value: string
  token: string
}

function Case({
  label,
  desc,
  notes,
  children,
}: {
  label: string
  desc: string
  notes: CaseNote[]
  children: ReactNode
}) {
  return (
    <div className="sp-case">
      <div className="sp-case-main">
        <span className="demo-label">{label}</span>
        <div className="sp-case-stage">{children}</div>
      </div>
      <ul className="sp-case-notes">
        <li className="sp-case-notes-title">间距构成</li>
        {notes.map((note) => (
          <li className="sp-case-note" key={note.label}>
            <span className="sp-case-note-label">{note.label}</span>
            <span className="sp-case-note-fig">
              <span className="mono sp-case-note-value">{note.value}</span>
              <span className="mono sp-case-note-token">{note.token}</span>
            </span>
          </li>
        ))}
        <li className="sp-case-desc">{desc}</li>
      </ul>
    </div>
  )
}

export default function SpacePage() {
  return (
    <div className="page">
      <PageHeader
        title="间距"
        description="间距取 4 的倍数，用统一档位表达层级。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">间距阶梯</h2>
          <p className="section-desc">
            10 档间距从 4px 到 40px 逐级递增，条形按真实像素绘制，可直接看出彼此的倍数关系。日常页面绝大多数场景只需要
            4、8、16、24 四档。
          </p>
        </div>
        <div className="sp-scale">
          {SCALE.map((step) => (
            <div className="sp-scale-row" key={step.token}>
              <span className="sp-scale-value">{step.value}</span>
              <span className="mono sp-scale-token">{step.token}</span>
              <span className="sp-scale-track">
                <span className="sp-scale-bar" style={{ width: step.value }} />
              </span>
              <span className="sp-scale-usage">{step.usage}</span>
            </div>
          ))}
        </div>
        <p className="section-footnote">
          阶梯相邻两档差 4px，跨两档相当于翻倍。需要"更松一点"时先升一档，不要在半档之间取值。
        </p>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">四档核心间距</h2>
          <p className="section-desc">
            四档分别对应四种层级关系：图标与文字、组内元素、内容、区块。判断元素关系后直接取对应档位，不需要每次重新目测。
          </p>
        </div>
        <div className="sp-core-grid">
          {CORE.map((step) => (
            <div className="sp-core" key={step.token}>
              <div className="sp-core-head">
                <span className="sp-core-value">{step.value}</span>
                <span className="mono sp-core-token">{step.token}</span>
              </div>
              <span className="sp-core-title">{step.title}</span>
              <p className="sp-core-desc">{step.desc}</p>
              <div className="sp-core-demo" style={{ gap: step.value }}>
                <CoreDemo demo={step.demo} />
              </div>
            </div>
          ))}
        </div>
        <p className="section-footnote">
          层级要求：图标间距 4 ≤ 组内间距 8 ＜ 内容间距 16 ≤ 区块间距 24，数字小的层级始终在更内层。
        </p>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">典型场景</h2>
          <p className="section-desc">
            三个最常见的组合场景：卡片、表单、表格。每个示例都是真实间距渲染，右侧标注该场景用到的间距构成。
          </p>
        </div>
        <div className="sp-case-list">
          <Case
            label="卡片 · 内边距与垂直节奏"
            desc="卡片内边距取 24px；标题与描述是一组，用 8px；描述与操作区之间需要更大间隔，用 16px。"
            notes={[
              { label: '卡片内边距', value: '24px', token: 'size-6' },
              { label: '标题 ↔ 描述', value: '8px', token: 'size-2' },
              { label: '描述 ↔ 操作按钮', value: '16px', token: 'size-4' },
              { label: '按钮之间', value: '8px', token: 'size-2' },
            ]}
          >
            <div className="sp-card-demo">
              <div className="sp-card-head">
                <span className="sp-card-title">运单详情</span>
                <span className="tag is-soft is-cyan">运输中</span>
              </div>
              <p className="sp-card-desc">TB20241019001 · 宁波远洋物流 · 宁波 → 上海</p>
              <div className="sp-card-actions">
                <Button type="button" variant="primary" size="small">
                  查看运单
                </Button>
                <Button type="button" variant="tertiary" size="small">
                  导出
                </Button>
              </div>
            </div>
          </Case>

          <Case
            label="表单 · 字段内与字段间"
            desc="标签与控件属于同一字段，用 8px；提示文字更贴近控件，用 4px；字段之间用 16px，与底部按钮之间用 24px 收束整组。"
            notes={[
              { label: '标签 ↔ 控件', value: '8px', token: 'size-2' },
              { label: '控件 ↔ 提示文字', value: '4px', token: 'size-1' },
              { label: '字段 ↔ 字段', value: '16px', token: 'size-4' },
              { label: '表单 ↔ 按钮', value: '24px', token: 'size-6' },
              { label: '按钮之间', value: '8px', token: 'size-2' },
            ]}
          >
            <div className="sp-form-demo">
              <div className="sp-field">
                <span className="sp-field-label">客户名称</span>
                <span className="sp-input-demo">宁波远洋物流</span>
                <span className="sp-field-help">用于开票与对账，需与合同保持一致</span>
              </div>
              <div className="sp-field">
                <span className="sp-field-label">运输线路</span>
                <span className="sp-input-demo">宁波 → 上海</span>
              </div>
              <div className="sp-form-actions">
                <Button type="button" variant="primary" size="small">
                  保存
                </Button>
                <Button type="button" variant="tertiary" size="small">
                  取消
                </Button>
              </div>
            </div>
          </Case>

          <Case
            label="表格 · 单元格与行内组合"
            desc="单元格左右内边距固定 16px，行高统一由间距体系控制；图标与文字属于同一信息，用 4px；相邻操作是独立入口，用 16px 拉开。"
            notes={[
              { label: '单元格左右内边距', value: '16px', token: 'size-4' },
              { label: '图标 ↔ 文字', value: '4px', token: 'size-1' },
              { label: '操作链接之间', value: '16px', token: 'size-4' },
            ]}
          >
            <DataTable
              className="sp-table"
              stickyFirst={false}
              pager={false}
              columns={[
                {
                  key: 'no',
                  title: '运单',
                  ellipsis: false,
                  render: (row: { no: string; amount: string }) => (
                    <span className="sp-icon-text">
                      <TruckIcon />
                      {row.no}
                    </span>
                  ),
                },
                {
                  key: 'amount',
                  title: '应付金额（元）',
                  align: 'right',
                  className: 'ds-table-num',
                  ellipsis: false,
                },
                {
                  key: 'actions',
                  title: '操作',
                  render: () => (
                    <>
                      <Button type="button" variant="text">
                        详情
                      </Button>
                      <Button type="button" variant="text">
                        编辑
                      </Button>
                    </>
                  ),
                },
              ]}
              rows={[
                { no: 'TB20241019001', amount: '12,800.00' },
                { no: 'TB20241019002', amount: '6,450.00' },
              ]}
              rowKey={(row) => row.no}
            />
          </Case>
        </div>
        <p className="section-footnote">
          页面级间距不重复叠加：页面左右留白 40px 统一提供，卡片之间 24px 统一提供。
        </p>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">排列与换行</h2>
          <p className="section-desc">
            间距解决"隔多远"，对齐解决"从哪开始"。高度不一致的元素并排时默认居中对齐；宽度不可控的集合允许换行，换行后行间距与列间距保持一致。
          </p>
        </div>
        <div className="demo-panel">
          <div className="sp-align-grid">
            {ALIGNS.map((align) => (
              <div className="sp-align-item" key={align.key}>
                <span className="demo-label">
                  {align.label}
                  <span className="mono sp-align-token">{align.key}</span>
                </span>
                <div className={`sp-align-stage ${align.className}`}>
                  <span className="sp-align-box is-tall">高</span>
                  <span className="sp-align-box">中</span>
                  <span className="sp-align-box is-short">矮</span>
                </div>
              </div>
            ))}
          </div>
          <div className="sp-wrap-item">
            <span className="demo-label">
              自动换行
              <span className="mono sp-align-token">间距 8px</span>
            </span>
            <div className="sp-wrap-demo">
              {['全部订单', '待接单', '运输中', '已完成', '已取消', '异常工单', '超时未接单', '待结算'].map(
                (item) => (
                  <span className="sp-chip" key={item}>
                    {item}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">间距是页面秩序的基础，宁可统一，不做逐处微调。</p>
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