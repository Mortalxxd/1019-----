<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'

/** 布局 · 回到顶部：滚过阈值后浮出，点击平滑回顶（绑定在 mounted 之后，确保目标容器已在文档里） */
const props = withDefaults(
  defineProps<{
    /** 滚动容器选择器；不给则用 window */
    target?: string
    /** 滚动超过多少像素才出现 */
    threshold?: number
    right?: number
    bottom?: number
    label?: string
  }>(),
  { threshold: 320, right: 24, bottom: 24, label: '回到顶部' },
)

const visible = ref(false)
let container: HTMLElement | Window = window

function readTop() {
  return container === window ? window.scrollY : (container as HTMLElement).scrollTop
}

function onScroll() {
  visible.value = readTop() > props.threshold
}

function bind() {
  unbind()
  container = props.target ? (document.querySelector(props.target) as HTMLElement | null) ?? window : window
  onScroll()
  container.addEventListener('scroll', onScroll, { passive: true } as AddEventListenerOptions)
}

function unbind() {
  container.removeEventListener('scroll', onScroll)
}

onMounted(bind)
watch(() => props.target, bind)
onBeforeUnmount(unbind)

function backToTop() {
  if (container === window) window.scrollTo({ top: 0, behavior: 'smooth' })
  else (container as HTMLElement).scrollTo({ top: 0, behavior: 'smooth' })
}

const style = computed(() => ({ right: `${props.right}px`, bottom: `${props.bottom}px` }))
</script>

<template>
  <button
    v-if="visible"
    type="button"
    class="ds-backtop"
    :style="style"
    :aria-label="label"
    @click="backToTop"
  >
    <Icon name="arrow-up" :size="16" />
  </button>
</template>
