import { useMemo, useRef, useState } from 'react'
import {
  Button,
  Checkbox,
  DataTable,
  Dropdown,
  Empty,
  Input,
  Modal,
  Select,
  Tabs,
  Tag,
  Textarea,
  message,
  type DataColumn,
} from '../../../components/ds'
import Icon from '../../../低代码平台/icons'
import {
  API_GROUPS,
  API_KINDS,
  MOCK_BEHAVIORS,
  SCHEDULE_MODES,
  TEMPORAL_FORMATS,
  cloneApiList,
  emptyDependency,
  emptyMock,
  emptySchedule,
  validateApi,
  type ApiField,
  type ApiKind,
  type ApiRecord,
} from '../../apiManageData'
import { API_SEED } from '../../apiManageData'
import type { StudioPage } from '../../pageDesignData'
import ApiMockEditor from './ApiMockEditor'
import ApiScheduleEditor from './ApiScheduleEditor'

const EDITOR_TABS = ['基本信息', '输入与输出', '模拟接口', '定时触发', '编排步骤'] as const
type EditorTab = (typeof EDITOR_TABS)[number]

/**
 * 05-应用配置 · API 管理。对应原型 `资源/models-api.js` 的 `window.ApiPanel`：
 * 左侧能力类型 + 能力分组，主区列表与能力配置弹窗（基本信息 / 输入与输出 / 模拟接口 / 定时触发 / 编排步骤）。
 */
