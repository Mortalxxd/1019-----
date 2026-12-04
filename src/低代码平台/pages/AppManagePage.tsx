import { useEffect, useMemo, useState } from 'react'
import { Button, buttonClass } from '../../components/ds'
import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import * as XLSX from 'xlsx'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import { useLowCode } from '../context'
import { createApp, uid } from '../data'
import Icon from '../icons'
import type { LcApp } from '../types'
import { EmptyState, IconButton, Labelled, Modal, PageHead, StatusTag } from '../ui'
import { AppDesignDrawer, AppEntryDrawer } from './AppDrawers'
import type { TabId } from './AppDesignPage'
import { MANAGE_TABS, ManageDrawer } from './ManageDrawer'

type CreateMode = 'blank' | 'excel' | 'flow'

const CREATE_MODES: Array<{ id: CreateMode; name: string; description: string; icon: string }> = [
  { id: 'blank', name: '创建空白应用', description: '从页面或模型逐步搭建', icon: 'grid' },
  { id: 'excel', name: '从 Excel 创建', description: '确认字段，生成应用结构', icon: 'upload' },
  { id: 'flow', name: '创建单流程应用', description: '一张流程页面，快捷开始', icon: 'flow' },
]

const APP_TONES = ['is-blue', 'is-green', 'is-purple', 'is-amber']

function cloneApp(app: LcApp): LcApp {
  const copy = JSON.parse(JSON.stringify(app)) as LcApp
  copy.id = uid('app')
  copy.name = `${app.name} 副本`
  copy.status = '设计中'
  copy.version = ''
  copy.instances = []
  copy.releases = []
  copy.releaseRequests = []
  copy.flowRecords = []
  copy.updated = '2026-11-02'
  const modelIds = new Map(copy.models.map((model, index) => [app.models[index]?.id ?? model.id, uid('model')]))
  copy.models = copy.models.map((model, index) => ({ ...model, id: modelIds.get(app.models[index]?.id ?? model.id) ?? model.id, records: [] }))
  copy.pages = copy.pages.map((page) => ({
    ...page,
    id: uid('page'),
    modelId: page.modelId ? modelIds.get(page.modelId) ?? page.modelId : page.modelId,
    status: '设计中',
    version: '未发布',
    pageVersion: '未发布',
    flowVersion: page.kind === '流程' ? '未发布' : '',
    fields: page.fields.map((item) => ({ ...item, id: uid('field') })),
  }))
  copy.apis = copy.apis.map((api) => ({ ...api, id: uid('api'), key: `${api.key}_copy`, refs: [] }))
  return copy
}

interface AppManagePageProps {
  mode?: 'manage' | 'design'
}

