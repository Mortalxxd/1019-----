import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Collapse, Space, Tag } from '../components/ds'

const NOTES = [
  '折叠面板只收「同一对象的次要信息」；用户每次都要看的内容不要收起来，收了等于藏起来。',
  '默认展开第一组即可。全部收起会让人不知道该点哪里，全部展开又失去了折叠的意义。',
  '标题写「是什么」（页面权限、流程与办理），不写「点击展开」这类动作提示——箭头已经说明了可展开。',
  '组内内容一多，折叠面板解决不了长度问题，应该拆成页签或独立页面。',
  '需要逐项对照的字段不要放进折叠面板；折叠会阻断对照阅读。',
]

export default function CollapsePage() {
  const [basic, setBasic] = useState<string[]>(['permission'])
  const [single, setSingle] = useState<string[]>(['rule'])
  const BASIC_LABEL: Record<string, string> = { permission: '页面权限', flow: '流程与办理', notify: '消息通知' }

  return (
    <div className="page">
      <PageHeader
        title="折叠面板"
        description="把同一对象的多组设置按主题收起，默认展开最常用一组。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础用法</h2>
          <p className="section-desc">
            适合「一个对象的设置分组」：企业资质、车辆档案、线路配置这类信息量大、但打开时只关心其中一组的场景。默认展开第一组，其余收起。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">企业档案 · 按主题分组</span>
            <Collapse
              value={basic}
              onChange={setBasic}
              ariaLabel="企业档案分组"
              items={[
                {
                  key: 'permission',
                  title: '页面权限',
                  extra: <Tag tone="blue">3 个授权组</Tag>,
                  children: (
                    <div className="ds-collapse-content">
                      <Space direction="vertical" size="sm">
                        <span>提交权限：企业管理员、HRBP</span>
                        <span>查看权限：本企业全员（仅本人提交数据）</span>
                        <span>字段可见性：身份证号、银行卡号对非授权角色隐藏</span>
                      </Space>
                    </div>
                  ),
                },
                {
                  key: 'flow',
                  title: '流程与办理',
                  extra: <Tag tone="green">已发布</Tag>,
                  children: (
                    <div className="ds-collapse-content">
                      <Space direction="vertical" size="sm">
                        <span>必经节点：部门负责人确认 → 人事部门确认</span>
                        <span>超时提醒：节点停留超过 24 小时通知办理人</span>
                        <span>驳回后可重新提交，保留历史版本</span>
                      </Space>
                    </div>
                  ),
                },
                {
                  key: 'notify',
                  title: '消息通知',
                  children: (
                    <div className="ds-collapse-content">
                      <Space direction="vertical" size="sm">
                        <span>任务到达：站内通知 + 短信</span>
                        <span>流程结束：站内通知发起人</span>
                      </Space>
                    </div>
                  ),
                },
              ]}
            />
            <span className="demo-hint">
              当前展开：{basic.length ? basic.map((key) => BASIC_LABEL[key] ?? key).join('、') : '全部收起'}
            </span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">手风琴</h2>
          <p className="section-desc">
            用于「查看」而不是「编辑」的场景：同一时间只关心一组，避免多组同时展开把页面撑得找不到位置。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">预警规则说明</span>
            <Collapse
              accordion
              value={single}
              onChange={setSingle}
              ariaLabel="预警规则说明"
              items={[
                {
                  key: 'rule',
                  title: '触发规则',
                  children: (
                    <div className="ds-collapse-content">
                      车辆连续 3 天未完成例检时触发预警，按所属企业推送至安全管理员。
                    </div>
                  ),
                },
                {
                  key: 'level',
                  title: '等级判定',
                  children: (
                    <div className="ds-collapse-content">
                      按逾期天数分为提示、一般、严重三档；严重档同时上报行业监管平台。
                    </div>
                  ),
                },
                {
                  key: 'close',
                  title: '闭环要求',
                  children: (
                    <div className="ds-collapse-content">
                      整改后需上传复检记录，由安全管理员确认方可关闭；未闭环的预警不计入月度考核。
                    </div>
                  ),
                },
              ]}
            />
            <span className="demo-hint">展开「{single[0] === 'rule' ? '触发规则' : single[0] === 'level' ? '等级判定' : '闭环要求'}」时，其余组自动收起</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">无外框</h2>
          <p className="section-desc">
            当折叠面板本身就在白色卡片或抽屉里时，用无外框形态，只保留分割线，避免出现「框套框」。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">运单详情 · 更多信息</span>
            <Collapse
              ghost
              defaultValue={['extra']}
              ariaLabel="运单更多信息"
              items={[
                {
                  key: 'extra',
                  title: '承运与保险',
                  children: (
                    <div className="ds-collapse-content">
                      <Space direction="vertical" size="sm">
                        <span>承运企业：临江市顺达运输有限公司</span>
                        <span>保单号：PICC-2026-0912-3381</span>
                        <span>保额：货物险 50 万元</span>
                      </Space>
                    </div>
                  ),
                },
                {
                  key: 'log',
                  title: '操作记录',
                  extra: <Tag tone="sky">6 条</Tag>,
                  children: (
                    <div className="ds-collapse-content">
                      最近一条：2026-11-18 09:12 调度员周宁修改了卸货地址。
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">折叠是收纳，不是省略。</p>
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
