<script setup lang="ts">
/**
 * 输入与输出字段合同编辑：对应原型 `window.ApiContractEditor`。
 * 请求参数与响应字段共用一张字段表，按页签切换编辑哪一侧。
 */
import { computed, ref } from 'vue'
import { Button, Checkbox, DataTable, Empty, Input, Select, Tabs } from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import { FIELD_TYPES, TEMPORAL_FORMATS } from '../data/apiManageData'
import type { ApiField } from '../data/apiManageData'

const props = defineProps<{ inputFields: ApiField[]; outputFields: ApiField[] }>()

const emit = defineEmits<{
  'update:inputFields': [value: ApiField[]]
  'update:outputFields': [value: ApiField[]]
}>()

const tab = ref<'input' | 'output'>('input')

const tabs = [
  { key: 'input', label: '请求参数' },
  { key: 'output', label: '响应字段' },
]

const fields = computed(() => (tab.value === 'input' ? props.inputFields : props.outputFields))
const rows = computed(() =>
  fields.value.map((field, index) => ({ ...field, rowIndex: index })),
)

function text(value: string | string[]) {
  return Array.isArray(value) ? (value[0] ?? '') : value
}

function apply(next: ApiField[]) {
  if (tab.value === 'input') emit('update:inputFields', next)
  else emit('update:outputFields', next)
}

function patch(index: number, next: Partial<ApiField>) {
  apply(fields.value.map((item, i) => (i === index ? { ...item, ...next } : item)))
}

function removeAt(index: number) {
  apply(fields.value.filter((_, i) => i !== index))
}

function addField() {
  apply([...fields.value, { key: '', type: 'string', required: false, nullable: false, label: '' }])
}

const typeOptions = FIELD_TYPES.map((item) => ({ label: item.label, value: item.key }))
const formatOptions = TEMPORAL_FORMATS.map((item) => ({ label: item.label, value: item.key }))

const columns: DataColumn[] = [
  { key: 'key', title: '字段标识', width: 140 },
  { key: 'type', title: '类型', width: 120 },
  { key: 'format', title: '时间语义', width: 170 },
  { key: 'required', title: '必填', width: 64, kind: 'check' },
  { key: 'nullable', title: '可空', width: 64, kind: 'check' },
  { key: 'label', title: '含义' },
  { key: 'op', title: '', width: 72 },
]
</script>

<template>
  <section class="ct-contract">
    <div class="ct-contract-tabs">
      <Tabs
        size="sm"
        aria-label="字段合同分区"
        :items="tabs"
        :model-value="tab"
        @update:model-value="(next) => (tab = next as 'input')"
      />
    </div>
    <p class="ct-hint">
      页面与流程按字段标识引用结果；修改前请检查使用情况。当前编辑：{{ tab === 'input' ? '请求参数' : '响应字段' }}。
    </p>
    <DataTable
      :columns="columns"
      :rows="rows as unknown as Record<string, unknown>[]"
      :row-key="(row) => String(row.rowIndex)"
      :page-size="50"
      :sticky-first="false"
    >
      <template #cell-key="{ row, index }">
        <Input
          :aria-label="`参数标识${index + 1}`"
          :model-value="(row as unknown as ApiField).key"
          @update:model-value="(next: string) => patch(index, { key: next })"
        />
      </template>
      <template #cell-type="{ row, index }">
        <Select
          :aria-label="`参数类型${index + 1}`"
          :options="typeOptions"
          :model-value="(row as unknown as ApiField).type"
          @update:model-value="(next) => patch(index, { type: text(next) as ApiField['type'] })"
        />
      </template>
      <template #cell-format="{ row, index }">
        <Select
          v-if="(row as unknown as ApiField).type === 'string'"
          aria-label="文本时间语义"
          :options="formatOptions"
          :model-value="(row as unknown as ApiField).format ?? ''"
          @update:model-value="(next) => patch(index, { format: text(next) })"
        />
        <span v-else class="ct-muted">—</span>
      </template>
      <template #cell-required="{ row, index }">
        <Checkbox
          :aria-label="`参数必填${index + 1}`"
          :model-value="(row as unknown as ApiField).required"
          @update:model-value="(next: boolean) => patch(index, { required: next })"
        />
      </template>
      <template #cell-nullable="{ row, index }">
        <Checkbox
          :aria-label="`参数可空${index + 1}`"
          :model-value="(row as unknown as ApiField).nullable"
          @update:model-value="(next: boolean) => patch(index, { nullable: next })"
        />
      </template>
      <template #cell-label="{ row, index }">
        <Input
          :aria-label="`参数说明${index + 1}`"
          :model-value="(row as unknown as ApiField).label"
          @update:model-value="(next: string) => patch(index, { label: next })"
        />
      </template>
      <template #cell-op="{ index }">
        <Button variant="text" size="small" @click="removeAt(index)">移除</Button>
      </template>
      <template #empty>
        <Empty title="暂无参数" description="可保持空对象。" />
      </template>
    </DataTable>
    <div class="ct-contract-actions">
      <Button variant="tertiary" size="small" @click="addField">添加字段</Button>
      <span class="ct-hint">时间语义参与请求、响应及条件校验；不同精度不自动补齐，日期时间必须包含时区。</span>
    </div>
  </section>
</template>

<style scoped>
.ct-contract {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

.ct-contract-tabs {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.ct-contract-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.ct-hint {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-muted {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}
</style>
