/**
 * 低代码平台演示的状态中枢。
 *
 * 应用管理里的授权、应用发布里的部署与申请、访问与体验里的入口，原本分散在各页面的
 * `useState` 里，互相读不到。原型里这些是同一份应用治理数据（`LCGovernance` /
 * `LCEnvironment`），保存后其他面板立即生效。这里用一个模块级 store + `useSyncExternalStore`
 * 把它们收敛到一处，刷新页面即回到初始状态（不落盘，避免演示数据被写脏）。
 */

import { reactive } from 'vue'
import { initialManageState, type ManageState } from './appManageData'
import type { Deployment, ReleaseRequest } from './releaseData'

export interface AppState {
  manage: ManageState
  deployments: Deployment[]
  requests: ReleaseRequest[]
}

/** 模块级 reactive store：同一应用在各面板之间共享，刷新回初始态（不落盘） */
const store = reactive<Record<string, AppState>>({})

/** 没有目标应用时给一个稳定空态 */
const FALLBACK: AppState = { manage: initialManageState(), deployments: [], requests: [] }

function ensure(appId: string): AppState {
  if (!appId) return FALLBACK
  let current = store[appId]
  if (!current) {
    current = { manage: initialManageState(), deployments: [], requests: [] }
    store[appId] = current
  }
  return current
}

/** 同步读取（事件回调里用） */
export function getAppState(appId: string): AppState {
  return ensure(appId)
}

/** 响应式读取：直接返回 reactive 对象，模板里无需 `.value` */
export function useAppState(appId: string): AppState {
  return ensure(appId)
}

function update(appId: string, patch: Partial<AppState>) {
  const current = ensure(appId)
  Object.assign(current, patch)
}

export function setManageState(appId: string, manage: ManageState) {
  update(appId, { manage })
}

export function setDeployments(appId: string, deployments: Deployment[]) {
  update(appId, { deployments })
}

export function setRequests(appId: string, requests: ReleaseRequest[]) {
  update(appId, { requests })
}

/** 测试/正式部署一次改动往往同时动到申请状态，合并成一次赋值 */
export function setRelease(appId: string, next: Partial<Pick<AppState, 'deployments' | 'requests'>>) {
  update(appId, next)
}
