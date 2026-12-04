import { useMemo, useState } from 'react'
import Icon from '../../../低代码平台/icons'
import { DataTable, Empty, Input, Modal, message, Select, Button } from '../../../components/ds'
import type { StudioPage } from '../../pageDesignData'
import {
  STUDIO_APIS,
  cloneFlows,
  ensureConfig,
  specOf,
  syncNodes,
  uid,
  validateNode,
  type FlowNode,
  type FlowNodeType,
  type FlowPageRef,
  type StudioFlow,
} from '../../flowDesignData'
import FlowWorkbench from './FlowWorkbench'

/**
 * 04 流程设计（原型 `pages.js` 的 PagesPanel `flowManagement` 分支）：
 * - 「流程管理」列表：流程名称/类型、表单来源、节点、触发与引用、操作；
 * - 「流程设计」工作台：画布 + 节点配置面板（原型 `FlowCanvasTree` + `FlowNodeConfigurator`）。
 */

export default function FlowModule({
  pages,
  flows,
  setFlows,
  onChange,
  onSaved,
}: {
  pages: StudioPage[]
  /** 流程草稿提到 DesignPage 持有：页面设计的「流程配置」标签共用同一份 */
  flows: StudioFlow[]
  setFlows: React.Dispatch<React.SetStateAction<StudioFlow[]>>
  onChange: () => void
  onSaved: () => void
}) {
  const pageRefs: FlowPageRef[] = useMemo(
    () => pages.map((page) => ({ id: page.id, name: page.name, type: page.type, fields: page.fields })),
    [pages],
  )
  const [activeFlowId, setActiveFlowId] = useState('')

  const [flowDialog, setFlowDialog] = useState(false)
  const [flowForm, setFlowForm] = useState<{ id: string; name: string; ownerPageId: string }>({
    id: '',
    name: '',
    ownerPageId: '',
  })
  const [flowError, setFlowError] = useState('')
  const [copyDialog, setCopyDialog] = useState(false)
  const [copyForm, setCopyForm] = useState({ flowId: '', name: '', ownerPageId: '' })
  const [copyError, setCopyError] = useState('')
  const [removeTarget, setRemoveTarget] = useState<StudioFlow | null>(null)

  const activeFlow = flows.find((flow) => flow.id === activeFlowId) ?? null
  const pageOf = (flow: StudioFlow) => pageRefs.find((page) => page.id === flow.ownerPageId)
  const flowPage = activeFlow ? pageOf(activeFlow) : undefined

  const formPages = pageRefs.filter((page) => page.type === 'form' || page.type === 'workflow')

  const nodeCount = (flow: StudioFlow) => flow.nodes.filter((node) => node.type !== 'end').length

  const patchFlow = (flowId: string, updater: (flow: StudioFlow) => void) => {
    setFlows((prev) =>
      prev.map((flow) => {
        if (flow.id !== flowId) return flow
        const next: StudioFlow = JSON.parse(JSON.stringify(flow))
        updater(next)
        return next
      }),
    )
  }

  const commit = () => {
    onChange()
  }

  /* --------------------------------------------------------- 流程增删改 */

  const openFlowDialog = (flow?: StudioFlow) => {
    setFlowError('')
    setFlowForm(
      flow
        ? { id: flow.id, name: flow.name, ownerPageId: flow.ownerPageId }
        : { id: '', name: '', ownerPageId: formPages[0]?.id ?? '' },
    )
    setFlowDialog(true)
  }

  const saveFlowDialog = () => {
    const name = flowForm.name.trim()
    if (!name || name.length > 50) {
      setFlowError('请填写 1 至 50 字的流程名称')
      return
    }
    if (flows.some((flow) => flow.id !== flowForm.id && flow.name === name)) {
      setFlowError('当前应用已存在同名流程，请使用不同名称')
      return
    }
    if (flowForm.id) {
      patchFlow(flowForm.id, (flow) => {
        flow.name = name
      })
      setFlowDialog(false)
      commit()
      message.success('流程名称已更新')
      return
    }
    const source = pageRefs.find((page) => page.id === flowForm.ownerPageId)
    if (!source) {
      setFlowError('请选择现有普通表单；请先从页面管理创建表单并配置字段')
      return
    }
    const startNode = (id: string, type: FlowNodeType, nodeName: string): FlowNode => {
      const node: FlowNode = { id, type, name: nodeName, config: undefined as never }
      ensureConfig(node, source)
      return node
    }
    const flow: StudioFlow = {
      id: uid('flow'),
      name,
      independent: true,
      ownerPageId: source.id,
      status: 'draft',
      nodes: [
        startNode(uid('start'), 'start', '发起流程'),
        startNode(uid('approval'), 'approval', '负责人审批'),
        startNode(uid('end'), 'end', '流程结束'),
      ],
    }
    syncNodes(flow.nodes)
    setFlows((prev) => [...prev, flow])
    setFlowDialog(false)
    openFlow(flow)
    commit()
    message.success('独立流程已记入应用草稿，请配置节点后保存草稿')
  }

  const openCopyDialog = (flow: StudioFlow) => {
    setCopyError('')
    setCopyForm({ flowId: flow.id, name: `${flow.name} 副本`.slice(0, 50), ownerPageId: flow.ownerPageId })
    setCopyDialog(true)
  }

  const saveCopyDialog = () => {
    const source = flows.find((flow) => flow.id === copyForm.flowId)
    if (!source) {
      setCopyError('原流程已不存在，请关闭后重新打开')
      return
    }
    const owner = pageRefs.find((page) => page.id === copyForm.ownerPageId)
    if (!owner) {
      setCopyError('请选择流程来源页面')
      return
    }
    const copy: StudioFlow = JSON.parse(JSON.stringify(source))
    copy.id = uid('flow')
    copy.name = copyForm.name.trim() || `${source.name} 副本`
    copy.independent = true
    copy.ownerPageId = owner.id
    copy.nodes = copy.nodes.map((node) => ({ ...node, id: uid('node'), branchOwnerId: node.branchOwnerId }))
    // 重排节点 id 引用：分支归属、分支 target、nextNodeId 一起换
    const idMap = new Map(source.nodes.map((node, index) => [node.id, copy.nodes[index].id]))
    copy.nodes = copy.nodes.map((node) => ({
      ...node,
      branchOwnerId: node.branchOwnerId ? idMap.get(node.branchOwnerId) : undefined,
      nextNodeId: node.nextNodeId ? idMap.get(node.nextNodeId) : undefined,
      config: {
        ...node.config,
        condition: node.config.condition
          ? {
              ...node.config.condition,
              branches: node.config.condition.branches?.map((item) => ({
                ...item,
                id: uid('branch'),
                target: item.target ? idMap.get(item.target) || '' : '',
              })),
              mergeTarget: node.config.condition.mergeTarget
                ? idMap.get(node.config.condition.mergeTarget) || ''
                : '',
            }
          : undefined,
        parallel: node.config.parallel
          ? {
              ...node.config.parallel,
              branches: node.config.parallel.branches?.map((item) => ({
                ...item,
                id: uid('branch'),
                target: item.target ? idMap.get(item.target) || '' : '',
              })),
              mergeTarget: node.config.parallel.mergeTarget ? idMap.get(node.config.parallel.mergeTarget) || '' : '',
            }
          : undefined,
      },
    }))
    const branchMap = new Map<string, string>()
    source.nodes.forEach((node, index) => {
      const from = specOf(node)
      const to = specOf(copy.nodes[index])
      ;(from?.branches || []).forEach((item, i) => {
        const target = to?.branches?.[i]
        if (target) branchMap.set(item.id, target.id)
      })
    })
    copy.nodes = copy.nodes.map((node) => ({
      ...node,
      branchId: node.branchId ? branchMap.get(node.branchId) || node.branchId : undefined,
    }))
    syncNodes(copy.nodes)
    setFlows((prev) => [...prev, copy])
    setCopyDialog(false)
    openFlow(copy)
    commit()
    message.success('流程已复制为独立草稿；原流程及按钮绑定保持原样')
  }

  const requestRemove = (flow: StudioFlow) => {
    if (!flow.independent) {
      message.warning('流程页面的默认流程须在对应页面中维护')
      return
    }
    if (flowUses(flow).length) {
      message.warning(`流程仍被引用：${flowUses(flow).join('、')}。请先解除对应按钮或事件引用。`)
      return
    }
    setRemoveTarget(flow)
  }

  const confirmRemove = () => {
    if (!removeTarget) return
    setFlows((prev) => prev.filter((flow) => flow.id !== removeTarget.id))
    if (activeFlowId === removeTarget.id) closeFlow()
    setRemoveTarget(null)
    commit()
    message.success('独立流程已从草稿移除；已发布版本及历史实例保留')
  }

  /** 原型 flowUses：目前只有流程页面的默认提交绑定，独立流程没有按钮引用 */
  const flowUses = (flow: StudioFlow) =>
    flow.independent ? [] : [`${pageOf(flow)?.name ?? '来源页面'} 默认提交`]

  /* ------------------------------------------------------------- 工作台 */

  const openFlow = (flow: StudioFlow) => setActiveFlowId(flow.id)

  const closeFlow = () => setActiveFlowId('')

  /** 工作台就地改流程：深拷贝后写回，避免直接改到 state 里的对象 */
  const changeFlow = (flowId: string) => (updater: (flow: StudioFlow) => void) => {
    setFlows((prev) =>
      prev.map((flow) => {
        if (flow.id !== flowId) return flow
        const next: StudioFlow = JSON.parse(JSON.stringify(flow))
        updater(next)
        return next
      }),
    )
    commit()
  }

  const checkFlow = () => {
    if (!activeFlow) return
    const issues = activeFlow.nodes.flatMap((node) =>
      validateNode(node, pageOf(activeFlow) ?? pageRefs[0]).map((issue) => `${node.name}：${issue}`),
    )
    if (issues.length) {
      message.warning(`流程仍有 ${issues.length} 项待完善：${issues[0]}`)
      return
    }
    message.success('流程结构检查通过，可保存草稿后在应用发布中测试')
  }

  /* ------------------------------------------------------------- 渲染 */

  if (activeFlow && flowPage) {
    return (
      <>
        <FlowWorkbench
          key={activeFlow.id}
          flow={activeFlow}
          page={flowPage}
          onChange={changeFlow(activeFlow.id)}
          onSaved={onSaved}
          leading={
            <>
              <Button type="button" variant="text" onClick={closeFlow}>
                ‹ 流程管理
              </Button>
              <strong>{flowPage.name}</strong>
            </>
          }
          actions={
            <Button type="button" variant="tertiary" size="small" onClick={checkFlow}>
              流程检查
            </Button>
          }
        />

        <FlowDialogs
          flowDialog={flowDialog}
          flowForm={flowForm}
          flowError={flowError}
          formPages={formPages}
          editing={Boolean(flowForm.id)}
          onFlowForm={setFlowForm}
          onCloseFlowDialog={() => setFlowDialog(false)}
          onSaveFlow={saveFlowDialog}
          copyDialog={copyDialog}
          copyForm={copyForm}
          copyError={copyError}
          onCopyForm={setCopyForm}
          onCloseCopyDialog={() => setCopyDialog(false)}
          onSaveCopy={saveCopyDialog}
          removeTarget={removeTarget}
          onCloseRemove={() => setRemoveTarget(null)}
          onConfirmRemove={confirmRemove}
        />
      </>
    )
  }

  return (
    <>
      <section className="st-flow-library">
        <header className="st-flow-library-head">
          <div>
            <h2>流程管理</h2>
            <p>维护独立流程或流程页面的默认流程；测试、发布后用于新实例。</p>
          </div>
          <div className="st-flow-library-actions">
            <Button type="button" variant="tertiary" onClick={() => message.info('请在「页面管理」页签中切换')}>
              返回页面管理
            </Button>
            <Button type="button" variant="primary" onClick={() => openFlowDialog()}>
              <Icon name="plus" size={14} /> 新建流程
            </Button>
            <Button
              type="button"
              variant="tertiary"
              onClick={() => message.info('新建流程页面请在「页面管理」页签中创建并选择流程页面类型')}
            >
              新建流程页面
            </Button>
          </div>
        </header>

        <DataTable
          columns={[
            {
              key: 'name',
              title: '流程名称 / 类型',
              width: 240,
              ellipsis: false,
              render: (flow) => (
                <span className="ds-cell-stack">
                  <strong>{flow.name}</strong>
                  <small className="st-model-cell-note">{flow.independent ? '独立流程' : '流程页面默认流程'}</small>
                </span>
              ),
            },
            {
              key: 'source',
              title: '表单来源',
              width: 200,
              render: (flow) => pageOf(flow)?.name ?? '来源页面已失效',
            },
            { key: 'nodes', title: '节点', width: 80, kind: 'stat', render: (flow) => nodeCount(flow) },
            {
              key: 'uses',
              title: '触发与引用',
              width: 280,
              ellipsis: false,
              render: (flow) => (
                <div className="ds-cell-stack">
                  {flow.independent ? (
                    flowUses(flow).length ? (
                      <div className="st-flow-uses">
                        {flowUses(flow).map((item) => (
                          <span key={item} className="st-flow-use">
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="st-flow-use is-muted">尚未绑定按钮；请到来源表单配置按钮点击事件。</span>
                    )
                  ) : (
                    <span className="st-flow-use">默认提交 · {pageOf(flow)?.name}</span>
                  )}
                </div>
              ),
            },
            {
              key: 'actions',
              title: '操作',
              width: 240,
              ellipsis: false,
              render: (flow) => (
                <span className="ds-table-actions">
                  <Button type="button" variant="text" size="small" disabled={!flow.ownerPageId} onClick={() => openFlow(flow)}>
                    设计流程
                  </Button>
                  <Button type="button" variant="text" size="small" onClick={() => openCopyDialog(flow)}>
                    复制流程
                  </Button>
                  {flow.independent && (
                    <Button type="button" variant="text" size="small" onClick={() => openFlowDialog(flow)}>
                      改名
                    </Button>
                  )}
                  {flow.independent && (
                    <Button type="button" variant="text" size="small" tone="danger" onClick={() => requestRemove(flow)}>
                      移除
                    </Button>
                  )}
                </span>
              ),
            },
          ]}
          rows={flows}
          rowKey={(flow) => flow.id}
          empty={
            <Empty size="sm" title="尚未配置流程" description="新建独立流程并选择现有普通表单作为来源。" />
          }
        />
      </section>

      <FlowDialogs
        flowDialog={flowDialog}
        flowForm={flowForm}
        flowError={flowError}
        formPages={formPages}
        editing={Boolean(flowForm.id)}
        onFlowForm={setFlowForm}
        onCloseFlowDialog={() => setFlowDialog(false)}
        onSaveFlow={saveFlowDialog}
        copyDialog={copyDialog}
        copyForm={copyForm}
        copyError={copyError}
        onCopyForm={setCopyForm}
        onCloseCopyDialog={() => setCopyDialog(false)}
        onSaveCopy={saveCopyDialog}
        removeTarget={removeTarget}
        onCloseRemove={() => setRemoveTarget(null)}
        onConfirmRemove={confirmRemove}
      />
    </>
  )
}

/* --------------------------------------------------------------- 弹窗组 */

function FlowDialogs({
  flowDialog,
  flowForm,
  flowError,
  formPages,
  editing,
  onFlowForm,
  onCloseFlowDialog,
  onSaveFlow,
  copyDialog,
  copyForm,
  copyError,
  onCopyForm,
  onCloseCopyDialog,
  onSaveCopy,
  removeTarget,
  onCloseRemove,
  onConfirmRemove,
}: {
  flowDialog: boolean
  flowForm: { id: string; name: string; ownerPageId: string }
  flowError: string
  formPages: FlowPageRef[]
  editing: boolean
  onFlowForm: (next: { id: string; name: string; ownerPageId: string }) => void
  onCloseFlowDialog: () => void
  onSaveFlow: () => void
  copyDialog: boolean
  copyForm: { flowId: string; name: string; ownerPageId: string }
  copyError: string
  onCopyForm: (next: { flowId: string; name: string; ownerPageId: string }) => void
  onCloseCopyDialog: () => void
  onSaveCopy: () => void
  removeTarget: StudioFlow | null
  onCloseRemove: () => void
  onConfirmRemove: () => void
}) {
  return (
    <>
      <Modal
        open={flowDialog}
        title={editing ? '流程改名' : '新建流程'}
        size="md"
        maskClosable={false}
        onClose={onCloseFlowDialog}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={onCloseFlowDialog}>
              取消
            </Button>
            <Button type="button" variant="primary" onClick={onSaveFlow}>
              保存
            </Button>
          </>
        }
      >
        <div className="st-model-form">
          <label className="st-field is-span">
            <span className="st-field-label is-required">流程名称</span>
            <Input
              maxLength={50}
              placeholder="例如：入职审批流程"
              value={flowForm.name}
              onChange={(nextValue) => onFlowForm({ ...flowForm, name: nextValue })}
            />
          </label>
          {!editing && (
            <label className="st-field is-span">
              <span className="st-field-label is-required">表单来源</span>
              <Select value={flowForm.ownerPageId} onChange={(nextValue) => onFlowForm({ ...flowForm, ownerPageId: nextValue })} options={[{ label: '请选择现有普通表单', value: '' }, ...formPages.map((page) => ({ label: page.name, value: page.id }))]} />
            </label>
          )}
          <p className="st-dialog-note is-span">
            {editing
              ? '改名只影响草稿中的流程名称，已发布版本保持原样。'
              : '独立流程复用来源表单的字段与权限，发布后可被按钮点击事件引用。'}
          </p>
          {flowError && (
            <p className="st-model-error is-span" role="alert">
              {flowError}
            </p>
          )}
        </div>
      </Modal>

      <Modal
        open={copyDialog}
        title="复制流程"
        size="md"
        maskClosable={false}
        onClose={onCloseCopyDialog}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={onCloseCopyDialog}>
              取消
            </Button>
            <Button type="button" variant="primary" onClick={onSaveCopy}>
              复制
            </Button>
          </>
        }
      >
        <div className="st-model-form">
          <label className="st-field is-span">
            <span className="st-field-label is-required">新流程名称</span>
            <Input
              maxLength={50}
              value={copyForm.name}
              onChange={(nextValue) => onCopyForm({ ...copyForm, name: nextValue })}
            />
          </label>
          <label className="st-field is-span">
            <span className="st-field-label is-required">表单来源</span>
            <Select value={copyForm.ownerPageId} onChange={(nextValue) => onCopyForm({ ...copyForm, ownerPageId: nextValue })} options={[{ label: '请选择流程来源页面', value: '' }, ...formPages.map((page) => ({ label: page.name, value: page.id }))]} />
          </label>
          <p className="st-dialog-note is-span">
            复制后独立调整，原流程与按钮绑定保持原样；节点、分支与条件一并复制。
          </p>
          {copyError && (
            <p className="st-model-error is-span" role="alert">
              {copyError}
            </p>
          )}
        </div>
      </Modal>

      <Modal
        open={Boolean(removeTarget)}
        title="移除独立流程"
        size="sm"
        onClose={onCloseRemove}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={onCloseRemove}>
              取消
            </Button>
            <Button type="button" variant="primary" tone="danger" onClick={onConfirmRemove}>
              移除
            </Button>
          </>
        }
      >
        <p className="st-dialog-text">
          确认从草稿移除「{removeTarget?.name}」？已发布版本及历史实例保留，按钮与事件引用需先解除。
        </p>
      </Modal>
    </>
  )
}

/** 供规范/调试使用：当前应用的 API */
export const __flowDebug = { STUDIO_APIS }
