<script setup lang="ts">
import { computed } from 'vue'

/** 布局 · 栅格列：24 份等分，列宽按容器自适应 */
const props = withDefaults(
  defineProps<{
    /** 占几份，1–24；默认 24（独占一行） */
    span?: number
    /** 左侧空出几份 */
    offset?: number
    xs?: number
    sm?: number
    md?: number
    lg?: number
    xl?: number
  }>(),
  { span: 24, offset: 0 },
)

const style = computed(() => ({
  '--ds-col-span': String(props.span),
  '--ds-col-offset': String(props.offset),
  ...(props.xs !== undefined ? { '--ds-col-span-xs': String(props.xs) } : {}),
  ...(props.sm !== undefined ? { '--ds-col-span-sm': String(props.sm) } : {}),
  ...(props.md !== undefined ? { '--ds-col-span-md': String(props.md) } : {}),
  ...(props.lg !== undefined ? { '--ds-col-span-lg': String(props.lg) } : {}),
  ...(props.xl !== undefined ? { '--ds-col-span-xl': String(props.xl) } : {}),
}))
</script>

<template>
  <div class="ds-col" :style="style"><slot /></div>
</template>
