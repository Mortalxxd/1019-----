import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../../低代码平台/icons'
import { appIconOf, type ProtoApp } from '../data'
import { Button, DataTable, Dropdown, Input, Select, Tabs, Tag, message } from '../../components/ds'
import type { TagTone } from '../../components/ds'
import { cloneApp, configurationOf, downloadJson, type ManageTab } from '../appManageData'
import { setManageState, useAppState } from '../studioState'
import AppManageDialog from './AppManageDialog'
import AppAccessDialog from './AppAccessDialog'
import CreateAppDialog from './CreateAppDialog'

/** 卡片右上角「更多」的菜单项：与原型一致，固定三项 */
const CARD_MENU = ['管理详情', '复制为新应用', '导出应用配置'] as const
type CardMenu = (typeof CARD_MENU)[number]

const TABS = [
  { id: 'all', label: '全部应用' },
  { id: 'designable', label: '我可设计的' },
  { id: 'inuse', label: '企业在用' },
] as const

const SOURCES = ['全部来源', '自主搭建', '应用市场']
const STATUSES = ['全部状态', '已发布', '仅测试', '部署已停用', '设计中']

/** 状态语义色：已完成绿 / 验证中紫 / 不可用红 / 进行中蓝 */
const STATUS_TONE: Record<ProtoApp['status'], TagTone> = {
  已发布: 'green',
  仅测试: 'purple',
  部署已停用: 'red',
  设计中: 'blue',
}

/** 卡片底部操作与「更多」图标的度量：图标按钮在 CSS 里锁死为 24px */
const ACTION_GAP = 4
const MORE_WIDTH = 24

