<script setup lang="ts">
import { computed } from 'vue'
import type { CSSProperties } from 'vue'
import { getIconDef, resolveAccent, DEFAULT_ACCENT, ACCENT_TOKEN } from './registry'

/**
 * 图标唯一入口（Vue 版）。图形数据与 React 版同源（./tablerSource），
 * 用法：<Icon name="chevron-down" :size="16" variant="filled" accent="color-bg-white" />
 */
interface Props {
  name: string
  size?: number
  variant?: 'outline' | 'filled'
  /** 第二色：语义变量名（`color-bg-white`）、`--x` 或完整 `var(--x)` */
  accent?: string
  /** 覆盖描边宽度；不传按 2（24 视框）折算 */
  strokeWidth?: number
}

const props = withDefaults(defineProps<Props>(), {
  size: 16,
  variant: 'outline',
})

const def = computed(() => getIconDef(props.name))
const filled = computed(() => props.variant === 'filled' && Boolean(def.value.filled))
const node = computed(() => (filled.value ? def.value.filled : def.value.outline) ?? '')
const accentVar = computed(() => {
  if (props.accent) return resolveAccent(props.accent)
  return node.value.includes(ACCENT_TOKEN) ? DEFAULT_ACCENT : undefined
})
const svgStyle = computed<CSSProperties | undefined>(() =>
  accentVar.value ? ({ '--icon-accent': accentVar.value } as CSSProperties) : undefined,
)
const stroke = computed(() => (props.strokeWidth === undefined ? 2 : props.strokeWidth))
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    :width="size"
    :height="size"
    :fill="filled ? 'currentColor' : 'none'"
    :stroke="filled ? undefined : 'currentColor'"
    :stroke-width="filled ? undefined : stroke"
    :stroke-linecap="filled ? undefined : 'round'"
    :stroke-linejoin="filled ? undefined : 'round'"
    :style="svgStyle"
    aria-hidden="true"
    focusable="false"
    v-html="node"
  />
</template>
