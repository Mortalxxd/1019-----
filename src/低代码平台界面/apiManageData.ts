/**
 * 05-应用配置 · API 管理的数据种子与类型。
 *
 * 口径取自原型 `资源/models-api.js` 的 `window.ApiPanel`（列表 / 能力配置弹窗）、
 * `资源/api-contracts.js`（ApiContractEditor）、`资源/mock-services.js`（ApiMockEditor）、
 * `资源/scheduled-api.js`（ApiScheduleEditor）。
 *
 * 7 个种子能力定义、4 个分组、字段类型与「时间语义」选项、能力配置的 5 个页签
 * 全部与原型一致，没有自行增删。
 */

export type ApiKind = '业务 API' | 'MCP只读工具' | 'MCP动作工具'

/** 原型 types：能力类型（左侧一级分类） */
export const API_KINDS: { key: ApiKind; icon: string; label: string }[] = [
  { key: '业务 API', icon: 'arrows-horizontal', label: '业务 API' },
  { key: 'MCP只读工具', icon: 'eye', label: 'MCP只读工具' },
  { key: 'MCP动作工具', icon: 'bolt', label: 'MCP动作工具' },
]

export type ApiMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'SCRIPT' | 'QUERY'

export const API_METHODS: ApiMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'SCRIPT', 'QUERY']

export type FieldType = 'string' | 'number' | 'integer' | 'boolean' | 'object' | 'array'

/** 原型 ApiContractEditor 的类型下拉文案 */
export const FIELD_TYPES: { key: FieldType; label: string }[] = [
  { key: 'string', label: '文本' },
  { key: 'number', label: '数值' },
  { key: 'integer', label: '整数' },
  { key: 'boolean', label: '布尔' },
  { key: 'object', label: '对象' },
  { key: 'array', label: '集合' },
]

/** 文本字段的「时间语义」：参与请求、响应与条件校验，不同精度不自动补齐 */
export const TEMPORAL_FORMATS: { key: string; label: string }[] = [
  { key: '', label: '普通文本' },
  { key: 'year', label: '年 YYYY' },
  { key: 'year-month', label: '年月 YYYY-MM' },
  { key: 'date', label: '日期 YYYY-MM-DD' },
  { key: 'date-time', label: '日期时间（含时区）' },
]

export interface ApiField {
  key: string
  type: FieldType
  format?: string
  required: boolean
  nullable: boolean
  label: string
}

/** 固定发布中的交付依赖声明（随应用正式版本冻结，不允许填凭据） */
export interface DeliveryDependency {
  classification: 'unconfirmed' | 'internal' | 'external'
  required: boolean | null
  configurationStatus: 'unconfirmed' | 'unconfigured' | 'configured'
  validationStatus: 'unverified' | 'verified' | 'failed'
  validationReference: string
  validationMode?: string
}

export type MockBehavior = 'sample' | 'read' | 'update' | 'script'
export type MockOutcome = 'success' | 'failure' | 'unknown-success' | 'unknown-failure'

export interface MockCondition {
  fieldKey: string
  operator: 'eq' | 'neq' | 'empty' | 'notEmpty'
  source: 'literal' | 'input'
  sourceKey: string
  value: string
}

export interface MockUpdate {
  targetFieldKey: string
  source: 'input' | 'literal' | 'response'
  sourceKey: string
  value: string
}

export interface MockOutputMap {
  fieldKey: string
  targetKey: string
}

export interface ServiceGrant {
  pageId: string
  create: boolean
  update: boolean
  fields: string[]
}

export interface ReadGrant {
  pageId: string
  scope: 'own' | 'company'
  fields: string[]
}

export interface ApiMock {
  enabled: boolean
  allowedRoles: string[]
  behavior: MockBehavior
  operationScope: {
    enabled: boolean
    pageId: string
    recordIdInput: string
    group: string
    mode: 'exclusive' | 'bypass'
  }
  execution: 'caller' | 'service' | 'workflow'
  serviceGrants: ServiceGrant[]
  serviceReadGrants: ReadGrant[]
  readPageIds: string[]
  writePageIds: string[]
  dependencies: string[]
  script: string
  filePaths: string[]
  targetPageId: string
  recordIdInput: string
  revisionInput: string
  conditions: MockCondition[]
  updates: MockUpdate[]
  outputMap: MockOutputMap[]
  outcome: MockOutcome
  delayMs: number
  failureMessage: string
}

