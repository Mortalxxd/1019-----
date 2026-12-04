import { useState, type ReactNode } from 'react'
import { Button, Empty, Modal, message } from '../../../components/ds'
import {
  NODE_TYPES,
  branchNodesOf,
  descendantsOf,
  ensureConfig,
  initializeSplit,
  specOf,
  syncNodes,
  uid,
  validateNode,
  viewSegments,
  type FlowNode,
  type FlowNodeType,
  type FlowPageRef,
  type StudioFlow,
} from '../../flowDesignData'
import FlowCanvas, { insertKey, type InsertContext } from './FlowCanvas'
import FlowNodePanel from './FlowNodePanel'

/**
 * 流程工作台：画布 + 节点配置面板。
 * 「流程管理」和「页面设计 → 流程配置」共用这一份，保证两处编排体验完全一致。
 */
export default function FlowWorkbench({
  flow,
  page,
  onChange,
  leading,
  tag,
  actions,
  onSaved,
}: {
  flow: StudioFlow
  page: FlowPageRef
  /** 就地修改流程并标记草稿；调用方决定落到哪份 state */
  onChange: (updater: (flow: StudioFlow) => void) => void
  /** 工具栏最左侧（如「‹ 流程管理」返回） */
  leading?: ReactNode
  /** 工具栏标签，缺省按流程类型给出 */
  tag?: ReactNode
  /** 工具栏右侧动作（如「流程检查」） */
  actions?: ReactNode
  /** 保存节点草稿后回调（用于清掉「未保存」标记） */
  onSaved?: () => void
}) {
  const [innerSelected, setInnerSelected] = useState('')
  const [selectedBranch, setSelectedBranch] = useState('')
  const [branchTabId, setBranchTabId] = useState('')
  const [panelTab, setPanelTab] = useState<'settings' | 'permissions' | 'advanced'>('settings')
  const [insertContext, setInsertContext] = useState<InsertContext | null>(null)
  const [showPalette, setShowPalette] = useState(false)
  const [nodeError, setNodeError] = useState('')
  const [branchDelete, setBranchDelete] = useState<{ nodeId: string; branchId: string; name: string } | null>(null)

  const selectedNode = innerSelected
  const setSelectedNode = setInnerSelected

  const segments = viewSegments(flow.nodes)
  const selected = flow.nodes.find((node) => node.id === selectedNode)
  const nodeCount = flow.nodes.filter((node) => node.type !== 'end').length

  const selectNode = (node: FlowNode) => {
    if (!node.config) ensureConfig(node, page)
    setSelectedNode(node.id)
    setSelectedBranch('')
    setPanelTab('settings')
    setNodeError('')
    setBranchTabId(specOf(node)?.branches?.[0]?.id ?? '')
  }

  const handleInsert = (context: InsertContext) => {
    const same = showPalette && insertContext && insertKey(insertContext) === insertKey(context)
    setInsertContext(context)
    setShowPalette(!same)
  }

  const pickNode = (type: { type: FlowNodeType; label: string }) => {
    if (!insertContext) return
    if (type.type === 'start' && flow.nodes.some((node) => node.type === 'start')) {
      message.warning('每个流程只保留一个发起节点')
      return
    }
    const node: FlowNode = {
      id: uid('node'),
      type: type.type,
      name: type.label,
      actor: '',
      api: '',
      description: '',
      config: undefined as never,
    }
    if (insertContext.ownerId) {
      node.branchOwnerId = insertContext.ownerId
      node.branchId = insertContext.branchId
    }
    ensureConfig(node, page)
    if (type.type === 'condition' || type.type === 'parallel') initializeSplit(node)
    onChange((next) => {
      const at = insertContext.afterId
        ? next.nodes.findIndex((item) => item.id === insertContext.afterId) + 1
        : insertContext.ownerId
          ? next.nodes.findIndex((item) => item.id === insertContext.ownerId) + 1
          : 0
      next.nodes.splice(Math.max(0, at), 0, node)
      syncNodes(next.nodes)
      const inserted = next.nodes.find((item) => item.id === node.id)
      if (inserted) inserted.validationIssues = validateNode(inserted, page)
    })
    setShowPalette(false)
    setInsertContext(null)
    setSelectedNode(node.id)
    setSelectedBranch('')
    setPanelTab('settings')
    setNodeError('')
  }

  const addBranch = (nodeId: string) => {
    onChange((next) => {
      const node = next.nodes.find((item) => item.id === nodeId)
      const spec = node && specOf(node)
      if (!node || !spec) return
      const branch = {
        id: uid('branch'),
        name: `${node.type === 'condition' ? '条件分支 ' : '并行分支 '}${(spec.branches?.length || 0) + 1}`,
        isDefault: node.type === 'condition' ? false : undefined,
        condition: {
          mode: 'rules' as const,
          logic: 'all' as const,
          rules: [{ source: 'form' as const, field: '', operator: 'eq', valueType: 'text', value: '' }],
          formula: '',
          apiId: '',
          apiInput: [],
          apiField: '',
          apiOperator: 'eq',
          apiValue: '',
          apiValueType: 'text',
        },
        target: '',
      }
      if (!spec.branches) spec.branches = []
      if (node.type === 'condition') spec.branches.splice(spec.branches.length - 1, 0, branch)
      else spec.branches.push(branch)
      syncNodes(next.nodes)
    })
    setSelectedNode(nodeId)
    setSelectedBranch('')
  }

  const requestBranchDelete = (branchId: string) => {
    const node = flow.nodes.find((item) => item.id === selectedNode)
    const spec = node && specOf(node)
    const branch = spec?.branches?.find((item) => item.id === branchId)
    if (!branch || !spec || (spec.branches?.length || 0) <= 2 || branch.isDefault) {
      message.warning('至少保留两条分支，默认分支不可删除')
      return
    }
    setBranchDelete({ nodeId: selectedNode, branchId, name: branch.name })
  }

  const confirmBranchDelete = () => {
    if (!branchDelete) return
    const ids = branchNodesOf(flow.nodes, branchDelete.nodeId, branchDelete.branchId, true).map((node) => node.id)
    onChange((next) => {
      const node = next.nodes.find((item) => item.id === branchDelete.nodeId)
      const spec = node && specOf(node)
      if (!spec?.branches) return
      next.nodes = next.nodes.filter((item) => !ids.includes(item.id))
      spec.branches = spec.branches.filter((item) => item.id !== branchDelete.branchId)
      syncNodes(next.nodes)
    })
    setBranchDelete(null)
    message.success('分支已移除，分支内节点一并移除')
  }

  const removeNode = () => {
    const node = flow.nodes.find((item) => item.id === selectedNode)
    if (!node) return
    if (['start', 'end'].includes(node.type)) {
      message.warning('发起节点与系统终点不可删除')
      return
    }
    if (descendantsOf(flow.nodes, node.id).length) {
      message.warning('该节点的分支仍有后续节点，请先清空各分支再移除分支节点')
      return
    }
    if (
      flow.nodes.some(
        (item) =>
          item.id !== node.id &&
          !['condition', 'parallel'].includes(item.type) &&
          JSON.stringify(item.config || {}).includes(`"${node.id}"`),
      )
    ) {
      message.warning('该节点仍被分支或退回配置引用，请先调整引用')
      return
    }
    onChange((next) => {
      next.nodes = next.nodes.filter((item) => item.id !== node.id)
      syncNodes(next.nodes)
    })
    setSelectedNode('')
    message.success('节点已移除')
  }

  const saveNode = () => {
    const node = flow.nodes.find((item) => item.id === selectedNode)
    if (!node) return
    if (!node.name.trim()) {
      setNodeError('请填写节点名称')
      return
    }
    const issues = validateNode(node, page)
    setNodeError('')
    onChange((next) => {
      const target = next.nodes.find((item) => item.id === selectedNode)
      if (target) target.validationIssues = issues
      syncNodes(next.nodes)
    })
    onSaved?.()
    message.success(`节点已保存到应用草稿${issues.length ? `，还有 ${issues.length} 项待完善` : ''}`)
  }

  return (
    <>
      <section className="st-flow-workbench">
        <div className="st-flow-toolbar">
          {leading}
          {tag ?? <span className="tag is-light">{flow.independent ? '独立流程' : '流程页面默认流程'}</span>}
          <span className="st-flow-count">{nodeCount} 个节点</span>
          {actions}
        </div>
        <div className="st-flow-main">
          <div className="st-flow-canvas">
            <FlowCanvas
              segments={segments}
              selected={selectedNode}
              selectedBranch={selectedBranch}
              activeKey={insertContext ? insertKey(insertContext) : ''}
              showPalette={showPalette}
              nodeTypes={NODE_TYPES}
              hasStart={flow.nodes.some((node) => node.type === 'start')}
              onSelect={selectNode}
              onInsert={handleInsert}
              onPick={pickNode}
              onBranchSelect={({ node, branch }) => {
                selectNode(node)
                setSelectedBranch(branch.id)
                setBranchTabId(branch.id)
              }}
              onBranchAdd={(node) => {
                setSelectedNode(node.id)
                addBranch(node.id)
              }}
            />
          </div>
          <aside className="st-flow-panel" aria-label="节点配置">
            <div className="st-flow-panel-head">
              <strong>{selected?.name || '节点配置'}</strong>
              <span>配置实时记入应用草稿</span>
            </div>
            {selected ? (
              <>
                <FlowNodePanel
                  node={selected}
                  nodes={flow.nodes}
                  page={page}
                  tab={panelTab}
                  branchId={branchTabId}
                  onTabChange={setPanelTab}
                  onChange={(next) => {
                    onChange((draft) => {
                      draft.nodes = draft.nodes.map((item) => (item.id === next.id ? next : item))
                      syncNodes(draft.nodes)
                    })
                  }}
                  onBranchSelect={setBranchTabId}
                  onBranchAdd={() => addBranch(selected.id)}
                  onBranchDelete={requestBranchDelete}
                />
                {nodeError && (
                  <p className="st-model-error" role="alert">
                    {nodeError}
                  </p>
                )}
                <div className="st-flow-panel-actions">
                  {!['start', 'end'].includes(selected.type) && (
                    <Button type="button" variant="tertiary" tone="danger" onClick={removeNode}>
                      移除节点
                    </Button>
                  )}
                  <Button type="button" variant="primary" onClick={saveNode}>
                    保存节点草稿
                  </Button>
                </div>
              </>
            ) : (
              <Empty
                size="sm"
                illustration="search"
                title="未选择节点"
                description="选择流程节点，在这里配置办理规则；点击连线上的＋插入新节点。"
              />
            )}
          </aside>
        </div>
      </section>

      <Modal
        open={Boolean(branchDelete)}
        title="删除分支"
        size="sm"
        onClose={() => setBranchDelete(null)}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setBranchDelete(null)}>
              取消
            </Button>
            <Button type="button" variant="primary" tone="danger" onClick={confirmBranchDelete}>
              删除分支
            </Button>
          </>
        }
      >
        <p className="st-dialog-text">
          删除分支「{branchDelete?.name}」会同时移除该分支内的全部节点，确定继续？
        </p>
      </Modal>
    </>
  )
}
