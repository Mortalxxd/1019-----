<script setup lang="ts">
import SpecTable from './SpecTable.vue'
import type { TokenItem } from '@ds-vue/data/variables'

/** 变量表：变量名 / 中文名 / 取值 / 使用说明 */
withDefaults(defineProps<{ items: TokenItem[]; valueLabel?: string }>(), { valueLabel: '变量值' })
</script>

<template>
  <SpecTable
    :head="['变量名', '名称', valueLabel, '使用说明']"
    :cell-class="['mono td-strong', undefined, undefined, 'td-muted']"
    :rows="items.map((item) => ({ key: item.token, cells: [item.token, item.name, item.value, item.usage] }))"
    :min-width="720"
  />
</template>
