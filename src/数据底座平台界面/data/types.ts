/**
 * 数据底座领域类型。
 *
 * 字段命名沿用原型（`n` = 名称、`st` = 状态、`t` = 类型），这样从原型导出的初始数据
 * 可以原样使用，也便于和原型比对。只声明页面实际读取的字段，其余留给索引签名。
 */

export interface SourceObject {
  id: string
  n: string
  cols: string[]
  columnTypes?: Record<string, string>
  rows?: Array<Record<string, unknown>>
  enterpriseBoundary177?: {
    state: string
    enterprises: string[]
    domain: string
    basis: string
  }
}

export type SourceScope = 'ext' | 'int' | 'file'

export interface Source {
  id: string
  k: string
  n: string
  scope: SourceScope
  t: string
  host: string
  port: number
  db: string
  user: string
  ssl: string
  st: string
  allow: string
  owner: string
  sync: number
  last: string
  tested: boolean
  credentialVersion: number
  domain: string
  objects: SourceObject[]
  storageId?: string
  productVersion?: string
  readMode?: string
  incrementalField?: string
  deletePolicy?: string
  capabilityProfile?: string
  testScenario?: string
  testEvidence?: {
    configVersion: number
    checks: Array<{ k: string; n: string; pass: boolean }>
    at: string
    simulation?: boolean
  }
  pendingConfig?: Source
}

export interface DatasetGroup {
  id: string
  n: string
  desc: string
  layer: string
  st: string
  owner: string
  ver: string
  asof: string
  vis: string
  dom: string
  domain: string
  mode?: string
  split?: string
  src?: string
  tbls: string[]
  createdBy217?: string
}

export interface DatasetField {
  id: string
  name: string
  cn: string
  type: string
  len?: number
  pk?: boolean
  nul?: boolean
  nil?: boolean
  def?: string
  desc: string
  sens?: string
  ai?: boolean
  allow_llm?: boolean
  role?: string
  agg?: string
  ex?: string
}

export interface DatasetTable {
  id: string
  n: string
  tbl: string
  ds: string
  st: string
  rows: string
  mode: string
  cls: string
  ver: string
  desc: string
  key?: string
  gran?: string
  freq?: string
  owner: string
  vis: string
  refN: number
  size?: string
  qc?: string
  asof: string
  src: string
  data?: Array<Record<string, unknown>>
  dataWatermark?: string
  definitionVersion?: string
  domain?: string
  authority?: string
  sourceBinding?: { sourceId: string; object: string; taskId?: string; configVersion?: string }
  pendingData?: Array<Record<string, unknown>>
  pendingRun?: string
}

export interface DatasetGrant {
  id: string
  principalId?: string
  consumerId168?: string
  consumerType168?: string
  tableId: string
  mode: string
  fields: string[]
  enterprises: string[]
  exp: string
  definitionVersion: string
  at: string
  obj: string
  type: string
  rw: string
  cols: string
  row: string
  status: string
}

export interface Catalog {
  groups: DatasetGroup[]
  tables: DatasetTable[]
  fields: Record<string, DatasetField[]>
  releases: Record<string, Array<{ version: string; at: string }>>
  grants: Record<string, DatasetGrant[]>
}

export type FlowNodeType =
  | 'source'
  | 'rename'
  | 'replace'
  | 'dictionary'
  | 'null'
  | 'unit'
  | 'calculate'
  | 'quality'
  | 'filter'
  | 'dedup'
  | 'merge'
  | 'sort'
  | 'aggregate'
  | 'concat'
  | 'union'
  | 'join'
  | 'output'

export interface FlowNode {
  id: string
  type: FlowNodeType
  t: string
  x: number
  y: number
  config: Record<string, unknown>
  cfg?: Record<string, unknown>
}

export interface FlowEdge {
  id?: string
  from: string
  to: string
}

export interface FlowGraph {
  nodes: FlowNode[]
  edges: FlowEdge[]
}

export interface TaskRun {
  id: string
  at: string
  st: string
  rows?: number
  ok?: number
  isolated?: number
  bad?: number
  note?: string
  mode?: string
  ms?: number
}

export interface IntegrationTask {
  id: string
  n: string
  src: string
  dst: string
  ver: string
  st: string
  trig: string
  last: string
  wm: string
  owner: string
  runs: number
  lastOk: string | null
  cron: string
  trigMode: string
  identity: string
  tz: string
  rmode: string
  overlap: string
  onerr: string
  graph: FlowGraph
  releases?: Array<{ ver: string; at: string; graph: FlowGraph }>
  records?: TaskRun[]
  review?: boolean
  dirty?: boolean
  timezone?: string
  sql?: string
  draftRevision?: number
  runSettingsConfirmed174?: boolean
}

export interface SemanticProp {
  p: string
  cn: string
  t: string
  idf?: boolean
  note?: string
}

export interface SemanticObject {
  id: string
  n: string
  dom: string
  key: string
  tbl: string
  evi: string
  refs: number
  note: string
  props: SemanticProp[]
  bindings?: Array<{ tableId: string; fields?: string[]; mode?: string }>
}

export interface SemanticRelation {
  id: string
  a: string
  b: string
  v: string
  card: string
  kind: string
  note: string
  order?: number
  match?: string
  why?: string
  leftKey?: string
  rightKey?: string
  verified?: boolean
  confirmed?: boolean
  predicateId?: string
}

export interface SemanticMetric {
  id: string
  n: string
  gran: string
  formula: string
  dims: string
  unit: string
  ver: string
  st: string
  val: string
  tableId?: string
  datasetVersion?: string
  fn?: string
  field?: string
  note?: string
  resultType?: string
  legacyDefinition163?: boolean
}

