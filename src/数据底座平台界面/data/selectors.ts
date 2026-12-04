import type {
  AppState,
} from './store'
import type {
  Catalog,
  DatasetGroup,
  DatasetTable,
  IntegrationTask,
  QualityRule,
  QualityState,
  Source,
} from './types'

export const MANAGED_PREFIX = 'MANAGED:'

/** 数据源管理只列外部数据库 / HTTP API 连接（内部源与文件源在集成与级联里选）。 */
export function listRegisteredSources(state: AppState): Source[] {
  return state.sources.filter(
    (s) => !s.id.startsWith(MANAGED_PREFIX) && s.scope === 'ext' && s.t !== '协议投影',
  )
}

/** 标准数据集在集成里可作为来源出现（只读、已发布、非受控直查）。 */
export function listManagedSources(state: AppState): Source[] {
  return state.sources.filter((s) => s.id.startsWith(MANAGED_PREFIX))
}

export function groupOf(catalog: Catalog, tableId: string): DatasetGroup | undefined {
  const table = catalog.tables.find((t) => t.id === tableId)
  return table ? catalog.groups.find((g) => g.id === table.ds) : undefined
}

export function fieldsOf(catalog: Catalog, tableId: string) {
  return catalog.fields[tableId] ?? []
}

export function taskStatusLabel(st: string) {
  if (st === '运行中') return '已启用'
  if (st === '已暂停') return '已暂停'
  return '草稿'
}

export function taskStatusTone(st: string): 'success' | 'warning' | 'neutral' | 'danger' {
  if (st === '运行中') return 'success'
  if (st === '已暂停') return 'warning'
  if (st === '失败') return 'danger'
  return 'neutral'
}

export function latestRun(task: IntegrationTask) {
  const records = task.records ?? []
  return records.length ? records[0] : undefined
}

/** 列表里的「来源表 / 输出位置 / 读取方式」都取自编排节点，而不是任务上的摘要字段 */
export function taskEndpoints(
  task: IntegrationTask,
  sources: Source[],
  catalog: Catalog,
) {
  const sourceNode = (task.graph?.nodes ?? []).find((n) => n.type === 'source')
  const outputNode = (task.graph?.nodes ?? []).find((n) => n.type === 'output')
  const source = sources.find((s) => s.id === String(sourceNode?.config?.sourceId ?? ''))
  const object = source?.objects.find((o) => o.id === String(sourceNode?.config?.object ?? ''))
  const group = catalog.groups.find((g) => g.id === String(outputNode?.config?.datasetId ?? ''))
  const table = String(outputNode?.config?.table ?? '')
  const readMode = String(sourceNode?.config?.readMode ?? 'snapshot')
  return {
    sourceLabel: source ? `${source.n} / ${object?.n ?? '—'}` : task.src || '—',
    outputLabel: group ? `${group.n} / ${table || '—'}` : task.dst || '—',
    groupName: group?.n ?? '—',
    tableName: table || '—',
    readLabel: readMode === 'watermark' || readMode === 'incremental' ? '增量' : '全量',
    execLabel: task.trigMode?.includes('定时') ? '定期执行' : task.trigMode || '定期执行',
  }
}

export interface WorkspaceStat {
  key: string
  label: string
  value: string
  sub: string
  to: string
  help?: string
  tone?: 'warning' | 'danger'
}

