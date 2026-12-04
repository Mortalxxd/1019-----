import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Input, Modal, Tabs, message, useMessageCleanup, Select, Button } from '../../components/ds'
import Icon from '../../低代码平台/icons'
import { clonePages, screenPageOf, STUDIO_PAGES, type StudioPage } from '../pageDesignData'
import { screenEmpty, screenTemplate, type ScreenDoc } from '../screen/screenData'
import { flowFromPage, seedFlows, type StudioFlow } from '../flowDesignData'
import { API_SEED } from '../apiManageData'
import { APPS } from '../data'
import PageEditor from './design/PageEditor'
import ScreenStudio from './design/ScreenStudio'
import PageOverview from './design/PageOverview'
import PageTree from './design/PageTree'
import ModelsModule from './design/ModelsModule'
import FlowModule from './design/FlowModule'
import ApiModule from './design/ApiModule'
import PortalModule from './design/PortalModule'
import SettingsModule from './design/SettingsModule'
import ReleaseModule from './design/ReleaseModule'
import {
  ConvertPageDialog,
  DiscardDialog,
  InteractivePreview,
  PageFormDialog,
  RemovePageDialog,
  type PageFormValue,
} from './design/PageDialogs'

const MODULES = [
  { id: 'pages', label: '页面管理', icon: 'file-text' },
  { id: 'models', label: '数据模型', icon: 'database' },
  { id: 'flows', label: '流程管理', icon: 'sitemap' },
  { id: 'api', label: 'API管理', icon: 'server' },
  { id: 'portal', label: '门户管理', icon: 'layout-grid' },
  { id: 'settings', label: '应用设置', icon: 'settings' },
  { id: 'release', label: '应用发布', icon: 'package' },
] as const

const MODULE_SOURCE: Record<string, string> = {
  models: '03-数据模型.html',
  flows: '04-流程设计.html',
  api: '05-应用配置.html',
  portal: '05-应用配置.html',
  settings: '05-应用配置.html',
  release: '06-应用发布.html',
}

const DEFAULT_GROUP = '业务办理'

/** 页面 → 流程设计所需的页面引用 */
const pageRefOf = (page: StudioPage) => ({
  id: page.id,
  name: page.name,
  type: page.type,
  fields: page.fields,
})

/**
 * 02-页面设计：原型是「从应用卡片点设计 → 全屏弹窗进入设计工作区」，
 * 因此这里渲染成覆盖在应用管理之上的全屏弹窗，而不是平级的右侧页面。
 */
