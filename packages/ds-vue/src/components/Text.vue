<script setup lang="ts">
import { computed } from 'vue'

/** 通用 · 文本：把「字号档 + 语义色 + 字重」收成一套，不在页面里拼 font-size / color */
type TextTone = 'primary' | 'secondary' | 'tertiary' | 'disabled' | 'danger' | 'success' | 'warning'
type TextSize = 'body' | 'caption' | 'title-1' | 'title-2' | 'title-3'
type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold'

const TONE_CLASS: Record<TextTone, string> = {
  primary: '',
  secondary: 'is-secondary',
  tertiary: 'is-tertiary',
  disabled: 'is-disabled',
  danger: 'is-danger',
  success: 'is-success',
  warning: 'is-warning',
}

const SIZE_CLASS: Record<TextSize, string> = {
  body: '',
  caption: 'is-caption',
  'title-1': 'is-title-1',
  'title-2': 'is-title-2',
  'title-3': 'is-title-3',
}

interface Props {
  tone?: TextTone
  size?: TextSize
  weight?: TextWeight
  /** 单行省略：需要容器有确定宽度 */
  truncate?: boolean
  /** 多行截断行数，给 2 以上时优先于单行省略 */
  lines?: number
  /** 行内代码外观，用于字段名、路径这类原文 */
  code?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  tone: 'primary',
  size: 'body',
  weight: 'regular',
  truncate: false,
  code: false,
})

const classes = computed(() =>
  [
    'ds-text',
    TONE_CLASS[props.tone],
    SIZE_CLASS[props.size],
    props.weight !== 'regular' ? `is-${props.weight}` : '',
    props.truncate ? 'is-truncate' : '',
    props.lines && props.lines > 1 ? 'is-clamp' : '',
    props.code ? 'is-code' : '',
  ]
    .filter(Boolean)
    .join(' '),
)

const style = computed(() => (props.lines && props.lines > 1 ? { WebkitLineClamp: String(props.lines) } : undefined))
</script>

<template>
  <span :class="classes" :style="style"><slot /></span>
</template>
