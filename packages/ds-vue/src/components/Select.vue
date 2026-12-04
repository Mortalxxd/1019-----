<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'

/**
 * 数据录入 · 选择器（单选 / 多选）。
 * 面板挂到 body 上固定定位：表格、抽屉这些 overflow 容器不会把面板裁掉。
 * 与 React 版 src/components/Select.tsx 行为一一对应（键盘、搜索、远端检索、溢出气泡）。
 */
export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
  group?: string
}

const props = withDefaults(
  defineProps<{
    options: SelectOption[]
    /** 单选传 string，多选传 string[] */
    modelValue?: string | string[]
    defaultValue?: string | string[]
    placeholder?: string
    size?: 'sm' | 'default' | 'lg'
    disabled?: boolean
    error?: boolean
    helperText?: string
    /** 静态展示用：强制显示悬停 / 聚焦态，交互本身仍然可用 */
    visualState?: 'hover' | 'focus'
    ariaLabel?: string
    multiple?: boolean
    showSearch?: boolean
    searchPlaceholder?: string
    loading?: boolean
    notFoundContent?: string
  }>(),
  {
    placeholder: '请选择',
    size: 'default',
    disabled: false,
    error: false,
    multiple: false,
    showSearch: false,
    searchPlaceholder: '搜索',
    loading: false,
    notFoundContent: '没有匹配的选项',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string | string[]]
  change: [value: string | string[]]
  search: [keyword: string]
}>()

const PANEL_MAX_HEIGHT = 288
const PANEL_MIN_WIDTH = 160
const PANEL_GAP = 4
const VIEWPORT_MARGIN = 8

interface PanelPosition {
  left: number
  width: number
  maxHeight: number
  top?: number
  bottom?: number
}

const toArray = (value: string | string[] | undefined): string[] => {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

const innerValue = ref<string[]>(toArray(props.defaultValue))
const isControlled = computed(() => props.modelValue !== undefined)
const current = computed(() => (isControlled.value ? toArray(props.modelValue) : innerValue.value))

const open = ref(false)
const activeIndex = ref(-1)
const keyword = ref('')
const position = ref<PanelPosition | null>(null)
const wrapRef = ref<HTMLDivElement | null>(null)
const triggerRef = ref<HTMLDivElement | null>(null)
const panelRef = ref<HTMLDivElement | null>(null)
const tipRef = ref<HTMLDivElement | null>(null)
const optionTip = ref<{ text: string; top: number; left: number; placement: 'top' | 'bottom' } | null>(null)

const visible = computed(() => {
  if (!props.showSearch) return props.options
  const text = keyword.value.trim().toLowerCase()
  if (!text) return props.options
  return props.options.filter(
    (option) => option.label.toLowerCase().includes(text) || option.value.toLowerCase().includes(text),
  )
})

const enabledIndexes = computed(() =>
  visible.value.reduce<number[]>((acc, option, index) => {
    if (!option.disabled) acc.push(index)
    return acc
  }, []),
)

function updatePosition() {
  const trigger = triggerRef.value
  if (!trigger) return
  const rect = trigger.getBoundingClientRect()
  const width = Math.min(Math.max(rect.width, PANEL_MIN_WIDTH), window.innerWidth - VIEWPORT_MARGIN * 2)
  const spaceBelow = window.innerHeight - rect.bottom - PANEL_GAP - VIEWPORT_MARGIN
  const spaceAbove = rect.top - PANEL_GAP - VIEWPORT_MARGIN
  const openUp = spaceBelow < Math.min(PANEL_MAX_HEIGHT, 160) && spaceAbove > spaceBelow
  const maxHeight = Math.max(120, Math.min(PANEL_MAX_HEIGHT, openUp ? spaceAbove : spaceBelow))
  position.value = {
    left: Math.max(VIEWPORT_MARGIN, Math.min(rect.left, window.innerWidth - width - VIEWPORT_MARGIN)),
    width,
    maxHeight,
    top: openUp ? undefined : rect.bottom + PANEL_GAP,
    bottom: openUp ? window.innerHeight - rect.top + PANEL_GAP : undefined,
  }
}

function onOutside(event: MouseEvent) {
  const target = event.target as Node
  if (wrapRef.value?.contains(target) || panelRef.value?.contains(target)) return
  open.value = false
}

function onEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

function realign() {
  updatePosition()
  optionTip.value = null
}

watch(open, async (value) => {
  if (!value) {
    position.value = null
    optionTip.value = null
    document.removeEventListener('mousedown', onOutside)
    document.removeEventListener('keydown', onEscape)
    window.removeEventListener('scroll', realign, true)
    window.removeEventListener('resize', realign)
    return
  }
  await nextTick()
  updatePosition()
  document.addEventListener('mousedown', onOutside)
  document.addEventListener('keydown', onEscape)
  window.addEventListener('scroll', realign, true)
  window.addEventListener('resize', realign)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onOutside)
  document.removeEventListener('keydown', onEscape)
  window.removeEventListener('scroll', realign, true)
  window.removeEventListener('resize', realign)
})

