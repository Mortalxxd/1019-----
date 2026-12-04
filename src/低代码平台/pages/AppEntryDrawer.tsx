import { useMemo, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import { useLowCode } from '../context'
import Icon from '../icons'
import type { LcApp, LcField, LcPage, LcRecord } from '../types'
import { Dialog, EmptyState, Modal, StatusTag, Switch } from '../ui'
import type { TabId } from './AppDesignPage'

type RuntimeValue = string | boolean | string[]

function initialValues(page: LcPage): Record<string, RuntimeValue> {
  return Object.fromEntries(page.fields.map((field) => [
    field.id,
    field.kind === 'checkbox' || field.kind === 'multiselect' || field.kind === 'list' ? [] : field.defaultValue ?? '',
  ]))
}

function fieldDisabled(field: LcField): boolean {
  return field.permission === '只读' || field.permission === '隐藏'
}

function RuntimeField({ field, value, onChange }: { field: LcField; value: RuntimeValue; onChange: (value: RuntimeValue) => void }) {
  if (field.kind === 'section') return <div className="lc-field-section"><span /><strong>{field.label}</strong></div>
  if (field.kind === 'divider') return <div className="lc-field-divider" />
  if (field.kind === 'description') return <p className="lc-field-description">{field.description || '补充说明'}</p>
  if (field.kind === 'layout') return <div className="lc-field-layout"><span>布局区域<small>拖入的组件按分栏排列</small></span><span>布局区域<small>布局不能嵌套布局</small></span></div>

  const stringValue = Array.isArray(value) ? value.join(',') : String(value ?? '')
  if (field.kind === 'textarea' || field.kind === 'richtext') {
    return <textarea className="mdl-textarea lc-textarea" value={stringValue} placeholder={field.placeholder} disabled={fieldDisabled(field)} onChange={(event) => onChange(event.target.value)} aria-label={field.label} />
  }
  if (field.kind === 'select' || field.kind === 'multiselect') {
    const multiple = field.kind === 'multiselect'
    const current = multiple ? (Array.isArray(value) ? value : stringValue ? stringValue.split(',') : []) : stringValue
    const options = (field.options?.length ? field.options : ['选项一', '选项二']).map((option) => ({
      label: option,
      value: option,
    }))
    return multiple ? (
      <Select
        ariaLabel={field.label}
        multiple
        value={current as string[]}
        placeholder={field.placeholder || '请选择'}
        options={options}
        onChange={(next) => onChange(next)}
        disabled={fieldDisabled(field)}
      />
    ) : (
      <Select
        ariaLabel={field.label}
        value={current as string}
        placeholder={field.placeholder || '请选择'}
        options={options}
        onChange={(next) => onChange(next)}
        disabled={fieldDisabled(field)}
      />
    )
  }
  if (field.kind === 'radio') {
    return (
      <div className="ds-check-row">
        {(field.options?.length ? field.options : ['选项一', '选项二']).map((option) => (
          <label className="ds-check-item" key={option}>
            <input type="radio" className="ds-radio" name={field.id} checked={stringValue === option} disabled={fieldDisabled(field)} onChange={() => onChange(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    )
  }
  if (field.kind === 'checkbox') {
    const selected = Array.isArray(value) ? value : stringValue ? stringValue.split(',') : []
    return (
      <div className="ds-check-row">
        {(field.options?.length ? field.options : ['选项一', '选项二']).map((option) => (
          <label className="ds-check-item" key={option}>
            <input
              type="checkbox"
              className="ds-checkbox"
              checked={selected.includes(option)}
              disabled={fieldDisabled(field)}
              onChange={(event) => onChange(event.target.checked ? [...selected, option] : selected.filter((item) => item !== option))}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    )
  }
  if (field.kind === 'upload' || field.kind === 'image') {
    const uploaded = Boolean(String(value ?? ''))
    const photo = field.kind === 'image'
    return (
      <button type="button" className="lc-upload-field" onClick={() => onChange(uploaded ? '' : photo ? '现场照片.jpg' : '证明材料.pdf')} disabled={fieldDisabled(field)}>
        <Icon name={uploaded ? 'check' : photo ? 'photo' : 'upload'} size={18} />
        <span>{uploaded ? `已选择：${photo ? '现场照片.jpg' : '证明材料.pdf'}` : field.placeholder || '点击上传'}</span>
        <small>{uploaded ? '点击可重新选择（本地演示仅记录文件名）' : photo ? '支持 JPG、PNG，单个不超过 20MB' : '支持 PDF、JPG、PNG，单个不超过 50MB'}</small>
      </button>
    )
  }
  if (field.kind === 'rating') {
    const score = Number(value) || 0
    return (
      <div className="lc-field-rating" role="group" aria-label={field.label}>
        {[1, 2, 3, 4, 5].map((item) => (
          <button
            key={item}
            type="button"
            className={`lc-field-star${item <= score ? ' is-on' : ''}`}
            onClick={() => onChange(String(item))}
            disabled={fieldDisabled(field)}
            aria-label={`${item} 分`}
          >
            <Icon name="star" size={16} />
          </button>
        ))}
        <span className="lc-field-rating-value">{score ? `${score} 分` : '未评分'}</span>
      </div>
    )
  }
  if (field.kind === 'list') {
    return (
      <div className="lc-subform is-table">
        <div className="lc-subform-head"><span>明细项</span><span>数量</span><span>备注</span></div>
        <div className="lc-subform-row"><span>示例明细</span><span>1</span><span>—</span></div>
        <button type="button" className="lc-subform-add" onClick={() => onChange(`明细 ${(Array.isArray(value) ? value.length : 0) + 1}`)} disabled={fieldDisabled(field)}>
          <Icon name="plus" size={13} />添加一行
        </button>
      </div>
    )
  }
  if (field.kind === 'signature') {
    const signed = Boolean(String(value ?? ''))
    return (
      <button type="button" className="lc-field-signature" onClick={() => onChange(signed ? '' : '已签名（本地演示）')} disabled={fieldDisabled(field)}>
        <Icon name={signed ? 'check' : 'pencil'} size={16} />
        <span>{signed ? '已签名（本地演示）' : '点击此处手写签名'}</span>
        <small>签名保存在本地评审数据里，不接入 CA 证书</small>
      </button>
    )
  }
  if (field.kind === 'seal') {
    const sealed = Boolean(String(value ?? ''))
    return (
      <button type="button" className="lc-field-seal" onClick={() => onChange(sealed ? '' : '已盖章（本地演示）')} disabled={fieldDisabled(field)}>
        <Icon name={sealed ? 'check' : 'certificate'} size={16} />
        <span>{sealed ? '已盖章（本地演示）' : '点击盖章'}</span>
        <small>电子签章需绑定印章服务后才能使用</small>
      </button>
    )
  }

  if (field.kind === 'daterange') {
    return (
      <div className="lc-field-range">
        <label className="inp">
          <input value={stringValue} placeholder="开始日期" disabled={fieldDisabled(field)} onChange={(event) => onChange(event.target.value)} aria-label={`${field.label}开始`} />
        </label>
        <span className="lc-field-range-sep">至</span>
        <label className="inp">
          <input placeholder="结束日期" disabled={fieldDisabled(field)} onChange={(event) => onChange(`${stringValue}~${event.target.value}`)} aria-label={`${field.label}结束`} />
        </label>
      </div>
    )
  }

  const type = field.kind === 'number' ? 'number' : field.kind === 'date' ? 'date' : 'text'
  const icon = field.kind === 'date' ? 'calendar'
    : field.kind === 'person' ? 'person'
      : field.kind === 'department' ? 'building'
        : field.kind === 'location' ? 'map-pin'
          : field.kind === 'address' ? 'address'
            : ''
  return (
    <label className="inp">
      {icon && <Icon name={icon} size={14} />}
      <input
        type={type}
        value={stringValue}
        placeholder={field.placeholder}
        disabled={fieldDisabled(field)}
        onChange={(event) => onChange(event.target.value)}
        aria-label={field.label}
      />
      {field.kind === 'cascade' && <Icon name="chevrons" size={13} />}
      {field.kind === 'location' && <span className="lc-field-inline-btn">定位</span>}
    </label>
  )
}

function RuntimeForm({ page, values, onChange }: { page: LcPage; values: Record<string, RuntimeValue>; onChange: (fieldId: string, value: RuntimeValue) => void }) {
  return (
    <div className="lc-form-grid">
      {page.fields.map((field) => {
        if (field.permission === '隐藏') return null
        const inline = ['section', 'divider', 'description', 'layout'].includes(field.kind)
        if (inline) {
          return <div className="lc-form-field is-span-2" key={field.id}><RuntimeField field={field} value={values[field.id]} onChange={(value) => onChange(field.id, value)} /></div>
        }
        return (
          <div className={`lc-form-field${field.span === 2 ? ' is-span-2' : ''}`} key={field.id}>
            <span className="lc-form-label">{field.label}{field.required && <i className="lc-required">*</i>}</span>
            <RuntimeField field={field} value={values[field.id]} onChange={(value) => onChange(field.id, value)} />
            {field.description && <span className="lc-form-hint">{field.description}</span>}
          </div>
        )
      })}
    </div>
  )
}

export function AppEntryDrawer({
  app: liveApp,
  instanceId,
  initialView = 'runtime',
  onClose,
  onDesign,
}: {
  app: LcApp
  instanceId?: string
  initialView?: 'runtime' | 'manage'
  onClose: () => void
  onDesign: (tab?: TabId) => void
}) {
  const { updateApp, operator, canDesign } = useLowCode()
  const { showToast } = useToast()
  const accessible = liveApp.instances.filter((instance) => ['可用', '本地可用'].includes(instance.state) && operator.tenants.includes(instance.enterpriseId))
  const initialInstance = accessible.find((instance) => instance.id === instanceId) ?? accessible[0]
  const [activeInstanceId, setActiveInstanceId] = useState(initialInstance?.id ?? '')
  const instance = accessible.find((item) => item.id === activeInstanceId) ?? initialInstance
  const release = instance ? liveApp.releases.find((item) => item.id === instance.deploymentId) ?? liveApp.releases.find((item) => item.env === '生产环境' && item.tenantId === instance.enterpriseId && item.active) : undefined
  const app: LcApp = release?.snapshot
    ? {
        ...liveApp,
        ...release.snapshot,
        models: release.snapshot.models.map((model) => ({
          ...model,
          records: liveApp.models.find((item) => item.id === model.id)?.records ?? [],
        })),
        flowRecords: liveApp.flowRecords,
        instances: liveApp.instances,
        governance: liveApp.governance,
        releases: liveApp.releases,
        releaseRequests: liveApp.releaseRequests,
      }
    : liveApp
  const roles = instance ? app.governance.bindings[instance.enterpriseId]?.[operator.id] ?? [] : []
  const effectiveRoles = canDesign(app) ? [...new Set(['app-admin', ...roles])] : roles
  const menuPages = useMemo(() => {
    if (!instance) return []
    const menu = app.portal.menuItems.filter((item) => item.kind === 'page' && (!item.roles.length || item.roles.some((role) => effectiveRoles.includes(role))))
    const ids = menu.map((item) => item.pageId)
    const pages = ids.map((id) => app.pages.find((page) => page.id === id)).filter((page): page is LcPage => Boolean(page))
    return pages.length ? pages : app.pages.filter((page) => page.kind !== '系统')
  }, [app.pages, app.portal.menuItems, effectiveRoles, instance])

  const [pageId, setPageId] = useState(menuPages[0]?.id ?? app.pages[0]?.id ?? '')
  const page = app.pages.find((item) => item.id === pageId) ?? menuPages[0] ?? app.pages[0]
  const canViewPage = (target: LcPage | undefined) => {
    if (!target || target.kind === '系统') return true
    if (canDesign(app)) return true
    const groups = (target.settings.accessGroups ?? []).filter((group) => group.mode === 'view' && group.actions.includes('view'))
    if (!groups.length) return true
    return groups.some((group) => group.roles.some((role) => effectiveRoles.includes(role)))
  }
  const canSubmit = page && ['表单', '流程'].includes(page.kind) && canViewPage(page)
    ? (canDesign(app) || (page.settings.accessGroups ?? []).some((group) => group.mode === 'submit' && group.actions.includes('submit') && group.roles.some((role) => effectiveRoles.includes(role))))
      && page.settings.dataEntry !== 'readonly' && page.settings.dataEntry !== 'service'
    : false
  const [values, setValues] = useState<Record<string, RuntimeValue>>(() => page ? initialValues(page) : {})
  const [formError, setFormError] = useState('')
  const [submittedId, setSubmittedId] = useState('')
  const [view, setView] = useState<'runtime' | 'manage'>(initialView)
  const [manageTab, setManageTab] = useState<'data' | 'flows'>('data')
  const [manageModelId, setManageModelId] = useState(app.models[0]?.id ?? '')
  const [recordQuery, setRecordQuery] = useState('')
  const [activeFlowId, setActiveFlowId] = useState('')
  const [taskNote, setTaskNote] = useState('')
  const activeFlow = app.flowRecords.find((record) => record.id === activeFlowId) ?? null
  const activeFlowPage = activeFlow?.pageId ? app.pages.find((item) => item.id === activeFlow.pageId) : undefined

  const taskAction = (approved: boolean) => {
    if (!activeFlow) return
    const flow = activeFlowPage?.flow
    const nodes = flow?.nodes ?? []
    const currentIndex = typeof activeFlow.nodeIndex === 'number'
      ? activeFlow.nodeIndex
      : Math.max(0, nodes.findIndex((node) => node.name === activeFlow.node))
    const nextIndex = approved ? currentIndex + 1 : currentIndex
    const nextNode = approved ? nodes[nextIndex] : undefined
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const finished = approved && (!nextNode || nextNode.kind === 'end')
    const history = [...(activeFlow.history ?? []), {
      at: now,
      action: approved ? '同意' : '驳回',
      by: operator.name,
      from: activeFlow.node,
      to: finished ? '流程结束' : approved ? nextNode?.name ?? '流程处理中' : '已退回',
      note: taskNote.trim(),
    }]
    updateApp(app.id, (current) => ({
      ...current,
      flowRecords: current.flowRecords.map((record) => record.id === activeFlow.id
        ? {
            ...record,
            status: approved ? (finished ? '成功结束' : '运行中') : '已退回',
            node: finished ? '流程结束' : approved ? nextNode?.name ?? '流程处理中' : '已退回',
            handler: finished ? '—' : approved ? nextNode?.role ?? '待分配' : operator.name,
            nodeIndex: finished ? nextIndex : approved ? nextIndex : currentIndex,
            updated: now,
            history,
          }
        : record),
      models: activeFlow.recordId
        ? current.models.map((model) => ({
            ...model,
            records: model.records.map((row) => row.id === activeFlow.recordId
              ? { ...row, status: approved ? (finished ? '已完成' : '运行中') : '已退回' }
              : row),
          }))
        : current.models,
    }))
    setActiveFlowId('')
    setTaskNote('')
    showToast(approved ? (finished ? '流程已完成' : '已同意并流转到下一节点') : '流程已退回')
  }

  const choosePage = (next: LcPage) => {
    setPageId(next.id)
    setValues(initialValues(next))
    setFormError('')
    setSubmittedId('')
  }

  const chooseInstance = (id: string) => {
    setActiveInstanceId(id)
    const next = accessible.find((item) => item.id === id)
    const nextPage = app.pages.find((item) => item.id === menuPages[0]?.id) ?? app.pages[0]
    if (next && nextPage) choosePage(nextPage)
  }

  const submit = () => {
    if (!page || !instance || !release) return
    const errors: string[] = []
    for (const field of page.fields) {
      if (!field.required || fieldDisabled(field) || ['section', 'divider', 'description', 'layout'].includes(field.kind)) continue
      const value = values[field.id]
      const empty = Array.isArray(value) ? value.length === 0 : String(value ?? '').trim() === ''
      if (empty) errors.push(field.label)
    }
    for (const rule of page.settings.validationRules ?? []) {
      const field = page.fields.find((item) => item.id === rule.fieldId)
      if (!field) continue
      const value = Array.isArray(values[field.id]) ? (values[field.id] as string[]).join(',') : String(values[field.id] ?? '')
      let failed = false
      if (rule.type === 'required') failed = !value.trim()
      if (rule.type === 'minLength') failed = value.length < Number(rule.value ?? 0)
      if (rule.type === 'maxLength') failed = value.length > Number(rule.value ?? 0)
      if (rule.type === 'regex' && rule.value) {
        try {
          failed = !new RegExp(rule.value).test(value)
        } catch {
          failed = false
        }
      }
      if (failed) errors.push(rule.message || `${field.label}校验未通过`)
    }
    if (errors.length) {
      setFormError(`请填写必填项：${errors.join('、')}`)
      return
    }
    const model = app.models.find((item) => item.id === page.modelId)
    if (!model) {
      setFormError('当前页面未绑定数据模型，无法提交。请先在页面设计中配置模型。')
      return
    }
    const recordId = `${page.id.toUpperCase().replace(/[^A-Z0-9_]/g, '')}-${Date.now().toString(36).toUpperCase()}`
    const record: LcRecord = {
      id: recordId,
      tenantId: instance.enterpriseId,
      createdBy: operator.id,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: page.kind === '流程' ? '运行中' : '已提交',
    }
    for (const field of page.fields) {
      if (['section', 'divider', 'description', 'layout', 'list', 'upload', 'image', 'signature', 'seal'].includes(field.kind)) continue
      record[field.boundField ?? field.key] = values[field.id]
    }
    const flowNode = page.flow.nodes.find((node) => !['start', 'end'].includes(node.kind))
    const titleField = page.fields.find((field) => field.kind === 'text')
    const titleValue = titleField ? values[titleField.id] : recordId
    updateApp(app.id, (current) => ({
      ...current,
      models: current.models.map((item) => item.id === model.id ? { ...item, records: [...item.records, record] } : item),
      flowRecords: page.kind === '流程'
        ? [
            ...current.flowRecords,
            {
              id: recordId,
              name: `${String(titleValue ?? recordId)} · ${page.name}`,
              flow: page.flow.name,
              status: '运行中',
              node: flowNode?.name ?? '流程处理中',
              nodeIndex: flowNode ? page.flow.nodes.findIndex((node) => node.id === flowNode.id) : 0,
              handler: app.settings.roles.find((role) => role.id === flowNode?.role || role.name === flowNode?.role)?.name ?? flowNode?.role ?? '待分配',
              pageId: page.id,
              recordId,
              updated: new Date().toISOString().slice(0, 16).replace('T', ' '),
            },
          ]
        : current.flowRecords,
    }))
    setSubmittedId(recordId)
    setFormError('')
    showToast(page.kind === '流程' ? `已提交，流程单号 ${recordId}` : `已提交，记录号 ${recordId}`)
  }

  const modelRows = (modelId: string) => {
    const model = app.models.find((item) => item.id === modelId)
    if (!model) return []
    return model.records.filter((row) => {
      const tenantMatch = !row.tenantId || row.tenantId === instance?.enterpriseId
      const keyword = recordQuery.trim()
      return tenantMatch && (!keyword || Object.values(row).some((value) => String(value ?? '').includes(keyword)))
    })
  }

  if (!instance || !release) {
    return (
      <Dialog
        open
        width="xl"
        title={`${app.name} · 进入应用`}
        description={`${app.category} · ${app.source} · 负责人 ${app.owner}`}
        onClose={onClose}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={onClose}>关闭</Button>
            {canDesign(app) && <Button type="button" variant="primary" onClick={() => onDesign('release')}><Icon name="rocket" size={14} />前往应用发布</Button>}
          </>
        }
      >
        <div className="lc-entry-identity"><span className="lc-app-icon is-blue"><Icon name={app.icon} size={20} /></span><div><strong>{app.name}</strong><small>{app.description}</small></div><StatusTag status={app.status} /></div>
        <EmptyState icon="rocket" title="尚无当前账号可访问的正式部署" description="请先完成测试和正式发布，并确保当前账号拥有目标企业资格与企业实例配置。" action={canDesign(app) ? <Button type="button" variant="secondary" onClick={() => onDesign('release')}>前往应用发布</Button> : undefined} />
      </Dialog>
    )
  }

  const activeRoleNames = roles.map((id) => app.settings.roles.find((role) => role.id === id)?.name ?? id)
  const currentModel = app.models.find((model) => model.id === manageModelId)
  const flows = app.flowRecords.filter((record) => !record.recordId || !app.models.some((model) => model.records.some((row) => row.id === record.recordId && row.tenantId && row.tenantId !== instance.enterpriseId)))

  return (
    <>
    <Dialog
      open
      width="xl"
      title={`${app.name} · 进入应用`}
      description={`${release.version} · ${instance.enterprise} · ${operator.name}${activeRoleNames.length ? `（${activeRoleNames.join('、')}）` : ''}`}
      onClose={onClose}
      footer={
        <>
          <Button type="button" variant="tertiary" onClick={onClose}>关闭</Button>
          {canDesign(app) && <Button type="button" variant="secondary" onClick={() => onDesign('pages')}><Icon name="edit" size={14} />进入应用设计</Button>}
          <Button type="button" variant="primary" onClick={() => setView(view === 'manage' ? 'runtime' : 'manage')}>
            <Icon name={view === 'manage' ? 'play' : 'settings'} size={14} />{view === 'manage' ? '返回应用' : '打开管理端'}
          </Button>
        </>
      }
    >
      <div className="lc-entry-head">
        <div className="lc-entry-identity"><span className="lc-app-icon is-blue"><Icon name={app.icon} size={20} /></span><div><strong>{app.name}</strong><small>{app.description}</small></div></div>
        <div className="lc-entry-controls">
          <Select ariaLabel="企业实例" value={instance.id} options={accessible.map((item) => ({ label: `${item.enterprise} · ${item.name}`, value: item.id }))} onChange={(value) => chooseInstance(String(value))} />
          <StatusTag status="已发布" />
        </div>
      </div>

      {view === 'runtime' ? (
        <div className="lc-entry-layout">
          <aside className="lc-entry-nav">
            <div className="lc-entry-nav-caption">应用页面</div>
            {menuPages.map((item) => (
              <button type="button" key={item.id} className={`lc-entry-nav-item${item.id === page?.id ? ' is-active' : ''}`} onClick={() => choosePage(item)}>
                <Icon name={item.kind === '系统' ? 'lock' : 'file'} size={15} /><span>{item.name}</span><small>{item.kind}</small>
              </button>
            ))}
          </aside>
          <div className="lc-entry-runtime">
            {page ? (
              <div className="lc-runtime-sheet">
                <div className="lc-runtime-head"><div><h3>{page.settings.title || page.name}</h3><p>{page.settings.description || app.description}</p></div><StatusTag status={page.status} /></div>
                {page.kind === '系统' ? (
                  <div className="lc-runtime-tasks">
                    {flows.slice(0, 8).map((record) => (
                      <button type="button" className="lc-runtime-task" key={record.id} onClick={() => { setActiveFlowId(record.id); setTaskNote('') }}>
                        <span className="lc-runtime-task-icon"><Icon name="file" size={16} /></span>
                        <div><strong>{record.name}</strong><small>{record.flow} · {record.node}</small></div>
                        <StatusTag status={record.status} dot={false} />
                      </button>
                    ))}
                    {flows.length === 0 && <EmptyState icon="file" title="暂无待办" description="当前企业还没有流程实例。" />}
                  </div>
                ) : page.kind === '列表' ? (() => {
                  const listModel = app.models.find((model) => model.id === page.modelId)
                  const columnKeys = page.columns?.length ? page.columns : ['id', 'status']
                  const columnFields = columnKeys.map((key) => listModel?.fields.find((field) => field.key === key)).filter((field): field is NonNullable<typeof field> => Boolean(field))
                  return (
                    <div className="ds-table-wrap">
                      <table className="ds-table is-mini">
                        <thead><tr>{(columnFields.length ? columnFields : [{ id: 'id', key: 'id', label: '记录ID', type: '文本', required: true }]).map((field) => <th key={field.id}>{field.label}</th>)}</tr></thead>
                        <tbody>
                          {modelRows(page.modelId ?? '').map((row, index) => (
                            <tr key={String(row.id ?? index)}>
                              {(columnFields.length ? columnFields : [{ id: 'id', key: 'id', label: '记录ID', type: '文本', required: true }]).map((field) => (
                                <td key={field.id} className={field.key === 'id' ? 'mono ds-table-muted' : ''}>{String(row[field.key] ?? '—')}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                })() : page.kind === '看板' ? (
                  <div className="lc-runtime-stats">
                    <div><strong>{app.models.reduce((total, model) => total + model.records.filter((row) => row.tenantId === instance.enterpriseId || !row.tenantId).length, 0)}</strong><span>企业业务记录</span></div>
                    <div><strong>{flows.filter((record) => record.status === '运行中' || record.status === '会签中').length}</strong><span>进行中流程</span></div>
                    <div><strong>{app.pages.length}</strong><span>可用页面</span></div>
                  </div>
                ) : (
                  <RuntimeForm page={page} values={values} onChange={(fieldId, value) => setValues({ ...values, [fieldId]: value })} />
                )}
                {formError && <div className="lc-inline-error">{formError}</div>}
                {submittedId && <div className="lc-success-note"><Icon name="check" size={16} />已提交，单号 <strong>{submittedId}</strong></div>}
                {page.kind !== '系统' && page.kind !== '列表' && page.kind !== '看板' && canSubmit && page.settings.dataEntry !== 'readonly' && page.settings.dataEntry !== 'service' && (
                  <div className="lc-runtime-actions">
                    {page.settings.buttons.map((button) => (
                      <Button key={button.id} variant={button.variant === 'primary' ? 'primary' : button.variant === 'secondary' ? 'tertiary' : 'secondary'} onClick={submit}>
                        {button.label || page.settings.submitText}
                      </Button>
                    ))}
                    {page.settings.buttons.length === 0 && <Button type="button" variant="primary" onClick={submit}>{page.settings.submitText || '提交'}</Button>}
                  </div>
                )}
              </div>
            ) : <EmptyState icon="file" title="应用还没有页面" description="请先进入应用设计创建页面。" />}
          </div>
        </div>
      ) : (
        <div className="lc-entry-manage">
          <div className="lc-entry-manage-head">
            <div className="tabs lc-drawer-tabs">
              <button type="button" className={`tabs-item${manageTab === 'data' ? ' is-active' : ''}`} onClick={() => setManageTab('data')}>业务数据</button>
              <button type="button" className={`tabs-item${manageTab === 'flows' ? ' is-active' : ''}`} onClick={() => setManageTab('flows')}>流程实例</button>
            </div>
            <span className="lc-entry-manage-scope">{instance.enterprise} · {release.version}</span>
          </div>
          {manageTab === 'data' ? (
            <>
              <div className="lc-filters">
                <div className="lc-filter-select"><Select ariaLabel="数据模型" value={manageModelId} options={app.models.map((model) => ({ label: model.name, value: model.id }))} onChange={(value) => setManageModelId(String(value))} /></div>
                <label className="inp lc-search"><Icon name="search" size={14} /><input value={recordQuery} onChange={(event) => setRecordQuery(event.target.value)} placeholder="搜索记录" aria-label="搜索记录" /></label>
                <div className="lc-filter-end"><span>{modelRows(manageModelId).length} 条</span></div>
              </div>
              <div className="ds-table-wrap">
                <table className="ds-table is-mini">
                  <thead><tr>{currentModel?.fields.map((field) => <th key={field.id}>{field.label}</th>)}</tr></thead>
                  <tbody>
                    {modelRows(manageModelId).map((row, index) => (
                      <tr key={String(row.id ?? index)}>{currentModel?.fields.map((field) => <td key={field.id} className={field.key === 'id' ? 'mono ds-table-muted' : ''}>{String(row[field.key] ?? '—')}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="ds-table-wrap">
              <table className="ds-table">
                <thead><tr><th>流程单号</th><th>流程</th><th>状态</th><th>当前节点</th><th>办理人</th></tr></thead>
                <tbody>
                  {flows.map((record) => (
                    <tr key={record.id}><td className="mono ds-table-strong">{record.id}</td><td>{record.flow}</td><td><StatusTag status={record.status} dot={false} /></td><td className="ds-table-muted">{record.node}</td><td>{record.handler}</td></tr>
                  ))}
                  {flows.length === 0 && <tr><td colSpan={5} className="ds-table-muted">当前企业暂无流程实例</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </Dialog>

    <Modal
      open={Boolean(activeFlow)}
      title={activeFlow ? `${activeFlow.name} · 流程办理` : '流程办理'}
      description={activeFlow ? `${activeFlow.flow} · 当前节点：${activeFlow.node}` : undefined}
      onClose={() => setActiveFlowId('')}
      width="md"
      footer={
        <>
          <Button type="button" variant="tertiary" onClick={() => setActiveFlowId('')}>关闭</Button>
          <Button type="button" variant="secondary" tone="danger" onClick={() => taskAction(false)}>驳回</Button>
          <Button type="button" variant="primary" onClick={() => taskAction(true)}>同意并流转</Button>
        </>
      }
    >
      {activeFlow && (
        <div className="lc-manage-section">
          <div className="lc-read-grid">
            <div className="lc-read-field"><span>流程单号</span><strong className="mono">{activeFlow.id}</strong></div>
            <div className="lc-read-field"><span>办理人</span><strong>{operator.name}</strong></div>
            <div className="lc-read-field"><span>当前节点</span><strong>{activeFlow.node}</strong></div>
            <div className="lc-read-field"><span>流程状态</span><strong>{activeFlow.status}</strong></div>
          </div>
          <label className="lc-prop-field"><span>办理意见</span><textarea className="mdl-textarea" value={taskNote} onChange={(event) => setTaskNote(event.target.value)} placeholder="填写同意或驳回意见" aria-label="办理意见" /></label>
          {activeFlow.history?.length ? (
            <div className="lc-manage-block">
              <h4>办理记录</h4>
              <ul className="lc-help-list">
                {activeFlow.history.map((item, index) => <li key={index}>{item.at} · {item.by} · {item.action} · {item.from} → {item.to}{item.note ? ` · ${item.note}` : ''}</li>)}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </Modal>
    </>
  )
}
