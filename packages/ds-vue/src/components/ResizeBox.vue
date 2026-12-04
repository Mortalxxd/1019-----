<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

/**
 * 布局 · 拖拽分栏：中间一条把手，左右各自滚动。
 * 拖动时锁光标与选区，松手一定复原 —— 否则拖到窗口外松手会留下 col-resize 光标。
 */
const props = withDefaults(
  defineProps<{
    defaultWidth?: number
    modelWidth?: number
    minWidth?: number
    maxWidth?: number
  }>(),
  { defaultWidth: 320, minWidth: 240, maxWidth: 560 },
)

const emit = defineEmits<{ 'update:modelWidth': [width: number]; 'width-change': [width: number] }>()

const inner = ref(props.defaultWidth)
const current = computed(() => props.modelWidth ?? inner.value)
const rootRef = ref<HTMLDivElement | null>(null)
let dragging = false

function apply(next: number) {
  const clamped = Math.min(props.maxWidth, Math.max(props.minWidth, Math.round(next)))
  if (props.modelWidth === undefined) inner.value = clamped
  emit('update:modelWidth', clamped)
  emit('width-change', clamped)
}

function onMove(event: MouseEvent) {
  if (!dragging || !rootRef.value) return
  apply(rootRef.value.getBoundingClientRect().right - event.clientX)
}

function stop() {
  if (!dragging) return
  dragging = false
  document.body.style.cursor = ''
  document.body.style.userSelect = ''
}

function start() {
  dragging = true
  document.body.style.cursor = 'col-resize'
  document.body.style.userSelect = 'none'
  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', stop)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') apply(current.value + 16)
  if (event.key === 'ArrowRight') apply(current.value - 16)
}

onBeforeUnmount(() => {
  stop()
  window.removeEventListener('mousemove', onMove)
  window.removeEventListener('mouseup', stop)
})
</script>

<template>
  <div ref="rootRef" class="ds-resizebox">
    <div class="ds-resizebox-main"><slot /></div>
    <span
      class="ds-resizebox-handle"
      role="separator"
      aria-orientation="vertical"
      aria-label="拖动调整右侧宽度"
      :aria-valuenow="Math.round(current)"
      tabindex="0"
      @mousedown="start"
      @keydown="onKeydown"
    >
      <span class="ds-resizebox-grip" aria-hidden="true" />
    </span>
    <div class="ds-resizebox-extra" :style="{ width: `${current}px` }"><slot name="extra" /></div>
  </div>
</template>
