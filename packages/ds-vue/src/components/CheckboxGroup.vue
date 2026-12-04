<script setup lang="ts">
import { computed, ref } from 'vue'
import Checkbox from './Checkbox.vue'

/** 数据录入 · 复选组 */
export interface OptionItem {
  label: string
  value: string
  disabled?: boolean
  description?: string
}

const props = withDefaults(
  defineProps<{
    options: OptionItem[]
    modelValue?: string[]
    defaultValue?: string[]
    direction?: 'vertical' | 'horizontal'
  }>(),
  { direction: 'vertical' },
)

const emit = defineEmits<{ 'update:modelValue': [value: string[]]; change: [value: string[]] }>()

const inner = ref<string[]>(props.defaultValue ?? [])
const isControlled = computed(() => props.modelValue !== undefined)
const current = computed(() => (isControlled.value ? (props.modelValue as string[]) : inner.value))
const wrapperClass = computed(() => (props.direction === 'vertical' ? 'ds-check-group' : 'ds-check-row'))

function toggle(key: string, next: boolean) {
  const result = next ? [...current.value, key] : current.value.filter((item) => item !== key)
  if (!isControlled.value) inner.value = result
  emit('update:modelValue', result)
  emit('change', result)
}
</script>

<template>
  <div :class="wrapperClass">
    <Checkbox
      v-for="option in options"
      :key="option.value"
      :label="option.label"
      :model-value="current.includes(option.value)"
      :disabled="option.disabled"
      @change="toggle(option.value, $event)"
    />
  </div>
</template>
