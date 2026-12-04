import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { DEMO_ROW_TARGET, padDemoRows } from './demoRows'
import type { ReactNode } from 'react'
import type {
  AccessChannel,
  AccessReceipt,
  ApiService,
  CascadeRun,
  CascadeTask,
  ConnectionTest,
  DataGrant,
  DataOperator,
  DataSource,
  DatasetGroup,
  DatasetRelease,
  DatasetTable,
  IntegrationTask,
  LandingTable,
  MetricDef,
  OntologyObject,
  OntologyRelation,
  OntologyTerm,
  QualityBatch,
  QualityHistoryEntry,
  QualityResult,
  QualityRule,
  QualityThreshold,
  QueryCombo,
  TaskRun,
} from './types'
import {
  OPERATORS,
  SEED_QUALITY_HISTORY,
  SEED_SOURCES,
  SEED_TASKS,
  nextVersion,
} from './data'
import {
  SEED_COMBOS,
  SEED_DATASET_GROUPS,
  SEED_DATASET_RELEASES,
  SEED_DATASET_TABLES,
  SEED_GRANTS,
  SEED_METRIC_DEFS,
  SEED_ONTOLOGY,
  SEED_RELATIONS,
  SEED_SERVICES,
  SEED_TERMS,
} from './seedCatalog'
import {
  QUALITY_DIMS,
  SEED_ACCESS_CHANNELS,
  SEED_ACCESS_RECEIPTS,
  SEED_CASCADE_RUNS,
  SEED_CASCADE_TASKS,
  SEED_LANDING_TABLES,
  SEED_QUALITY_RULES,
  SEED_QUALITY_THRESHOLD,
} from './seedBatch3'

const STORAGE_KEY = 'jtb-data-base-v2'

interface StoredState {
  operatorId: string
  sources: DataSource[]
  tasks: IntegrationTask[]
  quality: QualityBatch[]
  datasets: DatasetGroup[]
  tables: DatasetTable[]
  releases: Record<string, DatasetRelease[]>
  grants: DataGrant[]
  ontology: OntologyObject[]
  relations: OntologyRelation[]
  terms: OntologyTerm[]
  metrics: MetricDef[]
  combos: QueryCombo[]
  services: ApiService[]
  cascadeTasks: CascadeTask[]
  cascadeRuns: CascadeRun[]
  channels: AccessChannel[]
  receipts: AccessReceipt[]
  landing: LandingTable[]
  qualityRules: QualityRule[]
  qualityResults: Record<string, QualityResult>
  qualityThreshold: QualityThreshold
  qualityHistory: QualityHistoryEntry[]
}

interface DataBaseContextValue {
  operator: DataOperator
  canEdit: boolean
  switchOperator: (id: string) => void
  sources: DataSource[]
  tasks: IntegrationTask[]
  quality: QualityBatch[]
  datasets: DatasetGroup[]
  tables: DatasetTable[]
  releases: Record<string, DatasetRelease[]>
  grants: DataGrant[]
  ontology: OntologyObject[]
  relations: OntologyRelation[]
  terms: OntologyTerm[]
  metrics: MetricDef[]
  combos: QueryCombo[]
  services: ApiService[]
  cascadeTasks: CascadeTask[]
  cascadeRuns: CascadeRun[]
  channels: AccessChannel[]
  receipts: AccessReceipt[]
  landing: LandingTable[]
  qualityRules: QualityRule[]
  qualityResults: Record<string, QualityResult>
  qualityThreshold: QualityThreshold
  qualityHistory: QualityHistoryEntry[]
  createSource: (draft: SourceDraft) => DataSource
  updateSource: (id: string, patch: Partial<DataSource>) => void
  testSource: (id: string) => ConnectionTest | null
  readStructure: (id: string) => { ok: boolean; count: number; message?: string }
  toggleSource: (id: string) => void
  createTask: (draft: TaskDraft) => IntegrationTask
  updateTask: (id: string, patch: Partial<IntegrationTask>) => void
  toggleTask: (id: string) => void
  removeTask: (id: string) => void
  runTask: (id: string) => TaskRun | null
  recordQualityCheck: () => void
  updateDataset: (id: string, patch: Partial<DatasetGroup>) => void
  setDatasetStatus: (id: string, status: string) => void
  createDataset: (draft: DatasetDraft) => DatasetGroup
  copyDataset: (id: string, name: string) => DatasetGroup | null
  addDatasetTable: (datasetId: string, draft: TableDraft) => DatasetTable | null
  updateDatasetTable: (id: string, patch: Partial<DatasetTable>) => void
  addGrant: (draft: GrantDraft) => void
  removeGrant: (id: string) => void
  updateOntologyObject: (id: string, patch: Partial<OntologyObject>) => void
  createOntologyObject: (draft: ObjectDraft) => void
  removeOntologyObject: (id: string) => void
  updateRelation: (id: string, patch: Partial<OntologyRelation>) => void
  createRelation: (draft: RelationDraft) => void
  removeRelation: (id: string) => void
  createTerm: (draft: TermDraft) => void
  updateTerm: (id: string, patch: Partial<OntologyTerm>) => void
  removeTerm: (id: string) => void
  createMetric: (draft: MetricDraft) => void
  updateMetric: (id: string, patch: Partial<MetricDef>) => void
  removeMetric: (id: string) => void
  trialMetric: (id: string) => string
  publishMetric: (id: string) => void
  createCombo: (draft: ComboDraft) => void
  updateCombo: (id: string, patch: Partial<QueryCombo>) => void
  removeCombo: (id: string) => void
  createService: (draft: ServiceDraft) => void
  updateService: (id: string, patch: Partial<ApiService>) => void
  toggleService: (id: string) => void
  removeService: (id: string) => void
  createCascadeTask: (draft: CascadeDraft) => CascadeTask
  updateCascadeTask: (id: string, patch: Partial<CascadeTask>) => void
  toggleCascadeTask: (id: string) => { ok: boolean; message: string }
  removeCascadeTask: (id: string) => void
  addCascadeReceiver: (taskId: string, draft: ReceiverDraft) => void
  removeCascadeReceiver: (taskId: string, receiverId: string) => void
  runCascadeTask: (id: string) => { ok: boolean; message: string }
  createChannel: (draft: ChannelDraft) => void
  updateChannel: (id: string, patch: Partial<AccessChannel>) => void
  reviewChannel: (id: string, evidence: string) => void
  toggleChannel: (id: string) => { ok: boolean; message: string }
  removeChannel: (id: string) => void
  testChannel: (id: string) => string
  addChannelRange: (channelId: string, draft: RangeDraft) => void
  removeChannelRange: (channelId: string, rangeId: string) => void
  createQualityRule: (draft: RuleDraft) => void
  updateQualityRule: (id: string, patch: Partial<QualityRule>) => void
  removeQualityRule: (id: string) => void
  evaluateQuality: (tableIds: string[]) => { evaluated: number; average: number | null }
  setQualityThreshold: (patch: Partial<QualityThreshold>) => void
}

