<script setup lang="ts">
import { computed } from 'vue'

/** 数据展示 · 描述列表：标签 + 值成对出现，列数由页面定 */
export interface DescriptionItem {
  label: string
  value: string
  /** 独占一行（长文本用） */
  block?: boolean
}

const props = withDefaults(defineProps<{ items: DescriptionItem[]; columns?: 1 | 2 | 3 | 4 }>(), { columns: 2 })

const style = computed(() => ({ '--ds-desc-columns': String(props.columns) }))
</script>

<template>
  <div class="ds-desc" :style="style">
    <div v-for="(item, index) in items" :key="index" :class="['ds-desc-item', item.block ? 'is-block' : '']">
      <span class="ds-desc-label">{{ item.label }}</span>
      <span class="ds-desc-value">{{ item.value }}</span>
    </div>
  </div>
</template>
