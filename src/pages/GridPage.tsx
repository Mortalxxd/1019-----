import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import { Col, Row } from '../components/ds'

const BASE_GRIDS = [
  { key: '24', spans: [24] },
  { key: '12-12', spans: [12, 12] },
  { key: '8-8-8', spans: [8, 8, 8] },
  { key: '6-6-6-6', spans: [6, 6, 6, 6] },
  { key: '4 × 6', spans: [4, 4, 4, 4, 4, 4] },
]

const GUTTERS = [
  { key: '8px', value: 8 },
  { key: '16px', value: 16 },
  { key: '24px', value: 24 },
]

const OFFSETS = [
  { span: 8, offset: 0, label: '8 列' },
  { span: 8, offset: 8, label: '8 列 · 左空 8 列' },
  { span: 6, offset: 6, label: '6 列 · 左空 6 列' },
]

const JUSTIFIES = [
  { key: 'start', label: '左对齐', className: 'is-justify-start' },
  { key: 'center', label: '居中', className: 'is-justify-center' },
  { key: 'end', label: '右对齐', className: 'is-justify-end' },
  { key: 'between', label: '两端对齐', className: 'is-justify-between' },
]

const BREAKPOINTS = [
  { name: 'xs', value: '< 576px', usage: '手机竖屏，栅格默认单列堆叠' },
  { name: 'sm', value: '≥ 576px', usage: '手机横屏、小平板' },
  { name: 'md', value: '≥ 768px', usage: '平板竖屏，可承载双列卡片' },
  { name: 'lg', value: '≥ 992px', usage: '桌面端，中后台常规工作宽度' },
  { name: 'xl', value: '≥ 1200px', usage: '宽屏，展示完整数据看板' },
]

const NOTES = [
  '栅格总宽固定为 24 份，列宽随容器自适应，不使用固定像素列宽。',
  '同一行内所有列的份数之和不得超过 24，超出部分自动换行。',
  '区块间隔只使用 8px、16px、24px 三档，与间距变量保持一致。',
  '页面主体内容优先按 24 栅格排布；卡片内部的小结构使用 flex 间距即可。',
  '低于 lg 断点时，多列内容需要降为单列，避免出现横向滚动。',
]

export default function GridPage() {
  return (
    <div className="page">
      <PageHeader
        title="栅格"
        description="把页面横向切成 24 等份，用于对齐排列的布局。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础栅格</h2>
          <p className="section-desc">
            每列指定占用的份数，同一行的份数合计为 24 时正好撑满一行。
          </p>
        </div>
        <div className="grid-demo-list">
          {BASE_GRIDS.map((grid) => (
            <div className="grid-demo-block" key={grid.key}>
              <span className="demo-label mono">{grid.key}</span>
              <Row gutter="md">
                {grid.spans.map((span, index) => (
                  <Col span={span} key={`${grid.key}-${index}`}>
                    <div className="grid-demo-cell">{span}</div>
                  </Col>
                ))}
              </Row>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">区块间隔</h2>
          <p className="section-desc">
            列与列之间的间隔只有 8px、16px、24px 三档取值。
          </p>
        </div>
        <div className="grid-demo-list">
          {GUTTERS.map((gutter) => (
            <div className="grid-demo-block" key={gutter.key}>
              <span className="demo-label mono">间隔 {gutter.key}</span>
              <Row gutter={gutter.value}>
                {[0, 1, 2, 3].map((index) => (
                  <Col span={6} key={index}>
                    <div className="grid-demo-cell">6</div>
                  </Col>
                ))}
              </Row>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">栅格偏移</h2>
          <p className="section-desc">
            在列左侧留出空列，用于控制内容的起始位置，不支持向右偏移溢出。
          </p>
        </div>
        <div className="grid-demo-list">
          {OFFSETS.map((item) => (
            <div className="grid-demo-block" key={item.label}>
              <span className="demo-label mono">{item.label}</span>
              <Row gutter="md">
                <Col span={item.span} offset={item.offset}>
                  <div className="grid-demo-cell">{item.span}</div>
                </Col>
              </Row>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">栅格对齐</h2>
          <p className="section-desc">
            列宽合计不足 24 时，整行可按左对齐、居中、右对齐或两端对齐分布。
          </p>
        </div>
        <div className="grid-align-list">
          {JUSTIFIES.map((item) => (
            <div className="grid-align-item" key={item.key}>
              <span className="demo-label">{item.label}</span>
              <Row gutter="md" className={item.className}>
                {[0, 1, 2].map((index) => (
                  <Col span={6} key={index}>
                    <div className="grid-align-cell">6</div>
                  </Col>
                ))}
              </Row>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">响应式断点</h2>
          <p className="section-desc">
            断点按内容承载能力划分，低于断点时多列布局需降级，保证最小可读宽度。缩窄浏览器窗口，示例会从四列降到两列再到单列。
          </p>
        </div>
        <div className="grid-demo-list">
          <div className="grid-demo-block">
            <span className="demo-label mono">随窗口收窄：四列 → 两列 → 单列</span>
            <Row gutter="md">
              {[1, 2, 3, 4].map((index) => (
                <Col span={24} sm={12} md={12} lg={6} key={index}>
                  <div className="grid-demo-cell">{index}</div>
                </Col>
              ))}
            </Row>
          </div>
        </div>
        <SpecTable
          head={['断点', '宽度', '典型场景']}
          cellClass={['mono td-strong', 'mono', 'td-muted']}
          rows={BREAKPOINTS.map((item) => ({
            key: item.name,
            cells: [item.name, item.value, item.usage],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">栅格解决的是对齐问题，不承担视觉分组职责。</p>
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
