import { useState } from 'react'
import { Button, DataTable, Input, Select, Switch, message } from '../../../components/ds'
import { Card, Note, PageHead, TableBlock } from '../../components/ui'
import { ScopeBar, useIam } from './shared'

interface PolicyRow {
  key: string
  label: string
  draft: string
  effective: string
  type?: 'text' | 'number' | 'switch'
}

const BASE_ROWS: PolicyRow[] = [
  { key: 'login', label: '登录方式', draft: '密码、短信验证码', effective: '密码、短信验证码' },
  { key: 'captcha', label: '图形验证码', draft: '失败达到阈值后启用', effective: '失败达到阈值后启用' },
  { key: 'threshold', label: '触发失败次数', draft: '3', effective: '3', type: 'number' },
  { key: 'mfaRole', label: '多因素认证角色', draft: '未配置', effective: '未配置' },
  { key: 'mfaChannel', label: '多因素认证渠道', draft: '邮件', effective: '邮件' },
  { key: 'minLength', label: '密码长度下限', draft: '8', effective: '8', type: 'number' },
  { key: 'lockThreshold', label: '锁定阈值', draft: '5', effective: '5', type: 'number' },
  { key: 'lockMinutes', label: '锁定分钟', draft: '30', effective: '30', type: 'number' },
  { key: 'reset', label: '重置渠道', draft: '管理员、手机短信、邮件', effective: '管理员、手机短信、邮件' },
  { key: 'initial', label: '初始凭据渠道', draft: '手机短信', effective: '手机短信' },
]

export default function IamSessionPage() {
  const { iam, saveIam } = useIam()
  const [scope, setScope] = useState('平台默认')
  const [rows, setRows] = useState<PolicyRow[]>(BASE_ROWS)
  const [revision, setRevision] = useState(0)
  const [idleEnabled, setIdleEnabled] = useState(true)
  const [idleMinutes, setIdleMinutes] = useState('30')
  const [maxSessions, setMaxSessions] = useState('3')

  const dirty = rows.some((row) => row.draft !== row.effective)

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="登录与会话策略" actions={<ScopeBar />} />

      <div className="dp-toolbar">
        <div className="dp-segmented" role="group" aria-label="策略作用域">
          {['平台默认', '监管域策略', '企业 SaaS 域策略', '当前单位策略'].map((item) => (
            <button
              key={item}
              type="button"
              className={scope === item ? 'is-active' : ''}
              onClick={() => setScope(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <span className="dp-muted">
          当前作用域：{scope}；草稿修订 {revision} / 生效修订 0
        </span>
        <div className="dp-toolbar-spacer" />
        <Button
          size="small"
          disabled={!dirty}
          onClick={() => {
            setRevision((n) => n + 1)
            message.success('已保存草稿：生效前不影响当前登录')
          }}
        >
          编辑并保存草稿
        </Button>
        <Button
          size="small"
          variant="primary"
          disabled={!dirty}
          onClick={() => {
            setRows((prev) => prev.map((row) => ({ ...row, effective: row.draft })))
            message.success('草稿已确认生效：新登录按新策略判定，已有会话按会话策略执行')
          }}
        >
          预览并确认生效
        </Button>
      </div>

      <Card title="登录策略" flush>
        <TableBlock>
          <DataTable
            columns={[
              { key: 'label', title: '字段', width: 200 },
              {
                key: 'draft',
                title: '当前草稿',
                ellipsis: false,
                render: (row, index) => (
                  <Input
                    value={row.draft}
                    type={row.type === 'number' ? 'number' : undefined}
                    onChange={(v) => setRows((prev) => prev.map((r, i) => (i === index ? { ...r, draft: v } : r)))}
                  />
                ),
              },
              {
                key: 'effective',
                title: '当前生效',
                width: 240,
                ellipsis: false,
                render: (row) =>
                  row.draft !== row.effective ? (
                    <span className="dp-warn">{row.effective}</span>
                  ) : (
                    row.effective
                  ),
              },
            ]}
            rows={rows}
            rowKey={(row) => row.key}
            minWidth={720}
          />
        </TableBlock>
      </Card>

      <Card title="会话策略">
        <div className="dp-form-grid">
          <div className="dp-field">
            <span className="dp-field-label">空闲超时自动退出</span>
            <Switch label="" checked={idleEnabled} onChange={setIdleEnabled} />
          </div>
          <div className="dp-field">
            <span className="dp-field-label">空闲阈值（分钟）</span>
            <Input type="number" value={idleMinutes} onChange={setIdleMinutes} disabled={!idleEnabled} />
          </div>
          <div className="dp-field">
            <span className="dp-field-label">同一账号最大并发会话</span>
            <Select
              value={maxSessions}
              onChange={setMaxSessions}
              options={['1', '2', '3', '5'].map((n) => ({ label: `${n} 个`, value: n }))}
            />
          </div>
          <div className="dp-field">
            <span className="dp-field-label">身份失效处理</span>
            <Input value="立即下线并要求重新登录" readOnly />
          </div>
        </div>
        <Note>
          策略以<b>修订</b>为单位保存：草稿与生效分开，确认生效后新登录按新策略判定；已有会话只按会话策略调整，不会被静默提权。
        </Note>
      </Card>

      <div className="dp-note">
        当前单位继承上级作用域的策略；只有「当前单位策略」可覆盖上级，且不能低于平台默认的安全下限。租户 <span className="dp-mono">{iam.context.tenantId}</span>
      </div>
    </div>
  )
}
