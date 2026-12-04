<script setup lang="ts">
import { computed } from 'vue'

/** 数据展示 · 头像；无图时取名称首字 */
const props = withDefaults(
  defineProps<{
    name: string
    src?: string
    size?: 'small' | 'default' | 'large'
    square?: boolean
  }>(),
  { size: 'default', square: false },
)

const classes = computed(() =>
  ['ds-avatar', props.size === 'small' ? 'is-small' : props.size === 'large' ? 'is-large' : '', props.square ? 'is-square' : '']
    .filter(Boolean)
    .join(' '),
)
</script>

<template>
  <span :class="classes" :title="name">
    <img v-if="src" :src="src" :alt="name" />
    <template v-else>{{ name.slice(0, 1) }}</template>
  </span>
</template>