export default function ApiModule({
  pages,
  onChange,
  onSaved,
}: {
  pages: StudioPage[]
  onChange?: () => void
  onSaved?: () => void
}) {
  const [apis, setApis] = useState<ApiRecord[]>(() => cloneApiList(API_SEED))
  const [groups, setGroups] = useState<string[]>([...API_GROUPS])
  const [kind, setKind] = useState<ApiKind>('业务 API')
  const [group, setGroup] = useState('全部API')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [newGroup, setNewGroup] = useState(false)
  const [groupName, setGroupName] = useState('')

  const [draft, setDraft] = useState<ApiRecord | null>(null)
  const [editTab, setEditTab] = useState<EditorTab>('基本信息')
  const [error, setError] = useState('')
  /** 能力配置弹窗的页签面板常驻叠放（AGENTS.md H1–H6），切换后把目标面板滚回顶部 */
  const panelsRef = useRef<HTMLDivElement>(null)
  const resetPanelScroll = (target: string) => {
    const panel = panelsRef.current?.querySelector<HTMLElement>(`[data-panel="${target}"]`)
    if (panel) panel.scrollTop = 0
  }

  const [usage, setUsage] = useState<ApiRecord | null>(null)
  const [debugTarget, setDebugTarget] = useState<ApiRecord | null>(null)
  const [importer, setImporter] = useState(false)
  const [importText, setImportText] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<ApiRecord[] | null>(null)

  const filtered = useMemo(
    () =>
      apis.filter(
        (api) =>
          api.type === kind &&
          (group === '全部API' || api.group === group) &&
          `${api.name} ${api.key}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [apis, kind, group, query],
  )

  const commit = (next: ApiRecord[], notice?: string) => {
    setApis(next)
    onChange?.()
    if (notice) message.success(notice)
  }

  const openCreate = () => {
    setError('')
    setEditTab('基本信息')
    setDraft({
      id: `api-${Date.now().toString(36)}`,
      key: '',
      name: '',
      type: kind,
      group: group === '全部API' ? groups[0] : group,
      method: 'POST',
      path: '',
      description: '',
      version: '1.0',
      enabled: false,
      updated: '',
      timeout: 15,
      input: '{}',
      output: '{}',
      inputFields: [],
      outputFields: [],
      refs: [],
      steps: ['调用业务服务'],
      code: '',
      mock: emptyMock(),
      schedule: emptySchedule(),
      deliveryDependency: emptyDependency(),
    })
  }

  const openEdit = (api: ApiRecord, copy = false) => {
    setError('')
    setEditTab('基本信息')
    const next = JSON.parse(JSON.stringify(api)) as ApiRecord
    if (copy) {
      next.id = `api-${Date.now().toString(36)}`
      next.key = `${next.key}_copy`
      next.name = `${next.name}（副本）`
      next.refs = []
      next.enabled = false
    }
    setDraft(next)
  }

  const saveDraft = () => {
    if (!draft) return
    const errors = validateApi(draft, apis)
    if (errors.length) {
      setError(errors.join('；'))
      return
    }
    const exists = apis.findIndex((item) => item.id === draft.id)
    const next = { ...draft, updated: '刚刚', deliveryDependency: { ...draft.deliveryDependency, validationMode: 'simulation' } }
    const list = exists < 0 ? [...apis, next] : apis.map((item) => (item.id === next.id ? next : item))
    if (!groups.includes(next.group)) setGroups([...groups, next.group])
    setDraft(null)
    commit(list, '能力定义已保存到应用草稿。')
    onSaved?.()
  }

  const toggle = (api: ApiRecord) => {
    if (api.enabled !== false && api.refs.length) {
      setUsage(api)
      message.warning('该能力仍有引用，请先调整引用再停用。')
      return
    }
    const next = apis.map((item) =>
      item.id === api.id ? { ...item, enabled: !(item.enabled !== false), updated: '刚刚' } : item,
    )
    commit(next, api.enabled !== false ? '已停用草稿中的能力定义。' : '已启用草稿中的能力定义。')
  }

  const remove = (api: ApiRecord) => {
    if (api.refs.length) {
      setUsage(api)
      message.warning('存在使用引用，暂不能删除。')
      return
    }
    setConfirmDelete([api])
  }

  const removeSelected = () => {
    const rows = apis.filter((item) => selected.includes(item.id))
    if (!rows.length) {
      message.warning('请先选择需要删除的资源。')
      return
    }
    const used = rows.find((item) => item.refs.length)
    if (used) {
      setUsage(used)
      message.warning('所选资源包含正在使用的能力，本次未删除任何资源。')
      return
    }
    setConfirmDelete(rows)
  }

  const doDelete = () => {
    if (!confirmDelete) return
    const ids = confirmDelete.map((item) => item.id)
    setConfirmDelete(null)
    setSelected([])
    commit(
      apis.filter((item) => !ids.includes(item.id)),
      '所选资源已从草稿中删除。',
    )
    onSaved?.()
  }

  const addGroup = () => {
    const name = groupName.trim()
    if (!name) {
      message.warning('请填写分组名称。')
      return
    }
    if (groups.includes(name)) {
      message.warning('分组名称已存在。')
      return
    }
    setGroups([...groups, name])
    setGroup(name)
    setGroupName('')
    setNewGroup(false)
    onChange?.()
  }

  const importApi = () => {
    setError('')
    try {
      const list = JSON.parse(importText) as Partial<ApiRecord>[]
      if (!Array.isArray(list) || !list.length) throw new Error('请提供非空 JSON 数组。')
      if (
        list.some(
          (item) =>
            !item ||
            (['name', 'key', 'path'] as const).some((field) => typeof item[field] !== 'string' || !item[field]?.trim()) ||
            !API_KINDS.some((option) => option.key === item.type),
        )
      )
        throw new Error('每项须包含名称、标识、类型和路径。')
      if (new Set(list.map((item) => item.key)).size !== list.length || list.some((item) => apis.some((api) => api.key === item.key)))
        throw new Error('导入标识重复，或与现有资源冲突。')
      const created = list.map((item, index) => ({
        ...(item as ApiRecord),
        id: `api-import-${Date.now().toString(36)}-${index}`,
        enabled: false,
        refs: [],
        steps: Array.isArray(item.steps) ? item.steps : ['调用业务服务'],
        code: typeof item.code === 'string' ? item.code : '',
        group: item.group || '未分组',
        version: '1.0',
        updated: '刚刚',
        timeout: 15,
        input: item.input || '{}',
        output: item.output || '{}',
        inputFields: [],
        outputFields: [],
        mock: emptyMock(),
        schedule: emptySchedule(),
        deliveryDependency: emptyDependency(),
      }))
      setImporter(false)
      commit([...apis, ...created], `已导入 ${list.length} 项能力定义，默认停用，未调用任何外部服务。`)
      onSaved?.()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason))
    }
  }

  const refsFor = (api: ApiRecord) => api.refs

  const columns: Array<DataColumn<ApiRecord>> = [
    {
      key: 'select',
      title: (
        <Checkbox
          ariaLabel="选择当前列表所有 API"
          checked={filtered.length > 0 && filtered.every((item) => selected.includes(item.id))}
          onChange={(next) => setSelected(next ? filtered.map((item) => item.id) : [])}
        />
      ),
      width: 44,
      kind: 'check',
      render: (row) => (
        <Checkbox
          ariaLabel={`选择${row.name}`}
          checked={selected.includes(row.id)}
          onChange={(next) => setSelected(next ? [...selected, row.id] : selected.filter((id) => id !== row.id))}
        />
      ),
    },
    {
      key: 'name',
      title: 'API / 资源名称',
      width: 220,
      ellipsis: false,
      render: (row) => (
        <div className="st-api-name">
          <strong>{row.name}</strong>
          <small>{row.description}</small>
        </div>
      ),
    },
    {
      key: 'key',
      title: '标识与路径',
      width: 220,
      ellipsis: false,
      render: (row) => (
        <div className="st-api-key">
          <span className="mono">{row.key}</span>
          <small>
            <Tag tone={row.method === 'POST' ? 'blue' : undefined}>{row.method}</Tag>
            <span className="mono">{row.path}</span>
          </small>
        </div>
      ),
    },
    { key: 'version', title: '版本', width: 70, kind: 'stat', render: (row) => <span className="mono">{row.version}</span> },
    {
      key: 'enabled',
      title: '状态',
      width: 104,
      kind: 'check',
      ellipsis: false,
      render: (row) => (
        <span className="st-api-switch">
          <Checkbox
            ariaLabel={`${row.name}启用状态`}
            checked={row.enabled !== false}
            onChange={() => toggle(row)}
          />
          <span>{row.enabled !== false ? '启用' : '停用'}</span>
        </span>
      ),
    },
    { key: 'refs', title: '引用数', width: 70, kind: 'stat', render: (row) => refsFor(row).length },
    { key: 'updated', title: '修改时间', width: 116 },
    {
      key: 'actions',
      title: '操作',
      width: 150,
      ellipsis: false,
      render: (row) => (
        <div className="st-api-actions">
          <Button variant="text" size="small" onClick={() => openEdit(row)}>
            编辑
          </Button>
          <Button variant="text" size="small" onClick={() => setDebugTarget(row)}>
            调试
          </Button>
          <Dropdown
            ariaLabel="API更多操作"
            placement="bottom-end"
            items={[
              { key: 'copy', label: '复制', onSelect: () => openEdit(row, true) },
              { key: 'usage', label: '使用情况', onSelect: () => setUsage(row) },
              { key: 'mock', label: 'Mock预览', onSelect: () => setDebugTarget(row) },
              { key: 'toggle', label: row.enabled !== false ? '停用' : '启用', onSelect: () => toggle(row) },
              { key: 'delete', label: '删除', danger: true, onSelect: () => remove(row) },
            ]}
          >
            <Button variant="text" size="small" aria-label="API更多操作">
              <Icon name="more" />
            </Button>
          </Dropdown>
        </div>
      ),
    },
  ]

  return (
    <div className="st-api">
      <aside className="st-api-kind" aria-label="能力类型">
        <div className="st-api-kind-title">能力类型</div>
        <Tabs
          vertical
          ariaLabel="能力类型"
          items={API_KINDS.map((item) => ({ key: item.key, label: item.label, icon: item.icon }))}
          value={kind}
          onChange={(next) => {
            setKind(next as ApiKind)
            setSelected([])
            setQuery('')
            setGroup('全部API')
          }}
        />
        <div className="st-api-kind-foot">
          页面与流程引用
          <br />
          同一份业务能力定义
        </div>
      </aside>

      <aside className="st-api-group" aria-label="能力分组">
        <div className="st-tree-head">
          <strong>能力分组</strong>
        </div>
        <Tabs
          vertical
          ariaLabel="能力分组"
          items={[
            { key: '全部API', label: '全部API', badge: apis.filter((api) => api.type === kind).length },
            ...groups.map((name) => ({
              key: name,
              label: name,
              badge: apis.filter((api) => api.type === kind && api.group === name).length,
            })),
          ]}
          value={group}
          onChange={(next) => {
            setGroup(next)
            setSelected([])
          }}
        />
        <div className="st-api-group-foot">
          {newGroup ? (
            <div className="st-api-group-form">
              <Input
                placeholder="分组名称"
                ariaLabel="分组名称"
                value={groupName}
                onChange={(next) => setGroupName(next)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') addGroup()
                }}
              />
              <Button variant="tertiary" size="small" onClick={addGroup}>
                确定
              </Button>
            </div>
          ) : (
            <Button variant="tertiary" long onClick={() => setNewGroup(true)}>
              <Icon name="plus" size={14} /> 新建分组
            </Button>
          )}
        </div>
      </aside>

      <main className="st-api-main">
        <header className="st-api-head">
          <div>
            <h2>{kind}</h2>
            <p>为页面、流程与服务编排提供可复用的业务能力。</p>
          </div>
          <Tag tone="blue">{filtered.length} 项资源</Tag>
        </header>

        <div className="st-api-toolbar">
          <div className="st-api-toolbar-group">
            <Button variant="primary" onClick={openCreate}>
              <Icon name="plus" size={14} /> 新建
            </Button>
            <Button
              variant="tertiary"
              onClick={() => {
                setError('')
                setImportText(
                  JSON.stringify(
                    [
                      {
                        name: '人员联系方式查询',
                        key: 'query_contact_demo',
                        type: '业务 API',
                        group: '人员查询',
                        method: 'GET',
                        path: '/hr/personnel/contact',
                        description: '本地导入的能力定义示例',
                        input: '{}',
                        output: '{}',
                      },
                    ],
                    null,
                    2,
                  ),
                )
                setImporter(true)
              }}
            >
              批量导入
            </Button>
            <Button variant="tertiary" disabled={!selected.length} onClick={removeSelected}>
              删除
            </Button>
          </div>
          <div className="st-search">
            <Input
              prefixIcon="search"
              placeholder="搜索标题 / 标识"
              ariaLabel="搜索API"
              value={query}
              onChange={(next) => setQuery(next)}
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(row) => row.id}
          pageSize={10}
          minWidth={1000}
          stickyFirst={false}
          stickyLast
          empty={
            <Empty
              title="暂无匹配的资源"
              description="调整筛选条件，或在当前分组中新建。"
            />
          }
        />

        {/* 页码由表格翻页器给出，这里只保留选择状态 */}
        <div className="st-api-pager">
          <span>
            共 {filtered.length} 项 · 已选 {selected.length} 项
          </span>
        </div>
      </main>

      <Modal
        open={!!draft}
        size="xl"
        title={`能力配置 · ${draft?.name || `新建${kind}`}`}
        maskClosable={false}
        subHeader={
          <Tabs
            ariaLabel="能力配置分区"
            items={EDITOR_TABS.map((item) => ({ key: item, label: item }))}
            value={editTab}
            onChange={(next) => {
              setEditTab(next as EditorTab)
              resetPanelScroll(next)
            }}
          />
        }
        footer={
          <>
            <Button variant="tertiary" onClick={() => setDraft(null)}>
              取消
            </Button>
            <Button variant="primary" onClick={saveDraft}>
              保存能力定义
            </Button>
          </>
        }
        onClose={() => setDraft(null)}
      >
        {draft && (
          <div className="st-api-editor">
            <div className="st-tab-panels" ref={panelsRef}>
              {EDITOR_TABS.map((name) => (
                <div key={name} className={`st-tab-panel${editTab === name ? ' is-active' : ''}`} data-panel={name}>
            {name === '基本信息' && (
              <div className="st-api-grid">
                <label className="st-field">
                  <span className="st-field-label is-required">资源名称</span>
                  <Input value={draft.name} onChange={(next) => setDraft({ ...draft, name: next })} />
                </label>
                <label className="st-field">
                  <span className="st-field-label is-required">唯一标识</span>
                  <Input value={draft.key} onChange={(next) => setDraft({ ...draft, key: next })} />
                </label>
                <label className="st-field">
                  <span className="st-field-label">所属分组</span>
                  <Select
                    ariaLabel="所属分组"
                    options={groups.map((item) => ({ label: item, value: item }))}
                    value={draft.group}
                    onChange={(next) => setDraft({ ...draft, group: next })}
                  />
                </label>
                <label className="st-field">
                  <span className="st-field-label">请求方式</span>
                  <Select
                    ariaLabel="请求方式"
                    options={['GET', 'POST', 'PUT', 'DELETE', 'SCRIPT', 'QUERY'].map((item) => ({ label: item, value: item }))}
                    value={draft.method}
                    onChange={(next) => setDraft({ ...draft, method: next as ApiRecord['method'] })}
                  />
                </label>
                <label className="st-field is-full">
                  <span className="st-field-label is-required">业务接口路径</span>
                  <Input
                    placeholder="/hr/..."
                    value={draft.path}
                    onChange={(next) => setDraft({ ...draft, path: next })}
                  />
                </label>
                <label className="st-field is-full">
                  <span className="st-field-label">用途说明</span>
                  <Textarea
                    rows={2}
                    ariaLabel="用途说明"
                    value={draft.description}
                    onChange={(next) => setDraft({ ...draft, description: next })}
                  />
                </label>
                <label className="st-field">
                  <span className="st-field-label">超时时间（秒）</span>
                  <Input
                    type="number"
                    min={1}
                    max={120}
                    value={String(draft.timeout)}
                    onChange={(next) => setDraft({ ...draft, timeout: Number(next) })}
                  />
                </label>
                <div className="st-field">
                  <span className="st-field-label">资源状态</span>
                  <Checkbox
                    label="启用"
                    checked={draft.enabled}
                    onChange={(next) => setDraft({ ...draft, enabled: next })}
                  />
                </div>

                <fieldset className="st-api-fieldset is-full">
                  <legend>固定发布中的交付依赖</legend>
                  <p className="st-hint">
                    随应用正式版本冻结。未知保持待确认；本机仅登记模拟依据，不代表生产连接已经校验。不能填写凭据、令牌或密钥。
                  </p>
                  <div className="st-api-grid">
                    <label className="st-field">
                      <span className="st-field-label">依赖分类</span>
                      <Select
                        ariaLabel="依赖分类"
                        options={[
                          { label: '待确认', value: 'unconfirmed' },
                          { label: '内部服务', value: 'internal' },
                          { label: '外部连接', value: 'external' },
                        ]}
                        value={draft.deliveryDependency.classification}
                        onChange={(next) =>
                          setDraft({
                            ...draft,
                            deliveryDependency: { ...draft.deliveryDependency, classification: next as 'unconfirmed' },
                          })
                        }
                      />
                    </label>
                    <label className="st-field">
                      <span className="st-field-label">是否必需</span>
                      <Select
                        ariaLabel="是否必需"
                        options={[
                          { label: '待确认', value: 'null' },
                          { label: '必需', value: 'true' },
                          { label: '可选', value: 'false' },
                        ]}
                        value={draft.deliveryDependency.required === null ? 'null' : String(draft.deliveryDependency.required)}
                        onChange={(next) =>
                          setDraft({
                            ...draft,
                            deliveryDependency: {
                              ...draft.deliveryDependency,
                              required: next === 'null' ? null : next === 'true',
                            },
                          })
                        }
                      />
                    </label>
                    <label className="st-field">
                      <span className="st-field-label">配置状态</span>
                      <Select
                        ariaLabel="配置状态"
                        options={[
                          { label: '待确认', value: 'unconfirmed' },
                          { label: '未配置', value: 'unconfigured' },
                          { label: '已配置', value: 'configured' },
                        ]}
                        value={draft.deliveryDependency.configurationStatus}
                        onChange={(next) =>
                          setDraft({
                            ...draft,
                            deliveryDependency: { ...draft.deliveryDependency, configurationStatus: next as 'unconfirmed' },
                          })
                        }
                      />
                    </label>
                    <label className="st-field">
                      <span className="st-field-label">验证状态</span>
                      <Select
                        ariaLabel="验证状态"
                        options={[
                          { label: '未验证', value: 'unverified' },
                          { label: '已登记验证', value: 'verified' },
                          { label: '验证失败', value: 'failed' },
                        ]}
                        value={draft.deliveryDependency.validationStatus}
                        onChange={(next) =>
                          setDraft({
                            ...draft,
                            deliveryDependency: { ...draft.deliveryDependency, validationStatus: next as 'unverified' },
                          })
                        }
                      />
                    </label>
                    <label className="st-field is-full">
                      <span className="st-field-label">验证依据引用</span>
                      <Input
                        placeholder="回执编号或受控证据引用；不填秘密"
                        value={draft.deliveryDependency.validationReference}
                        onChange={(next) =>
                          setDraft({
                            ...draft,
                            deliveryDependency: { ...draft.deliveryDependency, validationReference: next },
                          })
                        }
                      />
                    </label>
                  </div>
                </fieldset>
              </div>
            )}

            {name === '输入与输出' && (
              <div className="st-api-grid">
                <div className="st-api-fieldset is-full">
                  <ContractEditor
                    fields={draft.inputFields}
                    side="input"
                    onChange={(next) => setDraft({ ...draft, inputFields: next })}
                  />
                </div>
                <label className="st-field">
                  <span className="st-field-label">输入示例 · JSON 对象</span>
                  <Textarea
                    rows={10}
                    ariaLabel="输入示例"
                    value={draft.input}
                    onChange={(next) => setDraft({ ...draft, input: next })}
                  />
                </label>
                <label className="st-field">
                  <span className="st-field-label">输出示例 · JSON 对象</span>
                  <Textarea
                    rows={10}
                    ariaLabel="输出示例"
                    value={draft.output}
                    onChange={(next) => setDraft({ ...draft, output: next })}
                  />
                </label>
                <p className="st-hint is-full">输入/输出用于本地 Mock 预览；实际请求身份、企业范围和写入权限由服务端校验。</p>
              </div>
            )}

            {name === '模拟接口' && (
              <ApiMockEditor api={draft} pages={pages} onChange={(next) => setDraft(next)} />
            )}

            {name === '定时触发' && (
              <ApiScheduleEditor api={draft} pages={pages} onChange={(next) => setDraft(next)} />
            )}

            {name === '编排步骤' && (
              <div className="st-api-steps">
                {draft.steps.map((step, index) => (
                  <div className="st-api-step" key={`step-${index}`}>
                    <b>STEP {index + 1}</b>
                    <Input
                      ariaLabel={`第 ${index + 1} 步`}
                      value={step}
                      onChange={(next) =>
                        setDraft({ ...draft, steps: draft.steps.map((item, i) => (i === index ? next : item)) })
                      }
                    />
                  </div>
                ))}
                <Button
                  variant="tertiary"
                  onClick={() => setDraft({ ...draft, steps: [...draft.steps, '调用业务服务'] })}
                >
                  <Icon name="plus" size={14} /> 添加步骤
                </Button>
                <p className="st-hint">保存编排定义，执行服务尚未连接。</p>
              </div>
            )}
                </div>
              ))}
            </div>

            {error && <p className="st-error">{error}</p>}
          </div>
        )}
      </Modal>

      <Modal
        open={!!usage}
        size="lg"
        title="使用情况"
        footer={
          <Button variant="primary" onClick={() => setUsage(null)}>
            知道了
          </Button>
        }
        onClose={() => setUsage(null)}
      >
        {usage && (
          <div className="st-api-editor">
            <h3 className="st-api-usage-title">{usage.name}</h3>
            {refsFor(usage).length ? (
              <DataTable
                columns={[
                  { key: 'ref', title: '引用位置' },
                  { key: 'rel', title: '关系', render: () => <Tag tone="blue">当前应用引用</Tag> },
                ]}
                rows={refsFor(usage).map((ref) => ({ ref }))}
                rowKey={(row) => row.ref}
                pageSize={10}
              />
            ) : (
              <Empty title="暂无引用" description="当前应用尚无页面或流程使用该资源。" />
            )}
            <p className="st-hint">被使用的能力需先调整引用再停用或删除。</p>
          </div>
        )}
      </Modal>

      <Modal
        open={!!debugTarget}
        size="xl"
        title={`调试 · ${debugTarget?.name ?? ''}`}
        footer={null}
        maskClosable={false}
        onClose={() => setDebugTarget(null)}
      >
        {debugTarget && <DebugPanel api={debugTarget} onClose={() => setDebugTarget(null)} />}
      </Modal>

      <Modal
        open={importer}
        size="lg"
        title="批量导入能力定义"
        footer={
          <>
            <Button variant="tertiary" onClick={() => setImporter(false)}>
              取消
            </Button>
            <Button variant="primary" onClick={importApi}>
              确认导入
            </Button>
          </>
        }
        onClose={() => setImporter(false)}
      >
        <div className="st-api-editor">
          <p className="st-hint">粘贴 JSON 数组。所有标识校验通过后一起导入，导入项默认停用；不导入密钥与真实用户数据。</p>
          <Textarea rows={15} ariaLabel="批量导入JSON" value={importText} onChange={(next) => setImportText(next)} />
          {error && <p className="st-error">{error}</p>}
        </div>
      </Modal>

      <Modal
        open={!!confirmDelete}
        size="sm"
        title="删除能力定义"
        footer={
          <>
            <Button variant="tertiary" onClick={() => setConfirmDelete(null)}>
              取消
            </Button>
            <Button variant="primary" onClick={doDelete}>
              确认删除
            </Button>
          </>
        }
        onClose={() => setConfirmDelete(null)}
      >
        <p>删除所选 {confirmDelete?.length ?? 0} 项未引用的能力定义？</p>
      </Modal>
    </div>
  )
}

/** 输入与输出字段合同编辑：对应原型 `window.ApiContractEditor` */
function ContractEditor({
  fields,
  side,
  onChange,
}: {
  fields: ApiField[]
  side: 'input' | 'output'
  onChange: (next: ApiField[]) => void
}) {
  const [tab, setTab] = useState<'input' | 'output'>(side)
  const patch = (index: number, next: Partial<ApiField>) =>
    onChange(fields.map((item, i) => (i === index ? { ...item, ...next } : item)))

  return (
    <section className="st-contract">
      <div className="st-contract-tabs">
        <Tabs
          size="sm"
          ariaLabel="字段合同分区"
          items={[
            { key: 'input', label: '请求参数' },
            { key: 'output', label: '响应字段' },
          ]}
          value={tab}
          onChange={(next) => setTab(next as 'input' | 'output')}
        />
      </div>
      <div className="st-hint">
        页面与流程按字段标识引用结果；修改前请检查使用情况。当前编辑：{tab === 'input' ? '请求参数' : '响应字段'}。
      </div>
      <DataTable
        columns={[
          {
            key: 'key',
            title: '字段标识',
            width: 140,
            render: (row, index) => (
              <Input
                ariaLabel={`参数标识${index + 1}`}
                value={row.key}
                onChange={(next) => patch(index, { key: next })}
              />
            ),
          },
          {
            key: 'type',
            title: '类型',
            width: 120,
            render: (row, index) => (
              <Select
                ariaLabel={`参数类型${index + 1}`}
                options={[
                  { label: '文本', value: 'string' },
                  { label: '数值', value: 'number' },
                  { label: '整数', value: 'integer' },
                  { label: '布尔', value: 'boolean' },
                  { label: '对象', value: 'object' },
                  { label: '集合', value: 'array' },
                ]}
                value={row.type}
                onChange={(next) => patch(index, { type: next as ApiField['type'] })}
              />
            ),
          },
          {
            key: 'format',
            title: '时间语义',
            width: 170,
            render: (row, index) =>
              row.type === 'string' ? (
                <Select
                  ariaLabel="文本时间语义"
                  options={TEMPORAL_FORMATS.map((item) => ({ label: item.label, value: item.key }))}
                  value={row.format ?? ''}
                  onChange={(next) => patch(index, { format: next })}
                />
              ) : (
                <span className="st-muted">—</span>
              ),
          },
          {
            key: 'required',
            title: '必填',
            width: 64,
            kind: 'check',
            render: (row, index) => (
              <Checkbox
                ariaLabel={`参数必填${index + 1}`}
                checked={row.required}
                onChange={(next) => patch(index, { required: next })}
              />
            ),
          },
          {
            key: 'nullable',
            title: '可空',
            width: 64,
            kind: 'check',
            render: (row, index) => (
              <Checkbox
                ariaLabel={`参数可空${index + 1}`}
                checked={row.nullable}
                onChange={(next) => patch(index, { nullable: next })}
              />
            ),
          },
          {
            key: 'label',
            title: '含义',
            render: (row, index) => (
              <Input
                ariaLabel={`参数说明${index + 1}`}
                value={row.label}
                onChange={(next) => patch(index, { label: next })}
              />
            ),
          },
          {
            key: 'op',
            title: '',
            width: 72,
            render: (_row, index) => (
              <Button variant="text" size="small" onClick={() => onChange(fields.filter((_, i) => i !== index))}>
                移除
              </Button>
            ),
          },
        ]}
        rows={fields}
        rowKey={(row) => `${row.key}-${fields.indexOf(row)}`}
        pageSize={50}
        stickyFirst={false}
        empty={<Empty title="暂无参数" description="可保持空对象。" />}
      />
      <div className="st-api-contract-actions">
        <Button
          variant="tertiary"
          size="small"
          onClick={() => onChange([...fields, { key: '', type: 'string', required: false, nullable: false, label: '' }])}
        >
          添加字段
        </Button>
        <span className="st-hint">时间语义参与请求、响应及条件校验；不同精度不自动补齐，日期时间必须包含时区。</span>
      </div>
    </section>
  )
}

/** 调试面板：对应原型 ApiPanel 的「调试 · xxx」弹窗 */
function DebugPanel({ api, onClose }: { api: ApiRecord; onClose: () => void }) {
  const [env, setEnv] = useState<'test' | 'production'>('test')
  const [deployment, setDeployment] = useState('dep-test-01')
  const [input, setInput] = useState(api.input)
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [cost, setCost] = useState(0)
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)

  const writable = api.method !== 'GET' && api.method !== 'QUERY'
  const unknown = status === 'unknown'

  const runMock = () => {
    setError('')
    setOutput('')
    try {
      const parsed = JSON.parse(input) as Record<string, unknown>
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('请输入 JSON 对象。')
      if (api.enabled === false) throw new Error('该能力已停用，请先启用定义后再预览 Mock 响应。')
      const body = JSON.parse(api.output) as Record<string, unknown>
      setOutput(JSON.stringify({ mode: 'local_mock', resource: api.key, request: parsed, response: body }, null, 2))
    } catch (reason) {
      setError(reason instanceof SyntaxError ? '示例 JSON 语法无效，请检查请求与响应。' : (reason as Error).message)
    }
  }

  const runDebug = () => {
    setError('')
    setBusy(true)
    const started = performance.now()
    window.setTimeout(() => {
      if (!deployment) {
        setError('请先保存并部署包含此 API 的测试版本，再选择固定部署')
        setBusy(false)
        return
      }
      if (writable && (env !== 'test' || !confirmed)) {
        setError('写操作只能在测试环境执行，并需勾选确认。')
        setBusy(false)
        return
      }
      setStatus(env === 'test' ? 'success' : 'unknown')
      setOutput(
        JSON.stringify(
          {
            status: env === 'test' ? 'success' : 'unknown',
            operationId: `op-${api.id}-${Date.now().toString(36)}`,
            contract: api.key,
            note: '本地服务模拟，未发送真实网络请求。',
          },
          null,
          2,
        ),
      )
      setCost(Math.round(performance.now() - started))
      setBusy(false)
    }, 400)
  }

  return (
    <div className="st-api-editor">
      <p className="st-hint">
        Mock 预览只验证草稿示例；执行调试使用所选企业的固定部署及当前调用权限。本地服务模拟可真实改写测试数据，真实 HTTP 渠道另行联调。
      </p>
      <div className="st-api-grid">
        <label className="st-field">
          <span className="st-field-label">调试环境</span>
          <Select
            ariaLabel="调试环境"
            options={[
              { label: '测试环境', value: 'test' },
              { label: '正式环境（仅只读）', value: 'production' },
            ]}
            value={env}
            onChange={(next) => {
              setEnv(next as 'test' | 'production')
              setStatus('')
              setOutput('')
            }}
          />
        </label>
        <label className="st-field">
          <span className="st-field-label">固定部署</span>
          <Select
            ariaLabel="固定部署"
            options={[
              { label: '请选择包含此 API 的部署', value: '' },
              { label: 'tenant-a · 1.0.0-test.1 · dep-test-01', value: 'dep-test-01' },
              { label: 'tenant-a · 0.9.0 · dep-prod-01', value: 'dep-prod-01' },
            ]}
            value={deployment}
            onChange={(next) => {
              setDeployment(next)
              setStatus('')
              setOutput('')
            }}
          />
        </label>
      </div>
      <p className="st-hint">
        执行 {api.method} {api.path}；使用固定版本参数、认证与实现，未发布草稿变更不会带入。
        {writable ? '写操作会修改测试数据。' : '只读操作。'}
      </p>
      <label className="st-field">
        <span className="st-field-label">请求参数</span>
        <Textarea
          rows={8}
          ariaLabel="请求参数"
          readOnly={unknown}
          value={input}
          onChange={(next) => {
            setInput(next)
            setStatus('')
            setOutput('')
          }}
        />
      </label>
      {writable && (
        <Checkbox
          label="我确认仅执行所选企业测试环境的写操作，允许修改该测试数据。"
          checked={confirmed}
          disabled={env !== 'test'}
          onChange={setConfirmed}
        />
      )}
      {unknown && <p className="st-hint">结果未知：查询原操作，不能修改参数后重新发送。</p>}
      {error && <p className="st-error">{error}</p>}
      <p>
        执行状态：{status || '未执行'} · 耗时：{cost} ms
      </p>
      <pre className="st-code-block">{output || '尚未执行；Mock 预览不表示已经调用。'}</pre>
      <div className="st-modal-actions">
        <Button variant="tertiary" onClick={onClose}>
          关闭
        </Button>
        <Button variant="tertiary" disabled={unknown} onClick={runMock}>
          预览Mock响应
        </Button>
        <Button variant="primary" loading={busy} disabled={unknown} onClick={runDebug}>
          {busy ? '正在执行' : '执行所选部署调试'}
        </Button>
      </div>
    </div>
  )
}

export { MOCK_BEHAVIORS, SCHEDULE_MODES }
