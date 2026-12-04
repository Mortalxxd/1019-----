/**
 * 04-流程设计的数据种子与流程图形工具。
 *
 * 口径全部取自原型 `资源/pages.js`（PagesPanel 的流程分支）与 `资源/flow-graph.js`、
 * `资源/flow-config.js`（FlowConfigContract.ensure / validate）：
 * - 节点为扁平数组，用 branchOwnerId + branchId 表达「节点属于哪个分支」；
 * - 条件/并行节点的分支写在 `config.condition.branches` / `config.parallel.branches`；
 * - `nextNodeId`、分支 `target`、`mergeTarget` 由 `syncNodes()` 派生，不手工维护；
 * - 节点配置由 `ensureConfig()` 补默认值（与原型 ensure 的字段一一对应）。
 *
 * 「运输企业人事管理」两个流程页面的节点、参与角色、API 引用均来自原型种子
 * （`资源/产品应用.js` 解压后的 app.pages / app.flows）。
 */

export type FlowNodeType =
  | 'start'
  | 'approval'
  | 'execute'
  | 'copy'
  | 'message'
  | 'condition'
  | 'parallel'
  | 'service'
  | 'end'

/** 原型 NODE_TYPES：可添加的八类节点（不含系统终点） */
export const NODE_TYPES: { type: FlowNodeType; label: string; icon: string; category: string }[] = [
  { type: 'start', label: '发起节点', icon: 'play', category: '流程入口' },
  { type: 'approval', label: '审批节点', icon: 'users', category: '人工节点' },
  { type: 'execute', label: '执行节点', icon: 'edit', category: '人工节点' },
  { type: 'copy', label: '抄送节点', icon: 'copy', category: '人工节点' },
  { type: 'message', label: '通知节点', icon: 'mail', category: '消息节点' },
  { type: 'condition', label: '条件分支', icon: 'branch', category: '分支节点' },
  { type: 'parallel', label: '并行分支', icon: 'flow', category: '分支节点' },
  { type: 'service', label: 'API节点', icon: 'api', category: '服务节点' },
]

export const NODE_TYPE_LABEL: Record<string, string> = {
  start: '发起节点',
  approval: '审批节点',
  execute: '执行节点',
  copy: '抄送节点',
  message: '通知节点',
  condition: '条件分支',
  parallel: '并行分支',
  service: 'API节点',
  end: '系统终点',
}

export type ActorSource =
  | 'role'
  | 'member'
  | 'configuration'
  | 'manager'
  | 'department'
  | 'initiator'
  | 'selfselect'
  | 'invitation'

export interface ActorSpec {
  source: ActorSource
  memberMode: 'fixed' | 'field'
  fieldKey: string
  members: string[]
  roles: string[]
  departments: string[]
  mode: 'all' | 'any' | 'sequential'
  orderBy: 'name' | 'id'
  level: number
  departmentFilter: 'all' | 'skip'
  fallback: 'upward' | 'stop'
  selfScope: 'company' | 'member' | 'role' | 'department'
  scopeIds: string[]
}

export interface ConditionRule {
  source: 'form' | 'system'
  field: string
  operator: string
  valueType: string
  value: string
}

export interface FlowBranch {
  id: string
  name: string
  isDefault?: boolean
  condition: ConditionSpec | null
  target: string
}

export interface ConditionSpec {
  /** condition 节点：rules / formula / api；parallel 节点还可取 all（所有数据进入） */
  mode: 'rules' | 'formula' | 'api' | 'all'
  logic: 'all' | 'any'
  rules: ConditionRule[]
  formula: string
  apiId: string
  apiInput: { key: string; value: string; type: string }[]
  apiField: string
  apiOperator: string
  apiValue: string
  apiValueType: string
  /** 条件分支 / 并行分支的编排（structureVersion 2 起） */
  branches?: FlowBranch[]
  mergeTarget?: string
  target?: string
  defaultTarget?: string
  structureVersion?: number
  /** 原型并行节点：branch / departmentSign（后者为历史配置） */
  kind?: string
}

