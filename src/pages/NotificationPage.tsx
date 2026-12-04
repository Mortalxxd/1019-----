import PageHeader from '../components/PageHeader'
import { Button, notification, Space, Tag } from '../components/ds'

const NOTES = [
  '通知用于「不打断但要知道」的事：后台任务完成、审批到你、系统公告。要用户立刻处理就用弹窗或警告条。',
  '标题一句话说清发生了什么，正文补一句数量或影响范围；不要在标题里写「提示」两个字。',
  '一次最多四条，超出自动挤掉最早的：通知攒够一面墙，用户就再也不看了。',
  '自动关闭时间给足（4.5 秒以上）：带操作按钮的通知，关闭太快等于没给机会点。',
  '同类通知原地替换（「同步中 60%」→「同步完成」），不要叠成两条。',
  '角落位置固定，别让同一种通知一会儿在右上、一会儿在左上。',
  '语义图标与全局提示共用一套（实心圆形徽标 + 成功 / 失败 / 警告 / 信息四种），不要再给通知单独换图标：同一件事出现两个图形，用户会当成两种状态。',
]

export default function NotificationPage() {
  return (
    <div className="page">
      <PageHeader
        title="通知提醒"
        description="停在屏幕角落的异步结果，带标题与操作。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">四种语义</h2>
          <p className="section-desc">
            点按钮在右上角弹出通知；图标与全局提示是同一套语义图形，只有颜色区分语义，标题写事实、正文写细节。
          </p>
        </div>
        <div className="demo-stack">
          <Space size="md" wrap>
            <Button
              variant="secondary"
              onClick={() =>
                notification.success({ title: '同步完成', description: '共导入 1,284 条，跳过 6 条重复数据' })
              }
            >
              成功
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                notification.error({ title: '同步失败', description: '目标库连接超时，已自动重试 2 次' })
              }
            >
              失败
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                notification.warning({ title: '配额即将用尽', description: '本月调用量已用 92%，剩余 8,000 次' })
              }
            >
              警告
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                notification.info({ title: '系统维护通知', description: '11 月 30 日 02:00–04:00 暂停数据集成' })
              }
            >
              信息
            </Button>
          </Space>
          <span className="demo-hint">四条同屏显示，超过后自动挤掉最早的一条</span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">带操作</h2>
          <p className="section-desc">
            任务跑完了，最好的通知不是「请去查看」，而是直接给一个「去看报告」。操作按钮最多一个。
          </p>
        </div>
        <div className="demo-stack">
          <Space size="md" wrap>
            <Button
              variant="primary"
              onClick={() =>
                notification.success({
                  title: '数据集成完成',
                  description: '车辆标准化任务已完成，成功率 99.4%',
                  duration: 8000,
                  action: (
                    <Button variant="text" size="small">
                      查看批次报告
                    </Button>
                  ),
                })
              }
            >
              带操作的通知
            </Button>
            <Button
              variant="tertiary"
              onClick={() => {
                notification.info({ title: '正在同步', description: '已处理 60%…', key: 'sync', duration: 0 })
                window.setTimeout(
                  () =>
                    notification.success({
                      title: '同步完成',
                      description: '共处理 1,284 条',
                      key: 'sync',
                    }),
                  1600,
                )
              }}
            >
              原地替换
            </Button>
            <Button
              variant="tertiary"
              onClick={() =>
                notification.info({
                  title: '左下角出现',
                  description: '不同区域互不遮挡',
                  placement: 'bottom-left',
                })
              }
            >
              左下角
            </Button>
          </Space>
          <div className="demo-block">
            <span className="demo-label">与全局提示的分工</span>
            <Space size="sm" wrap>
              <Tag tone="blue">通知提醒</Tag>
              <span className="demo-hint">标题 + 正文 + 操作，停在角落，适合异步任务结果</span>
            </Space>
            <Space size="sm" wrap>
              <Tag tone="green">全局提示</Tag>
              <span className="demo-hint">一行短句，顶部居中，适合「已保存」这类即时反馈</span>
            </Space>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">通知一多就变成烦人，克制比样式重要。</p>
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
