<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import Button from './Button.vue'

/** 反馈 · 气泡确认：一次性破坏性操作用它，比整页弹窗轻 */
withDefaults(
  defineProps<{
    title: string
    description?: string
    confirmText?: string
    cancelText?: string
  }>(),
  { confirmText: '确定', cancelText: '取消' },
)

const emit = defineEmits<{ confirm: [] }>()

const open = ref(false)
const rootRef = ref<HTMLSpanElement | null>(null)

function onDocPointerDown(event: MouseEvent) {
  if (rootRef.value?.contains(event.target as Node)) return
  open.value = false
}

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

function sync(next: boolean) {
  document.removeEventListener('mousedown', onDocPointerDown)
  document.removeEventListener('keydown', onDocKeydown)
  if (!next) return
  document.addEventListener('mousedown', onDocPointerDown)
  document.addEventListener('keydown', onDocKeydown)
}

watch(open, sync)
onBeforeUnmount(() => sync(false))

function confirm() {
  open.value = false
  emit('confirm')
}
</script>

<template>
  <span ref="rootRef" class="ds-popover">
    <span class="ds-popover-trigger" @click="open = !open"><slot /></span>
    <div v-if="open" class="ds-popover-panel" role="dialog" :aria-label="title">
      <p class="ds-popover-title">{{ title }}</p>
      <div v-if="description" class="ds-popconfirm-body">{{ description }}</div>
      <div class="ds-popover-foot">
        <Button variant="tertiary" size="small" @click="open = false">{{ cancelText }}</Button>
        <Button variant="primary" size="small" @click="confirm">{{ confirmText }}</Button>
      </div>
    </div>
  </span>
</template>