export interface SourceDraft {
  name: string
  scope: string
  kind: string
  host: string
  port: number
  database: string
  user: string
  ssl: string
  charset: string
}

export interface TaskDraft {
  name: string
  sourceId: string
  sourceObject: string
  targetDatasetId: string
  targetTable: string
  triggerMode: string
  cron: string
  owner: string
}

export interface DatasetDraft {
  name: string
  layer: string
  domain: string
  desc: string
  owner: string
  srcTableId: string
}

export interface TableDraft {
  name: string
  tbl: string
  gran: string
  mode: string
  path: string
}

export interface GrantDraft {
  target: '应用' | 'API' | '级联'
  object: string
  tableId: string
  exp: string
}

export interface ObjectDraft {
  name: string
  domain: string
  key: string
  tbl: string
  evi: string
}

export interface RelationDraft {
  a: string
  b: string
  v: string
  card: string
  kind: string
  note: string
}

export interface TermDraft {
  std: string
  syn: string
  alias: string
  to: string
}

export interface MetricDraft {
  name: string
  tableId: string
  fn: string
  field: string
  unit: string
  dims: string
}

export interface ComboDraft {
  name: string
  main: string
  aux: string
  order?: string
}

export interface ServiceDraft {
  name: string
  path: string
  tableId: string
  fields: string
  qps: number
  daily: number
  limit: number
  timeout: number
}

export interface CascadeDraft {
  name: string
  desc: string
  biz: string
  win: string
}

export interface ReceiverDraft {
  apiName: string
  datasetId: string
  tableId: string
  path: string
  method: string
  freq: string
}

export interface ChannelDraft {
  name: string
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
}

export interface RangeDraft {
  terminal: string
  vehicle: string
  enterprise: string
  start: string
  end: string
  evidence: string
}

export interface RuleDraft {
  tableId: string
  field: string
  rule: string
  dim: string
  weight: number
  deduct: number
}

const DataBaseContext = createContext<DataBaseContextValue | null>(null)

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function readStored(): StoredState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredState
    if (!Array.isArray(parsed.sources) || !Array.isArray(parsed.tasks)) return null
    if (!Array.isArray(parsed.datasets) || !Array.isArray(parsed.tables)) return null
    return parsed
  } catch {
    return null
  }
}

