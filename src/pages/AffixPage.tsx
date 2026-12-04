import { useEffect, useMemo, useRef, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Affix, BackTop, Button, Space, Tag } from '../components/ds'

const NOTES = [
  '固钉用于「操作条要一直够得着」：保存、提交、筛选这类按钮别让用户滚回顶部找。',
  '一次只钉一条：上下都钉会让内容区只剩中间一条缝。',
  '钉住的东西必须自带底色与细边，否则滚动内容会从它背后穿过去，字叠字。',
  '回到顶部只在长页面给（超过两屏）；短页面浮一个按钮反而挡内容。',
  '出现阈值按「一屏高度」定：默认 320px 是经验值，长表单页可以调到 480px。',
  '回到顶部是兜底，不替代页内目录：用户在长文档里需要的是「跳到哪一节」，不是回到起点。',
]

export default function AffixPage() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [showTip, setShowTip] = useState(false)

  const container = useMemo(() => () => scrollRef.current, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const onScroll = () => setShowTip(el.scrollTop > 200)
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="page">
      <PageHeader
        title="固钉与回到顶部"
        description="操作栏滚动时钉在顶部，长页面给一个回顶出口。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">钉住操作条</h2>
          <p className="section-desc">
            在这个滚动区里往下滚：操作条会停在顶部，内容从它下面穿过。固钉只在滚动容器内部生效。
          </p>
        </div>
        <div className="demo-stack">
          <div className="affix-demo-scroll" ref={scrollRef}>
            <Affix top={0} className="affix-demo-bar">
              <span>核验任务 · 共 12 条</span>
              <Space size="sm">
                <Button variant="tertiary" size="small">
                  导出
                </Button>
                <Button variant="primary" size="small">
                  批量通过
                </Button>
              </Space>
            </Affix>
            {Array.from({ length: 12 }, (_, index) => (
              <div className="affix-demo-row" key={index}>
                <span className="mono">T-{1042 + index}</span>
                <span>危化运输企业年度核验（第 {index + 1} 条）</span>
                <Tag tone={index % 3 === 0 ? 'blue' : index % 3 === 1 ? 'amber' : 'green'}>
                  {index % 3 === 0 ? '进行中' : index % 3 === 1 ? '待开始' : '已完成'}
                </Tag>
              </div>
            ))}
            <BackTop target={container} threshold={200} right={16} bottom={16} />
          </div>
          <span className="demo-hint">
            滚动超过 200px 后右下角出现回到顶部按钮（本演示把阈值调小了，正式页面用 320px）
            {showTip ? ' · 当前已超过阈值' : ''}
          </span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">双底栏</h2>
          <p className="section-desc">
            长表单常见的做法：操作条钉在顶部（随时能提交），底部再留一条固定操作区（滚到底也能提交）。两条的按钮必须一致，不要一边「保存」一边「提交」。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">钉住的操作条</span>
              <div className="affix-demo-bar is-static">
                <span>新增核验任务</span>
                <Space size="sm">
                  <Button variant="tertiary" size="small">
                    取消
                  </Button>
                  <Button variant="primary" size="small">
                    保存
                  </Button>
                </Space>
              </div>
              <span className="demo-hint">底色 + 下边框，滚过去时不透内容</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">什么时候不用固钉</span>
              <span className="demo-hint">
                内容本身只有一屏、或者操作条上只有次要动作时不要钉：钉住会吃掉顶部一段高度，滚动区变得很局促。
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">固钉是「让操作别跑」，不是「把信息钉死」。</p>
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
