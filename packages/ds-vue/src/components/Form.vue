<script setup lang="ts">
import { computed } from 'vue'

/** 数据录入 · 表单容器
 *  columns：一行几个字段。窄弹窗（sm/md）必须 1，宽弹窗（lg/xl）字段多时才 2 或 auto。
 *  auto 按容器宽度自适应（最小列宽 280px），不要靠写死字符串宽度去凑。 */
const props = withDefaults(
  defineProps<{ layout?: 'vertical' | 'horizontal'; columns?: 1 | 2 | 3 | 'auto' }>(),
  { layout: 'vertical', columns: 2 },
)
const classes = computed(() => `frm-grid is-${props.layout} is-cols-${props.columns}`)
</script>

<template>
  <div :class="classes"><slot /></div>
</template>