export interface FlowNodeConfig {
  schemaVersion: 1
  detailPermissions: Record<string, Record<string, string>>
  stateBinding: { enabled: boolean; fieldKey: string; value: string }
  requiredFields: string[]
  precheck: {
    enabled: boolean
    apiId: string
    input: { key: string; value: string; type: string }[]
    apiField: string
    apiOperator: string
    apiValue: string
    apiValueType: string
    onReturn?: boolean
  }
  actor: ActorSpec
  buttons: {
    approve: boolean
    reject: boolean
    save: boolean
    transfer: boolean
    addBefore: boolean
    addAfter: boolean
    return: boolean
    recall: boolean
    returnMode: 'restart' | 'current' | 'operator' | 'direct' | 'directSelect'
    returnTarget: string
    returnTargets: string[]
  }
  fieldPermissions: Record<string, 'editable' | 'readonly' | 'hidden'>
  advanced: {
    initiatorAuto: boolean
    adjacentAuto: boolean
    emptyActor: 'skip' | 'admin' | 'pause'
    timeoutHours: number
    timeoutRecipients: string[]
  }
  notification: { channels: string[]; recipient: ActorSpec; content: string }
  condition?: ConditionSpec
  parallel?: ConditionSpec
  api: {
    apiId: string
    input: { key: string; value: string; type: string }[]
    outputs: { from: string; to: string }[]
    timeoutSeconds: number
    failure: 'pause' | 'retry'
    unknown: string
    businessKey: string
  }
  start: { pageId: string; triggerComponentId: string; triggerEvent: string; inheritPermission: boolean }
  description: string
}

export interface FlowNode {
  id: string
  type: FlowNodeType
  name: string
  actor?: string
  api?: string
  description?: string
  branchOwnerId?: string
  branchId?: string
  nextNodeId?: string
  config: FlowNodeConfig
  validationIssues?: string[]
}

export interface StudioFlow {
  id: string
  name: string
  /** 独立流程：不属于某个页面的默认流程 */
  independent?: boolean
  ownerPageId: string
  status: string
  nodes: FlowNode[]
}

/** 流程页面（04 只关心 id / 名称 / 字段，其余沿用 02 的种子） */
export interface FlowPageRef {
  id: string
  name: string
  type: string
  fields: { id: string; key: string; label: string; type: string }[]
}

export interface StudioApi {
  id: string
  name: string
  method: string
  path: string
  enabled: boolean
  inputs: string[]
  outputs: { key: string; label: string; type: string }[]
}

export const STUDIO_ROLES = [
  { id: 'employee', name: '员工' },
  { id: 'hrbp', name: 'HRBP' },
  { id: 'leader', name: '部门负责人' },
]

export const STUDIO_MEMBERS = [
  { id: 'm-linyue', name: '林悦', departmentId: 'd-hr', roles: ['hrbp'] },
  { id: 'm-chen', name: '陈示例', departmentId: 'd-yunying', roles: ['employee'] },
  { id: 'm-wang', name: '王示例', departmentId: 'd-anquan', roles: ['employee'] },
]

export const STUDIO_DEPARTMENTS = [
  { id: 'd-root', name: '运输企业总部', parentId: '', managerIds: ['m-linyue'] },
  { id: 'd-hr', name: '人力资源部', parentId: 'd-root', managerIds: ['m-linyue'] },
  { id: 'd-yunying', name: '客运一部', parentId: 'd-root', managerIds: ['m-wang'] },
  { id: 'd-anquan', name: '安全管理部', parentId: 'd-root', managerIds: [] },
]

export const STUDIO_APIS: StudioApi[] = [
  {
    id: 'api_mvyq72y9u4hq',
    name: '本次账号与企业资格开通',
    method: 'POST',
    path: '/mock/warning/provisionIdentity',
    enabled: true,
    inputs: [],
    outputs: [],
  },
  {
    id: 'api_mvyq99hledt5',
    name: '本次账号通知',
    method: 'POST',
    path: '/mock/warning/notifyIdentity',
    enabled: true,
    inputs: [],
    outputs: [],
  },
  {
    id: 'api_mvyq9bz1de0t',
    name: '等待本次首次企业认证',
    method: 'POST',
    path: '/mock/warning/firstEnterpriseAuth',
    enabled: true,
    inputs: [],
    outputs: [],
  },
  {
    id: 'api_mvyq6zm4otwk',
    name: '邀请一致性短信',
    method: 'POST',
    path: '/mock/warning/restrictedSms',
    enabled: true,
    inputs: [],
    outputs: [],
  },
  {
    id: 'api_mvyyhi9y0mx2',
    name: '离职确认后冻结企业资格',
    method: 'POST',
    path: '/hr/qualification/freeze',
    enabled: true,
    inputs: [],
    outputs: [],
  },
]

