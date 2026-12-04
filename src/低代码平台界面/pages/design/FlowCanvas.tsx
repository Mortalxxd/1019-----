import Icon from '../../../低代码平台/icons'
import { Button } from '../../../components/ds'
import { NODE_TYPE_LABEL, type FlowBranch, type FlowNode, type FlowNodeType, type FlowSegment } from '../../flowDesignData'

/**
 * 流程画布（原型 `window.LCFlowCanvasTree` + `FlowInsert`）：
 * 纵向链式节点 + 条件/并行分支列 + 连线上的「＋」插入面板。
 * 递归渲染，分支内的节点通过 branchOwnerId/branchId 归属到父节点。
 *
 * 卡片口径参考流程编排类产品：一头一身的「色头卡」——
 * 头部按节点类型上色（审批蓝 / 执行青 / 抄送紫 / 通知橙 / 接口靛 / 分支浅橙），
 * 身体放办理人与补充说明；发起与结束是不分头的浅灰通栏条。
 */

export interface InsertContext {
  ownerId: string
  branchId: string
  afterId: string
  label: string
  key: string
}

export const insertKey = (context: InsertContext) =>
  [context.ownerId || 'root', context.branchId || '', context.afterId || 'head'].join(':')

interface CanvasProps {
  segments: FlowSegment[]
  selected: string
  selectedBranch: string
  activeKey: string
  showPalette: boolean
  nodeTypes: { type: FlowNodeType; label: string; icon: string; category?: string }[]
  hasStart: boolean
  ownerId?: string
  branchId?: string
  readonly?: boolean
  onSelect: (node: FlowNode) => void
  onInsert: (context: InsertContext) => void
  onPick: (type: { type: FlowNodeType; label: string }) => void
  onBranchSelect: (payload: { node: FlowNode; branch: { id: string } }) => void
  onBranchAdd: (node: FlowNode) => void
}

const OPERATOR_LABEL: Record<string, string> = {
  eq: '等于',
  ne: '不等于',
  in: '等于任意一个',
  notin: '不等于任意一个',
  gt: '大于',
  gte: '大于等于',
  lt: '小于',
  lte: '小于等于',
  contains: '包含',
  belongs: '属于部门及下级',
  notbelongs: '不属于部门及下级',
}

/** 分支条件的一句话摘要：写不下就截断，完整条件去右侧面板看 */
function branchSummary(branch: FlowBranch): string {
  if (branch.isDefault) return '其他条件均不满足时进入'
  const condition = branch.condition
  if (!condition) return '点击配置条件'
  if (condition.mode === 'all') return '所有数据进入'
  if (condition.mode === 'formula') return condition.formula ? `公式：${condition.formula}` : '未填写公式'
  if (condition.mode === 'api') return condition.apiId ? '按接口返回值判定' : '未选择接口'
  const rules = condition.rules.filter((rule) => rule.field || rule.value)
  if (!rules.length) return '点击配置条件'
  const joiner = condition.logic === 'any' ? ' 或 ' : ' 且 '
  return rules
    .slice(0, 2)
    .map((rule) => `${rule.field || '未选字段'} ${OPERATOR_LABEL[rule.operator] ?? rule.operator} ${rule.value || '…'}`)
    .join(joiner)
}

