import PageHeader from '../components/PageHeader'
import { Result, Space, Tag, Button } from '../components/ds'

const NOTES = [
  '结果页用于「一个流程已经结束」的时刻：提交完成、导入结束、支付成功。它替代整页表单，而不是弹窗。',
  '标题写结论（成功 / 失败），说明写下一步怎么办；一个结果页最多两个操作，主操作在左。',
  '成功页不需要给用户额外信息时可以不写说明，只留标题与「返回列表」；不要为了凑内容加无关统计。',
  '失败页必须写清失败原因与可重试的路径，不说「系统繁忙」这类无法行动的话。',
]

export default function ResultPage() {
  return (
    <div className="page">
      <PageHeader
        title="结果页"
        description="流程结束时用一句结论和必要的操作收尾。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">四种状态</h2>
          <p className="section-desc">
            四套插画同一构图（浅底圆 + 文档 + 圆形徽标 + 点缀），只换配色与徽标符号：成功用对勾、警告用感叹号、失败用叉号、信息用小写
            i。插画尺寸固定 114×114，换状态时标题与按钮位置不跳动。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">成功</span>
              <Result status="success" title="运单已创建" description="等待调度分配车辆，预计 30 分钟内完成派车。" />
            </div>
            <div className="demo-block">
              <span className="demo-label">警告 · 部分成功</span>
              <Result status="warning" title="导入完成，但有条目被跳过" description="成功 126 条，跳过 2 条（客户名称重复）。" />
            </div>
            <div className="demo-block">
              <span className="demo-label">失败</span>
              <Result status="danger" title="结算失败" description="银行返回账户信息不匹配，请核对开户行与账号后重试。" />
            </div>
            <div className="demo-block">
              <span className="demo-label">信息</span>
              <Result status="primary" title="正在生成对账单" description="数据量较大，生成完成后会通过站内信通知你。" />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">带操作</h2>
          <p className="section-desc">
            结果页的操作按「下一步做什么」排序：主操作完成后回到列表，次操作查看详情或再次提交。最多两个按钮。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">成功 · 返回列表 / 查看详情</span>
              <Result
                status="success"
                title="提交成功"
                description="运单 YD2026102600184 已进入调度队列。"
                extra={
                  <>
                    <Button type="button" variant="tertiary" size="small">
                      返回列表
                    </Button>
                    <Button type="button" variant="primary" size="small">
                      查看运单
                    </Button>
                  </>
                }
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">失败 · 重试 / 联系支持</span>
              <Result
                status="danger"
                title="上传失败"
                description="文件超过 10MB 上限，请压缩后重新上传。"
                extra={
                  <>
                    <Button type="button" variant="tertiary" size="small">
                      联系支持
                    </Button>
                    <Button type="button" variant="primary" size="small">
                      重新上传
                    </Button>
                  </>
                }
              />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">三者都占用内容区，但表达的事完全不同。</p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="md">
            <Space size="sm">
              <Tag tone="green">结果页</Tag>
              <span className="demo-hint">流程结束，有明确的成功 / 失败结论</span>
            </Space>
            <Space size="sm">
              <Tag tone="cyan">空状态</Tag>
              <span className="demo-hint">还没开始或没有数据，需要引导创建</span>
            </Space>
            <Space size="sm">
              <Tag tone="amber">警告提示</Tag>
              <span className="demo-hint">页面内常驻的说明，不打断流程</span>
            </Space>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">结果页是终点，不该成为流程中的一环。</p>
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
