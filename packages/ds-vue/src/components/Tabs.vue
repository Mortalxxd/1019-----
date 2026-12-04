<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import Icon from '../icons/Icon.vue'
import { initTabsIndicator } from '../utils/tabsIndicator'

/** 导航 · 页签；滑块位移由 utils/tabsIndicator 统一量测驱动（与 React 版同一套引擎） */
export interface TabItem {
  key: string
  label?: string
  icon?: string
  ariaLabel?: string
  badge?: string | number
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    items: TabItem[]
    modelValue?: string
    defaultValue?: string
    variant?: 'line' | 'card' | 'segment'
    /** md：页面级页签；sm：面板内的行内小号页签 */
    size?: 'md' | 'sm'
    /** 竖排侧栏：左侧导航式的页签列 */
    vertical?: boolean
    ariaLabel?: string
  }>(),
  { variant: 'line', size: 'md', vertical: false },
)

const emit = defineEmits<{ 'update:modelValue': [key: string]; change: [key: string] }>()

const inner = ref(props.defaultValue ?? props.items[0]?.key ?? '')
const isControlled = computed(() => props.modelValue !== undefined)
const current = computed(() => (isControlled.value ? (props.modelValue as string) : inner.value))
const groupRef = ref<HTMLDivElement | null>(null)

const classes = computed(() =>
  [
    'tabs',
    props.variant === 'card' ? 'is-card' : props.variant === 'segment' ? 'is-segment' : '',
    props.size === 'sm' ? 'is-sm' : '',
    props.vertical ? 'is-vertical' : '',
  ]
    .filter(Boolean)
    .join(' '),
)

const isIconOnly = (item: TabItem) => Boolean(item.icon) && item.label === undefined
const itemClass = (item: TabItem) =>
  ['tabs-item', current.value === item.key ? 'is-active' : '', isIconOnly(item) ? 'is-icon-only' : '']
    .filter(Boolean)
    .join(' ')

function pick(item: TabItem) {
  if (item.disabled) return
  if (!isControlled.value) inner.value = item.key
  emit('update:modelValue', item.key)
  emit('change', item.key)
}

/**
 * 指示条由 utils/tabsIndicator 的全局引擎统一量测：它监听 body 上的 class / aria-selected
 * 变更与尺寸变化，因此组件侧不需要再算位置，只要保证引擎已启动。
 */
onMounted(() => {
  initTabsIndicator()
})
</script>

<template>
  <div ref="groupRef" :class="classes" role="tablist" :aria-label="ariaLabel">
    <button
      v-for="item in items"
      :key="item.key"
      type="button"
      role="tab"
      :aria-selected="current === item.key"
      :aria-label="isIconOnly(item) ? item.ariaLabel : undefined"
      :title="isIconOnly(item) ? item.ariaLabel : undefined"
      :disabled="item.disabled"
      :class="itemClass(item)"
      @click="pick(item)"
    >
      <span v-if="item.icon" class="tabs-icon"><Icon :name="item.icon" :size="16" /></span>
      <span v-if="item.label !== undefined && item.label !== null" class="tabs-label">{{ item.label }}</span>
      <span v-if="item.badge !== undefined" class="tabs-badge">{{ item.badge }}</span>
    </button>
    <slot />
  </div>
</template>
