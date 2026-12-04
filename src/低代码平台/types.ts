/** 低代码平台业务类型：结构与原型保持一致，视觉全部由中台语义变量承载 */

export type AppStatus = '已发布' | '设计中'

export type PageKind = '表单' | '列表' | '看板' | '流程' | '系统'

/** 组件类型与顺序对齐原型 14 类基础组件 + 8 类高级组件，末尾追加分组标题 / 分割线 / 说明文字 */
export type FieldKind =
  | 'text'
  | 'textarea'
  | 'number'
  | 'radio'
  | 'checkbox'
  | 'select'
  | 'multiselect'
  | 'person'
  | 'department'
  | 'date'
  | 'daterange'
  | 'image'
  | 'upload'
  | 'rating'
  | 'layout'
  | 'list'
  | 'cascade'
  | 'location'
  | 'signature'
  | 'richtext'
  | 'seal'
  | 'address'
  | 'section'
  | 'divider'
  | 'description'

export type FieldGroup = '页面操作' | '基础组件' | '高级组件'

export type FieldPermission = '可编辑' | '只读' | '隐藏'

export type DataEntryMode = 'manual' | 'readonly' | 'service'

export interface LcField {
  id: string
  kind: FieldKind
  label: string
  key: string
  placeholder?: string
  required?: boolean
  /** 1 = 半行，2 = 整行 */
  span: 1 | 2
  options?: string[]
  description?: string
  defaultValue?: string
  permission: FieldPermission
  /** 绑定到模型的稳定字段标识，默认与 key 相同 */
  boundField?: string
}

export interface PageButton {
  id: string
  label: string
  variant: 'primary' | 'secondary' | 'outline'
}

export type ActionKey = 'submit' | 'view' | 'edit' | 'delete' | 'export' | 'print'

export interface AccessCondition {
  fieldKey: string
  operator: 'eq' | 'neq' | 'in' | 'contains'
  source: 'literal' | 'userId' | 'departmentId'
  value?: string
}

export interface AccessGroup {
  id: string
  name: string
  mode: 'submit' | 'view'
  roles: string[]
  members: string[]
  departments: string[]
  scope: 'own' | 'department' | 'company' | 'custom'
  actions: ActionKey[]
  fields: Record<string, FieldPermission>
  conditions?: AccessCondition[]
}

export interface PageValidationRule {
  id: string
  fieldId: string
  type: 'required' | 'minLength' | 'maxLength' | 'regex'
  value?: string
  message: string
}

export interface PageSettings {
  title: string
  titleMode?: 'default' | 'custom'
  description: string
  submitText: string
  redirect: string
  redirectType?: 'default' | 'page' | 'url'
  targetPageId?: string
  url?: string
  dataEntry?: DataEntryMode
  hideNav?: boolean
  notifications?: boolean
  channel?: 'site' | 'sms'
  print?: boolean
  buttons: PageButton[]
  accessGroups?: AccessGroup[]
  validationRules?: PageValidationRule[]
}

export type FlowNodeKind =
  | 'start'
  | 'approval'
  | 'execute'
  | 'condition'
  | 'parallel'
  | 'cc'
  | 'copy'
  | 'message'
  | 'service'
  | 'wait'
  | 'end'

export interface FlowBranch {
  id: string
  name: string
  condition: string
  nodes: LcFlowNode[]
}

export interface LcFlowNode {
  id: string
  kind: FlowNodeKind
  name: string
  role?: string
  description?: string
  apiId?: string
  /** 节点字段权限：键为页面字段 id */
  fieldPermissions?: Record<string, FieldPermission>
  /** 节点可执行操作 */
  actions?: string[]
  /** 条件与并行节点各自持有的分支 */
  branches?: FlowBranch[]
}

export interface LcFlow {
  name: string
  version: string
  nodes: LcFlowNode[]
}

export interface FlowBinding {
  id: string
  flowId: string
  event: 'submit' | 'change' | 'focus' | 'blur' | 'enter'
  fieldId?: string
  enabled: boolean
  inputMap: Array<{ targetKey: string; sourceKey: string }>
}

export interface LcPage {
  id: string
  name: string
  kind: PageKind
  group: string
  status: '设计中' | '已发布'
  version: string
  pageVersion: string
  flowVersion: string
  modelId?: string
  sourcePageId?: string
  columns?: string[]
  pageSize?: number
  fields: LcField[]
  settings: PageSettings
  flow: LcFlow
  flowBindings?: FlowBinding[]
}

export interface ModelField {
  id: string
  key: string
  label: string
  type: string
  required: boolean
  locked?: boolean
}

export type LcRecordValue = string | number | boolean | null | undefined | string[]

export interface LcRecord {
  id: string
  [key: string]: LcRecordValue
}

