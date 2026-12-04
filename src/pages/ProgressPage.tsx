import PageHeader from '../components/PageHeader'
import { Progress, Space, Tag } from '../components/ds'

const NOTES = [
  '进度只表达「完成到哪一步」，不表达业务状态；成功 / 失败页用结果页，不要靠进度条颜色替代。',
  '百分比一律取整，不显示小数；数值与进度条同屏时靠右对齐，避免读数时视线来回跳。',
  '环形进度只用于单个强指标（任务完成度、评分），一屏内不超过两个，否则改用线性进度。',
  '没有明确总量时（如长连接、无限加载）不要用进度条，改用加载提示。',
]

const USAGE_ROWS = [
  { label: '存储空间', value: 72, tone: 'primary' as const, hint: '已用 720 MB / 1 GB' },
  { label: '本月账单核对', value: 100, tone: 'success' as const, hint: '128 条运单已全部核对' },
  { label: '车辆定位覆盖率', value: 45, tone: 'warning' as const, hint: '仍有 3 辆车未上报' },
  { label: '异常工单处理率', value: 24, tone: 'danger' as const, hint: '低于 60% 的达标线' },
]

export default function ProgressPage() {
  return (
    <div className="page">
      <PageHeader
        title="进度条"
        description="表示任务的完成比例，有线性与环形两种。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">四种语义</h2>
          <p className="section-desc">
            默认使用主题色；已达标切成功色、接近阈值切警告色、低于达标线切危险色。百分比可关闭，只保留进度条本身。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">进行中 / 已完成</span>
              <Space direction="vertical" size="md" block>
                <Progress percent={68} />
                <Progress percent={100} tone="success" />
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">警告 / 危险</span>
              <Space direction="vertical" size="md" block>
                <Progress percent={45} tone="warning" />
                <Progress percent={24} tone="danger" />
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">不显示百分比</span>
              <Progress percent={62} showText={false} />
            </div>
            <div className="demo-block">
              <span className="demo-label">环形 · 单指标</span>
              <Space size="lg">
                <Progress percent={72} type="ring" />
                <span className="demo-hint">本月任务完成度</span>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">配额与达标率</h2>
          <p className="section-desc">
            进度条很少单独出现，通常左侧是名称、下方是说明。名称与说明都是 14px，只有进度条颜色随达标情况变化。
          </p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="lg" block>
            {USAGE_ROWS.map((row) => (
              <div key={row.label}>
                <div className="demo-row">
                  <span>{row.label}</span>
                  <span className="demo-hint">{row.hint}</span>
                </div>
                <Progress percent={row.value} tone={row.tone} />
              </div>
            ))}
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">列表内短进度</h2>
          <p className="section-desc">
            表格或列表中把进度收窄，与文字同一行显示，宽度不超过 160px，右侧跟随状态标签说明当前阶段。
          </p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="md" block>
            {[
              { name: '运单导入.xlsx', percent: 100, tag: '已完成' },
              { name: '批量派车任务', percent: 64, tag: '执行中' },
            ].map((item) => (
              <Space size="md" key={item.name} align="center">
                <span style={{ minWidth: 140 }}>{item.name}</span>
                <div style={{ width: 160 }}>
                  <Progress percent={item.percent} tone={item.percent === 100 ? 'success' : 'primary'} />
                </div>
                <Tag tone={item.percent === 100 ? 'green' : 'blue'}>{item.tag}</Tag>
              </Space>
            ))}
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">进度条描述过程，不描述结论。</p>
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