export default function AppManagePage({ mode = 'manage' }: AppManagePageProps) {
  const { apps, addApp, canCreate, canDesign, canManage, operator } = useLowCode()
  const { showToast } = useToast()
  const [scope, setScope] = useState<'all' | 'owned' | 'installed'>('all')
  const [query, setQuery] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards')
  const [createOpen, setCreateOpen] = useState(false)
  const [createMode, setCreateMode] = useState<CreateMode>('blank')
  const [createName, setCreateName] = useState('')
  const [createDescription, setCreateDescription] = useState('')
  const [createError, setCreateError] = useState('')
  const [excelFileName, setExcelFileName] = useState('')
  const [excelSheet, setExcelSheet] = useState('')
  const [excelFields, setExcelFields] = useState<Array<{ label: string; key: string }>>([])
  const [drawer, setDrawer] = useState<{ type: 'manage' | 'design' | 'entry'; appId: string; initialTab?: string; instanceId?: string; view?: 'runtime' | 'manage' } | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const drawerApp = drawer ? apps.find((app) => app.id === drawer.appId) ?? null : null

  useEffect(() => {
    const resetOnAccountChange = () => {
      setDrawer(null)
      setCreateOpen(false)
    }
    window.addEventListener('jtb-lowcode-account-changed', resetOnAccountChange)
    return () => window.removeEventListener('jtb-lowcode-account-changed', resetOnAccountChange)
  }, [])

  useEffect(() => {
    const closeMenusOnOutside = (event: PointerEvent) => {
      const target = event.target as Node
      document.querySelectorAll<HTMLDetailsElement>('details.lc-menu[open]').forEach((menu) => {
        if (!menu.contains(target)) menu.open = false
      })
    }
    document.addEventListener('pointerdown', closeMenusOnOutside)
    return () => document.removeEventListener('pointerdown', closeMenusOnOutside)
  }, [])

  useEffect(() => {
    const designId = searchParams.get('design')
    const entryId = searchParams.get('entry')
    if (!designId && !entryId) return
    if (designId && apps.some((app) => app.id === designId)) setDrawer({ type: 'design', appId: designId })
    if (entryId && apps.some((app) => app.id === entryId)) setDrawer({ type: 'entry', appId: entryId })
    const next = new URLSearchParams(searchParams)
    next.delete('design')
    next.delete('entry')
    setSearchParams(next, { replace: true })
  }, [apps, searchParams, setSearchParams])
  const openDrawer = (type: 'manage' | 'design' | 'entry', appId: string, initialTab?: string, instanceId?: string, view?: 'runtime' | 'manage') =>
    setDrawer({ type, appId, initialTab, instanceId, view })

  const filteredApps = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return apps.filter((app) => {
      if (mode === 'design' && !canDesign(app)) return false
      if (scope === 'installed' && app.instances.length === 0) return false
      if (scope === 'owned' && !canDesign(app)) return false
      if (sourceFilter && app.source !== sourceFilter) return false
      if (statusFilter && app.status !== statusFilter) return false
      return !keyword || `${app.name}${app.description}${app.category}`.toLowerCase().includes(keyword)
    })
  }, [apps, query, scope, sourceFilter, statusFilter, canDesign, mode])

  const publishedCount = apps.filter((app) => app.status === '已发布').length
  const instanceCount = apps.reduce((total, app) => total + app.instances.length, 0)
  const draftCount = apps.filter((app) => app.status !== '已发布').length

  const openCreate = (mode: CreateMode) => {
    if (!canCreate) {
      showToast('当前账号没有创建应用权限', 'error')
      return
    }
    setCreateMode(mode)
    setCreateName('')
    setCreateDescription('')
    setCreateError('')
    setExcelFileName('')
    setExcelSheet('')
    setExcelFields([])
    setCreateOpen(true)
  }

  const readExcel = async (file: File) => {
    setCreateError('')
    setExcelFileName(file.name)
    try {
      const workbook = XLSX.read(await file.arrayBuffer())
      const sheetName = workbook.SheetNames[0]
      const sheet = workbook.Sheets[sheetName]
      const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, blankrows: false, defval: '' })
      const header = (rows[0] ?? []).map((value, index) => String(value ?? '').trim() || `字段${index + 1}`)
      if (!header.length) {
        setCreateError('没有读取到表头，请检查文件内容')
        setExcelFields([])
        return
      }
      setExcelSheet(sheetName)
      setExcelFields(header.map((label, index) => ({ label, key: `field_${index + 1}` })))
    } catch {
      setCreateError('文件解析失败，请确认是有效的 Excel 或 CSV 文件')
      setExcelFields([])
    }
  }

  const submitCreate = (event: FormEvent) => {
    event.preventDefault()
    if (!canCreate) {
      setCreateError('当前账号没有创建应用权限')
      return
    }
    if (!createName.trim()) {
      setCreateError('请填写应用名称')
      return
    }
    if (apps.some((app) => app.name === createName.trim())) {
      setCreateError('当前工作空间已存在同名应用')
      return
    }
    if (createMode === 'excel' && excelFields.length === 0) {
      setCreateError('请先选择并解析 Excel / CSV 文件')
      return
    }
    const app = createApp(createName.trim(), createDescription.trim(), createMode)
    if (createMode === 'excel') {
      const form = app.pages[0]
      const model = app.models[0]
      const fields = excelFields.map((item, index) => ({
        id: uid('field'),
        kind: 'text' as const,
        label: item.label,
        key: item.key,
        placeholder: `请输入${item.label}`,
        required: index === 0,
        span: 1 as const,
        permission: '可编辑' as const,
        boundField: item.key,
      }))
      form.name = '信息登记'
      form.fields = fields
      if (model) {
        model.name = `${createName.trim()}数据`
        model.fields = [
          { id: `${model.id}_id`, key: 'id', label: '记录ID', type: '文本', required: true, locked: true },
          ...fields.map((field) => ({ id: uid('mf'), key: field.key, label: field.label, type: '文本', required: Boolean(field.required) })),
        ]
        model.refs = [form.name]
      }
    }
    addApp(app)
    setCreateOpen(false)
    showToast(`已创建「${app.name}」，可继续搭建`)
    setDrawer({ type: 'design', appId: app.id })
  }

  const copyApp = (app: LcApp) => {
    const copy = cloneApp(app)
    addApp(copy)
    showToast(`已复制为「${copy.name}」`)
  }

  const exportApp = (app: LcApp) => {
    const configuration = JSON.parse(JSON.stringify(app)) as LcApp
    configuration.instances = []
    configuration.flowRecords = []
    configuration.releases = []
    configuration.releaseRequests = []
    configuration.models = configuration.models.map((model) => ({ ...model, records: [] }))
    const url = URL.createObjectURL(new Blob([JSON.stringify(configuration, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${app.name}.json`
    link.click()
    URL.revokeObjectURL(url)
    showToast('应用配置已导出（不含企业实例与业务记录）')
  }

  return (
    <div className="content lc-content">
      <PageHead
        eyebrow={mode === 'design' ? 'DESIGN WORKSPACE' : 'APPLICATIONS'}
        title={mode === 'design' ? '应用设计' : '应用管理'}
        description={mode === 'design' ? '选择一个应用，进入专属设计空间。' : '管理应用、企业实例和交付版本，让业务持续生长。'}
        actions={canCreate ? (
          <>
            <Button type="button" variant="secondary" onClick={() => openCreate('excel')}><Icon name="upload" />从 Excel 创建</Button>
            <Button type="button" variant="primary" onClick={() => openCreate('blank')}><Icon name="plus" />创建应用</Button>
          </>
        ) : undefined}
      />

      {mode === 'manage' && (
        <div className="lc-stats">
          {[
            ['全部应用', apps.length, '自建与市场应用', 'grid', 'is-blue'],
            ['已发布应用', publishedCount, '版本与发布', 'check', 'is-green'],
            ['企业应用实例', instanceCount, '各企业独立配置', 'building', 'is-purple'],
            ['待完善草稿', draftCount, '继续搭建与验证', 'edit', 'is-amber'],
          ].map(([label, value, caption, icon, tone]) => (
            <div className="lc-stat" key={String(label)}>
              <span className={`lc-stat-icon ${tone}`}><Icon name={String(icon)} size={20} /></span>
              <div className="lc-stat-main"><span>{label}</span><strong>{value}<small>个</small></strong></div>
              <span className="lc-stat-caption">{caption}</span>
            </div>
          ))}
        </div>
      )}

      <div className="lc-toolbar">
        <div className="tabs lc-tabs">
          <button type="button" className={`tabs-item${scope === 'all' ? ' is-active' : ''}`} onClick={() => setScope('all')}>全部应用<span className="tabs-badge">{apps.length}</span></button>
          <button type="button" className={`tabs-item${scope === 'owned' ? ' is-active' : ''}`} onClick={() => setScope('owned')}>我可设计的</button>
          <button type="button" className={`tabs-item${scope === 'installed' ? ' is-active' : ''}`} onClick={() => setScope('installed')}>企业在用<span className="tabs-badge">{instanceCount}</span></button>
        </div>
        <div className="lc-view-switch" role="group" aria-label="视图切换">
          <IconButton icon="grid" label="卡片视图" active={viewMode === 'cards'} onClick={() => setViewMode('cards')} />
          <IconButton icon="list" label="列表视图" active={viewMode === 'list'} onClick={() => setViewMode('list')} />
        </div>
      </div>

      <div className="lc-filters">
        <label className="inp lc-search">
          <Icon name="search" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索应用名称或描述" aria-label="搜索应用" />
        </label>
        <div className="lc-filter-select">
          <Select ariaLabel="应用来源" value={sourceFilter} placeholder="全部来源" options={[{ label: '全部来源', value: '' }, { label: '自主搭建', value: '自主搭建' }, { label: '应用市场', value: '应用市场' }]} onChange={(value) => setSourceFilter(String(value))} />
        </div>
        <div className="lc-filter-select">
          <Select ariaLabel="应用状态" value={statusFilter} placeholder="全部状态" options={[{ label: '全部状态', value: '' }, { label: '已发布', value: '已发布' }, { label: '设计中', value: '设计中' }]} onChange={(value) => setStatusFilter(String(value))} />
        </div>
        <div className="lc-filter-end">
          <span>{filteredApps.length} 个应用</span>
          <Button type="button" variant="text" onClick={() => { setQuery(''); setSourceFilter(''); setStatusFilter('') }}>重置</Button>
        </div>
      </div>

      {filteredApps.length === 0 ? (
        <EmptyState icon="search" title="没有匹配的应用" description="调整筛选条件，或直接创建一个新的应用。" action={<Button type="button" variant="secondary" onClick={() => { setQuery(''); setSourceFilter(''); setStatusFilter('') }}>清空筛选</Button>} />
      ) : viewMode === 'cards' ? (
        <div className="lc-app-grid">
          {filteredApps.map((app, index) => (
            <article className="lc-app-card" key={app.id}>
              <div className="lc-app-card-top">
                <span className={`lc-app-icon ${APP_TONES[index % APP_TONES.length]}`}><Icon name={app.icon} size={20} /></span>
                <div className="lc-app-card-status">
                  <StatusTag status={app.status} />
                  <details className="lc-menu">
                    <summary aria-label={`${app.name}更多操作`}><Icon name="more" /></summary>
                    <div className="lc-menu-list" onClick={(event) => { const menu = event.currentTarget.closest<HTMLDetailsElement>('details'); if (menu) menu.open = false }}>
                      {canManage(app) && <button type="button" onClick={() => openDrawer('manage', app.id)}>管理详情</button>}
                      {canDesign(app) && <button type="button" onClick={() => copyApp(app)}>复制为新应用</button>}
                      {canDesign(app) && <button type="button" onClick={() => exportApp(app)}>导出应用配置</button>}
                    </div>
                  </details>
                </div>
              </div>
              <div className="lc-app-title-row"><h2>{app.name}</h2>{app.id === 'hr' && <span className="lc-tiny-label">演示应用</span>}</div>
              <p className="lc-app-desc">{app.description}</p>
              <div className="lc-app-tags"><span>{app.category}</span><span>{app.source}</span><span>{app.pages.filter((page) => page.kind !== '系统').length} 个页面</span></div>
              <div className="lc-app-meta">
                <span><Icon name="branch" size={14} />{app.version || '未发布'}</span>
                <button type="button" disabled={!canManage(app)} onClick={() => openDrawer('manage', app.id, '企业实例')}><Icon name="building" size={14} />{app.instances.length} 个企业实例</button>
                <span className="lc-app-owner">{app.owner}</span>
              </div>
              <div className="lc-app-card-foot">
                <span>{app.updated} 更新</span>
                <div>
                  {canManage(app) && <Button type="button" variant="text" onClick={() => openDrawer('manage', app.id)}>管理</Button>}
                  {app.instances.some((instance) => ['可用', '本地可用'].includes(instance.state) && operator.tenants.includes(instance.enterpriseId)) && (
                    <Button type="button" variant="text" onClick={() => openDrawer('entry', app.id)}>进入应用</Button>
                  )}
                  {canDesign(app) && (
                    <Button type="button" variant="secondary" className="lc-btn-mini" onClick={() => openDrawer('design', app.id)}>
                      <Icon name="edit" size={14} />{app.status === '已发布' ? '新版本设计' : '设计'}
                    </Button>
                  )}
                </div>
              </div>
            </article>
          ))}
          {canCreate && (
            <button type="button" className="lc-app-card lc-app-card-add" onClick={() => openCreate('blank')}>
              <span className="lc-add-circle"><Icon name="plus" size={20} /></span><span>搭建下一个应用</span>
            </button>
          )}
        </div>
      ) : (
        <div className="lc-card lc-list-card">
          <div className="ds-table-wrap">
            <table className="ds-table">
              <thead><tr><th>应用</th><th>状态</th><th>来源</th><th>页面</th><th>版本</th><th>企业实例</th><th>更新时间</th><th className="is-right">操作</th></tr></thead>
              <tbody>
                {filteredApps.map((app) => (
                  <tr key={app.id}>
                    <td><div className="lc-list-app"><span className="lc-app-icon is-blue"><Icon name={app.icon} size={16} /></span><div><strong>{app.name}</strong><small>{app.category}</small></div></div></td>
                    <td><StatusTag status={app.status} /></td>
                    <td className="ds-table-muted">{app.source}</td>
                    <td className="ds-table-num">{app.pages.length}</td>
                    <td className="ds-table-muted">{app.version || '未发布'}</td>
                    <td className="ds-table-num">{app.instances.length}</td>
                    <td className="ds-table-muted">{app.updated}</td>
                    <td className="is-right"><div className="ds-table-actions">
                      {canManage(app) && <Button type="button" variant="text" onClick={() => openDrawer('manage', app.id)}>管理</Button>}
                      {app.instances.some((instance) => ['可用', '本地可用'].includes(instance.state) && operator.tenants.includes(instance.enterpriseId)) && (
                        <Button type="button" variant="text" onClick={() => openDrawer('entry', app.id)}>进入应用</Button>
                      )}
                      {canDesign(app) && <Button type="button" variant="text" onClick={() => openDrawer('design', app.id)}>{app.status === '已发布' ? '新版本设计' : '设计'}</Button>}
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={createOpen}
        title="创建应用"
        description="选择创建方式，应用会自动加入产研工作空间。"
        onClose={() => setCreateOpen(false)}
        width="lg"
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setCreateOpen(false)}>取消</Button>
            <Button type="submit" form="lc-create-form" variant="primary">创建并进入设计</Button>
          </>
        }
      >
        <form id="lc-create-form" className="lc-create-form" onSubmit={submitCreate}>
          <div className="lc-create-modes">
            {CREATE_MODES.map((mode) => (
              <button key={mode.id} type="button" className={`lc-create-mode${createMode === mode.id ? ' is-active' : ''}`} onClick={() => setCreateMode(mode.id)}>
                <span className="lc-create-mode-icon"><Icon name={mode.icon} /></span>
                <strong>{mode.name}</strong>
                <small>{mode.description}</small>
              </button>
            ))}
          </div>
          {createMode === 'excel' && (
            <div className="lc-upload-box">
              <Icon name="upload" size={20} />
              <strong>{excelFileName || '选择 Excel / CSV 文件'}</strong>
              {excelFields.length > 0 ? (
                <small>工作表「{excelSheet}」· 已识别 {excelFields.length} 个字段：{excelFields.map((field) => field.label).join('、')}</small>
              ) : (
                <small>以第一行作为字段标题；创建后可在数据模型中调整字段类型。</small>
              )}
              <label className={buttonClass({ variant: 'secondary', size: 'small' })}>
                <input type="file" accept=".xlsx,.xls,.csv" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void readExcel(file) }} />
                {excelFileName ? '重新选择文件' : '选择文件'}
              </label>
            </div>
          )}
          <Labelled label="应用名称" required>
            <label className={`inp${createError ? ' is-error' : ''}`}>
              <input value={createName} onChange={(event) => { setCreateName(event.target.value); setCreateError('') }} placeholder="请输入应用名称" aria-label="应用名称" />
            </label>
            {createError && <span className="lc-field-hint is-error">{createError}</span>}
          </Labelled>
          <Labelled label="应用简介">
            <textarea className="mdl-textarea" value={createDescription} onChange={(event) => setCreateDescription(event.target.value)} placeholder="用一句话说明这个应用解决什么问题" aria-label="应用简介" />
          </Labelled>
          <div className="lc-create-note"><Icon name="info" />{createMode === 'blank' ? '空白应用不预置页面与模型，进入设计后从第一张页面开始。' : createMode === 'flow' ? '将生成一张流程页面及自有模型，可继续补充审批节点。' : '将根据 Excel 结构生成表单页面与自有模型，不导入原业务记录。'}</div>
        </form>
      </Modal>

      {drawer && drawerApp && drawer.type === 'manage' && (
        <ManageDrawer
          app={drawerApp}
          initialTab={(drawer.initialTab as (typeof MANAGE_TABS)[number]) ?? '应用概览'}
          onClose={() => setDrawer(null)}
          onDesign={(tab) => openDrawer('design', drawerApp.id, tab)}
          onEnter={(instanceId, view) => openDrawer('entry', drawerApp.id, undefined, instanceId, view)}
        />
      )}
      {drawer && drawerApp && drawer.type === 'design' && (
        <AppDesignDrawer
          key={`${drawerApp.id}-${drawer.initialTab ?? 'pages'}`}
          app={drawerApp}
          initialTab={drawer.initialTab as TabId | undefined}
          onClose={() => setDrawer(null)}
          onEnter={() => openDrawer('entry', drawerApp.id)}
        />
      )}
      {drawer && drawerApp && drawer.type === 'entry' && (
        <AppEntryDrawer
          app={drawerApp}
          instanceId={drawer.instanceId}
          initialView={drawer.view}
          onClose={() => setDrawer(null)}
          onDesign={(tab) => openDrawer('design', drawerApp.id, tab)}
        />
      )}
    </div>
  )
}
