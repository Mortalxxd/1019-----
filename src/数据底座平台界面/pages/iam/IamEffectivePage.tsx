import { useState } from 'react'
import { Button, DataTable, Select } from '../../../components/ds'
import { Card, Empty, PageHead, TableBlock } from '../../components/ui'
import { PERMISSION_LABELS, OPERATION_LABELS, ScopeBar, useIam } from './shared'

export default function IamEffectivePage() {
  const { state, iam, members, accountOf, orgOf, roleOf } = useIam()
  const [memberId, setMemberId] = useState(members[0]?.id ?? '')
  const [platform, setPlatform] = useState('PC端')
  const [shown, setShown] = useState(members[0]?.id ?? '')

  const member = members.find((m) => m.id === shown)
  const role = member ? roleOf(member) : undefined
  const grantedPermissions = role
    ? PERMISSION_LABELS.filter((p) => role.permissions.includes(p.code))
    : []
  const menus = role ? iam.menuCatalog.filter((m) => role.menuIds.includes(m.id)) : []
  const appGrants = iam.appGrants162.filter((grant) =>
    (grant.subjects as Array<{ type: string; id: string }> | undefined)?.some(
      (subject) => subject.type === 'ROLE' && subject.id === role?.id,
    ),
  )

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="有效权限" actions={<ScopeBar />} />

      <div className="dp-toolbar">
        <div style={{ width: 200 }}>
          <Select
            value={memberId}
            onChange={setMemberId}
            ariaLabel="选择成员"
            options={members.map((m) => ({ label: accountOf(m)?.name ?? m.id, value: m.id }))}
          />
        </div>
        <div style={{ width: 140 }}>
          <Select
            value={platform}
            onChange={setPlatform}
            ariaLabel="选择端"
            options={['PC端', '移动端'].map((p) => ({ label: p, value: p }))}
          />
        </div>
        <Button variant="primary" onClick={() => setShown(memberId)}>
          查看
        </Button>
        <span className="dp-muted">有效权限＝角色权限＋数据范围＋应用授权叠加后的结果，只读。</span>
      </div>

      <div className="dp-iam-columns">
        <Card title="授权来源" flush>
          <TableBlock>
            <DataTable
              columns={[
                { key: 'kind', title: '授权来源', width: 100 },
                { key: 'name', title: '名称' },
              ]}
              rows={[
                { key: 'role', kind: '角色', name: role?.name ?? '—' },
                ...(member && orgOf(member) ? [{ key: 'org', kind: '组织', name: orgOf(member)?.name ?? '—' }] : []),
              ]}
              rowKey={(row) => row.key}
              minWidth={280}
            />
          </TableBlock>
        </Card>

        <Card title="功能与菜单" flush>
          <TableBlock>
            <DataTable
              columns={[
                { key: 'kind', title: '类型', width: 80 },
                { key: 'result', title: '有效结果', ellipsis: false, className: 'dp-cell-wrap' },
              ]}
              rows={[
                { key: 'perm', kind: '功能', result: grantedPermissions.map((p) => p.label).join('、') || '—' },
                { key: 'menu', kind: '菜单', result: menus.map((m) => m.name).join('、') || '—' },
              ]}
              rowKey={(row) => row.key}
              minWidth={320}
            />
          </TableBlock>
        </Card>
      </div>

      <div className="dp-iam-columns">
        <Card title="业务数据范围" flush>
          <TableBlock>
            <DataTable
              columns={[
                { key: 'grant', title: '授权', width: 100, render: () => '管辖' },
                { key: 'resource', title: '资源', render: (item) => String(item.orgId ?? '—') },
                {
                  key: 'scope',
                  title: '范围',
                  ellipsis: false,
                  render: (item) => (Array.isArray(item.enterprises) ? item.enterprises.join('、') : '—'),
                },
              ]}
              rows={iam.jurisdictions ?? []}
              rowKey={(item) => String((item as { orgId?: string }).orgId ?? '')}
              minWidth={420}
              empty={<Empty text="暂无数据范围授权" />}
            />
          </TableBlock>
        </Card>

        <Card title="既有标准表条目" flush>
          <TableBlock>
            <DataTable
              columns={[
                { key: 'tbl', title: '表' },
                { key: 'fields', title: '可读字段' },
                { key: 'scope', title: '数据范围' },
              ]}
              rows={[] as Array<{ tbl: string; fields: string; scope: string }>}
              rowKey={(row) => row.tbl}
              minWidth={420}
              empty={<Empty text="暂无按表授予的条目" />}
              keepHeader
            />
          </TableBlock>
        </Card>
      </div>

      <Card title="应用操作" flush>
        <TableBlock>
          <DataTable
            columns={[
              { key: 'name', title: '授权', width: 220, render: (grant) => String(grant.name) },
              {
                key: 'operations',
                title: '操作',
                ellipsis: false,
                render: (grant) => (grant.operations as string[]).map((op) => OPERATION_LABELS[op] ?? op).join('、'),
              },
              {
                key: 'apps',
                title: '应用',
                width: 220,
                ellipsis: false,
                render: (grant) => (grant.allApps ? '本单位全部应用' : (grant.appIds as string[]).join('、')),
              },
            ]}
            rows={appGrants}
            rowKey={(grant) => String(grant.id)}
            minWidth={760}
            empty={<Empty text="当前角色没有应用操作授权" />}
          />
        </TableBlock>
      </Card>

      <div className="dp-note">
        有效权限只做<b>汇总展示</b>：要改权限请到「功能与菜单权限 / 业务数据权限 / 应用权限管理」，此处不提供编辑入口。
      </div>
    </div>
  )
}