export type ScheduleMode = 'record' | 'periodic' | 'record-cycle'

export interface ScheduleParam {
  name: string
  source: 'literal' | 'dueAt' | 'periodEnd' | 'recordId' | 'field'
  fieldKey: string
  value: string
}

export interface ApiSchedule {
  enabled: boolean
  mode: ScheduleMode
  runAsUserId: string
  sourcePageId: string
  timeFieldKey: string
  endFieldKey: string
  periodFieldKey: string
  periodValues: { day: string; week: string; month: string }
  time: string
  filterFieldKey: string
  filterValue: string
  targetWorkflowPageId: string
  targetLinkFieldKey: string
  frequency: string
  params: ScheduleParam[]
}

export interface ScheduleRun {
  id: string
  apiId: string
  dueAt: string
  startedAt: string
  sourceRecordId: string
  status: 'success' | 'unknown' | 'failure' | 'pending' | 'skipped'
  error: string
  deploymentId: string
}

export interface ApiRecord {
  id: string
  key: string
  name: string
  type: ApiKind
  group: string
  method: ApiMethod
  path: string
  description: string
  version: string
  enabled: boolean
  updated: string
  timeout: number
  input: string
  output: string
  inputFields: ApiField[]
  outputFields: ApiField[]
  refs: string[]
  steps: string[]
  code: string
  mock: ApiMock
  schedule: ApiSchedule
  deliveryDependency: DeliveryDependency
}

/** 原型能力配置弹窗的页签顺序 */
export const API_EDITOR_TABS = ['基本信息', '输入与输出', '模拟接口', '定时触发', '编排步骤'] as const

export const API_GROUPS = ['入职服务', '账号与资格', '第三方结果', '人员查询']

export const SCHEDULE_MODES: { key: ScheduleMode; label: string }[] = [
  { key: 'record', label: '记录中的时间到期' },
  { key: 'periodic', label: '固定周期' },
  { key: 'record-cycle', label: '按计划周期派发流程' },
]

export const SCHEDULE_FREQUENCIES: { key: string; label: string }[] = [
  { key: '5m', label: '每 5 分钟' },
  { key: 'hour', label: '每小时' },
  { key: 'day', label: '每天' },
  { key: 'week', label: '每周' },
  { key: 'month', label: '每月' },
]

export const MOCK_BEHAVIORS: { key: MockBehavior; label: string }[] = [
  { key: 'sample', label: '返回响应样例' },
  { key: 'read', label: '读取业务记录' },
  { key: 'update', label: '更新业务记录' },
  { key: 'script', label: '代码服务（查询与事务）' },
]

export const MOCK_OUTCOMES: { key: MockOutcome; label: string }[] = [
  { key: 'success', label: '明确成功' },
  { key: 'failure', label: '明确失败' },
  { key: 'unknown-success', label: '结果暂未知，查询后成功' },
  { key: 'unknown-failure', label: '结果暂未知，查询后失败' },
]

/** 定时任务的执行记录（原型 LCEnvironment.scheduledRuns） */
export const SCHEDULE_RUNS: ScheduleRun[] = [
  {
    id: 'run-1',
    apiId: 'api_sms',
    dueAt: '2026-11-18 09:00',
    startedAt: '2026-11-18 09:00',
    sourceRecordId: 'LEAVE-DEMO-001',
    status: 'success',
    error: '',
    deploymentId: 'dep-test-01',
  },
  {
    id: 'run-2',
    apiId: 'api_sms',
    dueAt: '2026-11-19 09:00',
    startedAt: '2026-11-19 09:00',
    sourceRecordId: 'LEAVE-DEMO-002',
    status: 'failure',
    error: '接收人手机号为空',
    deploymentId: 'dep-test-01',
  },
]

export function emptyMock(): ApiMock {
  return {
    enabled: false,
    allowedRoles: [],
    behavior: 'sample',
    operationScope: { enabled: false, pageId: '', recordIdInput: '', group: '', mode: 'exclusive' },
    execution: 'caller',
    serviceGrants: [],
    serviceReadGrants: [],
    readPageIds: [],
    writePageIds: [],
    dependencies: [],
    script: '',
    filePaths: [],
    targetPageId: '',
    recordIdInput: '',
    revisionInput: '',
    conditions: [],
    updates: [],
    outputMap: [],
    outcome: 'success',
    delayMs: 0,
    failureMessage: '',
  }
}

