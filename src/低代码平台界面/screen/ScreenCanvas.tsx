/**
 * 大屏画布。
 *
 * 设计坐标（默认 1920×1080）→ 屏幕像素靠 `transform: scale()`，所以：
 * - 拖拽 / 拉伸的位移必须除以 scale 才能跟手；
 * - 网格吸附按设计坐标算（10px），和缩放无关；
 * - 画布底色、渐变、遮罩、网格底纹都挂在画布本身，不挂组件。
 *
 * 选中态与拖拽手柄在这里画，组件内容的视觉在 `ScreenVisual` 里画。
 */

import { useRef, useState } from 'react'
import type { DragEvent as ReactDragEvent, PointerEvent as ReactPointerEvent } from 'react'
import ScreenVisual from './ScreenVisual'
import type { ScreenFilters } from './screenAssets'
import { SCREEN_DRAG_MIME, type ScreenComponent, type ScreenComponentType, type ScreenDoc, type ScreenPage } from './screenData'
import { boxStyle } from './screenStyle'

const SNAP = 10
const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] as const
type Handle = (typeof HANDLES)[number]

interface ScreenCanvasProps {
  doc: ScreenDoc
  page: ScreenPage
  scale: number
  selection: string[]
  filters?: ScreenFilters
  runtime?: boolean
  onSelect: (ids: string[]) => void
  onGeometry: (id: string, patch: Partial<ScreenComponent>) => void
  onInteract?: (component: ScreenComponent, row: Record<string, unknown>) => void
  onFilterChange?: (value: string) => void
  /** 从组件库拖入：给出类型与落点（设计像素） */
  onDropComponent?: (type: ScreenComponentType, at: { x: number; y: number }) => void
}

function snap(value: number, enabled: boolean, step = SNAP) {
  return enabled ? Math.round(value / step) * step : Math.round(value)
}