export default function DesignPage({ account }: { account: string }) {
  const { tab = 'pages' } = useParams<{ tab: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  // 应用从入口带进来（/design/pages?app=xxx）；模块间切换会丢掉 query，所以只取首次值
  const [app] = useState(() => APPS.find((item) => item.id === searchParams.get('app')) ?? APPS[0])
  // 从「应用设计」宫格进来的，关闭后回宫格；从「应用管理」进来的，回应用管理
  const [exitPath] = useState(() => (searchParams.get('from') === 'design' ? '/design' : '/apps'))

  const [pages, setPages] = useState<StudioPage[]>(() =>
    app.tags[0] === '数据大屏' ? [screenPageOf('page-screen-home', '总览')] : clonePages(STUDIO_PAGES),
  )
  /**
   * 大屏配置挂在应用级（原型 app.screen）：切换页面不清空，
   * 只有换应用或套用模板才会整体替换。
   */
  const [screen, setScreen] = useState<ScreenDoc>(() =>
    app.tags[0] === '数据大屏'
      ? screenTemplate(app.id === 'district-screen' ? 'county' : 'enterprise', app.title)
      : screenEmpty(),
  )

  /** 进入编辑器：大屏页要保证 screen.pages 里有对应的一页 */
  const openEditor = () => {
    if (selected?.type === 'screen') {
      setScreen((prev) =>
        prev.pages.some((item) => item.id === selected.id)
          ? prev
          : { ...prev, pages: [...prev.pages, { id: selected.id, name: selected.name, components: [] }] },
      )
    }
    setEditing(true)
  }
  /** 流程草稿：流程管理列表与「页面设计 → 流程配置」共用同一份 */
  const [flows, setFlows] = useState<StudioFlow[]>(() => {
    const initial = clonePages(STUDIO_PAGES)
    const seeded = seedFlows(initial.map(pageRefOf))
    const extra = initial
      .filter((page) => page.type === 'workflow' && !seeded.some((flow) => flow.ownerPageId === page.id))
      .map(flowFromPage)
    return [...seeded, ...extra]
  })
  const [history, setHistory] = useState<StudioPage[][]>([])
  const [future, setFuture] = useState<StudioPage[][]>([])
  const [selectedId, setSelectedId] = useState(STUDIO_PAGES[0].id)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(false)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [dirty, setDirty] = useState(false)
  const [draftName, setDraftName] = useState('主工作草稿')
  const [draftDialog, setDraftDialog] = useState(false)
  const [draftInput, setDraftInput] = useState('')
  const [formValue, setFormValue] = useState<PageFormValue | null>(null)
  const [removeTarget, setRemoveTarget] = useState<StudioPage | null>(null)
  const [convertTarget, setConvertTarget] = useState<StudioPage | null>(null)
  const [discardOpen, setDiscardOpen] = useState(false)
  const [previewTarget, setPreviewTarget] = useState<StudioPage | null>(null)
  const draftMenuRef = useRef<HTMLDetailsElement>(null)

  useMessageCleanup()

  const selected = useMemo(
    () => pages.find((page) => page.id === selectedId) ?? pages[0] ?? null,
    [pages, selectedId],
  )

  const groups = useMemo(() => [...new Set(pages.map((page) => page.group))], [pages])

  const commit = useCallback(
    (next: StudioPage[]) => {
      setHistory((stack) => [...stack, pages])
      setFuture([])
      setPages(next)
      setDirty(true)
    },
    [pages],
  )

  const updatePage = useCallback(
    (updater: (page: StudioPage) => StudioPage) => {
      if (!selected) return
      commit(pages.map((page) => (page.id === selected.id ? updater(page) : page)))
    },
    [commit, pages, selected],
  )

  const undo = () => {
    if (!history.length) return
    setFuture((queue) => [pages, ...queue])
    setPages(history[history.length - 1])
    setHistory((stack) => stack.slice(0, -1))
    setDirty(true)
  }

  const redo = () => {
    if (!future.length) return
    setHistory((stack) => [...stack, pages])
    setPages(future[0])
    setFuture((queue) => queue.slice(1))
    setDirty(true)
  }

  const saveDraft = () => {
    setDirty(false)
    message.success('草稿已保存')
  }

  const copyDesignLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/design/pages?page=${selected?.id ?? ''}`
    try {
      await navigator.clipboard.writeText(url)
      message.success('已复制定位链接，可直接打开该页面')
    } catch {
      message.warning('浏览器未授权剪贴板，请手动复制地址栏链接')
    }
    setDirty(false)
  }

  const requestClose = () => {
    if (dirty) {
      setDiscardOpen(true)
      return
    }
    navigate(exitPath)
  }

  useEffect(() => {
    if (!dirty) return
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  const openCreate = () => {
    setFormValue({ name: '', group: DEFAULT_GROUP, type: 'workflow', createPath: 'blank', reuseModelId: '' })
  }

  const openEdit = (page: StudioPage) => {
    setFormValue({
      id: page.id,
      name: page.name,
      group: page.group,
      type: page.type,
      createPath: 'blank',
      reuseModelId: '',
    })
  }

  const submitPageForm = () => {
    if (!formValue || !formValue.name.trim()) return
    const name = formValue.name.trim()

    if (formValue.id) {
      commit(
        pages.map((page) => (page.id === formValue.id ? { ...page, name, group: formValue.group || DEFAULT_GROUP } : page)),
      )
      message.success('页面信息已更新')
      setFormValue(null)
      return
    }

    const id = `page_${Date.now().toString(36)}`
    const created: StudioPage = {
      id,
      name,
      type: formValue.type,
      group: formValue.group || DEFAULT_GROUP,
      pageVersion: '未发布',
      flowVersion: '未发布',
      modelId: formValue.reuseModelId ? `reuse-${formValue.reuseModelId}` : '',
      modelName: formValue.reuseModelId || '尚未绑定',
      fields: [],
      nodes:
        formValue.type === 'workflow'
          ? [
              { name: '发起流程', type: 'start' },
              { name: '流程结束', type: 'end' },
            ]
          : [],
      settings: {
        titleMode: 'default',
        title: '',
        redirect: 'default',
        hideNav: false,
        notifications: true,
        print: false,
        dataEntry: 'manual',
        hideSubmit: false,
        workflowButtons: { submitLabel: '提交并发起流程', cancelLabel: '取消' },
      },
    }
    commit([...pages, created])
    if (created.type === 'workflow') setFlows((prev) => [...prev, flowFromPage(created)])
    // 新建大屏页：同时在大屏配置里补一页空白画布，进入「大屏设计」不会是空的
    if (created.type === 'screen') {
      setScreen((prev) => ({ ...prev, pages: [...prev.pages, { id, name, components: [] }] }))
    }
    setSelectedId(id)
    setFormValue(null)
    setEditing(true)
    message.success(`已创建「${name}」，请继续配置字段与流程`)
  }

  const confirmRemove = () => {
    if (!removeTarget) return
    const rest = pages.filter((page) => page.id !== removeTarget.id)
    commit(rest)
    setFlows((prev) => prev.filter((flow) => flow.ownerPageId !== removeTarget.id))
    if (selectedId === removeTarget.id) setSelectedId(rest[0]?.id ?? '')
    setRemoveTarget(null)
    setEditing(false)
    message.success('已从草稿移除该页面')
  }

  const confirmConvert = () => {
    if (!convertTarget) return
    commit(
      pages.map((page) =>
        page.id === convertTarget.id
          ? {
              ...page,
              type: 'workflow' as const,
              settings: { ...page.settings, hideSubmit: false },
            }
          : page,
      ),
    )
    setFlows((prev) =>
      prev.some((flow) => flow.ownerPageId === convertTarget.id)
        ? prev
        : [...prev, flowFromPage({ ...convertTarget, type: 'workflow' })],
    )
    setConvertTarget(null)
    message.success('已转为流程页面，并创建本页默认流程')
  }

  const renameGroup = (from: string, to: string) => {
    if (to === from) return
    if (groups.includes(to)) {
      message.warning('该分组名称已存在')
      return
    }
    commit(pages.map((page) => (page.group === from ? { ...page, group: to } : page)))
  }

  const deleteGroup = (group: string) => {
    if (group === DEFAULT_GROUP) {
      message.warning(`「${DEFAULT_GROUP}」为默认分组，页面回落到此组，不能删除`)
      return
    }
    commit(pages.map((page) => (page.group === group ? { ...page, group: DEFAULT_GROUP } : page)))
    message.success(`已删除分组「${group}」，组内页面回落到「${DEFAULT_GROUP}」`)
  }

  const saveDraftName = () => {
    const next = draftInput.trim()
    if (!next) return
    setDraftName(next)
    setDraftDialog(false)
    setDirty(true)
    message.success('草稿名称已更新')
  }

  return (
    <div className="st-modal-layer" role="dialog" aria-modal="true" aria-label={`${app.title} · 应用设计`}>
      <div className="st-modal-mask" onClick={requestClose} />
      <div className="st-modal">
        <header className="st-designer-head">
          <div className="st-designer-identity">
            <button
              type="button"
              className="st-icon-btn"
              aria-label={exitPath === '/design' ? '返回应用设计' : '返回应用管理'}
              title={exitPath === '/design' ? '返回应用设计' : '返回应用管理'}
              onClick={requestClose}
            >
              <Icon name="arrow-left" />
            </button>
            <span className="st-designer-icon" aria-hidden="true">
              <Icon name="grid" />
            </span>
            <div>
              <strong>{app.title}</strong>
              <div className="st-design-context">
                应用设计 <span className="st-dot">/</span> 开发环境 <span className="st-dot">·</span>
                <span className={dirty ? 'is-pending' : 'is-saved'}>{dirty ? '有未保存修改' : '草稿已保存'}</span>
              </div>
            </div>
            <details className="st-draft-menu-wrap" ref={draftMenuRef}>
              <summary className="st-draft-menu" title="切换或重命名草稿">
                {draftName} ▾
              </summary>
              <div className="st-draft-menu-body">
                <label className="st-field">
                  <span className="st-field-label">切换草稿</span>
                  <Select defaultValue={draftName} options={[{ label: draftName, value: draftName }]} />
                </label>
                <button
                  type="button"
                  className="st-link-button"
                  onClick={() => {
                    draftMenuRef.current?.removeAttribute('open')
                    setDraftInput(draftName)
                    setDraftDialog(true)
                  }}
                >
                  重命名草稿
                </button>
              </div>
            </details>
          </div>
          <div className="st-designer-actions">
            <Button
              type="button"
              variant="tertiary"
              onClick={() => {
                if (selected) setPreviewTarget(selected)
              }}
            >
              <Icon name="play" size={14} /> 预览
            </Button>
            <Button type="button" variant="primary" onClick={saveDraft}>
              <Icon name="save" size={14} /> 保存草稿
            </Button>
            <Button type="button" variant="tertiary" onClick={copyDesignLink}>
              保存并复制定位链接
            </Button>
            <span className="st-header-divider" />
            <button type="button" className="st-icon-btn" aria-label="关闭应用设计" onClick={requestClose}>
              <Icon name="close" />
            </button>
          </div>
        </header>

        <div className="st-design-tabs">
          <Tabs
            ariaLabel="应用设计模块"
            items={MODULES.map((item) => ({ key: item.id, label: item.label, icon: item.icon }))}
            value={tab}
            onChange={(next) => navigate(`/design/${next}`)}
          />
          <span className="st-design-help">
            {app.source} · {app.owner}
          </span>
        </div>

        {tab === 'pages' ? (
          selected ? (
            editing ? (
              selected.type === 'screen' ? (
                <ScreenStudio
                  doc={screen}
                  onChange={(next) => {
                    setScreen(next)
                    setDirty(true)
                  }}
                  onBack={() => setEditing(false)}
                  onSave={saveDraft}
                  onRelease={() => navigate('/design/release')}
                />
              ) : (
              <PageEditor
                page={selected}
                device={device}
                canUndo={history.length > 0}
                canRedo={future.length > 0}
                onDevice={setDevice}
                onBack={() => setEditing(false)}
                onUndo={undo}
                onRedo={redo}
                onPreview={() => setPreviewTarget(selected)}
                onSave={saveDraft}
                onRelease={() => navigate('/design/release')}
                apis={API_SEED.map((api) => ({ id: api.id, name: api.name }))}
                flow={flows.find((flow) => flow.ownerPageId === selected.id)}
                onFlowChange={(updater) => {
                  setFlows((prev) =>
                    prev.map((flow) => {
                      if (flow.ownerPageId !== selected.id) return flow
                      const next: StudioFlow = JSON.parse(JSON.stringify(flow))
                      updater(next)
                      return next
                    }),
                  )
                  setDirty(true)
                }}
                onFlowSaved={() => setDirty(false)}
                onUpdate={updatePage}
              />
              )
            ) : (
              <div className="st-pages-shell">
                <PageTree
                  pages={pages}
                  selectedId={selected.id}
                  query={query}
                  onQuery={setQuery}
                  onSelect={(id) => {
                    setSelectedId(id)
                    setEditing(false)
                  }}
                  onCreate={openCreate}
                  onEdit={openEdit}
                  onRenameGroup={renameGroup}
                  onDeleteGroup={deleteGroup}
                />
                <PageOverview
                  page={selected}
                  device={device}
                  onDevice={setDevice}
                  onEdit={openEditor}
                  onDelete={() => setRemoveTarget(selected)}
                  onConvert={() => setConvertTarget(selected)}
                  onPreview={() => setPreviewTarget(selected)}
                  onConfigureFlow={() => setEditing(true)}
                />
              </div>
            )
          ) : (
            <div className="st-module-pending">
              <span className="st-pending-icon" aria-hidden="true">
                <Icon name="file" size={22} />
              </span>
              <h2 className="st-title">从第一张页面开始</h2>
              <p className="st-desc">创建流程页面、表单页面或大屏页面，逐步搭建应用。</p>
              <Button type="button" variant="primary" onClick={openCreate}>
                新建页面
              </Button>
            </div>
          )
        ) : tab === 'models' ? (
          <ModelsModule pages={pages} onChange={() => setDirty(true)} onSaved={() => setDirty(false)} />
        ) : tab === 'flows' ? (
          <FlowModule
            pages={pages}
            flows={flows}
            setFlows={setFlows}
            onChange={() => setDirty(true)}
            onSaved={() => setDirty(false)}
          />
        ) : tab === 'api' ? (
          <ApiModule pages={pages} onChange={() => setDirty(true)} onSaved={() => setDirty(false)} />
        ) : tab === 'portal' ? (
          <PortalModule pages={pages} onChange={() => setDirty(true)} onSaved={() => setDirty(false)} />
        ) : tab === 'settings' ? (
          <SettingsModule onChange={() => setDirty(true)} onSaved={() => setDirty(false)} />
        ) : tab === 'release' ? (
          <ReleaseModule
            app={app}
            account={account}
            pages={pages.map((page) => ({ id: page.id, name: page.name }))}
            pageCount={pages.length}
            flowReady={pages.every((page) => page.type !== 'workflow' || page.nodes.length > 0)}
            apiReady
            dictOk
            portalHomeReady={pages.length > 0}
          />
        ) : (
          <div className="st-module-pending">
            <span className="st-pending-icon" aria-hidden="true">
              <Icon name="edit" size={22} />
            </span>
            <h2 className="st-title">{MODULES.find((item) => item.id === tab)?.label}</h2>
            <p className="st-desc">
              该模块对应原型 <code className="mono">{MODULE_SOURCE[tab]}</code>，正在按原型还原。
            </p>
          </div>
        )}
      </div>

      <PageFormDialog
        open={Boolean(formValue)}
        value={formValue}
        groups={groups}
        onChange={setFormValue}
        onCancel={() => setFormValue(null)}
        onSubmit={submitPageForm}
      />

      <RemovePageDialog page={removeTarget} onCancel={() => setRemoveTarget(null)} onConfirm={confirmRemove} />

      <ConvertPageDialog page={convertTarget} onCancel={() => setConvertTarget(null)} onConfirm={confirmConvert} />

      <DiscardDialog
        open={discardOpen}
        onKeepEditing={() => setDiscardOpen(false)}
        onDiscard={() => {
          setDiscardOpen(false)
          setDirty(false)
          navigate(exitPath)
        }}
        onSave={() => {
          setDiscardOpen(false)
          saveDraft()
          navigate(exitPath)
        }}
      />

      <InteractivePreview page={previewTarget} open={Boolean(previewTarget)} onClose={() => setPreviewTarget(null)} />

      <Modal
        open={draftDialog}
        title="修改草稿名称"
        size="md"
        maskClosable={false}
        onClose={() => setDraftDialog(false)}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setDraftDialog(false)}>
              取消
            </Button>
            <Button type="button" variant="primary" onClick={saveDraftName} disabled={!draftInput.trim()}>
              保存草稿
            </Button>
          </>
        }
      >
        <div className="st-dialog-form">
          <label className="st-field">
            <span className="st-field-label is-required">草稿名称</span>
            <Input maxLength={60} value={draftInput} onChange={(nextValue) => setDraftInput(nextValue)} />
          </label>
          <p className="st-dialog-note">只复制设计定义；原草稿、发布包和运行数据保持不变，不恢复历史管理员或发布授权。</p>
        </div>
      </Modal>
    </div>
  )
}
