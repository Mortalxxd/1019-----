<script setup lang="ts">
import { computed } from 'vue'

/** 数据展示 · 气泡提示（纯 CSS 悬挂，无需 JS 定位） */
const props = withDefaults(
  defineProps<{
    content: string
    placement?: 'top' | 'bottom'
    align?: 'center' | 'start'
  }>(),
  { placement: 'top', align: 'center' },
)

const classes = computed(() =>
  ['ds-tip', props.placement === 'bottom' ? 'is-bottom' : '', props.align === 'start' ? 'is-start' : '']
    .filter(Boolean)
    .join(' '),
)
</script>

<template>
  <span :class="classes" :data-tip="content" tabindex="0"><slot /></span>
</template>
