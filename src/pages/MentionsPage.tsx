import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Form, FormItem, Mentions, Space, Tag } from '../components/ds'
import type { MentionOption } from '../components/ds'

const PEOPLE: MentionOption[] = [
  { value: 'linyue', label: '林悦', description: '产研中心 · 应用管理员' },
  { value: 'chenzhou', label: '陈舟', description: '双流区教育局 · 业务经办' },
  { value: 'zhouke', label: '周珂', description: '龙泉驿交通运输局 · 复核人' },
  { value: 'zhangmin', label: '张敏', description: '锦江区交通运输局 · 初审' },
  { value: 'wangzhen', label: '王振', description: '市局运输管理处 · 复核' },
]

const NOTES = [
  '提及用于「这条消息需要特定的人看到」：审批留言、派单备注。只是通知大家就别用 @，一条公告即可。',
  '输入 @ 才弹候选，候选按姓名或拼音收窄；没有候选就老实打字，不要弹空盒子。',
  '选中后插入「@姓名 + 空格」，与后续文字分开，避免粘成一个词。',
  '候选最多 5–8 个，超出的靠继续输入收窄。',
  '被 @ 的人要在通知里体现（消息中心 + 角标），否则用户不知道自己被点名。',
  '不建议在正文里高亮 @：颜色一多，正文读起来像验证码。',
]

export default function MentionsPage() {
  const [text, setText] = useState('')
  const [note, setNote] = useState('@张敏 材料已补传，请复核。')

  return (
    <div className="page">
      <PageHeader
        title="提及"
        description="输入 @ 唤出人员候选，用于留言中点名到人。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础用法</h2>
          <p className="section-desc">
            光标前出现 @ 才弹面板；继续打字收窄，↑ ↓ 选择、回车插入、Esc 收起。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 自由输入</span>
              <Mentions value={text} onChange={setText} options={PEOPLE} ariaLabel="审批留言" />
              <span className="demo-hint">输入 @ 试试；已输入 {text.length} 字</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 预填内容</span>
              <Mentions value={note} onChange={setNote} options={PEOPLE} ariaLabel="派单备注" />
              <span className="demo-hint">已 @ 的人用姓名插入，后续可以继续补说明</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">复核留言</h2>
          <p className="section-desc">
            留言挂在记录上，需要谁处理就 @ 谁；@ 到的人会收到通知，其余人只在时间轴里看到。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <Form layout="vertical">
                <FormItem label="复核留言" hint="输入 @ 提及同事，被提及的人会收到通知">
                  <Mentions value={note} onChange={setNote} options={PEOPLE} rows={4} ariaLabel="复核留言" />
                </FormItem>
              </Form>
            </div>
            <div className="demo-block">
              <span className="demo-label">当前值</span>
              <Space size="sm" wrap>
                <Tag tone="blue">{note ? `${note.slice(0, 18)}${note.length > 18 ? '…' : ''}` : '空'}</Tag>
              </Space>
              <span className="demo-hint">被 @ 的姓名与正文同字体同字号，只作标记</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">@ 是「叫人」，不是修辞。</p>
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
