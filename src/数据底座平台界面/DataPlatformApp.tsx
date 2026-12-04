import { useMemo, useRef, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import ThemeSwitch from '../components/ThemeSwitch'
import { Button, Dropdown, Menu } from '../components/ds'
import type { MenuItem } from '../components/ds'
import Icon from './icons'
import { useData } from './data/store'
import WorkbenchPage from './pages/data/WorkbenchPage'
import SourcePage from './pages/data/SourcePage'
import IntegrationPage from './pages/data/IntegrationPage'
import FlowEditorPage from './pages/data/FlowEditorPage'
import DatasetPage from './pages/data/DatasetPage'
import QualityPage from './pages/data/QualityPage'
import SemanticPage from './pages/data/SemanticPage'
import ServicePage from './pages/data/ServicePage'
import CascadePage from './pages/data/CascadePage'
import IamMePage from './pages/iam/IamMePage'
import IamUsersPage from './pages/iam/IamUsersPage'
import IamOrgPage from './pages/iam/IamOrgPage'
import IamPostsPage from './pages/iam/IamPostsPage'
import IamGroupsPage from './pages/iam/IamGroupsPage'
import IamRolesPage from './pages/iam/IamRolesPage'
import IamFeaturePermsPage from './pages/iam/IamFeaturePermsPage'
import IamDataPermsPage from './pages/iam/IamDataPermsPage'
import IamEffectivePage from './pages/iam/IamEffectivePage'
import IamAppsPage from './pages/iam/IamAppsPage'
import IamIdentityTypesPage from './pages/iam/IamIdentityTypesPage'
import IamSessionPage from './pages/iam/IamSessionPage'
import IamAuditPage from './pages/iam/IamAuditPage'

type NavItem = { to: string; label: string; icon: string; match?: string }
type NavGroup = { caption?: string; items: NavItem[] }

const DATA_NAV: NavGroup[] = [
  { items: [{ to: '/data/workbench', label: '数据工作台', icon: 'layout-grid' }] },
  { caption: '数据接入', items: [{ to: '/data/sources', label: '数据源管理', icon: 'database' }] },
  {
    caption: '加工治理',
    items: [
      { to: '/data/integration', label: '数据集成', icon: 'workflow', match: '/data/integration' },
      { to: '/data/datasets', label: '标准数据集', icon: 'table' },
      { to: '/data/quality', label: '数据质量', icon: 'shield-check' },
      { to: '/data/semantic', label: '语义模型与指标', icon: 'sitemap' },
    ],
  },
  {
    caption: '服务交换',
    items: [
      { to: '/data/services', label: '数据服务', icon: 'api' },
      { to: '/data/cascade', label: '数据级联', icon: 'arrows-split' },
    ],
  },
]

const IAM_NAV: NavGroup[] = [
  { items: [{ to: '/iam/me', label: '我的身份', icon: 'id-badge' }] },
  {
    caption: '账号与组织',
    items: [
      { to: '/iam/users', label: '用户管理', icon: 'users' },
      { to: '/iam/org', label: '组织管理', icon: 'building' },
      { to: '/iam/posts', label: '岗位管理', icon: 'briefcase' },
      { to: '/iam/groups', label: '用户组', icon: 'users' },
    ],
  },
  {
    caption: '权限与应用',
    items: [
      { to: '/iam/roles', label: '角色管理', icon: 'shield' },
      { to: '/iam/feature-perms', label: '功能与菜单权限', icon: 'list' },
      { to: '/iam/data-perms', label: '业务数据权限', icon: 'lock' },
      { to: '/iam/effective', label: '有效权限', icon: 'user-shield' },
      { to: '/iam/apps', label: '应用权限管理', icon: 'apps' },
      { to: '/iam/identity-types', label: '身份类型管理', icon: 'id' },
    ],
  },
  {
    caption: '安全',
    items: [
      { to: '/iam/session', label: '登录与会话策略', icon: 'key' },
      { to: '/iam/audit', label: '审计日志', icon: 'file-text' },
    ],
  },
]

export default function DataPlatformApp() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { state, patch, reset } = useData()
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)

  const isIam = pathname.startsWith('/iam')
  const nav = isIam ? IAM_NAV : DATA_NAV
  const moduleName = isIam ? '统一身份认证' : '数据底座'

  // 目录选中项：显式给了 match 的按前缀算（明细分页也保持选中），否则按路径相等
  const activeKey =
    nav
      .flatMap((group) => group.items)
      .find((item) =>
        item.match ? pathname.startsWith(item.match) : pathname === item.to || pathname.startsWith(`${item.to}/`),
      )?.to ?? ''

  const currentAccount = useMemo(() => {
    const ctx = state.iam.context
    return state.iam.accounts.find((a) => a.id === ctx.accountId) ?? state.iam.accounts[0]
  }, [state.iam])

  const currentMember = useMemo(
    () => state.iam.members.find((m) => m.id === state.iam.context.memberId),
    [state.iam],
  )

  const switchAccount = (accountId: string) => {
    const member = state.iam.members.find((m) => m.accountId === accountId)
    if (!member) return
    patch('iam', {
      ...state.iam,
      context: { ...state.iam.context, accountId, memberId: member.id, tenantId: member.tenantId },
    })
    setAccountOpen(false)
    navigate(isIam ? '/iam/me' : '/data/workbench')
  }

  return (
    <div className="app-shell dp-shell">
      <header className="topbar">
        <span className="brand">
          <span className="brand-logo" aria-hidden="true">
            <BrandLogo size={40} />
          </span>
          <span className="brand-name">交通帮中台</span>
        </span>

        <nav className="topbar-nav" aria-label="平台入口">
          <NavLink to="/iam/me" className={() => `topbar-nav-item${isIam ? ' is-active' : ''}`}>
            统一身份认证
          </NavLink>
          <NavLink to="/data/workbench" className={() => `topbar-nav-item${isIam ? '' : ' is-active'}`}>
            数据底座
          </NavLink>
        </nav>

        <div className="topbar-right">
          <ThemeSwitch />
          <div className="dp-account" ref={accountRef}>
            <button
              type="button"
              className="dp-account-trigger"
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen((open) => !open)}
            >
              <span className="dp-account-avatar">{currentAccount?.name.slice(0, 1) ?? '管'}</span>
              <span className="dp-account-name">{currentAccount?.name ?? '管理员'}</span>
              <Icon name="chevrons" size={14} />
            </button>
            {accountOpen ? (
              <div className="dp-account-menu" role="menu">
                <div className="dp-account-caption">切换身份（合成账号）</div>
                {state.iam.accounts.slice(0, 8).map((account) => {
                  const member = state.iam.members.find((m) => m.accountId === account.id)
                  const org = state.iam.orgs.find((o) => o.id === member?.orgId)
                  return (
                    <button
                      key={account.id}
                      type="button"
                      className={account.id === currentAccount?.id ? 'is-active' : ''}
                      onClick={() => switchAccount(account.id)}
                    >
                      <span className="dp-account-avatar">{account.name.slice(0, 1)}</span>
                      <span className="dp-account-meta">
                        <strong>{account.name}</strong>
                        <small>{org?.name ?? '—'}</small>
                      </span>
                      {account.id === currentAccount?.id ? <Icon name="check" size={14} /> : null}
                    </button>
                  )
                })}
                <div className="dp-account-foot">
                  <Button
                    size="small"
                    onClick={() => {
                      reset()
                      setAccountOpen(false)
                    }}
                  >
                    复位本地演示数据
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <div className="app-body">
        <aside className="sidebar dp-side" aria-label={`${moduleName}导航`}>
          <div className="dp-side-caption">{moduleName}</div>
          <Menu
            className="dp-side-menu"
            variant="icon"
            size="sm"
            items={nav.flatMap((group, index) => [
              ...(group.caption
                ? [{ key: `group-${index}`, label: group.caption, group: true } as MenuItem]
                : []),
              ...group.items.map((item) => ({
                key: item.to,
                label: item.label,
                icon: item.icon,
                href: `#${item.to}`,
              })),
            ])}
            activeKey={activeKey}
            ariaLabel={`${moduleName}导航`}
          />
          <div className="dp-side-foot">
            <span>当前成员</span>
            <strong>{currentMember?.post ?? currentAccount?.name ?? '—'}</strong>
          </div>
        </aside>

        <main className="main">
          <div className="content dp-content">
            <Routes>
              <Route path="/" element={<Navigate to="/data/workbench" replace />} />
              <Route path="/data" element={<Navigate to="/data/workbench" replace />} />
              <Route path="/data/workbench" element={<WorkbenchPage />} />
              <Route path="/data/sources" element={<SourcePage />} />
              <Route path="/data/integration" element={<IntegrationPage />} />
              <Route path="/data/integration/:jobId" element={<FlowEditorPage />} />
              <Route path="/data/datasets" element={<DatasetPage />} />
              <Route path="/data/quality" element={<QualityPage />} />
              <Route path="/data/semantic" element={<SemanticPage />} />
              <Route path="/data/services" element={<ServicePage />} />
              <Route path="/data/cascade" element={<CascadePage />} />
              <Route path="/iam" element={<Navigate to="/iam/me" replace />} />
              <Route path="/iam/me" element={<IamMePage />} />
              <Route path="/iam/users" element={<IamUsersPage />} />
              <Route path="/iam/org" element={<IamOrgPage />} />
              <Route path="/iam/posts" element={<IamPostsPage />} />
              <Route path="/iam/groups" element={<IamGroupsPage />} />
              <Route path="/iam/roles" element={<IamRolesPage />} />
              <Route path="/iam/feature-perms" element={<IamFeaturePermsPage />} />
              <Route path="/iam/data-perms" element={<IamDataPermsPage />} />
              <Route path="/iam/effective" element={<IamEffectivePage />} />
              <Route path="/iam/apps" element={<IamAppsPage />} />
              <Route path="/iam/identity-types" element={<IamIdentityTypesPage />} />
              <Route path="/iam/session" element={<IamSessionPage />} />
              <Route path="/iam/audit" element={<IamAuditPage />} />
              <Route path="*" element={<Navigate to="/data/workbench" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  )
}
