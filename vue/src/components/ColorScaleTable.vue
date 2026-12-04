<script setup lang="ts">
import SpecTable from './SpecTable.vue'
import type { ColorStep } from '@ds-vue/data/colors'

/** 色阶语义表：与上方色板共用同一份颜色数据，色值保持一致 */
defineProps<{ items: ColorStep[] }>()
</script>

<template>
  <SpecTable
    :head="['色阶', '颜色值', '语义用途', '推荐使用场景', '使用注意事项']"
    :cell-class="['mono td-step', undefined, 'td-strong', undefined, 'td-muted']"
    :rows="
      items.map((item) => ({
        key: String(item.step),
        cells: [
          { kind: 'step', text: String(item.step).padStart(2, '0'), hex: item.hex },
          { kind: 'hex', hex: item.hex },
          item.usage,
          item.scenario,
          item.caution,
        ],
      }))
    "
    :min-width="880"
  />
</template>
