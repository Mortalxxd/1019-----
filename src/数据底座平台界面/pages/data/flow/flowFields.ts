import type { FlowEdge, FlowNode } from '../../../data/types'

/** 计算节点输出字段：用于配置面板里的字段下拉与卡片「N 字段」 */
export function flowFields(nodes: FlowNode[], edges: FlowEdge[], nodeId: string, seen = new Set<string>()): string[] {
  if (seen.has(nodeId)) return []
  seen.add(nodeId)
  const node = nodes.find((n) => n.id === nodeId)
  if (!node) return []
  const cfg = node.config ?? {}
  const upstream = edges
    .filter((e) => e.to === nodeId)
    .flatMap((e) => flowFields(nodes, edges, e.from, seen))
  const unique = (list: string[]) => Array.from(new Set(list.filter(Boolean)))

  switch (node.type) {
    case 'source':
      return unique((cfg.fields as string[]) ?? [])
    case 'rename': {
      const mapping = (cfg.mapping as Array<{ from?: string; to?: string }>) ?? []
      const renamed = mapping.filter((m) => m.to).map((m) => String(m.to))
      if (cfg.mappingMode === 'preserve') {
        const remaining = upstream.filter((f) => !mapping.some((m) => m.from === f))
        return unique([...remaining, ...renamed])
      }
      return unique(renamed)
    }
    case 'unit':
      return unique([...upstream, String(cfg.output ?? '')])
    case 'calculate':
      return unique([...upstream, String(cfg.output ?? '')])
    case 'concat':
      return unique([
        ...upstream.filter((f) => !((cfg.fields as string[]) ?? []).includes(f)),
        String(cfg.output ?? ''),
      ])
    case 'aggregate':
      return unique([
        ...((cfg.group as string[]) ?? []),
        ...((cfg.measures as Array<{ output?: string }>) ?? []).map((m) => String(m.output ?? '')),
      ])
    case 'union':
      return unique(((cfg.columns as Array<{ name?: string }>) ?? []).map((c) => String(c.name ?? '')))
    case 'join': {
      const inputs = edges.filter((e) => e.to === nodeId)
      const left = inputs[0] ? flowFields(nodes, edges, inputs[0].from, new Set(seen)) : []
      const right = inputs[1] ? flowFields(nodes, edges, inputs[1].from, new Set(seen)) : []
      const rightNames = right.map((f) => (left.includes(f) ? `${f}_r` : f))
      return unique([...left, ...rightNames])
    }
    default:
      return upstream
  }
}

export function displayNodeName(node?: FlowNode) {
  if (!node) return ''
  return node.t || node.type
}

export function nextNodePosition(nodes: FlowNode[]) {
  if (!nodes.length) return { x: 40, y: 100 }
  const maxX = Math.max(...nodes.map((n) => n.x))
  return { x: Math.min(maxX + 270, 1180), y: 100 }
}
