<script setup lang="ts">
import { computed } from 'vue'

/** 通用 · 标题：level 只决定语义层级（h1…h6），字号按档位取，不与浏览器默认样式挂钩 */
type TextSize = 'body' | 'caption' | 'title-1' | 'title-2' | 'title-3'
type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold'

const SIZE_CLASS: Record<TextSize, string> = {
  body: '',
  caption: 'is-caption',
  'title-1': 'is-title-1',
  'title-2': 'is-title-2',
  'title-3': 'is-title-3',
}

const props = withDefaults(
  defineProps<{
    /** 语义层级 h1–h6，默认 h3 */
    level?: 1 | 2 | 3 | 4 | 5 | 6
    size?: TextSize
    weight?: TextWeight
  }>(),
  { level: 3, weight: 'semibold' },
)

const tag = computed(() => `h${props.level}`)
const resolved = computed<TextSize>(
  () => props.size ?? (props.level <= 2 ? 'title-3' : props.level === 3 ? 'title-2' : 'title-1'),
)
const classes = computed(() =>
  ['ds-title', SIZE_CLASS[resolved.value], `is-${props.weight}`].filter(Boolean).join(' '),
)
</script>

<template>
  <component :is="tag" :class="classes"><slot /></component>
</template>
