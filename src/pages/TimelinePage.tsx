import PageHeader from '../components/PageHeader'
import { Space, Tag, Timeline } from '../components/ds'
import type { TimelineItemData } from '../components/ds'

const NOTES = [
  '时间轴讲的是「一件事的经历」：按时间倒序，最近的在上面。别拿它当导航或步骤条用。',
  '节点最多三档语义（正常、告警、失败），颜色只做辅助，节点文案必须自己说清发生了什么。',
  '每条只写一个动作：把「提交并通过」拆成两条，比一条里塞两个状态更容易读。',
  '超过 8 条就折叠：默认显示最近 5 条 +「查看全部」，否则一条审批流能滚两屏。',
  '时间放右侧就全放右侧，别一半在标题里、一半在描述里。',
  '进行中的那一条要能看出来（描边节点或「进行中」标签），否则用户不知道流程走到哪了。',
]

const APPROVAL: TimelineItemData[] = [
  { key: 'a-1', title: '提交核验申请', description: '林悦 · 危化运输企业年度核验', time: '09:12', tone: 'primary' },
  { key: 'a-2', title: '区级初审通过', description: '锦江区交通运输局 张敏：材料齐全', time: '10:40', tone: 'success' },
  { key: 'a-3', title: '市级复核退回', description: '市局 王振：缺少车辆年检报告', time: '14:05', tone: 'danger' },
  { key: 'a-4', title: '补充材料后重新提交', description: '林悦 上传车辆年检报告 3 份', time: '16:22', tone: 'primary' },
  { key: 'a-5', title: '等待市级复核', description: '预计 1 个工作日内完成', time: '16:23', tone: 'warning' },
]

export default function TimelinePage() {
  return (
    <div className="page">
      <PageHeader
        title="时间轴"
        description="按时间倒序还原一件事的经过，看顺序与转折。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础用法</h2>
          <p className="section-desc">
            默认形态把时间放在标题右侧同一行：内容区宽时最省地方，一眼能对上「几点发生了什么」。节点颜色只承载三种语义。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 审批流转</span>
              <Timeline items={APPROVAL} />
            </div>
            <div className="demo-block">
              <span className="demo-label">② 节点语义</span>
              <Timeline
                items={[
                  { key: 's-1', title: '正常节点', description: '主色：流程推进、提交', time: '10:00', tone: 'primary' },
                  { key: 's-2', title: '成功节点', description: '绿色：通过、完成', time: '10:30', tone: 'success' },
                  { key: 's-3', title: '提醒节点', description: '橙色：待处理、临期', time: '11:00', tone: 'warning' },
                  { key: 's-4', title: '异常节点', description: '红色：退回、失败', time: '11:30', tone: 'danger' },
                  { key: 's-5', title: '中性节点', description: '灰色：仅记录，无状态含义', time: '12:00' },
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">时间独立成列</h2>
          <p className="section-desc">
            审批流里时间字段较长（日期 + 时刻）时，把时间挪到左侧独立一列，正文宽度不被挤压，纵向也好对齐。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">时间在左列</span>
              <Timeline
                mode="label"
                items={APPROVAL.map((item) => ({ ...item, time: `11-26 ${item.time}` }))}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">与步骤条的分工</span>
              <Space size="sm">
                <Tag tone="blue">时间轴</Tag>
                <span className="demo-hint">已经发生的事，有先后、有转折、条数不定</span>
              </Space>
              <Space size="sm">
                <Tag tone="green">步骤条</Tag>
                <span className="demo-hint">将要走的固定流程，条数固定、有当前步</span>
              </Space>
              <Space size="sm">
                <Tag tone="amber">列表</Tag>
                <span className="demo-hint">同构记录堆积，没有先后关系</span>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">时间轴一长就没人看，折叠与摘要比排版更重要。</p>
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