/** 只有文字真被省略时才出气泡：没省略就没有信息增量 */
function showOptionTip(event: MouseEvent, text: string) {
  const labelEl = (event.currentTarget as HTMLElement).querySelector<HTMLElement>('.sel-option-label')
  if (!labelEl || labelEl.scrollWidth <= labelEl.clientWidth) {
    optionTip.value = null
    return
  }
  const row = labelEl.getBoundingClientRect()
  const openUp = row.top > 96
  optionTip.value = {
    text,
    left: row.left,
    top: openUp ? row.top - 8 : row.bottom + 8,
    placement: openUp ? 'top' : 'bottom',
  }
  nextTick(() => {
    const el = tipRef.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.left = `${Math.max(VIEWPORT_MARGIN, Math.min(row.left, window.innerWidth - rect.width - VIEWPORT_MARGIN))}px`
  })
}

function commit(next: string[]) {
  if (!isControlled.value) innerValue.value = next
  const emitted = props.multiple ? next : (next[0] ?? '')
  emit('update:modelValue', emitted)
  emit('change', emitted)
}

function choose(option: SelectOption) {
  if (option.disabled) return
  if (props.multiple) {
    const next = current.value.includes(option.value)
      ? current.value.filter((item) => item !== option.value)
      : [...current.value, option.value]
    commit(next)
    return
  }
  commit([option.value])
  open.value = false
}

function openPanel() {
  if (props.disabled) return
  open.value = true
  if (props.showSearch) keyword.value = ''
  const selectedIndex = visible.value.findIndex((option) => !option.disabled && current.value.includes(option.value))
  activeIndex.value = selectedIndex !== -1 ? selectedIndex : (enabledIndexes.value[0] ?? -1)
}

function togglePanel() {
  if (props.disabled) return
  if (open.value) {
    open.value = false
    return
  }
  openPanel()
}

function moveActive(direction: 1 | -1) {
  if (!enabledIndexes.value.length) return
  const at = enabledIndexes.value.indexOf(activeIndex.value)
  const next =
    at === -1
      ? direction === 1
        ? 0
        : enabledIndexes.value.length - 1
      : (at + direction + enabledIndexes.value.length) % enabledIndexes.value.length
  activeIndex.value = enabledIndexes.value[next]
}

function onKeyDown(event: KeyboardEvent) {
  if (props.disabled) return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (!open.value) {
      openPanel()
      return
    }
    moveActive(event.key === 'ArrowDown' ? 1 : -1)
    return
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    if (!open.value) {
      openPanel()
      return
    }
    const option = visible.value[activeIndex.value]
    if (option) choose(option)
    return
  }
  if (event.key === 'Tab') open.value = false
}

const triggerClasses = computed(() => {
  const classes = ['sel']
  if (props.size === 'sm') classes.push('is-sm')
  if (props.size === 'lg') classes.push('is-lg')
  if (props.multiple) classes.push('is-multiple')
  if (props.disabled) classes.push('is-disabled')
  if (props.error) classes.push('is-error')
  if (open.value || props.visualState === 'focus') classes.push('is-focus')
  if (open.value) classes.push('is-open')
  if (props.visualState === 'hover') classes.push('is-hover')
  return classes.join(' ')
})

