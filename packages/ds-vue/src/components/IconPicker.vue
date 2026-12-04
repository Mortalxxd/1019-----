<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'
import { getIconMeta } from '../icons/registry'
import { useFixedPanel } from '../composables/useFixedPanel'

/**
 * 数据录入 · 图标选择器：触发器只显示图标，展开是带搜索的宫格。
 * 候选名一律取自 src/icons，不自造图形。
 */
const props = withDefaults(
  defineProps<{
    modelValue: string
    options: string[]
    ariaLabel?: string
    placeholder?: string
    disabled?: boolean
    /** 宫格列数，默认 8 */
    columns?: number
  }>(),
  { ariaLabel: '选择图标', placeholder: '未选图标', disabled: false, columns: 8 },
)

const emit = defineEmits<{ 'update:modelValue': [name: string]; change: [name: string] }>()

const open = ref(false)
const query = ref('')
const active = ref(0)
const triggerRef = ref<HTMLButtonElement | null>(null)
const searchRef = ref<HTMLInputElement | null>(null)

function close() {
  open.value = false
  query.value = ''
}

const { panelRef, position } = useFixedPanel(open, triggerRef, 'bottom-start', close)

/** 按名称 / 中文名 / 关键词过滤图标；空关键词返回全量 */
const shown = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.options
  return props.options.filter((name) => {
    if (name.includes(q)) return true
    const meta = getIconMeta(name)
    if (!meta) return false
    return meta.zh.includes(q) || meta.keywords.some((word) => word.toLowerCase().includes(q))
  })
})

watch(open, async (next) => {
  document.removeEventListener('mousedown', onDocPointerDown)
  document.removeEventListener('keydown', onDocKeydown)
  if (!next) return
  document.addEventListener('mousedown', onDocPointerDown)
  document.addEventListener('keydown', onDocKeydown)
  active.value = Math.max(0, props.options.indexOf(props.modelValue))
  await nextTick()
  searchRef.value?.focus()
})

function onDocPointerDown(event: MouseEvent) {
  const target = event.target as Node
  if (panelRef.value?.contains(target) || triggerRef.value?.contains(target)) return
  close()
}

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

function pick(name: string) {
  emit('update:modelValue', name)
  emit('change', name)
  close()
  triggerRef.value?.focus()
}

function onPanelKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' || event.key === 'Tab') {
    event.preventDefault()
    close()
    triggerRef.value?.focus()
    return
  }
  if (!shown.value.length) return
  const last = shown.value.length - 1
  const step = (delta: number) => {
    event.preventDefault()
    const at = Math.min(Math.max(active.value, 0), last)
    active.value = Math.min(last, Math.max(0, at + delta))
  }
  if (event.key === 'ArrowRight') step(1)
  else if (event.key === 'ArrowLeft') step(-1)
  else if (event.key === 'ArrowDown') step(props.columns)
  else if (event.key === 'ArrowUp') step(-props.columns)
  else if (event.key === 'Home') step(-last - 1)
  else if (event.key === 'End') step(last + 1)
  else if (event.key === 'Enter') {
    event.preventDefault()
    const hit = shown.value[Math.min(Math.max(active.value, 0), last)]
    if (hit) pick(hit)
  }
}
</script>

<template>
  <span class="ds-iconpicker">
    <button
      ref="triggerRef"
      type="button"
      :class="['ds-iconpicker-trigger', open ? 'is-open' : '']"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-label="ariaLabel"
      :disabled="disabled"
      @click="open = !open"
    >
      <Icon v-if="modelValue" :name="modelValue" :size="18" />
      <span v-else class="ds-iconpicker-placeholder">{{ placeholder }}</span>
      <Icon name="chevron-down" :size="14" class="ds-iconpicker-caret" />
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        class="ds-iconpicker-panel"
        :style="{ top: `${position.top}px`, left: `${position.left}px` }"
        role="dialog"
        :aria-label="ariaLabel"
        @keydown="onPanelKeydown"
      >
        <label class="ds-iconpicker-search">
          <Icon name="search" :size="14" />
          <input
            ref="searchRef"
            v-model="query"
            placeholder="搜索图标名或中文名"
            aria-label="搜索图标"
            @input="active = 0"
          />
        </label>
        <div
          v-if="shown.length"
          class="ds-iconpicker-grid"
          :style="{ gridTemplateColumns: `repeat(${columns}, 1fr)` }"
        >
          <button
            v-for="(name, index) in shown"
            :key="name"
            type="button"
            :class="[
              'ds-iconpicker-cell',
              name === modelValue ? 'is-selected' : '',
              index === active ? 'is-active' : '',
            ]"
            :title="`${getIconMeta(name)?.zh ?? name} · ${name}`"
            :aria-label="getIconMeta(name)?.zh ?? name"
            :aria-pressed="name === modelValue"
            @click="pick(name)"
            @mouseenter="active = index"
          >
            <Icon :name="name" :size="18" />
          </button>
        </div>
        <p v-else class="ds-iconpicker-empty">没有匹配的图标</p>
      </div>
    </Teleport>
  </span>
</template>
