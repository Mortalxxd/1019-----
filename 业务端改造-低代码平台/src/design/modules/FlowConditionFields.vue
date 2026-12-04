<script setup lang="ts">
/**
 * 条件判断配置（原型 `FlowNodeConfigurator` 的条件段）。
 *
 * 三种判断方式共用一份 ConditionSpec：规则组（逐条比较）、公式、API 返回字段。
 * 并行分支不显示「判断方式」，也不显示公式入口，但同样复用这里的规则组画法。
 */
import { computed } from 'vue'
import { Button, Icon, Input, Select, Textarea } from '@jiaotongbang/ds-vue'
import {
  OPERATORS,
  STUDIO_APIS,
  SYSTEM_FIELDS,
  emptyRule,
  type ConditionSpec,
  type FlowPageRef,
} from '../data/flowDesignData'

const props = withDefaults(
  defineProps<{ value: ConditionSpec; page: FlowPageRef; hideMode?: boolean; forceApi?: boolean }>(),
  { hideMode: false, forceApi: false },
)

const emit = defineEmits<{ change: [next: ConditionSpec] }>()

const formFields = computed(() => props.page.fields || [])
const api = computed(() => STUDIO_APIS.find((item) => item.id === props.value.apiId))

const modeOptions = [
  { label: '条件规则组', value: 'rules' },
  { label: '公式', value: 'formula' },
  { label: 'API 返回字段', value: 'api' },
]

const logicOptions = [
  { label: '全部条件', value: 'all' },
  { label: '任一条件', value: 'any' },
]

const sourceOptions = [
  { label: '当前表单', value: 'form' },
  { label: '系统变量', value: 'system' },
]

const apiOptions = computed(() => STUDIO_APIS.map((item) => ({ label: item.name, value: item.id })))
const outputOptions = computed(() => (api.value?.outputs ?? []).map((field) => ({ label: field.label, value: field.key })))
const variableOptions = computed(() => [
  { label: '插入表单或系统变量', value: '' },
  ...formFields.value.map((field) => ({ label: field.label, value: `form.${field.key}` })),
  ...SYSTEM_FIELDS.map((field) => ({ label: field.label, value: `system.${field.key}` })),
])

const text = (value: string | string[]) => (Array.isArray(value) ? value[0] ?? '' : value)

function valueTypeOf(type: string) {
  if (type === 'number' || type === 'rating') return 'number'
  if (type === 'checkbox') return 'array'
  if (type === 'date') return 'date'
  if (type === 'boolean') return 'boolean'
  return 'text'
}

function compareOptions(valueType: string) {
  if (valueType === 'array') return OPERATORS.filter(([key]) => key === 'contains')
  if (valueType === 'date' || valueType === 'datetime' || valueType === 'year' || valueType === 'month') {
    return OPERATORS.filter(([key]) => key !== 'contains' && key !== 'belongs' && key !== 'notbelongs')
  }
  return OPERATORS.filter(([key]) => {
    if (key === 'belongs' || key === 'notbelongs') return false
    if (key === 'gt' || key === 'gte' || key === 'lt' || key === 'lte') {
      return valueType === 'number' || valueType === 'integer' || valueType === 'decimal' || valueType === 'date'
    }
    return true
  })
}

function asOptions(list: readonly (readonly [string, string])[]) {
  return list.map(([key, label]) => ({ label, value: key }))
}

function patch(next: Partial<ConditionSpec>) {
  emit('change', { ...props.value, ...next })
}

function updateRule(index: number, next: Partial<ConditionSpec['rules'][number]>) {
  patch({ rules: props.value.rules.map((item, i) => (i === index ? { ...item, ...next } : item)) })
}

function pickSource(index: number, value: string | string[]) {
  updateRule(index, { source: text(value) as 'form' | 'system', field: '', value: '' })
}

function pickField(index: number, value: string | string[]) {
  const list = props.value.rules[index]?.source === 'system' ? SYSTEM_FIELDS : formFields.value
  const field = list.find((item) => item.key === text(value))
  updateRule(index, { field: text(value), valueType: valueTypeOf(field?.type || 'text'), value: '' })
}

function ruleFieldOptions(index: number) {
  const list = props.value.rules[index]?.source === 'system' ? SYSTEM_FIELDS : formFields.value
  return [{ label: '选择字段', value: '' }, ...list.map((field) => ({ label: field.label, value: field.key }))]
}

function insertFormulaVariable(value: string | string[]) {
  const key = text(value)
  if (key) patch({ formula: `${props.value.formula}[${key}]` })
}
</script>

