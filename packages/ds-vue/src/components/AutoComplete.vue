<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'
import { useFixedPanel } from '../composables/useFixedPanel'

/**
 * 数据录入 · 自动补全：输入即检索候选，仍允许落一个词库里没有的自定义值。
 * 候选面板与输入框同宽：不同宽会挡住旁边的字段，或者看着没对齐。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string
    defaultValue?: string
    options: string[]
    placeholder?: string
    size?: 'sm' | 'default' | 'lg'
    disabled?: boolean
    error?: boolean
    clearable?: boolean
    /** 未输入时是否列出全部候选（本地词典场景用，远端联想不要开） */
    showAllOnFocus?: boolean
    ariaLabel?: string
  }>(),
  {
    defaultValue: '',
    placeholder: '请输入',
    size: 'default',
    disabled: false,
    error: false,
    clearable: false,
    showAllOnFocus: true,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
  select: [value: string]
}>()

const inner = ref(props.defaultValue)
const current = computed(() => props.modelValue ?? inner.value)

const open = ref(false)
const activeIndex = ref(-1)
const wrapRef = ref<HTMLDivElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const panelWidth = ref<number | undefined>(undefined)

function close() {
  open.value = false
  activeIndex.value = -1
}

const { panelRef, position } = useFixedPanel(open, wrapRef, 'bottom-start', close)

const filtered = computed(() => {
  const query = current.value.trim().toLowerCase()
  if (!query) return props.showAllOnFocus ? props.options : []
  return props.options.filter((option) => option.toLowerCase().includes(query))
})

const visible = computed(() => (open.value ? filtered.value : []))

watch(open, async (next) => {
  if (!next) return
  panelWidth.value = wrapRef.value?.offsetWidth
})

watch(open, (next) => {
  document.removeEventListener('mousedown', onDocPointerDown)
  if (next) document.addEventListener('mousedown', onDocPointerDown)
})

function onDocPointerDown(event: MouseEvent) {
  const target = event.target as Node
  if (wrapRef.value?.contains(target) || panelRef.value?.contains(target)) return
  close()
}

function update(next: string) {
  if (props.modelValue === undefined) inner.value = next
  emit('update:modelValue', next)
  emit('change', next)
  open.value = true
  activeIndex.value = -1
}

function pick(option: string) {
  if (props.modelValue === undefined) inner.value = option
  emit('update:modelValue', option)
  emit('change', option)
  emit('select', option)
  close()
  inputRef.value?.focus()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    if (!visible.value.length) return
    event.preventDefault()
    const delta = event.key === 'ArrowDown' ? 1 : -1
    const next = activeIndex.value + delta
    activeIndex.value = next < 0 ? visible.value.length - 1 : next >= visible.value.length ? 0 : next
    return
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    const hit = visible.value[activeIndex.value] ?? visible.value[0]
    if (hit !== undefined) pick(hit)
    else {
      emit('select', current.value)
      close()
    }
    return
  }
  if (event.key === 'Escape') close()
}
</script>

<template>
  <div ref="wrapRef" class="ds-autocomplete">
    <div
      :class="[
        'inp',
        size === 'sm' ? 'is-sm' : size === 'lg' ? 'is-lg' : '',
        disabled ? 'is-disabled' : '',
        error ? 'is-error' : '',
      ]"
    >
      <input
        ref="inputRef"
        type="text"
        :value="current"
        :placeholder="placeholder"
        :disabled="disabled"
        :aria-label="ariaLabel ?? placeholder"
        :aria-expanded="open"
        aria-autocomplete="list"
        @input="update(($event.target as HTMLInputElement).value)"
        @keydown="onKeydown"
        @focus="open = filtered.length > 0"
      />
      <button
        v-if="clearable && current && !disabled"
        type="button"
        class="inp-clear"
        aria-label="清空"
        @click="
          () => {
            update('')
            inputRef?.focus()
          }
        "
      >
        <Icon name="x" :size="14" :stroke-width="2.4" />
      </button>
    </div>

    <Teleport to="body">
      <div
        v-if="open && visible.length > 0"
        ref="panelRef"
        class="ds-autocomplete-panel"
        role="listbox"
        :style="{ top: `${position.top}px`, left: `${position.left}px`, width: panelWidth ? `${panelWidth}px` : undefined }"
      >
        <div
          v-for="(option, index) in visible"
          :key="option"
          role="option"
          :aria-selected="index === activeIndex"
          :class="['ds-autocomplete-option', index === activeIndex ? 'is-active' : '']"
          @mouseenter="activeIndex = index"
          @click="pick(option)"
        >
          <span class="ds-autocomplete-text">{{ option }}</span>
        </div>
      </div>
    </Teleport>
  </div>
</template>
