<script setup lang="ts">
import { computed, useSlots } from 'vue'
import emptyDefault from '../assets/empty/empty-default.svg?raw'
import emptyData from '../assets/empty/empty-data.svg?raw'
import emptyFilter from '../assets/empty/empty-filter.svg?raw'
import emptySearch from '../assets/empty/empty-search.svg?raw'

/**
 * 状态反馈 · 空状态。插图是 assets/empty/*.svg（currentColor，随主题变色）。
 * 自定义插图走 `#illustration` 插槽；四个内建档位走 `illustration` 属性。
 */
const ILLUSTRATIONS = {
  default: emptyDefault,
  search: emptySearch,
  filter: emptyFilter,
  data: emptyData,
} as const

export type EmptyIllustration = keyof typeof ILLUSTRATIONS

const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'default' | 'lg'
    illustration?: EmptyIllustration
    title?: string
    description?: string
  }>(),
  { size: 'default', illustration: 'default', title: '暂无数据' },
)

const slots = useSlots()
const graphic = computed(() => ILLUSTRATIONS[props.illustration] ?? ILLUSTRATIONS.default)
const hasCustomGraphic = computed(() => Boolean(slots.illustration))
const classes = computed(() => `ds-empty is-${props.size}`)
</script>

<template>
  <div :class="classes">
    <span v-if="hasCustomGraphic" class="ds-empty-graphic is-custom" aria-hidden="true"><slot name="illustration" /></span>
    <span v-else class="ds-empty-graphic" aria-hidden="true" v-html="graphic" />
    <p v-if="title" class="ds-empty-title">{{ title }}</p>
    <p v-if="description" class="ds-empty-desc">{{ description }}</p>
    <div v-if="$slots.extra" class="ds-empty-extra"><slot name="extra" /></div>
  </div>
</template>
