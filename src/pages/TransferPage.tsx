import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Divider, Space, Tag, Transfer } from '../components/ds'

const NOTES = [
  '穿梭框用于「已选与待选都要看得见」的场景，如权限分配、字段映射；选项少于 10 个且只选其一，用选择器就够。',
  '左右两栏等宽、等高，标题栏显示当前条数；中间只放「添加 / 移除」两个动作，不做全选按钮的第二排。',
  '禁用的选项保留在待选侧并降低对比，让用户知道「有这项能力但不可授予」。',
  '数据量超过 200 条时改用「选择器 + 已选标签」的组合，穿梭框的滚动手感会变差。',
]

const PERMISSIONS = [
  { key: 'waybill-view', label: '运单列表 · 查看' },
  { key: 'waybill-export', label: '运单列表 · 导出' },
  { key: 'dispatch-edit', label: '调度任务 · 编辑' },
  { key: 'finance-audit', label: '结算账单 · 审核' },
  { key: 'setting-manage', label: '系统设置 · 管理', disabled: true },
]

const FIELDS = [
  { key: 'no', label: '运单号' },
  { key: 'customer', label: '客户名称' },
  { key: 'route', label: '线路' },
  { key: 'amount', label: '金额' },
]

export default function TransferPage() {
  const [permissions, setPermissions] = useState<string[]>(['waybill-view'])
  const [fields, setFields] = useState<string[]>(['no', 'amount'])

  return (
    <div className="page">
      <PageHeader
        title="穿梭框"
        description="并排展示待选与已选，用于权限分配与字段映射。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础用法</h2>
          <p className="section-desc">
            先在任意一栏勾选，再点中间的「添加 / 移除」。没有勾选时按钮禁用，避免误点把整栏搬走。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">权限分配 · 左侧待选、右侧已选</span>
            <Transfer
              dataSource={PERMISSIONS}
              value={permissions}
              onChange={setPermissions}
              sourceTitle="可授予权限"
              targetTitle="已授予"
            />
            <Space size="sm">
              <span className="demo-hint">当前已授予：</span>
              {permissions.length ? (
                permissions.map((key) => (
                  <Tag tone="blue" key={key}>
                    {PERMISSIONS.find((item) => item.key === key)?.label ?? key}
                  </Tag>
                ))
              ) : (
                <span className="demo-hint">未授予任何权限</span>
              )}
            </Space>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">字段映射</h2>
          <p className="section-desc">
            换一组文案就能用于「选择要导出的字段」这类场景，选中项的顺序不影响业务，只表示是否包含。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">导出字段选择</span>
            <Transfer
              dataSource={FIELDS}
              value={fields}
              onChange={setFields}
              sourceTitle="全部字段"
              targetTitle="将导出"
            />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">能否一眼看清「已选了什么」，是这两个控件的分界线。</p>
        </div>
        <div className="demo-stack">
          <Space direction="vertical" size="md">
            <Space size="sm">
              <Tag tone="blue">穿梭框</Tag>
              <span className="demo-hint">选项多、需要同时对照已选与待选，如权限、字段映射</span>
            </Space>
            <Divider />
            <Space size="sm">
              <Tag tone="green">多选选择器</Tag>
              <span className="demo-hint">选项少、答案确定，如标签、仓库、通知渠道</span>
            </Space>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">穿梭框占位大，一屏内最多出现一个。</p>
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
