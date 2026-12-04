<script setup lang="ts">
import { computed } from 'vue'
import resultPrimary from '../assets/result/result-primary.svg?raw'
import resultSuccess from '../assets/result/result-success.svg?raw'
import resultWarning from '../assets/result/result-warning.svg?raw'
import resultDanger from '../assets/result/result-danger.svg?raw'

/**
 * 反馈 · 结果页。四套插画共用同一构图，只换配色与徽标符号，
 * 图形里只有语义变量，两套主题自动换色。
 */
const ILLUSTRATIONS = {
  primary: resultPrimary,
  success: resultSuccess,
  warning: resultWarning,
  danger: resultDanger,
} as const

const props = withDefaults(
  defineProps<{
    status?: keyof typeof ILLUSTRATIONS
    title: string
    description?: string
  }>(),
  { status: 'primary' },
)

const classes = computed(() => `ds-result is-${props.status}`)
const graphic = computed(() => ILLUSTRATIONS[props.status] ?? ILLUSTRATIONS.primary)
</script>

<template>
  <div :class="classes">
    <span class="ds-result-graphic" aria-hidden="true" v-html="graphic" />
    <strong class="ds-result-title">{{ title }}</strong>
    <span v-if="description" class="ds-result-desc">{{ description }}</span>
    <div v-if="$slots.extra" class="ds-result-extra"><slot name="extra" /></div>
  </div>
</template>
