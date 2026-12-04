import { useMemo, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import { useLowCode } from '../context'
import { PAGE_GROUP_OPTIONS, createPage, uid } from '../data'
import Icon from '../icons'
import type { LcApp, LcModel, PageKind } from '../types'
import { Modal, StatusTag } from '../ui'

const KIND_TONES: Record<PageKind, string> = { 表单: 'is-blue', 列表: 'is-cyan', 看板: 'is-purple', 流程: 'is-amber', 系统: 'is-green' }
const CREATABLE_KINDS: PageKind[] = ['表单', '流程', '列表', '看板']

function uniqueName(base: string, existing: string[]): string {
  if (!existing.includes(base)) return base
  let index = 2
  while (existing.includes(`${base} ${index}`)) index += 1
  return `${base} ${index}`
}

export function PagesTab({ app, onDesignPage }: { app: LcApp; onDesignPage: (pageId: string, tab?: 'form' | 'flow' | 'settings') => void }) {
  const { updateApp } = useLowCode()
  const { showToast } = useToast()
  const [listMode, setListMode] = useState<'pages' | 'flows'>('pages')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [pageName, setPageName] = useState('')
  const [pageKind, setPageKind] = useState<PageKind>('表单')
  const [pageGroup, setPageGroup] = useState('业务办理')
  const [error, setError] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const groups = useMemo(() => [...new Set([...PAGE_GROUP_OPTIONS, ...app.pages.map((page) => page.group)])], [app.pages])
  const visiblePages = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return app.pages.filter((page) => (listMode === 'flows' ? page.kind === '流程' : true) && (!keyword || page.name.toLowerCase().includes(keyword)))
  }, [app.pages, listMode, query])
  const groupedPages = useMemo(() => {
    const map = new Map<string, typeof app.pages>()
    visiblePages.forEach((page) => {
      const key = page.group || '未分组'
      map.set(key, [...(map.get(key) ?? []), page])
    })
    return [...map.entries()]
  }, [visiblePages])
  const selectedPage = useMemo(() => app.pages.find((page) => page.id === selectedId) ?? null, [app.pages, selectedId])

  const submit = () => {
    if (!pageName.trim()) {
      setError('请填写页面名称')
      return
    }
    if (app.pages.some((page) => page.name === pageName.trim())) {
      setError('页面名称已存在')
      return
    }
    const modelId = ['表单', '流程'].includes(pageKind) ? uid('model') : ''
    const page = createPage(pageName.trim(), pageKind, pageGroup, modelId)
    const ownedModel: LcModel | null = modelId
      ? {
          id: modelId,
          name: `${page.name}数据`,
          table: `biz_${modelId.replace(/[^A-Za-z0-9_]/g, '_')}`,
          description: '当前应用自有数据模型',
          source: 'owned',
          titleField: 'id',
          fields: [{ id: `${modelId}_id`, key: 'id', label: '记录ID', type: '文本', required: true, locked: true }],
          records: [],
          refs: [page.name],
          updated: '尚未发布',
        }
      : null
    updateApp(app.id, (current) => ({
      ...current,
      pages: [...current.pages, page],
      models: ownedModel ? [...current.models, ownedModel] : current.models,
      updated: new Date().toISOString().slice(0, 10),
    }))
    setCreateOpen(false)
    setPageName('')
    setPageKind('表单')
    setPageGroup('业务办理')
    setError('')
    showToast(`已新建页面「${page.name}」`)
    onDesignPage(page.id)
  }

  const duplicate = (pageId: string) => {
    const source = app.pages.find((item) => item.id === pageId)
    if (!source) return
    const name = uniqueName(`${source.name} 副本`, app.pages.map((page) => page.name))
    const newPageId = uid('page')
    let nextModelId = source.modelId
    let copiedModel: LcModel | null = null
    if (source.modelId) {
      const model = app.models.find((item) => item.id === source.modelId)
      if (model) {
        nextModelId = uid('model')
        copiedModel = {
          ...JSON.parse(JSON.stringify(model)) as LcModel,
          id: nextModelId,
          name: `${model.name} 副本`,
          table: `biz_${nextModelId.replace(/[^A-Za-z0-9_]/g, '_')}`,
          records: [],
          refs: [name],
          updated: '尚未发布',
        }
      }
    }
    const copy = {
      ...JSON.parse(JSON.stringify(source)),
      id: newPageId,
      name,
      status: '设计中' as const,
      version: '未发布',
      pageVersion: '未发布',
      flowVersion: source.kind === '流程' ? '未发布' : '',
      modelId: nextModelId,
      fields: source.fields.map((field) => ({ ...field, id: uid('field') })),
    }
    updateApp(app.id, (current) => ({
      ...current,
      pages: [...current.pages, copy],
      models: copiedModel ? [...current.models, copiedModel] : current.models,
    }))
    showToast(`已复制页面「${copy.name}」`)
  }

  const requestDelete = (pageId: string) => {
    const page = app.pages.find((item) => item.id === pageId)
    if (!page) return
    if (page.kind === '系统') {
      showToast('内置任务页不可在这里删除', 'error')
      return
    }
    const sourcePage = app.pages.find((item) => item.sourcePageId === page.id)
    if (sourcePage) {
      showToast(`该页面被「${sourcePage.name}」引用，请先处理管理页关联`, 'error')
      return
    }
    const menu = app.portal.menuItems.find((item) => item.pageId === page.id)
    if (menu) {
      showToast(`该页面仍在门户导航「${menu.label}」中，请先在门户管理中移除`, 'error')
      return
    }
    const bound = app.pages.some((item) => item.flowBindings?.some((binding) => binding.flowId === page.id && binding.enabled))
    if (bound) {
      showToast('该流程仍被页面事件引用，请先解除绑定', 'error')
      return
    }
    setDeleteId(page.id)
  }

  return (
    <>
      <div className="lc-pages-panel">
        <aside className="lc-pages-rail">
          <div className="tabs lc-pages-rail-tabs" role="tablist" aria-label="页面与流程视图">
            <button type="button" role="tab" aria-selected={listMode === 'pages'} className={`tabs-item${listMode === 'pages' ? ' is-active' : ''}`} onClick={() => { setListMode('pages'); setSelectedId(null) }}>页面管理</button>
            <button type="button" role="tab" aria-selected={listMode === 'flows'} className={`tabs-item${listMode === 'flows' ? ' is-active' : ''}`} onClick={() => { setListMode('flows'); setSelectedId(null) }}>流程管理</button>
          </div>
          <div className="lc-pages-rail-head">
            <span>{listMode === 'flows' ? '应用流程' : '应用页面'}</span>
            <button type="button" className="lc-icon-btn" aria-label="新建页面" title="新建页面" onClick={() => { setPageKind(listMode === 'flows' ? '流程' : '表单'); setCreateOpen(true) }}><Icon name="plus" size={14} /></button>
          </div>
          <label className="inp is-sm lc-pages-search">
            <Icon name="search" size={14} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索页面" aria-label="搜索页面" />
          </label>
          <div className="lc-pages-rail-list">
            {groupedPages.length === 0 && <p className="lc-pages-rail-empty">{query ? '没有匹配的页面' : listMode === 'flows' ? '还没有流程页面' : '还没有页面'}</p>}
            {groupedPages.map(([group, items]) => (
              <div className="lc-pages-group" key={group}>
                <span className="lc-pages-group-title">{group}</span>
                {items.map((page) => (
                  <button
                    key={page.id}
                    type="button"
                    className={`lc-page-item${selectedId === page.id ? ' is-active' : ''}`}
                    onClick={() => setSelectedId(page.id)}
                  >
                    <span className="lc-page-item-icon"><Icon name={page.kind === '系统' ? 'lock' : page.kind === '流程' ? 'flow' : 'file'} size={14} /></span>
                    <span className="lc-page-item-name">{page.name}</span>
                    <span className={`tag is-light ${KIND_TONES[page.kind]}`}>{page.kind}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div className="lc-pages-rail-foot">
            <span>{visiblePages.length} 个{listMode === 'flows' ? '流程' : '页面'}</span>
            <span>草稿已保存</span>
          </div>
        </aside>

        <section className="lc-pages-main">
          {!selectedPage ? (
            <div className="lc-pages-empty">
              <span className="lc-pages-empty-icon"><Icon name={listMode === 'flows' ? 'flow' : 'file'} size={24} /></span>
              <strong>{listMode === 'flows' ? '从第一个流程开始' : '从第一张页面开始'}</strong>
              <p>{listMode === 'flows' ? '创建流程页面，配置审批节点、字段权限与通知，逐步搭建业务流程。' : '创建流程页面、表单页面或大屏页面，逐步搭建应用。'}</p>
              <Button type="button" variant="primary" onClick={() => { setPageKind(listMode === 'flows' ? '流程' : '表单'); setCreateOpen(true) }}>
                <Icon name="plus" size={14} />新建{listMode === 'flows' ? '流程' : '页面'}
              </Button>
            </div>
          ) : (
            <div className="lc-page-detail">
              <header className="lc-page-detail-head">
                <div className="lc-page-detail-title">
                  <h3>{selectedPage.name}</h3>
                  <span className={`tag is-light ${KIND_TONES[selectedPage.kind]}`}>{selectedPage.kind}</span>
                  <StatusTag status={selectedPage.status} />
                </div>
                <div className="lc-page-detail-actions">
                  <Button type="button" variant="primary" size="small" onClick={() => onDesignPage(selectedPage.id)}><Icon name="edit" size={13} />设计页面</Button>
                  {selectedPage.kind === '流程' && (
                    <Button type="button" variant="secondary" size="small" onClick={() => onDesignPage(selectedPage.id, 'flow')}><Icon name="flow" size={13} />流程设计</Button>
                  )}
                  <Button type="button" variant="secondary" size="small" onClick={() => duplicate(selectedPage.id)}>复制</Button>
                  <Button type="button" variant="secondary" size="small" tone="danger" disabled={selectedPage.kind === '系统'} onClick={() => requestDelete(selectedPage.id)}>删除</Button>
                </div>
              </header>

              <div className="lc-page-detail-grid">
                <div className="lc-read-field"><span className="lc-read-label">页面分组</span><span className="lc-read-value">{selectedPage.group || '—'}</span></div>
                <div className="lc-read-field"><span className="lc-read-label">页面版本</span><span className="lc-read-value">{selectedPage.pageVersion || selectedPage.version || '未发布'}</span></div>
                <div className="lc-read-field"><span className="lc-read-label">流程节点</span><span className="lc-read-value">{selectedPage.kind === '系统' ? '—' : `${selectedPage.flow.nodes.length} 个`}</span></div>
                <div className="lc-read-field"><span className="lc-read-label">表单字段</span><span className="lc-read-value">{selectedPage.fields.length} 个</span></div>
                <div className="lc-read-field"><span className="lc-read-label">数据模型</span><span className="lc-read-value">{app.models.find((model) => model.id === selectedPage.modelId)?.name ?? '—'}</span></div>
                <div className="lc-read-field"><span className="lc-read-label">应用更新</span><span className="lc-read-value">{app.updated || '—'}</span></div>
              </div>

              {selectedPage.kind === '流程' ? (
                <div className="lc-page-detail-block">
                  <h4>流程节点</h4>
                  <div className="lc-page-node-list">
                    {selectedPage.flow.nodes.map((node, index) => (
                      <span className="lc-page-node" key={node.id}>
                        <i>{index + 1}</i>{node.name}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="lc-page-detail-block">
                  <h4>页面字段</h4>
                  {selectedPage.fields.length === 0 ? (
                    <p className="lc-page-detail-hint">尚未添加字段，进入页面设计拖入组件后自动生成。</p>
                  ) : (
                    <div className="lc-page-field-list">
                      {selectedPage.fields.map((field) => (
                        <span className="lc-page-field" key={field.id}>{field.label}</span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>


      <Modal
        open={createOpen}
        title="新建页面"
        description="表单与流程页面会同时创建应用自有模型；列表页可承载业务记录。"
        onClose={() => setCreateOpen(false)}
        width="md"
        footer={<><Button type="button" variant="tertiary" onClick={() => setCreateOpen(false)}>取消</Button><Button type="button" variant="primary" onClick={submit}>创建并设计</Button></>}
      >
        <label className="lc-prop-field">
          <span>页面名称<i className="lc-required">*</i></span>
          <label className={`inp${error ? ' is-error' : ''}`}><input value={pageName} onChange={(event) => { setPageName(event.target.value); setError('') }} placeholder="例如：车辆维修申请" aria-label="页面名称" /></label>
          {error && <small className="lc-field-hint is-error">{error}</small>}
        </label>
        <div className="lc-form-grid">
          <label className="lc-prop-field">
            <span>页面类型</span>
            <Select ariaLabel="页面类型" value={pageKind} options={CREATABLE_KINDS.map((kind) => ({ label: kind, value: kind }))} onChange={(value) => setPageKind(value as PageKind)} />
          </label>
          <label className="lc-prop-field">
            <span>页面分组</span>
            <Select ariaLabel="页面分组" value={pageGroup} options={groups.map((group) => ({ label: group, value: group }))} onChange={(value) => setPageGroup(String(value))} />
          </label>
        </div>
        <div className="lc-prop-tip"><Icon name="info" size={14} />流程页面会预置发起与结束节点；表单页可后续在页面设置中转为流程页面。</div>
      </Modal>

      <Modal
        open={Boolean(deleteId)}
        title="删除页面"
        description="删除后页面内的字段与流程配置同时移除，该操作不可撤销。"
        onClose={() => setDeleteId(null)}
        width="sm"
        footer={<><Button type="button" variant="tertiary" onClick={() => setDeleteId(null)}>取消</Button><Button type="button" variant="primary" tone="danger" onClick={() => {
          if (!deleteId) return
          const target = app.pages.find((page) => page.id === deleteId)
        if (selectedId === deleteId) setSelectedId(null)
          updateApp(app.id, (current) => ({
            ...current,
            pages: current.pages.filter((item) => item.id !== deleteId),
            models: current.models.map((model) => model.id === target?.modelId
              ? { ...model, refs: model.refs.filter((ref) => ref !== target.name) }
              : model),
          }))
          setDeleteId(null)
          showToast(`页面「${target?.name ?? ''}」已删除`)
        }}>确认删除</Button></>}
      >
        <p className="lc-confirm-text">系统页面、被管理页关联、门户菜单或流程事件引用的页面不允许删除。</p>
      </Modal>
    </>
  )
}