export interface SemanticTerm {
  id: string
  std: string
  syn: string
  alias: string
  to: string
  st: string
}

export interface Semantic {
  ONTO: SemanticObject[]
  RELS: SemanticRelation[]
  TBL: Array<{ id: string; n: string; x: number; y: number; cls: string; rows?: string; tbl?: string }>
  METRICS: SemanticMetric[]
  TERMS: SemanticTerm[]
  COMBOS: Array<Record<string, unknown>>
}

export interface ApiService {
  id: string
  path: string
  m: string
  n: string
  tables: string[]
  ver: string
  st: string
  qps: number
  daily: number
  limit: number
  fields: string
  mask: string
  callers: string
  last: string
  mcp: boolean
  tableId?: string
  datasetVersion?: string
  timeout?: number
  allowedPrincipals?: string[]
  builtin?: boolean
}

export interface QualityRule {
  id: string
  name: string
  type: string
  field?: string
  effect: string
  required?: boolean
  enabled?: boolean
  nullPolicy178?: string
  min?: number | string
  max?: number | string
  value?: string
  refTable?: string
  refField?: string
  origin?: string
  w?: number
  dimension?: string
  scoreIncluded?: boolean
}

export interface QualityState {
  rules: Record<string, QualityRule[]>
  history: QualityBatch[]
  threshold: { green: number; yellow: number }
  assignments: QualityIssue[]
  scoreConfig: { dimensions: string[]; weights: Record<string, number> }
  revision: number
}

export interface QualityBatch {
  id: string
  at: string
  kind: string
  ruleRevision: number
  tables: Array<{
    tableId: string
    n: string
    score: number | null
    rules: Array<{ id: string; name: string; type: string; status: string; measured: number; bad: unknown[] }>
  }>
}

export interface QualityIssue {
  id: string
  tableId: string
  ruleId: string
  ruleName: string
  state: string
  at: string
  assignee?: string
  note?: string
}

export interface CascadeTarget {
  apiId?: string
  apiName?: string
  path?: string
  fields?: string[]
  mode?: string
}

export interface CascadeDef {
  id: string
  n: string
  desc: string
  on: boolean
  configRevision: number
  targets: CascadeTarget[]
  needsSetup: boolean
  sourceDatasetId?: string
  sourceTableId?: string
}

export interface CascadeState {
  DEFS: CascadeDef[]
  RUNS: Array<Record<string, unknown>>
  FACTS: Array<Record<string, unknown>>
}

export interface TableRelation {
  id: string
  datasetId?: string
  left: string
  right: string
  leftKey: string
  rightKey: string
  leftFieldId?: string
  rightFieldId?: string
  cardinality: string
  leftVersion?: string
  rightVersion?: string
  join: string
  scope: string
  status: string
  revision: number
  at: string
}

/* ------------------------------ IAM ------------------------------ */

export interface IamTenant {
  id: string
  name: string
  kind: string
  status: string
}

export interface IamAccount {
  id: string
  name: string
  issuer: string
  subject: string
  status: string
  sourceStatus?: string
  localFrozen?: boolean
  authVersion?: number
  phone?: string
  mail?: string
}

export interface IamMember {
  id: string
  accountId: string
  tenantId: string
  orgId: string
  status: string
  positions: string[]
  post?: string
  role?: string
  joinedAt?: string
}

export interface IamOrg {
  id: string
  tenantId: string
  name: string
  parentId: string | null
  kind: string
  authority?: string
  status: string
  leaderMemberId?: string
}

export interface IamPosition {
  id: string
  tenantId: string
  orgId: string
  name: string
  status: string
  duty?: string
  current?: number
  history?: number
}

export interface IamRole {
  id: string
  tenantId: string
  name: string
  permissions: string[]
  builtIn: boolean
  status: string
  menuIds: string[]
  type?: string
  desc?: string
}

export interface IamBinding {
  id: string
  memberId: string
  roleId: string
  status: string
}

export interface IamGroup {
  id: string
  tenantId: string
  name: string
  memberIds: string[]
  status: string
  desc?: string
}

export interface IamIdentityType {
  id: string
  name: string
  status: string
  builtIn: boolean
  desc?: string
}

export interface IamState {
  schemaVersion: string
  policyVersion: number
  tenants: IamTenant[]
  accounts: IamAccount[]
  members: IamMember[]
  orgs: IamOrg[]
  positions: IamPosition[]
  roles: IamRole[]
  bindings: IamBinding[]
  delegations: unknown[]
  sessions: unknown[]
  audit: Array<{ id?: string; at: string; actor?: string; action: string; target?: string; result?: string }>
  services: Array<{ id: string; name: string; status: string; credentialVersion: number; kind?: string; callers?: string }>
  mappings: unknown[]
  jurisdictions: Array<Record<string, unknown>>
  context: { accountId: string; memberId: string; tenantId: string; authVersion: number }
  groups: IamGroup[]
  groupBindings: unknown[]
  dataScopes: unknown[]
  menuCatalog: Array<{ id: string; name: string; permissions: string[] }>
  identitySources: unknown[]
  syncJobs: unknown[]
  appAuth: unknown[]
  accessRules: unknown[]
  receiverSets: unknown[]
  identityTypes: IamIdentityType[]
  attributes: Array<Record<string, unknown>>
  passwordRequests: unknown[]
  numberRules: unknown[]
  loginPolicies: Record<string, unknown>
  policySets: Record<string, unknown>
  dataPolicies: unknown[]
  authTransactions: unknown[]
  authFailures: Record<string, unknown>
  appGrants162: Array<Record<string, unknown>>
  businessGrants162: unknown[]
  appModels178: unknown[]
  integrationPrincipals178: unknown[]
}
