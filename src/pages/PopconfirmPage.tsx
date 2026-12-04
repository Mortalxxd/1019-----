import PageHeader from '../components/PageHeader'
import { Popconfirm, Space, Tag, Button } from '../components/ds'

const NOTES = [
  '气泡确认用于「一次性、不可撤销、但影响面单一」的动作，如删除单条记录、停用单条配置。',
  '确认文案必须写清后果：标题一句话说做什么，说明一句话说会怎样，不写「确定要执行吗」。',
  '需要用户输入原因或选择范围时不要用气泡确认，改用居中弹窗；涉及整批数据时用抽屉复核。',
  '同一列表里不要给每一行都挂确认气泡，删除应在行内直接完成，或收进「更多」菜单后再确认。',
]

export default function PopconfirmPage() {
  return (
    <div className="page">
      <PageHeader
        title="气泡确认"
        description="在按钮旁浮出确认气泡，点确定才执行动作。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">结构与文案</h2>
          <p className="section-desc">
            标题说明要做什么，说明补充后果，底部固定「取消 / 确定」两个按钮，确定按钮在右。没有说明时只保留标题一行。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">仅标题</span>
              <Popconfirm title="确认删除该运单？" onConfirm={() => undefined}>
                <Button type="button" variant="tertiary" size="small">
                  删除运单
                </Button>
              </Popconfirm>
            </div>
            <div className="demo-block">
              <span className="demo-label">标题 + 后果说明</span>
              <Popconfirm
                title="确认停用该数据源？"
                description="停用后所有引用它的数据集将无法刷新，已发布的服务不受影响。"
                confirmText="停用"
                onConfirm={() => undefined}
              >
                <Button type="button" variant="tertiary" size="small">
                  停用数据源
                </Button>
              </Popconfirm>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">行内确认</h2>
          <p className="section-desc">
            列表里的「启用 / 停用」是典型场景：动作可逆但影响立即生效，用气泡确认既不打散页面也不至于误点。删除类动作才需要红色按钮。
          </p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="md" block>
            {[
              { name: '华东 MySQL 主库', status: '已启用', tone: 'green' as const, action: '停用' },
              { name: '上游运单推送接口', status: '已停用', tone: 'amber' as const, action: '启用' },
            ].map((row) => (
              <div className="demo-row" key={row.name}>
                <Space size="sm">
                  <span>{row.name}</span>
                  <Tag tone={row.tone}>{row.status}</Tag>
                </Space>
                <Popconfirm
                  title={`确认${row.action}「${row.name}」？`}
                  description={row.action === '停用' ? '停用后相关数据集将停止刷新。' : '启用后会立即开始同步。'}
                  confirmText={row.action}
                  onConfirm={() => undefined}
                >
                  <Button type="button" variant="tertiary" size="small">
                    {row.action}
                  </Button>
                </Popconfirm>
              </div>
            ))}
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">按「需要用户做多少事」排序：只读提示 → 只读面板 → 二次确认 → 填写表单。</p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="md">
            <Space size="sm">
              <Tag tone="blue">气泡提示</Tag>
              <span className="demo-hint">只读一句话，悬停即现</span>
            </Space>
            <Space size="sm">
              <Tag tone="cyan">弹出面板</Tag>
              <span className="demo-hint">只读一段内容，可带跳转操作</span>
            </Space>
            <Space size="sm">
              <Tag tone="amber">气泡确认</Tag>
              <span className="demo-hint">读一句话后点确定，不输入</span>
            </Space>
            <Space size="sm">
              <Tag tone="red">居中弹窗 / 抽屉</Tag>
              <span className="demo-hint">需要填写内容或核对整批数据</span>
            </Space>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">确认气泡是「防误点」，不是「走流程」。</p>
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
