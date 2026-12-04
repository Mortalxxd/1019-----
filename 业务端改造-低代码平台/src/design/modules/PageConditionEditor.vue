<script setup lang="ts">
/**
 * 条件编辑器：属性面板里「按条件显示 / 按条件必填 / 按条件给默认值」共用的同一条规则链。
 * 条件组 = 关系（全部满足 / 任一满足）+ 若干「字段 + 运算符 + 值」判断。
 */
import { computed } from 'vue'
import { Button, Input, Select, Switch } from '@jiaotongbang/ds-vue'
import { RULE_OPERATORS, type StudioCondition, type StudioRule } from '../data/pageFieldSchema'

const props = defineProps<{
  label: string
  condition: StudioCondition | null
  options: { label: string; value: string }[]
}>()

const emit = defineEmits<{ update: [condition: StudioCondition | null] }>()

const matchOptions = [
  { label: '全部满足（并且）', value: 'all' },
  { label: '任一满足（或者）', value: 'any' },
]

const operatorOptions = RULE_OPERATORS.map((item) => ({ label: item.label, value: item.value }))

const rules = computed(() => props.condition?.rules ?? [])
const match = computed(() => props.condition?.match ?? 'all')

function toggle(next: boolean) {
  emit('update', next ? { match: 'all', rules: [{ field: '', operator: 'equals', value: '' }] } : null)
}

function setMatch(value: string | string[]) {
  const next = Array.isArray(value) ? value[0] ?? '' : value
  if (!props.condition) return
  emit('update', { match: next === 'any' ? 'any' : 'all', rules: props.condition.rules.map((rule) => ({ ...rule })) })
}

function patchRule(index: number, part: Partial<StudioRule>) {
  if (!props.condition) return
  emit('update', {
    match: props.condition.match,
    rules: props.condition.rules.map((rule, i) => (i === index ? { ...rule, ...part } : { ...rule })),
  })
}

function removeRule(index: number) {
  if (!props.condition) return
  emit('update', {
    match: props.condition.match,
    rules: props.condition.rules.filter((_, i) => i !== index).map((rule) => ({ ...rule })),
  })
}

function addRule() {
  if (!props.condition) return
  emit('update', {
    match: props.condition.match,
    rules: [...props.condition.rules.map((rule) => ({ ...rule })), { field: '', operator: 'equals', value: '' }],
  })
}
</script>

<template>
  <div class="ct-condition-block">
    <div class="ct-switch-row">
      <span>{{ label }}</span>
      <Switch :label="label" size="sm" :model-value="Boolean(condition)" @update:model-value="toggle" />
    </div>

    <div v-if="condition" class="ct-condition">
      <label class="ct-field">
        <span class="ct-field-label">条件关系</span>
        <Select aria-label="条件关系" :model-value="match" :options="matchOptions" @update:model-value="setMatch" />
      </label>

      <div v-for="(rule, index) in rules" :key="index" class="ct-condition-rule">
        <Select
          aria-label="判断字段"
          placeholder="请选择本页字段"
          :model-value="rule.field || undefined"
          :options="options"
          @update:model-value="(value) => patchRule(index, { field: Array.isArray(value) ? value[0] ?? '' : value })"
        />
        <Select
          aria-label="满足条件"
          :model-value="rule.operator"
          :options="operatorOptions"
          @update:model-value="(value) => patchRule(index, { operator: (Array.isArray(value) ? value[0] ?? '' : value) as StudioRule['operator'] })"
        />
        <Input
          v-if="rule.operator !== 'isEmpty' && rule.operator !== 'isNotEmpty'"
          aria-label="比较值"
          placeholder="比较值"
          :model-value="rule.value"
          @update:model-value="(next: string) => patchRule(index, { value: next })"
        />
        <Button variant="text" size="small" tone="danger" :disabled="rules.length <= 1" @click="removeRule(index)">
          移除
        </Button>
      </div>

      <div class="ct-prop-actions">
        <Button variant="tertiary" size="small" icon="plus" @click="addRule">添加条件</Button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ct-condition-block {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.ct-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-condition {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-2);
  border: 1px dashed var(--color-border-2);
  border-radius: var(--radius-md);
  background: var(--color-fill-1);
}

.ct-condition-rule {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr) minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-1);
}

.ct-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.ct-field-label {
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}

.ct-prop-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
</style>
