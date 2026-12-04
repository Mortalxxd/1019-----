import { useEffect, useState } from 'react'
import { Button } from '../../components/ds'
import type { ReactNode } from 'react'
import Select from '../../components/Select'
import Icon from '../icons'
import { uid } from '../data'
import type { FieldPermission, FlowNodeKind, LcApi, LcField, LcFlow, LcFlowNode } from '../types'
import { EmptyState, Modal } from '../ui'

const NODE_META: Record<FlowNodeKind, { label: string; icon: string; tone: string }> = {
  start: { label: '发起节点', icon: 'start', tone: 'is-green' },
  approval: { label: '审批节点', icon: 'check', tone: 'is-blue' },
  execute: { label: '执行节点', icon: 'play', tone: 'is-cyan' },
  condition: { label: '条件分支', icon: 'condition', tone: 'is-amber' },
  parallel: { label: '并行分支', icon: 'parallel', tone: 'is-purple' },
  cc: { label: '抄送节点', icon: 'cc', tone: 'is-cyan' },
  copy: { label: '抄送副本', icon: 'copy', tone: 'is-cyan' },
  message: { label: '消息通知', icon: 'cc', tone: 'is-purple' },
  service: { label: '服务节点', icon: 'api', tone: 'is-amber' },
  wait: { label: '等待节点', icon: 'clock', tone: 'is-neutral' },
  end: { label: '结束节点', icon: 'end', tone: 'is-neutral' },
}

const ADDABLE: FlowNodeKind[] = ['approval', 'execute', 'cc', 'condition', 'parallel', 'service', 'message', 'copy', 'wait', 'end']

const HUMAN_KINDS: FlowNodeKind[] = ['approval', 'execute', 'cc', 'copy']

const ROLE_OPTIONS = ['申请人', '部门负责人', 'HRBP', '安全员', '财务负责人', '分管领导', '应用管理员']

const NODE_ACTIONS = ['提交', '同意', '驳回', '转交', '加签']

function createNode(kind: FlowNodeKind): LcFlowNode {
  const meta = NODE_META[kind]
  if (kind === 'condition' || kind === 'parallel') {
    return {
      id: uid('node'),
      kind,
      name: kind === 'condition' ? '条件分支' : '并行分支',
      description: '',
      branches: [
        { id: uid('branch'), name: kind === 'condition' ? '是' : '分支一', condition: '', nodes: [] },
        { id: uid('branch'), name: kind === 'condition' ? '否' : '分支二', condition: '', nodes: [] },
      ],
    }
  }
  return {
    id: uid('node'),
    kind,
    name: kind === 'approval' ? '审批节点' : kind === 'execute' ? '执行节点' : kind === 'cc' || kind === 'copy' ? '抄送节点' : kind === 'service' ? '服务节点' : kind === 'message' ? '消息通知' : kind === 'wait' ? '等待节点' : meta.label,
    role: kind === 'approval' || kind === 'cc' || kind === 'execute' || kind === 'copy' ? '部门负责人' : undefined,
    actions: kind === 'approval' ? ['同意', '驳回'] : kind === 'execute' ? ['提交'] : undefined,
  }
}

function mapNodes(nodes: LcFlowNode[], fn: (node: LcFlowNode) => LcFlowNode): LcFlowNode[] {
  return nodes.map((node) => {
    const next = fn(node)
    return {
      ...next,
      branches: next.branches?.map((branch) => ({ ...branch, nodes: mapNodes(branch.nodes, fn) })),
    }
  })
}

function findNode(nodes: LcFlowNode[], id: string): LcFlowNode | null {
  for (const node of nodes) {
    if (node.id === id) return node
    for (const branch of node.branches ?? []) {
      const found = findNode(branch.nodes, id)
      if (found) return found
    }
  }
  return null
}

function updateNode(nodes: LcFlowNode[], id: string, patch: Partial<LcFlowNode>): LcFlowNode[] {
  return mapNodes(nodes, (node) => (node.id === id ? { ...node, ...patch } : node))
}

