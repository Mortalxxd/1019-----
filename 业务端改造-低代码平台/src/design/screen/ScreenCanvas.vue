<script setup lang="ts">
/**
 * 大屏画布（对应 React `screen/ScreenCanvas.tsx`）。
 *
 * 设计坐标（默认 1920×1080）→ 屏幕像素靠 `transform: scale()`，所以：
 * - 拖拽 / 拉伸的位移必须除以 scale 才能跟手；
 * - 网格吸附按设计坐标算（默认 10），和缩放无关；
 * - 画布底色、渐变、遮罩、网格底纹都挂在画布本身，不挂组件。
 *
 * 选中态与拖拽手柄在这里画，组件内容的视觉在 `ScreenVisual` 里画。
 */
import { computed, ref } from 'vue'
import type { CSSProperties } from 'vue'
import ScreenVisual from './ScreenVisual.vue'
import type { ScreenFilters } from '../data/screen/screenAssets'
import {
  SCREEN_DRAG_MIME,
  screenThemeOf,
  type ScreenComponent,
  type ScreenComponentType,
  type ScreenDoc,
  type ScreenPage,
} from '../data/screen/screenData'
import { boxStyle } from '../data/screen/screenStyle'

const props = defineProps<{
  doc: ScreenDoc
  page: ScreenPage
  scale: number
  selection: string[]
  filters?: ScreenFilters
  runtime?: boolean
}>()

const emit = defineEmits<{
  select: [ids: string[]]
  geometry: [id: string, patch: Partial<ScreenComponent>]
  interact: [component: ScreenComponent, row: Record<string, unknown>]
  filterChange: [value: string]
  /** 从组件库拖入：给出类型与落点（设计像素） */
  dropComponent: [type: ScreenComponentType, at: { x: number; y: number }]
}>()

const SNAP = 10
const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] as const
type Handle = (typeof HANDLES)[number]

const dropping = ref(false)

type DragState = {
  id: string
  mode: 'move' | Handle
  startX: number
  startY: number
  box: { x: number; y: number; w: number; h: number }
}

const drag = ref<DragState | null>(null)

const canvas = computed(() => props.doc.canvas)
const gridStep = computed(() => (canvas.value.gridSize && canvas.value.gridSize > 0 ? canvas.value.gridSize : SNAP))
const snapEnabled = computed(() => canvas.value.grid)

function snap(value: number, enabled: boolean, step = SNAP) {
  return enabled ? Math.round(value / step) * step : Math.round(value)
}

function startDrag(event: PointerEvent, component: ScreenComponent, mode: 'move' | Handle) {
  if (props.runtime || component.locked) return
  event.stopPropagation()
  event.preventDefault()
  const target = event.currentTarget as HTMLElement | null
  try {
    target?.setPointerCapture?.(event.pointerId)
  } catch {
    /* 合成事件没有活动指针时忽略 */
  }
  drag.value = {
    id: component.id,
    mode,
    startX: event.clientX,
    startY: event.clientY,
    box: { x: component.x, y: component.y, w: component.w, h: component.h },
  }
}

function onPointerMove(event: PointerEvent) {
  const current = drag.value
  if (!current) return
  const dx = (event.clientX - current.startX) / props.scale
  const dy = (event.clientY - current.startY) / props.scale
  const box = current.box

  if (current.mode === 'move') {
    const x = Math.max(0, snap(box.x + dx, snapEnabled.value, gridStep.value))
    const y = Math.max(0, snap(box.y + dy, snapEnabled.value, gridStep.value))
    emit('geometry', current.id, {
      x: Math.min(x, canvas.value.width - box.w),
      y: Math.min(y, canvas.value.height - box.h),
    })
    return
  }

  let { x, y, w, h } = box
  if (current.mode.includes('w')) {
    const nextX = snap(box.x + dx, snapEnabled.value, gridStep.value)
    const delta = Math.min(nextX - box.x, box.w - 40)
    x = box.x + delta
    w = box.w - delta
  }
  if (current.mode.includes('n')) {
    const nextY = snap(box.y + dy, snapEnabled.value, gridStep.value)
    const delta = Math.min(nextY - box.y, box.h - 30)
    y = box.y + delta
    h = box.h - delta
  }
  if (current.mode.includes('e')) w = Math.max(40, snap(box.w + dx, snapEnabled.value, gridStep.value))
  if (current.mode.includes('s')) h = Math.max(30, snap(box.h + dy, snapEnabled.value, gridStep.value))

  emit('geometry', current.id, {
    x: Math.max(0, x),
    y: Math.max(0, y),
    w: Math.min(w, canvas.value.width - Math.max(0, x)),
    h: Math.min(h, canvas.value.height - Math.max(0, y)),
  })
}

