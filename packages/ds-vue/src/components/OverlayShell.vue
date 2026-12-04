<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useClosingTransition } from '../utils/useClosingTransition'

/**
 * 浮层共用壳层：portal、遮罩、滚动锁定、焦点陷阱、ESC、遮罩点击、关闭动画、层级。
 * 面板视觉完全复用既有 `.mdl` / `.drw-panel` 样式，壳层只负责交互。
 */
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

/* 多个浮层嵌套时只锁一次，全部关闭后恢复原值。
   锁体滚动时**必须补回滚动条宽度**：否则滚动条消失 → 背景内容宽 15px，
   开/关弹窗整页横向抖一下（典型 UX 缺陷）。`html { scrollbar-gutter: stable }`
   已经留了位子，这里的 gap 会是 0；老浏览器/未启用 gutter 时靠 padding 兜底。 */
let lockCount = 0
let originalOverflow = ''
let originalPaddingRight = ''

function lockBodyScroll() {
  if (lockCount === 0) {
    const gutter = window.innerWidth - document.documentElement.clientWidth
    originalOverflow = document.body.style.overflow
    originalPaddingRight = document.body.style.paddingRight
    document.body.style.overflow = 'hidden'
    if (gutter > 0) document.body.style.paddingRight = `${gutter}px`
  }
  lockCount += 1
  return () => {
    lockCount = Math.max(0, lockCount - 1)
    if (lockCount === 0) {
      document.body.style.overflow = originalOverflow
      document.body.style.paddingRight = originalPaddingRight
    }
  }
}

const props = withDefaults(
  defineProps<{
    open: boolean
    maskClosable?: boolean
    keyboard?: boolean
    layerClassName: string
    labelledBy?: string
    ariaLabel?: string
  }>(),
  { maskClosable: true, keyboard: true },
)

const emit = defineEmits<{ 'request-close': []; 'after-close': [] }>()

const mounted = ref(props.open)
const panelRef = ref<HTMLDivElement | null>(null)
let returnFocus: HTMLElement | null = null
let releaseLock: (() => void) | null = null

const { closing, startClosing, cancelClosing } = useClosingTransition(() => {
  mounted.value = false
  emit('after-close')
  release()
}, 240)

function release() {
  releaseLock?.()
  releaseLock = null
  returnFocus?.focus?.()
  returnFocus = null
}

watch(
  () => props.open,
  async (value) => {
    if (value) {
      mounted.value = true
      cancelClosing()
      await nextTick()
      returnFocus = document.activeElement as HTMLElement | null
      releaseLock = lockBodyScroll()
      const panel = panelRef.value
      if (!panel) return
      const first = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
      ;(first ?? panel).focus()
      return
    }
    if (mounted.value) startClosing()
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (releaseLock) release()
})

const layerClasses = computed(
  () => `ds-overlay-layer ${props.layerClassName}${closing.value ? ' is-closing' : ''}`,
)

function onKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.keyboard) {
    event.stopPropagation()
    emit('request-close')
    return
  }
  if (event.key !== 'Tab') return
  const panel = panelRef.value
  if (!panel) return
  const nodes = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (node) => node.offsetParent !== null || node === document.activeElement,
  )
  if (nodes.length === 0) {
    event.preventDefault()
    panel.focus()
    return
  }
  const first = nodes[0]
  const last = nodes[nodes.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

function onMouseDown(event: MouseEvent) {
  if (!props.maskClosable) return
  if (panelRef.value?.contains(event.target as Node)) return
  emit('request-close')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="mounted" :class="layerClasses" tabindex="-1" @keydown="onKeyDown" @mousedown="onMouseDown">
      <div class="ds-overlay-mask" aria-hidden="true" />
      <div
        ref="panelRef"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="labelledBy"
        :aria-label="ariaLabel"
        tabindex="-1"
        class="ds-overlay-panel"
      >
        <slot />
      </div>
    </div>
  </Teleport>
</template>
