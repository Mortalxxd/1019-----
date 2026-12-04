import PageHeader from '../components/PageHeader'
import { Space, Steps, Tag } from '../components/ds'

const NOTES = [
  '步骤条表达「先后顺序」，页签表达「并列关系」；能被并行处理的环节不要拆成步骤。',
  '步骤数量控制在 3–5 步，超过 5 步说明流程可以合并；每一步的标题用动词短语，不超过 6 个字。',
  '已完成步骤显示对勾，当前步骤显示序号并高亮，未开始步骤保持中性；不在当前步骤上额外加说明气泡。',
  '纵向步骤条用于需要展示时间与操作人的场景，横向步骤条用于顶部流程指示，同一页面不同时出现两种。',
  '失败节点只标红不说明原因等于没解决问题：必须同时给出失败原因与可执行的下一步。',
  '点状形态不配序号，也不要在点里塞图标：点的职责只是「位置 + 状态」，文字信息全部放在标题与说明里。',
  '点状轨迹一屏超过 8 个节点就该放弃步骤条，改用时间线；步骤条的优势是「一眼看到全貌」，点太密就失去意义。',
]

export default function StepsPage() {
  return (
    <div className="page">
      <PageHeader
        title="步骤条"
        description="把多步流程拆成有序节点，看清走到第几步。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">横向步骤条</h2>
          <p className="section-desc">
            已完成节点显示对勾并连接为实线，当前节点为实底序号，未开始节点保持描边。节点之间的连线随进度推进变实。
          </p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="lg" block>
            <div className="demo-block">
              <span className="demo-label">第 1 步进行中</span>
              <Steps
                current={0}
                items={[{ title: '创建运单' }, { title: '调度派车' }, { title: '在途运输' }, { title: '签收结算' }]}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">第 2 步进行中 · 前一步已完成</span>
              <Steps
                current={1}
                items={[{ title: '创建运单' }, { title: '调度派车' }, { title: '在途运输' }, { title: '签收结算' }]}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">最后一步</span>
              <Steps
                current={3}
                items={[{ title: '创建运单' }, { title: '调度派车' }, { title: '在途运输' }, { title: '签收结算' }]}
              />
            </div>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">纵向步骤条</h2>
          <p className="section-desc">
            纵向形态把说明挂在节点右侧：第一行是标题，第二行是时间与操作人。已完成节点用对勾，进行中节点用实底序号。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <Steps
              direction="vertical"
              current={2}
              items={[
                { title: '创建运单', description: '10:24 · 调度员 张伟' },
                { title: '调度派车', description: '10:52 · 分配车辆 浙B·8823 / 司机 王强' },
                { title: '在途运输', description: '11:30 · 已离开北仑仓，预计 08:30 到达' },
                { title: '签收结算' },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">驳回重提</h2>
          <p className="section-desc">
            某一环节办理失败或被驳回时，该节点改为危险色并换用警示图标，其后节点回到未开始。此时流程不再前进，需要在页面上给出「为什么失败、下一步做什么」，而不是只把节点变红。
          </p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="lg" block>
            <div className="demo-block">
              <span className="demo-label">审核未通过 · 停在第二步</span>
              <Steps
                current={1}
                items={[
                  { title: '创建运单', status: 'finish' },
                  { title: '调度派车', status: 'error' },
                  { title: '在途运输' },
                  { title: '签收结算' },
                ]}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">纵向形态 · 失败节点带原因</span>
              <Steps
                direction="vertical"
                current={1}
                items={[
                  { title: '创建运单', description: '10:24 · 调度员 张伟', status: 'finish' },
                  {
                    title: '调度派车',
                    description: '11:02 · 车辆核验未通过：行驶证已过期，请更新后重新提交',
                    status: 'error',
                  },
                  { title: '在途运输' },
                  { title: '签收结算' },
                ]}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">修正后重新进入当前环节</span>
              <Steps
                current={1}
                items={[
                  { title: '创建运单', status: 'finish' },
                  { title: '调度派车', description: '重新提交中' },
                  { title: '在途运输' },
                  { title: '签收结算' },
                ]}
              />
            </div>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">点状横向</h2>
          <p className="section-desc">
            点状形态不显示序号，只用一个圆点表示节点：已完成填实、进行中填实并带浅色光环、失败转危险色带光环、未开始保持中性。适合审核进度、问卷进度这类「只关心走到哪、不关心第几步」的场景。
          </p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="lg" block>
            <div className="demo-block">
              <span className="demo-label">第 2 步进行中</span>
              <Steps
                type="dot"
                current={1}
                items={[{ title: '提交材料' }, { title: '材料初审' }, { title: '主管复核' }, { title: '归档完成' }]}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">全部完成</span>
              <Steps
                type="dot"
                current={4}
                items={[{ title: '提交材料' }, { title: '材料初审' }, { title: '主管复核' }, { title: '归档完成' }]}
              />
            </div>
            <div className="demo-block">
              <span className="demo-label">第 3 步失败 · 后续节点回到未开始</span>
              <Steps
                type="dot"
                current={2}
                items={[
                  { title: '提交材料', status: 'finish' },
                  { title: '材料初审', status: 'finish' },
                  { title: '主管复核', status: 'error' },
                  { title: '归档完成' },
                ]}
              />
            </div>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">点状纵向</h2>
          <p className="section-desc">
            纵向点状形态把说明挂在点的右侧，第一行是环节，第二行是时间与操作人。点始终顶部对齐，说明折行时不会把点拉到中间，长轨迹读起来仍然是一条直线。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <Steps
              type="dot"
              direction="vertical"
              current={3}
              items={[
                { title: '张伟 提交离职申请', description: '11-18 09:12 · 发起节点' },
                { title: '客运一部 王强 会签通过', description: '11-18 14:26 · 部门负责人审批' },
                { title: '人事部 周敏 核验通过', description: '11-19 09:40 · HRBP 审批' },
                { title: '等待 集团人事 陈立 复核', description: '已等待 6 小时 20 分 · 超时提醒将于今日 18:00 发出' },
                { title: '流程结束', description: '冻结本企业资格并归档' },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">两种形态</h2>
          <p className="section-desc">
            数字形态强调「第几步」，点状形态强调「走到哪」。同一个流程里不要两种混用，也一屏不要超过 8 个点——超过就该换成时间线。
          </p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="md">
            <Space size="sm">
              <Tag tone="blue">数字形态</Tag>
              <span className="demo-hint">用户要按顺序填 3–5 步的向导，需要知道「还剩几步」</span>
            </Space>
            <Space size="sm">
              <Tag tone="green">点状形态</Tag>
              <span className="demo-hint">审核轨迹、版本记录、物流节点，用户只关心当前停在哪</span>
            </Space>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">三者在页面上都表达「进行到哪」，语义完全不同，选错会让用户误判流程。</p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="md">
            <Space size="sm">
              <Tag tone="blue">步骤条</Tag>
              <span className="demo-hint">有先后顺序、需要用户逐步完成，如新建向导</span>
            </Space>
            <Space size="sm">
              <Tag tone="green">页签</Tag>
              <span className="demo-hint">并列视图、随时来回切换，如详情页分区</span>
            </Space>
            <Space size="sm">
              <Tag tone="amber">进度条</Tag>
              <span className="demo-hint">单一步骤内的完成比例，如导入进度</span>
            </Space>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">步骤条让流程变清晰，但也会放大流程本身的复杂度。</p>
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
