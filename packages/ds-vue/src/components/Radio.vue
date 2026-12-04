<script setup lang="ts">
import { computed } from 'vue'

/** 数据录入 · 单选按钮；`label` 可省略（表格内裸控件），此时必须给 ariaLabel */
const props = withDefaults(
  defineProps<{
    label?: string
    modelValue?: boolean
    defaultChecked?: boolean
    disabled?: boolean
    name?: string
    ariaLabel?: string
  }>(),
  { disabled: false },
)

const emit = defineEmits<{ 'update:modelValue': [value: boolean]; change: [] }>()

const checked = computed(() => props.modelValue ?? props.defaultChecked ?? false)
const wrapperClass = computed(() => ['ds-check-item', props.disabled ? 'is-disabled' : ''].filter(Boolean).join(' '))
const hasLabel = computed(() => props.label !== undefined && props.label !== '')

function onChange() {
  emit('update:modelValue', true)
  emit('change')
}
</script>

<template>
  <label :class="wrapperClass">
    <input
      type="radio"
      :name="name"
      class="ds-radio"
      :checked="checked"
      :disabled="disabled"
      :aria-label="hasLabel ? undefined : ariaLabel"
      @change="onChange"
    />
    <span v-if="hasLabel">{{ label }}</span>
    <slot />
  </label>
</template>
