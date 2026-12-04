import { useState } from 'react'
import { Button, DataTable, Input, Modal, Select, Tree, message } from '../../../components/ds'
import type { TreeNodeData } from '../../../components/ds'
import { Card, Empty, Field, PageHead, Status, TableBlock } from '../../components/ui'
import { useData } from '../../data/store'
import type { IamMember } from '../../data/types'
import { ScopeBar, buildOrgTree, iamMemberStatusLabel, iamStatusLabel, orgDescendants, orgRows, useIam } from './shared'

/** 原型 identity-people201.js 的 IAM201 用户页：右卡筛选 5 项 + 左卡组织树 */
interface UserFilter {
  name: string
  orgId: string
  roleId: string
  positionId: string
  status: string
}

const EMPTY_FILTER: UserFilter = { name: '', orgId: '', roleId: '', positionId: '', status: '' }

const STATUS_OPTIONS = ['已启用', '已停用', '已冻结', '来源停用', '已移除', '已删除']

export default function IamUsersPage() {
  const { iam, saveIam, audit, members, orgs, positions, roles, accountOf, orgOf, roleOf, positionNames, tenantId } = useIam()
  const [draft, setDraft] = useState<UserFilter>(EMPTY_FILTER)
  const [applied, setApplied] = useState<UserFilter>(EMPTY_FILTER)
  const [detail, setDetail] = useState<IamMember | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [draftUser, setDraftUser] = useState({ name: '', orgId: '', roleId: '', post: '' })

  const me = members.find((m) => m.id === iam.context.memberId)
  const myPermissions = roleOf(me ?? members[0])?.permissions ?? []
  const canRoleManage = myPermissions.includes('role.manage')

  const treeData: TreeNodeData[] = buildOrgTree(orgs)

  const memberRoleIds = (member: IamMember) =>
    iam.bindings.filter((b) => b.memberId === member.id && b.status === 'ACTIVE').map((b) => b.roleId)

  const scopeIds = applied.orgId ? orgDescendants(orgs, applied.orgId) : null
  const visible = members.filter((member) => {
    const account = accountOf(member)
    if (applied.name && !(account?.name ?? '').includes(applied.name)) return false
    if (scopeIds && !scopeIds.includes(member.orgId)) return false
    if (applied.roleId && !memberRoleIds(member).includes(applied.roleId)) return false
    if (applied.positionId && !member.positions.includes(applied.positionId)) return false
    if (applied.status && iamMemberStatusLabel(member, account) !== applied.status) return false
    return true
  })

  const pickOrg = (orgId: string) => {
    setDraft((prev) => ({ ...prev, orgId }))
    setApplied((prev) => ({ ...prev, orgId }))
  }

  const saveMember = (member: IamMember, patch: Partial<IamMember>) => {
    saveIam({ members: iam.members.map((m) => (m.id === member.id ? { ...m, ...patch } : m)) })
    audit('更新成员', member.id)
    message.success('已保存成员信息')
  }

  return (
    <div className="dp-page">
      <PageHead crumb="统一身份认证" title="用户管理" actions={<ScopeBar />} />

      <div className="dp-iam-users">
        <Card title="组织机构" flush>
          <div className="dp-iam-orgtree">
            <Button
              size="small"
              variant={applied.orgId ? 'tertiary' : 'secondary'}
              onClick={() => pickOrg('')}
            >
              全部用户
            </Button>
            <Tree data={treeData} selected={applied.orgId || undefined} defaultExpandAll onSelect={pickOrg} />
          </div>
        </Card>

        <Card title="用户列表" meta={`${visible.length} 人`} flush>
          <div className="dp-iam-filters">
            <Field label="姓名">
              <Input
                value={draft.name}
                onChange={(v) => setDraft({ ...draft, name: v })}
                placeholder="姓名"
                ariaLabel="姓名"
              />
            </Field>
            <Field label="部门">
              <Select
                value={draft.orgId}
                onChange={(v) => setDraft({ ...draft, orgId: v })}
                ariaLabel="部门"
                options={[
                  { label: '全部部门', value: '' },
                  ...orgRows(orgs).map(({ org, depth }) => ({
                    label: `${'　'.repeat(depth)}${org.name}${org.status === 'ACTIVE' ? '' : '（已停用）'}`,
                    value: org.id,
                  })),
                ]}
              />
            </Field>
            <Field label="角色">
              <Select
                value={draft.roleId}
                onChange={(v) => setDraft({ ...draft, roleId: v })}
                ariaLabel="角色"
                options={[{ label: '全部角色', value: '' }, ...roles.map((r) => ({ label: r.name, value: r.id }))]}
              />
            </Field>
            <Field label="岗位">
              <Select
                value={draft.positionId}
                onChange={(v) => setDraft({ ...draft, positionId: v })}
                ariaLabel="岗位"
                options={[
                  { label: '全部岗位', value: '' },
                  ...positions.map((p) => ({
                    label: `${p.name} · ${orgs.find((o) => o.id === p.orgId)?.name ?? ''}`,
                    value: p.id,
                  })),
                ]}
              />
            </Field>
            <Field label="状态">
              <Select
                value={draft.status}
                onChange={(v) => setDraft({ ...draft, status: v })}
                ariaLabel="状态"
                options={[{ label: '全部状态', value: '' }, ...STATUS_OPTIONS.map((s) => ({ label: s, value: s }))]}
              />
            </Field>
            <div className="dp-iam-filter-actions">
              <Button size="small" variant="primary" onClick={() => setApplied(draft)}>
                查询
              </Button>
              <Button
                size="small"
                onClick={() => {
                  setDraft(EMPTY_FILTER)
                  setApplied(EMPTY_FILTER)
                }}
              >
                重置
              </Button>
            </div>
          </div>

          <div className="dp-iam-actions">
            <Button size="small" variant="primary" onClick={() => setCreateOpen(true)}>
              新增用户
            </Button>
            <Button size="small" onClick={() => message.info('导入用户：按模板批量创建账号与任职')}>
              导入用户
            </Button>
          </div>

          <TableBlock>
            <DataTable
              columns={[
                {
                  key: 'name',
                  title: '姓名',
                  width: 180,
                  ellipsis: false,
                  render: (member) => accountOf(member)?.name ?? member.id,
                },
                { key: 'org', title: '部门', render: (member) => orgOf(member)?.name ?? '未指定' },
                { key: 'role', title: '角色', width: 140, render: (member) => roleOf(member)?.name ?? '未分配' },
                { key: 'positions', title: '岗位', width: 160, render: (member) => positionNames(member) },
                {
                  key: 'status',
                  title: '状态',
                  width: 100,
                  ellipsis: false,
                  render: (member) => <Status value={iamMemberStatusLabel(member, accountOf(member))} />,
                },
                {
                  key: 'actions',
                  title: '操作',
                  width: 260,
                  ellipsis: false,
                  render: (member) => {
                    const st = iamMemberStatusLabel(member, accountOf(member))
                    const isSelf = member.id === iam.context.memberId
                    const closed = st === '已移除' || st === '已删除'
                    return (
                      <span className="ds-table-actions">
                        <Button variant="text" size="small" onClick={() => setDetail(member)}>
                          详情
                        </Button>
                        {closed ? null : (
                          <>
                            <Button variant="text" size="small" onClick={() => setDetail(member)}>
                              编辑
                            </Button>
                            {canRoleManage && st === '已启用' ? (
                              <Button
                                variant="text"
                                size="small"
                                onClick={() => {
                                  setDetail(member)
                                  message.info('在「成员详情」里调整角色与岗位')
                                }}
                              >
                                角色
                              </Button>
                            ) : null}
                            {!isSelf && (st === '已启用' || st === '已停用') ? (
                              <Button
                                variant="text"
                                size="small"
                                onClick={() =>
                                  saveMember(member, {
                                    status: member.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE',
                                  })
                                }
                              >
                                {st === '已启用' ? '停用' : '启用'}
                              </Button>
                            ) : null}
                            {!isSelf ? (
                              <Button
                                variant="text"
                                size="small"
                                tone="danger"
                                onClick={() => {
                                  saveIam({ members: iam.members.filter((m) => m.id !== member.id) })
                                  audit('移除成员', member.id)
                                  message.success('已移除成员：账号与历史审计保留')
                                }}
                              >
                                移除成员
                              </Button>
                            ) : null}
                          </>
                        )}
                      </span>
                    )
                  },
                },
              ]}
              rows={visible}
              rowKey={(member) => member.id}
              minWidth={980}
              empty={<Empty text="没有符合条件的用户。" />}
            />
          </TableBlock>
        </Card>
      </div>

      <Modal
        open={Boolean(detail)}
        title={`成员详情 · ${detail ? accountOf(detail)?.name ?? detail.id : ''}`}
        size="lg"
        onClose={() => setDetail(null)}
        footer={
          <>
            <Button onClick={() => setDetail(null)}>关闭</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (detail) saveMember(detail, {})
                setDetail(null)
              }}
            >
              保存成员
            </Button>
          </>
        }
      >
        {detail ? (
          <div className="dp-form-grid">
            <Field label="用户编号">
              <Input value={accountOf(detail)?.id ?? detail.accountId} readOnly />
            </Field>
            <Field label="姓名">
              <Input value={accountOf(detail)?.name ?? ''} readOnly />
            </Field>
            <Field label="账号状态">
              <Input value={iamStatusLabel(detail.status)} readOnly />
            </Field>
            <Field label="部门">
              <Select
                value={detail.orgId}
                onChange={(v) => saveMember(detail, { orgId: v })}
                options={orgs.map((o) => ({ label: o.name, value: o.id }))}
              />
            </Field>
            <Field label="岗位">
              <Input value={positionNames(detail)} readOnly />
            </Field>
            <Field label="角色" full hint="一个成员在同一单位内只绑定一个启用角色">
              <Select
                value={roleOf(detail)?.id ?? ''}
                onChange={(v) => {
                  const others = iam.bindings.filter((b) => b.memberId !== detail.id)
                  saveIam({
                    bindings: [...others, { id: `B-${detail.id}`, memberId: detail.id, roleId: v, status: 'ACTIVE' }],
                  })
                  message.success('角色已更新')
                }}
                options={roles.map((r) => ({ label: r.name, value: r.id }))}
              />
            </Field>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={createOpen}
        title="新增用户"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!draftUser.name.trim()) {
                  message.warning('请填写姓名')
                  return
                }
                if (!draftUser.orgId) {
                  message.warning('请选择部门')
                  return
                }
                const stamp = Date.now().toString(36).slice(-4).toUpperCase()
                const member: IamMember = {
                  id: `M-${stamp}`,
                  accountId: `U-${stamp}`,
                  tenantId,
                  orgId: draftUser.orgId,
                  status: 'ACTIVE',
                  positions: [],
                  post: draftUser.post,
                }
                saveIam({
                  accounts: [
                    ...iam.accounts,
                    {
                      id: `U-${stamp}`,
                      name: draftUser.name.trim(),
                      issuer: 'local-review',
                      subject: `U-${stamp}`,
                      status: 'ACTIVE',
                      sourceStatus: 'ACTIVE',
                      localFrozen: false,
                      authVersion: 1,
                    },
                  ],
                  members: [...iam.members, member],
                  bindings: draftUser.roleId
                    ? [...iam.bindings, { id: `B-${member.id}`, memberId: member.id, roleId: draftUser.roleId, status: 'ACTIVE' }]
                    : iam.bindings,
                })
                audit('新增用户', member.id, { name: draftUser.name })
                setCreateOpen(false)
                setDraftUser({ name: '', orgId: '', roleId: '', post: '' })
                message.success('已新增用户：首次登录须重置初始凭据')
              }}
            >
              保存用户
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="姓名" required>
            <Input value={draftUser.name} onChange={(v) => setDraftUser({ ...draftUser, name: v })} />
          </Field>
          <Field label="部门" required>
            <Select
              value={draftUser.orgId}
              onChange={(v) => setDraftUser({ ...draftUser, orgId: v })}
              options={orgs.map((o) => ({ label: o.name, value: o.id }))}
            />
          </Field>
          <Field label="角色">
            <Select
              value={draftUser.roleId}
              onChange={(v) => setDraftUser({ ...draftUser, roleId: v })}
              options={roles.map((r) => ({ label: r.name, value: r.id }))}
            />
          </Field>
          <Field label="岗位">
            <Input value={draftUser.post} onChange={(v) => setDraftUser({ ...draftUser, post: v })} />
          </Field>
        </div>
        <div className="dp-note">
          账号以平台身份为唯一入口；<b>成员</b>是账号在某个单位内的任职，移除成员不删除账号。
        </div>
      </Modal>
    </div>
  )
}
