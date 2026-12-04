<script setup lang="ts">
import { computed } from 'vue'

/** 布局 · 外壳：横向（带侧栏）或纵向（顶栏 + 内容） */
const props = withDefaults(defineProps<{ hasSider?: boolean }>(), { hasSider: false })
const classes = computed(() => ['ds-layout', props.hasSider ? 'is-horizontal' : ''].filter(Boolean).join(' '))
</script>

<template>
  <div :class="classes"><slot /></div>
</template>