export function emptySchedule(): ApiSchedule {
  return {
    enabled: false,
    mode: 'record',
    runAsUserId: '',
    sourcePageId: '',
    timeFieldKey: '',
    endFieldKey: '',
    periodFieldKey: '',
    periodValues: { day: '', week: '', month: '' },
    time: '09:00',
    filterFieldKey: '',
    filterValue: '',
    targetWorkflowPageId: '',
    targetLinkFieldKey: '',
    frequency: 'day',
    params: [],
  }
}

export function emptyDependency(): DeliveryDependency {
  return {
    classification: 'unconfirmed',
    required: null,
    configurationStatus: 'unconfirmed',
    validationStatus: 'unverified',
    validationReference: '',
  }
}

function seed(
  base: Pick<ApiRecord, 'id' | 'key' | 'name' | 'group' | 'method' | 'path' | 'description' | 'enabled' | 'updated' | 'timeout' | 'input' | 'output'> &
    Partial<Pick<ApiRecord, 'refs' | 'steps' | 'code'>>,
): ApiRecord {
  return {
    type: '业务 API',
    version: '1.0',
    refs: [],
    steps: [],
    code: '',
    inputFields: [],
    outputFields: [],
    mock: emptyMock(),
    schedule: emptySchedule(),
    deliveryDependency: emptyDependency(),
    ...base,
  }
}

/** 7 个种子能力定义：与原型 `makePersonnelApis()` 逐字一致 */
export const API_SEED: ApiRecord[] = [
  seed({
    id: 'api_sms',
    key: 'send_onboarding_sms',
    name: '发送入职通知短信',
    group: '入职服务',
    method: 'POST',
    path: '/hr/onboarding/notification',
    description: '向预登记手机号发送入职办理通知',
    enabled: true,
    updated: '2026-10-27 09:12',
    timeout: 15,
    input: '{\n  "applicationId": "ON-1001",\n  "mobile": "13800000003"\n}',
    output: '{\n  "receiptId": "DEMO-SMS-001",\n  "status": "accepted"\n}',
    refs: ['入职流程 / 发送通知'],
  }),
  seed({
    id: 'api_account',
    key: 'provision_membership',
    name: '开通企业使用资格',
    group: '账号与资格',
    method: 'POST',
    path: '/iam/memberships/provision',
    description: '已有账号复用，仅开通目标企业资格',
    enabled: true,
    updated: '2026-10-27 09:05',
    timeout: 30,
    input: '{\n  "enterpriseId": "DEMO-A",\n  "applicationId": "ON-1001"\n}',
    output: '{\n  "membershipId": "DEMO-M-001",\n  "status": "enabled"\n}',
    refs: ['入职流程 / 开通资格'],
  }),
  seed({
    id: 'api_training',
    key: 'query_training_result',
    name: '查询岗前培训结果',
    group: '第三方结果',
    method: 'GET',
    path: '/training/results',
    description: '取得培训结果，供节点条件判断',
    enabled: true,
    updated: '2026-10-26 17:10',
    timeout: 15,
    input: '{\n  "applicationId": "ON-1001"\n}',
    output: '{\n  "trainingResult": "passed",\n  "source": "本地演示样例"\n}',
    refs: ['入职流程 / 岗前培训'],
  }),
  seed({
    id: 'api_offboard',
    key: 'offboarding_service',
    name: '离职资格处理编排',
    group: '账号与资格',
    method: 'POST',
    path: '/hr/departure/complete',
    description: '会签完成后冻结本企业资格并更新人员关系',
    enabled: true,
    updated: '2026-10-26 16:35',
    timeout: 30,
    input: '{\n  "departureId": "LEAVE-DEMO-001",\n  "enterpriseId": "DEMO-A"\n}',
    output: '{\n  "membershipStatus": "frozen",\n  "personnelStatus": "departed"\n}',
    refs: ['离职流程 / 资格冻结'],
    steps: ['检查必经部门会签结果', '冻结目标企业资格', '更新本企业人员状态'],
  }),
  seed({
    id: 'api_material',
    key: 'material_completeness',
    name: '材料完整性判断',
    group: '入职服务',
    method: 'SCRIPT',
    path: 'material_completeness',
    description: '检查材料是否齐备，业务有效性仍由 HRBP 确认',
    enabled: true,
    updated: '2026-10-26 15:20',
    timeout: 10,
    input: '{\n  "idFront": true, "idBack": true,\n  "license": true, "certificate": false\n}',
    output: '{\n  "complete": false,\n  "missing": ["无犯罪证明"]\n}',
    code: '// 代码资源示例；原型不执行脚本\nreturn [complete: input.idFront && input.idBack && input.license && input.certificate]',
  }),
  seed({
    id: 'api_staff',
    key: 'count_current_staff',
    name: '在职人员数量查询',
    group: '人员查询',
    method: 'QUERY',
    path: 'count_current_staff',
    description: '按当前企业与业务数据权限查询',
    enabled: true,
    updated: '2026-10-26 14:30',
    timeout: 10,
    input: '{\n  "department": "客运一部"\n}',
    output: '{\n  "count": 1,\n  "scope": "本地合成样例"\n}',
    code: '-- 代码资源示例；当前原型不连接数据库\nSELECT COUNT(*) AS count\nFROM hr_personnel\nWHERE enterprise_id = :trusted_enterprise\nAND department = :department;',
  }),
  seed({
    id: 'api_psych',
    key: 'query_psych_result',
    name: '查询心理测评结果',
    group: '第三方结果',
    method: 'GET',
    path: '/assessment/results',
    description: '取得测评结果，供景区入职节点判断',
    enabled: true,
    updated: '2026-10-26 17:00',
    timeout: 15,
    input: '{ "applicationId": "ON-1001" }',
    output: '{ "assessmentResult": "passed", "source": "本地演示样例" }',
  }),
]