const selectedLabels = computed(() =>
  current.value.map((item) => props.options.find((option) => option.value === item)?.label ?? item),
)
const singleLabel = computed(() => selectedLabels.value[0] ?? '')
const showGroupTitle = (index: number) =>
  Boolean(visible.value[index]?.group) && visible.value[index - 1]?.group !== visible.value[index]?.group
const optionClasses = (option: SelectOption, index: number) =>
  [
    'sel-option',
    current.value.includes(option.value) ? 'is-selected' : '',
    option.disabled ? 'is-disabled' : '',
    index === activeIndex.value && !option.disabled ? 'is-hover' : '',
  ]
    .filter(Boolean)
    .join(' ')

function onSearchInput(event: Event) {
  keyword.value = (event.target as HTMLInputElement).value
  emit('search', keyword.value)
  activeIndex.value = -1
}
</script>

<template>
  <div ref="wrapRef" class="sel-wrap">
    <div
      ref="triggerRef"
      :class="triggerClasses"
      role="combobox"
      :tabindex="disabled ? -1 : 0"
      :aria-expanded="open"
      aria-haspopup="listbox"
      :aria-label="ariaLabel"
      :aria-disabled="disabled || undefined"
      @click="togglePanel"
      @keydown="onKeyDown"
    >
      <span v-if="multiple && selectedLabels.length > 0" class="sel-tags">
        <span v-for="(label, index) in selectedLabels" :key="current[index]" class="sel-tag">
          {{ label }}
          <button
            type="button"
            class="sel-tag-close"
            :aria-label="`移除${label}`"
            @click.stop="commit(current.filter((item) => item !== current[index]))"
          >
            <Icon name="close" :size="12" />
          </button>
        </span>
      </span>
      <span v-else :class="singleLabel ? 'sel-value' : 'sel-placeholder'">{{ singleLabel || placeholder }}</span>
      <span class="sel-arrow" aria-hidden="true"><Icon name="chevronDown" :size="14" /></span>
    </div>
    <span v-if="helperText" :class="['sel-help', error ? 'is-error' : '']">{{ helperText }}</span>

    <Teleport to="body">
      <div
        v-if="open && position"
        ref="panelRef"
        class="sel-dropdown is-floating"
        role="listbox"
        :aria-multiselectable="multiple || undefined"
        :aria-label="ariaLabel ? `${ariaLabel}选项` : undefined"
        :style="{
          left: `${position.left}px`,
          width: `${position.width}px`,
          maxHeight: `${position.maxHeight}px`,
          top: position.top === undefined ? undefined : `${position.top}px`,
          bottom: position.bottom === undefined ? undefined : `${position.bottom}px`,
        }"
      >
        <div v-if="showSearch" class="sel-search">
          <input
            type="text"
            :value="keyword"
            :placeholder="searchPlaceholder"
            :aria-label="searchPlaceholder"
            @input="onSearchInput"
            @keydown.stop
          />
        </div>
        <div v-if="loading" class="sel-state">加载中…</div>
        <div v-else-if="visible.length === 0" class="sel-state">{{ notFoundContent }}</div>
        <template v-for="(option, index) in visible" :key="option.value">
          <div v-if="showGroupTitle(index) && index > 0" class="sel-divider" />
          <div v-if="showGroupTitle(index)" class="sel-group-title">{{ option.group }}</div>
          <div
            :class="optionClasses(option, index)"
            role="option"
            :aria-selected="current.includes(option.value)"
            :aria-disabled="option.disabled || undefined"
            @mouseenter="
              (event) => {
                if (!option.disabled) activeIndex = index
                showOptionTip(event, option.label)
              }
            "
            @mouseleave="optionTip = null"
            @click="choose(option)"
          >
            <span class="sel-option-label">{{ option.label }}</span>
            <span v-if="current.includes(option.value)" class="sel-option-check" aria-hidden="true">
              <Icon name="check" :size="14" />
            </span>
          </div>
        </template>
      </div>

      <div
        v-if="optionTip"
        ref="tipRef"
        :class="['sel-option-tip', optionTip.placement === 'bottom' ? 'is-bottom' : '']"
        :style="{ top: `${optionTip.top}px`, left: `${optionTip.left}px`, maxWidth: '320px' }"
        role="tooltip"
      >
        {{ optionTip.text }}
      </div>
    </Teleport>
  </div>
</template>