export const OPERATORS = [
  ['eq', '等于'],
  ['ne', '不等于'],
  ['in', '等于任意一个'],
  ['notin', '不等于任意一个'],
  ['gt', '大于'],
  ['gte', '大于等于'],
  ['lt', '小于'],
  ['lte', '小于等于'],
  ['contains', '包含'],
  ['belongs', '属于部门及下级'],
  ['notbelongs', '不属于部门及下级'],
] as const

/** 原型 systemFields 的常用子集（流程条件里可引用的系统变量） */
export const SYSTEM_FIELDS = [
  { key: 'initiatorId', label: '发起人', type: 'text', group: '系统变量' },
  { key: 'departmentId', label: '发起人部门', type: 'text', group: '系统变量' },
  { key: 'today', label: '当前日期', type: 'date', group: '系统变量' },
]

let seq = 0
export function uid(prefix: string): string {
  seq += 1
  return `${prefix}-${Date.now().toString(36)}${seq.toString(36)}`
}

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T

export function emptyActor(): ActorSpec {
  return {
    source: 'role',
    memberMode: 'fixed',
    fieldKey: '',
    members: [],
    roles: [],
    departments: [],
    mode: 'all',
    orderBy: 'name',
    level: 1,
    departmentFilter: 'all',
    fallback: 'upward',
    selfScope: 'company',
    scopeIds: [],
  }
}

export function emptyRule(): ConditionRule {
  return { source: 'form', field: '', operator: 'eq', valueType: 'text', value: '' }
}

export function emptyCondition(): ConditionSpec {
  return {
    mode: 'rules',
    logic: 'all',
    rules: [emptyRule()],
    formula: '',
    apiId: '',
    apiInput: [],
    apiField: '',
    apiOperator: 'eq',
    apiValue: '',
    apiValueType: 'text',
  }
}

/** 原型 FlowConfigContract.ensure：给节点补默认配置 */
export function ensureConfig(node: FlowNode, page: FlowPageRef): FlowNodeConfig {
  const fields = page.fields || []
  const end = ''
  node.config = {
    schemaVersion: 1,
    detailPermissions: {},
    stateBinding: { enabled: false, fieldKey: '', value: '' },
    requiredFields: node.config?.requiredFields ?? [],
    precheck: {
      enabled: false,
      apiId: '',
      input: [],
      apiField: '',
      apiOperator: 'eq',
      apiValue: '',
      apiValueType: 'string',
    },
    actor: node.config?.actor ?? emptyActor(),
    buttons: {
      ...node.config?.buttons,
      approve: node.config?.buttons?.approve ?? true,
      reject: node.config?.buttons?.reject ?? true,
      save: node.config?.buttons?.save ?? true,
      transfer: node.config?.buttons?.transfer ?? false,
      addBefore: node.config?.buttons?.addBefore ?? false,
      addAfter: node.config?.buttons?.addAfter ?? false,
      return: node.config?.buttons?.return ?? false,
      recall: node.config?.buttons?.recall ?? false,
      returnMode: node.config?.buttons?.returnMode ?? 'restart',
      returnTarget: node.config?.buttons?.returnTarget ?? '',
      returnTargets: node.config?.buttons?.returnTargets ?? [],
    },
    fieldPermissions: Object.fromEntries(
      fields.map((field) => [field.key, node.config?.fieldPermissions?.[field.key] ?? 'readonly']),
    ),
    advanced: {
      initiatorAuto: false,
      adjacentAuto: false,
      emptyActor: 'pause',
      timeoutHours: 0,
      timeoutRecipients: [],
    },
    notification: { channels: ['inbox'], recipient: emptyActor(), content: '' },
    condition: node.type === 'condition' ? (node.config?.condition ?? emptyCondition()) : node.config?.condition,
    parallel: node.type === 'parallel' ? (node.config?.parallel ?? emptyCondition()) : node.config?.parallel,
    api: {
      apiId: node.config?.api?.apiId ?? node.api ?? '',
      input: node.config?.api?.input ?? [],
      outputs: node.config?.api?.outputs ?? [],
      timeoutSeconds: node.config?.api?.timeoutSeconds ?? 10,
      failure: node.config?.api?.failure ?? 'pause',
      // 原型 reentryPolicy 只有 once / round；历史草稿里的 'wait' 等旧值按「只执行一次」归一，避免下拉显示出原始枚举
      unknown: ['once', 'round'].includes(node.config?.api?.unknown ?? '')
        ? (node.config?.api?.unknown as string)
        : 'once',
      businessKey: node.config?.api?.businessKey ?? '',
    },
    start: {
      pageId: node.config?.start?.pageId ?? page.id,
      triggerComponentId: node.config?.start?.triggerComponentId ?? '',
      triggerEvent: node.config?.start?.triggerEvent ?? 'click',
      inheritPermission: true,
    },
    description: node.config?.description ?? node.description ?? '',
  }
  const config = node.config
  if (config.condition) config.condition.mergeTarget = config.condition.mergeTarget || end
  if (config.parallel) {
    config.parallel.mergeTarget = config.parallel.mergeTarget || end
    config.parallel.kind = config.parallel.kind || 'branches'
  }
  return config
}

