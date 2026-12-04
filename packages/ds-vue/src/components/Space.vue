<script setup lang="ts">
import { computed } from 'vue'

export type SpaceSize = 'sm' | 'md' | 'lg'

const SPACE_GAP: Record<SpaceSize, number> = { sm: 8, md: 12, lg: 20 }

/** 布局 · 间距容器：把「隔多少」收进三档，页面里不再逐个写 margin */
const props = withDefaults(
  defineProps<{
    direction?: 'horizontal' | 'vertical'
    size?: SpaceSize
    wrap?: boolean
    block?: boolean
    align?: 'start' | 'center' | 'end' | 'baseline'
  }>(),
  { direction: 'horizontal', size: 'md', wrap: false, block: false },
)

const classes = computed(() =>
  ['ds-space', props.direction === 'vertical' ? 'is-vertical' : '', props.wrap ? 'is-wrap' : '', props.block ? 'is-block' : '']
    .filter(Boolean)
    .join(' '),
)

const style = computed(() => ({
  gap: `${SPACE_GAP[props.size]}px`,
  alignItems:
    props.align === 'baseline'
      ? 'baseline'
      : props.align === 'start'
        ? 'flex-start'
        : props.align === 'end'
          ? 'flex-end'
          : undefined,
}))
</script>

<template>
  <div :class="classes" :style="style"><slot /></div>
</template>