export function workspaceStats(state: AppState): WorkspaceStat[] {
  const catalog = state.catalog
  const sources = listRegisteredSources(state)
  const tasks = state.tasks
  const latest = (state.quality.history ?? []).filter((b) => b.kind !== 'ISSUE_RECHECK')
  const scored = (latest[0]?.tables ?? []).filter((t) => t.score != null) as Array<{ score: number }>
  const metrics = state.semantic.METRICS
  const apis = state.services.APIS

  return [
    {
      key: 'sources',
      label: '已登记连接',
      value: String(sources.length),
      sub: '数据库与 HTTP API 连接',
      to: '/data/sources',
    },
    {
      key: 'tasks',
      label: '数据集成',
      value: String(tasks.length),
      sub: `启用 ${tasks.filter((t) => t.st === '运行中').length} · 最近批次失败 ${
        tasks.filter((t) => latestRun(t)?.st === '失败').length
      }`,
      to: '/data/integration',
    },
    {
      key: 'quality',
      label: '数据质量',
      value: scored.length ? (scored.reduce((n, t) => n + t.score, 0) / scored.length).toFixed(1) : '未评估',
      sub: latest[0]
        ? `已评估 ${scored.length} 张表 · 未闭环 ${
            (state.quality.assignments ?? []).filter((x) => x.state !== '已关闭').length
          }`
        : '暂无检测记录',
      to: '/data/quality',
    },
    {
      key: 'datasets',
      label: '标准数据集',
      value: String(catalog.groups.length),
      sub: `已发布 ${catalog.groups.filter((g) => g.st === '已发布').length} · 草稿 ${
        catalog.groups.filter((g) => g.st === '草稿').length
      }`,
      to: '/data/datasets',
    },
    {
      key: 'metrics',
      label: '指标',
      value: String(metrics.length),
      sub: `已启用 ${metrics.filter((m) => m.st === '已发布').length} · 已停用 ${
        metrics.filter((m) => m.st !== '已发布').length
      }`,
      to: '/data/semantic?tab=metric',
    },
    {
      key: 'apis',
      label: '数据服务',
      value: String(apis.length),
      sub: `已发布 ${apis.filter((a) => a.st === '已发布').length} · 最近调用记录 0`,
      to: '/data/services',
      help: '调用记录展示最近最多1000条，成功、拒绝和空结果各记一次；不是全量累计成功次数。',
    },
  ]
}

export interface PendingItem {
  title: string
  status: string
  to: string
}

export function pendingItems(state: AppState): PendingItem[] {
  const failed = state.tasks
    .filter((t) => latestRun(t)?.st === '失败')
    .map<PendingItem>((t) => ({
      title: t.n,
      status: '运行失败',
      to: `/data/integration/${t.id}`,
    }))
  const pendingBatch = state.catalog.tables
    .filter((t) => t.pendingRun)
    .map<PendingItem>((t) => ({
      title: t.n,
      status: '待核验批次',
      to: '/data/datasets',
    }))
  return [...failed, ...pendingBatch]
}

export interface RecentRun {
  taskName: string
  taskId: string
  runId: string
  at: string
  st: string
}

export function recentRuns(state: AppState, limit = 7): RecentRun[] {
  return state.tasks
    .flatMap((t) =>
      (t.records ?? []).map((r) => ({
        taskName: t.n,
        taskId: t.id,
        runId: r.id,
        at: String(r.at ?? ''),
        st: String(r.st ?? ''),
      })),
    )
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))
    .slice(0, limit)
}

export function assetOverview(state: AppState) {
  const { catalog, services } = state
  return [
    {
      type: '数据集',
      total: catalog.groups.length,
      published: `${catalog.groups.filter((g) => g.st === '已发布').length} 个已发布`,
    },
    {
      type: '成员表',
      total: catalog.tables.length,
      published: `${
        catalog.tables.filter((t) => catalog.groups.find((g) => g.id === t.ds)?.st === '已发布').length
      } 张属于已发布数据集`,
    },
    {
      type: 'API 服务',
      total: services.APIS.length,
      published: `${services.APIS.filter((a) => a.st === '已发布').length} 个已发布`,
    },
  ]
}

/* ----------------------------- 质量评估 ----------------------------- */

export interface RuleResult {
  id: string
  name: string
  type: string
  dimension: string
  required: boolean
  enabled: boolean
  measured: number
  bad: Array<Record<string, unknown>>
  score: number | null
}

export interface TableQuality {
  tableId: string
  tableName: string
  datasetId: string
  datasetName: string
  rows: number
  rules: RuleResult[]
  score: number | null
  coverage: { done: number; total: number }
}

const DIMENSION_OF_TYPE: Record<string, string> = {
  notnull: '完整性',
  unique: '唯一性',
  range: '有效性',
  enum: '有效性',
  regex: '有效性',
  checkdigit: '有效性',
  reference: '一致性',
  freshness: '及时性',
}

export function datasetRows(catalog: Catalog, table: DatasetTable): Array<Record<string, unknown>> {
  return table.pendingData ?? table.data ?? []
}