/* ------------------------------------------------------------------ 图形 */

export const isSplit = (node?: FlowNode) =>
  !!node && (node.type === 'condition' || node.type === 'parallel') && specOf(node)?.structureVersion === 2

export function specOf(node: FlowNode): ConditionSpec | null {
  if (node.type === 'condition') return node.config?.condition ?? null
  if (node.type === 'parallel') return node.config?.parallel ?? null
  return null
}

export function childrenOf(nodes: FlowNode[], ownerId = '', branchId = ''): FlowNode[] {
  return nodes.filter((node) => (node.branchOwnerId || '') === ownerId && (node.branchId || '') === branchId)
}

/** 原型 graph().initialize：条件/并行节点建两条起步分支 */
export function initializeSplit(node: FlowNode) {
  const spec = specOf(node)
  if (!spec) return
  spec.structureVersion = 2
  spec.branches =
    node.type === 'condition'
      ? [
          { id: uid('branch'), name: '条件分支 1', isDefault: false, condition: emptyCondition(), target: '' },
          { id: uid('branch'), name: '其他情况', isDefault: true, condition: null, target: '' },
        ]
      : [
          { id: uid('branch'), name: '并行分支 1', condition: emptyCondition(), target: '' },
          { id: uid('branch'), name: '并行分支 2', condition: emptyCondition(), target: '' },
        ]
  if (node.type === 'parallel') {
    spec.kind = 'branches'
    spec.mode = 'rules'
    spec.logic = 'all'
  }
  delete spec.defaultTarget
}

export interface FlowSegment {
  node: FlowNode
  index: number
  branches: (FlowBranch & { items: FlowSegment[] })[]
  mergeName: string
}

/** 原型 graph().view：把扁平节点编排成画布树 */
export function viewSegments(nodes: FlowNode[], owner = '', branch = '', depth = 0): FlowSegment[] {
  if (depth > 20) return []
  return childrenOf(nodes, owner, branch).map((node) => {
    const spec = specOf(node)
    return {
      node,
      index: nodes.findIndex((item) => item.id === node.id),
      branches:
        isSplit(node) && spec?.branches
          ? spec.branches.map((item) => ({
              ...item,
              items: viewSegments(nodes, node.id, item.id, depth + 1),
            }))
          : [],
      mergeName: nodes.find((item) => item.id === spec?.mergeTarget)?.name || '流程结束',
    }
  })
}

export function descendantsOf(nodes: FlowNode[], id: string): FlowNode[] {
  const out: FlowNode[] = []
  const seen = new Set<string>()
  const walk = (owner: string) => {
    for (const node of nodes) {
      if (node.branchOwnerId === owner && !seen.has(node.id)) {
        seen.add(node.id)
        out.push(node)
        walk(node.id)
      }
    }
  }
  walk(id)
  return out
}

export function branchNodesOf(nodes: FlowNode[], ownerId: string, branchId: string, deep = false): FlowNode[] {
  const direct = childrenOf(nodes, ownerId, branchId)
  return deep ? direct.flatMap((node) => [node, ...descendantsOf(nodes, node.id)]) : direct
}