export function cloneApiList(list: ApiRecord[]): ApiRecord[] {
  return JSON.parse(JSON.stringify(list)) as ApiRecord[]
}

/** 原型 save() 的校验口径，逐条对应 */
export function validateApi(record: ApiRecord, all: ApiRecord[]): string[] {
  const errors: string[] = []
  const dep = record.deliveryDependency
  if (
    !['unconfirmed', 'internal', 'external'].includes(dep.classification) ||
    ![null, true, false].includes(dep.required) ||
    !['unconfirmed', 'configured', 'unconfigured'].includes(dep.configurationStatus) ||
    !['unverified', 'verified', 'failed'].includes(dep.validationStatus)
  )
    errors.push('交付依赖声明无效，请重新选择。')
  if (dep.validationStatus === 'verified' && !dep.validationReference.trim())
    errors.push('登记已验证须填写验证依据；不能用接口名称证明连接可用。')
  if (!record.name.trim() || !record.key.trim() || !record.path.trim())
    errors.push('请填写名称、标识和路径/资源名。')
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(record.key)) errors.push('标识以字母开头，只包含字母、数字和下划线。')
  if (all.some((item) => item.id !== record.id && item.key === record.key)) errors.push('接口标识已存在。')
  const timeout = Number(record.timeout)
  if (!Number.isFinite(timeout) || timeout < 1 || timeout > 120 || !Number.isInteger(timeout * 1000))
    errors.push('超时时间须为 1—120 秒，可精确到毫秒。')
  for (const key of ['input', 'output'] as const) {
    try {
      const value = JSON.parse(record[key])
      if (!value || Array.isArray(value) || typeof value !== 'object') throw new Error()
    } catch {
      errors.push(`${key === 'input' ? '输入示例' : '输出示例'}应为 JSON 对象。`)
    }
  }
  if (record.mock.enabled) {
    if (record.mock.behavior === 'update' && !record.mock.targetPageId) errors.push('更新业务记录需选择目标业务页面。')
    if (record.mock.behavior !== 'sample' && !record.mock.recordIdInput && record.mock.behavior !== 'script')
      errors.push('读取/更新业务记录需指定记录编号来自哪个请求参数。')
    if (record.mock.behavior === 'script' && !record.mock.script.trim()) errors.push('代码服务需填写服务代码。')
  }
  return errors
}
