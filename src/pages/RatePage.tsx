import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Form, FormItem, Rate, Space, Tag } from '../components/ds'

const NOTES = [
  '评分是「主观评价」，不是「客观状态」：满意度、服务质量用它；进度、完成率用进度条。',
  '默认 5 星就够。真要 10 星要么是问卷式的细粒度打分，要么干脆改成尺规题，别让人一格格数。',
  '需要区分「半分」的场景才开半星：满意度调研常开，内部打分不必，半星会把点选变成微操。',
  '只读展示要带读数（4.5 / 5），否则用户只能靠数星星猜；星星满格不满一格的边缘最容易看错。',
  '一屏里不要出现两种星数：有的 5 星有的 10 星，读者会拿两种分数直接比。',
  '已提交的评分一般不允许再改，改就用「重新评价」显式动作，而不是留一个永远可点的星星。',
]

export default function RatePage() {
  const [score, setScore] = useState(4)
  const [half, setHalf] = useState(4.5)
  const [fixed] = useState(3)
  const [empty, setEmpty] = useState(0)

  return (
    <div className="page">
      <PageHeader
        title="评分"
        description="用一排星收一个主观评分，可只读展示分值。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">点星打分</h2>
          <p className="section-desc">
            悬停预览、点击落值；右侧可带读数。空值时显示空心星，不要默认给满分。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 5 星整分</span>
              <Rate value={score} onChange={setScore} showText />
              <span className="demo-hint">当前 {score} 分</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 允许半星</span>
              <Rate value={half} onChange={setHalf} allowHalf showText />
              <span className="demo-hint">点星的左半边取半格，右半边取整格</span>
            </div>
          </div>
          <div className="demo-block">
            <span className="demo-label">③ 未评分</span>
            <Rate value={empty} onChange={setEmpty} showText />
            <span className="demo-hint">0 分时全是空心星，不默认塞满分</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">满意度</h2>
          <p className="section-desc">
            满意度是必填项，但不要用「默认 3 分」偷懒：预填一个中间值等于替用户回答了。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <Form layout="vertical">
              <FormItem label="服务满意度" required hint="1 分很不满意，5 分非常满意">
                <Rate value={score} onChange={setScore} showText />
              </FormItem>
            </Form>
          </div>
          <div className="demo-block">
            <span className="demo-label">只读展示</span>
            <Space size="md">
              <Rate value={fixed} readOnly showText ariaLabel="历史评分" />
              <Tag tone="amber">已提交，不可修改</Tag>
            </Space>
            <span className="demo-hint">历史记录用只读态，再改走「重新评价」</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">都能表达「几分」，区别在谁给分。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">评分</Tag>
            <span className="demo-hint">用户主观打分，如满意度、服务质量</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">进度条</Tag>
            <span className="demo-hint">系统算出的完成度，用户不能改</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">标签</Tag>
            <span className="demo-hint">档位化的结论，如「优秀 / 合格 / 不合格」</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">星星好看，但最容易被用来凑装饰。</p>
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