function removeNode(nodes: LcFlowNode[], id: string): LcFlowNode[] {
  return nodes
    .filter((node) => node.id !== id)
    .map((node) => ({
      ...node,
      branches: node.branches?.map((branch) => ({ ...branch, nodes: removeNode(branch.nodes, id) })),
    }))
}

function insertAfter(nodes: LcFlowNode[], id: string, next: LcFlowNode): LcFlowNode[] {
  const index = nodes.findIndex((node) => node.id === id)
  if (index >= 0) {
    const copy = [...nodes]
    copy.splice(index + 1, 0, next)
    return copy
  }
  return nodes.map((node) => ({
    ...node,
    branches: node.branches?.map((branch) => ({ ...branch, nodes: insertAfter(branch.nodes, id, next) })),
  }))
}

function AddNode({ onAdd, label = '添加节点' }: { onAdd: (kind: FlowNodeKind) => void; label?: string }) {
  return (
    <details className="lc-add-node">
      <summary aria-label={label}>
        <Icon name="plus" size={14} />
      </summary>
      <div className="lc-add-menu">
        <span className="lc-add-title">添加节点</span>
        {ADDABLE.map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={(event) => {
              onAdd(kind)
              event.currentTarget.closest('details')?.removeAttribute('open')
            }}
          >
            <Icon name={NODE_META[kind].icon} size={14} />
            <span>{NODE_META[kind].label}</span>
            <small>{kind === 'condition' ? '按条件走不同分支' : kind === 'parallel' ? '多人同时办理' : ''}</small>
          </button>
        ))}
      </div>
    </details>
  )
}

function NodeCard({
  node,
  selected,
  onSelect,
}: {
  node: LcFlowNode
  selected: boolean
  onSelect: () => void
}) {
  const meta = NODE_META[node.kind]
  return (
    <button type="button" className={`lc-flow-node ${meta.tone}${selected ? ' is-selected' : ''}`} onClick={onSelect}>
      <span className="lc-flow-node-icon">
        <Icon name={meta.icon} />
      </span>
      <span className="lc-flow-node-main">
        <span className="lc-flow-node-name">{node.name}</span>
        <span className="lc-flow-node-meta">
          {meta.label}
          {node.role ? ` · ${node.role}` : ''}
        </span>
      </span>
      <Icon name="chevronRight" size={14} />
    </button>
  )
}

