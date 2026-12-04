import PageHeader from '../components/PageHeader'
import { Card, Paragraph, Space, Tag, Text, Title } from '../components/ds'
import Icon from '../icons'

const NOTES = [
  '文字层级最多三档：标题、正文、说明。再往下分就是靠颜色和加粗硬凑层级，读的人看不出差别，只会觉得脏。',
  '正文字号不得小于 14px。说明文字也是 14px，靠颜色（次要 / 辅助）区分主次，而不是把小字再缩小。',
  '语义色只表达语义：危险、成功、警告。不要用蓝色强调「重要」，那是字重与位置的职责。',
  '省略必须给全文入口：单行截断配 title 或悬停提示，多行截断在详情页展示完整内容。截断了却看不到全文，等于信息丢失。',
  '不要用文字颜色表达状态。状态用标签（Tag）或状态点，颜色 + 文字一起出现才不依赖色觉。',
  '排版结构优先，字号其次：同一块内容用「标题 + 说明 + 操作」的固定顺序，比换三种字号更容易扫读。',
]

export default function TypographyPage() {
  return (
    <div className="page">
      <PageHeader
        title="文字排版"
        description="统一字号、语义色与字重，不逐处手写样式。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">标题档位</h2>
          <p className="section-desc">
            标题的语义层级与字号档分开给：不给字号时按层级自动取，1 / 2 级标题 24px，3 级标题 20px，4 级及以下 16px。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <Title level={1}>1 级标题 · 页面主标题</Title>
            <Title level={2}>2 级标题 · 区块标题</Title>
            <Title level={3}>3 级标题 · 卡片标题</Title>
            <Title level={4}>4 级标题 · 分组标题</Title>
          </div>
          <div className="demo-block">
            <Title level={3} size="title-3">
              3 级标签 + 24px 字号
            </Title>
            <Title level={4} size="title-1" weight="medium">
              4 级标签 + 16px 字号 + 中等字重
            </Title>
            <span className="demo-hint">语义层级与视觉档位分开给，便于「标签不跳级、视觉按需调」</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">正文与说明</h2>
          <p className="section-desc">
            正文与说明同为 14px，靠语义色分主次。危险、成功、警告只在真的表达这三种含义时用。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <Text>主要文字：用于表格单元格、表单值的默认层级</Text>
            <Text tone="secondary">次要文字：用于字段说明、辅助描述</Text>
            <Text tone="tertiary">辅助文字：用于时间戳、来源这类弱信息</Text>
            <Text tone="disabled">禁用文字：不可用的选项或字段</Text>
          </div>
          <div className="demo-block">
            <Space size="md">
              <Tag tone="green">成功</Tag>
              <Text tone="success">核验通过</Text>
              <Tag tone="amber">警告</Tag>
              <Text tone="warning">证书 30 天后到期</Text>
              <Tag tone="red">危险</Tag>
              <Text tone="danger">资质已过期</Text>
            </Space>
            <span className="demo-hint">语义色总和标签一起出现，不单靠颜色传达状态</span>
          </div>
          <div className="demo-block">
            <Text size="caption" tone="tertiary">
              说明字号档（14px）：用于注释与脚注
            </Text>
            <Text weight="semibold">加粗用于需要扫读跳出的关键词</Text>
            <Space size="sm">
              <Text code>T-1042</Text>
              <Text tone="tertiary" size="caption">编号、字段名这类原文用代码样式，别用等宽字体承担普通正文</Text>
            </Space>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">省略与截断</h2>
          <p className="section-desc">
            列表里的长名称必须收敛：单行省略用于表名、企业名；多行截断用于描述。两种都要给全文入口。
          </p>
        </div>
        <div className="demo-stack">
          <Card title="列表项的三段结构" subtitle="标题 + 次要说明 + 辅助时间">
            <Space size="md">
              <Icon name="truck" size={20} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, width: 320 }}>
                <Text truncate weight="medium">
                  成都锦江运输集团有限公司危险品运输分公司
                </Text>
                <Text truncate tone="tertiary" size="caption">
                  统一社会信用代码 91510100MA6C****XK · 经营状态：存续
                </Text>
                <Text tone="tertiary" size="caption">
                  最近更新 2026-11-25 17:40
                </Text>
              </div>
            </Space>
            <Paragraph>
              描述类长文本用段落组件：行高放宽，超过两行时折成多行截断，完整内容在详情页展示。段落不要设固定宽度，交给容器。
            </Paragraph>
          </Card>
          <span className="demo-hint">单行省略要有宽度上限，否则永远不会触发</span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">层级靠结构，不靠字号堆叠。</p>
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
