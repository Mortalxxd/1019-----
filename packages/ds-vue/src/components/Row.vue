<script setup lang="ts">
import { computed } from 'vue'

export type GutterSize = 'sm' | 'md' | 'lg'

const GUTTER_PX: Record<GutterSize, number> = { sm: 8, md: 16, lg: 24 }

/** 布局 · 栅格行：24 份栅格的容器，负责列间隔 */
const props = withDefaults(
  defineProps<{
    gutter?: GutterSize | number
    align?: 'start' | 'center' | 'end' | 'stretch'
    justify?: 'start' | 'center' | 'end' | 'between'
    wrap?: boolean
  }>(),
  { gutter: 0, wrap: true },
)

const classes = computed(() =>
  [
    'ds-row',
    props.wrap ? '' : 'is-nowrap',
    props.align ? `is-align-${props.align}` : '',
    props.justify ? `is-justify-${props.justify}` : '',
  ]
    .filter(Boolean)
    .join(' '),
)

const px = computed(() => (typeof props.gutter === 'number' ? props.gutter : GUTTER_PX[props.gutter]))
const style = computed(() => ({ '--ds-row-gutter': `${px.value}px` }))
</script>

<template>
  <div :class="classes" :style="style"><slot /></div>
</template>
