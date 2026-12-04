<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

/** 数据展示 · 弹出面板；纯 CSS 悬挂定位，点空白或 Esc 收起 */
const props = withDefaults(
  defineProps<{
    title?: string
    placement?: 'top' | 'bottom'
    align?: 'center' | 'start'
    /** 受控开合；不传时组件自己管 */
    modelValue?: boolean
  }>(),
  { placement: 'top', align: 'center' },
)

const emit = defineEmits<{ 'update:modelValue': [open: boolean] }>()

const innerOpen = ref(false)
const rootRef = ref<HTMLSpanElement | null>(null)
const visible = computed(() => props.modelValue ?? innerOpen.value)
const classes = computed(() =>
  ['ds-popover', props.placement === 'bottom' ? 'is-bottom' : '', props.align === 'start' ? 'is-start' : '']
    .filter(Boolean)
    .join(' '),
)

function setOpen(next: boolean) {
  if (props.modelValue === undefined) innerOpen.value = next
  emit('update:modelValue', next)
}

function toggle() {
  setOpen(!visible.value)
}

function onDocPointerDown(event: MouseEvent) {
  if (rootRef.value?.contains(event.target as Node)) return
  setOpen(false)
}

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') setOpen(false)
}

function sync(next: boolean) {
  document.removeEventListener('mousedown', onDocPointerDown)
  document.removeEventListener('keydown', onDocKeydown)
  if (!next) return
  document.addEventListener('mousedown', onDocPointerDown)
  document.addEventListener('keydown', onDocKeydown)
}

watch(visible, sync, { immediate: true })
onBeforeUnmount(() => sync(false))
</script>

<template>
  <span ref="rootRef" :class="classes">
    <span class="ds-popover-trigger" @click="toggle"><slot /></span>
    <div v-if="visible" class="ds-popover-panel" role="dialog">
      <p v-if="title" class="ds-popover-title">{{ title }}</p>
      <div class="ds-popover-body"><slot name="content" /></div>
      <div v-if="$slots.footer" class="ds-popover-foot"><slot name="footer" /></div>
    </div>
  </span>
</template>
