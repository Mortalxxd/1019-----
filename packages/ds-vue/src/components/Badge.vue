<script setup lang="ts">
import { computed } from 'vue'

/** 数据展示 · 徽标：给图标或文字角标计数；dot 形态只表示「有新东西」 */
const props = withDefaults(
  defineProps<{
    count?: number
    max?: number
    dot?: boolean
    tone?: 'danger' | 'info' | 'neutral'
    showZero?: boolean
  }>(),
  { max: 99, dot: false, tone: 'danger', showZero: false },
)

const hidden = computed(() => !props.dot && (props.count === undefined || (props.count === 0 && !props.showZero)))
const toneClass = computed(() => (props.tone === 'info' ? 'is-info' : props.tone === 'neutral' ? 'is-neutral' : ''))
const text = computed(() => (props.count !== undefined && props.count > props.max ? `${props.max}+` : `${props.count ?? ''}`))
const classes = computed(() =>
  ['ds-badge', props.dot ? 'is-dot' : '', toneClass.value].filter(Boolean).join(' '),
)
</script>

<template>
  <span v-if="$slots.default" class="ds-badge-wrap">
    <slot />
    <span v-if="!hidden" :class="classes">{{ dot ? '' : text }}</span>
  </span>
  <span v-else-if="!hidden" :class="classes">{{ dot ? '' : text }}</span>
</template>
