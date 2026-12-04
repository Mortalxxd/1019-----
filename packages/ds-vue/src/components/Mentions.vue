<script setup lang="ts">
import { computed, ref } from 'vue'

/**
 * 数据录入 · 提及：输入 @ 弹出候选，选中即插入「@姓名 」。
 * 光标前最后一个 @ 之后的部分就是检索词；失焦后延时收起，给候选的 mousedown 留出时间。
 */
export interface MentionOption {
  value: string
  label: string
  description?: string
}

const props = withDefaults(
  defineProps<{
    modelValue?: string
    defaultValue?: string
    options: MentionOption[]
    rows?: number
    placeholder?: string
    maxLength?: number
    disabled?: boolean
    ariaLabel?: string
  }>(),
  { defaultValue: '', rows: 3, placeholder: '输入 @ 提及同事', disabled: false },
)

const emit = defineEmits<{ 'update:modelValue': [text: string]; change: [text: string] }>()

const inner = ref(props.defaultValue)
const current = computed(() => props.modelValue ?? inner.value)
const open = ref(false)
const keyword = ref('')
const activeIndex = ref(0)
const areaRef = ref<HTMLTextAreaElement | null>(null)

const filtered = computed(() => {
  const text = keyword.value.toLowerCase()
  if (!text) return props.options
  return props.options.filter(
    (option) => option.label.toLowerCase().includes(text) || option.value.toLowerCase().includes(text),
  )
})

function update(next: string) {
  if (props.modelValue === undefined) inner.value = next
  emit('update:modelValue', next)
  emit('change', next)
}

function syncTrigger(text: string) {
  const hit = /@([^\s@]*)$/.exec(text)
  open.value = Boolean(hit)
  keyword.value = hit?.[1] ?? ''
  activeIndex.value = 0
}

function insert(option: MentionOption) {
  update(current.value.replace(/@([^\s@]*)$/, `@${option.label} `))
  open.value = false
  areaRef.value?.focus()
}

function onInput(event: Event) {
  const next = (event.target as HTMLTextAreaElement).value
  update(next)
  syncTrigger(next)
}

function onKeydown(event: KeyboardEvent) {
  if (!open.value) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % Math.max(filtered.value.length, 1)
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value - 1 + filtered.value.length) % Math.max(filtered.value.length, 1)
  }
  if (event.key === 'Enter' && filtered.value[activeIndex.value]) {
    event.preventDefault()
    insert(filtered.value[activeIndex.value])
  }
  if (event.key === 'Escape') open.value = false
}

/** 失焦延时收起：候选的 mousedown 先于 blur 生效，立刻收会点不中 */
function closeLater() {
  window.setTimeout(() => (open.value = false), 120)
}
</script>

<template>
  <div class="ds-mentions">
    <textarea
      ref="areaRef"
      class="mdl-textarea ds-mentions-input"
      :rows="rows"
      :value="current"
      :placeholder="placeholder"
      :maxlength="maxLength"
      :disabled="disabled"
      :aria-label="ariaLabel ?? placeholder"
      @input="onInput"
      @keydown="onKeydown"
      @blur="closeLater"
    />
    <div v-if="open && filtered.length > 0" class="ds-mentions-panel" role="listbox">
      <button
        v-for="(option, index) in filtered"
        :key="option.value"
        type="button"
        role="option"
        :aria-selected="index === activeIndex"
        :class="['ds-mentions-option', index === activeIndex ? 'is-active' : '']"
        @mouseenter="activeIndex = index"
        @mousedown.prevent="insert(option)"
      >
        <span class="ds-mentions-name">{{ option.label }}</span>
        <span v-if="option.description" class="ds-mentions-desc">{{ option.description }}</span>
      </button>
    </div>
  </div>
</template>
