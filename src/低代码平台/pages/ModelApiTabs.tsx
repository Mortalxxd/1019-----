import { useEffect, useMemo, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import { useLowCode } from '../context'
import { uid } from '../data'
import Icon from '../icons'
import type { LcApi, LcApp, LcModel, LcRecord, ModelField } from '../types'
import { Dialog, EmptyState, Labelled, Modal, Switch } from '../ui'

const MODEL_TYPES = ['文本', '多行文本', '数字', '整数', '日期', '日期时间', '下拉选择', '单选', '多选', '布尔', '附件', '人员']
const API_TYPES: LcApi['type'][] = ['自定义API', '服务编排API', 'Groovy脚本', 'SQL脚本']

function modelUsage(app: LcApp, model: LcModel): string[] {
  const uses = new Set(model.refs ?? [])
  for (const page of app.pages) {
    if (page.modelId === model.id) uses.add(`页面「${page.name}」`)
  }
  return [...uses]
}

function apiUsage(app: LcApp, api: LcApi): string[] {
  const uses = new Set(api.refs ?? [])
  for (const page of app.pages) {
    for (const node of page.flow.nodes) {
      if (node.apiId === api.id) uses.add(`流程「${page.name} / ${node.name}」`)
    }
  }
  return [...uses]
}

function csvEscape(value: unknown): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

export function ModelsTab({ app }: { app: LcApp }) {
  const { updateApp } = useLowCode()
  const { showToast } = useToast()
  const [query, setQuery] = useState('')
  const [source, setSource] = useState('')
  const [draft, setDraft] = useState<LcModel | null>(null)
  const [error, setError] = useState('')
  const [deleteModel, setDeleteModel] = useState<LcModel | null>(null)
  const [dataId, setDataId] = useState<string | null>(null)
  const [recordDraft, setRecordDraft] = useState<LcRecord | null>(null)
  const [recordIndex, setRecordIndex] = useState(-1)
  const [recordError, setRecordError] = useState('')
  const [dataQuery, setDataQuery] = useState('')

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return app.models.filter((model) => (!source || model.source === source) && (!keyword || `${model.name}${model.table}${model.description}`.toLowerCase().includes(keyword)))
  }, [app.models, query, source])

  const dataModel = dataId ? app.models.find((model) => model.id === dataId) ?? null : null
  const dataRows = useMemo(() => {
    if (!dataModel) return []
    const keyword = dataQuery.trim()
    return dataModel.records.filter((row) => !keyword || Object.values(row).some((value) => String(value ?? '').includes(keyword)))
  }, [dataModel, dataQuery])

  const openModel = (model?: LcModel) => {
    setError('')
    setDraft(model
      ? JSON.parse(JSON.stringify(model)) as LcModel
      : {
          id: uid('model'),
          name: '',
          table: '',
          description: '',
          source: 'owned',
          titleField: 'id',
          fields: [
            { id: 'id', key: 'id', label: '记录ID', type: '文本', required: true, locked: true },
            { id: uid('mf'), key: 'name', label: '名称', type: '文本', required: true },
          ],
          records: [],
          refs: [],
          updated: '尚未发布',
        })
  }

  const addField = () => {
    if (!draft) return
    const index = draft.fields.length + 1
    draft.fields.push({ id: uid('mf'), key: `field_${index}`, label: `新字段 ${index}`, type: '文本', required: false })
    setDraft({ ...draft, fields: [...draft.fields] })
  }

  const patchField = (id: string, patch: Partial<ModelField>) => {
    if (!draft) return
    setDraft({ ...draft, fields: draft.fields.map((item) => (item.id === id ? { ...item, ...patch } : item)) })
  }

  const removeField = (fieldId: string) => {
    if (!draft) return
    const target = draft.fields.find((item) => item.id === fieldId)
    if (!target || target.locked || target.key === 'id') return
    const existing = app.models.find((model) => model.id === draft.id)
    const bound = existing && app.pages.some((page) => page.modelId === existing.id && page.fields.some((item) => (item.boundField ?? item.key) === target.key))
    if (bound) {
      setError(`字段「${target.label}」仍被页面组件绑定，请先在页面中调整绑定。`)
      return
    }
    if (existing?.records.length) {
      setError(`模型已有 ${existing.records.length} 条业务记录，删除字段需要先完成数据迁移。`)
      return
    }
    setDraft({ ...draft, fields: draft.fields.filter((item) => item.id !== fieldId) })
    setError('')
  }

  const saveModel = () => {
    if (!draft) return
    if (!draft.name.trim() || !draft.table.trim()) {
      setError('请填写模型名称和表名。')
      return
    }
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(draft.table)) {
      setError('表名以字母或下划线开头，只包含字母、数字和下划线。')
      return
    }
    if (app.models.some((model) => model.id !== draft.id && (model.name === draft.name.trim() || model.table === draft.table.trim()))) {
      setError('模型名称或表名已存在。')
      return
    }
    if (draft.fields.some((item) => !item.key.trim() || !item.label.trim() || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(item.key))) {
      setError('请检查字段标识与显示标题；字段标识使用字母、数字、下划线。')
      return
    }
    if (new Set(draft.fields.map((item) => item.key)).size !== draft.fields.length) {
      setError('字段标识不能重复。')
      return
    }
    if (draft.titleField && !draft.fields.some((item) => item.key === draft.titleField)) {
      setError('标题字段已失效，请重新选择。')
      return
    }
    const previous = app.models.find((model) => model.id === draft.id)
    if (previous) {
      for (const oldField of previous.fields) {
        const next = draft.fields.find((item) => item.key === oldField.key)
        if (!next) {
          const bound = app.pages.some((page) => page.modelId === previous.id && page.fields.some((item) => (item.boundField ?? item.key) === oldField.key))
          if (bound) {
            setError(`字段「${oldField.label}」仍被页面组件绑定，不能删除。`)
            return
          }
        } else if (next.type !== oldField.type && previous.records.length) {
          setError(`模型已有业务记录，字段「${oldField.label}」不能直接修改类型。`)
          return
        }
      }
    }

    const saved: LcModel = {
      ...draft,
      name: draft.name.trim(),
      table: draft.table.trim(),
      updated: new Date().toISOString().slice(0, 16).replace('T', ' '),
    }
    updateApp(app.id, (current) => ({
      ...current,
      models: current.models.some((model) => model.id === saved.id)
        ? current.models.map((model) => (model.id === saved.id ? saved : model))
        : [...current.models, saved],
      pages: current.pages.map((page) => page.modelId === saved.id
        ? {
            ...page,
            fields: page.fields.map((item) => {
              const bound = saved.fields.find((fieldItem) => fieldItem.key === (item.boundField ?? item.key))
              return bound ? { ...item, label: bound.label, required: bound.required } : item
            }),
          }
        : page),
    }))
    setDraft(null)
    setError('')
    showToast('模型草稿已保存')
  }

  const confirmDelete = () => {
    if (!deleteModel) return
    const uses = modelUsage(app, deleteModel)
    if (uses.length) {
      setDeleteModel(null)
      showToast(`模型仍被引用：${uses.join('、')}`, 'error')
      return
    }
    updateApp(app.id, (current) => ({ ...current, models: current.models.filter((model) => model.id !== deleteModel.id) }))
    setDeleteModel(null)
    showToast('模型已删除')
  }

  const openRecord = (row?: LcRecord, index = -1) => {
    if (!dataModel) return
    if (dataModel.source === 'standard') {
      showToast('标准资产引用只读，请通过所属业务服务维护', 'error')
      return
    }
    setRecordError('')
    setRecordIndex(index)
    setRecordDraft(row
      ? JSON.parse(JSON.stringify(row)) as LcRecord
      : Object.fromEntries(dataModel.fields.map((item) => [item.key, item.key === 'id' ? `${dataModel.id.toUpperCase()}-${Date.now().toString(36)}` : ''])) as LcRecord)
  }

  const saveRecord = () => {
    if (!dataModel || !recordDraft) return
    for (const item of dataModel.fields) {
      if (item.required && item.key !== 'id' && !String(recordDraft[item.key] ?? '').trim()) {
        setRecordError(`${item.label}不能为空`)
        return
      }
      if (['数字', '整数'].includes(item.type) && recordDraft[item.key] !== '' && recordDraft[item.key] !== undefined) {
        if (!Number.isFinite(Number(recordDraft[item.key]))) {
          setRecordError(`${item.label}需要有效数值`)
          return
        }
        if (item.type === '整数' && !Number.isInteger(Number(recordDraft[item.key]))) {
          setRecordError(`${item.label}需要整数`)
          return
        }
      }
    }
    if (!recordDraft.id) {
      setRecordError('记录ID不能为空')
      return
    }
    if (dataModel.records.some((row, index) => index !== recordIndex && String(row.id) === String(recordDraft.id))) {
      setRecordError('记录ID不能重复')
      return
    }
    updateApp(app.id, (current) => ({
      ...current,
      models: current.models.map((model) => model.id === dataModel.id
        ? {
            ...model,
            records: recordIndex < 0
              ? [...model.records, recordDraft]
              : model.records.map((row, index) => (index === recordIndex ? recordDraft : row)),
          }
        : model),
    }))
    setRecordDraft(null)
    setRecordError('')
    showToast('记录已保存')
  }

  const removeRecord = (row: LcRecord) => {
    if (!dataModel) return
    if (dataModel.source === 'standard') {
      showToast('当前数据资源为只读引用', 'error')
      return
    }
    if (app.pages.some((page) => page.modelId === dataModel.id && page.kind === '流程')) {
      showToast('流程业务记录请从对应流程管理页处理，不能从模型层绕过流程删除', 'error')
      return
    }
    updateApp(app.id, (current) => ({
      ...current,
      models: current.models.map((model) => model.id === dataModel.id
        ? { ...model, records: model.records.filter((item) => item.id !== row.id) }
        : model),
    }))
    showToast('记录已删除')
  }

  const exportRecords = () => {
    if (!dataModel) return
    const rows = [
      dataModel.fields.map((item) => item.label),
      ...dataRows.map((row) => dataModel.fields.map((item) => row[item.key] ?? '')),
    ]
    const blob = new Blob(['\uFEFF' + rows.map((row) => row.map(csvEscape).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${dataModel.name}.csv`
    link.click()
    URL.revokeObjectURL(url)
    showToast('已导出当前筛选的记录')
  }

  return (
    <>
      <div className="lc-tab-head">
        <div><h2>数据模型</h2><p>定义业务字段与记录结构，表单字段可绑定到模型字段，模型被页面引用时不能直接删除。</p></div>
        <Button type="button" variant="primary" onClick={() => openModel()}><Icon name="plus" size={14} />新建模型</Button>
      </div>

      <div className="lc-filters">
        <label className="inp lc-search"><Icon name="search" size={14} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索模型名称或表名" aria-label="搜索模型" /></label>
        <div className="lc-filter-select">
          <Select ariaLabel="模型来源" value={source} options={[{ label: '全部来源', value: '' }, { label: '应用自有', value: 'owned' }, { label: '标准资产', value: 'standard' }]} onChange={(value) => setSource(String(value))} />
        </div>
        <div className="lc-filter-end"><span>{filtered.length} 个模型</span></div>
      </div>

      <div className="lc-card lc-list-card">
        <div className="ds-table-wrap">
          <table className="ds-table">
            <thead><tr><th>模型名称</th><th>表名</th><th>来源</th><th>字段</th><th>记录</th><th>引用</th><th className="is-right">操作</th></tr></thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan={7}><EmptyState icon="database" title="还没有数据模型" description="新建模型后，表单字段才能持久化到业务数据。" /></td></tr>}
              {filtered.map((model) => (
                <tr key={model.id}>
                  <td><div className="lc-list-app"><span className="lc-app-icon is-purple"><Icon name="database" size={15} /></span><div><strong>{model.name}</strong><small>{model.description || '—'}</small></div></div></td>
                  <td className="mono ds-table-muted">{model.table}</td>
                  <td><span className={`tag is-light ${model.source === 'owned' ? 'is-blue' : 'is-cyan'}`}>{model.source === 'owned' ? '应用自有' : '标准资产'}</span></td>
                  <td className="ds-table-num">{model.fields.length}</td>
                  <td className="ds-table-num">{model.records.length}</td>
                  <td className="ds-table-muted">{modelUsage(app, model).length} 处</td>
                  <td className="is-right"><div className="ds-table-actions">
                    <Button type="button" variant="text" onClick={() => openModel(model)}>编辑</Button>
                    <Button type="button" variant="text" onClick={() => { setDataId(model.id); setDataQuery('') }}>数据管理</Button>
                    <Button type="button" variant="text" tone="danger" onClick={() => setDeleteModel(model)}>删除</Button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog
        open={Boolean(draft)}
        width="lg"
        title={draft?.name ? `${draft.name} · 模型设置` : '新建数据模型'}
        description="模型字段是运行数据的稳定结构；已产生业务记录后，删除字段或修改类型会被阻止。"
        onClose={() => setDraft(null)}
        footer={<><Button type="button" variant="tertiary" onClick={() => setDraft(null)}>取消</Button><Button type="button" variant="primary" onClick={saveModel}><Icon name="save" size={14} />保存模型</Button></>}
      >
        {draft && (
          <div className="lc-manage-section">
            {error && <div className="lc-inline-error">{error}</div>}
            <div className="lc-form-grid lc-settings-grid">
              <Labelled label="模型名称" required><label className="inp"><input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="例如：维修工单" /></label></Labelled>
              <Labelled label="表名" required hint="字母或下划线开头，只含字母、数字、下划线"><label className="inp"><input value={draft.table} onChange={(event) => setDraft({ ...draft, table: event.target.value })} placeholder="biz_repair_order" /></label></Labelled>
              <Labelled label="模型说明" span><textarea className="mdl-textarea" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></Labelled>
              <Labelled label="标题字段"><Select ariaLabel="标题字段" value={draft.titleField} options={draft.fields.map((item) => ({ label: item.label, value: item.key }))} onChange={(value) => setDraft({ ...draft, titleField: String(value) })} /></Labelled>
              <Labelled label="数据来源"><Select ariaLabel="数据来源" value={draft.source} options={[{ label: '应用自有', value: 'owned' }, { label: '标准资产（只读）', value: 'standard' }]} onChange={(value) => setDraft({ ...draft, source: value as LcModel['source'] })} /></Labelled>
            </div>

            <div className="lc-manage-block">
              <div className="lc-manage-block-head"><h4>字段结构</h4><Button type="button" variant="secondary" size="small" onClick={addField}><Icon name="plus" size={13} />添加字段</Button></div>
              <div className="ds-table-wrap">
                <table className="ds-table is-mini">
                  <thead><tr><th>显示标题</th><th>字段标识</th><th>类型</th><th>必填</th><th className="is-right">操作</th></tr></thead>
                  <tbody>
                    {draft.fields.map((item) => (
                      <tr key={item.id}>
                        <td><label className="inp is-sm"><input value={item.label} onChange={(event) => patchField(item.id, { label: event.target.value })} aria-label="字段标题" /></label></td>
                        <td><label className="inp is-sm"><input value={item.key} disabled={item.locked || item.key === 'id'} onChange={(event) => patchField(item.id, { key: event.target.value })} aria-label="字段标识" /></label></td>
                        <td><Select ariaLabel="字段类型" value={item.type} options={MODEL_TYPES.map((type) => ({ label: type, value: type }))} onChange={(value) => patchField(item.id, { type: String(value) })} disabled={item.locked} /></td>
                        <td><Switch checked={item.required} onChange={(checked) => patchField(item.id, { required: checked })} label={`${item.label}必填`} disabled={item.locked} /></td>
                        <td className="is-right"><Button type="button" variant="text" tone="danger" disabled={item.locked || item.key === 'id'} onClick={() => removeField(item.id)}>移除</Button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            {modelUsage(app, draft).length > 0 && <div className="lc-prop-tip"><Icon name="info" size={14} />当前模型被 {modelUsage(app, draft).join('、')} 引用；修改字段会影响这些页面，发布前会再次校验。</div>}
          </div>
        )}
      </Dialog>

      <Modal
        open={Boolean(deleteModel)}
        title="删除数据模型"
        description="仅未被页面、流程或门户引用的模型可以删除。"
        onClose={() => setDeleteModel(null)}
        width="sm"
        footer={<><Button type="button" variant="tertiary" onClick={() => setDeleteModel(null)}>取消</Button><Button type="button" variant="primary" tone="danger" onClick={confirmDelete}>确认删除</Button></>}
      >
        {deleteModel && <p className="lc-confirm-text">即将删除「{deleteModel.name}」。当前引用：{modelUsage(app, deleteModel).join('、') || '无'}。</p>}
      </Modal>

      <Dialog
        open={Boolean(dataModel)}
        width="xl"
        title={dataModel ? `${dataModel.name} · 数据管理` : '数据管理'}
        description={dataModel ? `${dataModel.table} · ${dataModel.records.length} 条记录 · ${dataModel.source === 'owned' ? '可维护' : '只读引用'}` : undefined}
        onClose={() => setDataId(null)}
        footer={<><Button type="button" variant="tertiary" onClick={() => setDataId(null)}>关闭</Button><Button type="button" variant="secondary" onClick={exportRecords}><Icon name="download" size={14} />导出 CSV</Button><Button type="button" variant="primary" disabled={dataModel?.source === 'standard'} onClick={() => openRecord()}><Icon name="plus" size={14} />新增记录</Button></>}
      >
        {dataModel && (
          <>
            <div className="lc-filters">
              <label className="inp lc-search"><Icon name="search" size={14} /><input value={dataQuery} onChange={(event) => setDataQuery(event.target.value)} placeholder="搜索记录" aria-label="搜索记录" /></label>
              <div className="lc-filter-end"><span>{dataRows.length} / {dataModel.records.length} 条</span></div>
            </div>
            <div className="ds-table-wrap">
              <table className="ds-table is-mini">
                <thead><tr>{dataModel.fields.map((item) => <th key={item.id}>{item.label}</th>)}<th className="is-right">操作</th></tr></thead>
                <tbody>
                  {dataRows.length === 0 && <tr><td colSpan={dataModel.fields.length + 1}><EmptyState icon="database" title="暂无记录" description="新增一条业务记录，或切换搜索条件。" /></td></tr>}
                  {dataRows.map((row) => (
                    <tr key={String(row.id)}>
                      {dataModel.fields.map((item) => <td key={item.id} className={item.key === 'id' ? 'mono ds-table-muted' : ''}>{String(row[item.key] ?? '—')}</td>)}
                      <td className="is-right"><div className="ds-table-actions">
                        <Button type="button" variant="text" onClick={() => openRecord(row, dataModel.records.indexOf(row))}>编辑</Button>
                        <Button type="button" variant="text" tone="danger" onClick={() => removeRecord(row)}>删除</Button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Dialog>

      <Modal
        open={Boolean(recordDraft)}
        title={recordIndex < 0 ? '新增记录' : '编辑记录'}
        description={dataModel ? `${dataModel.name} · ${dataModel.table}` : undefined}
        onClose={() => setRecordDraft(null)}
        width="md"
        footer={<><Button type="button" variant="tertiary" onClick={() => setRecordDraft(null)}>取消</Button><Button type="button" variant="primary" onClick={saveRecord}>保存记录</Button></>}
      >
        {recordDraft && dataModel && (
          <div className="lc-form-grid">
            {recordError && <div className="lc-inline-error is-span-2">{recordError}</div>}
            {dataModel.fields.map((item) => (
              <Labelled key={item.id} label={item.label} required={item.required} span={item.type === '多行文本'}>
                {item.type === '多行文本'
                  ? <textarea className="mdl-textarea" value={String(recordDraft[item.key] ?? '')} disabled={item.locked} onChange={(event) => setRecordDraft({ ...recordDraft, [item.key]: event.target.value })} />
                  : item.type === '布尔'
                    ? <Switch checked={Boolean(recordDraft[item.key])} onChange={(checked) => setRecordDraft({ ...recordDraft, [item.key]: checked })} label={item.label} />
                    : <label className="inp"><input type={['数字', '整数'].includes(item.type) ? 'number' : item.type === '日期' ? 'date' : 'text'} value={String(recordDraft[item.key] ?? '')} disabled={item.locked} onChange={(event) => setRecordDraft({ ...recordDraft, [item.key]: event.target.value })} /></label>}
              </Labelled>
            ))}
          </div>
        )}
      </Modal>
    </>
  )
}

const API_ALL_GROUP = '全部 API'
const API_DEFAULT_GROUP = '未分组'

const API_TYPE_META: Array<{ type: LcApi['type']; icon: string }> = [
  { type: '自定义API', icon: 'api' },
  { type: '服务编排API', icon: 'flow' },
  { type: 'Groovy脚本', icon: 'formula' },
  { type: 'SQL脚本', icon: 'database' },
]

function defaultMethod(type: LcApi['type']): LcApi['method'] {
  if (type === 'SQL脚本') return 'QUERY'
  if (type.includes('脚本')) return 'SCRIPT'
  return 'POST'
}

function nowStamp() {
  return new Date().toISOString().slice(0, 16).replace('T', ' ')
}

function prettyJson(value: string) {
  try {
    return JSON.stringify(JSON.parse(value), null, 2)
  } catch {
    return value
  }
}

export function ApisTab({ app }: { app: LcApp }) {
  const { updateApp } = useLowCode()
  const { showToast } = useToast()
  const [type, setType] = useState<LcApi['type']>('自定义API')
  const [group, setGroup] = useState(API_ALL_GROUP)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [newGroupOpen, setNewGroupOpen] = useState(false)
  const [groupName, setGroupName] = useState('')
  const [draft, setDraft] = useState<LcApi | null>(null)
  const [editTab, setEditTab] = useState('基本信息')
  const [error, setError] = useState('')
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState('')
  const [usageApi, setUsageApi] = useState<LcApi | null>(null)
  const [deleteTargets, setDeleteTargets] = useState<LcApi[]>([])
  const [debugApi, setDebugApi] = useState<LcApi | null>(null)
  const [debugInput, setDebugInput] = useState('{}')
  const [debugResult, setDebugResult] = useState<{ ok: boolean; status: number; ms: number; body: string } | null>(null)
  const [mockInput, setMockInput] = useState('{}')
  const [mockResult, setMockResult] = useState<'' | '成功' | '失败'>('')

  useEffect(() => {
    const closeMenus = (event: PointerEvent) => {
      const target = event.target as Node
      document.querySelectorAll<HTMLDetailsElement>('details.lc-menu[open]').forEach((menu) => {
        if (!menu.contains(target)) menu.open = false
      })
    }
    document.addEventListener('pointerdown', closeMenus)
    return () => document.removeEventListener('pointerdown', closeMenus)
  }, [])

  const groups = useMemo(() => {
    const list = [...new Set([...(app.apiGroups ?? []), ...app.apis.map((api) => api.group || API_DEFAULT_GROUP)])].filter(Boolean)
    return list.length ? list : [API_DEFAULT_GROUP]
  }, [app.apiGroups, app.apis])

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return app.apis.filter((api) => api.type === type
      && (group === API_ALL_GROUP || (api.group || API_DEFAULT_GROUP) === group)
      && (!keyword || `${api.name}${api.key}${api.path}`.toLowerCase().includes(keyword)))
  }, [app.apis, group, query, type])

  const groupCount = (name: string) => app.apis.filter((api) => api.type === type
    && (name === API_ALL_GROUP || (api.group || API_DEFAULT_GROUP) === name)).length

  const changeType = (next: LcApi['type']) => {
    setType(next)
    setGroup(API_ALL_GROUP)
    setQuery('')
    setSelected([])
  }

  const addGroup = () => {
    const name = groupName.trim()
    if (!name) {
      showToast('请填写分组名称', 'error')
      return
    }
    if (groups.includes(name)) {
      showToast('分组名称已存在', 'error')
      return
    }
    updateApp(app.id, (current) => ({ ...current, apiGroups: [...(current.apiGroups ?? []), name] }))
    setGroup(name)
    setGroupName('')
    setNewGroupOpen(false)
  }

  const openApi = (api?: LcApi, copy = false) => {
    setError('')
    setEditTab('基本信息')
    if (api) {
      const next = JSON.parse(JSON.stringify(api)) as LcApi
      if (copy) {
        next.id = uid('api')
        next.key = `${next.key}_copy`
        next.name = `${next.name}（副本）`
        next.refs = []
        next.enabled = false
        next.status = '草稿'
      }
      setDraft(next)
      setMockInput(next.input || '{}')
      setMockResult('')
      return
    }
    const created: LcApi = {
      id: uid('api'),
      key: '',
      name: '',
      type,
      group: group === API_ALL_GROUP ? groups[0] ?? API_DEFAULT_GROUP : group,
      method: defaultMethod(type),
      path: '',
      status: '草稿',
      enabled: false,
      description: '',
      input: '{}',
      output: '{}',
      timeout: 15,
      refs: [],
      updated: '尚未保存',
      steps: type === '服务编排API' ? ['调用业务服务'] : undefined,
      code: '',
    }
    setDraft(created)
    setMockInput('{}')
    setMockResult('')
  }

  const saveApi = () => {
    if (!draft) return
    if (!draft.name.trim() || !draft.key.trim() || !draft.path.trim()) {
      setError('请填写资源名称、唯一标识和路径/资源名。')
      return
    }
    if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(draft.key)) {
      setError('标识以字母开头，只包含字母、数字和下划线。')
      return
    }
    if (app.apis.some((api) => api.id !== draft.id && api.key === draft.key)) {
      setError('标识已存在，请更换唯一标识。')
      return
    }
    if (!Number.isFinite(Number(draft.timeout)) || Number(draft.timeout) < 1 || Number(draft.timeout) > 120) {
      setError('超时时间须为 1—120 秒。')
      return
    }
    for (const key of ['input', 'output'] as const) {
      try {
        const value = JSON.parse(draft[key])
        if (!value || Array.isArray(value) || typeof value !== 'object') throw new Error()
      } catch {
        setError(`${key === 'input' ? '输入示例' : '输出示例'}应为 JSON 对象。`)
        return
      }
    }
    const previous = app.apis.find((api) => api.id === draft.id)
    if (previous && apiUsage(app, previous).length && !draft.enabled) {
      setError('该能力仍被流程引用，请先调整引用再停用。')
      return
    }
    const saved: LcApi = {
      ...draft,
      name: draft.name.trim(),
      key: draft.key.trim(),
      path: draft.path.trim(),
      group: draft.group || API_DEFAULT_GROUP,
      status: draft.enabled ? '已启用' : '草稿',
      updated: nowStamp(),
    }
    updateApp(app.id, (current) => ({
      ...current,
      apiGroups: [...new Set([...(current.apiGroups ?? []), saved.group])],
      apis: current.apis.some((api) => api.id === saved.id)
        ? current.apis.map((api) => (api.id === saved.id ? saved : api))
        : [...current.apis, saved],
    }))
    setDraft(null)
    setError('')
    showToast('能力定义已保存到应用草稿')
  }

  const toggleApi = (api: LcApi) => {
    if (api.enabled && apiUsage(app, api).length) {
      showToast(`该能力仍有引用：${apiUsage(app, api).join('、')}`, 'error')
      return
    }
    updateApp(app.id, (current) => ({
      ...current,
      apis: current.apis.map((item) => (item.id === api.id
        ? { ...item, enabled: !item.enabled, status: item.enabled ? '草稿' : '已启用', updated: nowStamp() }
        : item)),
    }))
    showToast(api.enabled ? '能力已停用' : '能力已启用')
  }

  const requestDelete = (rows: LcApi[]) => {
    if (!rows.length) {
      showToast('请先选择需要删除的资源。', 'error')
      return
    }
    const used = rows.find((api) => apiUsage(app, api).length)
    if (used) {
      setUsageApi(used)
      showToast('所选资源包含正在使用的能力，本次未删除任何资源。', 'error')
      return
    }
    setDeleteTargets(rows)
  }

  const confirmDelete = () => {
    if (!deleteTargets.length) return
    const used = deleteTargets.find((api) => apiUsage(app, api).length)
    if (used) {
      setUsageApi(used)
      setDeleteTargets([])
      showToast('出现新的能力引用，本次未删除任何资源。', 'error')
      return
    }
    const ids = deleteTargets.map((api) => api.id)
    updateApp(app.id, (current) => ({ ...current, apis: current.apis.filter((api) => !ids.includes(api.id)) }))
    setSelected((current) => current.filter((id) => !ids.includes(id)))
    setDeleteTargets([])
    showToast(`已删除 ${ids.length} 项能力定义`)
  }

  const openImport = () => {
    setImportError('')
    setImportText(JSON.stringify([{
      name: '人员联系方式查询',
      key: 'query_contact_demo',
      type: '自定义API',
      group: groups[0] ?? API_DEFAULT_GROUP,
      method: 'GET',
      path: '/hr/personnel/contact',
      description: '本地导入的能力定义示例',
      input: '{}',
      output: '{}',
    }], null, 2))
    setImportOpen(true)
  }

  const runImport = () => {
    setImportError('')
    try {
      const list = JSON.parse(importText)
      if (!Array.isArray(list) || !list.length) throw new Error('请提供非空 JSON 数组。')
      for (const item of list) {
        if (!item || ['name', 'key', 'path'].some((field) => typeof item[field] !== 'string' || !item[field].trim())) {
          throw new Error('每项须包含资源名称、唯一标识和路径。')
        }
        if (!API_TYPES.includes(item.type)) throw new Error(`类型须为 ${API_TYPES.join(' / ')}。`)
        if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(item.key)) throw new Error('标识仅支持字母开头的字母、数字与下划线。')
        for (const field of ['input', 'output']) {
          const parsed = JSON.parse(item[field] || '{}')
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('输入/输出示例须为 JSON 对象。')
        }
      }
      if (new Set(list.map((item) => item.key)).size !== list.length || list.some((item) => app.apis.some((api) => api.key === item.key))) {
        throw new Error('导入标识重复，或与现有资源冲突。')
      }
      const records: LcApi[] = list.map((item) => ({
        id: uid('api'),
        key: item.key,
        name: item.name,
        type: item.type,
        group: item.group || API_DEFAULT_GROUP,
        method: item.method || defaultMethod(item.type),
        path: item.path,
        status: '草稿',
        enabled: false,
        description: item.description || '',
        input: item.input || '{}',
        output: item.output || '{}',
        timeout: 15,
        refs: [],
        updated: nowStamp(),
        steps: Array.isArray(item.steps) ? item.steps : item.type === '服务编排API' ? ['调用业务服务'] : undefined,
        code: typeof item.code === 'string' ? item.code : '',
      }))
      updateApp(app.id, (current) => ({
        ...current,
        apis: [...current.apis, ...records],
        apiGroups: [...new Set([...(current.apiGroups ?? []), ...records.map((record) => record.group)])],
      }))
      setImportOpen(false)
      showToast(`已导入 ${records.length} 项能力定义，默认停用`)
    } catch (cause) {
      setImportError(cause instanceof Error ? cause.message : '导入内容不是有效 JSON。')
    }
  }

  const openDebug = (api: LcApi) => {
    setDebugApi(api)
    setDebugInput(prettyJson(api.input || '{}'))
    setDebugResult(null)
  }

  const runMockRequest = () => {
    if (!debugApi) return
    try {
      const parsed = JSON.parse(debugInput)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('请输入 JSON 对象。')
      if (!debugApi.enabled) throw new Error('该能力已停用，请先启用后再预览响应。')
      const body = JSON.parse(debugApi.output)
      setDebugResult({ ok: true, status: 200, ms: 40 + Math.round(Math.random() * 60), body: JSON.stringify(body, null, 2) })
    } catch (cause) {
      setDebugResult({
        ok: false,
        status: 400,
        ms: 0,
        body: cause instanceof Error ? cause.message : '请求失败',
      })
    }
  }

  const editTabs = draft
    ? ['基本信息', '输入与输出', '模拟接口', ...(draft.type === '服务编排API' ? ['编排步骤'] : []), ...(draft.type.includes('脚本') ? ['代码资源'] : [])]
    : ['基本信息']

  const selectedRows = filtered.filter((api) => selected.includes(api.id))
  const allSelected = filtered.length > 0 && filtered.every((api) => selected.includes(api.id))

  return (
    <>
      <div className="lc-api-shell">
        <aside className="lc-api-rail">
          <span className="lc-api-rail-title">能力类型</span>
          {API_TYPE_META.map((item) => (
            <button
              key={item.type}
              type="button"
              className={`lc-api-type${type === item.type ? ' is-active' : ''}`}
              onClick={() => changeType(item.type)}
            >
              <Icon name={item.icon} size={15} />{item.type}
            </button>
          ))}
          <p className="lc-api-rail-foot">页面与流程引用<br />同一份业务能力定义</p>
        </aside>

        <aside className="lc-api-groups">
          <header className="lc-api-groups-head">
            <strong>能力分组</strong>
            <button type="button" className="lc-api-group-add" aria-label="新增 API 分组" onClick={() => setNewGroupOpen((open) => !open)}>
              <Icon name="plus" size={14} />
            </button>
          </header>
          {newGroupOpen && (
            <div className="lc-api-group-form">
              <label className="inp is-sm">
                <input
                  autoFocus
                  value={groupName}
                  placeholder="分组名称"
                  aria-label="分组名称"
                  onChange={(event) => setGroupName(event.target.value)}
                  onKeyDown={(event) => { if (event.key === 'Enter') addGroup() }}
                />
              </label>
              <Button type="button" variant="text" onClick={addGroup}>确定</Button>
            </div>
          )}
          <div className="lc-api-group-list">
            {[API_ALL_GROUP, ...groups].map((name) => (
              <button
                key={name}
                type="button"
                className={`lc-api-group${group === name ? ' is-active' : ''}`}
                onClick={() => { setGroup(name); setSelected([]) }}
              >
                <span>{name}</span>
                <span className="lc-api-count">{groupCount(name)}</span>
              </button>
            ))}
          </div>
        </aside>

        <main className="lc-api-main">
          <header className="lc-api-head">
            <div>
              <h2>{type}</h2>
              <p>为页面、流程与服务编排提供可复用的业务能力。</p>
            </div>
            <span className="lc-api-pill">{filtered.length} 项资源</span>
          </header>

          <div className="lc-api-toolbar">
            <div className="lc-api-actions">
              <Button type="button" variant="primary" onClick={() => openApi()}>
                <Icon name="plus" size={14} />新建
              </Button>
              <Button type="button" variant="secondary" onClick={openImport}>批量导入</Button>
              <Button type="button" variant="secondary" disabled={!selected.length} onClick={() => requestDelete(selectedRows)}>删除</Button>
            </div>
            <label className="inp lc-api-search">
              <Icon name="search" size={14} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索标题 / 标识" aria-label="搜索 API" />
            </label>
          </div>

          <div className="ds-table-wrap lc-api-table">
            <table className="ds-table">
              <thead>
                <tr>
                  <th className="ds-table-check-col">
                    <input
                      className="ds-checkbox"
                      type="checkbox"
                      aria-label="选择当前列表全部能力"
                      checked={allSelected}
                      onChange={(event) => setSelected(event.target.checked ? filtered.map((api) => api.id) : [])}
                    />
                  </th>
                  <th>API / 资源名称</th>
                  <th>标识与路径</th>
                  <th>状态</th>
                  <th>修改时间</th>
                  <th className="is-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6}>
                      <div className="lc-api-empty">
                        <strong>暂无匹配的资源</strong>
                        <p>调整筛选条件，或在当前分组中新建。</p>
                      </div>
                    </td>
                  </tr>
                )}
                {filtered.map((api) => (
                  <tr key={api.id}>
                    <td className="ds-table-check-col">
                      <input
                        className="ds-checkbox"
                        type="checkbox"
                        aria-label={`选择${api.name}`}
                        checked={selected.includes(api.id)}
                        onChange={(event) => setSelected((current) => event.target.checked
                          ? [...current, api.id]
                          : current.filter((id) => id !== api.id))}
                      />
                    </td>
                    <td>
                      <div className="lc-api-name">
                        <strong>{api.name}</strong>
                        <small>{api.description || '尚未填写用途说明'}</small>
                      </div>
                    </td>
                    <td>
                      <div className="lc-api-mono">{api.key}</div>
                      <div className="lc-api-path">
                        <span className={`tag is-light ${api.method === 'GET' ? 'is-blue' : api.method === 'POST' ? 'is-green' : api.method === 'PUT' ? 'is-amber' : 'is-purple'}`}>{api.method}</span>
                        <span className="lc-api-path-text">{api.path}</span>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`lc-api-switch${api.enabled ? ' is-on' : ''}`}
                        onClick={() => toggleApi(api)}
                      >
                        {api.enabled ? '启用' : '停用'}
                      </button>
                    </td>
                    <td className="ds-table-muted">{api.updated}</td>
                    <td className="is-right">
                      <div className="ds-table-actions">
                        <Button type="button" variant="text" onClick={() => openApi(api)}>编辑</Button>
                        <Button type="button" variant="text" onClick={() => openDebug(api)}>调试</Button>
                        <details className="lc-menu">
                          <summary aria-label={`${api.name}更多操作`}><Icon name="more" size={14} /></summary>
                          <div className="lc-menu-list" onClick={(event) => {
                            const menu = event.currentTarget.closest<HTMLDetailsElement>('details')
                            if (menu) menu.open = false
                          }}>
                            <button type="button" onClick={() => openApi(api, true)}>复制</button>
                            <button type="button" onClick={() => setUsageApi(api)}>使用情况</button>
                            <button type="button" onClick={() => openDebug(api)}>Mock 预览</button>
                            <button type="button" onClick={() => toggleApi(api)}>{api.enabled ? '停用' : '启用'}</button>
                            <button type="button" onClick={() => requestDelete([api])}>删除</button>
                          </div>
                        </details>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <footer className="lc-api-pager">
            <span>共 {filtered.length} 项 · 已选 {selected.length} 项</span>
            <span>1 / 1</span>
          </footer>
        </main>
      </div>

      <Dialog
        open={Boolean(draft)}
        width="xl"
        title={draft ? `能力配置 · ${draft.name || `新建${draft.type}`}` : '能力配置'}
        description="页面、流程与服务编排共用同一份能力定义；被引用后不能停用或删除。"
        onClose={() => setDraft(null)}
        footer={(
          <>
            <Button type="button" variant="secondary" onClick={() => setDraft(null)}>取消</Button>
            <Button type="button" variant="primary" onClick={saveApi}><Icon name="save" size={14} />保存</Button>
          </>
        )}
      >
        {draft && (
          <div className="lc-api-editor">
            <div className="tabs lc-api-editor-tabs" role="tablist" aria-label="能力配置页签">
              {editTabs.map((item) => (
                <button key={item} type="button" role="tab" aria-selected={editTab === item}
                  className={`tabs-item${editTab === item ? ' is-active' : ''}`} onClick={() => setEditTab(item)}>{item}</button>
              ))}
            </div>
            {error && <div className="lc-inline-error">{error}</div>}

            {editTab === '基本信息' && (
              <div className="lc-form-grid lc-settings-grid">
                <Labelled label="资源名称" required><label className="inp"><input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="例如：查询人员联系方式" /></label></Labelled>
                <Labelled label="唯一标识" required hint="字母开头，只含字母、数字、下划线"><label className="inp"><input value={draft.key} onChange={(event) => setDraft({ ...draft, key: event.target.value })} placeholder="query_contact" /></label></Labelled>
                <Labelled label="所属分组">
                  <Select ariaLabel="所属分组" value={draft.group} options={groups.map((item) => ({ label: item, value: item }))} onChange={(value) => setDraft({ ...draft, group: String(value) })} />
                </Labelled>
                <Labelled label="请求方式">
                  <Select ariaLabel="请求方式" value={draft.method} options={['GET', 'POST', 'PUT', 'DELETE', 'QUERY', 'SCRIPT'].map((item) => ({ label: item, value: item }))} onChange={(value) => setDraft({ ...draft, method: value as LcApi['method'] })} />
                </Labelled>
                <Labelled label={draft.type.includes('脚本') ? '资源名' : '业务接口路径'} required span>
                  <label className="inp"><input value={draft.path} onChange={(event) => setDraft({ ...draft, path: event.target.value })} placeholder="/hr/personnel/contact" /></label>
                </Labelled>
                <Labelled label="用途说明" span><textarea className="mdl-textarea" rows={2} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></Labelled>
                <Labelled label="超时时间（秒）"><label className="inp"><input type="number" min={1} max={120} value={draft.timeout} onChange={(event) => setDraft({ ...draft, timeout: Number(event.target.value) })} /></label></Labelled>
                <Labelled label="资源状态">
                  <div className="lc-inline-status">
                    <Switch checked={draft.enabled} onChange={(checked) => setDraft({ ...draft, enabled: checked, status: checked ? '已启用' : '草稿' })} label="启用该能力" />
                    <small className="ds-table-muted">{draft.enabled ? '可被页面、流程调用' : '保存为草稿，不参与运行'}</small>
                  </div>
                </Labelled>
              </div>
            )}

            {editTab === '输入与输出' && (
              <div className="lc-api-json-grid">
                <Labelled label="输入示例 · JSON 对象">
                  <textarea className="mdl-textarea mono" rows={10} value={draft.input} onChange={(event) => setDraft({ ...draft, input: event.target.value })} />
                </Labelled>
                <Labelled label="输出示例 · JSON 对象">
                  <textarea className="mdl-textarea mono" rows={10} value={draft.output} onChange={(event) => setDraft({ ...draft, output: event.target.value })} />
                </Labelled>
                <p className="lc-mk-note">输入/输出仅用于本地 Mock 预览；真实请求的身份、企业范围与写入权限由服务端校验，本原型不会发送请求。</p>
              </div>
            )}

            {editTab === '模拟接口' && (
              <div className="lc-api-mock">
                <Labelled label="请求体 · JSON">
                  <textarea className="mdl-textarea mono" rows={6} value={mockInput} onChange={(event) => setMockInput(event.target.value)} />
                </Labelled>
                <div className="lc-api-mock-actions">
                  <Button type="button" variant="primary" onClick={() => {
                    try {
                      const parsed = JSON.parse(mockInput)
                      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('请输入 JSON 对象。')
                      setMockResult(draft.enabled ? '成功' : '失败')
                    } catch {
                      setMockResult('失败')
                    }
                  }}>发送模拟请求</Button>
                  <span className="lc-mk-note">本地合成响应，不连接真实服务。</span>
                </div>
                {mockResult && (
                  <div className={`lc-api-mock-result${mockResult === '成功' ? ' is-ok' : ' is-error'}`}>
                    <strong>{mockResult === '成功' ? '200 · 模拟成功' : '400 · 该能力已停用或请求体不是 JSON 对象'}</strong>
                    {mockResult === '成功' && <pre>{prettyJson(draft.output)}</pre>}
                  </div>
                )}
              </div>
            )}

            {editTab === '编排步骤' && (
              <div className="lc-api-steps">
                {(draft.steps ?? ['调用业务服务']).map((step, index) => (
                  <div className="lc-api-step" key={`${step}-${index}`}>
                    <span className="lc-api-step-index">{index + 1}</span>
                    <label className="inp"><input value={step} aria-label={`第 ${index + 1} 步`} onChange={(event) => {
                      const steps = [...(draft.steps ?? ['调用业务服务'])]
                      steps[index] = event.target.value
                      setDraft({ ...draft, steps })
                    }} /></label>
                    <Button type="button" variant="text" tone="danger" onClick={() => {
                      const steps = [...(draft.steps ?? ['调用业务服务'])]
                      steps.splice(index, 1)
                      setDraft({ ...draft, steps: steps.length ? steps : [''] })
                    }}>移除</Button>
                  </div>
                ))}
                <Button type="button" variant="secondary" size="small" onClick={() => setDraft({ ...draft, steps: [...(draft.steps ?? []), '调用业务服务'] })}>
                  <Icon name="plus" size={14} />新增步骤
                </Button>
              </div>
            )}

            {editTab === '代码资源' && (
              <Labelled label={`${draft.type} · 代码`}>
                <textarea className="mdl-textarea mono" rows={14} value={draft.code ?? ''} placeholder={draft.type === 'SQL脚本' ? 'select * from ...' : '// Groovy 脚本'} onChange={(event) => setDraft({ ...draft, code: event.target.value })} />
              </Labelled>
            )}
          </div>
        )}
      </Dialog>

      <Modal
        open={importOpen}
        title="批量导入能力定义"
        description="粘贴 JSON 数组，每项须包含资源名称、唯一标识、类型与路径；导入后默认停用。"
        onClose={() => setImportOpen(false)}
        width="lg"
        footer={(
          <>
            <Button type="button" variant="secondary" onClick={() => setImportOpen(false)}>取消</Button>
            <Button type="button" variant="primary" onClick={runImport}>导入</Button>
          </>
        )}
      >
        {importError && <div className="lc-inline-error">{importError}</div>}
        <textarea className="mdl-textarea mono" rows={12} value={importText} aria-label="导入 JSON" onChange={(event) => setImportText(event.target.value)} />
      </Modal>

      <Modal
        open={Boolean(debugApi)}
        title={debugApi ? `调试 · ${debugApi.name}` : '调试'}
        description="本地 Mock：校验请求体后返回配置的输出示例，不会发起真实请求。"
        onClose={() => setDebugApi(null)}
        width="lg"
        footer={<Button type="button" variant="secondary" onClick={() => setDebugApi(null)}>关闭</Button>}
      >
        {debugApi && (
          <div className="lc-api-mock">
            <Labelled label="请求体 · JSON">
              <textarea className="mdl-textarea mono" rows={6} value={debugInput} onChange={(event) => setDebugInput(event.target.value)} />
            </Labelled>
            <div className="lc-api-mock-actions">
              <Button type="button" variant="primary" onClick={runMockRequest}>发送模拟请求</Button>
              <span className="lc-mk-note">{debugApi.method} {debugApi.path} · 超时 {debugApi.timeout}s</span>
            </div>
            {debugResult && (
              <div className={`lc-api-mock-result${debugResult.ok ? ' is-ok' : ' is-error'}`}>
                <strong>{debugResult.status} · {debugResult.ok ? '模拟成功' : '请求失败'} · {debugResult.ms}ms</strong>
                <pre>{debugResult.body}</pre>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(usageApi)}
        title="能力使用情况"
        description="被页面事件、流程节点或领域组件引用的能力不能停用或删除。"
        onClose={() => setUsageApi(null)}
        width="md"
        footer={<Button type="button" variant="secondary" onClick={() => setUsageApi(null)}>关闭</Button>}
      >
        {usageApi && (
          apiUsage(app, usageApi).length
            ? <ul className="lc-api-usage">{apiUsage(app, usageApi).map((item) => <li key={item}>{item}</li>)}</ul>
            : <p className="lc-confirm-text">当前没有引用，可以安全停用或删除。</p>
        )}
      </Modal>

      <Modal
        open={deleteTargets.length > 0}
        title="删除能力定义"
        description="仅未被页面、流程或组件引用的能力可以删除。"
        onClose={() => setDeleteTargets([])}
        width="sm"
        footer={(
          <>
            <Button type="button" variant="secondary" onClick={() => setDeleteTargets([])}>取消</Button>
            <Button type="button" variant="primary" tone="danger" onClick={confirmDelete}>确认删除</Button>
          </>
        )}
      >
        <p className="lc-confirm-text">
          即将删除 {deleteTargets.length} 项能力：{deleteTargets.map((api) => api.name || api.key).join('、')}。
        </p>
      </Modal>
    </>
  )
}
