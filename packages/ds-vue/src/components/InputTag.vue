<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../icons/Icon.vue'

/**
 * 数据录入 · 标签输入：回车或逗号成词，退格删最后一个。
 * 重复词不入列；到上限后输入框直接禁用并提示上限，避免用户白敲。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string[]
    defaultValue?: string[]
    placeholder?: string
    /** 最多可填几个；到上限后输入框提示已满 */
    maxCount?: number
    disabled?: boolean
    error?: boolean
    ariaLabel?: string
  }>(),
  { defaultValue: () => [], placeholder: '输入后回车', disabled: false, error: false },
)

const emit = defineEmits<{ 'update:modelValue': [tags: string[]]; change: [tags: string[]] }>()

const inner = ref<string[]>(props.defaultValue)
const current = computed(() => props.modelValue ?? inner.value)
const draft = ref('')
const full = computed(() => props.maxCount !== undefined && current.value.length >= props.maxCount)

function commit(next: string[]) {
  if (props.modelValue === undefined) inner.value = next
  emit('update:modelValue', next)
  emit('change', next)
}

function addTag(raw: string) {
  const text = raw.trim()
  if (!text) return
  if (props.maxCount !== undefined && current.value.length >= props.maxCount) return
  if (current.value.includes(text)) {
    draft.value = ''
    return
  }
  commit([...current.value, text])
  draft.value = ''
}

function removeTag(index: number) {
  commit(current.value.filter((_, position) => position !== index))
}

function onInput(event: Event) {
  const next = (event.target as HTMLInputElement).value
  // 中文输入法用逗号断词很常见，直接吃掉分隔符成词
  if (/[,，]$/.test(next)) addTag(next.slice(0, -1))
  else draft.value = next
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    addTag(draft.value)
    return
  }
  if (event.key === 'Backspace' && !draft.value && current.value.length) removeTag(current.value.length - 1)
}
</script>

<template>
  <div :class="['inp', 'ds-inputtag', disabled ? 'is-disabled' : '', error ? 'is-error' : '']">
    <span v-for="(tag, index) in current" :key="`${tag}-${index}`" class="ds-inputtag-chip">
      <span class="ds-inputtag-text">{{ tag }}</span>
      <button
        v-if="!disabled"
        type="button"
        class="ds-inputtag-remove"
        :aria-label="`移除 ${tag}`"
        @click="removeTag(index)"
      >
        <Icon name="x" :size="9" />
      </button>
    </span>
    <input
      type="text"
      :value="draft"
      :disabled="disabled || full"
      :placeholder="full ? `最多 ${maxCount} 个` : current.length ? '' : placeholder"
      :aria-label="ariaLabel ?? placeholder"
      @input="onInput"
      @keydown="onKeydown"
      @blur="addTag(draft)"
    />
  </div>
</template>