<template>
  <div class="ct-fc-condition">
    <label v-if="!hideMode" class="ct-fc-field">
      <span class="ct-fc-label">条件判断方式</span>
      <Select
        aria-label="条件判断方式"
        :model-value="value.mode"
        :options="modeOptions"
        @update:model-value="(next) => patch({ mode: text(next) as ConditionSpec['mode'] })"
      />
    </label>

    <template v-if="value.mode === 'rules' || hideMode">
      <div class="ct-fc-inline">
        <label class="ct-fc-inline-label">
          满足
          <Select
            aria-label="条件逻辑"
            :model-value="value.logic"
            :options="logicOptions"
            @update:model-value="(next) => patch({ logic: text(next) as ConditionSpec['logic'] })"
          />
        </label>
        <Button variant="tertiary" @click="patch({ rules: [...value.rules, emptyRule()] })">
          <Icon name="plus" :size="13" />添加条件
        </Button>
      </div>

      <div v-for="(rule, index) in value.rules" :key="index" class="ct-fc-rule">
        <Select
          aria-label="条件来源"
          :model-value="rule.source"
          :options="sourceOptions"
          @update:model-value="(next) => pickSource(index, next)"
        />
        <Select
          aria-label="条件字段"
          :model-value="rule.field"
          :options="ruleFieldOptions(index)"
          @update:model-value="(next) => pickField(index, next)"
        />
        <Select
          aria-label="比较方式"
          :model-value="rule.operator"
          :options="asOptions(compareOptions(rule.valueType))"
          @update:model-value="(next) => updateRule(index, { operator: text(next) })"
        />
        <Input
          aria-label="比较值"
          :placeholder="rule.operator === 'in' || rule.operator === 'notin' ? '多个值以英文逗号分隔' : '比较值'"
          :model-value="rule.value"
          @update:model-value="(next: string) => updateRule(index, { value: next })"
        />
        <button
          type="button"
          class="ct-fc-icon"
          aria-label="删除条件"
          :disabled="value.rules.length === 1"
          @click="patch({ rules: value.rules.filter((_, i) => i !== index) })"
        >
          <Icon name="x" :size="14" />
        </button>
      </div>
    </template>

    <template v-if="value.mode === 'formula' && !hideMode">
      <div class="ct-fc-inline">
        <Select
          aria-label="插入变量"
          :model-value="''"
          :options="variableOptions"
          @update:model-value="insertFormulaVariable"
        />
      </div>
      <Textarea
        class="ct-fc-code"
        :rows="4"
        placeholder="例如：[form.hours] >= 2 && [form.passed] == true"
        :model-value="value.formula"
        @update:model-value="(next: string) => patch({ formula: next })"
      />
      <p class="ct-fc-note">公式应返回 true 或 false。支持算术、比较、逻辑、日期、集合与文本函数。</p>
    </template>

    <template v-if="value.mode === 'api' || forceApi">
      <label class="ct-fc-field">
        <span class="ct-fc-label">选择 API</span>
        <Select
          aria-label="选择 API"
          :model-value="value.apiId"
          :options="[{ label: '请选择', value: '' }, ...apiOptions]"
          @update:model-value="(next) => patch({ apiId: text(next), apiField: '', apiValue: '', apiInput: [] })"
        />
      </label>
      <label class="ct-fc-field">
        <span class="ct-fc-label">返回字段</span>
        <Select
          aria-label="返回字段"
          :model-value="value.apiField"
          :options="[{ label: '请选择', value: '' }, ...outputOptions]"
          @update:model-value="(next) => patch({ apiField: text(next) })"
        />
      </label>
      <p v-if="api && !api.outputs.length" class="ct-fc-note">
        「{{ api.name }}」尚未声明返回字段，本工作区没有可选的响应字段。
      </p>
      <div class="ct-fc-two">
        <Select
          aria-label="API 比较方式"
          :model-value="value.apiOperator"
          :options="asOptions(compareOptions(value.apiValueType).filter(([key]) => key !== 'contains'))"
          @update:model-value="(next) => patch({ apiOperator: text(next) })"
        />
        <Input
          aria-label="API 比较值"
          placeholder="比较值"
          :model-value="value.apiValue"
          @update:model-value="(next: string) => patch({ apiValue: next })"
        />
      </div>
      <p class="ct-fc-note">
        {{
          forceApi
            ? '只有接口成功且比较通过才能同意或完成；保存和拒绝不调用此接口。'
            : '调用失败或返回缺少字段时暂停判断，不自动进入默认出口。'
        }}
      </p>
    </template>
  </div>
</template>

<style scoped>
.ct-fc-condition {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.ct-fc-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.ct-fc-label {
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-fc-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.ct-fc-inline-label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-fc-rule {
  display: grid;
  grid-template-columns: 104px minmax(0, 1fr) 116px minmax(0, 1fr) var(--size-control-mini);
  gap: var(--space-2);
  align-items: center;
}

.ct-fc-two {
  display: grid;
  grid-template-columns: 116px minmax(0, 1fr);
  gap: var(--space-2);
  align-items: center;
}

.ct-fc-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-control-mini);
  height: var(--size-control-mini);
  padding: 0;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-3);
  cursor: pointer;
}

.ct-fc-icon:hover:not(:disabled) {
  background: var(--color-tag-red-bg);
  color: var(--color-tag-red-text);
}

.ct-fc-icon:disabled {
  color: var(--color-text-4);
  cursor: not-allowed;
}

.ct-fc-code {
  font-family: var(--font-family-mono);
  font-size: var(--font-size-caption);
}

.ct-fc-note {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}
</style>
