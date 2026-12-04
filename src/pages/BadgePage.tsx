import Icon from '../icons'
import PageHeader from '../components/PageHeader'
import { Avatar, Badge, Space, Tag } from '../components/ds'

const NOTES = [
  '徽标只表达「有多少条待处理」，不表达状态好坏；状态用标签，不用徽标。',
  '数字超过 99 一律封顶显示 99+，避免角标撑宽把标题挤走。',
  '没有数字但需要提示「有新内容」时用小圆点，圆点不携带数量，用户点进去才知道具体条数。',
  '一个入口上只挂一个徽标；侧边目录的计数与顶栏铃铛的计数不要重复表达同一件事。',
]

export default function BadgePage() {
  return (
    <div className="page">
      <PageHeader
        title="徽标"
        description="挂在图标或头像角上，表示待处理数量或新内容。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">形态</h2>
          <p className="section-desc">
            数字徽标带底带白字，可封顶；小圆点只占 8px，用于无法给出精确数量的场景。两种形态都不额外加描边，靠底色与宿主分离。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">数字 / 封顶 / 小圆点</span>
              <Space size="lg">
                <Badge count={5} />
                <Badge count={128} />
                <Badge dot />
                <Badge count={0} showZero />
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">语义 · 危险 / 信息 / 中性</span>
              <Space size="lg">
                <Badge count={12} tone="danger" />
                <Badge count={3} tone="info" />
                <Badge count={8} tone="neutral" />
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">挂载位置</h2>
          <p className="section-desc">
            徽标的宿主决定它的位置：图标挂在右上角、头像挂在右上角、文字计数跟在文案后面。宿主尺寸不变，徽标浮在角上不挤占布局。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">图标入口</span>
              <Space size="lg">
                <Badge count={3}>
                  <span className="demo-icon-host">
                    <Icon name="bell" size={18} />
                  </span>
                </Badge>
                <Badge dot>
                  <span className="demo-icon-host">
                    <Icon name="message" size={18} />
                  </span>
                </Badge>
                <Badge count={26} tone="info">
                  <span className="demo-icon-host">
                    <Icon name="inbox" size={18} />
                  </span>
                </Badge>
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">头像与列表项</span>
              <Space size="lg">
                <Badge dot>
                  <Avatar name="张伟" />
                </Badge>
                <Space size="sm">
                  <span>待审核运单</span>
                  <Badge count={8} />
                </Space>
                <Space size="sm">
                  <span>异常工单</span>
                  <Badge count={2} tone="danger" />
                </Space>
              </Space>
            </div>
            <div className="demo-block demo-block-wide">
              <span className="demo-label">侧边目录的计数：与导航文字同一行，不压字</span>
              <Space direction="vertical" size="sm">
                <Space size="sm">
                  <Icon name="clipboard-list" size={16} />
                  <span>运单管理</span>
                  <Badge count={128} tone="neutral" />
                </Space>
                <Space size="sm">
                  <Icon name="alert-triangle" size={16} />
                  <span>异常处理</span>
                  <Badge count={7} />
                </Space>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">
            徽标说「几条」，标签说「什么状态」。同一个单元格里两者同时出现时，标签在左、徽标在右，徽标不参与标签的色调体系。
          </p>
        </div>
        <div className="demo-stack">
          <Space size="lg" wrap>
            <Space size="sm">
              <Tag tone="amber" dot>
                待接单
              </Tag>
              <Badge count={12} tone="neutral" />
            </Space>
            <Space size="sm">
              <Tag tone="blue" dot>
                运输中
              </Tag>
              <Badge count={48} tone="neutral" />
            </Space>
            <Space size="sm">
              <Tag tone="red" dot>
                异常
              </Tag>
              <Badge count={2} />
            </Space>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">徽标是注意力资源，一屏内出现三处以上就失去提示作用。</p>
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
