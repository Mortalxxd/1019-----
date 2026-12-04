import { useMemo, useRef, useState } from 'react'
import Icon from '../../../低代码平台/icons'
import { Checkbox, DataTable, Dropdown, Empty, Input, Modal, Tabs, Textarea, message, Select, Button } from '../../../components/ds'
import type { StudioPage } from '../../pageDesignData'
import {
  DEFAULT_SOURCES,
  FIELD_TYPES,
  MODEL_EDIT_TABS,
  MODEL_VIEWS,
  STUDIO_MODELS,
  cloneModel,
  cloneModels,
  countRefs,
  stamp,
  type ModelEditTab,
  type ModelLog,
  type ModelRecord,
  type ModelSource,
  type ModelView,
  type StudioModel,
} from '../../modelDesignData'

/**
 * 03 数据模型（原型 `资源/models-api.js` 的 ModelsPanel）。
 * 左侧按数据资源 / 共享状态筛选，主区实体模型列表·卡片·结构三种视图 + 模型变更记录，
 * 模型设计弹窗四个页签：基本设置 / 字段集合 / 验证器设置 / 索引设置。
 */

type SourceKey = 'all' | 'shared' | string

export default function ModelsModule({
  pages,
  onChange,
  onSaved,
}: {
  pages: StudioPage[]
  onChange: () => void
  /** 保存模型 / 记录后应用层脏标记回落 */
  onSaved: () => void
}) {
  const [models, setModels] = useState<StudioModel[]>(() => cloneModels(STUDIO_MODELS))
  const [sources, setSources] = useState<ModelSource[]>(() => DEFAULT_SOURCES.map((item) => ({ ...item })))
  const [logs, setLogs] = useState<ModelLog[]>([])
  const [source, setSource] = useState<SourceKey>('all')
  const [tab, setTab] = useState<'实体模型' | '数据库日志'>('实体模型')
  const [view, setView] = useState<ModelView>('list')
  const [query, setQuery] = useState('')
  /** 当前展开「更多」菜单的数据资源 id：菜单打开时该行必须保持三点图标可见 */
  const [openSourceMenu, setOpenSourceMenu] = useState<string | null>(null)

  const [draft, setDraft] = useState<StudioModel | null>(null)
  const [editTab, setEditTab] = useState<ModelEditTab>('基本设置')
  const [editError, setEditError] = useState('')
  /** 模型设计弹窗的页签面板常驻叠放（AGENTS.md H1–H6），切换后把目标面板滚回顶部 */
  const panelsRef = useRef<HTMLDivElement>(null)
  const resetPanelScroll = (target: string) => {
    const panel = panelsRef.current?.querySelector<HTMLElement>(`[data-panel="${target}"]`)
    if (panel) panel.scrollTop = 0
  }
  const [deleteTarget, setDeleteTarget] = useState<StudioModel | null>(null)
  const [sourceDraft, setSourceDraft] = useState<ModelSource | null>(null)
  const [sourceMode, setSourceMode] = useState<'new' | 'edit' | 'isolation'>('edit')
  const [sourceError, setSourceError] = useState('')

  /* 「访问业务数据」：原型 dataModel / dataQuery / record* 一组状态 */
  const [dataModelId, setDataModelId] = useState<string | null>(null)
  const [dataQuery, setDataQuery] = useState('')
  const [recordDraft, setRecordDraft] = useState<ModelRecord | null>(null)
  const [recordIndex, setRecordIndex] = useState(-1)
  const [recordView, setRecordView] = useState(false)
  const [recordError, setRecordError] = useState('')

  const dataModel = dataModelId ? (models.find((model) => model.id === dataModelId) ?? null) : null

  const filtered = useMemo(
    () =>
      models.filter((model) => {
        const bySource =
          source === 'all' || (source === 'shared' && model.shared) || model.source === source
        const byQuery = `${model.name} ${model.table}`.toLowerCase().includes(query.trim().toLowerCase())
        return bySource && byQuery
      }),
    [models, source, query],
  )

  const changed = (action: string) => {
    setLogs((prev) => [{ time: stamp(), action, operator: '当前设计者', result: '草稿已保存' }, ...prev])
    onChange()
  }

  const refsOf = (model: StudioModel) => countRefs(pages, model.id)

  /** 数据管理视图里按「所有字段」模糊匹配的记录（原型 records 计算属性） */
  const visibleRecords = useMemo(() => {
    if (!dataModel) return []
    const keyword = dataQuery.trim().toLowerCase()
    if (!keyword) return dataModel.records
    return dataModel.records.filter((record) =>
      dataModel.fields.some((field) => String(record[field.key] ?? '').toLowerCase().includes(keyword)),
    )
  }, [dataModel, dataQuery])

  /* ---------------------------------------------------------------- 模型 */

  const openModel = (model?: StudioModel) => {
    setEditError('')
    setEditTab('基本设置')
    setDraft(
      model
        ? cloneModel(model)
        : {
            id: `model_${Date.now().toString(36)}`,
            name: '',
            table: '',
            source: source === 'all' || source === 'shared' ? 'owned' : source,
            usage: 'storage',
            description: '',
            titleField: '',
            shared: false,
            softDelete: true,
            tree: false,
            auditTime: true,
            auditUser: true,
            owner: '当前设计者',
            updated: stamp(),
            fields: [{ key: 'id', label: '记录ID', type: '文本', required: false, locked: true }],
            validators: [],
            indexes: [],
            writeGuard: { enabled: false, apiId: '', allowedPath: 'allowed', reasonPath: 'reason' },
            records: [],
          },
    )
  }

  const patchDraft = (patch: Partial<StudioModel>) => setDraft((current) => (current ? { ...current, ...patch } : current))

  const saveModel = () => {
    if (!draft) return
    if (!draft.name.trim()) {
      setEditError('请填写模型名称。')
      return
    }
    if (!draft.table.trim()) {
      setEditError(draft.usage === 'query' ? '请填写结构标识。' : '请填写表名。')
      return
    }
    const exists = models.some((model) => model.id === draft.id)
    const saved = { ...draft, updated: stamp(), sync: '草稿待发布' }
    setModels((prev) => (exists ? prev.map((model) => (model.id === draft.id ? saved : model)) : [...prev, saved]))
    changed(`${exists ? '修改模型：' : '新建模型：'}${saved.name}`)
    setDraft(null)
    onSaved()
    message.success(`${saved.name}已保存到草稿`)
  }

  const toggleShare = (model: StudioModel) => {
    const next = !model.shared
    setModels((prev) => prev.map((item) => (item.id === model.id ? { ...item, shared: next, updated: stamp() } : item)))
    changed(`${next ? '标记共享资源：' : '取消共享标记：'}${model.name}`)
    message.success(next ? '已标记为应用可共享资源；实际消费者仍需获权。' : '已取消共享标记。')
  }

  const requestRemove = (model: StudioModel) => {
    const refs = refsOf(model)
    if (refs) {
      message.warning(`「${model.name}」被 ${refs} 个页面引用，请先解除引用。`)
      return
    }
    setDeleteTarget(model)
  }

  const confirmRemove = () => {
    if (!deleteTarget) return
    setModels((prev) => prev.filter((model) => model.id !== deleteTarget.id))
    changed(`删除模型：${deleteTarget.name}`)
    setDeleteTarget(null)
    message.success('已从草稿移除该模型')
  }

  const openData = (model: StudioModel) => {
    if (model.usage === 'query') {
      message.warning(`「${model.name}」是查询结果结构，不存储业务记录。`)
      return
    }
    if (refsOf(model) === 0) {
      message.warning(`「${model.name}」尚未关联业务页面，当前没有可访问的数据入口。`)
      return
    }
    setDataModelId(model.id)
    setDataQuery('')
  }

  /* ---------------------------------------------------------- 业务记录 */

  const patchModel = (modelId: string, updater: (model: StudioModel) => StudioModel) =>
    setModels((prev) => prev.map((model) => (model.id === modelId ? updater(model) : model)))

  const readOnlySource = (model: StudioModel) => sources.find((item) => item.id === model.source)?.kind === '只读引用'

  /** 原型 recordCheck()：必填、数值、验证器、唯一索引 */
  const checkRecord = (model: StudioModel, record: ModelRecord, ignore = -1) => {
    if (record.id && model.records.some((item, index) => index !== ignore && item.id === record.id)) return '记录ID不能重复'
    for (const field of model.fields) {
      if (field.key === 'id') continue
      if (field.required && !String(record[field.key] ?? '').trim()) return `${field.label}不能为空`
      if (['整数', '小数', 'integer', 'number'].includes(field.type) && record[field.key] !== '' && record[field.key] !== undefined) {
        if (!Number.isFinite(Number(record[field.key]))) return `${field.label}需要有效数值`
        if (['整数', 'integer'].includes(field.type) && !Number.isInteger(Number(record[field.key]))) return `${field.label}需要整数`
      }
    }
    for (const validator of model.validators) {
      if (validator.type === '最大长度' && String(record[validator.field] ?? '').length > Number(validator.param)) {
        return validator.message
      }
    }
    for (const index of model.indexes.filter((item) => item.unique)) {
      const duplicated = model.records.some(
        (item, position) => position !== ignore && item[index.field] === record[index.field] && record[index.field] !== '',
      )
      if (duplicated) return `${index.name}不允许重复值`
    }
    return ''
  }

  const openRecord = (record?: ModelRecord, index = -1, view = false) => {
    if (!dataModel) return
    if (!view && readOnlySource(dataModel)) {
      message.warning('标准资产引用只读，请通过所属业务服务维护。')
      return
    }
    setRecordError('')
    setRecordView(view)
    setRecordIndex(index)
    setRecordDraft(
      record
        ? { ...record }
        : {
            ...Object.fromEntries(dataModel.fields.map((field) => [field.key, field.defaultValue ?? ''])),
            id: '',
          },
    )
  }

  const saveRecord = () => {
    if (!dataModel || !recordDraft) return
    const next = { ...recordDraft }
    if (recordIndex < 0 && !next.id) next.id = `R-${Date.now().toString(36).toUpperCase()}`
    const error = checkRecord(dataModel, next, recordIndex)
    if (error) {
      setRecordError(error)
      return
    }
    patchModel(dataModel.id, (model) => ({
      ...model,
      records:
        recordIndex < 0
          ? [...model.records, next]
          : model.records.map((item, index) => (index === recordIndex ? next : item)),
    }))
    changed(`维护记录：${dataModel.name}`)
    setRecordDraft(null)
    message.success('记录已保存。')
  }

  const removeRecord = (record: ModelRecord) => {
    if (!dataModel) return
    if (readOnlySource(dataModel)) {
      message.warning('当前数据资源为只读引用。')
      return
    }
    if (pages.some((page) => page.modelId === dataModel.id && page.type === 'workflow')) {
      message.warning('流程业务记录请从对应流程管理页处理，不能从模型层绕过流程删除。')
      return
    }
    patchModel(dataModel.id, (model) => ({ ...model, records: model.records.filter((item) => item.id !== record.id) }))
    changed(`删除记录：${dataModel.name}`)
  }

  const exportRecords = () => {
    if (!dataModel) return
    const fields = dataModel.fields
    const rows = [
      fields.map((field) => field.label),
      ...dataModel.records.map((record) => fields.map((field) => record[field.key] ?? '')),
    ]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${dataModel.name}.csv`
    link.click()
    URL.revokeObjectURL(url)
    message.success('已导出当前筛选的记录。')
  }

  /* ---------------------------------------------------------- 字段与规则 */

  const patchFields = (updater: (fields: StudioModel['fields']) => StudioModel['fields']) => {
    if (!draft) return
    patchDraft({ fields: updater(draft.fields) })
  }

  const addField = () => {
    if (!draft) return
    const key = `field_${Date.now().toString(36)}`
    patchFields((fields) => [...fields, { key, label: '新字段', type: '文本', required: false }])
  }

  /* -------------------------------------------------------------- 数据资源 */

  const openSource = (item: ModelSource | null, mode: 'new' | 'edit' | 'isolation') => {
    setSourceMode(mode)
    setSourceError('')
    setSourceDraft(item ? { ...item } : { id: `source_${Date.now().toString(36)}`, name: '', kind: '应用自有', isolation: '按企业隔离' })
  }

  const saveSource = () => {
    if (!sourceDraft) return
    if (!sourceDraft.name.trim()) {
      setSourceError('请填写数据源名称。')
      return
    }
    if (sources.some((item) => item.id !== sourceDraft.id && item.name === sourceDraft.name)) {
      setSourceError('数据源名称已存在。')
      return
    }
    const next: ModelSource = {
      ...sourceDraft,
      isolation: sourceDraft.kind === '只读引用' ? '沿用资产授权' : '按企业隔离',
    }
    const exists = sources.some((item) => item.id === next.id)
    setSources((prev) => (exists ? prev.map((item) => (item.id === next.id ? next : item)) : [...prev, next]))
    changed(`${exists ? '修改' : '新增'}数据资源：${next.name}`)
    setSourceDraft(null)
    message.success('数据资源已保存')
  }

  const removeSource = (item: ModelSource) => {
    const used = models.filter((model) => model.source === item.id)
    if (used.length) {
      message.warning(`该数据资源被${used.map((model) => model.name).join('、')}使用，请先调整模型来源。`)
      return
    }
    setSources((prev) => prev.filter((row) => row.id !== item.id))
    if (source === item.id) setSource('all')
    changed(`删除未使用数据资源：${item.name}`)
    message.success('已移除未使用的应用数据资源引用。')
  }

  const sourceLabel = (id: string) => sources.find((item) => item.id === id)?.name ?? id

  return (
    <>
      <div className="st-models">
        <aside className="st-model-filter" aria-label="数据资源">
          <div className="st-tree-head">
            <strong>数据资源</strong>
            <button
              type="button"
              className="st-icon-btn is-primary"
              aria-label="新建数据资源"
              title="新建数据资源"
              onClick={() => openSource(null, 'new')}
            >
              <Icon name="plus" />
            </button>
          </div>

          <button
            type="button"
            className={`st-model-filter-item${source === 'all' ? ' is-active' : ''}`}
            onClick={() => {
              setSource('all')
              setDataModelId(null)
            }}
          >
            <Icon name="database" size={14} />
            <span>全部模型</span>
            <span className="st-model-count">{models.length}</span>
          </button>

          <h4>应用数据</h4>
          {sources.map((item) => {
            const isActive = source === item.id
            const menuOpen = openSourceMenu === item.id
            return (
              <div key={item.id} className={`st-model-filter-row${isActive ? ' is-active' : ''}${menuOpen ? ' is-menu-open' : ''}`}>
                <button
                  type="button"
                  className={`st-model-filter-item${isActive ? ' is-active' : ''}`}
                  onClick={() => {
                    setSource(item.id)
                    setDataModelId(null)
                  }}
                >
                  <Icon name="table" size={14} />
                  <span className="st-model-resource">
                    {item.name}
                    <small>{item.kind}</small>
                  </span>
                </button>
                {/* 右侧尾部：默认显示模型计数，悬停或菜单打开时换成三点更多按钮 */}
                <span className="st-model-row-tail">
                  <span className="st-model-count">{models.filter((model) => model.source === item.id).length}</span>
                  <span className="st-model-more">
                    <Dropdown
                      placement="bottom-end"
                      ariaLabel={`${item.name}更多操作`}
                      onOpenChange={(next) => setOpenSourceMenu(next ? item.id : null)}
                      items={[
                        { key: 'edit', label: '编辑', onSelect: () => openSource(item, 'edit') },
                        { key: 'isolation', label: '数据隔离', onSelect: () => openSource(item, 'isolation') },
                        { key: 'delete', label: '删除', danger: true, onSelect: () => removeSource(item) },
                      ]}
                    >
                      <button type="button" className="st-icon-btn" aria-label={`${item.name}更多操作`}>
                        <Icon name="more" size={14} />
                      </button>
                    </Dropdown>
                  </span>
                </span>
              </div>
            )
          })}

          <h4>复用资源</h4>
          <button
            type="button"
            className={`st-model-filter-item${source === 'shared' ? ' is-active' : ''}`}
            onClick={() => {
              setSource('shared')
              setDataModelId(null)
            }}
          >
            <Icon name="share" size={14} />
            <span>共享的数据</span>
            <span className="st-model-count">{models.filter((model) => model.shared).length}</span>
          </button>

          <p className="st-model-filter-foot">
            当前应用的数据空间
            <br />
            业务模型与标准资产引用分别管理
          </p>
        </aside>

        <main className="st-model-main">
          {dataModel ? (
            <>
              <header className="st-model-head">
                <div>
                  <Button
                    type="button"
                    variant="text" size="small"
                    onClick={() => setDataModelId(null)}
                  >
                    <Icon name="arrow-left" size={14} /> 返回模型列表
                  </Button>
                  <h2>{dataModel.name} · 数据管理</h2>
                  <p>当前应用 / 本地演示数据</p>
                </div>
                <span className="tag is-light">{dataModel.records.length} 条记录</span>
              </header>

              <div className="st-model-record-filter">
                <span>关键字</span>
                <div className="st-search">
                  <Input
                    prefixIcon="search"
                    placeholder="搜索当前模型所有字段"
                    ariaLabel="搜索当前模型所有字段"
                    value={dataQuery}
                    onChange={(nextValue) => setDataQuery(nextValue)}
                  />
                </div>
                <Button type="button" variant="tertiary" size="small" onClick={() => setDataQuery('')}>
                  重置
                </Button>
              </div>

              <div className="st-model-toolbar">
                <div className="st-model-toolbar-group">
                  <Button type="button" variant="primary" onClick={() => openRecord()}>
                    <Icon name="plus" size={14} /> 新增记录
                  </Button>
                  <Button
                    type="button"
                    variant="tertiary"
                    onClick={() => message.warning('上传 Excel / CSV 数据由「数据底座」承接，尚未接入本工作区。')}
                  >
                    上传 Excel / CSV 数据
                  </Button>
                  <Button type="button" variant="tertiary" onClick={exportRecords}>
                    导出数据
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="text" size="small"
                  onClick={() => message.success('已从当前应用草稿重新读取演示记录。')}
                >
                  ↻ 刷新
                </Button>
              </div>

              <DataTable
                columns={[
                  ...dataModel.fields.map((field) => ({
                    key: field.key,
                    title: field.label,
                    render: (record: ModelRecord) => record[field.key] ?? '—',
                  })),
                  {
                    key: 'actions',
                    title: '操作',
                    width: 200,
                    ellipsis: false,
                    render: (record: ModelRecord) => (
                      <span className="ds-table-actions">
                        <Button
                          type="button"
                          variant="text"
                          size="small"
                          onClick={() => openRecord(record, dataModel.records.indexOf(record), true)}
                        >
                          查看
                        </Button>
                        <Button
                          type="button"
                          variant="text"
                          size="small"
                          onClick={() => openRecord(record, dataModel.records.indexOf(record))}
                        >
                          编辑
                        </Button>
                        <Button
                          type="button"
                          variant="text"
                          size="small"
                          tone="danger"
                          onClick={() => removeRecord(record)}
                        >
                          删除
                        </Button>
                      </span>
                    ),
                  },
                ]}
                rows={visibleRecords}
                rowKey={(record) => record.id}
                pageSize={Math.max(visibleRecords.length, 10)}
                empty={
                  <Empty
                    size="sm"
                    title={dataQuery ? '没有符合查询条件的记录' : '当前模型暂无演示记录'}
                  />
                }
                minWidth={dataModel.fields.length * 160 + 200}
              />
            </>
          ) : (
            <>
          <header className="st-model-head">
            <div>
              <h2>数据模型</h2>
              <p>定义业务对象，让表单、流程和接口使用同一份数据结构。</p>
            </div>
            <span className="tag is-blue">应用级资源</span>
          </header>

          <Tabs
            ariaLabel="数据模型分区"
            value={tab}
            onChange={(key) => setTab(key as '实体模型' | '数据库日志')}
            items={[
              { key: '实体模型', label: '实体模型' },
              { key: '数据库日志', label: '数据库日志' },
            ]}
          />

          {tab === '实体模型' ? (
            <>
              <div className="st-model-toolbar">
                <div className="st-model-toolbar-group">
                  <Button type="button" variant="primary" onClick={() => openModel()}>
                    <Icon name="plus" size={14} /> 新建实体模型
                  </Button>
                  <Button
                    type="button"
                    variant="tertiary"
                    onClick={() => message.warning('通过 Excel / CSV 创建模型在「数据底座」模块承接，尚未接入本工作区。')}
                  >
                    通过 Excel / CSV 创建
                  </Button>
                </div>
                <div className="st-model-toolbar-group">
                  <div className="st-search">
                    <Input
                      prefixIcon="search"
                      placeholder="搜索模型名称 / 表名"
                      ariaLabel="搜索数据模型"
                      value={query}
                      onChange={(nextValue) => setQuery(nextValue)}
                    />
                  </div>
                  <Tabs
                    variant="segment"
                    ariaLabel="模型视图"
                    value={view}
                    onChange={(key) => setView(key as ModelView)}
                    items={MODEL_VIEWS.map((item) => ({ key: item.key, label: item.label }))}
                  />
                </div>
              </div>

              {filtered.length === 0 ? (
                <Empty
                  size="lg"
                  illustration="search"
                  title="暂无匹配的模型"
                  description="调整搜索条件，或在当前应用中新建模型。"
                />
              ) : view === 'list' ? (
                <DataTable
                  columns={[
                    {
                      key: 'name',
                      title: '模型名称',
                      width: 240,
                      ellipsis: false,
                      render: (model) => (
                        <span className="ds-cell-stack">
                          <button type="button" className="st-model-name" onClick={() => openModel(model)}>
                            {model.name}
                          </button>
                          <small className="st-model-cell-note">
                            {model.fields.length} 个字段 · {refsOf(model)} 个引用
                          </small>
                        </span>
                      ),
                    },
                    {
                      key: 'table',
                      title: '表名',
                      width: 180,
                      render: (model) => <span className="mono">{model.table}</span>,
                    },
                    {
                      key: 'shared',
                      title: '共享',
                      width: 110,
                      render: (model) => (
                        <span className={`tag ${model.shared ? 'is-blue' : 'is-sky'}`}>
                          {model.shared ? '已共享' : '仅本应用'}
                        </span>
                      ),
                    },
                    { key: 'owner', title: '创建人', width: 100 },
                    { key: 'updated', title: '修改时间', width: 150 },
                    {
                      key: 'state',
                      title: '定义状态',
                      width: 120,
                      render: (model) => (
                        <span className={`tag ${model.sync ? 'is-orange' : 'is-green'}`}>
                          {model.sync || '已配置'}
                        </span>
                      ),
                    },
                    {
                      key: 'actions',
                      title: '操作',
                      width: 280,
                      ellipsis: false,
                      render: (model) => (
                        <span className="ds-table-actions">
                          <Button type="button" variant="text" size="small" onClick={() => openModel(model)}>
                            模型设计
                          </Button>
                          <Button type="button" variant="text" size="small" onClick={() => openData(model)}>
                            数据管理
                          </Button>
                          <Button type="button" variant="text" size="small" onClick={() => toggleShare(model)}>
                            {model.shared ? '取消共享' : '设为共享'}
                          </Button>
                          <Button
                            type="button"
                            variant="text"
                            size="small"
                            tone="danger"
                            onClick={() => requestRemove(model)}
                          >
                            删除模型
                          </Button>
                        </span>
                      ),
                    },
                  ]}
                  rows={filtered}
                  rowKey={(model) => model.id}
                  minWidth={1180}
                />
              ) : view === 'card' ? (
                <div className="st-model-cards">
                  {filtered.map((model) => (
                    <article className="st-model-card" key={model.id}>
                      <h3>{model.name}</h3>
                      <span className="mono st-model-card-table">{model.table}</span>
                      <p>{model.description || '尚未填写模型说明'}</p>
                      <span className="tag is-sky">{model.fields.length} 个字段</span>
                      <div className="st-model-card-foot">
                        <Button type="button" variant="text" size="small" onClick={() => openModel(model)}>
                          模型设计
                        </Button>
                        <Button type="button" variant="text" size="small" onClick={() => openData(model)}>
                          数据管理 →
                        </Button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="st-model-graph">
                  {filtered.map((model) => (
                    <article className="st-model-graph-card" key={model.id}>
                      <strong>{model.name}</strong>
                      {model.fields.map((field) => (
                        <div key={field.key} className="st-model-graph-field">
                          {field.label}
                          <span>{field.type}</span>
                        </div>
                      ))}
                      <Button type="button" variant="text" size="small" onClick={() => openModel(model)}>
                        编辑结构 →
                      </Button>
                    </article>
                  ))}
                </div>
              )}

              {/* 列表视图的条数由表格翻页器给出，这里不再重复 */}
              <div className="st-model-pager">
                {view !== 'list' && <span>共 {filtered.length} 个模型</span>}
                <span>当前应用 · 草稿空间</span>
              </div>
            </>
          ) : logs.length ? (
            <>
              <p className="st-inspector-note">此处为本地配置与数据操作记录，未连接数据库执行日志。</p>
              <DataTable
                columns={[
                  { key: 'time', title: '时间', width: 180, render: (item) => <span className="mono">{item.time}</span> },
                  { key: 'action', title: '操作' },
                  { key: 'operator', title: '操作者', width: 120 },
                  { key: 'result', title: '结果', width: 140 },
                ]}
                rows={logs}
                rowKey={(item) => `${item.time}-${item.action}-${item.operator}`}
                minWidth={720}
              />
            </>
          ) : (
            <Empty
              size="lg"
              illustration="data"
              title="暂无操作记录"
              description="保存模型或维护数据后，记录将显示在这里。"
            />
          )}
            </>
          )}
        </main>
      </div>

      {/* ---------------------------------------------------- 模型设计弹窗 */}
      <Modal
        open={Boolean(draft)}
        title={`模型设计 · ${draft?.name || '新增模型'}`}
        size="xl"
        maskClosable={false}
        subHeader={
          draft ? (
            <Tabs
              ariaLabel="模型设计分区"
              value={editTab}
              onChange={(key) => {
                setEditTab(key as ModelEditTab)
                setEditError('')
                resetPanelScroll(key)
              }}
              items={MODEL_EDIT_TABS.map((item) => ({ key: item, label: item }))}
            />
          ) : undefined
        }
        onClose={() => setDraft(null)}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setDraft(null)}>
              取消
            </Button>
            <Button type="button" variant="primary" onClick={saveModel}>
              保存模型
            </Button>
          </>
        }
      >
        {draft && (
          <div className="st-model-editor">
            <div className="st-tab-panels" ref={panelsRef}>
              {MODEL_EDIT_TABS.map((name) => (
                <div key={name} className={`st-tab-panel${editTab === name ? ' is-active' : ''}`} data-panel={name}>
              {name === '基本设置' && (
              <div className="st-model-form">
                <label className="st-field">
                  <span className="st-field-label is-required">模型名称</span>
                  <Input
                    placeholder="例如：企业人员"
                    value={draft.name}
                    onChange={(nextValue) => patchDraft({ name: nextValue })}
                  />
                </label>
                <label className="st-field">
                  <span className="st-field-label">模型用途</span>
                  <Select value={draft.usage} onChange={(nextValue) => patchDraft({ usage: nextValue as StudioModel['usage'] })} options={[{ label: '业务数据存储', value: 'storage' }, { label: '查询结果结构（不建表）', value: 'query' }]} />
                </label>
                <label className="st-field">
                  <span className="st-field-label is-required">{draft.usage === 'query' ? '结构标识' : '表名'}</span>
                  <Input
                    placeholder="例如：hr_personnel"
                    value={draft.table}
                    onChange={(nextValue) => patchDraft({ table: nextValue })}
                  />
                </label>
                <label className="st-field is-span">
                  <span className="st-field-label">模型说明</span>
                  <Textarea
                    rows={3}
                    placeholder="描述这个模型负责维护的业务对象"
                    value={draft.description}
                    onChange={(nextValue) => patchDraft({ description: nextValue })}
                  />
                </label>
                <label className="st-field">
                  <span className="st-field-label">标题字段</span>
                  <Select
                    value={draft.titleField}
                    onChange={(nextValue) => patchDraft({ titleField: nextValue })}
                    options={[
                      { label: '请选择', value: '' },
                      ...draft.fields.map((field) => ({ label: `${field.label} · ${field.key}`, value: field.key })),
                    ]}
                  />
                </label>
                <label className="st-field">
                  <span className="st-field-label">数据资源</span>
                  <Select value={draft.source} onChange={(nextValue) => patchDraft({ source: nextValue })} options={[...sources.map((item) => ({ label: item.name, value: item.id }))]} />
                </label>
                {draft.usage !== 'query' && (
                  <>
                    <Checkbox
                      label="软删除"
                      checked={draft.softDelete}
                      onChange={(next) => patchDraft({ softDelete: next })}
                    />
                    <Checkbox label="树形结构" checked={draft.tree} onChange={(next) => patchDraft({ tree: next })} />
                    <Checkbox
                      label="记录创建 / 修改时间"
                      checked={draft.auditTime}
                      onChange={(next) => patchDraft({ auditTime: next })}
                    />
                    <Checkbox
                      label="记录操作人"
                      checked={draft.auditUser}
                      onChange={(next) => patchDraft({ auditUser: next })}
                    />
                  </>
                )}
              </div>
            )}

            {name === '字段集合' && (
              <div className="st-model-editor-body">
                <div className="st-model-editor-head">
                  <h4>业务字段</h4>
                  <Button type="button" variant="secondary" size="small" onClick={addField}>
                    <Icon name="plus" size={13} />添加字段
                  </Button>
                </div>
                <div className="table-wrap">
                  <table className="ds-table st-model-field-table">
                    <thead>
                      <tr>
                        <th>字段名</th>
                        <th>显示标题</th>
                        <th>字段类型</th>
                        <th>默认值</th>
                        <th>必填</th>
                        <th>操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {draft.fields.map((field, index) => {
                        const locked = Boolean(field.locked) || field.key === 'id'
                        return (
                          <tr key={field.key}>
                            <td>
                              <Input
                                ariaLabel="字段名"
                                disabled={locked}
                                value={field.key}
                                onChange={(nextValue) =>
                                  patchFields((fields) =>
                                    fields.map((item, i) => (i === index ? { ...item, key: nextValue } : item)),
                                  )
                                }
                              />
                            </td>
                            <td>
                              <Input
                                ariaLabel="显示标题"
                                value={field.label}
                                onChange={(nextValue) =>
                                  patchFields((fields) =>
                                    fields.map((item, i) => (i === index ? { ...item, label: nextValue } : item)),
                                  )
                                }
                              />
                            </td>
                            <td>
                              <Select value={field.type} disabled={field.key === 'id'} onChange={(nextValue) =>
                                  patchFields((fields) =>
                                    fields.map((item, i) => (i === index ? { ...item, type: nextValue } : item)),
                                  )} options={[...FIELD_TYPES.map((type) => ({ label: type, value: type }))]} />
                            </td>
                            <td>
                              <Input
                                ariaLabel="默认值"
                                disabled={field.key === 'id'}
                                value={field.defaultValue ?? ''}
                                onChange={(nextValue) =>
                                  patchFields((fields) =>
                                    fields.map((item, i) =>
                                      i === index ? { ...item, defaultValue: nextValue } : item,
                                    ),
                                  )
                                }
                              />
                            </td>
                            <td>
                              <Checkbox
                                ariaLabel="必填"
                                disabled={field.key === 'id'}
                                checked={field.required}
                                onChange={(next) =>
                                  patchFields((fields) =>
                                    fields.map((item, i) => (i === index ? { ...item, required: next } : item)),
                                  )
                                }
                              />
                            </td>
                            <td>
                              <Button
                                type="button"
                                variant="text" tone="danger"
                                disabled={locked}
                                onClick={() => patchFields((fields) => fields.filter((_, i) => i !== index))}
                              >
                                删除
                              </Button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {name === '验证器设置' && (
              <div className="st-model-editor-body">
                <div className="st-model-editor-intro">
                  <div className="st-model-editor-head">
                    <h4>写入前校验</h4>
                    <Checkbox
                      label="启用"
                      checked={draft.writeGuard.enabled}
                      disabled={draft.source !== 'owned' || draft.usage === 'query'}
                      onChange={(next) => patchDraft({ writeGuard: { ...draft.writeGuard, enabled: next } })}
                    />
                  </div>
                  <p className="st-inspector-note">
                    为同一模型设置统一的写入条件，复用页面、流程和业务 API 按适用版本执行。校验未通过时，本次数据修改不保存。
                  </p>
                </div>
                {draft.writeGuard.enabled && (
                  <div className="st-model-form">
                    <label className="st-field is-span">
                      <span className="st-field-label is-required">只读校验 API</span>
                      <Select value={draft.writeGuard.apiId} onChange={(nextValue) =>
                          patchDraft({ writeGuard: { ...draft.writeGuard, apiId: nextValue } })} options={[{ label: '搜索并选择校验 API', value: '' }, { label: '人员资格校验', value: 'api-verify' }, { label: '企业范围校验', value: 'api-scope' }]} />
                      <small>API 接收系统提供的 write 对象，检查本次修改内容、记录归属与操作上下文。</small>
                    </label>
                    <label className="st-field">
                      <span className="st-field-label is-required">是否允许写入</span>
                      <Select defaultValue={''} options={[{ label: '选择布尔结果字段', value: '' }, { label: 'allowed', value: 'allowed' }]} />
                    </label>
                    <label className="st-field">
                      <span className="st-field-label is-required">未通过的原因</span>
                      <Select defaultValue={''} options={[{ label: '选择文本结果字段', value: '' }, { label: 'reason', value: 'reason' }]} />
                    </label>
                    <p className="st-dialog-note is-span">
                      发布后，新流程采用新版本；在途流程及其任务内写入沿用原快照。普通数据维护采用当前发布版本。
                    </p>
                  </div>
                )}

                <div className="st-model-editor-head">
                  <h4>字段校验规则</h4>
                  <Button
                    type="button"
                    variant="secondary" size="small"
                    onClick={() =>
                      patchDraft({
                        validators: [
                          ...draft.validators,
                          {
                            field: draft.fields.find((field) => field.key !== 'id')?.key ?? 'id',
                            type: '最大长度',
                            param: '50',
                            message: '请输入正确的内容',
                            onChange: true,
                          },
                        ],
                      })
                    }
                  >
                    <Icon name="plus" size={13} />新增规则
                  </Button>
                </div>
                <div className="table-wrap">
                  <table className="ds-table">
                    <thead>
                      <tr>
                        <th>字段</th>
                        <th>类型</th>
                        <th>参数</th>
                        <th>错误提示</th>
                        <th>修改即验证</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {draft.validators.map((rule, index) => (
                        <tr key={index}>
                          <td>
                            <Select value={rule.field} onChange={(nextValue) =>
                                patchDraft({
                                  validators: draft.validators.map((item, i) =>
                                    i === index ? { ...item, field: nextValue } : item,
                                  ),
                                })} options={[...draft.fields.map((field) => ({ label: field.label, value: field.key }))]} />
                          </td>
                          <td>最大长度</td>
                          <td>
                            <div className="st-model-param">
                              <Input
                                type="number"
                                min={1}
                                value={rule.param}
                                onChange={(nextValue) =>
                                  patchDraft({
                                    validators: draft.validators.map((item, i) =>
                                      i === index ? { ...item, param: nextValue } : item,
                                    ),
                                  })
                                }
                              />
                            </div>
                          </td>
                          <td>
                            <Input
                              ariaLabel="错误提示"
                              value={rule.message}
                              onChange={(nextValue) =>
                                patchDraft({
                                  validators: draft.validators.map((item, i) =>
                                    i === index ? { ...item, message: nextValue } : item,
                                  ),
                                })
                              }
                            />
                          </td>
                          <td>
                            <Checkbox
                              ariaLabel="修改即验证"
                              checked={rule.onChange}
                              onChange={(next) =>
                                patchDraft({
                                  validators: draft.validators.map((item, i) =>
                                    i === index ? { ...item, onChange: next } : item,
                                  ),
                                })
                              }
                            />
                          </td>
                          <td>
                            <Button
                              type="button"
                              variant="text" tone="danger"
                              onClick={() =>
                                patchDraft({ validators: draft.validators.filter((_, i) => i !== index) })
                              }
                            >
                              删除
                            </Button>
                          </td>
                        </tr>
                      ))}
                      {draft.validators.length === 0 && (
                        <tr>
                          <td colSpan={6} className="st-model-empty-cell">
                            尚未添加验证规则
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {name === '索引设置' && (
              <div className="st-model-editor-body">
                <div className="st-model-editor-head">
                  <h4>模型索引</h4>
                  <Button
                    type="button"
                    variant="secondary" size="small"
                    onClick={() => patchDraft({ indexes: [...draft.indexes, { name: '', field: '', unique: false }] })}
                  >
                    <Icon name="plus" size={13} />新增索引
                  </Button>
                </div>
                <div className="table-wrap">
                  <table className="ds-table">
                    <thead>
                      <tr>
                        <th>索引名称</th>
                        <th>字段</th>
                        <th>是否唯一</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {draft.indexes.map((indexItem, index) => (
                        <tr key={index}>
                          <td>
                            <Input
                              ariaLabel="索引名称"
                              value={indexItem.name}
                              onChange={(nextValue) =>
                                patchDraft({
                                  indexes: draft.indexes.map((item, i) =>
                                    i === index ? { ...item, name: nextValue } : item,
                                  ),
                                })
                              }
                            />
                          </td>
                          <td>
                            <Select
                              value={indexItem.field}
                              onChange={(nextValue) =>
                                patchDraft({
                                  indexes: draft.indexes.map((item, i) =>
                                    i === index ? { ...item, field: nextValue } : item,
                                  ),
                                })
                              }
                              options={[
                                { label: '选择字段', value: '' },
                                ...draft.fields.map((field) => ({
                                  label: `${field.label} · ${field.key}`,
                                  value: field.key,
                                })),
                              ]}
                            />
                          </td>
                          <td>
                            <Checkbox
                              ariaLabel="是否唯一"
                              checked={indexItem.unique}
                              onChange={(next) =>
                                patchDraft({
                                  indexes: draft.indexes.map((item, i) =>
                                    i === index ? { ...item, unique: next } : item,
                                  ),
                                })
                              }
                            />
                          </td>
                          <td>
                            <Button
                              type="button"
                              variant="text" tone="danger"
                              onClick={() => patchDraft({ indexes: draft.indexes.filter((_, i) => i !== index) })}
                            >
                              删除
                            </Button>
                          </td>
                        </tr>
                      ))}
                      {draft.indexes.length === 0 && (
                        <tr>
                          <td colSpan={4} className="st-model-empty-cell">
                            尚未配置索引
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
                </div>
              ))}
            </div>

            {editError && (
              <p className="st-model-error" role="alert">
                {editError}
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* -------------------------------------------------- 删除模型确认 */}
      <Modal
        open={Boolean(deleteTarget)}
        title="删除模型"
        size="sm"
        maskClosable={false}
        onClose={() => setDeleteTarget(null)}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setDeleteTarget(null)}>
              取消
            </Button>
            <Button type="button" variant="primary" tone="danger" onClick={confirmRemove}>
              确认删除
            </Button>
          </>
        }
      >
        <p className="st-dialog-text">
          确认删除模型「{deleteTarget?.name}」？已发布版本与业务记录保留，草稿中的字段与校验规则一并移除。
        </p>
      </Modal>

      {/* ------------------------------------------------ 数据资源编辑弹窗 */}
      <Modal
        open={Boolean(sourceDraft)}
        title={sourceMode === 'new' ? '新建数据资源' : sourceMode === 'isolation' ? '数据隔离设置' : '编辑数据资源'}
        size="md"
        maskClosable={false}
        onClose={() => setSourceDraft(null)}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setSourceDraft(null)}>
              取消
            </Button>
            <Button type="button" variant="primary" onClick={saveSource}>
              保存
            </Button>
          </>
        }
      >
        {sourceDraft && (
          <div className="st-model-form is-single">
            <label className="st-field">
              <span className="st-field-label is-required">数据资源名称</span>
              <Input
                value={sourceDraft.name}
                onChange={(nextValue) => setSourceDraft({ ...sourceDraft, name: nextValue })}
              />
            </label>
            <label className="st-field">
              <span className="st-field-label">资源类型</span>
              <Select value={sourceDraft.kind} disabled={sourceMode === 'isolation'} onChange={(nextValue) => setSourceDraft({ ...sourceDraft, kind: nextValue })} options={[{ label: '应用自有', value: '应用自有' }, { label: '只读引用', value: '只读引用' }]} />
            </label>
            <label className="st-field">
              <span className="st-field-label">隔离方式</span>
              <Select value={sourceDraft.isolation} onChange={(nextValue) => setSourceDraft({ ...sourceDraft, isolation: nextValue })} options={[{ label: '按企业隔离', value: '按企业隔离' }, { label: '沿用资产授权', value: '沿用资产授权' }]} />
            </label>
            <p className="st-dialog-note">只读引用的数据资源沿用资产授权，不按企业复制结构。</p>
            {sourceError && (
              <p className="st-model-error" role="alert">
                {sourceError}
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* ------------------------------------------------------ 记录弹窗 */}
      <Modal
        open={Boolean(recordDraft)}
        title={recordView ? '查看记录' : recordIndex < 0 ? '新增记录' : '编辑记录'}
        size="lg"
        maskClosable={false}
        onClose={() => setRecordDraft(null)}
        footer={
        <>
          <Button type="button" variant="tertiary" onClick={() => setRecordDraft(null)}>
            {recordView ? '关闭' : '取消'}
          </Button>
          {!recordView && (
            <Button type="button" variant="primary" onClick={saveRecord}>
              保存记录
            </Button>
          )}
        </>
        }
      >
        {recordDraft && dataModel && (
        recordView ? (
          <dl className="st-model-record-values">
            {dataModel.fields.map((field) => (
              <div key={field.key}>
                <dt>{field.label}</dt>
                <dd>{recordDraft[field.key] ?? '—'}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <div className="st-model-form">
            {dataModel.fields.map((field) => (
              <label className="st-field" key={field.key}>
                <span className={`st-field-label${field.required ? ' is-required' : ''}`}>{field.label}</span>
                <Input
                  ariaLabel={field.label}
                  disabled={field.key === 'id'}
                  placeholder={field.key === 'id' ? '保存后自动生成' : ''}
                  type={
                    field.type === '日期'
                      ? 'date'
                      : ['整数', '小数', 'integer', 'number'].includes(field.type)
                        ? 'number'
                        : 'text'
                  }
                  value={recordDraft[field.key] ?? ''}
                  onChange={(nextValue) => {
                    setRecordDraft((current) => (current ? { ...current, [field.key]: nextValue } : current))
                    setRecordError('')
                  }}
                />
              </label>
            ))}
            {recordError && (
              <p className="st-model-error is-span" role="alert">
                {recordError}
              </p>
            )}
          </div>
        )
        )}
      </Modal>
    </>
  )
}
