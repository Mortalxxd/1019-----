import { useMemo, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import { useLowCode } from '../context'
import { COMPONENT_LIBRARY, FIELD_GROUP_ORDER, createField, uid } from '../data'
import Icon from '../icons'
import type { AccessGroup, ActionKey, FlowBinding, LcApp, LcField, LcFlow, LcPage, PageSettings } from '../types'
import { Dialog, IconButton, Modal, Switch } from '../ui'
import FieldPreview from './FieldPreview'
import FlowDesigner from './FlowDesigner'
import { STAFF } from '../data'

type DesignerTab = 'form' | 'flow' | 'settings'
type PropertyTab = 'basic' | 'advanced'
type SettingsTab = 'basic' | 'notifications' | 'print' | 'flow-events' | 'validation' | 'actions' | 'permission'

const SETTINGS_TABS: Array<[SettingsTab, string]> = [
  ['basic', '基础设置'],
  ['notifications', '消息通知'],
  ['print', '打印设置'],
  ['flow-events', '事件与流程'],
  ['validation', '提交校验'],
  ['actions', '页面操作'],
  ['permission', '权限设置'],
]

const BINDING_EVENTS: Array<{ label: string; value: FlowBinding['event'] }> = [
  { label: '提交成功', value: 'submit' },
  { label: '组件值变化', value: 'change' },
  { label: '组件获取焦点', value: 'focus' },
  { label: '组件失去焦点', value: 'blur' },
  { label: '组件确认回车', value: 'enter' },
]

const BUTTON_VARIANTS: Array<{ label: string; value: PageSettings['buttons'][number]['variant'] }> = [
  { label: '主按钮', value: 'primary' },
  { label: '次按钮', value: 'secondary' },
  { label: '描边按钮', value: 'outline' },
]
const INLINE_KINDS = new Set<LcField['kind']>(['section', 'divider', 'description', 'layout'])
const CHOICE_KINDS = new Set<LcField['kind']>(['select', 'radio', 'checkbox', 'multiselect'])

function FieldToolbar({ index, total, onUp, onDown, onCopy, onDelete }: {
  index: number
  total: number
  onUp: () => void
  onDown: () => void
  onCopy: () => void
  onDelete: () => void
}) {
  return (
    <div className="lc-canvas-toolbar">
      <button type="button" onClick={onUp} disabled={index === 0} aria-label="上移字段" title="上移"><Icon name="arrowUp" size={13} /></button>
      <button type="button" onClick={onDown} disabled={index === total - 1} aria-label="下移字段" title="下移"><Icon name="arrowDown" size={13} /></button>
      <button type="button" onClick={onCopy} aria-label="复制字段" title="复制"><Icon name="copy" size={13} /></button>
      <button type="button" onClick={onDelete} aria-label="删除字段" title="删除" className="is-danger"><Icon name="trash" size={13} /></button>
    </div>
  )
}

function DesignerBody({ app, page, onRelease, initialTab = 'form' }: { app: LcApp; page: LcPage; onRelease?: () => void; initialTab?: DesignerTab }) {
  const { updateApp } = useLowCode()
  const { showToast } = useToast()
  const [tab, setTab] = useState<DesignerTab>(initialTab)
  const [propertyTab, setPropertyTab] = useState<PropertyTab>('basic')
  const [fields, setFields] = useState<LcField[]>(page.fields)
  const [settings, setSettings] = useState<PageSettings>(page.settings)
  const [flow, setFlow] = useState<LcFlow>(page.flow)
  const [modelId, setModelId] = useState(page.modelId ?? '')
  const [columns, setColumns] = useState<string[]>(page.columns ?? [])
  const [selectedId, setSelectedId] = useState<string | null>(page.fields[0]?.id ?? null)
  const [dirty, setDirty] = useState(false)
  const [libQuery, setLibQuery] = useState('')
  const [previewOpen, setPreviewOpen] = useState(false)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('basic')
  const [accessMode, setAccessMode] = useState<'submit' | 'view'>('submit')
  const [groupDraft, setGroupDraft] = useState<AccessGroup | null>(null)
  const [groupError, setGroupError] = useState('')
  const [bindings, setBindings] = useState<FlowBinding[]>(page.flowBindings ?? [])
  const [bindingDraft, setBindingDraft] = useState<FlowBinding | null>(null)
  const [bindingError, setBindingError] = useState('')
  const [savedVersion] = useState(page.pageVersion || page.version)
  const [history, setHistory] = useState<Array<{ fields: LcField[]; settings: PageSettings; flow: LcFlow }>>([])
  const [future, setFuture] = useState<Array<{ fields: LcField[]; settings: PageSettings; flow: LcFlow }>>([])

  const snapshot = () => ({
    fields: JSON.parse(JSON.stringify(fields)) as LcField[],
    settings: JSON.parse(JSON.stringify(settings)) as PageSettings,
    flow: JSON.parse(JSON.stringify(flow)) as LcFlow,
  })

  const remember = () => {
    setHistory((previous) => [...previous.slice(-19), snapshot()])
    setFuture([])
  }

  const persist = (nextFields: LcField[], nextSettings: PageSettings, nextFlow: LcFlow) => {
    updateApp(app.id, (current) => ({
      ...current,
      pages: current.pages.map((item) => item.id === page.id
        ? {
            ...item,
            fields: nextFields,
            settings: nextSettings,
            flow: nextFlow,
            modelId,
            columns,
            flowVersion: nextFlow.version,
            status: item.status,
          }
        : item),
    }))
    setDirty(true)
  }

  const applySnapshot = (snapshotValue: { fields: LcField[]; settings: PageSettings; flow: LcFlow }) => {
    setFields(snapshotValue.fields)
    setSettings(snapshotValue.settings)
    setFlow(snapshotValue.flow)
    persist(snapshotValue.fields, snapshotValue.settings, snapshotValue.flow)
  }

  const undo = () => {
    if (!history.length) return
    const previous = history[history.length - 1]
    setFuture((current) => [snapshot(), ...current].slice(0, 20))
    setHistory((current) => current.slice(0, -1))
    applySnapshot(previous)
  }

  const redo = () => {
    if (!future.length) return
    const next = future[0]
    setHistory((current) => [...current.slice(-19), snapshot()])
    setFuture((current) => current.slice(1))
    applySnapshot(next)
  }

  const refresh = () => {
    const source = app.pages.find((item) => item.id === page.id)
    if (!source) return
    setFields(source.fields)
    setSettings(source.settings)
    setFlow(source.flow)
    setSelectedId(source.fields[0]?.id ?? null)
    setDirty(false)
    showToast('已重新读取当前草稿配置')
  }

  const selected = fields.find((item) => item.id === selectedId) ?? null
  const library = useMemo(() => {
    const keyword = libQuery.trim().toLowerCase()
    return COMPONENT_LIBRARY.filter((item) => !keyword || `${item.label}${item.kind}`.toLowerCase().includes(keyword))
  }, [libQuery])

  const changeFields = (next: LcField[], recordHistory = false) => {
    if (recordHistory) remember()
    setFields(next)
    persist(next, settings, flow)
  }
  const patchField = (id: string, patch: Partial<LcField>) => changeFields(fields.map((item) => (item.id === id ? { ...item, ...patch } : item)))

  const changeSettings = (next: PageSettings) => {
    setSettings(next)
    persist(fields, next, flow)
  }

  const changeFlow = (next: LcFlow) => {
    setFlow(next)
    persist(fields, settings, next)
  }

  const changeListModel = (nextId: string) => {
    const model = app.models.find((item) => item.id === nextId)
    const nextColumns = model ? model.fields.filter((field) => field.key !== 'id').slice(0, 6).map((field) => field.key) : []
    setModelId(nextId)
    setColumns(nextColumns)
    updateApp(app.id, (current) => ({
      ...current,
      pages: current.pages.map((item) => item.id === page.id ? { ...item, modelId: nextId, columns: nextColumns } : item),
    }))
    setDirty(true)
  }

  const toggleColumn = (key: string) => {
    const next = columns.includes(key) ? columns.filter((item) => item !== key) : [...columns, key]
    if (!next.length) {
      showToast('请至少保留一个显示列', 'error')
      return
    }
    setColumns(next)
    updateApp(app.id, (current) => ({
      ...current,
      pages: current.pages.map((item) => item.id === page.id ? { ...item, columns: next } : item),
    }))
    setDirty(true)
  }

  const addField = (kind: LcField['kind']) => {
    if (page.kind === '列表' || page.kind === '看板' || page.kind === '系统') {
      showToast('列表、看板与系统页使用数据配置，不支持添加表单组件', 'error')
      return
    }
    remember()
    const next = createField(kind, fields.length + 1)
    next.key = `field_${kind}_${uid('k')}`
    next.boundField = next.key
    const nextFields = [...fields, next]
    changeFields(nextFields)
    const model = app.models.find((item) => item.id === page.modelId)
    if (model && !INLINE_KINDS.has(kind)) {
      const modelType = kind === 'number' || kind === 'rating' ? '数字'
        : kind === 'date' || kind === 'daterange' ? '日期'
          : kind === 'select' || kind === 'cascade' || kind === 'address' || kind === 'location' ? '下拉选择'
            : kind === 'multiselect' ? '多选'
              : kind === 'radio' ? '单选'
                : kind === 'checkbox' ? '多选'
                  : kind === 'upload' || kind === 'image' ? '附件'
                    : kind === 'textarea' || kind === 'richtext' ? '多行文本'
                      : kind === 'list' ? '明细'
                        : kind === 'person' || kind === 'department' ? '人员'
                          : '文本'
      updateApp(app.id, (current) => ({
        ...current,
        models: current.models.map((item) => item.id === model.id
          ? {
              ...item,
              fields: [...item.fields, {
                id: uid('mf'),
                key: next.boundField ?? next.key,
                label: next.label,
                type: modelType,
                required: Boolean(next.required),
              }],
              refs: [...new Set([...item.refs, page.name])],
            }
          : item),
      }))
    }
    setSelectedId(next.id)
    setTab('form')
    window.setTimeout(() => document.querySelector(`[data-field-id="${next.id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60)
  }

  const moveField = (id: string, delta: number) => {
    const index = fields.findIndex((item) => item.id === id)
    const target = index + delta
    if (index < 0 || target < 0 || target >= fields.length) return
    remember()
    const copy = [...fields]
    const [item] = copy.splice(index, 1)
    copy.splice(target, 0, item)
    changeFields(copy)
  }

  const copyField = (id: string) => {
    const index = fields.findIndex((item) => item.id === id)
    if (index < 0) return
    remember()
    const source = fields[index]
    const suffix = uid('c')
    const copy: LcField = { ...source, id: uid('field'), key: `${source.key}_${suffix}`, boundField: `${source.key}_${suffix}`, label: `${source.label} 副本` }
    const next = [...fields]
    next.splice(index + 1, 0, copy)
    changeFields(next)
    setSelectedId(copy.id)
  }

  const deleteField = (id: string) => {
    const target = fields.find((item) => item.id === id)
    if (target && ['name', 'mobile', 'idcard'].includes(target.boundField ?? target.key) && page.id === 'onboard') {
      showToast('该字段用于预登记一致性核验，不能直接移除', 'error')
      return
    }
    remember()
    const next = fields.filter((item) => item.id !== id)
    changeFields(next)
    if (selectedId === id) setSelectedId(null)
  }

  const savePage = () => {
    const errors: string[] = []
    if (fields.some((field) => !field.label.trim())) errors.push('有字段未填写标题，请补齐后保存')
    const keys = fields.filter((field) => !INLINE_KINDS.has(field.kind)).map((field) => field.boundField ?? field.key)
    if (new Set(keys).size !== keys.length) errors.push('字段标识不能重复，请检查高级配置')
    const model = app.models.find((item) => item.id === page.modelId)
    if (model && ['表单', '流程'].includes(page.kind)) {
      const mapped = new Set(fields.map((field) => field.boundField ?? field.key))
      const missing = model.fields.filter((field) => field.required && !field.locked && !mapped.has(field.key))
      if (missing.length) errors.push(`模型必填字段没有对应控件：${missing.map((field) => field.label).join('、')}`)
    }
    if (page.flow.nodes.length && !page.flow.nodes.some((node) => node.kind === 'end')) errors.push('流程缺少结束节点')
    if (errors.length) {
      showToast(errors[0], 'error')
      return
    }
    updateApp(app.id, (current) => ({
      ...current,
      pages: current.pages.map((item) => item.id === page.id ? { ...item, fields, settings, flow } : item),
      models: current.models.map((item) => item.id === page.modelId
        ? {
            ...item,
            fields: item.fields.map((modelField) => {
              const control = fields.find((field) => (field.boundField ?? field.key) === modelField.key)
              return control ? { ...modelField, label: control.label, required: Boolean(control.required) } : modelField
            }),
          }
        : item),
    }))
    setDirty(false)
    showToast('页面配置已更新，点击顶部“保存草稿”持久保存整个应用')
  }

  const updateButton = (id: string, patch: Partial<PageSettings['buttons'][number]>) => {
    changeSettings({ ...settings, buttons: settings.buttons.map((button) => (button.id === id ? { ...button, ...patch } : button)) })
  }

  const addPageButton = () => {
    if (page.kind === '列表' || page.kind === '看板' || page.kind === '系统') {
      showToast('列表、看板与系统页使用数据配置，不支持添加页面按钮', 'error')
      return
    }
    const next = { id: uid('btn'), label: `按钮 ${settings.buttons.length + 1}`, variant: 'outline' as const }
    changeSettings({ ...settings, buttons: [...settings.buttons, next] })
    showToast('已在页面底部添加按钮，可在「页面设置 › 按钮」里调整文案与样式')
  }

  const openGroup = (group?: AccessGroup) => {
    setGroupError('')
    setGroupDraft(group
      ? JSON.parse(JSON.stringify(group)) as AccessGroup
      : {
          id: uid('group'),
          name: '',
          mode: accessMode,
          roles: [],
          members: [],
          departments: [],
          scope: 'own',
          actions: accessMode === 'submit' ? ['submit'] : ['view'],
          fields: {},
        })
  }

  const saveGroup = () => {
    if (!groupDraft) return
    if (!groupDraft.name.trim()) {
      setGroupError('请填写权限组名称')
      return
    }
    if (!groupDraft.roles.length && !groupDraft.members.length && !groupDraft.departments.length) {
      setGroupError('请选择角色、成员或部门')
      return
    }
    if (!groupDraft.actions.length) {
      setGroupError('至少选择一个操作')
      return
    }
    if (groupDraft.mode === 'view' && groupDraft.actions.some((action) => action !== 'view') && !groupDraft.actions.includes('view')) {
      setGroupError('编辑、删除、导出、打印同时需要查看权限')
      return
    }
    const groups = settings.accessGroups ?? []
    const next = groups.some((group) => group.id === groupDraft.id)
      ? groups.map((group) => group.id === groupDraft.id ? groupDraft : group)
      : [...groups, groupDraft]
    changeSettings({ ...settings, accessGroups: next })
    setGroupDraft(null)
    setGroupError('')
  }

  const removeGroup = (group: AccessGroup) => {
    changeSettings({ ...settings, accessGroups: (settings.accessGroups ?? []).filter((item) => item.id !== group.id) })
  }

  const patchGroupField = (fieldId: string, value: AccessGroup['fields'][string]) => {
    if (!groupDraft) return
    setGroupDraft({ ...groupDraft, fields: { ...groupDraft.fields, [fieldId]: value } })
  }

  const changeBindings = (next: FlowBinding[]) => {
    setBindings(next)
    updateApp(app.id, (current) => ({
      ...current,
      pages: current.pages.map((item) => item.id === page.id ? { ...item, flowBindings: next } : item),
    }))
    setDirty(true)
  }

  const openBinding = (binding: FlowBinding | null) => {
    setBindingError('')
    setBindingDraft(binding
      ? JSON.parse(JSON.stringify(binding)) as FlowBinding
      : { id: uid('binding'), flowId: '', event: 'submit', enabled: true, inputMap: [] })
  }

  const patchBindingFlow = (flowId: string) => {
    if (!bindingDraft) return
    const target = app.pages.find((item) => item.id === flowId)
    setBindingDraft({
      ...bindingDraft,
      flowId,
      inputMap: (target?.fields ?? [])
        .filter((field) => !INLINE_KINDS.has(field.kind))
        .map((field) => ({ targetKey: field.key, sourceKey: '' })),
    })
  }

  const saveBinding = () => {
    if (!bindingDraft) return
    if (!bindingDraft.flowId) {
      setBindingError('请选择目标流程')
      return
    }
    if (page.kind === '流程' && bindingDraft.event === 'submit') {
      setBindingError('本页提交只发起自身流程，请改选组件事件')
      return
    }
    if (bindingDraft.event !== 'submit' && !bindingDraft.fieldId) {
      setBindingError('请选择触发组件')
      return
    }
    const next = bindings.some((item) => item.id === bindingDraft.id)
      ? bindings.map((item) => item.id === bindingDraft.id ? bindingDraft : item)
      : [...bindings, bindingDraft]
    changeBindings(next)
    setBindingDraft(null)
    setBindingError('')
    showToast('绑定草稿已保存，发布页面后生效')
  }

  const removeBinding = (id: string) => {
    changeBindings(bindings.filter((item) => item.id !== id))
    showToast('已解除绑定')
  }

  const bindingTarget = bindingDraft ? app.pages.find((item) => item.id === bindingDraft.flowId) : undefined

  const validationRules = settings.validationRules ?? []
  const addValidationRule = () => {
    const first = fields.find((field) => !INLINE_KINDS.has(field.kind))
    if (!first) {
      showToast('请先添加页面字段', 'error')
      return
    }
    changeSettings({
      ...settings,
      validationRules: [...validationRules, { id: uid('rule'), fieldId: first.id, type: 'required', message: `${first.label}不能为空` }],
    })
  }

  const patchValidationRule = (id: string, patch: Partial<NonNullable<PageSettings['validationRules']>[number]>) => {
    changeSettings({
      ...settings,
      validationRules: validationRules.map((rule) => rule.id === id ? { ...rule, ...patch } : rule),
    })
  }

  return (
    <div className="lc-designer">
      <div className="lc-designer-head">
        <div className="lc-designer-title">
          <span className="tag is-light is-blue">{page.kind}</span>
          <span className="tag is-light is-green">{savedVersion}</span>
          {dirty && <span className="lc-dirty-dot">有未保存修改</span>}
        </div>
        <div className="lc-designer-actions">
          <IconButton icon="undo" label="撤销" disabled={!history.length} onClick={undo} />
          <IconButton icon="redo" label="重做" disabled={!future.length} onClick={redo} />
          <IconButton icon="refresh" label="刷新" onClick={refresh} />
          <Button type="button" variant="secondary" onClick={() => setPreviewOpen(true)}><Icon name="eye" size={14} />预览</Button>
          <Button type="button" variant="tertiary" onClick={savePage}><Icon name="save" size={14} />保存页面</Button>
          <Button type="button" variant="primary" onClick={() => { if (onRelease) onRelease(); else savePage() }}><Icon name="rocket" size={14} />前往应用发布</Button>
        </div>
      </div>

      <div className="tabs lc-designer-tabs">
        {([['form', '表单设计'], ['flow', '流程设计'], ['settings', '页面设置']] as Array<[DesignerTab, string]>).map(([id, label]) => (
          <button key={id} type="button" className={`tabs-item${tab === id ? ' is-active' : ''}`} onClick={() => setTab(id)}>{label}</button>
        ))}
        <span className="lc-designer-tabs-note">当前页面版本 {savedVersion} · 发布后运行才消费本轮修改</span>
      </div>

      {tab === 'form' && (
        <div className="lc-form-layout">
          <aside className="lc-component-lib">
            <div className="lc-lib-head">
              <strong>组件库</strong>
              <span>{COMPONENT_LIBRARY.length} 类组件</span>
            </div>
            <label className="inp is-sm lc-lib-search"><Icon name="search" size={14} /><input value={libQuery} onChange={(event) => setLibQuery(event.target.value)} placeholder="搜索组件" aria-label="搜索组件" /></label>
            <div className="lc-lib-scroll">
              {FIELD_GROUP_ORDER.map((group) => {
                const items = library.filter((item) => item.group === group)
                if (items.length === 0) return null
                return (
                  <div className="lc-lib-group" key={group}>
                    <div className="lc-lib-caption">{group}</div>
                    <div className="lc-lib-grid">
                      {items.map((item) => (
                        <button key={item.kind} type="button" className="lc-lib-item" draggable
                          onDragStart={(event) => { event.dataTransfer.setData('text/plain', item.kind); event.dataTransfer.effectAllowed = 'copy' }}
                          onClick={() => (item.kind === 'button' ? addPageButton() : addField(item.kind))}
                          title={`点击或拖入画布：${item.label}`}>
                          <Icon name={item.icon} size={17} /><span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="lc-lib-foot">点击或拖入组件<small>流程办理按钮由系统提供</small></div>
          </aside>

          <div className="lc-form-canvas-wrap">
            <div className="lc-form-sheet">
              <div className="lc-form-sheet-head"><h2>{settings.title || page.name}</h2><p>{settings.description || '在右侧页面设置中补充页面说明。'}</p></div>
              <div className={`lc-form-grid${fields.length === 0 ? ' is-empty' : ''}`}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  const kind = event.dataTransfer.getData('text/plain')
                  if (kind === 'button') {
                    addPageButton()
                    return
                  }
                  if (COMPONENT_LIBRARY.some((item) => item.kind === kind)) addField(kind as LcField['kind'])
                }}>
                {fields.length === 0 && <div className="lc-canvas-empty"><Icon name="drag" size={20} /><strong>从左侧拖入组件</strong><p>也可以直接点击组件，字段会按顺序加入当前页面。</p></div>}
                {fields.map((item, index) => (
                  <div key={item.id} data-field-id={item.id}
                    className={`lc-canvas-field${item.span === 2 ? ' is-span-2' : ''}${selectedId === item.id ? ' is-selected' : ''}${INLINE_KINDS.has(item.kind) ? ' is-inline' : ''}`}
                    onClick={() => setSelectedId(item.id)}>
                    {selectedId === item.id && <FieldToolbar index={index} total={fields.length} onUp={() => moveField(item.id, -1)} onDown={() => moveField(item.id, 1)} onCopy={() => copyField(item.id)} onDelete={() => deleteField(item.id)} />}
                    <FieldPreview field={item} />
                  </div>
                ))}
              </div>
              <div className="lc-form-sheet-foot">
                {settings.buttons.map((button) => (
                  <Button key={button.id} variant={button.variant === 'primary' ? 'primary' : button.variant === 'secondary' ? 'tertiary' : 'secondary'}>{button.label}</Button>
                ))}
              </div>
            </div>
          </div>

          <aside className="lc-prop-panel">
            <div className="lc-prop-seg">
              <div className="tabs is-segment" role="tablist" aria-label="字段属性">
                <button type="button" role="tab" aria-selected={propertyTab === 'basic'} className={`tabs-item${propertyTab === 'basic' ? ' is-active' : ''}`} onClick={() => setPropertyTab('basic')}>属性</button>
                <button type="button" role="tab" aria-selected={propertyTab === 'advanced'} className={`tabs-item${propertyTab === 'advanced' ? ' is-active' : ''}`} onClick={() => setPropertyTab('advanced')}>高级</button>
              </div>
            </div>
            {selected ? (
              <div className="lc-prop-body">
                <div className="lc-prop-head">
                  <span className="lc-prop-type"><Icon name={COMPONENT_LIBRARY.find((item) => item.kind === selected.kind)?.icon ?? 'text'} size={18} />{COMPONENT_LIBRARY.find((item) => item.kind === selected.kind)?.label ?? selected.kind}</span>
                </div>
                {propertyTab === 'basic' ? (
                  <>
                    <label className="lc-prop-field"><span>字段标识</span><input className="lc-input" value={selected.key} onChange={(event) => patchField(selected.id, { key: event.target.value })} aria-label="字段标识" /></label>
                    <label className="lc-prop-field"><span>显示标题</span><input className={`lc-input${selected.required ? ' is-required' : ''}`} value={selected.label} onChange={(event) => patchField(selected.id, { label: event.target.value })} aria-label="显示标题" /></label>
                    {!INLINE_KINDS.has(selected.kind) && <label className="lc-prop-field"><span>占位提示</span><input className="lc-input" value={selected.placeholder ?? ''} onChange={(event) => patchField(selected.id, { placeholder: event.target.value })} aria-label="占位提示" /></label>}
                    {CHOICE_KINDS.has(selected.kind) && (
                      <label className="lc-prop-field"><span>选项设置</span><textarea className="mdl-textarea" value={(selected.options ?? []).join('\n')} onChange={(event) => patchField(selected.id, { options: event.target.value.split('\n').map((item) => item.trim()).filter(Boolean) })} placeholder="每行一个选项" aria-label="选项设置" /><small className="lc-field-hint">每行一个选项，保存后按顺序展示。</small></label>
                    )}
                    {!INLINE_KINDS.has(selected.kind) && <div className="lc-prop-switch"><div><strong>本表单必填</strong><small>开启后提交前必须填写</small></div><Switch checked={Boolean(selected.required)} onChange={(next) => patchField(selected.id, { required: next })} label="本表单必填" /></div>}
                    <div className="lc-prop-switch"><div><strong>占据整行</strong><small>关闭时与其他字段并排一行</small></div><Switch checked={selected.span === 2} onChange={(next) => patchField(selected.id, { span: next ? 2 : 1 })} label="占据整行" /></div>
                    <label className="lc-prop-field"><span>字段说明</span><textarea className="mdl-textarea" value={selected.description ?? ''} onChange={(event) => patchField(selected.id, { description: event.target.value })} placeholder="填写要求或帮助说明" aria-label="字段说明" /></label>
                  </>
                ) : (
                  <>
                    <label className="lc-prop-field"><span>默认值</span><input className="lc-input" value={selected.defaultValue ?? ''} onChange={(event) => patchField(selected.id, { defaultValue: event.target.value })} placeholder="留空表示不预填" aria-label="默认值" /></label>
                    <label className="lc-prop-field"><span>节点字段权限</span><Select ariaLabel="节点字段权限" value={selected.permission} options={[{ label: '可编辑', value: '可编辑' }, { label: '只读', value: '只读' }, { label: '隐藏', value: '隐藏' }]} onChange={(value) => patchField(selected.id, { permission: value as LcField['permission'] })} /></label>
                    <div className="lc-prop-group"><h4>校验规则</h4><div className="lc-prop-check-list">
                      <label className="ds-check-item"><input type="checkbox" className="ds-checkbox" defaultChecked={Boolean(selected.required)} readOnly /><span>必填校验</span></label>
                      <label className="ds-check-item"><input type="checkbox" className="ds-checkbox" /><span>长度不超过 100 字</span></label>
                      <label className="ds-check-item"><input type="checkbox" className="ds-checkbox" /><span>手机号格式校验</span></label>
                    </div></div>
                    <div className="lc-prop-group"><h4>联动与事件</h4><p className="lc-prop-empty">暂无联动规则。添加后可控制字段显示、隐藏与赋值。</p><Button type="button" variant="dashed" className="lc-prop-add" onClick={() => showToast('已添加一条联动规则草稿')}><Icon name="plus" size={13} />添加联动规则</Button></div>
                  </>
                )}
              </div>
            ) : (
              <div className="lc-prop-body">
                <div className="lc-prop-head"><span className="lc-prop-type"><Icon name="file" size={18} />页面属性</span></div>
                <label className="lc-prop-field"><span>页面标题</span><input className="lc-input" value={settings.title} onChange={(event) => changeSettings({ ...settings, title: event.target.value })} aria-label="页面标题" /></label>
                <label className="lc-prop-field"><span>页面说明</span><textarea className="mdl-textarea" value={settings.description} onChange={(event) => changeSettings({ ...settings, description: event.target.value })} aria-label="页面说明" /></label>
                <div className="lc-prop-tip"><Icon name="info" size={14} />选中画布中的字段后，可在这里修改标题、占位提示、必填与权限。</div>
              </div>
            )}
          </aside>
        </div>
      )}

      {tab === 'flow' && <FlowDesigner flow={flow} fields={fields} apis={app.apis} roles={app.settings.roles.map((role) => role.name)} onChange={changeFlow} />}

      {tab === 'settings' && (
        <div className="lc-settings-layout">
          <aside className="lc-settings-nav" aria-label="页面设置目录">
            {SETTINGS_TABS.map(([id, label]) => (
              <button
                type="button"
                key={id}
                aria-current={settingsTab === id ? 'page' : undefined}
                className={`lc-settings-nav-item${settingsTab === id ? ' is-active' : ''}`}
                onClick={() => setSettingsTab(id)}
              >
                {label}
              </button>
            ))}
          </aside>

          <div className="lc-settings-body">
            {settingsTab === 'basic' && (
              <section className="lc-card">
                <div className="lc-card-head"><div><h2 className="lc-card-title">基础设置</h2><p className="lc-card-desc">页面用途决定是否开放人工新增、编辑和删除；仅查询与服务生成页面不开放这三类操作。</p></div></div>
                <div className="lc-form-grid lc-settings-grid">
                  {(page.kind === '表单' || page.kind === '流程') && (
                    <label className="lc-prop-field"><span>页面用途</span><Select ariaLabel="页面用途" value={settings.dataEntry ?? 'manual'} options={[{ label: '人工录入与维护', value: 'manual' }, { label: '仅查询与展示', value: 'readonly' }, { label: '由服务生成数据', value: 'service' }]} onChange={(value) => changeSettings({ ...settings, dataEntry: value as PageSettings['dataEntry'] })} /></label>
                  )}
                  <label className="lc-prop-field"><span>页面标题</span><Select ariaLabel="页面标题模式" value={settings.titleMode ?? 'custom'} options={[{ label: '默认：发起人＋发起的＋页面名称', value: 'default' }, { label: '自定义标题', value: 'custom' }]} onChange={(value) => {
                    if (value === 'default') {
                      changeSettings({ ...settings, titleMode: 'default', title: '' })
                      return
                    }
                    changeSettings({ ...settings, titleMode: 'custom', title: settings.title || page.name })
                  }} /></label>
                  {(settings.titleMode ?? 'custom') === 'custom' && (
                    <label className="lc-prop-field"><span>自定义标题</span><input className="lc-input" value={settings.title} onChange={(event) => changeSettings({ ...settings, title: event.target.value })} aria-label="自定义标题" /></label>
                  )}
                  <label className="lc-prop-field is-span-2"><span>页面说明</span><textarea className="mdl-textarea" value={settings.description} onChange={(event) => changeSettings({ ...settings, description: event.target.value })} aria-label="页面说明" /></label>
                  <label className="lc-prop-field"><span>提交后跳转</span><Select ariaLabel="提交后跳转" value={settings.redirectType ?? 'default'} options={[{ label: '默认结果页面', value: 'default' }, { label: '应用内页面', value: 'page' }, { label: '外部链接', value: 'url' }]} onChange={(value) => changeSettings({ ...settings, redirectType: value as PageSettings['redirectType'] })} /></label>
                  {(settings.redirectType ?? 'default') === 'page' && (
                    <label className="lc-prop-field"><span>目标页面</span><Select ariaLabel="目标页面" value={settings.targetPageId ?? ''} options={app.pages.filter((item) => item.id !== page.id).map((item) => ({ label: item.name, value: item.id }))} onChange={(value) => changeSettings({ ...settings, targetPageId: String(value) })} /></label>
                  )}
                  {(settings.redirectType ?? 'default') === 'url' && (
                    <label className="lc-prop-field"><span>链接地址</span><input className="lc-input" value={settings.url ?? ''} onChange={(event) => changeSettings({ ...settings, url: event.target.value })} placeholder="https://" aria-label="链接地址" /></label>
                  )}
                  <label className="lc-setting-row is-span-2">
                    <div><strong>隐藏应用导航</strong><small>以单页方式呈现，适合外部链接或大屏页面。</small></div>
                    <input type="checkbox" className="ds-checkbox" checked={Boolean(settings.hideNav)} onChange={(event) => changeSettings({ ...settings, hideNav: event.target.checked })} />
                  </label>
                </div>

                {page.kind === '列表' && (
                  <div className="lc-manage-block">
                    <div className="lc-manage-block-head"><h4>列表数据与显示列</h4><span className="ds-table-muted">列表页从模型读取记录</span></div>
                    <div className="lc-form-grid lc-settings-grid">
                      <label className="lc-prop-field"><span>数据模型</span><Select ariaLabel="列表数据模型" value={modelId} placeholder="请选择模型" options={app.models.map((model) => ({ label: `${model.name} · ${model.table}`, value: model.id }))} onChange={(value) => changeListModel(String(value))} /></label>
                      <label className="lc-prop-field"><span>每页条数</span><Select ariaLabel="每页条数" value={String(page.pageSize ?? 20)} options={['10', '20', '50', '100'].map((size) => ({ label: `${size} 条`, value: size }))} onChange={(value) => updateApp(app.id, (current) => ({ ...current, pages: current.pages.map((item) => item.id === page.id ? { ...item, pageSize: Number(value) } : item) }))} /></label>
                    </div>
                    <div className="ds-check-row">
                      {(app.models.find((model) => model.id === modelId)?.fields ?? []).filter((field) => field.key !== 'id').map((field) => (
                        <label className="ds-check-item" key={field.id}>
                          <input type="checkbox" className="ds-checkbox" checked={columns.includes(field.key)} onChange={() => toggleColumn(field.key)} />
                          <span>{field.label}</span>
                        </label>
                      ))}
                      {!modelId && <span className="ds-table-muted">选择数据模型后可配置显示列</span>}
                    </div>
                  </div>
                )}

                {page.kind === '看板' && (
                  <div className="lc-prop-tip"><Icon name="info" size={14} />看板页按模型记录聚合展示指标；指标口径由应用数据模型与流程状态决定。</div>
                )}
              </section>
            )}

            {settingsTab === 'notifications' && (
              <section className="lc-card">
                <div className="lc-card-head"><div><h2 className="lc-card-title">消息通知</h2><p className="lc-card-desc">配置供流程消息节点使用；短信渠道需要有效短信服务。</p></div></div>
                <div className="lc-setting-rows">
                  <div className="lc-setting-row"><div><strong>任务到达时通知办理人</strong><small>关闭后流程仍会流转，但不发送通知。</small></div><Switch checked={Boolean(settings.notifications)} onChange={(checked) => changeSettings({ ...settings, notifications: checked })} label="任务到达通知" /></div>
                  <div className="lc-setting-row"><div><strong>通知通道</strong><small>站内通知默认可用；短信需绑定服务。</small></div><Select ariaLabel="通知通道" value={settings.channel ?? 'site'} options={[{ label: '站内通知', value: 'site' }, { label: '短信（需绑定服务）', value: 'sms' }]} onChange={(value) => changeSettings({ ...settings, channel: value as PageSettings['channel'] })} /></div>
                </div>
                <div className="lc-prop-tip"><Icon name="info" size={14} />通知只在流程节点发送；页面本身的提交结果不额外推送。</div>
              </section>
            )}

            {settingsTab === 'print' && (
              <section className="lc-card">
                <div className="lc-card-head"><div><h2 className="lc-card-title">打印设置</h2><p className="lc-card-desc">控制获权用户是否能看到打印入口。</p></div></div>
                <div className="lc-prop-tip"><Icon name="info" size={14} />尚未配置打印模板，请先绑定模板。打印使用实例固定内容快照，隐藏字段不会被模板恢复。</div>
                <div className="lc-setting-rows">
                  <div className="lc-setting-row"><div><strong>允许查看打印入口</strong><small>关闭后页面不显示打印按钮，已有实例仍可追溯。</small></div><Switch checked={Boolean(settings.print)} onChange={(checked) => changeSettings({ ...settings, print: checked })} label="允许打印" /></div>
                </div>
              </section>
            )}

            {settingsTab === 'flow-events' && (
              <section className="lc-card">
                <div className="lc-card-head">
                  <div><h2 className="lc-card-title">事件与流程</h2><p className="lc-card-desc">业务提交成功后发起关联流程；组件事件先由用户确认，预览不会发起业务流程。</p></div>
                  <Button type="button" variant="secondary" size="small" onClick={() => openBinding(null)}><Icon name="plus" size={13} />绑定已有流程</Button>
                </div>
                {bindings.length === 0 && <div className="lc-prop-tip"><Icon name="info" size={14} />尚未绑定其他流程。</div>}
                {bindings.map((binding) => {
                  const target = app.pages.find((item) => item.id === binding.flowId)
                  const eventLabel = ({ submit: '提交成功', change: '组件值变化', focus: '组件获取焦点', blur: '组件失去焦点', enter: '组件确认回车' })[binding.event]
                  const fieldLabel = binding.fieldId ? fields.find((item) => item.id === binding.fieldId)?.label ?? '组件已失效' : '当前页面'
                  return (
                    <article className="lc-flow-binding" key={binding.id}>
                      <div>
                        <div className="lc-flow-binding-title">{target?.flow.name ?? '流程引用已失效'}{!binding.enabled && <span className="tag">已停用</span>}</div>
                        <p className="lc-flow-binding-meta">{eventLabel} · {fieldLabel} · {binding.inputMap.length} 项输入映射</p>
                      </div>
                      <div className="ds-table-actions">
                        <Button type="button" variant="text" onClick={() => openBinding(binding)}>编辑</Button>
                        <Button type="button" variant="text" tone="danger" onClick={() => removeBinding(binding.id)}>解除绑定</Button>
                      </div>
                    </article>
                  )
                })}
                {page.kind === '流程' && <div className="lc-prop-tip"><Icon name="info" size={14} />本页提交只发起自身流程；组件用户事件经确认后，可以另外发起已有流程。</div>}
              </section>
            )}

            {settingsTab === 'validation' && (
              <section className="lc-card">
                <div className="lc-card-head"><div><h2 className="lc-card-title">提交校验</h2><p className="lc-card-desc">提交前按顺序执行；校验失败时阻止提交并显示提示。</p></div><Button type="button" variant="secondary" size="small" onClick={addValidationRule}><Icon name="plus" size={13} />添加规则</Button></div>
                {validationRules.length === 0 ? <div className="lc-prop-tip"><Icon name="info" size={14} />暂无自定义校验，页面仍会校验字段必填与模型约束。</div> : (
                  <div className="ds-table-wrap">
                    <table className="ds-table is-mini">
                      <thead><tr><th>字段</th><th>校验类型</th><th>参数</th><th>提示文案</th><th className="is-right">操作</th></tr></thead>
                      <tbody>
                        {validationRules.map((rule) => (
                          <tr key={rule.id}>
                            <td><Select ariaLabel="校验字段" value={rule.fieldId} options={fields.filter((field) => !INLINE_KINDS.has(field.kind)).map((field) => ({ label: field.label, value: field.id }))} onChange={(value) => patchValidationRule(rule.id, { fieldId: String(value) })} /></td>
                            <td><Select ariaLabel="校验类型" value={rule.type} options={[{ label: '必填', value: 'required' }, { label: '最小长度', value: 'minLength' }, { label: '最大长度', value: 'maxLength' }, { label: '正则', value: 'regex' }]} onChange={(value) => patchValidationRule(rule.id, { type: value as typeof rule.type })} /></td>
                            <td><label className="inp is-sm"><input value={rule.value ?? ''} disabled={rule.type === 'required'} onChange={(event) => patchValidationRule(rule.id, { value: event.target.value })} aria-label="校验参数" /></label></td>
                            <td><label className="inp is-sm"><input value={rule.message} onChange={(event) => patchValidationRule(rule.id, { message: event.target.value })} aria-label="校验提示" /></label></td>
                            <td className="is-right"><Button type="button" variant="text" tone="danger" onClick={() => changeSettings({ ...settings, validationRules: validationRules.filter((item) => item.id !== rule.id) })}>删除</Button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {settingsTab === 'actions' && (
              <section className="lc-card">
                <div className="lc-card-head">
                  <div><h2 className="lc-card-title">页面操作</h2><p className="lc-card-desc">底部操作区按钮，流程办理按钮由系统统一提供。</p></div>
                  <Button type="button" variant="dashed" size="small" onClick={() => changeSettings({ ...settings, buttons: [...settings.buttons, { id: uid('button'), label: '新按钮', variant: 'secondary' }] })}><Icon name="plus" size={13} />添加按钮</Button>
                </div>
                <div className="lc-button-list">
                  {settings.buttons.map((button) => (
                    <div className="lc-button-row" key={button.id}>
                      <label className="inp"><input value={button.label} onChange={(event) => updateButton(button.id, { label: event.target.value })} aria-label="按钮文案" /></label>
                      <Select ariaLabel="按钮样式" value={button.variant} options={BUTTON_VARIANTS} onChange={(value) => updateButton(button.id, { variant: value as PageSettings['buttons'][number]['variant'] })} />
                      <IconButton icon="trash" label="删除按钮" danger onClick={() => changeSettings({ ...settings, buttons: settings.buttons.filter((item) => item.id !== button.id) })} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {settingsTab === 'permission' && (
              <section className="lc-card">
                <div className="lc-card-head">
                  <div><h2 className="lc-card-title">权限设置</h2><p className="lc-card-desc">角色按企业绑定成员；字段权限与表单状态共同生效。</p></div>
                  <Button type="button" variant="secondary" size="small" onClick={() => openGroup()}><Icon name="plus" size={13} />新增权限组</Button>
                </div>
                <div className="tabs lc-drawer-tabs">
                  <button type="button" className={`tabs-item${accessMode === 'submit' ? ' is-active' : ''}`} onClick={() => setAccessMode('submit')}>提交权限</button>
                  <button type="button" className={`tabs-item${accessMode === 'view' ? ' is-active' : ''}`} onClick={() => setAccessMode('view')}>查看权限</button>
                </div>
                <div className="ds-table-wrap">
                  <table className="ds-table is-mini">
                    <thead><tr><th>权限组</th><th>角色 / 成员 / 部门</th><th>数据范围</th><th>操作</th><th className="is-right">管理</th></tr></thead>
                    <tbody>
                      {(settings.accessGroups ?? []).filter((group) => group.mode === accessMode).length === 0 && <tr><td colSpan={5} className="ds-table-muted">尚未配置{accessMode === 'submit' ? '提交' : '查看'}权限组</td></tr>}
                      {(settings.accessGroups ?? []).filter((group) => group.mode === accessMode).map((group) => (
                        <tr key={group.id}>
                          <td className="ds-table-strong">{group.name}</td>
                          <td className="ds-table-muted">{[
                            ...group.roles.map((id) => app.settings.roles.find((role) => role.id === id)?.name ?? id),
                            ...group.members.map((id) => STAFF.find((user) => user.id === id)?.name ?? id),
                            ...group.departments.map((id) => id === 'hr' ? '人力资源部' : '客运部'),
                          ].join('、') || '—'}</td>
                          <td className="ds-table-muted">{({ own: '本人提交', department: '本部门', company: '本企业全部', custom: '按业务字段限定' })[group.scope]}</td>
                          <td className="ds-table-muted">{group.actions.map((action) => ({ submit: '提交', view: '查看', edit: '编辑', delete: '删除', export: '导出', print: '打印' } as Record<string, string>)[action] ?? action).join('、')}</td>
                          <td className="is-right"><div className="ds-table-actions">
                            <Button type="button" variant="text" onClick={() => openGroup(group)}>编辑</Button>
                            <Button type="button" variant="text" tone="danger" onClick={() => removeGroup(group)}>删除</Button>
                          </div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        </div>
      )}

      <Modal
        open={Boolean(bindingDraft)}
        title={bindingDraft && bindings.some((item) => item.id === bindingDraft.id) ? '编辑流程绑定' : '绑定已有流程'}
        description="同一次提交与本条绑定只发起一次；程序联动赋值和设计预览不会触发流程。"
        onClose={() => setBindingDraft(null)}
        width="lg"
        footer={<><Button type="button" variant="tertiary" onClick={() => setBindingDraft(null)}>取消</Button><Button type="button" variant="primary" onClick={saveBinding}>保存绑定草稿</Button></>}
      >
        {bindingDraft && (
          <div className="lc-manage-section">
            {bindingError && <div className="lc-inline-error">{bindingError}</div>}
            <div className="lc-form-grid lc-settings-grid">
              <label className="lc-prop-field"><span>触发事件<i className="lc-required">*</i></span><Select ariaLabel="触发事件" value={bindingDraft.event} options={BINDING_EVENTS} onChange={(value) => setBindingDraft({ ...bindingDraft, event: value as FlowBinding['event'], fieldId: value === 'submit' ? undefined : bindingDraft.fieldId })} /></label>
              {bindingDraft.event !== 'submit' && (
                <label className="lc-prop-field"><span>触发组件<i className="lc-required">*</i></span><Select ariaLabel="触发组件" value={bindingDraft.fieldId ?? ''} placeholder="请选择" options={fields.filter((field) => !INLINE_KINDS.has(field.kind)).map((field) => ({ label: field.label, value: field.id }))} onChange={(value) => setBindingDraft({ ...bindingDraft, fieldId: String(value) })} /></label>
              )}
              <label className="lc-prop-field is-span-2"><span>目标流程<i className="lc-required">*</i></span><Select ariaLabel="目标流程" value={bindingDraft.flowId} placeholder="请选择应用内流程" options={app.pages.filter((item) => item.id !== page.id).map((item) => ({ label: `${item.name} · ${item.flow.name}`, value: item.id }))} onChange={(value) => patchBindingFlow(String(value))} /></label>
            </div>
            <div className="lc-prop-tip"><Icon name="info" size={14} />{bindingDraft.event === 'submit' ? '仅业务提交成功后触发，同一次提交与本条绑定只发起一次；保存草稿、提交失败和历史记录不会自动触发。' : '组件用户事件只形成待确认发起意图，用户确认后再启动；程序联动赋值和设计预览不触发流程。'}</div>

            {bindingTarget && (
              <div className="ds-table-wrap">
                <table className="ds-table is-mini">
                  <thead><tr><th>目标流程字段</th><th>本页面提供的字段</th></tr></thead>
                  <tbody>
                    {bindingDraft.inputMap.map((mapping) => {
                      const targetField = bindingTarget.fields.find((field) => field.key === mapping.targetKey)
                      return (
                        <tr key={mapping.targetKey}>
                          <td>{targetField?.label ?? mapping.targetKey}{targetField?.required && <i className="lc-required">*</i>}</td>
                          <td>
                            <Select
                              ariaLabel={`${targetField?.label ?? mapping.targetKey}字段映射`}
                              size="sm"
                              value={mapping.sourceKey}
                              placeholder="不映射"
                              options={fields.filter((field) => !INLINE_KINDS.has(field.kind)).map((field) => ({ label: field.label, value: field.key }))}
                              onChange={(value) => setBindingDraft({
                                ...bindingDraft,
                                inputMap: bindingDraft.inputMap.map((item) => item.targetKey === mapping.targetKey ? { ...item, sourceKey: String(value) } : item),
                              })}
                            />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <label className="ds-check-item">
              <input type="checkbox" className="ds-checkbox" checked={bindingDraft.enabled} onChange={(event) => setBindingDraft({ ...bindingDraft, enabled: event.target.checked })} />
              <span>启用此绑定</span>
            </label>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(groupDraft)}
        title={groupDraft?.name ? `${groupDraft.name} · 权限组` : '新增权限组'}
        description="同一组需满足全部数据条件；多个权限组取并集，企业边界仍然生效。"
        onClose={() => setGroupDraft(null)}
        width="lg"
        footer={<><Button type="button" variant="tertiary" onClick={() => setGroupDraft(null)}>取消</Button><Button type="button" variant="primary" onClick={saveGroup}>保存权限组</Button></>}
      >
        {groupDraft && (
          <div className="lc-manage-section">
            {groupError && <div className="lc-inline-error">{groupError}</div>}
            <div className="lc-form-grid lc-settings-grid">
              <label className="lc-prop-field is-span-2"><span>权限组名称<i className="lc-required">*</i></span><label className="inp"><input value={groupDraft.name} onChange={(event) => setGroupDraft({ ...groupDraft, name: event.target.value })} aria-label="权限组名称" /></label></label>
              <div className="lc-prop-field is-span-2">
                <span>应用内角色</span>
                <div className="ds-check-row">
                  {app.settings.roles.filter((role) => role.id !== 'app-admin').map((role) => (
                    <label className="ds-check-item" key={role.id}><input type="checkbox" className="ds-checkbox" checked={groupDraft.roles.includes(role.id)} onChange={(event) => setGroupDraft({ ...groupDraft, roles: event.target.checked ? [...groupDraft.roles, role.id] : groupDraft.roles.filter((id) => id !== role.id) })} /><span>{role.name}</span></label>
                  ))}
                </div>
              </div>
              <div className="lc-prop-field is-span-2">
                <span>指定成员</span>
                <div className="ds-check-row">
                  {STAFF.filter((user) => !user.system).map((user) => (
                    <label className="ds-check-item" key={user.id}><input type="checkbox" className="ds-checkbox" checked={groupDraft.members.includes(user.id)} onChange={(event) => setGroupDraft({ ...groupDraft, members: event.target.checked ? [...groupDraft.members, user.id] : groupDraft.members.filter((id) => id !== user.id) })} /><span>{user.name}</span></label>
                  ))}
                </div>
              </div>
              <div className="lc-prop-field is-span-2">
                <span>指定部门</span>
                <div className="ds-check-row">
                  {[['hr', '人力资源部'], ['transport', '客运部']].map(([id, label]) => (
                    <label className="ds-check-item" key={id}><input type="checkbox" className="ds-checkbox" checked={groupDraft.departments.includes(id)} onChange={(event) => setGroupDraft({ ...groupDraft, departments: event.target.checked ? [...groupDraft.departments, id] : groupDraft.departments.filter((item) => item !== id) })} /><span>{label}</span></label>
                  ))}
                </div>
              </div>
              {groupDraft.mode === 'view' && (
                <label className="lc-prop-field"><span>数据范围</span><Select ariaLabel="数据范围" value={groupDraft.scope} options={[{ label: '本人提交', value: 'own' }, { label: '本部门', value: 'department' }, { label: '本企业全部', value: 'company' }, { label: '按业务字段限定', value: 'custom' }]} onChange={(value) => setGroupDraft({ ...groupDraft, scope: value as AccessGroup['scope'] })} /></label>
              )}
              <div className="lc-prop-field is-span-2">
                <span>操作权限</span>
                <div className="ds-check-row">
                  {(groupDraft.mode === 'submit' ? ['submit'] : ['view', 'edit', 'delete', 'export', 'print']).map((action) => (
                    <label className="ds-check-item" key={action}><input type="checkbox" className="ds-checkbox" checked={groupDraft.actions.includes(action as ActionKey)} onChange={(event) => setGroupDraft({ ...groupDraft, actions: event.target.checked ? [...groupDraft.actions, action as ActionKey] : groupDraft.actions.filter((item) => item !== action) })} /><span>{{ submit: '提交', view: '查看', edit: '编辑', delete: '删除', export: '导出', print: '打印' }[action]}</span></label>
                  ))}
                </div>
              </div>
            </div>
            <div className="ds-table-wrap">
              <table className="ds-table is-mini">
                <thead><tr><th>字段</th><th>字段权限</th></tr></thead>
                <tbody>
                  {fields.filter((field) => !INLINE_KINDS.has(field.kind)).map((field) => (
                    <tr key={field.id}>
                      <td>{field.label}</td>
                      <td><Select ariaLabel={`${field.label}字段权限`} size="sm" value={groupDraft.fields[field.id] ?? '可编辑'} options={[{ label: '可编辑', value: '可编辑' }, { label: '只读', value: '只读' }, { label: '隐藏', value: '隐藏' }]} onChange={(value) => patchGroupField(field.id, value as LcField['permission'])} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={previewOpen}
        title={`页面预览 · ${page.name}`}
        description="预览用于检查页面样式；跨页事件与业务流程请在测试环境运行。"
        onClose={() => setPreviewOpen(false)}
        width="lg"
        footer={<><Button type="button" variant="tertiary" onClick={() => setPreviewOpen(false)}>关闭</Button><Button type="button" variant="primary" onClick={() => { setPreviewOpen(false); if (onRelease) onRelease(); else savePage() }}><Icon name="rocket" size={14} />前往应用发布</Button></>}
      >
        <div className="lc-preview-toolbar">
          <div className="lc-device-switch" role="group" aria-label="预览设备">
            <button type="button" className={device === 'desktop' ? 'is-active' : ''} onClick={() => setDevice('desktop')}>桌面</button>
            <button type="button" className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')}>手机</button>
          </div>
        </div>
        <div className={`lc-preview is-${device}`}>
          <div className="lc-preview-sheet">
            <h3>{settings.title || page.name}</h3>
            <p>{settings.description}</p>
            <div className="lc-form-grid">{fields.map((item) => <FieldPreview key={item.id} field={item} />)}</div>
            <div className="lc-preview-actions">
              {settings.buttons.map((button) => <Button key={button.id} variant={button.variant === 'primary' ? 'primary' : button.variant === 'secondary' ? 'tertiary' : 'secondary'}>{button.label}</Button>)}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export function PageDesignerDrawer({ app, page, onClose, onRelease, initialTab }: { app: LcApp; page: LcPage; onClose: () => void; onRelease?: () => void; initialTab?: DesignerTab }) {
  return (
    <Dialog
      open
      width="2xl"
      title={`${page.name} · 页面设计`}
      description={`${app.name} / ${page.kind} · 拖入或点击组件完成布局，发布页面后运行端生效`}
      onClose={onClose}
    >
      <div className="lc-designer-drawer-body">
        <DesignerBody key={`${app.id}-${page.id}`} app={app} page={page} onRelease={onRelease} initialTab={initialTab} />
      </div>
    </Dialog>
  )
}