/** 原型 graph().sync：按画布顺序重排，回写 nextNodeId / target / mergeTarget */
export function syncNodes(nodes: FlowNode[]) {
  const ordered: FlowNode[] = []
  const walk = (owner = '', branch = '') => {
    for (const node of childrenOf(nodes, owner, branch)) {
      ordered.push(node)
      if (isSplit(node)) for (const item of specOf(node)?.branches || []) walk(node.id, item.id)
    }
  }
  walk()
  if (ordered.length !== nodes.length) return nodes
  nodes.splice(0, nodes.length, ...ordered)
  const next = (node: FlowNode): string => {
    const siblings = childrenOf(nodes, node.branchOwnerId || '', node.branchId || '')
    const index = siblings.findIndex((item) => item.id === node.id)
    if (siblings[index + 1]) return siblings[index + 1].id
    const owner = nodes.find((item) => item.id === node.branchOwnerId)
    return owner ? next(owner) : ''
  }
  for (const node of ordered) {
    node.nextNodeId = next(node)
    if (isSplit(node)) {
      const spec = specOf(node)!
      spec.mergeTarget = node.nextNodeId
      for (const item of spec.branches || []) {
        item.target = childrenOf(nodes, node.id, item.id)[0]?.id || spec.mergeTarget
      }
    }
  }
  return nodes
}

/** 原型 FlowConfigContract.validate：只做本项目需要的必填校验 */
export function validateNode(node: FlowNode, page: FlowPageRef): string[] {
  const issues: string[] = []
  if (!node.name?.trim()) issues.push('请填写节点名称')
  const config = node.config
  if (!config) return issues
  if (['approval', 'execute', 'copy'].includes(node.type)) {
    const actor = config.actor
    if (actor.source === 'member' && !actor.members.length && actor.memberMode === 'fixed') issues.push('请选择办理成员')
    if (actor.source === 'role' && !actor.roles.length) issues.push('请选择办理角色')
    if (actor.source === 'department' && !actor.departments.length) issues.push('请选择办理部门')
  }
  if (node.type === 'message') {
    if (!config.notification.channels.length) issues.push('请至少选择一个通知渠道')
    if (!config.notification.content.trim()) issues.push('请填写通知内容')
  }
  if (node.type === 'service') {
    if (!config.api.apiId) issues.push('请选择要调用的 API')
  }
  if (['condition', 'parallel'].includes(node.type)) {
    const spec = specOf(node)
    if (spec?.structureVersion === 2) {
      const branches = spec.branches || []
      if (branches.length < 2) issues.push('至少保留两条分支')
      if (branches.some((item) => !item.name?.trim())) issues.push('存在未命名分支')
      if (node.type === 'condition' && branches.filter((item) => item.isDefault).length !== 1) {
        issues.push('须保留唯一的默认分支')
      }
      if (!spec.mergeTarget) issues.push('分支后缺少汇合节点')
    }
  }
  if (node.type === 'start' && !config.start.pageId) issues.push('请选择发起页面')
  void page
  return issues
}

/* ------------------------------------------------------------------ 种子 */

function seedNode(node: Partial<FlowNode> & { id: string; type: FlowNodeType; name: string }, pageId: string): FlowNode {
  void pageId
  return {
    id: node.id,
    type: node.type,
    name: node.name,
    actor: node.actor,
    api: node.api,
    description: node.description,
    branchOwnerId: node.branchOwnerId,
    branchId: node.branchId,
    config: node.config as unknown as FlowNodeConfig,
    validationIssues: [],
  }
}

const onboardingFields = [
  'field_mvxl39niu6c',
  'field_mvxl39wyy88',
  'field_mvxl39y6q3v',
  'field_mvypvy0bpau',
  'field_mvypvy2hpz9',
  'field_mvypvy3vz9z',
  'field_mvypvy5k4ad',
  'field_mvypvy7wvjr',
  'field_mvypvya7443',
  'field_mvypvycjvk1',
  'field_mvypvyepeg4',
  'field_mvypvyg3ls2',
  'field_mvypvyhg8wg',
  'field_mvypvyivn1t',
]

// 角色 → 所有字段的默认只读权限（原型 ensure 里 fieldPermissions 的默认值）
function readonlyPermissions(keys: string[], overrides: Record<string, 'editable' | 'readonly' | 'hidden'> = {}) {
  return Object.fromEntries(keys.map((key) => [key, overrides[key] ?? 'readonly']))
}