function endDrag() {
  drag.value = null
}

const canvasStyle = computed<CSSProperties>(() => {
  const value = canvas.value
  const fallbackEnd = screenThemeOf(props.doc.theme?.key).canvas.backgroundEnd
  return {
    width: `${value.width}px`,
    height: `${value.height}px`,
    transform: `scale(${props.scale})`,
    transformOrigin: '0 0',
    backgroundColor: value.background,
    backgroundImage: value.backgroundImage
      ? `url(${value.backgroundImage})`
      : value.gradient
        ? `linear-gradient(135deg, ${value.background}, ${value.backgroundEnd || fallbackEnd})`
        : undefined,
    backgroundSize: value.backgroundFit === 'contain' ? 'contain' : value.backgroundFit === 'repeat' ? 'auto' : 'cover',
    backgroundRepeat: value.backgroundFit === 'repeat' ? 'repeat' : 'no-repeat',
    backgroundPosition: 'center',
    color: props.doc.theme?.text,
    fontFamily: props.doc.theme?.font,
  }
})

const wrapStyle = computed<CSSProperties>(() => ({
  width: `${canvas.value.width * props.scale}px`,
  height: `${canvas.value.height * props.scale}px`,
}))

const sorted = computed(() => [...props.page.components].sort((a, b) => a.z - b.z))

function isComponentDrag(event: DragEvent) {
  const types = event.dataTransfer?.types ?? []
  return Array.from(types).includes(SCREEN_DRAG_MIME) || Array.from(types).includes('text/plain')
}

function handleDragOver(event: DragEvent) {
  if (props.runtime || !isComponentDrag(event)) return
  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
  if (!dropping.value) dropping.value = true
}

function handleDragLeave(event: DragEvent) {
  const next = event.relatedTarget as Node | null
  if (next && (event.currentTarget as HTMLElement | null)?.contains(next)) return
  dropping.value = false
}

function handleDrop(event: DragEvent) {
  dropping.value = false
  if (props.runtime) return
  const type = event.dataTransfer?.getData(SCREEN_DRAG_MIME) || event.dataTransfer?.getData('text/plain')
  if (!type) return
  event.preventDefault()
  const host = event.currentTarget as HTMLElement
  const rect = host.getBoundingClientRect()
  const x = snap((event.clientX - rect.left) / props.scale, snapEnabled.value, gridStep.value)
  const y = snap((event.clientY - rect.top) / props.scale, snapEnabled.value, gridStep.value)
  emit('dropComponent', type as ScreenComponentType, {
    x: Math.max(0, Math.min(x, canvas.value.width - SNAP)),
    y: Math.max(0, Math.min(y, canvas.value.height - SNAP)),
  })
}

function onCanvasPointerDown(event: PointerEvent) {
  if (event.target === event.currentTarget) emit('select', [])
}

function onComponentPointerDown(event: PointerEvent, component: ScreenComponent) {
  const state = component.state ?? 'normal'
  if (props.runtime) {
    // 禁用交互的组件在运行时吞掉点击，但仍显示内容
    if (state !== 'disabled' && component.interaction.action !== 'none') emit('interact', component, {})
    return
  }
  const active = props.selection.includes(component.id)
  if (event.shiftKey) {
    emit('select', active ? props.selection.filter((id) => id !== component.id) : [...props.selection, component.id])
  } else if (!active) {
    emit('select', [component.id])
  }
  if (state !== 'disabled') startDrag(event, component, 'move')
}

