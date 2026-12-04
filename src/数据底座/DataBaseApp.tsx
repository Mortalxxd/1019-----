import { useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import ThemeSwitch from '../components/ThemeSwitch'
import TopbarNav, { PLATFORM_ITEMS } from '../components/TopbarNav'
import Icon from '../icons'
import { DataBaseProvider, useDataBase } from './context'
import { OPERATORS, WORKSPACE_NAME } from './data'
import AccessPage from './pages/AccessPage'
import CascadePage from './pages/CascadePage'
import DataIntegrationPage from './pages/DataIntegrationPage'
import DataSourcePage from './pages/DataSourcePage'
import DatasetPage from './pages/DatasetPage'
import DataWorkbenchPage from './pages/DataWorkbenchPage'
import QualityPage from './pages/QualityPage'
import SemanticPage from './pages/SemanticPage'
import ServicePage from './pages/ServicePage'
import '../低代码平台/styles/lowcode.css'
import './styles/data.css'

const NAV = [
  { key: 'workbench', name: '数据工作台', path: '/data' },
  { key: 'sources', name: '数据源管理', path: '/data/sources' },
  { key: 'integration', name: '数据集成', path: '/data/integration' },
  { key: 'datasets', name: '标准数据集', path: '/data/datasets' },
  { key: 'semantic', name: '语义与指标', path: '/data/semantic' },
  { key: 'services', name: '数据开放服务', path: '/data/services' },
  { key: 'cascade', name: '数据级联', path: '/data/cascade' },
  { key: 'access', name: '数据接入', path: '/data/access' },
  { key: 'quality', name: '数据质量', path: '/data/quality' },
]

function DataBaseShell() {
  const { operator, switchOperator } = useDataBase()
  const { pathname } = useLocation()
  const [accountOpen, setAccountOpen] = useState(false)
  const active = NAV.find((item) => item.path === pathname)?.key ?? 'workbench'

  return (
    <div className="app-shell db-shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="返回交通帮中台设计规范">
          <span className="brand-logo" aria-hidden="true">
            <BrandLogo size={40} />
          </span>
          <span className="brand-name">交通帮中台</span>
        </Link>
        <TopbarNav items={PLATFORM_ITEMS} />
        <div className="topbar-right">
          <span className="lc-topbar-version">数据底座 v1.74</span>
          <ThemeSwitch />
          <details className="lc-topbar-account" open={accountOpen} onToggle={(event) => setAccountOpen(event.currentTarget.open)}>
            <summary aria-label="当前账号与切换">
              <span className="lc-topbar-avatar">{operator.name.slice(0, 1)}</span>
              <span className="lc-topbar-account-text">
                <strong>{operator.name}</strong>
                <small>{operator.role}</small>
              </span>
              <Icon name="chevrons" size={13} />
            </summary>
            <div className="lc-topbar-account-menu">
              <div className="lc-topbar-account-caption">切换当前账号</div>
              {OPERATORS.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  className={user.id === operator.id ? 'is-active' : ''}
                  onClick={() => {
                    switchOperator(user.id)
                    setAccountOpen(false)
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
        <aside className="sidebar db-sidebar">
          <div className="db-side-caption">数据底座</div>
          <nav className="sidebar-nav" aria-label="数据底座主导航">
            {NAV.map((item) => (
              <Link key={item.key} to={item.path} className={`nav-item db-nav-item${active === item.key ? ' is-active' : ''}`}>
                {item.name}
              </Link>
            ))}
          </nav>
          <div className="db-side-foot">
            <small>{WORKSPACE_NAME}</small>
            <small>数据管理工作空间</small>
          </div>
        </aside>

        <main className="main db-main">
          <Routes>
            <Route index element={<DataWorkbenchPage />} />
            <Route path="sources" element={<DataSourcePage />} />
            <Route path="integration" element={<DataIntegrationPage />} />
            <Route path="datasets" element={<DatasetPage />} />
            <Route path="semantic" element={<SemanticPage />} />
            <Route path="services" element={<ServicePage />} />
            <Route path="cascade" element={<CascadePage />} />
            <Route path="access" element={<AccessPage />} />
            <Route path="quality" element={<QualityPage />} />
            <Route path="*" element={<Navigate to="/data" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default function DataBaseApp() {
  return (
    <DataBaseProvider>
      <DataBaseShell />
    </DataBaseProvider>
  )
}