export function evaluateTable(
  catalog: Catalog,
  table: DatasetTable,
  rules: QualityRule[],
  weights: Record<string, number>,
  options: { onlyEnabled?: boolean } = {},
): TableQuality {
  const rows = datasetRows(catalog, table)
  const dataset = catalog.groups.find((g) => g.id === table.ds)
  const active = rules.filter((r) => (options.onlyEnabled === false ? true : r.enabled !== false))

  const results: RuleResult[] = active.map((rule) => {
    const dimension = rule.dimension || DIMENSION_OF_TYPE[rule.type] || '有效性'
    const bad: Array<Record<string, unknown>> = []
    const field = rule.field ?? ''
    if (!rows.length) {
      return {
        id: rule.id,
        name: rule.name,
        type: rule.type,
        dimension,
        required: !!rule.required,
        enabled: rule.enabled !== false,
        measured: 0,
        bad,
        score: null,
      }
    }
    if (rule.type === 'notnull') {
      for (const row of rows) {
        const v = row[field]
        if (v === null || v === undefined || String(v).trim() === '') bad.push(row)
      }
    } else if (rule.type === 'unique') {
      const ignoreNull = rule.nullPolicy178 !== 'NULL_VIOLATION'
      const counts = new Map<string, number>()
      for (const row of rows) {
        const v = row[field]
        if (ignoreNull && (v === null || v === undefined || String(v).trim() === '')) continue
        const key = String(v)
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
      for (const row of rows) {
        const v = row[field]
        if (ignoreNull && (v === null || v === undefined || String(v).trim() === '')) continue
        if ((counts.get(String(v)) ?? 0) > 1) bad.push(row)
      }
    } else if (rule.type === 'range') {
      const min = Number(rule.min)
      const max = Number(rule.max)
      for (const row of rows) {
        const raw = row[field]
        if (raw === null || raw === undefined || String(raw).trim() === '') continue
        const num = Number(raw)
        if (!Number.isFinite(num) || num < min || num > max) bad.push(row)
      }
    } else if (rule.type === 'enum') {
      const allowed = String(rule.value ?? '')
        .split(/[,，、;；]/)
        .map((s) => s.trim())
        .filter(Boolean)
      for (const row of rows) {
        const raw = row[field]
        if (raw === null || raw === undefined || String(raw).trim() === '') continue
        if (!allowed.includes(String(raw))) bad.push(row)
      }
    } else if (rule.type === 'regex') {
      let re: RegExp | null = null
      try {
        re = new RegExp(String(rule.value ?? ''))
      } catch {
        re = null
      }
      if (re) {
        for (const row of rows) {
          const raw = row[field]
          if (raw === null || raw === undefined || String(raw).trim() === '') continue
          if (!re.test(String(raw))) bad.push(row)
        }
      }
    } else if (rule.type === 'checkdigit') {
      for (const row of rows) {
        const raw = String(row[field] ?? '').toUpperCase()
        if (!raw) continue
        if (!/^[0-9A-HJ-NPQRTUWXY]{18}$/.test(raw) || !creditCheckDigitOk(raw)) bad.push(row)
      }
    } else if (rule.type === 'reference') {
      const refTable = catalog.tables.find((t) => t.tbl === rule.refTable || t.id === rule.refTable)
      const refRows = refTable ? datasetRows(catalog, refTable) : []
      const refField = rule.refField ?? field
      const pool = new Set(refRows.map((r) => String(r[refField] ?? '')))
      for (const row of rows) {
        const raw = row[field]
        if (raw === null || raw === undefined || String(raw).trim() === '') continue
        if (!pool.has(String(raw))) bad.push(row)
      }
    } else if (rule.type === 'freshness') {
      /* 水位类规则没有逐行事实，只按「有数据即通过」计分 */
    }

    const measured = rows.length
    const score = measured ? Math.max(0, Math.round(((measured - bad.length) / measured) * 10000) / 100) : null
    return {
      id: rule.id,
      name: rule.name,
      type: rule.type,
      dimension,
      required: !!rule.required,
      enabled: rule.enabled !== false,
      measured,
      bad: dedupeRows(bad),
      score,
    }
  })

  const scoredRules = results.filter((r) => r.score != null)
  const score = scoredRules.length
    ? Math.round(
        (scoredRules.reduce((sum, r) => sum + (r.score ?? 0) * (weights[r.dimension] ?? 20), 0) /
          scoredRules.reduce((sum, r) => sum + (weights[r.dimension] ?? 20), 0)) *
          100,
      ) / 100
    : null

  return {
    tableId: table.id,
    tableName: table.n,
    datasetId: table.ds,
    datasetName: dataset?.n ?? '—',
    rows: rows.length,
    rules: results,
    score,
    coverage: {
      done: scoredRules.length,
      total: active.filter((r) => r.type !== 'freshness').length,
    },
  }
}

function dedupeRows(rows: Array<Record<string, unknown>>) {
  const seen = new Set<string>()
  const out: Array<Record<string, unknown>> = []
  for (const row of rows) {
    const key = JSON.stringify(row)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(row)
  }
  return out
}

function creditCheckDigitOk(code: string) {
  const weights = [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28]
  const chars = '0123456789ABCDEFGHJKLMNPQRTUWXY'
  let sum = 0
  for (let i = 0; i < 17; i += 1) {
    const idx = chars.indexOf(code[i])
    if (idx < 0) return false
    sum += idx * weights[i]
  }
  const check = (31 - (sum % 31)) % 31
  return chars[check] === code[17]
}

export interface QualityOverview {
  tables: TableQuality[]
  datasetCount: number
  monitorable: number
  averageScore: number | null
  coverageRate: number
  belowTarget: number
  openIssues: number
  passRate: number | null
  maxScore: number | null
  minScore: number | null
}

/**
 * 质量总览只认「已记录的检测批次」：没有批次就是未检测，
 * 不把即时算出的分数冒充当前评分。成员表明细才展示即时逐条规则结果。
 */
export function qualityOverview(catalog: Catalog, quality: QualityState, scopeTables: DatasetTable[]): QualityOverview {
  const latest = (quality.history ?? []).find((b) => b.kind !== 'ISSUE_RECHECK')
  const scoreMap = new Map<string, number | null>(
    (latest?.tables ?? []).map((t) => [t.tableId, t.score] as [string, number | null]),
  )
  const weights = quality.scoreConfig?.weights ?? {}
  const monitorableTables = scopeTables.filter((t) => catalog.groups.find((g) => g.id === t.ds)?.st === '已发布')
  const tables: TableQuality[] = monitorableTables.map((table) => {
    const group = catalog.groups.find((g) => g.id === table.ds)
    const rules = quality.rules[table.id] ?? []
    const evaluated = evaluateTable(catalog, table, rules, weights)
    const score = scoreMap.has(table.id) ? (scoreMap.get(table.id) ?? null) : null
    return {
      ...evaluated,
      datasetName: group?.n ?? '—',
      score,
    }
  })
  const datasetIds = new Set(scopeTables.map((t) => t.ds))
  const scored = tables.filter((t) => t.score != null)
  const values = scored.map((t) => t.score as number)
  const green = quality.threshold?.green ?? 90
  return {
    tables,
    datasetCount: datasetIds.size,
    monitorable: tables.length,
    averageScore: values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) / 100 : null,
    coverageRate: tables.length ? Math.round((scored.length / tables.length) * 1000) / 10 : 0,
    belowTarget: scored.filter((t) => (t.score as number) < green).length,
    openIssues: (quality.assignments ?? []).filter((a) => a.state !== '已关闭').length,
    passRate: scored.length
      ? Math.round((scored.filter((t) => (t.score as number) >= green).length / scored.length) * 100)
      : null,
    maxScore: values.length ? Math.max(...values) : null,
    minScore: values.length ? Math.min(...values) : null,
  }
}

const SHANGHAI_FORMATTER = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai',
  dateStyle: 'short',
  timeStyle: 'medium',
})

export function formatDateTime(value: unknown) {
  const text = String(value ?? '')
  if (!text) return '—'
  const date = new Date(text)
  if (Number.isNaN(date.getTime())) return text
  return SHANGHAI_FORMATTER.format(date)
}

export function formatMinute(value: unknown) {
  const text = String(value ?? '')
  if (!text) return '—'
  const date = new Date(text)
  if (Number.isNaN(date.getTime())) return text
  return SHANGHAI_FORMATTER.format(date).slice(0, 16)
}
