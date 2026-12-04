<script setup lang="ts">
import { computed, ref } from 'vue'

/**
 * 数据录入 · 验证码：一位一格，输入自动前进、退格自动回退，支持整串粘贴。
 * 每格只收数字：字母与符号会被就地丢掉，避免提交后才报错。
 */
const props = withDefaults(
  defineProps<{
    length?: number
    modelValue?: string
    defaultValue?: string
    disabled?: boolean
    error?: boolean
    ariaLabel?: string
  }>(),
  { length: 6, defaultValue: '', disabled: false, error: false, ariaLabel: '验证码' },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
  complete: [value: string]
}>()

const inner = ref(props.defaultValue)
const current = computed(() => props.modelValue ?? inner.value)
const cells = ref<HTMLInputElement[]>([])

function commit(next: string) {
  if (props.modelValue === undefined) inner.value = next
  emit('update:modelValue', next)
  emit('change', next)
  if (next.length === props.length) emit('complete', next)
}

function focusAt(index: number) {
  const target = cells.value[Math.min(Math.max(index, 0), props.length - 1)]
  target?.focus()
  target?.select()
}

function setCell(index: number, char: string) {
  const chars = current.value.padEnd(props.length, ' ').split('')
  chars[index] = char
  const next = chars.join('').trimEnd()
  commit(next)
  focusAt(index + 1)
}

function onInput(index: number, event: Event) {
  const char = (event.target as HTMLInputElement).value.replace(/\D/g, '').slice(-1)
  if (!char) {
    ;(event.target as HTMLInputElement).value = current.value[index] ?? ''
    return
  }
  setCell(index, char)
}

function onKeydown(index: number, event: KeyboardEvent) {
  if (event.key === 'Backspace') {
    event.preventDefault()
    setCell(index, ' ')
    focusAt(index > 0 ? index - 1 : 0)
    return
  }
  if (event.key === 'ArrowLeft') focusAt(index - 1)
  if (event.key === 'ArrowRight') focusAt(index + 1)
}

function onPaste(event: ClipboardEvent) {
  event.preventDefault()
  const text = (event.clipboardData?.getData('text') ?? '').replace(/\D/g, '').slice(0, props.length)
  if (!text) return
  commit(text)
  focusAt(text.length)
}
</script>

<template>
  <div
    :class="['ds-vcode', error ? 'is-error' : '', disabled ? 'is-disabled' : '']"
    role="group"
    :aria-label="ariaLabel"
  >
    <input
      v-for="index in length"
      :key="index"
      :ref="(el) => (cells[index - 1] = el as HTMLInputElement)"
      class="ds-vcode-cell"
      :value="current[index - 1] ?? ''"
      inputmode="numeric"
      autocomplete="one-time-code"
      maxlength="1"
      :disabled="disabled"
      :aria-label="`${ariaLabel}第 ${index} 位`"
      @input="onInput(index - 1, $event)"
      @keydown="onKeydown(index - 1, $event)"
      @paste="onPaste"
    />
  </div>
</template>
