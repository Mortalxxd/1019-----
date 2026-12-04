<script setup lang="ts">
import { computed } from 'vue'

/** 通用 · 段落：行高放宽到 1.7，用于说明性正文 */
type TextTone = 'primary' | 'secondary' | 'tertiary' | 'disabled' | 'danger' | 'success' | 'warning'
type TextSize = 'body' | 'caption' | 'title-1' | 'title-2' | 'title-3'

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

const props = withDefaults(defineProps<{ tone?: TextTone; size?: TextSize }>(), {
  tone: 'secondary',
  size: 'body',
})

const classes = computed(() =>
  ['ds-paragraph', TONE_CLASS[props.tone], SIZE_CLASS[props.size]].filter(Boolean).join(' '),
)
</script>

<template>
  <p :class="classes"><slot /></p>
</template>
