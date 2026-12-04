<script setup lang="ts">
/**
 * 颜色字段：中台 ColorPicker 的薄封装（对应 React `screen/ScreenColorField.tsx`）。
 *
 * 预设色板走当前大屏主题的 palette，不另外维护一份；这里只为保住右栏
 * 「标签 + 控件」的栅格，不重复实现取色逻辑。
 */
import { ColorPicker } from '@jiaotongbang/ds-vue'

defineProps<{
  label: string
  value: string
  palette: string[]
}>()

const emit = defineEmits<{ change: [value: string] }>()
</script>

<template>
  <div class="sc-field">
    <span>{{ label }}</span>
    <ColorPicker
      :aria-label="label"
      :model-value="value"
      :presets="palette"
      allow-clear
      @update:model-value="(next: string) => emit('change', next)"
    />
  </div>
</template>

<style scoped>
.sc-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
  margin-bottom: var(--space-2);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}
</style>
