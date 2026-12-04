import { useRef, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import ThemeSwitch from '../components/ThemeSwitch'
import { Menu } from '../components/ds'
import Icon from '../低代码平台/icons'
import { ACCOUNTS, APPS, type ProtoApp } from './data'
import AppManagePage from './pages/AppManagePage'
import DesignPage from './pages/DesignPage'
import RuntimePage from './pages/RuntimePage'
import PendingPage from './pages/PendingPage'
import './styles/studio.css'

/**
 * 外壳按原型 `01-应用管理.html` 的 .platform-shell 还原：
 * 左侧 workspace 切换 + 应用工作空间导航 + 底部帮助与账号；
 * 顶部沿用中台规范的黑底标题栏与中台 LOGO。
 */
export default function StudioApp() {
  const { pathname } = useLocation()
  const [account, setAccount] = useState(ACCOUNTS[0])
  const [helpOpen, setHelpOpen] = useState(false)
  const [apps, setApps] = useState<ProtoApp[]>(APPS)
  const accountRef = useRef<HTMLDetailsElement>(null)

  const isDesign = pathname.startsWith('/design')

  return (
    <div className="st-shell">
      <header className="topbar">
        <span className="brand">
          <span className="brand-logo" aria-hidden="true">
            <BrandLogo size={40} />
          </span>
          <span className="brand-name">交通帮中台</span>
        </span>
        <span className="st-topbar-module">低代码平台</span>
        <div className="topbar-right">
          <ThemeSwitch />
          <details className="st-topbar-account" ref={accountRef}>
            <summary>
              <span className="st-account-avatar">{account.avatar}</span>
              <span className="st-topbar-account-text">
                <strong>{account.name}</strong>
                <small>{account.role}</small>
              </span>
              <Icon name="chevron-down" size={14} className="st-account-caret" />
            </summary>
            <div className="st-account-menu">
              <div className="st-account-caption">切换当前账号</div>
              {ACCOUNTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={item.id === account.id ? 'is-active' : ''}
                  onClick={() => {
                    setAccount(item)
                    accountRef.current?.removeAttribute('open')
                  }}
                >
                  <span className="st-account-avatar">{item.avatar}</span>
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.role}</small>
                  </span>
                  {item.id === account.id && <Icon name="check" size={14} />}
                </button>
              ))}
            </div>
          </details>
        </div>
      </header>

      <div className="st-body">
        <aside className="st-side">
          <button type="button" className="st-workspace">
            <span className="st-workspace-glyph">产</span>
            <span className="st-workspace-text">
              <strong>产研工作空间</strong>
              <small>企业应用交付</small>
            </span>
            <Icon name="chevrons" size={14} />
          </button>

          <div className="st-side-caption">应用工作空间</div>

          <Menu
            className="st-nav"
            variant="icon"
            size="sm"
            items={[
              { key: 'apps', label: '应用管理', href: '#/apps', icon: 'grid', badge: apps.length },
              { key: 'design', label: '应用设计', href: '#/design', icon: 'edit' },
            ]}
            activeKey={isDesign ? 'design' : 'apps'}
            ariaLabel="低代码平台主导航"
          />

          <div className="st-side-bottom">
            <p className="st-side-note">所有应用 · 统一管理</p>
            <button type="button" className="st-side-help" onClick={() => setHelpOpen((open) => !open)}>
              <Icon name="help" />
              使用帮助
            </button>
          </div>
        </aside>

        <main className="st-main">
          <header className="st-header">
            <div className="st-breadcrumb">
              <span>工作空间</span>
              <span>/</span>
              <b>{isDesign ? '应用设计' : '应用管理'}</b>
            </div>
          </header>

          <div className="st-content">
            <Routes>
              <Route index element={<Navigate to="/apps" replace />} />
              <Route
                path="/apps"
                element={
                  <AppManagePage
                    account={account.name}
                    apps={apps}
                    onAppCreated={(app) => setApps((prev) => [app, ...prev])}
                    onHelp={() => setHelpOpen(true)}
                  />
                }
              />
              {/* 原型「应用设计」= 同一套应用卡片 + 设计语语文案，点卡片进入该应用的设计工作区 */}
              <Route
                path="/design"
                element={
                  <AppManagePage
                    variant="design"
                    account={account.name}
                    apps={apps}
                    onAppCreated={(app) => setApps((prev) => [app, ...prev])}
                    onHelp={() => setHelpOpen(true)}
                  />
                }
              />
              <Route path="/design/:tab" element={<DesignPage account={account.name} />} />
              <Route path="/runtime" element={<RuntimePage />} />
              <Route path="/screen" element={<PendingPage entry="大屏展示" file="大屏展示.html" />} />
              <Route path="/portal" element={<PendingPage entry="应用门户预览" file="应用门户预览.html" />} />
            </Routes>
          </div>

          <footer className="st-footer">
            <span>低代码平台 · 按原型 10 个入口重构，视觉遵循交通帮中台设计规范</span>
            <span>当前账号 {account.name} · {account.role}</span>
          </footer>
        </main>
      </div>

      {helpOpen && (
        <div className="st-help" role="dialog" aria-label="使用帮助">
          <div className="st-help-mask" onClick={() => setHelpOpen(false)} />
          <div className="mdl st-help-panel">
            <div className="mdl-head">
              <h2 className="mdl-title">低代码平台使用帮助</h2>
              <button type="button" className="mdl-close" onClick={() => setHelpOpen(false)} aria-label="关闭">
                <Icon name="x" size={16} strokeWidth={2.4} />
              </button>
            </div>
            <div className="mdl-body">
              <ul className="st-help-list">
                <li>应用管理：查看全部应用、按来源与状态筛选，创建或从 Excel 导入应用。</li>
                <li>应用设计：进入单个应用的页面 / 数据模型 / 流程 / 配置 / 发布。</li>
                <li>企业应用：以企业身份运行已发布的应用。</li>
                <li>大屏展示与应用门户：交付端的两种呈现形态。</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
