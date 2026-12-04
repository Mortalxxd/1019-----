import PageHeader from '../components/PageHeader'
import { Carousel, Space, Tag } from '../components/ds'

const sample = (label: string, from: string, to: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="960" height="360" fill="url(#g)"/><text x="480" y="196" font-family="PingFang SC, sans-serif" font-size="34" fill="#ffffff" text-anchor="middle">${label}</text></svg>`,
  )}`

const NOTES = [
  '轮播用于「几条同等重要的宣传/公告轮着给」；只有一条时不要做轮播，直接铺一张图。',
  '自动播放要慢（5 秒以上），并支持悬停暂停：闪得快的横幅没人能读完。',
  '必给圆点指示与左右按钮，并支持键盘 ← →：只靠手指滑动的轮播在桌面端等于不可用。',
  '张数控制在 3–5 张，超过 5 张用户基本只会看第一张。',
  '每一张都要能独立看懂：用户可能只看到第二张，文案不能依赖「上一张说了什么」。',
  '轮播不承载关键操作：重要入口不要只放在第二张里。',
]

export default function CarouselPage() {
  return (
    <div className="page">
      <PageHeader
        title="轮播"
        description="一块位置轮着放几条同等重要的内容。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">自动播放</h2>
          <p className="section-desc">
            默认手动切换；开启自动轮播后每 5 秒翻一张，鼠标移入自动暂停。圆点与左右按钮始终可用。
          </p>
        </div>
        <div className="demo-stack">
          <Carousel
            autoPlay={5000}
            height={240}
            ariaLabel="平台公告"
            slides={[
              { key: 'a', content: <img src={sample('安全培训月 · 11 月启动', '#1966FF', '#4C86FF')} alt="安全培训月" /> },
              { key: 'b', content: <img src={sample('数据底座 2.0 上线', '#30A46C', '#5CC98D')} alt="数据底座 2.0" /> },
              { key: 'c', content: <img src={sample('大屏模板库新增 8 套', '#EB8D2F', '#F5B65C')} alt="模板库更新" /> },
            ]}
          />
          <span className="demo-hint">悬停暂停；键盘 ← → 也可切换</span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">纯文字公告</h2>
          <p className="section-desc">
            没有配图时，用纯文字卡片也能轮播：一张一条，主题 + 时间 + 一句结论。不要为了「好看」硬凑图片。
          </p>
        </div>
        <div className="demo-stack">
          <Carousel
            height={140}
            autoPlay={0}
            ariaLabel="系统公告"
            slides={[
              {
                key: 'n1',
                content: (
                  <div className="carousel-text-demo">
                    <strong>11 月 30 日 02:00–04:00 系统维护</strong>
                    <span>维护期间数据集成暂停，已排期的任务会自动顺延。</span>
                  </div>
                ),
              },
              {
                key: 'n2',
                content: (
                  <div className="carousel-text-demo">
                    <strong>危运车辆年检材料要求更新</strong>
                    <span>新增「罐体检验报告」，11 月 1 日起执行。</span>
                  </div>
                ),
              },
            ]}
          />
          <Space size="sm" wrap>
            <Tag tone="blue">3–5 张</Tag>
            <Tag tone="green">5 秒以上</Tag>
            <Tag tone="amber">每张独立可读</Tag>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">轮播的价值在第 2、3 张也有人看，所以别把重点都放第一张。</p>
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
