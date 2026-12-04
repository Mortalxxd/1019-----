/**
 * 06-应用发布的数据口径与状态机。
 *
 * 基准原型：`一底座文件/jtb-master-产品设计-一底座 20261116下载/.../低代码平台原型`
 * 的 `资源/workspace-panels.js`（`window.EnvironmentPanel`）与 `资源/environment-engine.js`。
 *
 * 关键约束（原型原文，不得放宽）：
 * - 申请人不能自批；批准人不能执行同次正式部署；
 * - 申请、批准、部署三处都检查该固定测试版本的最新结论与两类证据；
 * - 检查项 ID 与严重级别按需求 §6.2.1 表 19（CHK-01～CHK-10）；
 * - 原型打开该应用时没有任何部署记录，这里同样不预置数据——只在用户执行操作后产生。
 */

import { MANAGE_TENANTS } from './appManageData'

export type EnvKind = 'test' | 'production'

export interface TestResultRecord {
  result: 'passed' | 'failed' | 'incomplete'
  positive: string
  negative: string
  notes: string
  by: string
  at: string
}

export interface Deployment {
  id: string
  env: EnvKind
  tenantId: string
  version: string
  active: boolean
  description: string
  createdAt: string
  /** 最新一次测试结论（绑定此固定版本） */
  lastTestResult: TestResultRecord | null
  /** 旧版仅保留通过标记 */
  testAccepted: boolean
  legacyTestResult: { notes: string } | null
}

export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'deployed'

export interface ReleaseRequest {
  id: string
  deploymentId: string
  tenantId: string
  version: string
  status: RequestStatus
  requestedBy: string
  requestedAt: string
  approvedBy: string
  reason: string
}

export const TEST_RESULT_LABEL: Record<TestResultRecord['result'], string> = {
  passed: '通过',
  failed: '未通过',
  incomplete: '未完成',
}

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  pending: '待审核',
  approved: '已批准',
  rejected: '已拒绝',
  deployed: '已部署',
}

/** 企业与原型一致：青禾运输（示例）/ 云岚景区（示例） */
export function tenantName(tenantId: string): string {
  return MANAGE_TENANTS.find((tenant) => tenant.id === tenantId)?.name ?? tenantId
}

export interface CheckItem {
  id: string
  name: string
  level: '阻断' | '警告'
  messages: string[]
}

export const CHECK_ITEMS: { id: string; name: string; level: '阻断' | '警告' }[] = [
  { id: 'CHK-01', name: '应用名称与标识完整', level: '阻断' },
  { id: 'CHK-02', name: '至少一个页面已配置并绑定模型', level: '阻断' },
  { id: 'CHK-03', name: '流程页面均已配置流程', level: '阻断' },
  { id: 'CHK-04', name: '按钮动作引用的能力存在且已启用', level: '阻断' },
  { id: 'CHK-05', name: '字段权限覆盖全部办理节点', level: '警告' },
  { id: 'CHK-06', name: '角色至少绑定一名成员', level: '警告' },
  { id: 'CHK-07', name: '数据字典无重复字典值', level: '阻断' },
  { id: 'CHK-08', name: '门户首页已选择且可访问', level: '警告' },
  { id: 'CHK-09', name: '交付依赖已声明分类与验证状态', level: '警告' },
  { id: 'CHK-10', name: '测试版本结论通过且两类证据齐备', level: '阻断' },
]

/** 申请、批准、执行前统一判定：最新结论 + 两类证据 */
export function testEvidence(deployment: Deployment | undefined): { ready: boolean; reason: string } {
  if (!deployment) return { ready: false, reason: '测试版本不存在' }
  const record = deployment.lastTestResult
  if (!record) return { ready: false, reason: '尚无最新测试结论' }
  if (record.result !== 'passed') {
    return { ready: false, reason: `最新测试结论为「${TEST_RESULT_LABEL[record.result]}」` }
  }
  if (!record.positive.trim() || !record.negative.trim()) return { ready: false, reason: '缺少正向或反例证据' }
  return { ready: true, reason: '测试结论通过，两类证据齐备' }
}

export function runChecks(input: {
  pages: number
  flowReady: boolean
  apiReady: boolean
  dictOk: boolean
  portalHomeReady: boolean
  testsReady: boolean
  /** 角色成员绑定：应用内角色至少绑定一名成员 */
  rolesBound: boolean
}): { ok: boolean; items: CheckItem[] } {
  const items: CheckItem[] = CHECK_ITEMS.map((item) => ({ ...item, messages: [] }))
  const set = (id: string, message: string) => {
    const target = items.find((item) => item.id === id)
    if (target) target.messages.push(message)
  }
  if (!input.pages) set('CHK-02', '当前应用还没有页面')
  if (!input.flowReady) set('CHK-03', '存在未配置流程的流程页面')
  if (!input.apiReady) set('CHK-04', '有按钮引用的能力已停用或不存在')
  if (!input.rolesBound) set('CHK-06', '应用内角色还没有绑定任何成员')
  if (!input.dictOk) set('CHK-07', '数据字典存在重复字典值')
  if (!input.portalHomeReady) set('CHK-08', '门户未选择首页')
  if (!input.testsReady) set('CHK-10', '没有测试结论通过且证据齐备的固定版本')
  return { ok: items.every((item) => item.level !== '阻断' || item.messages.length === 0), items }
}

/** 访问地址：落到本应用的企业运行态（原型是独立门户页，这里用同一套运行时） */
export function deploymentUrl(deployment: Deployment, appId: string, pageId?: string): string {
  const params = new URLSearchParams({
    app: appId,
    tenant: deployment.tenantId,
    env: deployment.env,
    version: deployment.version,
  })
  if (pageId) params.set('page', pageId)
  return `${window.location.origin}${window.location.pathname}#/runtime?${params.toString()}`
}

export function nowText(): string {
  const date = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}