function InsertPoint({
  context,
  activeKey,
  showPalette,
  nodeTypes,
  hasStart,
  onInsert,
  onPick,
}: {
  context: InsertContext
  activeKey: string
  showPalette: boolean
  nodeTypes: { type: FlowNodeType; label: string; icon: string }[]
  hasStart: boolean
  onInsert: (context: InsertContext) => void
  onPick: (type: { type: FlowNodeType; label: string }) => void
}) {
  const open = showPalette && activeKey === insertKey(context)
  return (
    <div className="st-flow-insert">
      <button type="button" aria-label={context.label} title={context.label} onClick={() => onInsert(context)}>
        <Icon name="plus" size={12} />
      </button>
      {open && (
        <div className="st-flow-palette">
          {nodeTypes.map((item) => (
            <button
              key={item.type}
              type="button"
              disabled={item.type === 'start' && hasStart}
              onClick={() => onPick(item)}
            >
              <Icon name={item.icon} size={14} />
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function FlowCanvas(props: CanvasProps) {
  const {
    segments,
    selected,
    selectedBranch,
    activeKey,
    showPalette,
    nodeTypes,
    hasStart,
    ownerId = '',
    branchId = '',
    readonly,
    onSelect,
    onInsert,
    onPick,
    onBranchSelect,
    onBranchAdd,
  } = props

  const iconOf = (type: FlowNodeType) => nodeTypes.find((item) => item.type === type)?.icon ?? 'flow'

  return (
    <div className="st-flow-tree">
      {segments.map((segment) => {
        const node = segment.node
        const isEnd = node.type === 'end'
        const isTerminal = isEnd || node.type === 'start'
        const active = selected === node.id && !selectedBranch
        const pending = Boolean(node.validationIssues && node.validationIssues.length > 0)
        return (
          <div className="st-flow-segment" key={node.id}>
            {isTerminal ? (
              <button
                type="button"
                className={`st-flow-terminal is-${node.type}${active ? ' is-selected' : ''}`}
                onClick={() => onSelect(node)}
              >
                <Icon name={isEnd ? 'flag' : 'play'} size={14} />
                <b>{node.name}</b>
                <em>{NODE_TYPE_LABEL[node.type]}</em>
              </button>
            ) : (
              <button
                type="button"
                className={`st-flow-node is-${node.type}${active ? ' is-selected' : ''}`}
                onClick={() => onSelect(node)}
              >
                <span className="st-flow-node-top">
                  <Icon name={iconOf(node.type)} size={14} />
                  <b>{node.name}</b>
                  {pending && <i className="st-flow-node-flag">待完善</i>}
                  <em className="st-flow-node-kind">{NODE_TYPE_LABEL[node.type]}</em>
                </span>
                <span className="st-flow-node-body">
                  <span className="st-flow-node-desc">
                    {node.actor || node.config?.description || '点击配置办理人'}
                  </span>
                  {segment.branches.length > 0 && (
                    <span className="st-flow-node-meta">{segment.branches.length} 条分支</span>
                  )}
                </span>
              </button>
            )}

            {segment.branches.length > 0 && (
              <>
                {!readonly && (
                  <div className="st-flow-split-controls">
                    <Button type="button" variant="text" onClick={() => onBranchAdd(node)}>
                      <Icon name="plus" size={14} />增加分支
                    </Button>
                  </div>
                )}
                <div className="st-flow-split">
                  {segment.branches.map((branch, index) => (
                    <section className="st-flow-branch" key={branch.id}>
                      <button
                        type="button"
                        className={`st-flow-branch-label${active && selectedBranch === branch.id ? ' is-selected' : ''}`}
                        onClick={() => onBranchSelect({ node, branch })}
                      >
                        <span className="st-flow-branch-top">
                          <Icon name={branch.isDefault ? 'flag-2' : 'branch'} size={14} />
                          <b>{node.type === 'parallel' ? '并行分支' : '判断条件'}</b>
                          <i className={`st-flow-branch-rank${branch.isDefault ? ' is-default' : ''}`}>
                            {branch.isDefault ? '默认' : `优先 ${index + 1}`}
                          </i>
                        </span>
                        <span className="st-flow-branch-body">{branchSummary(branch)}</span>
                      </button>
                      {!readonly && (
                        <InsertPoint
                          context={{
                            ownerId: node.id,
                            branchId: branch.id,
                            afterId: '',
                            label: `在${branch.name}中添加节点`,
                            key: '',
                          }}
                          activeKey={activeKey}
                          showPalette={showPalette}
                          nodeTypes={nodeTypes}
                          hasStart={hasStart}
                          onInsert={onInsert}
                          onPick={onPick}
                        />
                      )}
                      <FlowCanvas
                        {...props}
                        ownerId={node.id}
                        branchId={branch.id}
                        segments={branch.items}
                      />
                    </section>
                  ))}
                </div>
                <div className="st-flow-merge">
                  <Icon name="arrows-join-2" size={14} />
                  分支汇合 · 继续后续节点
                </div>
              </>
            )}

            {!readonly && !isEnd && (
              <InsertPoint
                context={{
                  ownerId,
                  branchId,
                  afterId: node.id,
                  label: segment.branches.length ? '在分支汇合后添加节点' : `在${node.name}后添加节点`,
                  key: '',
                }}
                activeKey={activeKey}
                showPalette={showPalette}
                nodeTypes={nodeTypes}
                hasStart={hasStart}
                onInsert={onInsert}
                onPick={onPick}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
