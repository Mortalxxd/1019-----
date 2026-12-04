/**
 * 应用管理弹窗（管理 / 管理详情）的数据与口径。
 *
 * 基准原型：`一底座文件/jtb-master-产品设计-一底座 20261116下载/产品设计/一底座/低代码平台原型`
 * 对应 `01-应用管理.html` 的「应用管理」抽屉（`workspace-panels.js` 的 governance-panel +
 * `recipient-configurations.js` + `user-groups.js` + `release-authorization.js` +
 * `application-access222.js`）。
 *
 * 铁律：原型里是空态的，这里必须留空态；不得用别处的种子数据「填满」表格。
 */

import type { ProtoApp } from './data'

export const MANAGE_TABS = ['应用概览', '企业实例', '版本部署', '权限绑定', '业务数据', '流程实例'] as const
export type ManageTab = (typeof MANAGE_TABS)[number]

/** 权限绑定的 6 个二级页签（顺序同原型） */
export const PERMISSION_SECTIONS = ['用户组', '企业角色绑定', '发布能力授权', '应用管理权限', '应用管理员', '权限边界'] as const
export type PermissionSection = (typeof PERMISSION_SECTIONS)[number]

/** 原型企业范围（新版原型的企业名，不要用旧版的示范运输集团 / G 县客货运） */
export const MANAGE_TENANTS = [
  { id: 'qinghe', name: '青禾运输（示例）' },
  { id: 'yunlan', name: '云岚景区（示例）' },
] as const

export interface ManageMember {
  id: string
  name: string
  title: string
}

/** 原型成员表（含岗位，用于「· 应用管理员」这类后缀） */
export const MANAGE_MEMBERS: ManageMember[] = [
  { id: 'u-lin', name: '林悦', title: '应用管理员' },
  { id: 'u-sun', name: '孙岚', title: '应用管理员' },
  { id: 'u-zhou', name: '周宁', title: '系统管理员' },
  { id: 'u-chen', name: '陈敏', title: 'HRBP' },
  { id: 'u-han', name: '韩一凡', title: '员工' },
  { id: 'u-liu', name: '刘川', title: '部门负责人' },
]

/** 应用内角色：只决定能否进入本应用 */
export const APP_ROLES = [
  { id: 'employee', name: '员工' },
  { id: 'hrbp', name: 'HRBP' },
  { id: 'leader', name: '部门负责人' },
] as const

/** 发布四项能力（发布能力授权表头） */
export const RELEASE_CAPABILITIES = ['测试部署与测试结论', '申请正式发布', '批准正式发布', '执行正式发布'] as const

/** 权限边界矩阵：列 = 系统管理员 / 应用管理员 / 应用内角色；merged 行跨三列 */
export interface BoundaryRow {
  action: string
  system: string
  admin: string
  role: string
  merged?: boolean
}

export const BOUNDARY_ROWS: BoundaryRow[] = [
  { action: '指派应用管理员', system: '允许', admin: '不允许', role: '不允许' },
  { action: '修改本应用设计草稿', system: '须另获应用管理员资格', admin: '允许', role: '不允许' },
  { action: '直接修改已发布版本', system: '不允许', admin: '不允许', role: '不允许' },
  {
    action: '测试与申请正式发布',
    system: '须另获资格',
    admin: '须另获相应发布能力',
    role: '按显式发布授权，不自动继承',
  },
  {
    action: '查看、修改业务数据',
    system: '按页面权限组、企业资格、数据范围与字段权限，不从管理身份继承',
    admin: '',
    role: '',
    merged: true,
  },
  { action: '流程同意、拒绝', system: '只有当前任务处理人，且节点启用该操作', admin: '', role: '', merged: true },
  {
    action: '挂起、恢复、定向改派、退回、终止',
    system: '须另获资格',
    admin: '本应用目标企业与环境，必须记录原因',
    role: '不允许',
  },
]

export interface RecipientConfig {
  id: string
  tenantId: string
  name: string
  scene: string
  /** 维护角色：本应用的业务角色之一 */
  ownerRole: string
  members: string[]
  validFrom: string
  validTo: string
  note: string
  /** 最近一次发布的修订号；尚未发布为 null */
  activeRevision: number | null
  disabled: boolean
  /** 草稿比已发布修订新（表格里显示「· 有新草稿」） */
  hasDraft: boolean
}

/** 表格「生效修订」列：未发布时原型写「尚未发布」 */
export const revisionText = (config: RecipientConfig) => config.activeRevision ?? '尚未发布'

/** 表格「状态」列：已停用 / 已发布 / 草稿，另有新草稿时追加后缀 */
export function recipientStateText(config: RecipientConfig) {
  const base = config.disabled ? '已停用' : config.activeRevision ? '已发布' : '草稿'
  return config.hasDraft && config.activeRevision ? `${base} · 有新草稿` : base
}

export interface UserGroup {
  id: string
  name: string
  rule: string
  members: number
}