/** 入职邀请与材料提交（原型 7 个节点，含 3 个 API 节点） */
export const ONBOARDING_PAGE_ID = 'page-mvxl38tgopi'
export const DEPARTURE_PAGE_ID = 'page-mvyy84jn18j'

const onboardingNodes = (): FlowNode[] => [
  seedNode(
    {
      id: 'start-mvxl38tghfh',
      type: 'start',
      name: '发起流程',
      config: { fieldPermissions: readonlyPermissions(onboardingFields) } as unknown as FlowNodeConfig,
    },
    ONBOARDING_PAGE_ID,
  ),
  seedNode(
    {
      id: 'node-mvxl3a6hlzq',
      type: 'execute',
      name: '受邀请人员补充材料',
      actor: '受邀人员',
      config: {
        actor: { ...emptyActor(), source: 'invitation' },
        requiredFields: [
          'field_mvypvy0bpau',
          'field_mvypvy5k4ad',
          'field_mvypvy7wvjr',
          'field_mvypvya7443',
          'field_mvypvycjvk1',
        ],
        buttons: { reject: false, transfer: false, addBefore: false, addAfter: false, return: false, recall: false },
        fieldPermissions: readonlyPermissions(onboardingFields, {
          field_mvypvy0bpau: 'editable',
          field_mvypvy5k4ad: 'editable',
          field_mvypvy7wvjr: 'editable',
          field_mvypvya7443: 'editable',
          field_mvypvycjvk1: 'editable',
        }),
      } as unknown as FlowNodeConfig,
    },
    ONBOARDING_PAGE_ID,
  ),
  seedNode(
    {
      id: 'node-mvypzge6y46',
      type: 'approval',
      name: 'HRBP核验入职材料',
      actor: 'HRBP',
      config: {
        actor: { ...emptyActor(), roles: ['hrbp'] },
        requiredFields: ['field_mvypvyepeg4'],
        buttons: { reject: false, transfer: false, addBefore: false, addAfter: false, return: false, recall: false },
        fieldPermissions: readonlyPermissions(onboardingFields, { field_mvypvyepeg4: 'editable' }),
      } as unknown as FlowNodeConfig,
    },
    ONBOARDING_PAGE_ID,
  ),
  seedNode(
    {
      id: 'node-mvyqduw7w1i',
      type: 'service',
      name: '开通账号与企业资格',
      api: 'api_mvyq72y9u4hq',
      config: { api: { apiId: 'api_mvyq72y9u4hq' } } as unknown as FlowNodeConfig,
    },
    ONBOARDING_PAGE_ID,
  ),
  seedNode(
    {
      id: 'node-mvyqibqllgk',
      type: 'service',
      name: '发送本次账号通知',
      api: 'api_mvyq99hledt5',
      config: { api: { apiId: 'api_mvyq99hledt5' } } as unknown as FlowNodeConfig,
    },
    ONBOARDING_PAGE_ID,
  ),
  seedNode(
    {
      id: 'node-mvyqibtnq2k',
      type: 'service',
      name: '首次目标企业认证',
      api: 'api_mvyq9bz1de0t',
      config: { api: { apiId: 'api_mvyq9bz1de0t' } } as unknown as FlowNodeConfig,
    },
    ONBOARDING_PAGE_ID,
  ),
  seedNode({ id: 'end-mvxl38tg4xw', type: 'end', name: '流程结束' }, ONBOARDING_PAGE_ID),
]

const departureFields = ['field_mvyy8573qrx', 'field_mvyy85ztvgv', 'field_mvyy867z1t5']

