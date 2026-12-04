<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import Icon from '../icons/Icon.vue'

/**
 * 数据录入 · 单行输入。受控/非受控两种用法与 React 版一致：
 * 传了 modelValue 就是受控；只传 defaultValue 时内部自己维护。
 */
defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    modelValue?: string
    defaultValue?: string
    placeholder?: string
    type?: 'text' | 'number' | 'date' | 'time' | 'datetime-local' | 'password' | 'tel' | 'email'
    maxLength?: number
    min?: number | string
    max?: number | string
    readOnly?: boolean
    autoFocus?: boolean
    list?: string
    size?: 'sm' | 'default' | 'lg'
    disabled?: boolean
    error?: boolean
    success?: boolean
    prefixIcon?: string
    prefixText?: string
    suffixText?: string
    clearable?: boolean
    ariaLabel?: string
    /** 追加到根容器的类名（例如等宽 `.mono`） */
    className?: string
  }>(),
  { type: 'text', size: 'default', readOnly: false, autoFocus: false, disabled: false, error: false, success: false, clearable: false },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
  blur: []
  focus: []
  click: [event: MouseEvent]
  keydown: [event: KeyboardEvent]
}>()

const attrs = useAttrs()
const inner = ref(props.defaultValue ?? '')
const isControlled = computed(() => props.modelValue !== undefined)
const current = computed(() => (isControlled.value ? (props.modelValue as string) : inner.value))

function update(next: string) {
  if (!isControlled.value) inner.value = next
  emit('update:modelValue', next)
  emit('change', next)
}

const classes = computed(() =>
  [
    'inp',
    props.size === 'sm' ? 'is-sm' : props.size === 'lg' ? 'is-lg' : '',
    props.disabled ? 'is-disabled' : '',
    props.error ? 'is-error' : props.success ? 'is-success' : '',
    props.className ?? '',
  ]
    .filter(Boolean)
    .join(' '),
)
</script>

<template>
  <div :class="classes">
    <span v-if="prefixIcon" class="inp-affix" aria-hidden="true"><Icon :name="prefixIcon" :size="14" /></span>
    <span v-if="prefixText" class="inp-affix">{{ prefixText }}</span>
    <input
      v-bind="attrs"
      :type="type"
      :value="current"
      :placeholder="placeholder"
      :maxlength="maxLength"
      :min="min"
      :max="max"
      :list="list"
      :readonly="readOnly"
      :autofocus="autoFocus"
      :disabled="disabled"
      :aria-label="ariaLabel ?? placeholder"
      @input="update(($event.target as HTMLInputElement).value)"
      @blur="emit('blur')"
      @focus="emit('focus')"
      @click="emit('click', $event)"
      @keydown="emit('keydown', $event)"
    />
    <button
      v-if="clearable && current && !disabled"
      type="button"
      class="inp-clear"
      aria-label="清空"
      @click="update('')"
    >
      <Icon name="x" :size="14" :stroke-width="2.4" />
    </button>
    <span v-if="suffixText" class="inp-affix">{{ suffixText }}</span>
  </div>
</template>
