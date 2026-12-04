import PageHeader from '../components/PageHeader'
import TokenTable from '../components/TokenTable'
import { Button } from '../components/ds'
import { borderColorTokens } from '../data/variables'

const ALIGNS = [
  { key: 'center', label: '居中', className: '' },
  { key: 'start', label: '居左', className: ' is-left' },
  { key: 'end', label: '居右', className: ' is-right' },
]

const NOTES = [
  '分割线只用于区隔同层级内容，不用于装饰；区块之间优先使用留白区分。',
  '默认使用 1px 实线，颜色取中性色边框；需要弱化时改用虚线，不降低颜色对比。',
  '带文字分割线用于分组标题，文字取辅助文字色、字号弱于正文。',
  '垂直分割线只用于行内文本、链接之间的分隔，高度随文字行高，不单独设置固定高度。',
]

export default function DividerPage() {
  return (
    <div className="page">
      <PageHeader
        title="分割线"
        description="在同级内容之间画一条线，明确信息层级。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">水平分割线</h2>
          <p className="section-desc">
            默认形态为一条 1px 实线，左右撑满容器宽度，上下不留额外间距。
          </p>
        </div>
        <div className="demo-panel">
          <p className="divider-demo-text">运营看板 · 今日概览</p>
          <div className="ds-divider" />
          <p className="divider-demo-text">订单总量、履约率与异常工单在此汇总。</p>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">带文字分割线</h2>
          <p className="section-desc">
            文字嵌入分割线中，用于分组标题。文字位置支持居中、居左、居右三种对齐方式。
          </p>
        </div>
        <div className="demo-panel">
          <div className="divider-demo-stack">
            {ALIGNS.map((align) => (
              <div className="divider-demo-item" key={align.key}>
                <div className={`ds-divider is-with-text${align.className}`}>
                  <span>{align.label}</span>
                </div>
                <span className="btn-size-label">
                  {align.label}
                  <span className="mono">{align.key}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">虚线分割线</h2>
          <p className="section-desc">
            虚线用于弱化分隔感，常见于列表末尾的“加载更多”或表单分组之间。
          </p>
        </div>
        <div className="demo-panel">
          <p className="divider-demo-text">已加载 20 条记录</p>
          <div className="ds-divider is-dashed" />
          <p className="divider-demo-text">继续下拉加载更多</p>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">垂直分割线</h2>
          <p className="section-desc">
            垂直分割线只用于同一行内的文本或链接之间，高度跟随文字行高。
          </p>
        </div>
        <div className="demo-panel">
          <div className="divider-vertical-row">
            <span className="divider-vertical-text">订单编号</span>
            <span className="ds-divider-vertical" aria-hidden="true" />
            <span className="divider-vertical-text">创建时间</span>
            <span className="ds-divider-vertical" aria-hidden="true" />
            <Button variant="text" onClick={() => undefined}>
              查看详情
            </Button>
            <span className="ds-divider-vertical" aria-hidden="true" />
            <Button variant="text" onClick={() => undefined}>
              导出
            </Button>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">颜色变量</h2>
          <p className="section-desc">分割线颜色统一取自中性色边框，不单独定义透明度。</p>
        </div>
        <TokenTable items={borderColorTokens} />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">分割线是弱分隔手段，过多使用会让页面变得零碎。</p>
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
