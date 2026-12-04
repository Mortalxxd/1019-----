import PageHeader from '../components/PageHeader'
import { Avatar, Skeleton, Space, StatCard } from '../components/ds'

const NOTES = [
  '骨架屏只在首次加载出现，且形状必须与真实内容一致：卡片用卡片骨架、列表用行骨架，不要所有场景都用同一段灰条。',
  '加载超过 300ms 才显示骨架，避免一闪而过；超过 5s 仍未返回时改用加载提示并给出「稍后重试」。',
  '骨架屏不做动画以外的交互，不响应点击；它只表示「内容正在来」，不表示「内容为空」。',
  '数据确认为空时用空状态，不要用骨架屏一直转；两者不能互相替代。',
]

export default function SkeletonPage() {
  return (
    <div className="page">
      <PageHeader
        title="骨架屏"
        description="数据没回来先占住版位，加载完不跳版。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">形状选择</h2>
          <p className="section-desc">
            标题 + 正文用于详情与说明块，带头像用于成员与评论，卡片骨架用于工作台指标。三种骨架的间距与真实内容一致。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">标题 + 三段正文</span>
              <Skeleton lines={3} />
            </div>
            <div className="demo-block">
              <span className="demo-label">带头像 · 成员 / 评论</span>
              <Skeleton lines={2} avatar title={false} />
            </div>
            <div className="demo-block">
              <span className="demo-label">纯正文 · 无标题</span>
              <Skeleton lines={4} title={false} />
            </div>
            <div className="demo-block">
              <span className="demo-label">指标卡骨架</span>
              <Skeleton lines={2} />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">前后对齐</h2>
          <p className="section-desc">
            骨架与真实卡片的形状、间距一致，加载完成时只有内容替换、没有结构跳变。同一张指标卡的两个状态如下。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">加载中</span>
              <div className="dsc">
                <Skeleton lines={2} />
              </div>
            </div>
            <div className="demo-block">
              <span className="demo-label">加载完成</span>
              <StatCard label="今日新增运单" value="1,284" unit="单" icon="clipboard-list" tone="primary" hint="较昨日 +12.4%" />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">列表骨架</h2>
          <p className="section-desc">
            列表与表格的骨架按行重复：左侧圆形占位代表头像，右侧两行灰条代表名称与副标题，行高与实际行一致。不要在表格里用一条通栏灰条代替每一行。
          </p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="md" block>
            {[0, 1, 2].map((row) => (
              <div className="dsc-skeleton-row" key={row}>
                <span className="dsc-skeleton-line is-circle" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Skeleton lines={2} title={false} />
                </div>
              </div>
            ))}
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">骨架屏的目标是稳定布局，不是展示加载动画。</p>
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
