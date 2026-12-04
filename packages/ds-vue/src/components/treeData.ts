/** 树节点数据结构（Tree / TreeSelect 共用） */
export interface TreeNodeAction {
  icon: string
  label: string
  onClick: () => void
  tone?: 'primary' | 'danger'
}

export interface TreeNodeData {
  key: string
  label: string
  children?: TreeNodeData[]
  disabled?: boolean
  /** 行尾附加内容，如数量、状态 */
  extra?: string
  icon?: string
  /** 分组头：无展开箭头、不可选中、始终展开子项 */
  group?: boolean
  selectable?: boolean
  /** 悬停出现的行内操作；每次点击只触发自己，不会连带选中 */
  actions?: TreeNodeAction[]
}

export function collectExpandableKeys(nodes: TreeNodeData[], out: string[] = []): string[] {
  nodes.forEach((node) => {
    if (node.children?.length) {
      out.push(node.key)
      collectExpandableKeys(node.children, out)
    }
  })
  return out
}

export function flattenTree(nodes: TreeNodeData[]): TreeNodeData[] {
  return nodes.flatMap((node) => [node, ...(node.children ? flattenTree(node.children) : [])])
}

export function findTreeNode(nodes: TreeNodeData[], key: string): TreeNodeData | undefined {
  for (const node of nodes) {
    if (node.key === key) return node
    const hit = node.children ? findTreeNode(node.children, key) : undefined
    if (hit) return hit
  }
  return undefined
}
