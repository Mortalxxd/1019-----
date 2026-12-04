<script setup lang="ts">
import { computed } from 'vue'

/** 数据录入 · 开关 */
const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    defaultChecked?: boolean
    /** 无障碍名，开关本身没有可见文字 */
    label: string
    disabled?: boolean
    size?: 'default' | 'sm'
  }>(),
  { disabled: false, size: 'default' },
)

const emit = defineEmits<{ 'update:modelValue': [value: boolean]; change: [value: boolean] }>()

const checked = computed(() => props.modelValue ?? props.defaultChecked ?? false)
const classes = computed(() =>
  ['ds-switch', checked.value ? 'is-on' : '', props.size === 'sm' ? 'is-sm' : ''].filter(Boolean).join(' '),
)

function toggle() {
  if (props.disabled) return
  emit('update:modelValue', !checked.value)
  emit('change', !checked.value)
}
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="checked"
    :aria-label="label"
    :disabled="disabled"
    :class="classes"
    @click="toggle"
  >
    <span class="ds-switch-thumb" />
  </button>
</template>