/** 01-应用管理：结构、文案、字段与原型一致 */
export default function AppManagePage({
  account,
  apps,
  onAppCreated,
  onHelp,
  variant = 'manage',
}: {
  account: string
  /** 应用列表提到外壳持有，切路由再回来不会丢掉刚创建的应用 */
  apps: ProtoApp[]
  onAppCreated: (app: ProtoApp) => void
  onHelp: () => void
  /** manage：应用管理；design：应用设计的应用宫格（原型为同一套卡片，只换页头文案） */
  variant?: 'manage' | 'design'
}) {
  const isDesign = variant === 'design'
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('all')
  const [keyword, setKeyword] = useState('')
  const [source, setSource] = useState(SOURCES[0])
  const [status, setStatus] = useState(STATUSES[0])
  const [view, setView] = useState<'card' | 'list'>('card')
  const [createOpen, setCreateOpen] = useState(false)
  /** 管理弹窗：记录目标应用与首页签 */
  const [manage, setManage] = useState<{ app: ProtoApp; tab: ManageTab } | null>(null)
  /** 访问与体验弹窗的目标应用 */
  const [accessApp, setAccessApp] = useState<ProtoApp | null>(null)
  /** 治理与部署状态走共享 store：应用发布、访问与体验读同一份 */
  const manageState = useAppState(manage?.app.id ?? '')
  const accessState = useAppState(accessApp?.id ?? '')
  const navigate = useNavigate()
  const openDesign = (app?: ProtoApp) =>
    navigate(app ? `/design/pages?app=${app.id}&from=${isDesign ? 'design' : 'apps'}` : '/design/pages')

  const openManage = (app: ProtoApp, target: ManageTab = '应用概览') => setManage({ app, tab: target })

  /** 进入企业运行态（08-企业应用）。演示环境按当前设计草稿体验 */
  const openRuntime = (app: ProtoApp, instance?: { tenantId: string; version: string }) =>
    navigate(
      instance
        ? `/runtime?app=${app.id}&tenant=${instance.tenantId}&env=${
            instance.version.includes('test') ? 'test' : 'production'
          }&version=${instance.version}`
        : `/runtime?app=${app.id}`,
    )

  const copyApp = (app: ProtoApp) => {
    if (app.owner !== account) {
      message.warning('无权复制或导出此应用配置')
      return
    }
    onAppCreated(cloneApp(app, apps))
    message.success('已复制为独立应用草稿')
  }

  const exportApp = (app: ProtoApp) => {
    if (app.owner !== account) {
      message.warning('无权复制或导出此应用配置')
      return
    }
    downloadJson(configurationOf(app), `${app.title}.json`)
    message.success('已导出应用配置（不含企业实例与业务数据）')
  }

  const runCardMenu = (app: ProtoApp, select: CardMenu) => {
    if (select === '管理详情') openManage(app, '应用概览')
    else if (select === '复制为新应用') copyApp(app)
    else exportApp(app)
  }

  /** 卡片动作：管理 / 访问与体验 / 设计 / 发布操作，原型每一档都落到具体界面 */
  const runAppAction = (app: ProtoApp, action: string) => {
    if (action === '管理') openManage(app, '应用概览')
    else if (action === '访问与体验') setAccessApp(app)
    else if (action === '进入应用') openRuntime(app)
    else if (action === '设计' || action === '新版本设计') openDesign(app)
    else if (action === '发布操作') navigate('/design/release')
    else message.info(`「${action}」在当前演示环境中暂无可操作内容`)
  }

  const list = useMemo(() => {
    return apps.filter((app) => {
      if (keyword && !`${app.title}${app.desc}`.includes(keyword.trim())) return false
      if (source !== SOURCES[0] && app.source !== source) return false
      if (status !== STATUSES[0] && app.status !== status) return false
      if (tab === 'designable' && app.owner !== account) return false
      if (tab === 'inuse' && app.instances === 0) return false
      return true
    })
  }, [apps, keyword, source, status, tab, account])

  const stats = [
    { label: '全部应用', value: apps.length, caption: '自建与市场应用', tone: 'blue', icon: 'grid' },
    { label: '已发布应用', value: apps.filter((a) => a.status === '已发布').length, caption: '版本与发布', tone: 'green', icon: 'check' },
    { label: '企业应用实例', value: apps.reduce((sum, a) => sum + a.instances, 0), caption: '各企业独立配置', tone: 'purple', icon: 'edit' },
    { label: '未正式发布', value: apps.filter((a) => a.status !== '已发布').length, caption: '草稿、测试或历史部署', tone: 'amber', icon: 'info' },
  ]

  const reset = () => {
    setKeyword('')
    setSource(SOURCES[0])
    setStatus(STATUSES[0])
    setTab('all')
  }

  return (
    <>
      <div className="st-page-head">
        <div>
          <div className="st-eyebrow">{isDesign ? 'DESIGN WORKSPACE' : 'APPLICATIONS'}</div>
          <h1 className="st-title">{isDesign ? '应用设计' : '应用管理'}</h1>
          <p className="st-desc">
            {isDesign ? '选择一个应用，进入专属设计空间。' : '管理应用、企业实例和交付版本，让业务持续生长。'}
          </p>
        </div>
        <div className="st-head-actions">
          <Button type="button" variant="tertiary" onClick={onHelp}>
            <Icon name="upload" />
            从 Excel 创建
          </Button>
          <Button type="button" variant="primary" onClick={() => setCreateOpen(true)}>
            <Icon name="plus" />
            创建应用
          </Button>
        </div>
      </div>

      {/* 原型「应用设计」页没有指标卡，直接进入应用宫格 */}
      {!isDesign && (
        <div className="st-stats">
          {stats.map((item) => (
            <div className="st-stat" key={item.label}>
              <span className={`st-stat-icon is-${item.tone}`} aria-hidden="true">
                <Icon name={item.icon} />
              </span>
              <div>
                <span className="st-stat-label">{item.label}</span>
                <strong className="st-stat-value">
                  {item.value}
                  <small>个</small>
                </strong>
                <span className="st-stat-caption">{item.caption}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="st-area">
        <div className="st-area-head">
          <Tabs
            ariaLabel="应用分类"
            items={TABS.map((item) => ({
              key: item.id,
              label: item.label,
              badge: item.id === 'all' ? apps.length : undefined,
            }))}
            value={tab}
            onChange={(next) => setTab(next as (typeof TABS)[number]['id'])}
          />
          <div className="st-view-switch">
            <button
              type="button"
              className={`st-icon-btn${view === 'card' ? ' is-selected' : ''}`}
              aria-label="卡片视图"
              onClick={() => setView('card')}
            >
              <Icon name="grid" />
            </button>
            <button
              type="button"
              className={`st-icon-btn${view === 'list' ? ' is-selected' : ''}`}
              aria-label="列表视图"
              onClick={() => setView('list')}
            >
              <Icon name="list" />
            </button>
          </div>
        </div>

        <div className="st-filter">
          <div className="st-search">
            <Input
              prefixIcon="search"
              placeholder="搜索应用名称或描述"
              ariaLabel="搜索应用名称或描述"
              value={keyword}
              onChange={(nextValue) => setKeyword(nextValue)}
            />
          </div>
          <Select value={source} onChange={(nextValue) => setSource(nextValue)} options={[...SOURCES.map((item) => ({ label: item, value: item }))]} />
          <Select value={status} onChange={(nextValue) => setStatus(nextValue)} options={[...STATUSES.map((item) => ({ label: item, value: item }))]} />
          <div className="st-filter-end">
            <span>{list.length} 个应用</span>
            <Button type="button" variant="text" onClick={reset}>
              重置
            </Button>
          </div>
        </div>

        {view === 'card' ? (
          <div className="st-app-grid">
            {list.map((app) => (
              <AppCard
                app={app}
                key={app.id}
                onAction={(action) => runAppAction(app, action)}
                onMenu={(select) => runCardMenu(app, select)}
                onInstances={() => openManage(app, '企业实例')}
              />
            ))}
            {list.length === 0 && <p className="st-empty">没有符合条件的应用，试试调整筛选或关键字。</p>}
          </div>
        ) : (
          <div className="st-table-block">
            <DataTable
              columns={[
              { key: 'title', title: '应用', render: (app) => <strong>{app.title}</strong> },
              { key: 'type', title: '类型', width: 120, render: (app) => app.tags[0] },
              { key: 'source', title: '来源', width: 110 },
              { key: 'pages', title: '页面', width: 90, kind: 'stat' },
              { key: 'status', title: '状态', width: 110, render: (app) => <Tag tone={STATUS_TONE[app.status]}>{app.status}</Tag> },
              { key: 'owner', title: '负责人', width: 100 },
              { key: 'updated', title: '更新', width: 130, render: (app) => <span className="mono">{app.updated}</span> },
              {
                key: 'actions',
                title: '操作',
                width: 260,
                ellipsis: false,
                render: (app) => (
                  <span className="ds-table-actions">
                    {app.actions.map((action) => (
                      <Button
                        type="button"
                        key={action}
                        variant="text"
                        size="small"
                        onClick={() => runAppAction(app, action)}
                      >
                        {action}
                      </Button>
                    ))}
                  </span>
                ),
              },
            ]}
              rows={list}
              rowKey={(app) => app.id}
              minWidth={980}
            />
          </div>
        )}
      </div>

      <CreateAppDialog
        open={createOpen}
        operatorName={account}
        existingNames={apps.map((app) => app.title)}
        onClose={() => setCreateOpen(false)}
        onExcel={() => {
          setCreateOpen(false)
          onHelp()
        }}
        onCreated={(app) => {
          onAppCreated(app)
          setCreateOpen(false)
          openDesign()
          message.success('应用草稿已创建，请继续配置页面、权限并测试发布')
        }}
      />

      {manage && (
        <AppManageDialog
          app={manage.app}
          initialTab={manage.tab}
          state={manageState.manage}
          onStateChange={(next) => setManageState(manage.app.id, next)}
          onClose={() => setManage(null)}
          onDesign={() => {
            setManage(null)
            openDesign(manage.app)
          }}
          onOpenRelease={() => {
            setManage(null)
            navigate(`/design/release?app=${manage.app.id}`)
          }}
        />
      )}

      {accessApp && (
        <AppAccessDialog
          app={accessApp}
          account={account}
          previewAllowed={accessState.manage.portalPreview}
          onClose={() => setAccessApp(null)}
          onRelease={() => {
            setAccessApp(null)
            navigate(`/design/release?app=${accessApp.id}`)
          }}
        />
      )}
    </>
  )
}

function AppCard({
  app,
  onAction,
  onMenu,
  onInstances,
}: {
  app: ProtoApp
  onAction: (action: string) => void
  onMenu: (select: CardMenu) => void
  onInstances: () => void
}) {
  const { icon, tone } = appIconOf(app)

  return (
    <article className="st-app-card">
      <div className="st-app-top">
        <span className={`st-app-icon is-${tone}`} aria-hidden="true">
          <Icon name={icon} size={22} variant="filled" />
        </span>
        <div className="st-app-status">
          <Tag tone={STATUS_TONE[app.status]}>{app.status}</Tag>
          <Dropdown
            ariaLabel={`${app.title}更多操作`}
            placement="bottom-end"
            items={CARD_MENU.map((item) => ({ key: item, label: item, onSelect: () => onMenu(item) }))}
          >
            <button type="button" className="st-icon-btn" aria-label="更多操作">
              <Icon name="more" />
            </button>
          </Dropdown>
        </div>
      </div>
      <h2 className="st-app-title">{app.title}</h2>
      <p className="st-app-desc">{app.desc}</p>
      <div className="st-app-tags">
        {app.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
        <span>{app.pages} 个页面</span>
      </div>
      <div className="st-app-meta">
        <span>{app.version || '未发布'}</span>
        <button type="button" className="st-app-instances" onClick={onInstances}>
          {app.instances} 个企业实例
        </button>
        <span className="st-app-owner">{app.owner}</span>
      </div>
      <div className="st-app-foot">
        <span>{app.updated} 更新</span>
        <AppCardActions actions={app.actions} onAction={onAction} />
      </div>
    </article>
  )
}

/**
 * 卡片底部操作：放不下就收进「更多」下拉，避免换行。
 * 首帧全部渲染，量完宽度即完成缓存；此后按容器宽度（受 ResizeObserver 驱动）重新分配。
 */
function AppCardActions({ actions, onAction }: { actions: string[]; onAction: (action: string) => void }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const widths = useRef(new Map<string, number>())
  const [visibleCount, setVisibleCount] = useState(actions.length)

  const compute = () => {
    const box = boxRef.current
    if (!box) return
    // 首帧全部渲染，按文案缓存每个按钮的自然宽度；此后只靠缓存重算，无需再挂全部按钮
    box.querySelectorAll<HTMLElement>('.ds-btn').forEach((node) => {
      const label = node.textContent?.trim()
      if (label) widths.current.set(label, node.offsetWidth)
    })
    const all = actions.map((action) => widths.current.get(action) ?? 0)
    const available = box.clientWidth
    for (let count = actions.length; count >= 0; count -= 1) {
      const itemsWidth = all.slice(0, count).reduce((sum, width) => sum + width, 0)
      const gaps = Math.max(count - 1, 0) * ACTION_GAP
      const more = count < actions.length ? MORE_WIDTH + (count > 0 ? ACTION_GAP : 0) : 0
      if (itemsWidth + gaps + more <= available) {
        setVisibleCount(count)
        return
      }
    }
    setVisibleCount(0)
  }

  const computeRef = useRef(compute)
  computeRef.current = compute

  useLayoutEffect(() => {
    computeRef.current()
  })

  useEffect(() => {
    const box = boxRef.current
    if (!box || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => computeRef.current())
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="st-app-actions" ref={boxRef}>
      {actions.slice(0, visibleCount).map((action) => (
        <Button type="button" key={action} variant="text" size="small" onClick={() => onAction(action)}>
          {action}
        </Button>
      ))}
      {visibleCount < actions.length && (
        <Dropdown
          ariaLabel="更多操作"
          placement="bottom-end"
          items={actions.slice(visibleCount).map((action) => ({
            key: action,
            label: action,
            onSelect: () => onAction(action),
          }))}
        >
          <button type="button" className="st-icon-btn st-app-more" aria-label="更多操作">
            <Icon name="more" size={14} />
          </button>
        </Dropdown>
      )}
    </div>
  )
}
