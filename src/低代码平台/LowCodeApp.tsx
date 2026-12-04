import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../components/ds'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import ThemeSwitch from '../components/ThemeSwitch'
import TopbarNav, { PLATFORM_ITEMS } from '../components/TopbarNav'
import { useToast } from '../components/Toast'
import { LowCodeContext, type LowCodeContextValue } from './context'
import { MARKET_ITEMS, SEED_APPS, STAFF, TENANTS, createAppFromMarket, type MarketItem } from './data'
import { SEED_MARKET, normalizeMarket, type MarketState } from './market'
import Icon from './icons'
import type { LcApp } from './types'
import AppManagePage from './pages/AppManagePage'
import AppMarketPage from './pages/AppMarketPage'
import { Modal } from './ui'
import './styles/lowcode.css'
import './styles/api-tab.css'
import './styles/settings-tab.css'

const NAV = [
  { id: 'manage', name: '应用管理', icon: 'grid', path: '/lowcode' },
  { id: 'design', name: '应用设计', icon: 'edit', path: '/lowcode/design' },
  { id: 'market', name: '应用市场', icon: 'market', path: '/lowcode/market' },
]

const STORAGE_KEY = 'jtb-lowcode-workspace-v2'

interface StoredWorkspace {
  apps: LcApp[]
  operatorId: string
  installedMarketIds: string[]
  market?: MarketState
}

function cloneApp(app: LcApp): LcApp {
  return JSON.parse(JSON.stringify(app)) as LcApp
}

function readStoredWorkspace(): StoredWorkspace | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredWorkspace
    if (!Array.isArray(parsed.apps) || parsed.apps.length === 0) return null
    if (!parsed.apps.every((app) => Array.isArray(app.instances) && Array.isArray(app.pages))) return null
    return { ...parsed, market: normalizeMarket(parsed.market) }
  } catch {
    return null
  }
}

