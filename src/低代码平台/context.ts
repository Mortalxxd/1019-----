import { createContext, useContext } from 'react'
import type { MarketItem } from './data'
import type { MarketState } from './market'
import type { LcApp } from './types'

export interface LowCodeOperator {
  id: string
  name: string
  title: string
  role: string
  system: boolean
  tenants: string[]
  departmentId: string
}

export interface LowCodeContextValue {
  apps: LcApp[]
  operator: LowCodeOperator
  draft: LcApp | null
  dirty: boolean
  addApp: (app: LcApp) => void
  updateApp: (appId: string, updater: (app: LcApp) => LcApp) => void
  removeApp: (appId: string) => void
  installMarket: (item: MarketItem, enterpriseId?: string, options?: { silent?: boolean }) => void
  installedMarketIds: string[]
  market: MarketState
  updateMarket: (updater: (state: MarketState) => MarketState) => void
  canCreate: boolean
  canDesign: (app: LcApp) => boolean
  canManage: (app: LcApp) => boolean
  beginDraft: (app: LcApp) => void
  saveDraft: () => boolean
  discardDraft: () => void
  switchOperator: (operatorId: string) => boolean
}

export const LowCodeContext = createContext<LowCodeContextValue | null>(null)

export function useLowCode(): LowCodeContextValue {
  const context = useContext(LowCodeContext)
  if (!context) throw new Error('useLowCode 必须在低代码平台外壳内使用')
  return context
}
