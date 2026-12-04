<script setup lang="ts">
import { computed } from 'vue'

/** 数据展示 · 骨架屏；复用数据卡片已有的 .dsc-skeleton 家族 */
const props = withDefaults(defineProps<{ lines?: number; avatar?: boolean; title?: boolean }>(), {
  lines: 3,
  avatar: false,
  title: true,
})

const rows = computed(() => Array.from({ length: props.lines }, (_, index) => index))
const lineClass = (index: number) => ['dsc-skeleton-line', index === props.lines - 1 ? 'is-sm' : ''].filter(Boolean).join(' ')
</script>

<template>
  <div class="dsc-skeleton" aria-hidden="true">
    <span v-if="title" class="dsc-skeleton-line is-lg" />
    <div v-if="avatar" class="dsc-skeleton-row">
      <span class="dsc-skeleton-line is-circle" />
      <div class="dsc-skeleton" style="flex: 1">
        <span v-for="index in rows" :key="index" :class="lineClass(index)" />
      </div>
    </div>
    <template v-else>
      <span v-for="index in rows" :key="index" :class="lineClass(index)" />
    </template>
  </div>
</template>
