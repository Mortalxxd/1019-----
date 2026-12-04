<script setup lang="ts">
import { computed, ref } from 'vue'
import Radio from './Radio.vue'
import type { OptionItem } from './CheckboxGroup.vue'

/** 数据录入 · 单选组 */
const props = withDefaults(
  defineProps<{
    options: OptionItem[]
    modelValue?: string
    defaultValue?: string
    direction?: 'vertical' | 'horizontal'
    name?: string
  }>(),
  { direction: 'vertical', name: 'ds-radio-group' },
)

const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [value: string] }>()

const inner = ref(props.defaultValue ?? '')
const isControlled = computed(() => props.modelValue !== undefined)
const current = computed(() => (isControlled.value ? (props.modelValue as string) : inner.value))
const wrapperClass = computed(() => (props.direction === 'vertical' ? 'ds-check-group' : 'ds-check-row'))

function pick(value: string) {
  if (!isControlled.value) inner.value = value
  emit('update:modelValue', value)
  emit('change', value)
}
</script>

<template>
  <div :class="wrapperClass">
    <Radio
      v-for="option in options"
      :key="option.value"
      :name="name"
      :label="option.label"
      :model-value="current === option.value"
      :disabled="option.disabled"
      @change="pick(option.value)"
    />
  </div>
</template>