export default function LowCodeApp({ standalone = false }: { standalone?: boolean }) {
  const [storedWorkspace] = useState(() => readStoredWorkspace())
  const [apps, setApps] = useState<LcApp[]>(() => storedWorkspace?.apps ?? SEED_APPS)
  const [helpOpen, setHelpOpen] = useState(false)
  const accountRef = useRef<HTMLDetailsElement>(null)
  const [operatorId, setOperatorId] = useState(storedWorkspace?.operatorId ?? STAFF[0].id)
  const [draft, setDraft] = useState<LcApp | null>(null)
  const [dirty, setDirty] = useState(false)
  const [installedMarketIds, setInstalledMarketIds] = useState<string[]>(
    () => storedWorkspace?.installedMarketIds ?? [],
  )
  const [market, setMarket] = useState<MarketState>(() => storedWorkspace?.market ?? SEED_MARKET)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const operator = STAFF.find((item) => item.id === operatorId) ?? STAFF[0]

  useEffect(() => {
    const closeOnOutside = (event: PointerEvent) => {
      const details = accountRef.current
      if (details?.open && !details.contains(event.target as Node)) details.open = false
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') accountRef.current?.removeAttribute('open')
    }
    document.addEventListener('pointerdown', closeOnOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ apps, operatorId, installedMarketIds, market }))
    } catch {
      /* 隐私模式或存储已满时忽略，原型仍在当前会话内可用 */
    }
  }, [apps, operatorId, installedMarketIds, market])

  const addApp = useCallback((app: LcApp) => {
    setApps((previous) => [app, ...previous])
  }, [])

  const updateApp = useCallback((appId: string, updater: (app: LcApp) => LcApp) => {
    if (draft?.id === appId) {
      setDraft((previous) => (previous ? updater(previous) : previous))
      setDirty(true)
      return
    }
    setApps((previous) => previous.map((app) => (app.id === appId ? updater(app) : app)))
  }, [draft?.id])

  const removeApp = useCallback((appId: string) => {
    setApps((previous) => previous.filter((app) => app.id !== appId))
    setDraft((previous) => (previous?.id === appId ? null : previous))
    setDirty(false)
  }, [])

  const updateMarket = useCallback((updater: (state: MarketState) => MarketState) => {
    setMarket((previous) => updater(previous))
  }, [])

  const canCreate = operator.id === 'lin' || operator.id === 'release'
  const canDesign = useCallback(
    (app: LcApp) => Boolean(app.governance?.admins?.includes(operator.id)),
    [operator.id],
  )
  const canManage = useCallback(
    (app: LcApp) => operator.system || canDesign(app),
    [operator.system, canDesign],
  )

  const beginDraft = useCallback((app: LcApp) => {
    setDraft(cloneApp(app))
    setDirty(false)
  }, [])

  const saveDraft = useCallback(() => {
    if (!draft) return false
    if (!draft.name.trim()) {
      showToast('请填写应用名称', 'error')
      return false
    }
    if (!canDesign(draft)) {
      showToast('当前账号不是此应用的应用管理员，不能保存设计', 'error')
      return false
    }
    const saved: LcApp = {
      ...cloneApp(draft),
      revision: (draft.revision || 0) + 1,
      updated: new Date().toISOString().slice(0, 10),
    }
    setApps((previous) => previous.map((app) => (app.id === saved.id ? saved : app)))
    setDraft(cloneApp(saved))
    setDirty(false)
    showToast('应用草稿已保存')
    return true
  }, [draft, canDesign, showToast])

  const discardDraft = useCallback(() => {
    setDraft(null)
    setDirty(false)
  }, [])

  const switchOperator = useCallback((nextId: string) => {
    if (dirty && draft) {
      showToast('请先保存或放弃当前草稿，再切换账号', 'error')
      return false
    }
    const next = STAFF.find((item) => item.id === nextId)
    if (!next) return false
    setOperatorId(next.id)
    setDraft(null)
    setDirty(false)
    window.dispatchEvent(new CustomEvent('jtb-lowcode-account-changed'))
    return true
  }, [dirty, draft, showToast])

  const installMarket = useCallback(
    (item: MarketItem, enterpriseId = operator.tenants[0] ?? 'qinghe', options?: { silent?: boolean }) => {
      if (installedMarketIds.includes(item.id)) {
        showToast('该应用已在工作空间中', 'error')
        return
      }
      if (!operator.tenants.includes(enterpriseId)) {
        showToast('当前账号没有目标企业资格，不能安装到此企业', 'error')
        return
      }
      const app = createAppFromMarket(item)
      const tenant = TENANTS.find((entry) => entry.id === enterpriseId)
      app.instances = [{
        id: `${app.id}:${enterpriseId}`,
        enterpriseId,
        enterprise: tenant?.name ?? enterpriseId,
        name: `${item.name} · ${tenant?.name ?? enterpriseId}`,
        version: item.version,
        state: '待配置',
        source: '应用市场',
        extra: '安装版本尚未正式部署，请完成设计、测试与发布',
      }]
      addApp(app)
      setInstalledMarketIds((previous) => [...previous, item.id])
      if (options?.silent) return
      showToast(`已安装「${item.name}」，企业实例待配置，可在应用设计中继续配置`)
      navigate(`/lowcode/design?design=${app.id}`)
    },
    [addApp, installedMarketIds, navigate, operator.tenants, showToast],
  )

  const contextValue = useMemo<LowCodeContextValue>(
    () => ({
      apps,
      operator,
      draft,
      dirty,
      addApp,
      updateApp,
      removeApp,
      installMarket,
      installedMarketIds,
      market,
      updateMarket,
      canCreate,
      canDesign,
      canManage,
      beginDraft,
      saveDraft,
      discardDraft,
      switchOperator,
    }),
    [apps, operator, draft, dirty, addApp, updateApp, removeApp, installMarket, installedMarketIds, market, updateMarket, canCreate, canDesign, canManage, beginDraft, saveDraft, discardDraft, switchOperator],
  )

  const navActive = pathname === '/lowcode/market' ? 'market' : pathname === '/lowcode/design' ? 'design' : 'manage'

  return (
    <LowCodeContext.Provider value={contextValue}>
      <div className="app-shell lc-shell">
        <header className="topbar">
          {standalone ? (
            <span className="brand">
              <span className="brand-logo" aria-hidden="true">
                <BrandLogo size={40} />
              </span>
              <span className="brand-name">交通帮中台</span>
            </span>
          ) : (
            <Link to="/" className="brand" aria-label="返回交通帮中台设计规范">
              <span className="brand-logo" aria-hidden="true">
                <BrandLogo size={40} />
              </span>
              <span className="brand-name">交通帮中台</span>
            </Link>
          )}
          {standalone ? (
            <span className="lc-topbar-current">{NAV.find((item) => item.id === navActive)?.name}</span>
          ) : (
            <TopbarNav items={PLATFORM_ITEMS} />
          )}
          <div className="topbar-right">
            <span className="lc-topbar-version">应用工作空间 v1.47</span>
            <ThemeSwitch />
            <details className="lc-topbar-account" ref={accountRef}>
              <summary aria-label="当前账号与切换">
                <span className="lc-topbar-avatar">{operator.name.slice(0, 1)}</span>
                <span className="lc-topbar-account-text">
                  <strong>{operator.name}</strong>
                  <small>{operator.title}</small>
                </span>
                <Icon name="chevrons" size={13} />
              </summary>
              <div className="lc-topbar-account-menu">
                <div className="lc-topbar-account-caption">切换当前账号</div>
                {STAFF.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    className={user.id === operator.id ? 'is-active' : ''}
                    onClick={(event) => {
                      if (switchOperator(user.id)) event.currentTarget.closest('details')?.removeAttribute('open')
                    }}
                  >
                    <span className="lc-topbar-account-avatar">{user.name.slice(0, 1)}</span>
                    <span>
                      <strong>{user.name}</strong>
                      <small>{user.title} · {user.role}</small>
                    </span>
                    {user.id === operator.id && <Icon name="check" size={14} />}
                  </button>
                ))}
              </div>
            </details>
          </div>
        </header>

        <div className="app-body">
          <aside className="sidebar lc-sidebar">
            <div className="lc-workspace">
              <span className="lc-workspace-glyph">产</span>
              <div>
                <strong>产研工作空间</strong>
                <small>企业应用交付</small>
              </div>
              <Icon name="chevrons" size={13} />
            </div>

            <div className="lc-side-caption">应用工作空间</div>
            <nav className="sidebar-nav" aria-label="低代码平台主导航">
              {NAV.map((item) => (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`nav-item${navActive === item.id ? ' is-active' : ''}`}
                >
                  <span className="lc-nav-icon">
                    <Icon name={item.icon} />
                  </span>
                  <span>{item.name}</span>
                  {item.id === 'manage' && <span className="lc-nav-count">{apps.length}</span>}
                </Link>
              ))}
            </nav>

            <div className="lc-side-bottom">
              <button type="button" className="lc-side-help" onClick={() => setHelpOpen(true)}>
                <Icon name="help" />
                使用帮助
              </button>
            </div>
          </aside>

          <main className="main lc-main">
            <Routes>
              <Route index element={<AppManagePage />} />
              <Route path="design" element={<AppManagePage mode="design" />} />
              <Route path="market" element={<AppMarketPage />} />
              <Route path="*" element={<Navigate to="/lowcode" replace />} />
            </Routes>
          </main>
        </div>
      </div>

      <Modal
        open={helpOpen}
        title="低代码平台使用帮助"
        description="本平台按交通帮中台设计规范还原，颜色、字体、尺寸、边框与阴影全部引用同一套语义变量。"
        onClose={() => setHelpOpen(false)}
        width="md"
        footer={
          <Button type="button" variant="primary" onClick={() => setHelpOpen(false)}>
            我知道了
          </Button>
        }
      >
        <ul className="lc-help-list">
          <li>应用管理：创建空白应用、从 Excel 创建，或安装应用市场模板。</li>
          <li>应用设计：集中查看有设计权限的应用，选择应用进入专属设计空间。</li>
          <li>设计空间：在页面管理中打开页面，进入表单设计与流程设计。</li>
          <li>表单设计：从左侧组件库点击或拖入画布，选中后在右栏修改属性与高级配置。</li>
          <li>流程设计：点击加号添加审批、条件、并行、抄送节点，右侧配置节点角色和字段权限。</li>
          <li>应用发布：保存页面后发布新的测试版本，运行才会消费本轮修改。</li>
          <li>设计规范同步：修改中台 global.css 或组件样式后，本平台自动跟随，无需另设皮肤。</li>
        </ul>
        <div className="lc-help-note">
          <Icon name="info" />
          当前工作空间共有 {apps.length} 个应用、{MARKET_ITEMS.length} 个市场模板。
        </div>
      </Modal>
    </LowCodeContext.Provider>
  )
}
