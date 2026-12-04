import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DATA_SEED } from './seed/dataSeed'
import { IAM_SEED } from './seed/iamSeed'
import type {
  ApiService,
  Catalog,
  CascadeState,
  IamState,
  IntegrationTask,
  QualityState,
  Semantic,
  Source,
  TableRelation,
} from './types'

const STORAGE_KEY = 'dp:state:v3'

export interface DataNamespaces {
  tasks: IntegrationTask[]
  sources: Source[]
  catalog: Catalog
  semantic: Semantic
  services: { APIS: ApiService[] }
  quality: QualityState
  cascade: CascadeState
  tableRelations157: TableRelation[]
  sourceDirectory158: Record<string, { objects: Source['objects'] }>
  semanticReleases: unknown
  predicates: unknown
  audit: Array<Record<string, unknown>>
}

export interface AppState extends DataNamespaces {
  iam: IamState
}

function seedState(): AppState {
  const seed = DATA_SEED as unknown as DataNamespaces
  const iam = IAM_SEED as unknown as IamState
  return {
    tasks: seed.tasks,
    sources: seed.sources,
    catalog: seed.catalog,
    semantic: seed.semantic,
    services: seed.services,
    quality: seed.quality,
    cascade: seed.cascade,
    tableRelations157: seed.tableRelations157,
    sourceDirectory158: seed.sourceDirectory158,
    semanticReleases: seed.semanticReleases,
    predicates: seed.predicates,
    audit: seed.audit ?? [],
    iam,
  }
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>
      if (parsed && parsed.catalog && parsed.sources) return { ...seedState(), ...parsed }
    }
  } catch {
    /* 本地状态损坏时回落到初始态，不阻塞进入 */
  }
  return seedState()
}

interface DataContextValue {
  state: AppState
  patch: <K extends keyof AppState>(key: K, next: AppState[K] | ((prev: AppState[K]) => AppState[K])) => void
  update: (updater: (draft: AppState) => AppState) => void
  reset: () => void
  audit: (action: string, target: string, detail?: unknown) => void
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      } catch {
        /* 容量超限时放弃持久化，页面仍可继续使用 */
      }
    }, 200)
    return () => window.clearTimeout(timer)
  }, [state])

  const patch = useCallback<DataContextValue['patch']>((key, next) => {
    setState((prev) => ({
      ...prev,
      [key]: typeof next === 'function' ? (next as (p: AppState[typeof key]) => AppState[typeof key])(prev[key]) : next,
    }))
  }, [])

  const update = useCallback((updater: (draft: AppState) => AppState) => setState((prev) => updater(prev)), [])

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* 忽略 */
    }
    setState(seedState())
  }, [])

  const audit = useCallback<DataContextValue['audit']>((action, target, detail) => {
    setState((prev) => ({
      ...prev,
      audit: [
        ...prev.audit,
        { at: new Date().toISOString(), action, target, detail: detail ?? null },
      ].slice(-300),
    }))
  }, [])

  const value = useMemo<DataContextValue>(() => ({ state, patch, update, reset, audit }), [state, patch, update, reset, audit])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData 必须在 DataProvider 内使用')
  return ctx
}

export function useCatalog() {
  return useData().state.catalog
}
