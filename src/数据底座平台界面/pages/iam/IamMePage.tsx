import { Card, Empty, KeyValue, PageHead, TableBlock } from '../../components/ui'
import { DataTable, Tag } from '../../../components/ds'
import { useIam, iamStatusLabel } from './shared'

export default function IamMePage() {
  const { iam, tenant, members, orgs, accountOf, orgOf, roleOf, positionNames } = useIam()
  const member = members.find((m) => m.id === iam.context.memberId) ?? members[0]
  const account = member ? accountOf(member) : undefined
  const org = member ? orgOf(member) : undefined
  const role = member ? roleOf(member) : undefined
  const menus = role ? iam.menuCatalog.filter((m) => role.menuIds.includes(m.id)) : []

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="我的身份" />

      <div className="dp-iam-profile">
        <span className="dp-account-avatar dp-iam-avatar">{account?.name.slice(0, 1) ?? '管'}</span>
        <div>
          <h2>{account?.name ?? '—'}</h2>
          <p className="dp-muted">
            {tenant?.name ?? '—'} · {org?.name ?? '—'}
          </p>
        </div>
      </div>

      <div className="dp-iam-columns">
        <Card title="我的任职">
          <KeyValue
            items={[
              ['所属单位', tenant?.name ?? '—'],
              ['部门', org?.name ?? '—'],
              ['岗位', member ? positionNames(member) : '—'],
              ['账号状态', member ? iamStatusLabel(member.status) : '—'],
            ]}
          />
        </Card>

        <Card title="我的角色与用户组" flush>
          <TableBlock>
            <DataTable
              columns={[
                { key: 'kind', title: '类型', width: 100 },
                { key: 'name', title: '名称' },
              ]}
              rows={[
                { id: 'role', kind: '角色', name: role?.name ?? '—' },
                ...iam.groups
                  .filter((g) => member && g.memberIds.includes(member.id))
                  .map((group) => ({ id: group.id, kind: '用户组', name: group.name })),
              ]}
              rowKey={(row) => row.id}
              minWidth={280}
            />
          </TableBlock>
        </Card>
      </div>

      <Card title="可用功能">
        {menus.length ? (
          <div className="dp-iam-tags">
            {menus.map((menu) => (
              <Tag key={menu.id} tone="blue">
                {menu.name}
              </Tag>
            ))}
          </div>
        ) : (
          <Empty text="当前角色未授予功能菜单" description="权限由角色决定，请到「功能与菜单权限」配置" />
        )}
      </Card>

      <Card title="数据访问范围">
        <Empty text="暂无已授予的数据访问范围" description="数据范围按「数据集 + 企业范围 + 字段白名单」授予" />
      </Card>
    </div>
  )
}
