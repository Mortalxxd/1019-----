import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Form, FormItem, InputTag, Space, Tag } from '../components/ds'

const NOTES = [
  '标签输入用于「一条记录挂多个短词」：关键词、线路、监管事项。要填一段话请用文本域，标签会把它切成一条条，读起来更碎。',
  '回车与逗号都能成词，中文输入法打出的「，」也应识别成词，不要要求用户切到英文标点。',
  '同一标签不重复添加：重复时静默忽略即可，弹提示反而是噪音。',
  '上限要给得明确（如最多 5 个），到上限后输入框换成「最多 5 个」提示，而不是让用户敲进去再报错。',
  '退格删最后一个标签是必须有的快捷路径，否则删一个词还要回到行尾点小叉。',
  '标签文案要短：一个标签超过 6 个字就该考虑换成「一行一条」的列表，而不是硬塞成一个长色块。',
]

export default function InputTagPage() {
  const [tags, setTags] = useState<string[]>(['危化品', '长途客运'])
  const [limited, setLimited] = useState<string[]>(['成都'])
  const [empty, setEmpty] = useState<string[]>([])

  return (
    <div className="page">
      <PageHeader
        title="标签输入"
        description="把多个短词收进一个字段，用于关键词、线路等多标签字段。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">增删标签</h2>
          <p className="section-desc">
            输入文字后回车即成词；已有词上点叉删除，光标在空输入框里按退格删最后一个。词与词之间不留分隔符，靠色块区分。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 默认形态</span>
              <InputTag ariaLabel="监管关键词" value={tags} onChange={setTags} placeholder="输入关键字后回车" />
              <span className="demo-hint">回车、逗号都能成词；当前 {tags.length} 个</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 上限 3 个</span>
              <InputTag ariaLabel="覆盖区县" value={limited} onChange={setLimited} maxCount={3} placeholder="输入区县名" />
              <span className="demo-hint">到上限后输入框提示「最多 3 个」</span>
            </div>
          </div>
          <div className="demo-block">
            <span className="demo-label">③ 空态</span>
            <InputTag ariaLabel="途经站点" value={empty} onChange={setEmpty} placeholder="尚未添加任何标签" />
            <span className="demo-hint">空态也要能直接输入，不要只显示一个空盒子</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">多个短词</h2>
          <p className="section-desc">
            「监管事项」是一组可多选的短词，用标签输入比多选下拉快：键盘一路敲完不停手，且能看到已填的全部内容。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <Form layout="vertical">
                <FormItem label="监管事项" hint="回车或逗号分隔，最多 5 个">
                  <InputTag ariaLabel="监管事项" value={limited} onChange={setLimited} maxCount={5} placeholder="如：超限超载" />
                </FormItem>
              </Form>
            </div>
            <div className="demo-block">
              <span className="demo-label">当前值</span>
              <Space size="sm" wrap>
                {limited.length ? (
                  limited.map((tag) => (
                    <Tag key={tag} tone="blue">
                      {tag}
                    </Tag>
                  ))
                ) : (
                  <span className="demo-hint">暂未添加</span>
                )}
              </Space>
              <span className="demo-hint">多个短词各占一个标签，不拼成一段文字</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">都是「多个值」，区别在值的来源是否封闭、文案是否长。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">标签输入</Tag>
            <span className="demo-hint">值可自由输入、文案短，如关键词、途经站点</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">多选下拉</Tag>
            <span className="demo-hint">值来自固定集合、选项多到记不住，如监管事项字典</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">文本域</Tag>
            <span className="demo-hint">要成段的说明文字，如处置经过</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">标签一旦多而长，字段就变成了列表，得不偿失。</p>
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