export function nowText(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const TEST_STAGES: Array<{ key: string; label: string }> = [
  { key: 'network', label: '网络连通' },
  { key: 'auth', label: '身份认证' },
  { key: 'database', label: '数据库可用' },
  { key: 'schema', label: 'Schema 读取' },
]

export function DataBaseProvider({ children }: { children: ReactNode }) {
  const [stored] = useState(() => readStored())
  const [operatorId, setOperatorId] = useState(stored?.operatorId ?? OPERATORS[0].id)
  const [sources, setSources] = useState<DataSource[]>(() => stored?.sources ?? padDemoRows(clone(SEED_SOURCES), DEMO_ROW_TARGET, 'id', 'name'))
  const [tasks, setTasks] = useState<IntegrationTask[]>(() => stored?.tasks ?? padDemoRows(clone(SEED_TASKS), DEMO_ROW_TARGET, 'id', 'name'))
  const [quality, setQuality] = useState<QualityBatch[]>(() => stored?.quality ?? clone(SEED_QUALITY_HISTORY))
  const [datasets, setDatasets] = useState<DatasetGroup[]>(() => stored?.datasets ?? clone(SEED_DATASET_GROUPS))
  const [tables, setTables] = useState<DatasetTable[]>(() => stored?.tables ?? padDemoRows(clone(SEED_DATASET_TABLES), DEMO_ROW_TARGET, 'id', 'n'))
  const [releases, setReleases] = useState<Record<string, DatasetRelease[]>>(() => stored?.releases ?? clone(SEED_DATASET_RELEASES))
  const [grants, setGrants] = useState<DataGrant[]>(() => stored?.grants ?? clone(SEED_GRANTS))
  const [ontology, setOntology] = useState<OntologyObject[]>(() => stored?.ontology ?? clone(SEED_ONTOLOGY))
  const [relations, setRelations] = useState<OntologyRelation[]>(() => stored?.relations ?? clone(SEED_RELATIONS))
  const [terms, setTerms] = useState<OntologyTerm[]>(() => stored?.terms ?? clone(SEED_TERMS))
  const [metrics, setMetrics] = useState<MetricDef[]>(() => stored?.metrics ?? clone(SEED_METRIC_DEFS))
  const [combos, setCombos] = useState<QueryCombo[]>(() => stored?.combos ?? clone(SEED_COMBOS))
  const [services, setServices] = useState<ApiService[]>(() => stored?.services ?? padDemoRows(clone(SEED_SERVICES), DEMO_ROW_TARGET, 'id', 'n'))
  const [cascadeTasks, setCascadeTasks] = useState<CascadeTask[]>(() => stored?.cascadeTasks ?? padDemoRows(clone(SEED_CASCADE_TASKS), DEMO_ROW_TARGET, 'id', 'n'))
  const [cascadeRuns, setCascadeRuns] = useState<CascadeRun[]>(() => stored?.cascadeRuns ?? clone(SEED_CASCADE_RUNS))
  const [channels, setChannels] = useState<AccessChannel[]>(() => stored?.channels ?? padDemoRows(clone(SEED_ACCESS_CHANNELS), DEMO_ROW_TARGET, 'id', 'n'))
  const [receipts, setReceipts] = useState<AccessReceipt[]>(() => stored?.receipts ?? padDemoRows(clone(SEED_ACCESS_RECEIPTS), DEMO_ROW_TARGET, 'id', 'id'))
  const [landing, setLanding] = useState<LandingTable[]>(() => stored?.landing ?? padDemoRows(clone(SEED_LANDING_TABLES), DEMO_ROW_TARGET, 'tbl', 'tbl'))
  const [qualityRules, setQualityRules] = useState<QualityRule[]>(() => stored?.qualityRules ?? clone(SEED_QUALITY_RULES))
  const [qualityResults, setQualityResults] = useState<Record<string, QualityResult>>(() => stored?.qualityResults ?? {})
  const [qualityThreshold, setQualityThresholdState] = useState<QualityThreshold>(() => stored?.qualityThreshold ?? clone(SEED_QUALITY_THRESHOLD))
  const [qualityHistory, setQualityHistory] = useState<QualityHistoryEntry[]>(() => stored?.qualityHistory ?? [])

  const operator = OPERATORS.find((item) => item.id === operatorId) ?? OPERATORS[0]

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        operatorId,
        sources,
        tasks,
        quality,
        datasets,
        tables,
        releases,
        grants,
        ontology,
        relations,
        terms,
        metrics,
        combos,
        services,
        cascadeTasks,
        cascadeRuns,
        channels,
        receipts,
        landing,
        qualityRules,
        qualityResults,
        qualityThreshold,
        qualityHistory,
      }))
    } catch {
      /* 隐私模式下忽略，当前会话仍可使用 */
    }
  }, [operatorId, sources, tasks, quality, datasets, tables, releases, grants, ontology, relations, terms, metrics, combos, services, cascadeTasks, cascadeRuns, channels, receipts, landing, qualityRules, qualityResults, qualityThreshold, qualityHistory])

  const switchOperator = useCallback((id: string) => setOperatorId(id), [])

  const createSource = useCallback((draft: SourceDraft) => {
    const source: DataSource = {
      id: `SRC-${String(Date.now()).slice(-4)}`,
      key: draft.name.slice(0, 6),
      name: draft.name,
      scope: draft.scope,
      kind: draft.kind,
      host: draft.host,
      port: draft.port,
      database: draft.database,
      user: draft.user,
      ssl: draft.ssl,
      charset: draft.charset,
      status: '待测试',
      owner: operator.name,
      allowedTables: [],
      lastTested: '—',
      configVersion: 1,
      pendingConfig: false,
      objects: [],
    }
    setSources((previous) => [source, ...previous])
    return source
  }, [operator.name])

  const updateSource = useCallback((id: string, patch: Partial<DataSource>) => {
    setSources((previous) => previous.map((source) => (source.id === id ? { ...source, ...patch } : source)))
  }, [])

  const testSource = useCallback((id: string): ConnectionTest | null => {
    let result: ConnectionTest | null = null
    setSources((previous) => previous.map((source) => {
      if (source.id !== id) return source
      const failure = !source.host.trim()
        ? 'network'
        : source.status === '密码错误'
          ? 'auth'
          : source.objects.length === 0
            ? 'schema'
            : null
      let failed = false
      const checks = TEST_STAGES.map((stage) => {
        const hit = stage.key === failure
        const skipped = failed
        failed = failed || hit
        return {
          key: stage.key,
          label: stage.label,
          status: skipped ? '未执行' as const : hit ? '失败' as const : '通过' as const,
          error: hit
            ? stage.key === 'network'
              ? '未获得连接响应，请检查地址、端口与连接服务'
              : stage.key === 'auth'
                ? '账号或密码校验未通过，请更新凭据后重试'
                : '未获得可读取的数据表目录'
            : null,
        }
      })
      const pass = checks.every((check) => check.status === '通过')
      const at = nowText()
      result = { at, pass, checks }
      return {
        ...source,
        status: pass ? '已连通' : '测试失败',
        lastTested: at,
        configVersion: source.configVersion + 1,
        pendingConfig: false,
      }
    }))
    return result
  }, [])

  const readStructure = useCallback((id: string) => {
    const source = sources.find((item) => item.id === id)
    if (!source) return { ok: false, count: 0, message: '数据源不存在' }
    if (source.status === '已停用') return { ok: false, count: 0, message: '数据源已停用，请先启用' }
    if (source.status !== '已连通') return { ok: false, count: 0, message: '请先完成连接测试并启用' }
    if (source.objects.length === 0) return { ok: false, count: 0, message: '未获得可读取的数据表目录' }
    updateSource(id, { lastTested: nowText(), pendingConfig: false })
    return { ok: true, count: source.objects.length }
  }, [sources, updateSource])

  const toggleSource = useCallback((id: string) => {
    setSources((previous) => previous.map((source) => {
      if (source.id !== id) return source
      if (source.status === '已停用') return { ...source, status: '已连通' }
      return { ...source, status: '已停用' }
    }))
  }, [])

  const createTask = useCallback((draft: TaskDraft) => {
    const source = sources.find((item) => item.id === draft.sourceId)
    const object = source?.objects.find((item) => item.id === draft.sourceObject)
    const task: IntegrationTask = {
      id: `JOB-${String(Date.now()).slice(-4)}`,
      name: draft.name,
      version: 'v1',
      status: '草稿',
      triggerMode: draft.triggerMode,
      triggerText: draft.triggerMode === '手动触发' ? '手动运行' : `定时触发 · ${draft.cron}`,
      lastRun: '—',
      watermark: '—',
      owner: draft.owner,
      cron: draft.cron,
      timezone: 'Asia/Shanghai',
      runMode: '增量（按水位）',
      overlap: '跳过（上一批未结束时）',
      onError: '好行继续并标记部分成功',
      identity: '数据同步服务账号（svc-data-sync）',
      sourceId: draft.sourceId,
      sourceObject: draft.sourceObject,
      sourceFields: object?.columns.map((column) => column.name) ?? [],
      targetDatasetId: draft.targetDatasetId,
      targetTable: draft.targetTable,
      targetKey: object?.columns[0]?.name ?? '',
      nodes: [
        { id: 'n-source', type: 'source', label: `来源 · ${draft.sourceObject}`, detail: `${source?.name ?? '—'} / ${draft.sourceObject} · ${object?.columns.length ?? 0} 个字段` },
        { id: 'n-dedup', type: 'dedup', label: '按业务键保留最新', detail: `业务键 ${object?.columns[0]?.name ?? '—'} · 保留最新` },
        { id: 'n-output', type: 'output', label: '输出评审草稿', detail: `写入 ${draft.targetDatasetId} / ${draft.targetTable}` },
      ],
      runs: [],
    }
    setTasks((previous) => [task, ...previous])
    return task
  }, [sources])

  const updateTask = useCallback((id: string, patch: Partial<IntegrationTask>) => {
    setTasks((previous) => previous.map((task) => (task.id === id ? { ...task, ...patch } : task)))
  }, [])

  const toggleTask = useCallback((id: string) => {
    setTasks((previous) => previous.map((task) => {
      if (task.id !== id) return task
      if (task.status === '已启用') return { ...task, status: '已暂停' }
      return { ...task, status: '已启用' }
    }))
  }, [])

  const removeTask = useCallback((id: string) => {
    setTasks((previous) => previous.filter((task) => task.id !== id))
  }, [])

  const runTask = useCallback((id: string) => {
    const task = tasks.find((item) => item.id === id)
    if (!task) return null
    const source = sources.find((item) => item.id === task.sourceId)
    const connected = source?.status === '已连通'
    const run: TaskRun = {
      id: `RUN-${String(Date.now()).slice(-5)}`,
      at: nowText(),
      status: connected ? '成功' : '失败',
      rows: connected ? 128 + task.sourceFields.length * 12 : 0,
      badRows: connected ? 0 : 0,
    }
    setTasks((previous) => previous.map((item) => (item.id === id
      ? { ...item, lastRun: run.at, watermark: connected ? run.at : item.watermark, runs: [run, ...item.runs] }
      : item)))
    return run
  }, [sources, tasks])

  const recordQualityCheck = useCallback(() => {
    setQuality((previous) => [{ at: new Date().toISOString(), evaluated: 0, average: null }, ...previous].slice(0, 6))
  }, [])

  const updateDataset = useCallback((id: string, patch: Partial<DatasetGroup>) => {
    setDatasets((previous) => previous.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }, [])

  const setDatasetStatus = useCallback((id: string, status: string) => {
    const target = datasets.find((item) => item.id === id)
    if (!target) return
    const datasetVersion = status === '已发布' ? nextVersion(target.ver) : target.ver
    const memberTables = tables.filter((item) => item.ds === id)
    setDatasets((previous) => previous.map((item) => (
      item.id === id ? { ...item, st: status, ver: datasetVersion } : item
    )))
    setTables((previous) => previous.map((item) => {
      if (item.ds !== id) return item
      return { ...item, st: status, ver: status === '已发布' ? nextVersion(item.ver) : item.ver }
    }))
    if (status === '已发布') {
      setReleases((previous) => ({
        ...previous,
        [id]: [{ version: datasetVersion, at: nowText(), tables: memberTables.map((item) => item.tbl) }, ...(previous[id] ?? [])],
      }))
    }
  }, [datasets, tables])

  const createDataset = useCallback((draft: DatasetDraft) => {
    const source = tables.find((item) => item.id === draft.srcTableId)
    const group: DatasetGroup = {
      id: `DS-${String(Date.now()).slice(-6)}`,
      n: draft.name,
      layer: draft.layer,
      split: draft.layer === '原始数据集' ? '按来源系统' : draft.layer === '分析结果' ? '按分析主题' : '按业务主题域',
      dom: draft.domain,
      src: source?.src ?? '待登记',
      st: '草稿',
      ver: 'v1',
      mode: '抽取投影',
      asof: nowText(),
      vis: '有权限的用户可见',
      owner: draft.owner,
      desc: draft.desc,
    }
    setDatasets((previous) => [group, ...previous])
    if (source) {
      const copied: DatasetTable = {
        ...clone(source),
        id: `${group.id}-T1`,
        ds: group.id,
        n: source.n,
        cls: draft.layer,
        st: '草稿',
        ver: 'v1',
        owner: draft.owner,
        asof: nowText(),
        dataWatermark: nowText(),
      }
      setTables((previous) => [copied, ...previous])
    }
    return group
  }, [tables])

  const copyDataset = useCallback((id: string, name: string) => {
    const source = datasets.find((item) => item.id === id)
    if (!source) return null
    const group: DatasetGroup = { ...clone(source), id: `DS-${String(Date.now()).slice(-6)}`, n: name, st: '草稿', ver: 'v1', asof: nowText() }
    const members = tables.filter((item) => item.ds === id).map((item, index) => ({
      ...clone(item),
      id: `${group.id}-T${index + 1}`,
      ds: group.id,
      st: '草稿',
      ver: 'v1',
    }))
    setDatasets((previous) => [group, ...previous])
    if (members.length) setTables((previous) => [...members, ...previous])
    return group
  }, [datasets, tables])

  const addDatasetTable = useCallback((datasetId: string, draft: TableDraft) => {
    const group = datasets.find((item) => item.id === datasetId)
    if (!group) return null
    const table: DatasetTable = {
      id: `${datasetId}-T${Date.now().toString().slice(-4)}`,
      ds: datasetId,
      n: draft.name,
      cls: group.layer,
      gran: draft.gran,
      mode: draft.mode,
      src: group.src,
      ver: 'v1',
      st: '草稿',
      asof: nowText(),
      key: '',
      owner: group.owner,
      enterprise: '',
      qc: '待配置',
      tbl: draft.tbl,
      freq: draft.path === 'file' ? '按文件批次' : '待配置',
      rows: '0 行',
      size: '—',
      refN: 0,
      vis: group.vis,
      desc: '',
      authority: draft.path === 'direct' ? '源系统' : '平台物化',
      dataWatermark: '未形成',
      fields: [],
      sample: [],
    }
    setTables((previous) => [table, ...previous])
    return table
  }, [datasets])

  const updateDatasetTable = useCallback((id: string, patch: Partial<DatasetTable>) => {
    setTables((previous) => previous.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }, [])

  const addGrant = useCallback((draft: GrantDraft) => {
    const table = tables.find((item) => item.id === draft.tableId)
    setGrants((previous) => [{
      id: `GRANT-${Date.now().toString().slice(-6)}`,
      target: draft.target,
      object: draft.object,
      tableId: draft.tableId,
      tableName: table?.n ?? draft.tableId,
      scope: '本机构',
      cols: `${table?.fields.length ?? 0}/${table?.fields.length ?? 0}`,
      row: '本机构',
      exp: draft.exp,
    }, ...previous])
  }, [tables])

  const removeGrant = useCallback((id: string) => {
    setGrants((previous) => previous.filter((item) => item.id !== id))
  }, [])

  const updateOntologyObject = useCallback((id: string, patch: Partial<OntologyObject>) => {
    setOntology((previous) => previous.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }, [])

  const createOntologyObject = useCallback((draft: ObjectDraft) => {
    setOntology((previous) => [...previous, {
      id: `o-${Date.now().toString().slice(-6)}`,
      n: draft.name,
      dom: draft.domain,
      key: draft.key,
      tbl: draft.tbl,
      evi: draft.evi,
      note: '',
      props: [],
    }])
  }, [])

  const removeOntologyObject = useCallback((id: string) => {
    setOntology((previous) => previous.filter((item) => item.id !== id))
    setRelations((previous) => previous.filter((item) => item.a !== id && item.b !== id))
  }, [])

  const updateRelation = useCallback((id: string, patch: Partial<OntologyRelation>) => {
    setRelations((previous) => previous.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }, [])

  const createRelation = useCallback((draft: RelationDraft) => {
    setRelations((previous) => [...previous, {
      id: `REL-${Date.now().toString().slice(-4)}`,
      a: draft.a,
      b: draft.b,
      v: draft.v,
      card: draft.card,
      kind: draft.kind,
      note: draft.note,
      order: 'agg-first',
      match: '全部:部分',
      why: draft.note,
    }])
  }, [])

  const removeRelation = useCallback((id: string) => {
    setRelations((previous) => previous.filter((item) => item.id !== id))
  }, [])

  const createTerm = useCallback((draft: TermDraft) => {
    setTerms((previous) => [{
      id: `TERM-${Date.now().toString().slice(-4)}`,
      std: draft.std,
      syn: draft.syn.split(/[,，]/).map((item) => item.trim()).filter(Boolean),
      alias: draft.alias.split(/[,，]/).map((item) => item.trim()).filter(Boolean),
      to: draft.to,
      st: '草稿',
    }, ...previous])
  }, [])

  const updateTerm = useCallback((id: string, patch: Partial<OntologyTerm>) => {
    setTerms((previous) => previous.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }, [])

  const removeTerm = useCallback((id: string) => {
    setTerms((previous) => previous.filter((item) => item.id !== id))
  }, [])

  const createMetric = useCallback((draft: MetricDraft) => {
    const table = tables.find((item) => item.id === draft.tableId)
    const formula = draft.fn === 'COUNT' && !draft.field
      ? 'COUNT(*)'
      : `${draft.fn}(${draft.field || '—'})`
    setMetrics((previous) => [{
      id: `M-${Date.now().toString().slice(-5)}`,
      n: draft.name,
      gran: table?.gran ?? '待配置',
      formula,
      dims: draft.dims.split(/[,，]/).map((item) => item.trim()).filter(Boolean),
      unit: draft.unit,
      ver: 'v1',
      st: '待试算',
      val: '—',
      tableId: draft.tableId,
      note: '',
    }, ...previous])
  }, [tables])

  const updateMetric = useCallback((id: string, patch: Partial<MetricDef>) => {
    setMetrics((previous) => previous.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }, [])

  const removeMetric = useCallback((id: string) => {
    setMetrics((previous) => previous.filter((item) => item.id !== id))
  }, [])

  const trialMetric = useCallback((id: string) => {
    const metric = metrics.find((item) => item.id === id)
    if (!metric) return '指标不存在'
    const table = tables.find((item) => item.id === metric.tableId)
    const base = table?.sample.length ? table.sample.length : table?.fields.length ?? 0
    const value = metric.formula.startsWith('COUNT_DISTINCT')
      ? String(base * 3 + 1)
      : metric.formula.startsWith('COUNT')
        ? String(base * 4)
        : `${(base * 12.5).toFixed(1)}${metric.unit === '%' ? '%' : ''}`
    updateMetric(id, { val: value, st: '待发布' })
    return `试算完成：${metric.n} = ${value}（基于 ${table?.n ?? '来源表'} 的评审样本，非生产口径）`
  }, [metrics, tables, updateMetric])

  const publishMetric = useCallback((id: string) => {
    const metric = metrics.find((item) => item.id === id)
    if (!metric) return
    updateMetric(id, { st: '已发布', ver: nextVersion(metric.ver) })
  }, [metrics, updateMetric])

  const createCombo = useCallback((draft: ComboDraft) => {
    setCombos((previous) => [{
      id: `CB-${Date.now().toString().slice(-4)}`,
      n: draft.name,
      main: draft.main,
      aux: draft.aux ? [draft.aux] : [],
      order: draft.order === 'join-first' ? 'join-first' : 'agg-first',
      refs: 0,
      note: '主表为行基准；辅助表先按关联键汇总再左连接，无匹配保留为空。',
    }, ...previous])
  }, [])

  const updateCombo = useCallback((id: string, patch: Partial<QueryCombo>) => {
    setCombos((previous) => previous.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }, [])

  const removeCombo = useCallback((id: string) => {
    setCombos((previous) => previous.filter((item) => item.id !== id))
  }, [])

  const createService = useCallback((draft: ServiceDraft) => {
    const table = tables.find((item) => item.id === draft.tableId)
    setServices((previous) => [{
      id: `API-${Date.now().toString().slice(-5)}`,
      n: draft.name,
      path: draft.path,
      m: 'GET',
      tables: table ? [table.tbl] : [],
      st: '草稿',
      qps: draft.qps,
      daily: draft.daily,
      limit: draft.limit,
      timeout: draft.timeout,
      fields: draft.fields,
      mask: '—',
      callers: '—',
      last: '—',
      ip: [],
    }, ...previous])
  }, [tables])

  const updateService = useCallback((id: string, patch: Partial<ApiService>) => {
    setServices((previous) => previous.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }, [])

  const toggleService = useCallback((id: string) => {
    setServices((previous) => previous.map((item) => {
      if (item.id !== id) return item
      return item.st === '已发布'
        ? { ...item, st: '已停用' }
        : { ...item, st: '已发布', last: nowText(), callers: item.callers === '—' ? '待接入' : item.callers }
    }))
  }, [])

  const removeService = useCallback((id: string) => {
    setServices((previous) => previous.filter((item) => item.id !== id))
  }, [])

  const createCascadeTask = useCallback((draft: CascadeDraft) => {
    const task: CascadeTask = {
      id: `CD-${String(Date.now()).slice(-4)}`,
      n: draft.name,
      desc: draft.desc,
      biz: draft.biz || '待配置',
      scope: '白名单企业',
      win: draft.win || '按日',
      grain: '待配置',
      trig: '人工发起',
      on: false,
      ver: 'v1',
      receivers: [],
    }
    setCascadeTasks((previous) => [task, ...previous])
    return task
  }, [])

  const updateCascadeTask = useCallback((id: string, patch: Partial<CascadeTask>) => {
    setCascadeTasks((previous) => previous.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }, [])

  const toggleCascadeTask = useCallback((id: string) => {
    const task = cascadeTasks.find((item) => item.id === id)
    if (!task) return { ok: false, message: '级联任务不存在' }
    if (!task.on && task.receivers.length === 0) {
      return { ok: false, message: '尚未配置接收 API，不能启用' }
    }
    setCascadeTasks((previous) => previous.map((item) => (item.id === id ? { ...item, on: !item.on } : item)))
    return { ok: true, message: task.on ? '已暂停级联任务' : '已启用级联任务' }
  }, [cascadeTasks])

  const removeCascadeTask = useCallback((id: string) => {
    setCascadeTasks((previous) => previous.filter((item) => item.id !== id))
  }, [])

  const addCascadeReceiver = useCallback((taskId: string, draft: ReceiverDraft) => {
    setCascadeTasks((previous) => previous.map((item) => (item.id === taskId
      ? {
        ...item,
        receivers: [...item.receivers, {
          id: `RCV-${Date.now().toString().slice(-5)}`,
          apiName: draft.apiName,
          datasetId: draft.datasetId,
          tableId: draft.tableId,
          path: draft.path,
          method: draft.method,
          freq: draft.freq,
        }],
      }
      : item)))
  }, [])

  const removeCascadeReceiver = useCallback((taskId: string, receiverId: string) => {
    setCascadeTasks((previous) => previous.map((item) => (item.id === taskId
      ? { ...item, receivers: item.receivers.filter((receiver) => receiver.id !== receiverId) }
      : item)))
  }, [])

  const runCascadeTask = useCallback((id: string) => {
    const task = cascadeTasks.find((item) => item.id === id)
    if (!task) return { ok: false, message: '级联任务不存在' }
    if (!task.on) return { ok: false, message: '任务未启用，启用后才能试跑' }
    const failed = task.receivers.length === 0
    const fact = failed ? 0 : 8 + task.receivers.length * 4
    const run: CascadeRun = {
      id: `CR-${Date.now().toString().slice(-5)}`,
      taskId: task.id,
      taskName: task.n,
      at: nowText(),
      status: failed ? '失败' : '已完成',
      water: nowText(),
      fact,
      dur: failed ? '—' : '0.3s',
      note: failed ? '未配置接收 API' : `本次水位内 ${fact} 条事实全部传输成功`,
    }
    setCascadeRuns((previous) => [run, ...previous])
    return { ok: true, message: `已运行：${run.note}` }
  }, [cascadeTasks])

  const createChannel = useCallback((draft: ChannelDraft) => {
    setChannels((previous) => [...previous, {
      id: `CH-${String(Date.now()).slice(-4)}`,
      n: draft.name,
      mode: draft.mode || '协议接入',
      proto: draft.proto,
      version: draft.version || '年版 / 扩展待配置',
      identity: draft.identity,
      tbl: draft.tbl,
      vendor: draft.vendor || draft.name,
      scope: draft.scope,
      evidence: draft.evidence,
      start: draft.start,
      end: draft.end,
      authState: '待复核',
      state: '待复核',
      ranges: [],
    }])
  }, [])

  const updateChannel = useCallback((id: string, patch: Partial<AccessChannel>) => {
    setChannels((previous) => previous.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }, [])

  const reviewChannel = useCallback((id: string, evidence: string) => {
    setChannels((previous) => previous.map((item) => (item.id === id
      ? { ...item, authState: '已复核', state: '待启用', evidence }
      : item)))
  }, [])

  const toggleChannel = useCallback((id: string) => {
    const channel = channels.find((item) => item.id === id)
    if (!channel) return { ok: false, message: '通道不存在' }
    if (channel.state !== '已启用' && channel.authState !== '已复核') {
      return { ok: false, message: '先复核凭据引用，再启用通道' }
    }
    setChannels((previous) => previous.map((item) => (item.id === id
      ? { ...item, state: item.state === '已启用' ? '已停用' : '已启用' }
      : item)))
    return { ok: true, message: channel.state === '已启用' ? '通道已停用' : '通道已启用' }
  }, [channels])

  const removeChannel = useCallback((id: string) => {
    setChannels((previous) => previous.filter((item) => item.id !== id))
  }, [])

  const testChannel = useCallback((id: string) => {
    const channel = channels.find((item) => item.id === id)
    if (!channel) return '通道不存在'
    if (channel.authState !== '已复核') return '先复核凭据引用'
    return `连通性测试通过：${channel.proto} · ${channel.tbl || '未登记落库表'}`
  }, [channels])

  const addChannelRange = useCallback((channelId: string, draft: RangeDraft) => {
    setChannels((previous) => previous.map((item) => {
      if (item.id !== channelId) return item
      const ver = `R${item.ranges.length + 1}`
      return {
        ...item,
        ranges: [...item.ranges, {
          id: `RG-${Date.now().toString().slice(-5)}`,
          terminal: draft.terminal || '—',
          vehicle: draft.vehicle || '—',
          enterprise: draft.enterprise || '—',
          start: draft.start || '—',
          end: draft.end || '—',
          ver,
        }],
      }
    }))
  }, [])

  const removeChannelRange = useCallback((channelId: string, rangeId: string) => {
    setChannels((previous) => previous.map((item) => (item.id === channelId
      ? { ...item, ranges: item.ranges.filter((range) => range.id !== rangeId) }
      : item)))
  }, [])

  const createQualityRule = useCallback((draft: RuleDraft) => {
    setQualityRules((previous) => [...previous, {
      id: `QR-${Date.now().toString().slice(-5)}`,
      tableId: draft.tableId,
      field: draft.field,
      rule: draft.rule,
      dim: draft.dim,
      hit: '未执行',
      deduct: draft.deduct,
      weight: draft.weight,
      st: '待执行',
    }])
  }, [])

  const updateQualityRule = useCallback((id: string, patch: Partial<QualityRule>) => {
    setQualityRules((previous) => previous.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }, [])

  const removeQualityRule = useCallback((id: string) => {
    setQualityRules((previous) => previous.filter((item) => item.id !== id))
  }, [])

  const evaluateQuality = useCallback((tableIds: string[]) => {
    const at = nowText()
    const results: Record<string, QualityResult> = {}
    let sum = 0
    let count = 0
    tableIds.forEach((tableId) => {
      const rules = qualityRules.filter((item) => item.tableId === tableId)
      if (rules.length === 0) return
      const dims = QUALITY_DIMS.map((name) => {
        const inDim = rules.filter((item) => item.dim === name)
        const deduct = inDim.reduce((acc, item) => acc + item.deduct, 0)
        const weight = inDim.reduce((acc, item) => acc + item.weight, 0)
        const evaluated = inDim.length
        return {
          name,
          score: evaluated ? Math.max(0, 100 - deduct) : null,
          rules: inDim.length,
          evaluated,
          coverage: evaluated ? '100%' : '不适用',
          deduct,
          weight,
        }
      })
      const totalDeduct = rules.reduce((acc, item) => acc + item.deduct, 0)
      const score = Math.max(0, 100 - totalDeduct)
      const isolated = rules.reduce((acc, item) => {
        const matched = /(\d+)/.exec(item.hit)
        return acc + (matched ? Number(matched[1]) : 0)
      }, 0)
      results[tableId] = {
        tableId,
        score,
        evaluatedAt: at,
        watermark: at,
        coverage: 100,
        batch: '当前可用数据',
        isolated,
        decided: 0,
        dims,
      }
      sum += score
      count += 1
    })
    setQualityResults((previous) => ({ ...previous, ...results }))
    const average = count ? Number((sum / count).toFixed(1)) : null
    setQualityHistory((previous) => [{
      id: `QH-${Date.now().toString().slice(-5)}`,
      at,
      scope: `${count} 张表`,
      evaluated: count,
      average,
    }, ...previous].slice(0, 20))
    if (count) setQuality((previous) => [{ at, evaluated: count, average }, ...previous].slice(0, 6))
    return { evaluated: count, average }
  }, [qualityRules])

  const setQualityThreshold = useCallback((patch: Partial<QualityThreshold>) => {
    setQualityThresholdState((previous) => ({ ...previous, ...patch }))
  }, [])

  const value = useMemo<DataBaseContextValue>(() => ({
    operator,
    canEdit: operator.role !== '数据只读',
    switchOperator,
    sources,
    tasks,
    quality,
    datasets,
    tables,
    releases,
    grants,
    ontology,
    relations,
    terms,
    metrics,
    combos,
    services,
    cascadeTasks,
    cascadeRuns,
    channels,
    receipts,
    landing,
    qualityRules,
    qualityResults,
    qualityThreshold,
    qualityHistory,
    createSource,
    updateSource,
    testSource,
    readStructure,
    toggleSource,
    createTask,
    updateTask,
    toggleTask,
    removeTask,
    runTask,
    recordQualityCheck,
    updateDataset,
    setDatasetStatus,
    createDataset,
    copyDataset,
    addDatasetTable,
    updateDatasetTable,
    addGrant,
    removeGrant,
    updateOntologyObject,
    createOntologyObject,
    removeOntologyObject,
    updateRelation,
    createRelation,
    removeRelation,
    createTerm,
    updateTerm,
    removeTerm,
    createMetric,
    updateMetric,
    removeMetric,
    trialMetric,
    publishMetric,
    createCombo,
    updateCombo,
    removeCombo,
    createService,
    updateService,
    toggleService,
    removeService,
    createCascadeTask,
    updateCascadeTask,
    toggleCascadeTask,
    removeCascadeTask,
    addCascadeReceiver,
    removeCascadeReceiver,
    runCascadeTask,
    createChannel,
    updateChannel,
    reviewChannel,
    toggleChannel,
    removeChannel,
    testChannel,
    addChannelRange,
    removeChannelRange,
    createQualityRule,
    updateQualityRule,
    removeQualityRule,
    evaluateQuality,
    setQualityThreshold,
  }), [
    operator,
    switchOperator,
    sources,
    tasks,
    quality,
    datasets,
    tables,
    releases,
    grants,
    ontology,
    relations,
    terms,
    metrics,
    combos,
    services,
    cascadeTasks,
    cascadeRuns,
    channels,
    receipts,
    landing,
    qualityRules,
    qualityResults,
    qualityThreshold,
    qualityHistory,
    createSource,
    updateSource,
    testSource,
    readStructure,
    toggleSource,
    createTask,
    updateTask,
    toggleTask,
    removeTask,
    runTask,
    recordQualityCheck,
    updateDataset,
    setDatasetStatus,
    createDataset,
    copyDataset,
    addDatasetTable,
    updateDatasetTable,
    addGrant,
    removeGrant,
    updateOntologyObject,
    createOntologyObject,
    removeOntologyObject,
    updateRelation,
    createRelation,
    removeRelation,
    createTerm,
    updateTerm,
    removeTerm,
    createMetric,
    updateMetric,
    removeMetric,
    trialMetric,
    publishMetric,
    createCombo,
    updateCombo,
    removeCombo,
    createService,
    updateService,
    toggleService,
    removeService,
    createCascadeTask,
    updateCascadeTask,
    toggleCascadeTask,
    removeCascadeTask,
    addCascadeReceiver,
    removeCascadeReceiver,
    runCascadeTask,
    createChannel,
    updateChannel,
    reviewChannel,
    toggleChannel,
    removeChannel,
    testChannel,
    addChannelRange,
    removeChannelRange,
    createQualityRule,
    updateQualityRule,
    removeQualityRule,
    evaluateQuality,
    setQualityThreshold,
  ])

  return <DataBaseContext.Provider value={value}>{children}</DataBaseContext.Provider>
}

export function useDataBase() {
  const context = useContext(DataBaseContext)
  if (!context) throw new Error('useDataBase 必须在 DataBaseProvider 内使用')
  return context
}
