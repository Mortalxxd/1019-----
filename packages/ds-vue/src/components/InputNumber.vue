<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'

/** 数据录入 · 数字输入框：带步进按钮，提交时按 min/max 与精度收敛 */
const props = withDefaults(
  defineProps<{
    /** null 表示空值（未填） */
    modelValue: number | null
    min?: number
    max?: number
    step?: number
    /** 小数位数；不给则按 step 推断 */
    precision?: number
    placeholder?: string
    disabled?: boolean
    readOnly?: boolean
    size?: 'sm' | 'default'
    prefix?: string
    suffix?: string
    ariaLabel?: string
  }>(),
  { step: 1, disabled: false, readOnly: false, size: 'default' },
)

const emit = defineEmits<{ 'update:modelValue': [value: number | null]; blur: [] }>()

const decimalsOf = (step: number) => {
  const text = String(step)
  return text.includes('.') ? text.split('.')[1].length : 0
}

const digits = computed(() => props.precision ?? decimalsOf(props.step))
const text = ref(props.modelValue === null ? '' : String(props.modelValue))

watch(
  () => props.modelValue,
  (next) => {
    text.value = next === null ? '' : String(next)
  },
)

function normalize(input: number) {
  const clamped = Math.min(props.max ?? Number.POSITIVE_INFINITY, Math.max(props.min ?? Number.NEGATIVE_INFINITY, input))
  return Number(clamped.toFixed(digits.value))
}

function commit(raw: string) {
  const trimmed = raw.trim()
  if (trimmed === '' || trimmed === '-') {
    text.value = ''
    emit('update:modelValue', null)
    return
  }
  const parsed = Number(trimmed)
  if (Number.isNaN(parsed)) {
    text.value = props.modelValue === null ? '' : String(props.modelValue)
    return
  }
  const next = normalize(parsed)
  text.value = String(next)
  emit('update:modelValue', next)
}

function nudge(direction: 1 | -1) {
  if (props.disabled || props.readOnly) return
  const base = props.modelValue === null ? (props.min ?? 0) : props.modelValue
  const next = normalize(base + props.step * direction)
  text.value = String(next)
  emit('update:modelValue', next)
}

function onInput(event: Event) {
  const raw = (event.target as HTMLInputElement).value
  text.value = raw
  /* 边输边更新可用的值，但不回写文本，避免打断输入过程 */
  const parsed = Number(raw.trim())
  if (raw.trim() !== '' && !Number.isNaN(parsed)) emit('update:modelValue', normalize(parsed))
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    commit((event.target as HTMLInputElement).value)
    return
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    nudge(1)
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    nudge(-1)
  }
}

const atMin = computed(() => props.modelValue !== null && props.min !== undefined && props.modelValue <= props.min)
const atMax = computed(() => props.modelValue !== null && props.max !== undefined && props.modelValue >= props.max)
const classes = computed(() =>
  ['ds-num', props.size === 'sm' ? 'is-sm' : '', props.disabled ? 'is-disabled' : ''].filter(Boolean).join(' '),
)
</script>

<template>
  <div :class="classes">
    <span v-if="prefix" class="ds-num-affix">{{ prefix }}</span>
    <input
      class="ds-num-input"
      :value="text"
      inputmode="decimal"
      :placeholder="placeholder"
      :aria-label="ariaLabel"
      :disabled="disabled"
      :readonly="readOnly"
      @input="onInput"
      @blur="commit(($event.target as HTMLInputElement).value); emit('blur')"
      @keydown="onKeydown"
    />
    <span v-if="suffix" class="ds-num-affix">{{ suffix }}</span>
    <span class="ds-num-steppers" :aria-hidden="disabled">
      <button
        type="button"
        class="ds-num-step"
        tabindex="-1"
        aria-label="增加"
        :disabled="disabled || readOnly || atMax"
        @click="nudge(1)"
      >
        <Icon name="chevron-up" :size="12" />
      </button>
      <button
        type="button"
        class="ds-num-step"
        tabindex="-1"
        aria-label="减少"
        :disabled="disabled || readOnly || atMin"
        @click="nudge(-1)"
      >
        <Icon name="chevron-down" :size="12" />
      </button>
    </span>
  </div>
</template>
