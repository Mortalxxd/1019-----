<script setup lang="ts">
import { computed, ref } from 'vue'

/** 数据录入 · 多行文本；复用 .mdl-textarea，传 maxLength 时右下角显示字数 */
const props = withDefaults(
  defineProps<{
    modelValue?: string
    defaultValue?: string
    placeholder?: string
    rows?: number
    maxLength?: number
    disabled?: boolean
    readOnly?: boolean
    error?: boolean
    ariaLabel?: string
    className?: string
  }>(),
  { rows: 3, disabled: false, readOnly: false, error: false },
)

const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [value: string]; blur: [] }>()

const inner = ref(props.defaultValue ?? '')
const isControlled = computed(() => props.modelValue !== undefined)
const current = computed(() => (isControlled.value ? (props.modelValue as string) : inner.value))

function update(next: string) {
  if (!isControlled.value) inner.value = next
  emit('update:modelValue', next)
  emit('change', next)
}

const wrapClass = computed(() => ['ds-textarea-wrap', props.className].filter(Boolean).join(' '))
const areaClass = computed(() => ['mdl-textarea', props.error ? 'is-error' : ''].filter(Boolean).join(' '))
</script>

<template>
  <div :class="wrapClass">
    <textarea
      :class="areaClass"
      :value="current"
      :rows="rows"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readOnly"
      :maxlength="maxLength"
      :aria-label="ariaLabel ?? placeholder"
      :aria-invalid="error || undefined"
      @input="update(($event.target as HTMLTextAreaElement).value)"
      @blur="emit('blur')"
    />
    <span v-if="maxLength !== undefined" class="inp-count ds-textarea-count">{{ current.length }} / {{ maxLength }}</span>
  </div>
</template>
