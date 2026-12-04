<script setup lang="ts">
import { computed, useSlots } from 'vue'

/** 布局 · 分割线；带文案时用 is-with-text 家族，对齐走 is-left / is-right */
const props = withDefaults(
  defineProps<{
    vertical?: boolean
    dashed?: boolean
    align?: 'center' | 'left' | 'right'
  }>(),
  { vertical: false, dashed: false, align: 'center' },
)

const slots = useSlots()
const hasText = computed(() => Boolean(slots.default))
const classes = computed(() =>
  [
    'ds-divider',
    props.dashed ? 'is-dashed' : '',
    hasText.value ? 'is-with-text' : '',
    hasText.value && props.align !== 'center' ? `is-${props.align}` : '',
  ]
    .filter(Boolean)
    .join(' '),
)
</script>

<template>
  <span v-if="vertical" class="ds-divider-vertical" role="separator" aria-orientation="vertical" />
  <div v-else :class="classes" role="separator">
    <span v-if="hasText"><slot /></span>
  </div>
</template>