function componentClass(component: ScreenComponent) {
  const state = component.state ?? 'normal'
  return {
    'is-selected': props.selection.includes(component.id),
    'is-locked': component.locked,
    'is-disabled': state === 'disabled',
  }
}

function isVisible(component: ScreenComponent) {
  const state = component.state ?? 'normal'
  return !component.hidden && state !== 'hidden'
}
</script>

<template>
  <div class="sc-canvas-wrap" :style="wrapStyle">
    <div
      class="sc-canvas"
      :class="{ 'is-grid': canvas.grid, 'is-dropping': dropping }"
      :style="canvasStyle"
      @pointerdown="onCanvasPointerDown"
      @pointermove="onPointerMove"
      @pointerup="endDrag"
      @pointerleave="endDrag"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
    >
      <div v-if="canvas.mask > 0" class="sc-mask" :style="{ opacity: canvas.mask }" />

      <template v-for="component in sorted" :key="component.id">
        <div
          v-if="isVisible(component)"
          class="sc-component"
          :class="componentClass(component)"
          :style="boxStyle(component)"
          @pointerdown="onComponentPointerDown($event, component)"
        >
          <ScreenVisual
            :component="component"
            :theme-key="doc.theme?.key ?? 'deepblue'"
            :bindings="doc.bindings"
            :filters="filters"
            :runtime="runtime"
            @pick="(row) => emit('interact', component, row)"
            @filter-change="(value) => emit('filterChange', value)"
          />
          <template v-if="selection.includes(component.id) && !runtime">
            <button
              v-for="handle in HANDLES"
              :key="handle"
              type="button"
              class="sc-handle"
              :class="`is-${handle}`"
              :aria-label="`调整${component.title}尺寸（${handle}）`"
              @pointerdown.stop="startDrag($event, component, handle)"
            />
          </template>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.sc-canvas-wrap {
  position: relative;
  flex: none;
  box-shadow: var(--shadow-2);
}

.sc-canvas {
  position: relative;
  transform-origin: 0 0;
  overflow: hidden;
}

.sc-canvas.is-grid {
  background-image: linear-gradient(var(--color-border-translucent-soft) 1px, transparent 1px),
    linear-gradient(90deg, var(--color-border-translucent-soft) 1px, transparent 1px);
  background-size: 40px 40px;
}

/* 组件库拖入时的落点提示 */
.sc-canvas.is-dropping {
  outline: 2px dashed var(--color-primary-border-subtle);
  outline-offset: -4px;
}

.sc-mask {
  position: absolute;
  inset: 0;
  background: var(--color-mask);
  pointer-events: none;
}

.sc-component {
  position: absolute;
  box-sizing: border-box;
  overflow: hidden;
  user-select: none;
  touch-action: none;
  cursor: move;
}

.sc-component.is-locked {
  cursor: not-allowed;
}

.sc-component.is-disabled {
  cursor: default;
}

.sc-component.is-selected {
  outline: 1px solid var(--color-primary-solid);
  outline-offset: 1px;
}

.sc-handle {
  position: absolute;
  width: 8px;
  height: 8px;
  padding: 0;
  border: 1px solid var(--color-primary-solid);
  border-radius: var(--radius-sm);
  background: var(--color-bg-white);
  cursor: nwse-resize;
}

.sc-handle.is-nw {
  left: -5px;
  top: -5px;
}

.sc-handle.is-n {
  left: calc(50% - 4px);
  top: -5px;
  cursor: ns-resize;
}

.sc-handle.is-ne {
  right: -5px;
  top: -5px;
  cursor: nesw-resize;
}

.sc-handle.is-e {
  right: -5px;
  top: calc(50% - 4px);
  cursor: ew-resize;
}

.sc-handle.is-se {
  right: -5px;
  bottom: -5px;
}

.sc-handle.is-s {
  left: calc(50% - 4px);
  bottom: -5px;
  cursor: ns-resize;
}

.sc-handle.is-sw {
  left: -5px;
  bottom: -5px;
  cursor: nesw-resize;
}

.sc-handle.is-w {
  left: -5px;
  top: calc(50% - 4px);
  cursor: ew-resize;
}
</style>