export interface LcModel {
  id: string
  name: string
  table: string
  description: string
  source: 'owned' | 'standard'
  titleField: string
  fields: ModelField[]
  records: LcRecord[]
  refs: string[]
  updated: string
}

export interface LcApi {
  id: string
  key: string
  name: string
  type: '自定义API' | '服务编排API' | 'Groovy脚本' | 'SQL脚本'
  group: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'QUERY' | 'SCRIPT'
  path: string
  status: '已启用' | '草稿'
  enabled: boolean
  description: string
  input: string
  output: string
  timeout: number
  refs: string[]
  updated: string
  /** 服务编排 API 的编排步骤 */
  steps?: string[]
  /** Groovy / SQL 脚本类资源的代码 */
  code?: string
}

export interface ReleaseSnapshot {
  pages: LcPage[]
  models: LcModel[]
  apis: LcApi[]
  portal: PortalSettings
  settings: AppSettings
}

export interface LcRelease {
  id: string
  version: string
  env: '测试环境' | '生产环境'
  status: '已发布' | '待发布' | '已回滚' | '已停用'
  time: string
  note: string
  tenantId: string
  tenantName: string
  active: boolean
  author: string
  testAccepted?: { by: string; at: string; notes: string } | null
  sourceTestId?: string | null
  requestId?: string | null
  snapshot?: ReleaseSnapshot
}

export interface LcReleaseRequest {
  id: string
  testId: string
  tenantId: string
  tenantName: string
  version: string
  description: string
  status: '待审批' | '已批准' | '已驳回' | '已部署'
  requestedBy: string
  requestedAt: string
  approvedBy?: string
  approvedAt?: string
  reason?: string
}

export interface LcInstance {
  id: string
  enterpriseId: string
  enterprise: string
  name: string
  version: string
  state: '可用' | '待配置' | '本地可用'
  deploymentId?: string
  binding?: string
  resourceScope?: string
  configuredAt?: string
  source?: '自行创建' | '应用市场'
  extra?: string
}

export interface LcFlowRecord {
  id: string
  name: string
  flow: string
  status: '运行中' | '成功结束' | '会签中' | '已退回' | '待提交'
  node: string
  handler: string
  pageId?: string
  recordId?: string
  updated?: string
  nodeIndex?: number
  history?: Array<{ at: string; action: string; by: string; from: string; to: string; note?: string }>
}

export interface PortalMenuItem {
  id: string
  pageId: string
  label: string
  parentId: string
  roles: string[]
  icon: string
  kind: 'page' | 'directory'
}

export interface PortalLearnerAccess {
  enabled: boolean
  roleId: string
  homePageId: string
  statement: string
}

export interface PortalSettings {
  title: string
  name: string
  subtitle: string
  notice: string
  layout: 'side' | 'top' | 'header' | 'direct'
  homePageId: string
  roles: string[]
  showIcons: boolean
  learnerAccess: PortalLearnerAccess
  menuItems: PortalMenuItem[]
}

export interface AppRole {
  id: string
  name: string
  description: string
  kind: '管理角色' | '业务角色'
}

export interface DictionaryItem {
  value: string
  label: string
  enabled: boolean
}

export interface AppDictionary {
  id: string
  name: string
  code: string
  items: DictionaryItem[]
}

export interface ResourcePermission {
  read: string[]
  write: string[]
  delete: string[]
}

export interface AppLocaleEntry {
  key: string
  zh: string
  en: string
}

export interface AppComponentRef {
  id: string
  name: string
  version: string
  enabled: boolean
  description: string
}

export interface AppSettings {
  basic: {
    name: string
    description: string
    breadcrumbs: boolean
    target: 'new' | 'current'
    logging: boolean
    analytics: boolean
    logo: string
  }
  locales?: AppLocaleEntry[]
  components?: AppComponentRef[]
  roles: AppRole[]
  dictionaries: AppDictionary[]
  permissions: {
    functional: Record<string, string[]>
    defaults: Record<string, ResourcePermission>
    resources: Record<string, ResourcePermission>
  }
}

export interface AppGovernance {
  admins: string[]
  bindings: Record<string, Record<string, string[]>>
}

export interface LcApp {
  id: string
  name: string
  description: string
  category: string
  source: '自主搭建' | '应用市场'
  status: AppStatus
  icon: string
  version: string
  owner: string
  updated: string
  revision: number
  pages: LcPage[]
  models: LcModel[]
  apis: LcApi[]
  /** 自定义 API 分组：分组名独立于具体 API 保存（与原型一致） */
  apiGroups?: string[]
  releases: LcRelease[]
  releaseRequests: LcReleaseRequest[]
  instances: LcInstance[]
  portal: PortalSettings
  settings: AppSettings
  governance: AppGovernance
  flowRecords: LcFlowRecord[]
}

export interface ComponentDef {
  kind: FieldKind | 'button'
  label: string
  group: FieldGroup
  icon: string
}
