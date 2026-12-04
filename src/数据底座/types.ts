export type SourceScope = 'ext' | 'int' | 'file' | 'api' | 'event' | 'protocol'

export type SourceStatus = '已连通' | '待测试' | '测试失败' | '密码错误' | '已停用'

export interface SourceColumn {
  name: string
  type: string
}

export interface SourceObject {
  id: string
  name: string
  schema: string
  columns: SourceColumn[]
  sampleRows: number
}

export interface DataSource {
  id: string
  key: string
  name: string
  scope: SourceScope | string
  kind: string
  host: string
  port: number
  database: string
  user: string
  ssl: string
  charset: string
  status: SourceStatus | string
  owner: string
  allowedTables: string[]
  lastTested: string
  configVersion: number
  pendingConfig: boolean
  objects: SourceObject[]
}

export interface ConnectionTest {
  at: string
  pass: boolean
  checks: Array<{ key: string; label: string; status: '通过' | '失败' | '未执行'; error?: string | null }>
}

export type TaskStatus = '草稿' | '已启用' | '已暂停'

export interface TaskNodeSummary {
  id: string
  type: string
  label: string
  detail: string
}

export interface TaskRun {
  id: string
  at: string
  status: string
  rows: number
  badRows: number
}

export interface IntegrationTask {
  id: string
  name: string
  version: string
  status: TaskStatus | string
  triggerMode: string
  triggerText: string
  lastRun: string
  watermark: string
  owner: string
  cron: string
  timezone: string
  runMode: string
  overlap: string
  onError: string
  identity: string
  sourceId: string
  sourceObject: string
  sourceFields: string[]
  targetDatasetId: string
  targetTable: string
  targetKey: string
  nodes: TaskNodeSummary[]
  runs: TaskRun[]
}

export interface DataSetSummary {
  id: string
  name: string
  layer: string
  domain: string
  status: string
  version: string
  owner: string
  mode: string
}

export interface DataTableSummary {
  id: string
  name: string
  datasetId: string
  status: string
  table: string
  key: string
  grain: string
}

export interface ApiSummary {
  name: string
  path: string
  method: string
  status: string
  version: string
}

export interface MetricSummary {
  id: string
  name: string
  status: string
  version: string
  unit: string
  value: string
}

export interface QualityBatch {
  at: string
  evaluated: number
  average: number | null
}

export interface DataOperator {
  id: string
  name: string
  title: string
  role: '数据管理员' | '数据只读' | '平台运维'
  tenants: string[]
}

/* ── 标准数据集（原型 05）── */

export interface DatasetField {
  name: string
  cn: string
  type: string
  len?: number
  pk: boolean
  nil: boolean
  def?: string
  desc: string
  sens?: string
  ai: boolean
  ex?: string
  role: string
  agg: string
}

export type SampleRow = Record<string, string | number | null>

export interface DatasetTable {
  id: string
  ds: string
  n: string
  cls: string
  gran: string
  mode: string
  src: string
  ver: string
  st: string
  asof: string
  key: string
  owner: string
  enterprise: string
  qc: string
  tbl: string
  freq: string
  rows: string
  size: string
  refN: number
  vis: string
  desc: string
  authority: string
  dataWatermark: string
  fields: DatasetField[]
  sample: SampleRow[]
}

export interface DatasetGroup {
  id: string
  n: string
  layer: string
  split: string
  dom: string
  src: string
  st: string
  ver: string
  mode: string
  asof: string
  vis: string
  owner: string
  desc: string
}

export interface DatasetRelease {
  version: string
  at: string
  tables: string[]
}

export interface DataGrant {
  id: string
  target: '应用' | 'API' | '级联'
  object: string
  tableId: string
  tableName: string
  scope: string
  cols: string
  row: string
  exp: string
}

/* ── 语义与指标（原型 07）── */

export interface OntologyProp {
  p: string
  cn: string
  t: string
  idf: boolean
  note: string
}

export interface OntologyObject {
  id: string
  n: string
  dom: string
  key: string
  tbl: string
  evi: string
  note: string
  props: OntologyProp[]
}

export interface OntologyRelation {
  id: string
  a: string
  b: string
  v: string
  card: string
  kind: string
  note: string
  order: string
  match: string
  why: string
}

export interface OntologyTerm {
  id: string
  std: string
  syn: string[]
  alias: string[]
  to: string
  st: string
}

export interface MetricDef {
  id: string
  n: string
  gran: string
  formula: string
  dims: string[]
  unit: string
  ver: string
  st: string
  val: string
  tableId: string
  note: string
}

export interface QueryCombo {
  id: string
  n: string
  main: string
  aux: string[]
  order: string
  refs: number
  note: string
}

export interface GraphField {
  f: string
  pk: boolean
}

/* ── 数据开放服务（原型 08）── */

export interface ApiService {
  id: string
  n: string
  path: string
  m: string
  tables: string[]
  st: string
  qps: number
  daily: number
  limit: number
  timeout: number
  fields: string
  mask: string
  callers: string
  last: string
  ip: string[]
}

/* ── 数据级联（原型 09）── */

export interface CascadeReceiver {
  id: string
  apiName: string
  datasetId: string
  tableId: string
  path: string
  method: string
  freq: string
}

export interface CascadeTask {
  id: string
  n: string
  desc: string
  biz: string
  scope: string
  win: string
  grain: string
  trig: string
  on: boolean
  ver: string
  receivers: CascadeReceiver[]
}

export interface CascadeRun {
  id: string
  taskId: string
  taskName: string
  at: string
  status: string
  water: string
  fact: number
  dur: string
  note: string
}

/* ── 数据接入（原型 11）── */

export interface AccessRange {
  id: string
  terminal: string
  vehicle: string
  enterprise: string
  start: string
  end: string
  ver: string
}

export interface AccessChannel {
  id: string
  n: string
  mode: string
  proto: string
  version: string
  identity: string
  tbl: string
  vendor: string
  scope: string
  evidence: string
  start: string
  end: string
  authState: string
  state: string
  ranges: AccessRange[]
}

export interface AccessReceipt {
  id: string
  ch: string
  proto: string
  n: number
  at: string
  tbl: string
  st: string
  water: string
  note: string
}

export interface LandingTable {
  tbl: string
  src: string
  rows: string
  used: string
  st: string
  ds: string
}

/* ── 数据质量（原型 04）── */

export interface QualityRule {
  id: string
  tableId: string
  field: string
  rule: string
  dim: string
  hit: string
  deduct: number
  weight: number
  st: string
}

export interface QualityDim {
  name: string
  score: number | null
  rules: number
  evaluated: number
  coverage: string
  deduct: number
  weight: number
}

export interface QualityResult {
  tableId: string
  score: number
  evaluatedAt: string
  watermark: string
  coverage: number
  batch: string
  isolated: number
  decided: number
  dims: QualityDim[]
}

export interface QualityThreshold {
  green: number
  yellow: number
}

export interface QualityHistoryEntry {
  id: string
  at: string
  scope: string
  evaluated: number
  average: number | null
}


