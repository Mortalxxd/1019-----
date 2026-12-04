<script setup lang="ts">
import { computed } from 'vue'

/**
 * 数据录入 · 复选按钮。`label` 可省略（表格内裸控件），此时请给 ariaLabel。
 * 受控：传 modelValue；非受控：传 defaultChecked。
 */
const props = withDefaults(
  defineProps<{
    label?: string
    modelValue?: boolean
    defaultChecked?: boolean
    disabled?: boolean
    ariaLabel?: string
  }>(),
  { disabled: false },
)

const emit = defineEmits<{ 'update:modelValue': [value: boolean]; change: [value: boolean] }>()

const checked = computed(() => props.modelValue ?? props.defaultChecked ?? false)
const wrapperClass = computed(() => ['ds-check-item', props.disabled ? 'is-disabled' : ''].filter(Boolean).join(' '))
const hasLabel = computed(() => props.label !== undefined && props.label !== '')

function onChange(event: Event) {
  const next = (event.target as HTMLInputElement).checked
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<template>
  <label :class="wrapperClass">
    <input
      type="checkbox"
      class="ds-checkbox"
      :checked="checked"
      :disabled="disabled"
      :aria-label="hasLabel ? undefined : ariaLabel"
      @change="onChange"
    />
    <span v-if="hasLabel">{{ label }}</span>
    <slot />
  </label>
</template>
