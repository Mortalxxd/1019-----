import Icon from '../icons'
import PageHeader from '../components/PageHeader'
import { Divider, Link, Space } from '../components/ds'

const NOTES = [
  '链接只用于跳转，不承担「保存 / 提交」这类动作；动作一律用按钮，避免同一行里链接与按钮混用造成误点。',
  '同一段落里放一个链接就够，多个链接会削弱主次；需要并列入口时用「文字按钮」代替。',
  '外链必须带外链图标并在新窗口打开，站内跳转不加图标，靠文字颜色表达可点击。',
  '禁用态回落为辅助文字色，也不出浅底块，让用户明确「这里点不动」而不是「点了没反应」。',
]

export default function LinkPage() {
  return (
    <div className="page">
      <PageHeader
        title="链接"
        description="跳到别的页面或外部站点，靠颜色与悬停浅底示意可点。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">形态与状态</h2>
          <p className="section-desc">
            默认态为主题色，悬停出现浅底块并加深一阶；禁用态回落为辅助文字色。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">默认 / 悬停 / 禁用</span>
              <Space direction="vertical" size="sm">
                <Link href="#/components/link">查看运单详情</Link>
                <Link href="#/components/link">悬停时出现浅底块</Link>
                <Link disabled>已失效的链接</Link>
              </Space>
            </div>
            <div className="demo-block">
              <span className="demo-label">带图标 · 站内跳转与外链</span>
              <Space direction="vertical" size="sm">
                <Link href="#/components/link">
                  进入应用管理
                  <Icon name="arrow-right" size={12} />
                </Link>
                <Link href="#/components/link">
                  开放平台文档
                  <Icon name="external-link" size={12} />
                </Link>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">使用场景</h2>
          <p className="section-desc">
            链接最常出现在说明文字、表格行与详情页里。判断标准是：用户离开当前上下文去别处，用链接；留在当前页面改变数据，用按钮。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">说明文字内嵌</span>
              <p className="demo-hint">
                批量导入前请先下载 <Link href="#/components/link">运单模板</Link>，填好后连同原始单据一起上传。
              </p>
            </div>
            <div className="demo-block">
              <span className="demo-label">行内并排 · 用垂直分割线隔开</span>
              <Space size="sm">
                <Link href="#/components/link">查看</Link>
                <Divider vertical />
                <Link href="#/components/link">编辑</Link>
                <Divider vertical />
                <Link disabled>删除</Link>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">链接是最轻的交互入口，用得多会让页面失去重心。</p>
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
