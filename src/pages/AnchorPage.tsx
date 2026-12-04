import { useMemo, useRef, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Anchor, Card, Text } from '../components/ds'
import type { AnchorItem } from '../components/ds'

const SECTIONS: Array<{ id: string; title: string; body: string }> = [
  {
    id: 'anchor-overview',
    title: '一、适用范围',
    body: '适用于一屏放不下、但章节结构稳定的长文档：制度、操作手册、报表说明。章节少于三段时不需要目录，直接读更快。',
  },
  {
    id: 'anchor-structure',
    title: '二、章节结构',
    body: '章节标题要能独立看懂：只写「说明」「详情」这类词，用户滑到目录里也判断不出该点哪一个。层级最多两级，第二级折进正文里做小标题。',
  },
  {
    id: 'anchor-scroll',
    title: '三、滚动与高亮',
    body: '当前章节高亮由滚动位置决定，不靠用户点击记忆。跳转用平滑滚动，落点要留出顶部固钉的高度，否则标题会被操作条盖住。',
  },
  {
    id: 'anchor-a11y',
    title: '四、可访问性',
    body: '目录项就是普通链接，可以被复制、被中键打开，也能被读屏当作目录读出。当前所在章节会单独标注。',
  },
]

const NOTES = [
  '目录只在长文档里出现；正文不到两屏时目录反而占地，把内容挤窄。',
  '章节标题必须自解释，不能只写「说明」「其他」——目录里的文字就是用户唯一的判断依据。',
  '高亮跟随滚动，别只跟随点击：用户用滚轮读到的位置才是「当前」。',
  '跳转落点要扣掉顶部固钉高度，否则标题被操作条压住，读者以为跳错了。',
  '一屏内目录不要超过 10 条；超过就该拆分文档，而不是加个可滚动的目录。',
  '目录不承载导航层级（那是侧栏菜单的事），它只负责「跳到本文的某一段」。',
]

export default function AnchorPage() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null)

  const items: AnchorItem[] = SECTIONS.map((section) => ({
    key: section.id,
    label: section.title,
    id: section.id,
  }))

  const getContainer = useMemo(() => () => containerEl, [containerEl])

  return (
    <div className="page">
      <PageHeader
        title="锚点"
        description="长文档里跟随滚动高亮当前章节的页内目录。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">跟随滚动</h2>
          <p className="section-desc">
            左侧目录、右侧正文。往下滚正文，目录里的当前项会自动跟过去；点目录项则平滑跳转。
          </p>
        </div>
        <div className="demo-stack">
          <div className="anchor-demo" ref={(el) => { scrollRef.current = el; setContainerEl(el) }}>
            <Anchor
              items={items}
              title="本页目录"
              getContainer={getContainer}
              offsetTop={12}
              className="anchor-demo-nav"
            />
            <div className="anchor-demo-body">
              {SECTIONS.map((section) => (
                <section id={section.id} className="anchor-demo-section" key={section.id}>
                  <h3 className="anchor-demo-title">{section.title}</h3>
                  <Text tone="secondary">{section.body}</Text>
                  <Text tone="tertiary">
                    这一段是为了让内容足够长、能滚动，从而看到目录高亮切换的效果。
                  </Text>
                </section>
              ))}
            </div>
          </div>
          <span className="demo-hint">当前章节随滚动自动高亮，不靠点击记忆</span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">与固钉配合</h2>
          <p className="section-desc">
            目录本身可以钉住（随滚动停在顶部），这样读到最后一段时目录仍在视野里。页面左侧已经有一套「本页目录」，长文档里两者只保留一个。
          </p>
        </div>
        <div className="demo-stack">
          <Card title="一个页面只留一套目录" subtitle="侧栏目录负责换页面，锚点目录负责换章节">
            <Text tone="secondary">
              侧栏目录（菜单）解决「去哪个页面」，锚点目录解决「在这个文档的哪一段」。两者同时出现时，把锚点目录放在正文左侧、菜单收进抽屉，避免两条竖排目录并排抢位置。
            </Text>
          </Card>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">目录的价值全在「标题写得准」，写法错了加目录只是加噪音。</p>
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