export interface ManageState {
  /** 接收人配置：原型该应用为空 */
  recipients: RecipientConfig[]
  /** 用户组：原型该应用为空 */
  groups: UserGroup[]
  /** 角色 → 引用的用户组 id */
  roleGroups: Record<string, string[]>
  /** 角色 → 直接授予成员 id */
  roleMembers: Record<string, string[]>
  /** 「按成员直接绑定（兼容既有）」成员 → 角色 id */
  memberRoles: Record<string, string[]>
  /** 应用管理员 */
  admins: string[]
  /** 发布能力授权：企业 → 成员 → 能力名（按目标企业分别授予） */
  releaseMembers: Record<string, Record<string, string[]>>
  /** 发布能力授权：企业 → 应用角色 → 能力名 */
  releaseRoles: Record<string, Record<string, string[]>>
  /** 应用管理权限 */
  portalPreview: boolean
}

/** 初始状态：成员绑定按岗位给一档，其余（用户组 / 直授 / 发布授权）原型均为空 */
export function initialManageState(): ManageState {
  const memberRoles: Record<string, string[]> = {}
  MANAGE_MEMBERS.forEach((member) => {
    memberRoles[member.id] =
      member.title === 'HRBP'
        ? ['hrbp']
        : member.title === '员工'
          ? ['employee']
          : member.title === '部门负责人'
            ? ['leader']
            : []
  })
  return {
    recipients: [],
    groups: [],
    roleGroups: {},
    roleMembers: {},
    memberRoles,
    admins: ['u-lin', 'u-sun'],
    releaseMembers: {},
    releaseRoles: {},
    portalPreview: true,
  }
}

/** 发布四项能力：授权与判定都用同一组名称 */
export const RELEASE_CAPABILITY = {
  test: RELEASE_CAPABILITIES[0],
  request: RELEASE_CAPABILITIES[1],
  approve: RELEASE_CAPABILITIES[2],
  execute: RELEASE_CAPABILITIES[3],
} as const

/** 账号名 → 成员 id（工作室右上角账号与成员表是同一批人） */
export function memberIdOf(name: string): string {
  return MANAGE_MEMBERS.find((member) => member.name === name)?.id ?? ''
}

/**
 * 某成员在某企业实际拥有的发布能力：
 * 指定人与角色授权取并集，撤销其中一条不撤销其他有效授权。
 */
export function releaseCapabilitiesOf(state: ManageState, tenantId: string, memberId: string): string[] {
  if (!memberId) return []
  const direct = state.releaseMembers[tenantId]?.[memberId] ?? []
  const byRole = (state.memberRoles[memberId] ?? []).flatMap((roleId) => state.releaseRoles[tenantId]?.[roleId] ?? [])
  return Array.from(new Set([...direct, ...byRole]))
}

/** 未被任何来源覆盖的成员（用户组解析 ∪ 直授 ∪ 按成员绑定） */
export function uncoveredMembers(state: ManageState): ManageMember[] {  const covered = new Set<string>()
  Object.values(state.roleMembers).forEach((ids) => ids.forEach((id) => covered.add(id)))
  Object.values(state.roleGroups).forEach((groupIds) => {
    state.groups.filter((group) => groupIds.includes(group.id)).forEach((group) => covered.add(group.id))
  })
  Object.entries(state.memberRoles).forEach(([id, roles]) => {
    if (roles.length) covered.add(id)
  })
  return MANAGE_MEMBERS.filter((member) => !covered.has(member.id))
}

export const tenantName = (id: string) => MANAGE_TENANTS.find((item) => item.id === id)?.name ?? id

/** 「当前版本」：没有正式部署时按原型写「尚无当前正式部署」 */
export function currentVersionText(app: ProtoApp) {
  return app.status === '已发布' ? '1.0.0' : '尚无当前正式部署'
}

/** 应用管理员指派由系统管理员在应用管理中完成，本弹窗只读 */
export const ADMIN_NOTE = '管理员由系统管理员在应用管理中指派。'

/** 导出应用配置：只导定义，不含企业实例、业务数据与发布记录 */
export function configurationOf(app: ProtoApp) {
  return {
    format: 'jiaotongbang.studio.app',
    version: 1,
    exportedAt: new Date().toISOString(),
    note: '仅包含应用设计定义；企业实例、业务数据、发布记录与授权不在导出范围',
    app: {
      id: app.id,
      title: app.title,
      desc: app.desc,
      status: app.status,
      tags: app.tags,
      pages: app.pages,
      source: app.source,
      owner: app.owner,
      updated: app.updated,
    },
  }
}

/** 复制为新应用：草稿态、无实例、无发布记录，名称追加 · 副本 */
export function cloneApp(app: ProtoApp, existing: ProtoApp[]): ProtoApp {
  const base = `${app.title} · 副本`
  let title = base
  let index = 2
  while (existing.some((item) => item.title === title)) {
    title = `${base} ${index}`
    index += 1
  }
  return {
    ...app,
    id: `app-${Date.now().toString(36)}`,
    title,
    status: '设计中',
    instances: 0,
    updated: new Date().toISOString().slice(0, 10),
    actions: ['管理', '访问与体验', '设计'],
  }
}

/** 下载一段 JSON（导出应用配置用） */
export function downloadJson(data: unknown, filename: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
