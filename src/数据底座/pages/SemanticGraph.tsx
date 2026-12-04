import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import Icon from '../../icons'
import { RELATION_VERIFY } from '../seedCatalog'
import type { DatasetTable, OntologyObject, OntologyRelation } from '../types'

export type GraphTone = 'blue' | 'green' | 'purple' | 'amber' | 'red' | 'cyan'

export interface GraphNodeSpec {
  id: string
  title: string
  meta: string
  badge?: string
  tone: GraphTone
}

export interface GraphEdgeSpec {
  id: string
  from: string
  to: string
  label: string
  fullLabel?: string
  detail: string
  weak: boolean
}

export interface GraphGroupSpec {
  id: string
  title: string
  ids: string[]
}

const CARD_W = 176
const CARD_H = 62
const GROUP_PAD = 12
const GROUP_TITLE = 22
const COL_GAP = 120
const ROW_GAP = 16
const ZOOM_MIN = 0.45
const ZOOM_MAX = 1.8

type Point = { x: number; y: number }

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function clip(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

function layoutColumns(columns: string[][], wrapWidth: number): Record<string, Point> {
  const positions: Record<string, Point> = {}
  const blockW = CARD_W + GROUP_PAD * 2
  let x = 0
  let y = 0
  let shelfH = 0
  columns.forEach((ids) => {
    if (x > 0 && x + blockW > wrapWidth) {
      x = 0
      y += shelfH + 44
      shelfH = 0
    }
    ids.forEach((id, rowIndex) => {
      positions[id] = {
        x: x + GROUP_PAD,
        y: y + GROUP_TITLE + GROUP_PAD + rowIndex * (CARD_H + ROW_GAP),
      }
    })
    shelfH = Math.max(shelfH, GROUP_TITLE + GROUP_PAD * 2 + ids.length * CARD_H + (ids.length - 1) * ROW_GAP)
    x += blockW + COL_GAP
  })
  return positions
}

function groupRect(ids: string[], positions: Record<string, Point>) {
  const points = ids.map((id) => positions[id]).filter(Boolean)
  if (!points.length) return null
  const minX = Math.min(...points.map((point) => point.x))
  const minY = Math.min(...points.map((point) => point.y))
  const maxX = Math.max(...points.map((point) => point.x)) + CARD_W
  const maxY = Math.max(...points.map((point) => point.y)) + CARD_H
  return {
    x: minX - GROUP_PAD,
    y: minY - GROUP_TITLE - GROUP_PAD,
    width: maxX - minX + GROUP_PAD * 2,
    height: maxY - minY + GROUP_TITLE + GROUP_PAD * 2,
  }
}

function anchor(from: Point, to: Point): { x1: number; y1: number; x2: number; y2: number; c1x: number; c1y: number; c2x: number; c2y: number } {
  const ax = from.x + CARD_W / 2
  const ay = from.y + CARD_H / 2
  const bx = to.x + CARD_W / 2
  const by = to.y + CARD_H / 2
  const horizontal = Math.abs(bx - ax) >= Math.abs(by - ay)
  if (horizontal) {
    const dir = bx >= ax ? 1 : -1
    return {
      x1: from.x + (dir > 0 ? CARD_W : 0),
      y1: ay,
      x2: to.x + (dir > 0 ? 0 : CARD_W),
      y2: by,
      c1x: from.x + (dir > 0 ? CARD_W : 0) + dir * 48,
      c1y: ay,
      c2x: to.x + (dir > 0 ? 0 : CARD_W) - dir * 48,
      c2y: by,
    }
  }
  const dir = by >= ay ? 1 : -1
  return {
    x1: ax,
    y1: from.y + (dir > 0 ? CARD_H : 0),
    x2: bx,
    y2: to.y + (dir > 0 ? 0 : CARD_H),
    c1x: ax,
    c1y: from.y + (dir > 0 ? CARD_H : 0) + dir * 44,
    c2x: bx,
    c2y: to.y + (dir > 0 ? 0 : CARD_H) - dir * 44,
  }
}

interface BoardProps {
  nodes: GraphNodeSpec[]
  edges: GraphEdgeSpec[]
  groups: GraphGroupSpec[]
  columns: string[][]
  selectedId: string
  onSelect: (id: string) => void
  searchPlaceholder: string
  legend: Array<{ tone: GraphTone; label: string }>
  alwaysLabel: boolean
  hint: string
  wrapWidth: number
  height: number
}

function GraphBoard({ nodes, edges, groups, columns, selectedId, onSelect, searchPlaceholder, legend, alwaysLabel, hint, wrapWidth, height }: BoardProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [positions, setPositions] = useState<Record<string, Point>>(() => layoutColumns(columns, wrapWidth))
  const [view, setView] = useState({ x: 0, y: 0, k: 1 })
  const [hoverId, setHoverId] = useState('')
  const [edgeFocus, setEdgeFocus] = useState('')
  const [query, setQuery] = useState('')
  const dragRef = useRef<null | { id: string; startX: number; startY: number; origin: Point; moved: boolean }>(null)
  const panRef = useRef<null | { startX: number; startY: number; origin: Point }>(null)
  const userAdjusted = useRef(false)

  const nodeMap = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes])
  const adjacency = useMemo(() => {
    const map = new Map<string, Set<string>>()
    nodes.forEach((node) => map.set(node.id, new Set()))
    edges.forEach((edge) => {
      map.get(edge.from)?.add(edge.to)
      map.get(edge.to)?.add(edge.from)
    })
    return map
  }, [nodes, edges])

  const activeId = hoverId || selectedId
  const activeEdge = edgeFocus || edges.find((edge) => edge.from === selectedId || edge.to === selectedId)?.id || ''

  const signature = `${nodes.map((node) => node.id).join('|')}#${groups.map((group) => `${group.id}:${group.ids.join(',')}`).join('|')}`

  const fit = () => {
    const stage = stageRef.current
    if (!stage || !nodes.length) return
    userAdjusted.current = false
    const points = columns.flat().map((id) => positions[id]).filter(Boolean)
    if (!points.length) return
    const minX = Math.min(...points.map((point) => point.x)) - GROUP_PAD - 8
    const minY = Math.min(...points.map((point) => point.y)) - GROUP_TITLE - GROUP_PAD
    const maxX = Math.max(...points.map((point) => point.x)) + CARD_W + GROUP_PAD + 8
    const maxY = Math.max(...points.map((point) => point.y)) + CARD_H + GROUP_PAD
    const width = maxX - minX
    const height = maxY - minY
    const k = clamp(Math.min((stage.clientWidth - 24) / width, (stage.clientHeight - 24) / height, 1), 0.65, 1)
    setView({
      x: (stage.clientWidth - width * k) / 2 - minX * k,
      y: (stage.clientHeight - height * k) / 2 - minY * k,
      k,
    })
  }

  useEffect(() => {
    setPositions(layoutColumns(columns, wrapWidth))
    setEdgeFocus('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])

  useEffect(() => {
    fit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let lastWidth = 0
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0
      if (Math.abs(width - lastWidth) < 8) return
      lastWidth = width
      if (!userAdjusted.current) fit()
    })
    observer.observe(stage)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      userAdjusted.current = true
      const rect = stage.getBoundingClientRect()
      const px = event.clientX - rect.left
      const py = event.clientY - rect.top
      setView((current) => {
        const k = clamp(current.k * (event.deltaY < 0 ? 1.12 : 1 / 1.12), ZOOM_MIN, ZOOM_MAX)
        return { k, x: px - ((px - current.x) * k) / current.k, y: py - ((py - current.y) * k) / current.k }
      })
    }
    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => stage.removeEventListener('wheel', onWheel)
  }, [])

  const zoomBy = (factor: number) => {
    const stage = stageRef.current
    if (!stage) return
    userAdjusted.current = true
    const px = stage.clientWidth / 2
    const py = stage.clientHeight / 2
    setView((current) => {
      const k = clamp(current.k * factor, ZOOM_MIN, ZOOM_MAX)
      return { k, x: px - ((px - current.x) * k) / current.k, y: py - ((py - current.y) * k) / current.k }
    })
  }

  const focusNode = (id: string) => {
    const stage = stageRef.current
    const point = positions[id]
    if (!stage || !point) return
    const k = 1
    setView({ k, x: stage.clientWidth / 2 - (point.x + CARD_W / 2) * k, y: stage.clientHeight / 2 - (point.y + CARD_H / 2) * k })
  }

  const onStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const target = event.target as Element
    if (target.closest('[data-graph-node]') || target.closest('[data-graph-edge]')) return
    panRef.current = { startX: event.clientX, startY: event.clientY, origin: { x: view.x, y: view.y } }
    userAdjusted.current = true
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      /* 指针已在别处释放，忽略 */
    }
  }

  const onStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (drag) {
      const dx = (event.clientX - drag.startX) / view.k
      const dy = (event.clientY - drag.startY) / view.k
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 3) return
      drag.moved = true
      userAdjusted.current = true
      setPositions((current) => ({ ...current, [drag.id]: { x: Math.max(0, drag.origin.x + dx), y: Math.max(0, drag.origin.y + dy) } }))
      return
    }
    const pan = panRef.current
    if (!pan) return
    setView((current) => ({ ...current, x: pan.origin.x + (event.clientX - pan.startX), y: pan.origin.y + (event.clientY - pan.startY) }))
  }

  const onStagePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (drag) {
      if (!drag.moved) onSelect(drag.id)
      dragRef.current = null
    }
    if (panRef.current) panRef.current = null
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      /* 指针捕获已失效，忽略 */
    }
  }

  const onNodeKeyDown = (event: ReactKeyboardEvent<SVGGElement>, id: string) => {
    const delta = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[event.key as 'ArrowLeft']
    if (!delta) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onSelect(id)
      }
      return
    }
    event.preventDefault()
    setPositions((current) => {
      const point = current[id]
      if (!point) return current
      return { ...current, [id]: { x: Math.max(0, point.x + delta[0]), y: Math.max(0, point.y + delta[1]) } }
    })
  }

  const matches = query.trim()
    ? nodes.filter((node) => node.title.includes(query.trim()) || node.meta.includes(query.trim())).slice(0, 6)
    : []
  const focusEdge = edges.find((edge) => edge.id === activeEdge)

  return (
    <div className="db-graph-shell">
      <div className="db-graph-tools">
        <div className="db-graph-search">
          <Icon name="search" size={14} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder} />
          {matches.length > 0 && (
            <ul className="db-graph-matches">
              {matches.map((node) => (
                <li key={node.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(node.id)
                      focusNode(node.id)
                      setQuery('')
                    }}
                  >
                    <span>{node.title}</span>
                    <small>{node.meta}</small>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="db-graph-zoom">
          <button type="button" onClick={() => zoomBy(1 / 1.2)} aria-label="缩小"><Icon name="minus" size={14} /></button>
          <span aria-live="polite">{Math.round(view.k * 100)}%</span>
          <button type="button" onClick={() => zoomBy(1.2)} aria-label="放大"><Icon name="zoom-in" size={14} /></button>
          <button type="button" onClick={fit} aria-label="适应画布"><Icon name="target" size={14} /></button>
          <button
            type="button"
            aria-label="重置布局"
            onClick={() => {
              setPositions(layoutColumns(columns, wrapWidth))
              setEdgeFocus('')
              window.setTimeout(fit, 0)
            }}
          >
            <Icon name="refresh" size={14} />
          </button>
        </div>
      </div>

      <div
        className="db-graph-stage"
        ref={stageRef}
        style={{ height }}
        onPointerDown={onStagePointerDown}
        onPointerMove={onStagePointerMove}
        onPointerUp={onStagePointerUp}
        onPointerCancel={onStagePointerUp}
      >
        <svg className="db-graph-svg" role="img" aria-label="关系图">
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            {groups.map((group) => {
              const rect = groupRect(group.ids, positions)
              if (!rect) return null
              const tone = nodeMap.get(group.ids[0])?.tone ?? 'blue'
              return (
                <g key={group.id} className={`db-graph-group is-${tone}`} pointerEvents="none">
                  <rect x={rect.x} y={rect.y} width={rect.width} height={rect.height} rx={12} />
                  <text x={rect.x + 14} y={rect.y + 20}>{group.title}</text>
                </g>
              )
            })}

            {edges.map((edge) => {
              const from = positions[edge.from]
              const to = positions[edge.to]
              if (!from || !to) return null
              const path = anchor(from, to)
              const related = !activeId || edge.from === activeId || edge.to === activeId
              const focused = activeEdge === edge.id
              return (
                <g
                  key={edge.id}
                  data-graph-edge={edge.id}
                  className={`db-graph-edge${edge.weak ? ' is-weak' : ''}${focused ? ' is-focus' : ''}${related ? '' : ' is-dim'}`}
                  onPointerEnter={() => setEdgeFocus(edge.id)}
                  onPointerLeave={() => setEdgeFocus('')}
                >
                  <path
                    className="db-graph-edge-hit"
                    d={`M${path.x1},${path.y1} C${path.c1x},${path.c1y} ${path.c2x},${path.c2y} ${path.x2},${path.y2}`}
                  />
                  <path
                    className="db-graph-edge-line"
                    d={`M${path.x1},${path.y1} C${path.c1x},${path.c1y} ${path.c2x},${path.c2y} ${path.x2},${path.y2}`}
                  />
                </g>
              )
            })}

            {nodes.map((node) => {
              const point = positions[node.id]
              if (!point) return null
              const neighbors = adjacency.get(node.id) ?? new Set<string>()
              const dim = activeId !== '' && activeId !== node.id && !neighbors.has(activeId)
              return (
                <g
                  key={node.id}
                  data-graph-node={node.id}
                  className={`db-graph-node is-${node.tone}${node.id === selectedId ? ' is-selected' : ''}${dim ? ' is-dim' : ''}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${node.title}，${node.meta}，可拖动或用方向键微调`}
                  onPointerDown={(event) => {
                    if (event.button !== 0) return
                    event.stopPropagation()
                    dragRef.current = { id: node.id, startX: event.clientX, startY: event.clientY, origin: positions[node.id], moved: false }
                    try {
                      ;(event.currentTarget.ownerSVGElement?.parentElement as HTMLElement | null)?.setPointerCapture?.(event.pointerId)
                    } catch {
                      /* 指针已在别处释放，忽略 */
                    }
                  }}
                  onPointerEnter={() => setHoverId(node.id)}
                  onPointerLeave={() => setHoverId('')}
                  onKeyDown={(event) => onNodeKeyDown(event, node.id)}
                >
                  <rect className="db-graph-card" x={point.x} y={point.y} width={CARD_W} height={CARD_H} rx={8} />
                  <circle className="db-graph-avatar" cx={point.x + 22} cy={point.y + CARD_H / 2} r={13} />
                  <text className="db-graph-avatar-text" x={point.x + 22} y={point.y + CARD_H / 2 + 4}>{node.title.slice(0, 1)}</text>
                  <text className="db-graph-title" x={point.x + 44} y={point.y + 25}>{clip(node.title, 8)}</text>
                  <text className="db-graph-meta" x={point.x + 44} y={point.y + 45}>{clip(node.meta, 15)}</text>
                  {node.badge && <text className="db-graph-badge" x={point.x + CARD_W - 12} y={point.y + 25} textAnchor="end">{node.badge}</text>}
                </g>
              )
            })}

            {edges.map((edge) => {
              const from = positions[edge.from]
              const to = positions[edge.to]
              if (!from || !to) return null
              const related = !activeId || edge.from === activeId || edge.to === activeId
              if (!related) return null
              const path = anchor(from, to)
              const focused = activeEdge === edge.id
              const showLabel = alwaysLabel || focused || activeId === edge.from || activeId === edge.to
              if (!showLabel) return null
              const t = 0.5
              const mt = 1 - t
              const midX = mt * mt * mt * path.x1 + 3 * mt * mt * t * path.c1x + 3 * mt * t * t * path.c2x + t * t * t * path.x2
              const midY = mt * mt * mt * path.y1 + 3 * mt * mt * t * path.c1y + 3 * mt * t * t * path.c2y + t * t * t * path.y2
              const textLabel = focused && edge.fullLabel ? edge.fullLabel : edge.label
              const width = textLabel.length * 8.4 + 16
              const vertical = Math.abs(path.x1 - path.x2) < 8
              const labelX = vertical ? from.x + CARD_W + width / 2 + 10 : midX
              return (
                <g key={`label-${edge.id}`} className={`db-graph-edge-label${focused ? ' is-focus' : ''}`} pointerEvents="none">
                  <rect x={labelX - width / 2} y={midY - 11} width={width} height={22} rx={6} />
                  <text x={labelX} y={midY + 4}>{textLabel}</text>
                </g>
              )
            })}
          </g>
        </svg>
      </div>

      <div className="db-graph-foot">
        <div className="db-graph-legend">
          {legend.map((item) => (
            <span key={item.label}><i className={`db-graph-dot is-${item.tone}`} />{item.label}</span>
          ))}
        </div>
        <span className="db-graph-status">
          {focusEdge ? focusEdge.detail : hint}
        </span>
      </div>
    </div>
  )
}

const DOMAIN_TONE: Record<string, GraphTone> = {
  主体: 'blue',
  车辆: 'green',
  资质: 'amber',
  安全: 'red',
  运输: 'purple',
}

const LEVEL_TONE: Record<string, GraphTone> = {
  标准层: 'blue',
  分析结果: 'purple',
  原始数据集: 'cyan',
}

export function OntologyGraph({
  objects,
  relations,
  selectedId,
  onSelect,
}: {
  objects: OntologyObject[]
  relations: OntologyRelation[]
  selectedId: string
  onSelect: (id: string) => void
}) {
  const columns = useMemo(() => {
    const order: string[] = []
    const map = new Map<string, string[]>()
    objects.forEach((object) => {
      if (!map.has(object.dom)) {
        map.set(object.dom, [])
        order.push(object.dom)
      }
      map.get(object.dom)!.push(object.id)
    })
    return order.map((dom) => map.get(dom)!)
  }, [objects])

  const groups = useMemo<GraphGroupSpec[]>(() => {
    const order: string[] = []
    const map = new Map<string, string[]>()
    objects.forEach((object) => {
      if (!map.has(object.dom)) {
        map.set(object.dom, [])
        order.push(object.dom)
      }
      map.get(object.dom)!.push(object.id)
    })
    return order.map((dom) => ({ id: dom, title: `标准${dom}域（${map.get(dom)!.length} 个对象）`, ids: map.get(dom)! }))
  }, [objects])

  const nodes = useMemo<GraphNodeSpec[]>(
    () =>
      objects.map((object) => ({
        id: object.id,
        title: object.n,
        meta: `${object.dom}·${object.tbl ? '已投影' : '待绑定'}`,
        badge: `${relations.filter((relation) => relation.a === object.id || relation.b === object.id).length} 关系`,
        tone: DOMAIN_TONE[object.dom] ?? 'blue',
      })),
    [objects, relations],
  )

  const nameOf = (id: string) => objects.find((object) => object.id === id)?.n ?? id
  const visible = new Set(objects.map((object) => object.id))
  const edges = useMemo<GraphEdgeSpec[]>(
    () =>
      relations
        .filter((relation) => visible.has(relation.a) && visible.has(relation.b))
        .map((relation) => ({
          id: relation.id,
          from: relation.a,
          to: relation.b,
          label: `${relation.v} ${relation.card}`,
          fullLabel: `${relation.v} ${relation.card} · ${RELATION_VERIFY[relation.kind] ?? '未固定'}`,
          detail: `${nameOf(relation.a)} ${relation.v} ${nameOf(relation.b)}（${relation.card}）· ${RELATION_VERIFY[relation.kind] ?? '未固定'} · ${relation.note}`,
          weak: relation.kind !== 'eq',
        })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [relations, objects],
  )

  return (
    <GraphBoard
      nodes={nodes}
      edges={edges}
      groups={groups}
      columns={columns}
      selectedId={selectedId}
      onSelect={onSelect}
      searchPlaceholder="搜索业务对象"
      legend={[
        { tone: 'blue', label: '主体' },
        { tone: 'green', label: '车辆' },
        { tone: 'amber', label: '资质' },
        { tone: 'red', label: '安全' },
        { tone: 'purple', label: '运输' },
      ]}
      alwaysLabel
      wrapWidth={580}
      height={460}
      hint="拖动节点或用方向键微调布局；滚轮缩放、拖拽空白平移，点击节点查看对象与属性。"
    />
  )
}

export interface TableLink {
  id: string
  from: string
  to: string
  label: string
  detail: string
  status: string
  weak: boolean
}

export function deriveTableLinks(tables: DatasetTable[], relations: OntologyRelation[], objects: OntologyObject[]): TableLink[] {
  const byTable = new Map(tables.map((table) => [table.tbl, table]))
  const links: TableLink[] = []
  relations.forEach((relation) => {
    const a = objects.find((object) => object.id === relation.a)?.tbl
    const b = objects.find((object) => object.id === relation.b)?.tbl
    if (!a || !b || !byTable.has(a) || !byTable.has(b) || a === b) return
    links.push({
      id: `onto-${relation.id}`,
      from: a,
      to: b,
      label: `${relation.v} ${relation.card}`,
      detail: `本体关系投影：${a} → ${b} · ${relation.v} ${relation.card} · ${RELATION_VERIFY[relation.kind] ?? '未固定'}`,
      status: RELATION_VERIFY[relation.kind] ?? '未固定',
      weak: relation.kind !== 'eq',
    })
  })
  tables.forEach((table) => {
    table.fields
      .filter((field) => !field.pk)
      .forEach((field) => {
        tables.forEach((target) => {
          if (target.id === table.id) return
          const hit = target.fields.find((item) => item.pk && item.name === field.name)
          if (!hit) return
          const exists = links.some((link) => link.from === table.tbl && link.to === target.tbl && link.label === field.name)
          if (exists) return
          links.push({
            id: `fk-${table.tbl}-${field.name}-${target.tbl}`,
            from: table.tbl,
            to: target.tbl,
            label: field.name,
            detail: `同名键推导：${table.tbl}.${field.name} → ${target.tbl}.${hit.name}（待确认物理外键）`,
            status: '待确认',
            weak: true,
          })
        })
      })
  })
  return links
}

export function TableGraph({
  tables,
  links,
  selectedId,
  onSelect,
}: {
  tables: DatasetTable[]
  links: TableLink[]
  selectedId: string
  onSelect: (id: string) => void
}) {
  const columns = useMemo(() => {
    const order: string[] = []
    const map = new Map<string, string[]>()
    tables.forEach((table) => {
      if (!map.has(table.cls)) {
        map.set(table.cls, [])
        order.push(table.cls)
      }
      map.get(table.cls)!.push(table.tbl)
    })
    return order.map((cls) => map.get(cls)!)
  }, [tables])

  const groups = useMemo<GraphGroupSpec[]>(() => {
    const order: string[] = []
    const map = new Map<string, string[]>()
    tables.forEach((table) => {
      if (!map.has(table.cls)) {
        map.set(table.cls, [])
        order.push(table.cls)
      }
      map.get(table.cls)!.push(table.tbl)
    })
    return order.map((cls) => ({ id: cls, title: `${cls}（${map.get(cls)!.length} 张表）`, ids: map.get(cls)! }))
  }, [tables])

  const nodes = useMemo<GraphNodeSpec[]>(
    () =>
      tables.map((table) => ({
        id: table.tbl,
        title: table.n,
        meta: table.tbl,
        tone: LEVEL_TONE[table.cls] ?? 'blue',
      })),
    [tables],
  )

  const visible = new Set(tables.map((table) => table.tbl))
  const visibleLinks = links.filter((link) => visible.has(link.from) && visible.has(link.to))

  return (
    <GraphBoard
      nodes={nodes}
      edges={visibleLinks.map((link) => ({ id: link.id, from: link.from, to: link.to, label: link.label, detail: link.detail, weak: link.weak }))}
      groups={groups}
      columns={columns}
      selectedId={selectedId}
      onSelect={onSelect}
      searchPlaceholder="搜索标准表"
      legend={[
        { tone: 'blue', label: '标准层' },
        { tone: 'purple', label: '分析结果' },
        { tone: 'cyan', label: '原始数据集' },
      ]}
      alwaysLabel={false}
      wrapWidth={900}
      height={460}
      hint="实线为本体关系投影，虚线为同名键推导；悬停连线查看关联字段，点击表查看字段与外键。"
    />
  )
}