export default function FlowDesigner({
  flow,
  fields,
  apis = [],
  roles = [],
  onChange,
}: {
  flow: LcFlow
  fields: LcField[]
  apis?: LcApi[]
  roles?: string[]
  onChange: (flow: LcFlow) => void
}) {
  const roleOptions = roles.length ? roles : ROLE_OPTIONS
  const [selectedId, setSelectedId] = useState<string>(flow.nodes[0]?.id ?? '')
  const [testOpen, setTestOpen] = useState(false)
  const [propTab, setPropTab] = useState<'settings' | 'permissions' | 'advanced'>('settings')
  const selected = findNode(flow.nodes, selectedId)
  const human = selected ? HUMAN_KINDS.includes(selected.kind) : false
  const activeTab = propTab === 'permissions' && !human ? 'settings' : propTab

  useEffect(() => {
    if (!findNode(flow.nodes, selectedId)) setSelectedId(flow.nodes[0]?.id ?? '')
  }, [flow, selectedId])

  useEffect(() => {
    if (!human) setPropTab((prev) => (prev === 'permissions' ? 'settings' : prev))
  }, [human])

  const patchSelected = (patch: Partial<LcFlowNode>) => {
    if (!selected) return
    onChange({ ...flow, nodes: updateNode(flow.nodes, selected.id, patch) })
  }

  const toggleAction = (action: string) => {
    if (!selected) return
    const current = selected.actions ?? []
    patchSelected({ actions: current.includes(action) ? current.filter((item) => item !== action) : [...current, action] })
  }

  const addTopLevel = (afterId: string, kind: FlowNodeKind) => {
    onChange({ ...flow, nodes: insertAfter(flow.nodes, afterId, createNode(kind)) })
  }

  const addBranchNode = (branchId: string, kind: FlowNodeKind) => {
    onChange({
      ...flow,
      nodes: flow.nodes.map((node) => ({
        ...node,
        branches: node.branches?.map((branch) =>
          branch.id === branchId ? { ...branch, nodes: [...branch.nodes, createNode(kind)] } : branch,
        ),
      })),
    })
  }

  const removeSelected = () => {
    if (!selected) return
    onChange({ ...flow, nodes: removeNode(flow.nodes, selected.id) })
    setSelectedId(flow.nodes[0]?.id ?? '')
  }

  const updateBranch = (branchId: string, patch: { name?: string; condition?: string }) => {
    onChange({
      ...flow,
      nodes: flow.nodes.map((node) => ({
        ...node,
        branches: node.branches?.map((branch) => (branch.id === branchId ? { ...branch, ...patch } : branch)),
      })),
    })
  }

  const addBranch = () => {
    if (!selected?.branches) return
    patchSelected({
      branches: [...selected.branches, { id: uid('branch'), name: `分支${selected.branches.length + 1}`, condition: '', nodes: [] }],
    })
  }

  const removeBranch = (branchId: string) => {
    if (!selected?.branches || selected.branches.length <= 2) return
    patchSelected({ branches: selected.branches.filter((branch) => branch.id !== branchId) })
  }

  const testPath: ReactNode[] = []
  flow.nodes.forEach((node) => {
    testPath.push(<span key={node.id}>{node.name}</span>)
    if (node.branches) {
      const branch = node.branches[0]
      testPath.push(
        <span key={`${node.id}-branch`} className="lc-test-branch">
          {branch?.name ?? '分支'}：{branch?.nodes.map((item) => item.name).join(' → ') || '无节点'}
        </span>,
      )
    }
  })

  return (
    <div className="lc-flow-layout">
      <div className="lc-flow-canvas">
        <div className="lc-flow-toolbar">
          <span className="lc-flow-name">
            <Icon name="flow" size={15} />
            {flow.name}
            <em>{flow.version}</em>
          </span>
          <div className="lc-flow-tools">
            <Button type="button" variant="secondary" size="small" onClick={() => setTestOpen(true)}>
              <Icon name="play" size={13} />
              流程测试
            </Button>
          </div>
        </div>

        <div className="lc-flow">
          {flow.nodes.length === 0 && <EmptyState icon="flow" title="流程还没有节点" description="点击下方加号添加第一个节点。" />}
          {flow.nodes.map((node, index) => (
            <div className="lc-flow-step" key={node.id}>
              <NodeCard node={node} selected={selectedId === node.id} onSelect={() => setSelectedId(node.id)} />
              {node.branches && (
                <div className="lc-flow-branches">
                  {node.branches.map((branch) => (
                    <div className="lc-flow-branch" key={branch.id}>
                      <div className="lc-flow-branch-head">
                        <strong>
                          {node.kind === 'condition' ? '条件' : '并行'} · {branch.name}
                        </strong>
                        <small>{branch.condition || '未设置条件'}</small>
                      </div>
                      {branch.nodes.map((child) => (
                        <div className="lc-flow-step" key={child.id}>
                          <NodeCard node={child} selected={selectedId === child.id} onSelect={() => setSelectedId(child.id)} />
                        </div>
                      ))}
                      <AddNode onAdd={(kind) => addBranchNode(branch.id, kind)} label={`在${branch.name}分支添加节点`} />
                    </div>
                  ))}
                </div>
              )}
              {index < flow.nodes.length - 1 && (
                <div className="lc-flow-connector">
                  <span />
                  <AddNode onAdd={(kind) => addTopLevel(node.id, kind)} />
                  <span />
                </div>
              )}
            </div>
          ))}
          {flow.nodes.length > 0 && flow.nodes[flow.nodes.length - 1].kind !== 'end' && (
            <div className="lc-flow-tail">
              <AddNode onAdd={(kind) => addTopLevel(flow.nodes[flow.nodes.length - 1].id, kind)} />
            </div>
          )}
        </div>
      </div>

      <aside className="lc-prop-panel is-tabbed">
        {selected ? (
          <>
            <div className="lc-prop-head">
              <span className="lc-prop-type">
                <Icon name={NODE_META[selected.kind].icon} size={18} />
                {NODE_META[selected.kind].label}
              </span>
            </div>

            <div className="lc-prop-name-field">
              <label className="lc-prop-field">
                <span>节点名称</span>
                <input
                  className="lc-input"
                  value={selected.name}
                  maxLength={60}
                  placeholder="填写节点名称"
                  aria-label="节点名称"
                  onChange={(event) => patchSelected({ name: event.target.value })}
                />
              </label>
            </div>

            <div className="lc-prop-seg">
              <div className="tabs is-segment" role="tablist" aria-label="节点配置">
                <button type="button" role="tab" aria-selected={activeTab === 'settings'} className={`tabs-item${activeTab === 'settings' ? ' is-active' : ''}`} onClick={() => setPropTab('settings')}>节点设置</button>
                {human && (
                  <button type="button" role="tab" aria-selected={activeTab === 'permissions'} className={`tabs-item${activeTab === 'permissions' ? ' is-active' : ''}`} onClick={() => setPropTab('permissions')}>字段权限</button>
                )}
                <button type="button" role="tab" aria-selected={activeTab === 'advanced'} className={`tabs-item${activeTab === 'advanced' ? ' is-active' : ''}`} onClick={() => setPropTab('advanced')}>高级设置</button>
              </div>
            </div>

            <div className="lc-prop-body">
              {activeTab === 'settings' && (
                <>
                  {human && (
                    <label className="lc-prop-field">
                      <span>办理角色</span>
                      <Select
                        ariaLabel="办理角色"
                        value={selected.role ?? ''}
                        placeholder="请选择角色"
                        options={roleOptions.map((role) => ({ label: role, value: role }))}
                        onChange={(value) => patchSelected({ role: String(value) })}
                      />
                    </label>
                  )}

                  {human && (
                    <div className="lc-prop-group">
                      <h4>可执行操作</h4>
                      <div className="lc-prop-checks">
                        {NODE_ACTIONS.map((action) => (
                          <label className="ds-check-item" key={action}>
                            <input
                              type="checkbox"
                              className="ds-checkbox"
                              checked={(selected.actions ?? []).includes(action)}
                              onChange={() => toggleAction(action)}
                            />
                            <span>{action}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {(selected.kind === 'service' || selected.kind === 'message') && (
                    <label className="lc-prop-field">
                      <span>{selected.kind === 'service' ? '调用 API' : '消息服务'}</span>
                      <Select
                        ariaLabel="调用 API"
                        value={selected.apiId ?? ''}
                        placeholder="请选择已启用 API"
                        options={apis.filter((api) => api.enabled).map((api) => ({ label: `${api.name} · ${api.key}`, value: api.id }))}
                        onChange={(value) => patchSelected({ apiId: String(value) })}
                      />
                    </label>
                  )}

                  {selected.branches && (
                    <div className="lc-prop-group">
                      <div className="lc-prop-group-head">
                        <h4>分支设置</h4>
                        <Button type="button" variant="text" onClick={addBranch}>
                          <Icon name="plus" size={13} />
                          添加分支
                        </Button>
                      </div>
                      <div className="lc-branch-editor">
                        {selected.branches.map((branch) => (
                          <div className="lc-branch-item" key={branch.id}>
                            <div className="lc-branch-item-head">
                              <input
                                className="lc-input"
                                value={branch.name}
                                onChange={(event) => updateBranch(branch.id, { name: event.target.value })}
                                aria-label="分支名称"
                              />
                              {selected.branches!.length > 2 && (
                                <button type="button" className="lc-icon-btn is-danger" onClick={() => removeBranch(branch.id)} aria-label="删除分支">
                                  <Icon name="trash" size={14} />
                                </button>
                              )}
                            </div>
                            <input
                              className="lc-input"
                              value={branch.condition}
                              onChange={(event) => updateBranch(branch.id, { condition: event.target.value })}
                              placeholder="设置进入条件，例如 金额 > 5000"
                              aria-label="分支条件"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!human && !selected.branches && selected.kind !== 'service' && selected.kind !== 'message' && (
                    <p className="lc-prop-tip">
                      <Icon name="info" size={14} />
                      该类型节点没有额外配置，可在「高级设置」维护节点说明。
                    </p>
                  )}
                </>
              )}

              {activeTab === 'permissions' && human && (
                <>
                  <p className="lc-prop-tip">
                    <Icon name="info" size={14} />
                    当前节点只在权限允许的字段范围内读写，隐藏字段不向办理人返回。
                  </p>
                  <div className="lc-prop-group">
                    <div className="lc-prop-group-head">
                      <h4>表单字段权限</h4>
                      <span>{fields.length} 个字段</span>
                    </div>
                    <div className="lc-perm-list">
                      {fields.length === 0 && <span className="lc-prop-empty">当前页面还没有字段</span>}
                      {fields.map((field) => (
                        <div className="lc-perm-row" key={field.id}>
                          <span title={field.label}>{field.label}</span>
                          <Select
                            ariaLabel={`${field.label}权限`}
                            size="sm"
                            value={selected.fieldPermissions?.[field.id] ?? '可编辑'}
                            options={[
                              { label: '可编辑', value: '可编辑' },
                              { label: '只读', value: '只读' },
                              { label: '隐藏', value: '隐藏' },
                            ]}
                            onChange={(value) =>
                              patchSelected({
                                fieldPermissions: {
                                  ...(selected.fieldPermissions ?? {}),
                                  [field.id]: value as FieldPermission,
                                },
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'advanced' && (
                <>
                  <div className="lc-prop-field">
                    <span>节点标识</span>
                    <div className="lc-prop-readonly">{selected.id}</div>
                  </div>
                  <label className="lc-prop-field">
                    <span>节点说明</span>
                    <textarea
                      className="mdl-textarea"
                      value={selected.description ?? ''}
                      onChange={(event) => patchSelected({ description: event.target.value })}
                      placeholder="补充该节点的办理要求"
                      aria-label="节点说明"
                    />
                  </label>
                  {selected.kind !== 'start' && selected.kind !== 'end' && (
                    <Button type="button" variant="secondary" tone="danger" className="lc-prop-delete" onClick={removeSelected}>
                      <Icon name="trash" size={14} />
                      删除节点
                    </Button>
                  )}
                </>
              )}
            </div>
          </>
        ) : (
          <EmptyState icon="flow" title="选择一个节点" description="点击画布中的节点，在右侧配置角色与字段权限。" />
        )}
      </aside>

      <Modal
        open={testOpen}
        title="流程测试"
        description="模拟路径只校验走向，不产生业务记录；涉及实际记录的校验仍需在测试环境验证。"
        onClose={() => setTestOpen(false)}
        width="md"
        footer={
          <Button type="button" variant="primary" onClick={() => setTestOpen(false)}>
            关闭
          </Button>
        }
      >
        <div className="lc-test-path">{testPath}</div>
        <div className="lc-test-note">
          <Icon name="info" size={14} />
          按首条分支模拟，共 {flow.nodes.length} 个主节点。
        </div>
      </Modal>
    </div>
  )
}
