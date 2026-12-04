import type { ReactNode } from 'react'
import { Button, Select } from '../../../components/ds'
import type { TreeNodeData } from '../../../components/ds'
import { useData } from '../../data/store'
import type { IamMember, IamOrg, IamRole } from '../../data/types'

/** 功能权限清单：权限码 → 设计语汇名称（与原型 11 项一致） */
export const PERMISSION_LABELS: Array<{ code: string; label: string }> = [
  { code: 'identity.manage', label: '账号与认证管理' },
  { code: 'tenant.manage', label: '管理单位维护' },
  { code: 'member.manage', label: '成员任职管理' },
  { code: 'org.manage', label: '组织与岗位管理' },
  { code: 'role.manage', label: '角色与功能授权' },
  { code: 'data.manage', label: '数据底座维护' },
  { code: 'data.grant', label: '数据授权管理' },
  { code: 'data.query', label: '标准数据查询' },
  { code: 'app.design', label: '低代码应用搭建' },
  { code: 'app.publish', label: '低代码应用发布' },
  { code: 'audit.read', label: '审计日志查看' },
]

export const OPERATION_LABELS: Record<string, string> = {
  CREATE: '创建应用',
  DESIGN: '编辑应用',
  PUBLISH: '发布应用',
  UNPUBLISH: '下架应用',
  USE: '使用应用',
  MANAGE: '管理应用',
}

export function useIam() {
  const { state, patch, audit } = useData()
  const iam = state.iam
  const tenantId = iam.context.tenantId
  const tenant = iam.tenants.find((t) => t.id === tenantId)
  const members = iam.members.filter((m) => m.tenantId === tenantId)
  const orgs = iam.orgs.filter((o) => o.tenantId === tenantId)
  const positions = iam.positions.filter((p) => p.tenantId === tenantId)
  const roles = iam.roles.filter((r) => r.tenantId === tenantId)
  const groups = iam.groups.filter((g) => g.tenantId === tenantId)

  const accountOf = (member: IamMember) => iam.accounts.find((a) => a.id === member.accountId)
  const orgOf = (member: IamMember) => orgs.find((o) => o.id === member.orgId)
  const roleOf = (member: IamMember) => {
    const binding = iam.bindings.find((b) => b.memberId === member.id && b.status === 'ACTIVE')
    return roles.find((r) => r.id === binding?.roleId)
  }
  const positionNames = (member: IamMember) =>
    member.positions
      .map((id) => iam.positions.find((p) => p.id === id)?.name)
      .filter(Boolean)
      .join('、') || member.post || '—'

  const membersOfRole = (role: IamRole) =>
    iam.bindings
      .filter((b) => b.roleId === role.id && b.status === 'ACTIVE')
      .map((b) => iam.members.find((m) => m.id === b.memberId))
      .filter((m): m is IamMember => Boolean(m))

  const saveIam = (next: Partial<typeof iam>) => patch('iam', { ...iam, ...next })

  return {
    state,
    iam,
    patch,
    audit,
    saveIam,
    tenant,
    tenantId,
    members,
    orgs,
    positions,
    roles,
    groups,
    accountOf,
    orgOf,
    roleOf,
    positionNames,
    membersOfRole,
  }
}

/** 组织树：返回带缩进的逐行数据 */
export function orgRows(orgs: IamOrg[]) {
  const rows: Array<{ org: IamOrg; depth: number }> = []
  const visit = (parentId: string | null, depth: number) => {
    orgs
      .filter((o) => (o.parentId ?? null) === parentId)
      .forEach((org) => {
        rows.push({ org, depth })
        visit(org.id, depth + 1)
      })
  }
  visit(null, 0)
  const seen = new Set(rows.map((r) => r.org.id))
  orgs.filter((o) => !seen.has(o.id)).forEach((org) => rows.push({ org, depth: 1 }))
  return rows
}

/** 管理单位条：所有 IAM 页面共用 */
export function ScopeBar({ extra }: { extra?: ReactNode }) {
  const { iam, tenant, saveIam } = useIam()
  const switchTenant = (nextId: string) => {
    const member = iam.members.find((m) => m.tenantId === nextId) ?? iam.members.find((m) => m.id === iam.context.memberId)
    saveIam({
      context: { ...iam.context, tenantId: nextId, memberId: member?.id ?? iam.context.memberId, accountId: member?.accountId ?? iam.context.accountId },
    })
  }
  return (
    <div className="dp-iam-scope">
      <div className="dp-iam-scope-main">
        <span className="dp-muted">管理单位</span>
        <strong>{tenant?.name ?? '—'}</strong>
        <div className="dp-iam-scope-pick">
          <Select
            size="sm"
            value={tenant?.id ?? ''}
            onChange={switchTenant}
            ariaLabel="切换管理单位"
            options={iam.tenants.map((t) => ({ label: t.name, value: t.id }))}
          />
        </div>
      </div>
      {extra ? <div className="dp-iam-scope-extra">{extra}</div> : null}
    </div>
  )
}

export const STATUS_LABEL: Record<string, string> = {
  ACTIVE: '已启用',
  DISABLED: '已停用',
  LOCKED: '已冻结',
}

export function iamStatusLabel(status: string) {
  return STATUS_LABEL[status] ?? status
}

/** 成员状态：按原型 memberList201 的判定顺序推导显示文案 */
export function iamMemberStatusLabel(member: IamMember, account?: { status?: string; localFrozen?: boolean; sourceStatus?: string }) {
  if (member.status === 'LEFT') return '已移除'
  if (account?.status === 'RETIRED') return '已删除'
  if (account?.localFrozen) return '已冻结'
  if (account?.sourceStatus && account.sourceStatus !== 'ACTIVE') return '来源停用'
  if (member.status === 'ACTIVE') return '已启用'
  return '已停用'
}

/** 组织范围：含自身与全部下级（原型按 orgDescendants 过滤，选中部门会带出子部门的人） */
export function orgDescendants(orgs: IamOrg[], rootId: string) {
  const ids = new Set<string>([rootId])
  let grew = true
  while (grew) {
    grew = false
    orgs.forEach((org) => {
      if (org.parentId && ids.has(org.parentId) && !ids.has(org.id)) {
        ids.add(org.id)
        grew = true
      }
    })
  }
  return [...ids]
}

/** 组织树数据：按 parentId 嵌套，停用组织带「· 已停用」后缀（原型 tree() 口径） */
export function buildOrgTree(orgs: IamOrg[]) {
  const build = (parentId: string | null): TreeNodeData[] =>
    orgs
      .filter((org) => (org.parentId ?? null) === parentId)
      .map((org) => ({
        key: org.id,
        label: org.status === 'ACTIVE' ? org.name : `${org.name} · 已停用`,
        children: build(org.id),
      }))
  const nodes = build(null)
  const seen = new Set<string>()
  const walk = (list: TreeNodeData[]) =>
    list.forEach((node) => {
      seen.add(node.key)
      if (node.children?.length) walk(node.children)
    })
  walk(nodes)
  orgs.filter((org) => !seen.has(org.id)).forEach((org) => nodes.push({ key: org.id, label: org.name }))
  return nodes
}
