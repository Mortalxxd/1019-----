import { useState } from 'react'
import { Button, DataTable, Input, Select, message } from '../../../components/ds'
import { Card, Empty, PageHead, Status, TableBlock } from '../../components/ui'
import { ScopeBar, useIam } from './shared'

export default function IamAuditPage() {
  const { state, iam, members, accountOf, tenant } = useIam()
  const [keyword, setKeyword] = useState('')
  const [action, setAction] = useState('全部动作')
  const [result, setResult] = useState('全部结果')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const entries = [
    ...iam.audit.map((entry) => ({
      at: entry.at,
      actor: entry.actor ?? '系统',
      tenant: tenant?.name ?? iam.context.tenantId,
      action: entry.action,
      target: entry.target ?? '—',
      result: entry.result ?? '成功',
    })),
    ...state.audit.map((entry) => ({
      at: String(entry.at ?? ''),
      actor: '产研主管',
      tenant: tenant?.name ?? iam.context.tenantId,
      action: String(entry.action ?? ''),
      target: String(entry.target ?? '—'),
      result: '成功',
    })),
  ]
    .filter((entry) => {
      const hitKeyword =
        !keyword || entry.action.includes(keyword) || entry.target.includes(keyword) || entry.actor.includes(keyword)
      const hitAction = action === '全部动作' || entry.action.includes(action)
      const hitResult = result === '全部结果' || entry.result === result
      const hitFrom = !from || entry.at.slice(0, 10) >= from
      const hitTo = !to || entry.at.slice(0, 10) <= to
      return hitKeyword && hitAction && hitResult && hitFrom && hitTo
    })
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="审计日志" actions={<ScopeBar />} />

      <Card title="审计日志" flush>
        <div className="dp-toolbar dp-toolbar-inline">
          <Input value={keyword} onChange={setKeyword} placeholder="对象 / 操作者 / 关键词" ariaLabel="对象或操作者" />
          <div style={{ width: 150 }}>
            <Select
              value={action}
              onChange={setAction}
              ariaLabel="动作"
              options={[
                '全部动作',
                '登记',
                '运行',
                '发布',
                '新增',
                '删除',
                '更新',
                '授权',
              ].map((a) => ({ label: a, value: a }))}
            />
          </div>
          <div style={{ width: 130 }}>
            <Select
              value={result}
              onChange={setResult}
              ariaLabel="结果"
              options={['全部结果', '成功', '拒绝', '失败'].map((r) => ({ label: r, value: r }))}
            />
          </div>
          <span className="dp-muted">开始时间</span>
          <Input type="date" value={from} onChange={setFrom} ariaLabel="开始时间" />
          <span className="dp-muted">结束时间</span>
          <Input type="date" value={to} onChange={setTo} ariaLabel="结束时间" />
          <Button size="small" variant="primary" onClick={() => message.success(`已查询：${entries.length} 条记录`)}>
            查询
          </Button>
          <Button
            size="small"
            onClick={() => {
              setKeyword('')
              setAction('全部动作')
              setResult('全部结果')
              setFrom('')
              setTo('')
            }}
          >
            重置
          </Button>
          <Button size="small" onClick={() => message.success('已导出当前可见记录（CSV）')}>
            导出全部可见记录
          </Button>
        </div>

        <TableBlock>
          <DataTable
            columns={[
              {
                key: 'at',
                title: '时间',
                width: 180,
                render: (entry) => <span className="dp-mono">{entry.at.slice(0, 19).replace('T', ' ')}</span>,
              },
              { key: 'actor', title: '操作者', width: 140 },
              { key: 'tenant', title: '目标单位', width: 180, render: (entry) => <span className="dp-mono">{entry.tenant}</span> },
              { key: 'action', title: '动作', width: 160 },
              { key: 'target', title: '对象', render: (entry) => <span className="dp-mono">{entry.target}</span> },
              {
                key: 'result',
                title: '结果',
                width: 90,
                ellipsis: false,
                render: (entry) => <Status value={entry.result} />,
              },
              {
                key: 'actions',
                title: '操作',
                width: 90,
                ellipsis: false,
                render: (entry) => (
                  <span className="ds-table-actions">
                    <Button
                      variant="text"
                      size="small"
                      onClick={() => message.info(`${entry.action} · ${entry.target} · ${entry.at}`)}
                    >
                      详情
                    </Button>
                  </span>
                ),
              },
            ]}
            rows={entries}
            rowKey={(entry) => `${entry.at}-${entry.action}-${entry.target}`}
            minWidth={1020}
            empty={<Empty text="当前筛选条件下暂无记录。" />}
          />
        </TableBlock>
      </Card>

      <div className="dp-note">
        审计只记录<b>可见范围内</b>的动作：跨单位记录按当前管理单位过滤，不因查询泄漏其他单位的存在。
        当前成员 <span className="dp-mono">{members.length}</span> 人；账号 <span className="dp-mono">{accountOf(members[0])?.id ?? '—'}</span>
      </div>
    </div>
  )
}