const departureNodes = (): FlowNode[] => {
  const branchHr = 'a1e724e7-3c2b-4097-a6d8-42290793911b'
  const branchLeader = '92a0899e-1c8b-4540-87b3-871c1ebc2652'
  const parallel = seedNode(
    {
      id: 'node-mvyycfd2wzm',
      type: 'parallel',
      name: '必经部门会签',
      config: {
        parallel: {
          ...emptyCondition(),
          structureVersion: 2,
          kind: 'branches',
          mode: 'rules',
          join: 'all',
          branches: [
            { id: branchHr, name: '并行分支 1', condition: emptyCondition(), target: 'node-mvyycffjmcl' },
            { id: branchLeader, name: '并行分支 2', condition: emptyCondition(), target: 'node-mvyycgc3jyo' },
          ],
          mergeTarget: 'node-mvyykdcnn37',
        },
      } as unknown as FlowNodeConfig,
    },
    DEPARTURE_PAGE_ID,
  )
  return [
    seedNode(
      {
        id: 'start-mvyy84jnufg',
        type: 'start',
        name: '发起流程',
        config: { fieldPermissions: readonlyPermissions(departureFields) } as unknown as FlowNodeConfig,
      },
      DEPARTURE_PAGE_ID,
    ),
    parallel,
    seedNode(
      {
        id: 'node-mvyycffjmcl',
        type: 'approval',
        name: '人事部门确认',
        actor: 'HRBP',
        branchOwnerId: 'node-mvyycfd2wzm',
        branchId: branchHr,
        config: {
          actor: { ...emptyActor(), roles: ['hrbp'] },
          fieldPermissions: readonlyPermissions(departureFields),
        } as unknown as FlowNodeConfig,
      },
      DEPARTURE_PAGE_ID,
    ),
    seedNode(
      {
        id: 'node-mvyycgc3jyo',
        type: 'approval',
        name: '用人部门负责人确认',
        actor: '部门负责人',
        branchOwnerId: 'node-mvyycfd2wzm',
        branchId: branchLeader,
        config: {
          actor: { ...emptyActor(), source: 'manager', departments: ['d-yunying'] },
          fieldPermissions: readonlyPermissions(departureFields),
        } as unknown as FlowNodeConfig,
      },
      DEPARTURE_PAGE_ID,
    ),
    seedNode(
      {
        id: 'node-mvyykdcnn37',
        type: 'service',
        name: '冻结本企业资格并登记离职',
        api: 'api_mvyyhi9y0mx2',
        config: { api: { apiId: 'api_mvyyhi9y0mx2' } } as unknown as FlowNodeConfig,
      },
      DEPARTURE_PAGE_ID,
    ),
    seedNode({ id: 'end-mvyy84jnjmj', type: 'end', name: '流程结束' }, DEPARTURE_PAGE_ID),
  ]
}

/** 按页面字段把种子节点的配置补齐成完整结构 */
export function seedFlows(pages: FlowPageRef[]): StudioFlow[] {
  const build = (flowId: string, name: string, pageId: string, nodes: FlowNode[]): StudioFlow => {
    const page = pages.find((item) => item.id === pageId) ?? { id: pageId, name, type: 'workflow', fields: [] }
    const merged = clone(nodes).map((node) => {
      ensureConfig(node, page)
      return node
    })
    syncNodes(merged)
    return { id: flowId, name, ownerPageId: pageId, status: 'draft', nodes: merged }
  }
  return [
    build('flow-mvxl38tgjr4', '入职邀请与材料提交', ONBOARDING_PAGE_ID, onboardingNodes()),
    build('flow-mvyy84jnftq', '离职申请', DEPARTURE_PAGE_ID, departureNodes()),
  ]
}

/**
 * 页面还没有流程草稿时，按页面自带的节点即时生成一份。
 * 新建 / 转为流程页面的页面都走这里，保证「页面设计 → 流程配置」不会空着。
 */
export function flowFromPage(page: {
  id: string
  name: string
  type: string
  fields: FlowPageRef['fields']
  nodes: { name: string; type: string; actor?: string }[]
}): StudioFlow {
  const ref: FlowPageRef = { id: page.id, name: page.name, type: page.type, fields: page.fields }
  const nodes: FlowNode[] = page.nodes.map((item) => ({
    id: uid('node'),
    type: item.type as FlowNodeType,
    name: item.name,
    actor: item.actor ?? '',
    api: '',
    description: '',
    config: undefined as never,
  }))
  nodes.forEach((node) => {
    ensureConfig(node, ref)
    if (node.type === 'condition' || node.type === 'parallel') initializeSplit(node)
  })
  syncNodes(nodes)
  return { id: `flow-of-${page.id}`, name: page.name, ownerPageId: page.id, status: 'draft', nodes }
}

export function cloneFlows(flows: StudioFlow[]): StudioFlow[] {
  return clone(flows)
}

export { clone }
