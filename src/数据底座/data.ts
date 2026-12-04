import type { DataOperator } from './types'
import {
  SEED_APIS,
  SEED_DATASETS,
  SEED_METRICS,
  SEED_QUALITY_HISTORY,
  SEED_SOURCES,
  SEED_TABLES,
  SEED_TASKS,
} from './seed'

export {
  SEED_APIS,
  SEED_DATASETS,
  SEED_METRICS,
  SEED_QUALITY_HISTORY,
  SEED_SOURCES,
  SEED_TABLES,
  SEED_TASKS,
}

export const OPERATORS: DataOperator[] = [
  { id: 'lead', name: '产研主管', title: '数据底座负责人', role: '数据管理员', tenants: ['G县评审域'] },
  { id: 'steward', name: '张数据', title: '数据治理工程师', role: '数据管理员', tenants: ['G县评审域'] },
  { id: 'viewer', name: '李数据', title: '业务查看', role: '数据只读', tenants: ['G县评审域'] },
]

export const WORKSPACE_NAME = 'G县评审域'

export const SCOPE_OPTIONS = [
  { label: '外部数据库', value: 'ext' },
  { label: '内部数据库', value: 'int' },
  { label: 'HTTP API', value: 'api' },
  { label: '文件', value: 'file' },
  { label: '事件', value: 'event' },
  { label: '协议接入投影', value: 'protocol' },
]

export const SCOPE_LABEL: Record<string, string> = {
  ext: '外部数据库',
  int: '内部数据库',
  api: 'HTTP API',
  file: '文件',
  event: '事件',
  protocol: '协议接入投影',
}

export const DATABASE_KINDS = ['MySQL', 'PostgreSQL', 'SQL Server', 'KingbaseES', '达梦', 'ClickHouse', 'Doris']

export const SSL_OPTIONS = [
  { label: '关闭', value: '关闭' },
  { label: '开启', value: '开启' },
]

export const CHARSET_OPTIONS = ['默认', 'UTF-8', 'GBK', 'GB18030'].map((item) => ({ label: item, value: item }))

export const TASK_STATUS_OPTIONS = ['草稿', '已启用', '已暂停']

export const TASK_TRIGGER_OPTIONS = ['定时触发', '手动触发', '事件触发']

export const TASK_RUN_MODE_OPTIONS = ['增量（按水位）', '全量覆盖']

export const TASK_OVERLAP_OPTIONS = ['跳过（上一批未结束时）', '排队等待', '并行执行']

export const TASK_ON_ERROR_OPTIONS = ['好行继续并标记部分成功', '整批失败', '坏行隔离并继续']

export function scopeLabel(scope: string): string {
  return SCOPE_LABEL[scope] ?? scope
}

export function objectsText(count: number): string {
  return count > 0 ? `${count} 张` : '尚未读取'
}

/** 种子数据里的时间戳混有 ISO 串与「YYYY-MM-DD HH:mm」，统一显示为后者。 */
export function formatMoment(value: string): string {
  if (!value || value === '—') return value || '—'
  const iso = /^\d{4}-\d{2}-\d{2}T(\d{2}):(\d{2})/.exec(value)
  if (iso) return `${value.slice(0, 10)} ${iso[1]}:${iso[2]}`
  return value
}

/** v7 → v8；无版本号时从 v2 起（先有 v1 才能发布） */
export function nextVersion(version: string): string {
  const matched = /^v(\d+)$/.exec(String(version || ''))
  if (!matched) return 'v2'
  return `v${Number(matched[1]) + 1}`
}
