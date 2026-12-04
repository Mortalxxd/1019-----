import { useState } from 'react'
import { Button, CheckboxGroup, DataTable, Input, Modal, Tag, message } from '../../../components/ds'
import { Card, Empty, Field, KeyValue, PageHead, Status, TableBlock } from '../../components/ui'
import type { IamRole } from '../../data/types'
import { PERMISSION_LABELS, ScopeBar, iamStatusLabel, useIam } from './shared'

export default function IamRolesPage() {
  const { iam, saveIam, roles, members, accountOf, membersOfRole, tenantId } = useIam()
  const [createOpen, setCreateOpen] = useState(false)
  const [draft, setDraft] = useState({ name: '', desc: '' })
  const [memberTarget, setMemberTarget] = useState<IamRole | null>(null)
  const [picked, setPicked] = useState<string[]>([])

  const openMembers = (role: IamRole) => {
    setMemberTarget(role)
    setPicked(membersOfRole(role).map((m) => m.id))
  }

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="角色管理" actions={<ScopeBar />} />

      <Card
        title="角色管理"
        extra={
          <Button size="small" variant="primary" onClick={() => setCreateOpen(true)}>
            新增角色
          </Button>
        }
        flush
      >
        <TableBlock>
          <DataTable
            columns={[
              {
                key: 'name',
                title: '角色',
                width: 220,
                ellipsis: false,
                render: (role) => (
                  <span className="ds-cell-stack">
                    <strong>{role.name}</strong>
                    <small>{role.permissions.length} 项功能权限</small>
                  </span>
                ),
              },
              {
                key: 'builtIn',
                title: '类型',
                width: 110,
                ellipsis: false,
                render: (role) => (
                  <Tag tone={role.builtIn ? 'blue' : 'purple'}>{role.builtIn ? '内置' : '自定义'}</Tag>
                ),
              },
              {
                key: 'members',
                title: '成员',
                width: 240,
                ellipsis: false,
                render: (role) =>
                  membersOfRole(role)
                    .map((m) => accountOf(m)?.name)
                    .filter(Boolean)
                    .join('、') || '—',
              },
              {
                key: 'groups',
                title: '用户组',
                width: 200,
                ellipsis: false,
                render: (role) => {
                  const roleMembers = membersOfRole(role)
                  const names = iam.groups
                    .filter((g) => g.status === 'ACTIVE' && roleMembers.some((m) => g.memberIds.includes(m.id)))
                    .map((g) => g.name)
                  return <span className="dp-muted">{names.length ? names.join('、') : '—'}</span>
                },
              },
              {
                key: 'actions',
                title: '操作',
                width: 200,
                ellipsis: false,
                render: (role) => (
                  <span className="ds-table-actions">
                    <Button
                      variant="text"
                      size="small"
                      onClick={() => message.info(`角色标识 ${role.id} · 状态 ${iamStatusLabel(role.status)}`)}
                    >
                      编辑
                    </Button>
                    <Button variant="text" size="small" onClick={() => openMembers(role)}>
                      成员与用户组
                    </Button>
                  </span>
                ),
              },
            ]}
            rows={roles}
            rowKey={(role) => role.id}
            minWidth={1000}
            empty={<Empty text="当前单位暂无角色" />}
          />
        </TableBlock>
      </Card>

      <Modal
        open={createOpen}
        title="新增角色"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!draft.name.trim()) {
                  message.warning('请填写角色名称')
                  return
                }
                const role: IamRole = {
                  id: `R-${tenantId}-${Date.now().toString(36).slice(-4).toUpperCase()}`,
                  tenantId,
                  name: draft.name.trim(),
                  permissions: [],
                  builtIn: false,
                  status: 'ACTIVE',
                  menuIds: [],
                  desc: draft.desc,
                }
                saveIam({ roles: [...iam.roles, role] })
                setCreateOpen(false)
                setDraft({ name: '', desc: '' })
                message.success('已新增角色：到「功能与菜单权限」授予权限')
              }}
            >
              保存角色
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="角色名称" required full>
            <Input value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
          </Field>
          <Field label="说明" full>
            <Input value={draft.desc} onChange={(v) => setDraft({ ...draft, desc: v })} />
          </Field>
        </div>
      </Modal>

      <Modal
        open={Boolean(memberTarget)}
        title={`成员与用户组 · ${memberTarget?.name ?? ''}`}
        size="lg"
        onClose={() => setMemberTarget(null)}
        footer={
          <>
            <Button onClick={() => setMemberTarget(null)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!memberTarget) return
                const others = iam.bindings.filter((b) => b.roleId !== memberTarget.id)
                const nextBindings = [
                  ...others,
                  ...picked.map((memberId) => ({
                    id: `B-${memberId}`,
                    memberId,
                    roleId: memberTarget.id,
                    status: 'ACTIVE',
                  })),
                ]
                saveIam({ bindings: nextBindings })
                setMemberTarget(null)
                message.success('已更新角色成员')
              }}
            >
              保存成员
            </Button>
          </>
        }
      >
        {memberTarget ? (
          <>
            <KeyValue
              items={[
                ['角色标识', <span className="dp-mono">{memberTarget.id}</span>],
                ['类型', memberTarget.builtIn ? '内置角色' : '自定义角色'],
                ['功能权限', `${memberTarget.permissions.length} 项`],
                [
                  '可见菜单',
                  memberTarget.menuIds
                    .map((id) => iam.menuCatalog.find((m) => m.id === id)?.name)
                    .filter(Boolean)
                    .join('、') || '—',
                ],
                [
                  '已授予功能',
                  memberTarget.permissions
                    .map((code) => PERMISSION_LABELS.find((p) => p.code === code)?.label ?? code)
                    .join('、') || '—',
                ],
              ]}
            />
            <Field label="成员" hint="一个成员在同一单位内只绑定一个启用角色，保存后以本次选择为准">
              <CheckboxGroup
                options={members.map((member) => ({
                  label: `${accountOf(member)?.name ?? member.id}`,
                  value: member.id,
                }))}
                value={picked}
                onChange={setPicked}
                direction="horizontal"
              />
            </Field>
          </>
        ) : null}
      </Modal>
    </div>
  )
}
