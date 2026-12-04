/**
 * 低代码平台演示的状态中枢。
 *
 * 应用管理里的授权、应用发布里的部署与申请、访问与体验里的入口，原本分散在各页面的
 * `useState` 里，互相读不到。原型里这些是同一份应用治理数据（`LCGovernance` /
 * `LCEnvironment`），保存后其他面板立即生效。这里用一个模块级 store + `useSyncExternalStore`
 * 把它们收敛到一处，刷新页面即回到初始状态（不落盘，避免演示数据被写脏）。
 */

import { useSyncExternalStore } from 'react'
import { initialManageState, type ManageState } from './appManageData'
import type { Deployment, ReleaseRequest } from './releaseData'

export interface AppState {
  manage: ManageState
  deployments: Deployment[]
  requests: ReleaseRequest[]
}

const listeners = new Set<() => void>()
let store: Record<string, AppState> = {}

/** 没有目标应用时给一个稳定空态，避免在 hooks 里条件调用 */
const FALLBACK: AppState = { manage: initialManageState(), deployments: [], requests: [] }

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const emit = () => listeners.forEach((listener) => listener())

function ensure(appId: string): AppState {
  if (!appId) return FALLBACK
  let current = store[appId]
  if (!current) {
    current = { manage: initialManageState(), deployments: [], requests: [] }
    store = { ...store, [appId]: current }
  }
  return current
}

/** 同步读取（事件回调里用，不要在渲染期改状态） */
export function getAppState(appId: string): AppState {
  return ensure(appId)
}

export function useAppState(appId: string): AppState {
  return useSyncExternalStore(
    subscribe,
    () => ensure(appId),
    () => ensure(appId),
  )
}

function update(appId: string, patch: Partial<AppState>) {
  const current = ensure(appId)
  store = { ...store, [appId]: { ...current, ...patch } }
  emit()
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

/** 测试/正式部署一次改动往往同时动到申请状态，合并成一次通知避免两次重渲染 */
export function setRelease(appId: string, next: Partial<Pick<AppState, 'deployments' | 'requests'>>) {
  update(appId, next)
}
