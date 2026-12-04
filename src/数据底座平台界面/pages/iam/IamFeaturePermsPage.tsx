import { useState } from 'react'
import { Button, DataTable, Select, Switch, message } from '../../../components/ds'
import { Card, Note, PageHead, Status, TableBlock } from '../../components/ui'
import { PERMISSION_LABELS, ScopeBar, useIam } from './shared'

export default function IamFeaturePermsPage() {
  const { iam, saveIam, roles } = useIam()
  const [roleId, setRoleId] = useState(roles[0]?.id ?? '')
  const role = roles.find((r) => r.id === roleId) ?? roles[0]

  const togglePermission = (code: string, next: boolean) => {
    if (!role) return
    saveIam({
      roles: iam.roles.map((r) =>
        r.id === role.id
          ? { ...r, permissions: next ? [...new Set([...r.permissions, code])] : r.permissions.filter((p) => p !== code) }
          : r,
      ),
    })
    message.success(next ? '已授予该功能权限' : '已撤销该功能权限')
  }

  const toggleMenu = (menuId: string, next: boolean) => {
    if (!role) return
    saveIam({
      roles: iam.roles.map((r) =>
        r.id === role.id
          ? { ...r, menuIds: next ? [...new Set([...r.menuIds, menuId])] : r.menuIds.filter((m) => m !== menuId) }
          : r,
      ),
    })
  }

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="功能与菜单权限" actions={<ScopeBar />} />

      <Card
        title="按角色配置权限"
        extra={
          <div className="dp-inline-fields">
            <span className="dp-muted">角色</span>
            <div style={{ width: 200 }}>
              <Select
                value={roleId}
                onChange={setRoleId}
                ariaLabel="角色"
                options={roles.map((r) => ({ label: r.name, value: r.id }))}
              />
            </div>
          </div>
        }
      >
        <Note tone="info">
          功能权限决定「能做什么」，可见菜单决定「界面里能进哪里」。两者分开配置：授予功能不等于自动显示菜单。
        </Note>
      </Card>

      <div className="dp-iam-columns">
        <Card title="功能权限" meta={`${role?.permissions.length ?? 0} / ${PERMISSION_LABELS.length} 已授予`} flush>
          <TableBlock>
            <DataTable
              columns={[
                { key: 'label', title: '功能权限' },
                {
                  key: 'granted',
                  title: '状态',
                  width: 130,
                  ellipsis: false,
                  render: (permission) => {
                    const granted = role?.permissions.includes(permission.code) ?? false
                    return <Status value={granted ? '已授予' : '未授予'} />
                  },
                },
                {
                  key: 'toggle',
                  title: '授予',
                  width: 90,
                  kind: 'check',
                  ellipsis: false,
                  render: (permission) => {
                    const granted = role?.permissions.includes(permission.code) ?? false
                    return (
                      <Switch
                        label=""
                        checked={granted}
                        onChange={(next) => togglePermission(permission.code, next)}
                      />
                    )
                  },
                },
              ]}
              rows={[...PERMISSION_LABELS]}
              rowKey={(permission) => permission.code}
              minWidth={420}
            />
          </TableBlock>
        </Card>

        <Card title="可见菜单" meta={`${role?.menuIds.length ?? 0} / ${iam.menuCatalog.length} 显示`} flush>
          <TableBlock>
            <DataTable
              columns={[
                { key: 'name', title: '菜单' },
                {
                  key: 'visible',
                  title: '显示',
                  width: 130,
                  ellipsis: false,
                  render: (menu) => {
                    const visible = role?.menuIds.includes(menu.id) ?? false
                    return <Status value={visible ? '显示' : '隐藏'} />
                  },
                },
                {
                  key: 'toggle',
                  title: '控制',
                  width: 90,
                  kind: 'check',
                  ellipsis: false,
                  render: (menu) => {
                    const visible = role?.menuIds.includes(menu.id) ?? false
                    return <Switch label="" checked={visible} onChange={(next) => toggleMenu(menu.id, next)} />
                  },
                },
              ]}
              rows={iam.menuCatalog}
              rowKey={(menu) => menu.id}
              minWidth={420}
            />
          </TableBlock>
        </Card>
      </div>

      <Note>
        权限变更即时生效：当前成员下一次请求按新权限判定；已有会话不会保留旧权限的缓存结果。
      </Note>
    </div>
  )
}