export default function ScreenCanvas({
  doc,
  page,
  scale,
  selection,
  filters,
  runtime = false,
  onSelect,
  onGeometry,
  onInteract,
  onFilterChange,
  onDropComponent,
}: ScreenCanvasProps) {
  const [dropping, setDropping] = useState(false)
  const dragRef = useRef<{
    id: string
    mode: 'move' | Handle
    startX: number
    startY: number
    box: { x: number; y: number; w: number; h: number }
  } | null>(null)

  const canvas = doc.canvas
  const gridStep = canvas.gridSize && canvas.gridSize > 0 ? canvas.gridSize : SNAP
  const snapEnabled = canvas.grid

  const startDrag = (
    event: ReactPointerEvent<HTMLElement>,
    component: ScreenComponent,
    mode: 'move' | Handle,
  ) => {
    if (runtime || component.locked) return
    event.stopPropagation()
    event.preventDefault()
    try {
      ;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
    } catch {
      /* 合成事件没有活动指针时忽略 */
    }
    dragRef.current = {
      id: component.id,
      mode,
      startX: event.clientX,
      startY: event.clientY,
      box: { x: component.x, y: component.y, w: component.w, h: component.h },
    }
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const dx = (event.clientX - drag.startX) / scale
    const dy = (event.clientY - drag.startY) / scale
    const { box } = drag

    if (drag.mode === 'move') {
      const x = Math.max(0, snap(box.x + dx, snapEnabled, gridStep))
      const y = Math.max(0, snap(box.y + dy, snapEnabled, gridStep))
      onGeometry(drag.id, {
        x: Math.min(x, canvas.width - box.w),
        y: Math.min(y, canvas.height - box.h),
      })
      return
    }

    let { x, y, w, h } = box
    if (drag.mode.includes('w')) {
      const nextX = snap(box.x + dx, snapEnabled, gridStep)
      const delta = Math.min(nextX - box.x, box.w - 40)
      x = box.x + delta
      w = box.w - delta
    }
    if (drag.mode.includes('n')) {
      const nextY = snap(box.y + dy, snapEnabled, gridStep)
      const delta = Math.min(nextY - box.y, box.h - 30)
      y = box.y + delta
      h = box.h - delta
    }
    if (drag.mode.includes('e')) w = Math.max(40, snap(box.w + dx, snapEnabled, gridStep))
    if (drag.mode.includes('s')) h = Math.max(30, snap(box.h + dy, snapEnabled, gridStep))

    onGeometry(drag.id, {
      x: Math.max(0, x),
      y: Math.max(0, y),
      w: Math.min(w, canvas.width - Math.max(0, x)),
      h: Math.min(h, canvas.height - Math.max(0, y)),
    })
  }

  const endDrag = () => {
    dragRef.current = null
  }

  const canvasStyle = {
    width: `${canvas.width}px`,
    height: `${canvas.height}px`,
    transform: `scale(${scale})`,
    transformOrigin: '0 0',
    backgroundColor: canvas.background,
    backgroundImage: canvas.backgroundImage
      ? `url(${canvas.backgroundImage})`
      : canvas.gradient
        ? `linear-gradient(135deg, ${canvas.background}, ${canvas.backgroundEnd || '#123a56'})`
        : undefined,
    backgroundSize: canvas.backgroundFit === 'contain' ? 'contain' : canvas.backgroundFit === 'repeat' ? 'auto' : 'cover',
    backgroundRepeat: canvas.backgroundFit === 'repeat' ? 'repeat' : 'no-repeat',
    backgroundPosition: 'center',
    color: doc.theme?.text,
    fontFamily: doc.theme?.font,
  } as const

  const isComponentDrag = (event: ReactDragEvent<HTMLElement>) =>
    event.dataTransfer.types.includes(SCREEN_DRAG_MIME) || event.dataTransfer.types.includes('text/plain')

  const handleDragOver = (event: ReactDragEvent<HTMLDivElement>) => {
    if (runtime || !onDropComponent || !isComponentDrag(event)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
    if (!dropping) setDropping(true)
  }

  const handleDragLeave = (event: ReactDragEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null
    if (next && event.currentTarget.contains(next)) return
    setDropping(false)
  }

  const handleDrop = (event: ReactDragEvent<HTMLDivElement>) => {
    setDropping(false)
    if (runtime || !onDropComponent) return
    const type = event.dataTransfer.getData(SCREEN_DRAG_MIME) || event.dataTransfer.getData('text/plain')
    if (!type) return
    event.preventDefault()
    const rect = event.currentTarget.getBoundingClientRect()
    const x = snap((event.clientX - rect.left) / scale, snapEnabled, gridStep)
    const y = snap((event.clientY - rect.top) / scale, snapEnabled, gridStep)
    onDropComponent(type as ScreenComponentType, {
      x: Math.max(0, Math.min(x, canvas.width - SNAP)),
      y: Math.max(0, Math.min(y, canvas.height - SNAP)),
    })
  }

  return (
    <div className="sc-canvas-wrap" style={{ width: canvas.width * scale, height: canvas.height * scale }}>
      <div
        className={`sc-canvas${canvas.grid ? ' is-grid' : ''}${dropping ? ' is-dropping' : ''}`}
        style={canvasStyle}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) onSelect([])
        }}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {canvas.mask > 0 && <div className="sc-mask" style={{ opacity: canvas.mask }} />}

        {[...page.components]
          .sort((a, b) => a.z - b.z)
          .map((component) => {
            const state = component.state ?? 'normal'
            if (component.hidden || state === 'hidden') return null
            const active = selection.includes(component.id)
            return (
              <div
                key={component.id}
                className={`sc-component${active ? ' is-selected' : ''}${component.locked ? ' is-locked' : ''}${
                  state === 'disabled' ? ' is-disabled' : ''
                }`}
                style={boxStyle(component)}
                onPointerDown={(event) => {
                  if (runtime) {
                    // 禁用交互的组件在运行时吞掉点击，但仍显示内容
                    if (state !== 'disabled' && component.interaction.action !== 'none') {
                      onInteract?.(component, {})
                    }
                    return
                  }
                  if (event.shiftKey) {
                    onSelect(active ? selection.filter((id) => id !== component.id) : [...selection, component.id])
                  } else if (!active) {
                    onSelect([component.id])
                  }
                  if (state !== 'disabled') startDrag(event, component, 'move')
                }}
              >
                <ScreenVisual
                  component={component}
                  themeKey={doc.theme?.key ?? 'deepblue'}
                  bindings={doc.bindings}
                  filters={filters}
                  runtime={runtime}
                  onInteract={onInteract}
                  onFilterChange={onFilterChange}
                />
                {active && !runtime && (
                  <>
                    {HANDLES.map((handle) => (
                      <button
                        key={handle}
                        type="button"
                        className={`sc-handle is-${handle}`}
                        aria-label={`调整${component.title}尺寸（${handle}）`}
                        onPointerDown={(event) => startDrag(event, component, handle)}
                      />
                    ))}
                  </>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}
