import PageHeader from '../components/PageHeader'
import { Button, Comment, Space, Tag } from '../components/ds'

const NOTES = [
  '评论用于「对同一条记录的多轮意见」：审批留言、工单处理经过。只留一句说明的用文本域，不用评论。',
  '头像 + 姓名 + 时间是必须的三段，缺一个就没法判断「谁在什么时候说的」。',
  '嵌套只允许一层：第三层开始缩进已经把正文挤没了，改用「@某人」引用。',
  '操作（回复 / 删除 / 撤回）跟在正文下面，不要放在右上角：右上角容易和关闭、更多混淆。',
  '历史评论不可编辑，只能撤回或补充：能改就会有人悄悄改口径。',
  '条数超过 5 条要折叠，默认只展示最近 3 条 + 「展开全部」。',
]

export default function CommentPage() {
  return (
    <div className="page">
      <PageHeader
        title="评论"
        description="把一条记录下的多轮意见按时间排开，用于留痕场景。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础用法</h2>
          <p className="section-desc">
            三段信息缺一不可；正文用次要文字色，姓名与时间才抢注意力。
          </p>
        </div>
        <div className="demo-stack">
          <Comment
            author="张敏"
            avatarText="张"
            time="11-26 10:40"
            content="材料齐全，同意进入复核。车辆年检报告有效期到 2027-08，无需补充。"
            actions={
              <Space size="sm">
                <Button variant="text" size="small">
                  回复
                </Button>
                <Button variant="text" size="small">
                  引用
                </Button>
              </Space>
            }
          />
          <Comment
            author="王振"
            avatarText="王"
            time="11-26 14:05"
            content="复核退回：缺少罐体检验报告，请补传后再提交。"
            actions={
              <Space size="sm">
                <Button variant="text" size="small">
                  回复
                </Button>
              </Space>
            }
          >
            <Comment
              author="林悦"
              avatarText="林"
              time="11-26 16:22"
              content="已补传罐体检验报告 3 份，麻烦再看一次。"
            />
          </Comment>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">与时间轴</h2>
          <p className="section-desc">都在讲过程，区别在「有没有人说」。</p>
        </div>
        <div className="demo-stack">
          <Space size="md" wrap>
            <Tag tone="blue">评论</Tag>
            <span className="demo-hint">有作者、有观点，允许来回讨论</span>
          </Space>
          <Space size="sm" wrap>
            <Tag tone="green">时间轴</Tag>
            <span className="demo-hint">系统记录的状态变更，没有观点</span>
          </Space>
          <Space size="sm" wrap>
            <Tag tone="amber">折叠面板</Tag>
            <span className="demo-hint">把评论整体收起来时用它做容器</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">评论是留痕，不是聊天。</p>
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
