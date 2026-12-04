/**
 * 应用设置 · 组织与人员 / 权限 的数据种子。
 *
 * 口径取自原型 `资源/organization-directory.js` 与 `资源/workspace-panels.js` 的
 * `window.OrganizationDirectorySettings`、`window.GovernancePanel`：
 * 组织目录只做「读取 + 选企业用于设计预览」，不授予业务操作权；
 * 权限分 8 个范围（页面权限 / 新页面默认权限 / 用户组 / 企业角色绑定 / 发布能力授权 /
 * 应用管理权限 / 应用管理员 / 权限边界）。
 */

export interface OrgDepartment {
  id: string
  name: string
  parentId: string
  managers: string[]
}

export interface OrgPerson {
  id: string
  name: string
  title: string
  departmentId: string
}

export interface OrgDirectory {
  departments: OrgDepartment[]
  people: OrgPerson[]
  version: string
}

const MEMBERS: OrgPerson[] = [
  { id: 'u-lin', name: '林悦', title: '产研管理员', departmentId: 'dept-hr' },
  { id: 'u-sun', name: '孙岚', title: '应用管理员', departmentId: 'dept-ops' },
  { id: 'u-zhou', name: '周宁', title: '系统管理员', departmentId: 'dept-platform' },
  { id: 'u-chen', name: '陈敏', title: 'HRBP', departmentId: 'dept-hr' },
  { id: 'u-han', name: '韩一凡', title: '员工', departmentId: 'dept-transport' },
  { id: 'u-liu', name: '刘川', title: '部门负责人', departmentId: 'dept-transport' },
]

/** 企业目录：部门树 + 成员。真实实现读数据底座的组织服务，这里是与原型同口径的本地目录。 */
export const ORG_DIRECTORIES: Record<string, OrgDirectory> = {
  'tenant-a': {
    version: 'local-directory-20261120',
    departments: [
      { id: 'dept-root', name: '示范运输集团', parentId: '', managers: ['u-lin'] },
      { id: 'dept-ops', name: '运输事业部', parentId: 'dept-root', managers: ['u-sun'] },
      { id: 'dept-transport', name: '客运部', parentId: 'dept-ops', managers: ['u-liu'] },
      { id: 'dept-hr', name: '人力资源部', parentId: 'dept-root', managers: ['u-chen'] },
      { id: 'dept-platform', name: '平台管理部', parentId: 'dept-root', managers: ['u-zhou'] },
    ],
    people: MEMBERS,
  },
  'tenant-b': {
    version: 'local-directory-20261120',
    departments: [
      { id: 'dept-root', name: 'G 县客货运', parentId: '', managers: ['u-lin'] },
      { id: 'dept-transport', name: '客运部', parentId: 'dept-root', managers: ['u-liu'] },
      { id: 'dept-hr', name: '人力资源部', parentId: 'dept-root', managers: ['u-chen'] },
    ],
    people: MEMBERS.filter((person) => person.id !== 'u-sun' && person.id !== 'u-zhou'),
  },
}

/** 部门层级深度，用于表格缩进（原型 depth()） */
export function departmentDepth(directory: OrgDirectory, department: OrgDepartment): number {
  let depth = 0
  let current: OrgDepartment | undefined = department
  const seen = new Set<string>()
  while (current?.parentId && !seen.has(current.id)) {
    seen.add(current.id)
    depth += 1
    current = directory.departments.find((item) => item.id === current?.parentId)
  }
  return depth
}

/** 部门负责人展示名；缺失时按原型文案回落 */
export function departmentManagers(directory: OrgDirectory, department: OrgDepartment): string {
  const names = department.managers
    .map((id) => directory.people.find((person) => person.id === id)?.name)
    .filter(Boolean)
  return names.length ? names.join('、') : '未配置负责人'
}

/* ---------------------------------------------------------------- 权限 */

export const APP_MEMBERS = MEMBERS

export interface UserGroup {
  id: string
  name: string
  enabled: boolean
  members: string[]
}

export const USER_GROUPS: UserGroup[] = [
  { id: 'group-hr', name: '人力资源组', enabled: true, members: ['u-chen', 'u-lin'] },
  { id: 'group-leader', name: '各部门负责人', enabled: true, members: ['u-liu'] },
  { id: 'group-old', name: '旧版入职审核组', enabled: false, members: [] },
]

/** 发布四项能力，权限分别授予（原型 releaseCapabilities） */
export const RELEASE_CAPABILITIES = [
  { id: 'test', name: '测试部署' },
  { id: 'request', name: '提交发布申请' },
  { id: 'approve', name: '批准发布' },
  { id: 'deploy', name: '正式部署' },
] as const

export type ReleaseCapabilityId = (typeof RELEASE_CAPABILITIES)[number]['id']

/** 页面权限的四个动作，按页面 × 角色授予 */
export const PAGE_ACTIONS = [
  { id: 'view', name: '查看本页' },
  { id: 'submit', name: '提交' },
  { id: 'edit', name: '编辑他人记录' },
  { id: 'remove', name: '删除' },
] as const

export type PageActionId = (typeof PAGE_ACTIONS)[number]['id']

export interface PageAccess {
  /** key = `${pageId}|${roleId}`，值是该角色在该页可执行的动作 */
  grants: Record<string, PageActionId[]>
  /** key = pageId，值是该页的数据范围 */
  scopes: Record<string, string>
}

export const DATA_SCOPES = ['本人提交的数据', '本部门数据', '本企业全部数据'] as const

export function seedPageAccess(pageIds: string[]): PageAccess {
  const grants: Record<string, PageActionId[]> = {}
  pageIds.forEach((pageId) => {
    grants[`${pageId}|role-staff`] = ['view', 'submit']
    grants[`${pageId}|role-hrbp`] = ['view', 'submit', 'edit']
    grants[`${pageId}|role-manager`] = ['view', 'submit']
  })
  const scopes: Record<string, string> = {}
  pageIds.forEach((pageId) => {
    scopes[pageId] = DATA_SCOPES[0]
  })
  return { grants, scopes }
}

/** 权限边界矩阵：只读的规则表（原型 tab==='matrix'） */
export const PERMISSION_MATRIX: { action: string; system: string; admin: string; role: string; merged?: boolean }[] = [
  { action: '指派应用管理员', system: '允许', admin: '不允许', role: '不允许' },
  { action: '修改本应用设计草稿', system: '须另获应用管理员资格', admin: '允许', role: '不允许' },
  { action: '直接修改已发布版本', system: '不允许', admin: '不允许', role: '不允许' },
  { action: '测试与申请正式发布', system: '须另获资格', admin: '须另获相应发布能力', role: '按显式发布授权，不自动继承' },
  { action: '查看、修改业务数据', system: '按页面权限组、企业资格、数据范围与字段权限，不从管理身份继承', admin: '', role: '', merged: true },
  { action: '流程同意、拒绝', system: '只有当前任务处理人，且节点启用该操作', admin: '', role: '', merged: true },
  { action: '挂起、恢复、定向改派、退回、终止', system: '须另获资格', admin: '本应用目标企业与环境，必须记录原因', role: '不允许' },
]
