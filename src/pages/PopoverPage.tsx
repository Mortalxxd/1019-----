import PageHeader from '../components/PageHeader'
import { Avatar, Divider, Popover, Space, Tag, Button } from '../components/ds'

const NOTES = [
  '弹出面板承载「看一眼就好」的补充内容；需要用户确认动作时用气泡确认，需要填表时用抽屉。',
  '面板宽度按内容自适应并夹在 200–360px 之间，超过 360px 就该改用抽屉；面板内不做滚动，内容多说明入口选错了。',
  '一屏内同时只允许一个弹出面板打开，点空白处或按 Esc 关闭。',
  '不要在面板里放表格或长列表，那是抽屉的职责。',
]

const NOTICES = [
  { title: '批量导入已完成', time: '10:24', desc: '共 128 条运单，成功 128 条，失败 0 条。' },
  { title: '有 3 辆车定位中断', time: '09:52', desc: '中断超过 2 小时，请联系司机确认设备状态。' },
]

export default function PopoverPage() {
  return (
    <div className="page">
      <PageHeader
        title="弹出面板"
        description="点击后浮出一块轻量内容，比抽屉更轻。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">结构</h2>
          <p className="section-desc">
            面板固定由标题、正文、脚部操作三段组成，按需取舍：只有说明时不带标题，只有信息时不带操作。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">仅正文</span>
              <Popover content="当前列表按创建时间倒序，仅展示近 30 天的运单。">
                <span className="demo-chip-text">查看列表说明</span>
              </Popover>
            </div>
            <div className="demo-block">
              <span className="demo-label">标题 + 正文</span>
              <Popover title="计费重算法" content="取体积重与实际重的较大值，体积重 = 长×宽×高 ÷ 6000。">
                <span className="demo-chip-text">计费重怎么算？</span>
              </Popover>
            </div>
            <div className="demo-block">
              <span className="demo-label">带脚部操作</span>
              <Popover
                title="筛选条件"
                content="已启用：状态 = 运输中；客户 = 宁波远洋物流。"
                footer={
                  <>
                    <Button type="button" variant="text" size="small">
                      清空
                    </Button>
                    <Button type="button" variant="primary" size="small">
                      应用
                    </Button>
                  </>
                }
              >
                <span className="demo-chip-text">打开筛选面板</span>
              </Popover>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">业务场景</h2>
          <p className="section-desc">
            顶栏用面板承载通知与账号信息，列表页用面板承载说明与快捷操作。面板始终从触发器位置展开，不做全屏遮罩。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">通知列表</span>
              <Popover
                title="通知"
                content={
                  <Space direction="vertical" size="md">
                    {NOTICES.map((item, index) => (
                      <div key={item.title}>
                        {index > 0 && <Divider />}
                        <div className="demo-row">
                          <span>{item.title}</span>
                          <span className="demo-hint">{item.time}</span>
                        </div>
                        <p className="demo-hint">{item.desc}</p>
                      </div>
                    ))}
                  </Space>
                }
                footer={
                  <Button type="button" variant="text" size="small">
                    查看全部通知
                  </Button>
                }
              >
                <span className="demo-chip-text">3 条未读通知</span>
              </Popover>
            </div>
            <div className="demo-block">
              <span className="demo-label">账号信息</span>
              <Popover
                title="张伟"
                content={
                  <Space size="md">
                    <Avatar name="张伟" size="large" />
                    <Space direction="vertical" size="sm">
                      <span className="demo-hint">调度主管 · 华东大区</span>
                      <Tag tone="blue">企业管理员</Tag>
                    </Space>
                  </Space>
                }
                footer={
                  <Button type="button" variant="tertiary" size="small">
                    退出登录
                  </Button>
                }
              >
                <Avatar name="张伟" />
              </Popover>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">四个浮层控件的分工：提示 &lt; 面板 &lt; 气泡确认 &lt; 抽屉。</p>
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
