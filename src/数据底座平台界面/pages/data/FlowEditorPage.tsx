import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button, DataTable, Input, Modal, Select, Tag, Textarea, Tooltip, message } from '../../../components/ds'
import Icon from '../../icons'
import { Card, Empty, Field, KeyValue, Note, Status } from '../../components/ui'
import { useData } from '../../data/store'
import { FLOW_NODE_META, FLOW_PALETTE_GROUPS } from '../../data/flowMeta'
import { datasetRows, formatDateTime, taskStatusLabel } from '../../data/selectors'
import type { FlowEdge, FlowNode, FlowNodeType, IntegrationTask } from '../../data/types'
import NodeConfig from './flow/NodeConfig'
import { displayNodeName, flowFields, nextNodePosition } from './flow/flowFields'

const NODE_WIDTH = 208
const NODE_HEIGHT = 78

export default function FlowEditorPage() {
  const { jobId } = useParams()
  const { state } = useData()
  const task = state.tasks.find((t) => t.id === jobId)
  if (!task) return <Navigate to="/data/integration" replace />
  return <FlowWorkbench key={task.id} task={task} />
}

function FlowWorkbench({ task }: { task: IntegrationTask }) {
  const { state, patch, audit } = useData()
  const navigate = useNavigate()
  const [nodes, setNodes] = useState<FlowNode[]>(() => task.graph?.nodes ?? [])
  const [edges, setEdges] = useState<FlowEdge[]>(() => task.graph?.edges ?? [])
  const [selectedId, setSelectedId] = useState<string | null>(() => task.graph?.nodes?.[0]?.id ?? null)
  const [draft, setDraft] = useState<Record<string, unknown>>({})
  const [sqlMode, setSqlMode] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [wideConfig, setWideConfig] = useState(false)
  const [ioOpen, setIoOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [recordsOpen, setRecordsOpen] = useState(false)
  const [renameOpen, setRenameOpen] = useState(false)
  const [runName, setRunName] = useState(task.n)
  const [runDesc, setRunDesc] = useState('')
  const [settings, setSettings] = useState({
    trigMode: task.trigMode || '定期执行',
    timezone: task.timezone || 'Asia/Shanghai',
    cron: task.cron || '*/15 * * * *',
    overlap: task.overlap || '跳过（上一批未结束时）',
    onerr: task.onerr || '好行继续并标记部分成功',
    owner: task.owner || '产研主管',
  })
  const [dirty, setDirty] = useState(false)
  const dragRef = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null)

  const readOnly = task.st === '运行中'
  const selected = nodes.find((n) => n.id === selectedId) ?? null
  const selectedConfig = selected?.config

  useEffect(() => {
    setDraft(selectedConfig ? { ...selectedConfig } : {})
  }, [selectedId, selectedConfig])

  const sources = useMemo(() => state.sources, [state.sources])
  const inputFields = useMemo(() => {
    if (!selected) return []
    const incoming = edges.filter((e) => e.to === selected.id)
    return Array.from(new Set(incoming.flatMap((e) => flowFields(nodes, edges, e.from))))
  }, [edges, nodes, selected])
  const upstreamFields = useMemo(
    () => (selected ? flowFields(nodes, edges, selected.id) : []),
    [nodes, edges, selected],
  )

  const nodeFields = (node: FlowNode) => flowFields(nodes, edges, node.id)

  const sourceLabel = (node: FlowNode) => {
    if (node.type !== 'source') return '集成执行区'
    const source = sources.find((s) => s.id === String(node.config?.sourceId ?? ''))
    return source ? `外部库 · ${source.db}` : '未选来源'
  }

  const commitGraph = (nextNodes: FlowNode[], nextEdges: FlowEdge[]) => {
    setNodes(nextNodes)
    setEdges(nextEdges)
    patch(
      'tasks',
      state.tasks.map((t) =>
        t.id === task.id ? { ...t, graph: { nodes: nextNodes, edges: nextEdges }, dirty: true } : t,
      ),
    )
    setDirty(true)
  }

  const addNode = (type: FlowNodeType) => {
    if (readOnly) {
      message.warning('任务已启用：暂停后才能编辑编排')
      return
    }
    const meta = FLOW_NODE_META[type]
    const position = nextNodePosition(nodes)
    const node: FlowNode = {
      id: `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      t: meta.defaultTitle,
      x: position.x,
      y: position.y,
      config: { ...meta.defaultConfig },
    }
    const last = nodes[nodes.length - 1]
    const nextEdges = last && type !== 'source' ? [...edges, { from: last.id, to: node.id }] : edges
    commitGraph([...nodes, node], nextEdges)
    setSelectedId(node.id)
    message.success(`已添加「${meta.label}」，请在右侧完成配置`)
  }

  const removeNode = (id: string) => {
    if (readOnly) {
      message.warning('任务已启用：暂停后才能编辑编排')
      return
    }
    const nextNodes = nodes.filter((n) => n.id !== id)
    const nextEdges = edges.filter((e) => e.from !== id && e.to !== id)
    commitGraph(nextNodes, nextEdges)
    if (selectedId === id) setSelectedId(nextNodes[0]?.id ?? null)
  }

  const removeEdge = (edge: FlowEdge) => {
    if (readOnly) {
      message.warning('任务已启用：暂停后才能编辑编排')
      return
    }
    commitGraph(
      nodes,
      edges.filter((e) => !(e.from === edge.from && e.to === edge.to)),
    )
  }

  const saveNodeConfig = () => {
    if (!selected) return
    const label = String(draft.label ?? selected.t) || selected.t
    const rest = { ...draft }
    delete rest.label
    const nextNodes = nodes.map((n) => (n.id === selected.id ? { ...n, t: label, config: rest } : n))
    commitGraph(nextNodes, edges)
    message.success('节点配置已保存到草稿')
  }

  const runNow = () => {
    const sourceNode = nodes.find((n) => n.type === 'source')
    const source = sources.find((s) => s.id === String(sourceNode?.config?.sourceId ?? ''))
    const object = source?.objects.find((o) => o.id === String(sourceNode?.config?.object ?? ''))
    const rows = object?.rows?.length ?? 0
    const runId = `RUN-${Math.floor(8000 + Math.random() * 900).toString()}`
    const record = {
      id: runId,
      at: new Date().toISOString(),
      st: rows ? '成功' : '失败',
      rows,
      ok: rows,
      isolated: 0,
      mode: '手动',
      note: rows ? `${rows} 行通过编排写入输出` : '来源无数据，本批次失败',
    }
    patch(
      'tasks',
      state.tasks.map((t) =>
        t.id === task.id
          ? { ...t, records: [record, ...(t.records ?? [])], runs: (t.runs ?? 0) + 1, last: formatDateTime(record.at) }
          : t,
      ),
    )
    audit('立即运行任务', task.id, { runId })
    message[rows ? 'success' : 'error'](
      rows ? `已运行：${runId} · ${rows} 行` : `已运行：${runId} · 来源无数据，批次失败`,
    )
  }

  const saveDraft = () => {
    patch(
      'tasks',
      state.tasks.map((t) => (t.id === task.id ? { ...t, dirty: false } : t)),
    )
    setDirty(false)
    message.success('草稿已保存')
  }

  const enableTask = () => {
    patch(
      'tasks',
      state.tasks.map((t) => (t.id === task.id ? { ...t, st: '运行中', dirty: false } : t)),
    )
    setDirty(false)
    message.success('已保存并启用：编辑转为只读，历史运行与已采用数据保留')
  }

  const pauseTask = () => {
    patch(
      'tasks',
      state.tasks.map((t) => (t.id === task.id ? { ...t, st: '已暂停' } : t)),
    )
    message.success('已暂停：现在可以编辑配置')
  }

  const copyTask = () => {
    const maxId = state.tasks.reduce((acc, t) => {
      const num = Number(t.id.replace(/\D/g, ''))
      return Number.isFinite(num) ? Math.max(acc, num) : acc
    }, 0)
    const copy: IntegrationTask = {
      ...task,
      id: `JOB-${String(maxId + 1).padStart(4, '0')}`,
      n: `${task.n}（副本）`,
      st: '草稿',
      ver: 'v1',
      records: [],
      runs: 0,
      last: '—',
      wm: '—',
      dirty: true,
    }
    patch('tasks', [...state.tasks, copy])
    audit('复制集成任务', copy.id, { from: task.id })
    message.success(`已复制为「${copy.n}」：副本独立于原任务，可自由修改`)
    navigate(`/data/integration/${copy.id}`)
  }

  const locateOptions = nodes.map((n, index) => ({
    label: `${index + 1}. ${displayNodeName(n)}`,
    value: n.id,
  }))

  const outputSummary = (() => {
    const outputNode = nodes.find((n) => n.type === 'output')
    const group = state.catalog.groups.find((g) => g.id === String(outputNode?.config?.datasetId ?? ''))
    const table = state.catalog.tables.find(
      (t) => t.ds === group?.id && t.tbl === String(outputNode?.config?.table ?? ''),
    )
    return group
      ? `${group.n} / ${String(outputNode?.config?.table ?? '—')}（${
          table ? datasetRows(state.catalog, table).length : 0
        } 行）`
      : '未配置'
  })()

  return (
    <div className="dp-page">
      <Card
        title={
          <span className="dp-flow-title">
            <Button size="small" variant="tertiary" icon="chevron-left" onClick={() => navigate('/data/integration')}>
              任务列表
            </Button>
            <span className="dp-flow-modes" role="group" aria-label="编排模式">
              <button
                type="button"
                className={`dp-flow-mode${sqlMode ? '' : ' is-active'}`}
                onClick={() => setSqlMode(false)}
              >
                可视化工作流
              </button>
              <button
                type="button"
                className={`dp-flow-mode${sqlMode ? ' is-active' : ''}`}
                onClick={() => setSqlMode(true)}
              >
                SQL 模式
              </button>
            </span>
            <strong className="dp-flow-name">{task.n}</strong>
            <Status value={taskStatusLabel(task.st)} />
            <span className="dp-chip">{task.st === '运行中' ? `生效配置 ${task.ver}` : '未启用草稿'}</span>
          </span>
        }
        extra={
          <div className="dp-row-actions">
            <Button size="small" onClick={() => setCollapsed((v) => !v)}>
              {collapsed ? '展开编排' : '收起编排'}
            </Button>
            {readOnly ? (
              <>
                <Button size="small" onClick={() => setSettingsOpen(true)}>
                  查看运行设置
                </Button>
                <Button size="small" onClick={() => setRecordsOpen(true)}>
                  运行记录
                </Button>
                <Button size="small" onClick={runNow}>
                  立即运行
                </Button>
                <Button size="small" tone="warning" onClick={pauseTask}>
                  暂停
                </Button>
                <Button size="small" onClick={copyTask}>
                  复制任务
                </Button>
              </>
            ) : (
              <>
                <Button size="small" onClick={() => setSettingsOpen(true)}>
                  运行设置
                </Button>
                <Button size="small" onClick={() => setRecordsOpen(true)}>
                  运行记录
                </Button>
                <Button size="small" onClick={runNow}>
                  试跑
                </Button>
                <Button
                  size="small"
                  onClick={() => {
                    setRunName(task.n)
                    setRenameOpen(true)
                  }}
                >
                  编辑名称与说明
                </Button>
                <Button size="small" onClick={saveDraft} disabled={!dirty}>
                  保存草稿
                </Button>
                <Button size="small" variant="primary" onClick={enableTask}>
                  保存并启用
                </Button>
              </>
            )}
          </div>
        }
        flush
      >
        <div className="dp-flow-toolbar">
          <div className="dp-flow-tabs">
            <button type="button" className="is-active">
              输出数据集配置
            </button>
            <button type="button">来源表配置</button>
          </div>
          <div className="dp-flow-locate">
            <span className="dp-muted">定位节点</span>
            <div style={{ width: 200 }}>
              <Select
                value={selectedId ?? ''}
                placeholder="请选择"
                options={locateOptions}
                onChange={(v) => setSelectedId(v || null)}
                ariaLabel="定位节点"
              />
            </div>
          </div>
        </div>
        {collapsed ? null : (
          <div className={`dp-flow-state${readOnly ? ' is-ro' : ''}`}>
            <Tag tone={readOnly ? 'amber' : 'blue'}>{readOnly ? '已启用 · 只读' : '草稿 · 可编辑'}</Tag>
            <span>
              {readOnly
                ? '暂停任务后可编辑配置；复制任务可独立修改。历史运行与已采用数据保留。'
                : '配置改动写入草稿，保存并启用后生效；启用前不影响已采用数据。'}
            </span>
          </div>
        )}

        {sqlMode ? (
          <div className="dp-flow-sql">
            <div className="dp-flow-sql-head">
              <strong>SQL 模式</strong>
              <span className="dp-muted">按当前整图生成等价 SQL；保存后回到可视化视图会重新解析。</span>
            </div>
            <Textarea
              className="dp-flow-sql-body"
              rows={12}
              value={
                task.sql ??
                `SELECT ${(upstreamFields.length ? upstreamFields : ['*']).join(', ')}\nFROM ${task.src}\nWHERE 1 = 1`
              }
              readOnly
              ariaLabel="生成的 SQL"
            />
          </div>
        ) : (
          <div className={`dp-flow-workspace${wideConfig ? ' is-wide' : ''}`}>
            <aside className="dp-flow-palette" aria-label="节点库">
              {FLOW_PALETTE_GROUPS.map((group) => (
                <div key={group.title} className="dp-flow-palette-group">
                  <div className="dp-flow-palette-title">{group.title}</div>
                  {group.types.map((type) => {
                    const meta = FLOW_NODE_META[type]
                    return (
                      <div key={type} className="dp-flow-palette-item">
                        <button
                          type="button"
                          className={`dp-flow-palette-btn is-${meta.kind}`}
                          onClick={() => addNode(type)}
                          aria-label={`添加节点 ${meta.label}`}
                        >
                          <span className={`dp-flow-dot is-${meta.kind}`} aria-hidden="true" />
                          <span className="dp-flow-palette-label">{meta.label}</span>
                        </button>
                        <Tooltip content={meta.doc}>
                          <span className="dp-flow-help" role="img" aria-label={`说明：${meta.doc}`}>
                            <Icon name="help" size={18} />
                          </span>
                        </Tooltip>
                      </div>
                    )
                  })}
                </div>
              ))}
            </aside>

            <div
              className="dp-flow-canvas"
              onPointerMove={(event) => {
                const drag = dragRef.current
                if (!drag || readOnly) return
                const rect = event.currentTarget.getBoundingClientRect()
                const x = Math.max(0, event.clientX - rect.left - drag.offsetX)
                const y = Math.max(0, event.clientY - rect.top - drag.offsetY)
                setNodes((prev) => prev.map((n) => (n.id === drag.id ? { ...n, x, y } : n)))
              }}
              onPointerUp={() => {
                if (dragRef.current) {
                  commitGraph(nodes, edges)
                  dragRef.current = null
                }
              }}
            >
              <svg className="dp-flow-edges" aria-hidden="true">
                <defs>
                  <marker
                    id="dp-arrow"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
                  </marker>
                </defs>
                {edges.map((edge) => {
                  const from = nodes.find((n) => n.id === edge.from)
                  const to = nodes.find((n) => n.id === edge.to)
                  if (!from || !to) return null
                  const x1 = from.x + NODE_WIDTH
                  const y1 = from.y + NODE_HEIGHT / 2
                  const x2 = to.x
                  const y2 = to.y + NODE_HEIGHT / 2
                  const mid = (x1 + x2) / 2
                  return (
                    <path
                      key={`${edge.from}-${edge.to}`}
                      d={`M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`}
                      className="dp-flow-edge"
                      markerEnd="url(#dp-arrow)"
                    />
                  )
                })}
              </svg>

              {edges.map((edge) => {
                const from = nodes.find((n) => n.id === edge.from)
                const to = nodes.find((n) => n.id === edge.to)
                if (!from || !to) return null
                const left = (from.x + NODE_WIDTH + to.x) / 2
                const top = (from.y + to.y) / 2 + NODE_HEIGHT / 2
                return (
                  <button
                    key={`del-${edge.from}-${edge.to}`}
                    type="button"
                    className="dp-flow-edge-del"
                    style={{ left, top }}
                    aria-label={`删除连线 ${displayNodeName(from)} → ${displayNodeName(to)}`}
                    onClick={() => removeEdge(edge)}
                  >
                    <Icon name="x" size={12} strokeWidth={2.8} />
                  </button>
                )
              })}

              {nodes.map((node) => {
                const meta = FLOW_NODE_META[node.type]
                const fieldCount = nodeFields(node).length
                return (
                  <div
                    key={node.id}
                    className={`dp-flow-node is-${meta.kind}${node.id === selectedId ? ' is-selected' : ''}`}
                    style={{ left: node.x, top: node.y, width: NODE_WIDTH }}
                    role="button"
                    tabIndex={0}
                    aria-pressed={node.id === selectedId}
                    onClick={() => setSelectedId(node.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') setSelectedId(node.id)
                    }}
                    onPointerDown={(event) => {
                      if (readOnly) return
                      const rect = event.currentTarget.parentElement?.getBoundingClientRect()
                      if (!rect) return
                      dragRef.current = {
                        id: node.id,
                        offsetX: event.clientX - rect.left - node.x,
                        offsetY: event.clientY - rect.top - node.y,
                      }
                    }}
                  >
                    <button
                      type="button"
                      className="dp-flow-node-del"
                      aria-label={`删除节点 ${displayNodeName(node)}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        removeNode(node.id)
                      }}
                    >
                      <Icon name="x" size={12} strokeWidth={2.8} />
                    </button>
                    <div className="dp-flow-node-head">
                      <span className={`dp-flow-badge is-${meta.kind}`}>{meta.kind}</span>
                      <span className="dp-flow-node-name">{displayNodeName(node)}</span>
                      <span className="dp-flow-node-rows">0 行</span>
                    </div>
                    <div className="dp-flow-node-foot">
                      <span className="dp-chip">{node.type === 'output' ? '数据底座 · 标准存储' : sourceLabel(node)}</span>
                      <span className="dp-flow-node-fields">{fieldCount} 字段</span>
                    </div>
                  </div>
                )
              })}

              {nodes.length === 0 ? (
                <div className="dp-flow-empty">画布为空 —— 从左侧节点库添加「数据源」作为起点</div>
              ) : null}
            </div>

            <aside className="dp-flow-inspector" aria-label="节点配置">
              <div className="dp-flow-inspector-actions">
                <Button size="small" onClick={() => setIoOpen(true)} disabled={!selected}>
                  查看输入输出
                </Button>
                <Button size="small" onClick={() => setWideConfig((v) => !v)}>
                  {wideConfig ? '收起配置区' : '展开配置区'}
                </Button>
              </div>
              <div className="dp-flow-inspector-head">
                <strong>节点配置</strong>
                <span className="dp-muted">{readOnly ? '已启用 · 只读' : selected ? '配置已载入' : '未选择节点'}</span>
              </div>
              {selected ? (
                <>
                  <h4 className="dp-flow-inspector-title">{FLOW_NODE_META[selected.type].label}</h4>
                  <div className="dp-flow-inspector-body">
                    <Field label="节点名称" required>
                      <Input
                        value={String(draft.label ?? selected.t)}
                        disabled={readOnly}
                        onChange={(v) => setDraft({ ...draft, label: v })}
                      />
                    </Field>
                    <NodeConfig
                      node={selected}
                      draft={draft}
                      fields={upstreamFields}
                      readOnly={readOnly}
                      sources={sources}
                      catalog={state.catalog}
                      onChange={(p) => setDraft({ ...draft, ...p })}
                    />
                  </div>
                  {readOnly ? (
                    <div className="dp-flow-inspector-foot is-ro">已启用配置为只读</div>
                  ) : (
                    <div className="dp-flow-inspector-foot">
                      <Button size="small" tone="danger" onClick={() => removeNode(selected.id)}>
                        删除节点
                      </Button>
                      <span className="dp-flow-inspector-gap" />
                      <Button size="small" onClick={() => setDraft({ ...(selected.config ?? {}) })}>
                        取消修改
                      </Button>
                      <Button variant="primary" size="small" onClick={saveNodeConfig}>
                        保存节点配置
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <Empty text="在画布上选择节点后配置" size="sm" />
              )}
            </aside>
          </div>
        )}
      </Card>

      <Modal
        open={settingsOpen}
        title={`运行设置 · ${task.n}`}
        size="lg"
        onClose={() => setSettingsOpen(false)}
        footer={
          <>
            <Button onClick={() => setSettingsOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                patch(
                  'tasks',
                  state.tasks.map((t) => (t.id === task.id ? { ...t, ...settings } : t)),
                )
                setSettingsOpen(false)
                message.success('运行设置已保存')
              }}
            >
              确定
            </Button>
          </>
        }
      >
        <Note>每张来源表独立配置读取方式；本页只设置何时执行及失败后的处理。</Note>
        <div className="dp-form-grid">
          <Field label="执行方式" required>
            <Select
              value={settings.trigMode}
              onChange={(v) => setSettings({ ...settings, trigMode: v })}
              options={[
                { label: '一次性（手动执行）', value: '一次性（手动执行）' },
                { label: '定期执行', value: '定期执行' },
              ]}
            />
          </Field>
          <Field label="业务时区" required>
            <Select
              value={settings.timezone}
              onChange={(v) => setSettings({ ...settings, timezone: v })}
              options={[
                { label: 'Asia/Shanghai', value: 'Asia/Shanghai' },
                { label: 'UTC', value: 'UTC' },
              ]}
            />
          </Field>
          <Field label="执行周期" required>
            <Select
              value={settings.cron}
              onChange={(v) => setSettings({ ...settings, cron: v })}
              options={[
                { label: '每 5 分钟', value: '*/5 * * * *' },
                { label: '每 15 分钟', value: '*/15 * * * *' },
                { label: '每 30 分钟', value: '*/30 * * * *' },
                { label: '每小时', value: '0 * * * *' },
                { label: '每天 02:00', value: '0 2 * * *' },
                { label: '工作日 02:00', value: '0 2 * * 1-5' },
                { label: '每周一 03:00', value: '0 3 * * 1' },
                { label: '每月 1 日 04:00', value: '0 4 1 * *' },
              ]}
            />
          </Field>
          <Field label="重叠运行策略" required>
            <Select
              value={settings.overlap}
              onChange={(v) => setSettings({ ...settings, overlap: v })}
              options={[
                { label: '跳过（上一批未结束时）', value: '跳过（上一批未结束时）' },
                { label: '排队', value: '排队' },
                { label: '取消上一批', value: '取消上一批' },
              ]}
            />
          </Field>
          <Field label="错误策略" required>
            <Select
              value={settings.onerr}
              onChange={(v) => setSettings({ ...settings, onerr: v })}
              options={[
                { label: '好行继续并标记部分成功', value: '好行继续并标记部分成功' },
                { label: '整批阻断', value: '整批阻断' },
              ]}
            />
          </Field>
          <Field label="负责人" required>
            <Select
              value={settings.owner}
              onChange={(v) => setSettings({ ...settings, owner: v })}
              options={['产研主管', '李数据', '张数据'].map((n) => ({ label: n, value: n }))}
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={recordsOpen}
        title={`运行记录 · ${task.n}`}
        size="xl"
        onClose={() => setRecordsOpen(false)}
        footer={
          <Button variant="primary" onClick={() => setRecordsOpen(false)}>
            关闭
          </Button>
        }
      >
        {(task.records ?? []).length ? (
          <DataTable
            columns={[
              { key: 'id', title: '批次', width: 130, render: (record) => <span className="dp-mono">{record.id}</span> },
              {
                key: 'at',
                title: '时间',
                width: 170,
                render: (record) => <span className="dp-mono">{formatDateTime(record.at)}</span>,
              },
              { key: 'mode', title: '触发', width: 90, render: (record) => record.mode ?? '手动' },
              {
                key: 'rows',
                title: '读取 / 成功 / 隔离',
                width: 160,
                kind: 'stat',
                render: (record) => (
                  <span className="dp-mono">
                    {record.rows ?? 0} / {record.ok ?? 0} / {record.isolated ?? 0}
                  </span>
                ),
              },
              {
                key: 'st',
                title: '结果',
                width: 100,
                ellipsis: false,
                render: (record) => <Status value={String(record.st)} />,
              },
              {
                key: 'note',
                title: '说明',
                ellipsis: false,
                render: (record) => <span className="dp-muted">{record.note ?? '—'}</span>,
              },
            ]}
            rows={task.records ?? []}
            rowKey={(record) => record.id}
            minWidth={860}
            stickyLast={false}
            empty={<Empty text="尚无运行记录。启用任务后可立即运行。" />}
          />
        ) : (
          <Empty text="尚无运行记录" description="启用任务后可立即运行，批次会记录在这里" />
        )}
      </Modal>

      <Modal
        open={renameOpen}
        title="编辑名称与说明"
        onClose={() => setRenameOpen(false)}
        footer={
          <>
            <Button onClick={() => setRenameOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!runName.trim()) {
                  message.warning('请填写任务名称')
                  return
                }
                patch(
                  'tasks',
                  state.tasks.map((t) => (t.id === task.id ? { ...t, n: runName.trim() } : t)),
                )
                setRenameOpen(false)
                message.success('已更新任务名称')
              }}
            >
              确定
            </Button>
          </>
        }
      >
        <Field label="任务名称" required>
          <Input value={runName} onChange={setRunName} />
        </Field>
        <Field label="任务说明">
          <Textarea rows={3} value={runDesc} onChange={setRunDesc} ariaLabel="运行说明" />
        </Field>
      </Modal>

      <Modal
        open={ioOpen && !!selected}
        title={`输入输出 · ${selected ? displayNodeName(selected) : ''}`}
        onClose={() => setIoOpen(false)}
        footer={<Button onClick={() => setIoOpen(false)}>关闭</Button>}
      >
        {selected ? (
          <>
            <Note>输入字段来自上游节点的输出；输出字段是本节点处理后的字段集合，供下游节点与输出数据集使用。</Note>
            <div className="dp-io">
              <div className="dp-io-col">
                <div className="dp-io-title">输入字段（{inputFields.length}）</div>
                <div className="dp-io-list">
                  {inputFields.length ? (
                    inputFields.map((field) => (
                      <span key={field} className="dp-chip">
                        {field}
                      </span>
                    ))
                  ) : (
                    <span className="dp-muted">本节点为起点，无上游字段</span>
                  )}
                </div>
              </div>
              <div className="dp-io-col">
                <div className="dp-io-title">输出字段（{nodeFields(selected).length}）</div>
                <div className="dp-io-list">
                  {nodeFields(selected).length ? (
                    nodeFields(selected).map((field) => (
                      <span key={field} className="dp-chip">
                        {field}
                      </span>
                    ))
                  ) : (
                    <span className="dp-muted">尚未配置输出字段</span>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </Modal>

      <Card title="当前配置">
        <KeyValue
          items={[
            ['来源 → 输出', `${task.src} → ${task.dst}`],
            ['执行方式', `${settings.trigMode} · ${settings.cron} · ${settings.timezone}`],
            [
              '节点与连线',
              `${nodes.length} 个节点 · ${edges.length} 条连线 · ${
                nodes.filter((n) => n.type === 'output').length
              } 个输出`,
            ],
            ['输出成员表', outputSummary],
            ['最近运行', task.last],
            ['负责人', task.owner],
          ]}
        />
      </Card>
    </div>
  )
}
