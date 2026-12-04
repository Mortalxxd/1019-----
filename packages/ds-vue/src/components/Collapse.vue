<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../icons/Icon.vue'

/**
 * 数据展示 · 折叠面板
 *
 * - 展开动画走 grid-template-rows 0fr → 1fr，不需要量高度，内容变化也自适应；
 * - 收起时给正文挂 `inert`，Tab 不会走进看不见的控件；
 * - 标题是真实 button，aria-expanded / aria-controls 齐全。
 */
export interface CollapseItem {
  key: string
  title: string
  /** 标题右侧附加信息，例如计数、状态标签 */
  extra?: string
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    items: CollapseItem[]
    /** 受控的展开项集合 */
    modelValue?: string[]
    defaultValue?: string[]
    /** 手风琴：同时只展开一项 */
    accordion?: boolean
    /** 无外框，仅留分割线 */
    ghost?: boolean
    /** 紧凑行高 */
    compact?: boolean
    ariaLabel?: string
  }>(),
  { accordion: false, ghost: false, compact: false },
)

const emit = defineEmits<{ 'update:modelValue': [keys: string[]]; change: [keys: string[]] }>()

const inner = ref<string[]>(props.defaultValue ?? [])
const isControlled = computed(() => props.modelValue !== undefined)
const openKeys = computed(() => (isControlled.value ? (props.modelValue as string[]) : inner.value))
const classes = computed(() =>
  ['ds-collapse', props.ghost ? 'is-ghost' : '', props.compact ? 'is-compact' : ''].filter(Boolean).join(' '),
)
const baseId = `ds-collapse-${Math.random().toString(36).slice(2, 8)}`

function toggle(item: CollapseItem) {
  if (item.disabled) return
  const next = openKeys.value.includes(item.key)
    ? openKeys.value.filter((key) => key !== item.key)
    : props.accordion
      ? [item.key]
      : [...openKeys.value, item.key]
  if (!isControlled.value) inner.value = next
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<template>
  <div :class="classes" role="group" :aria-label="ariaLabel">
    <div
      v-for="item in items"
      :key="item.key"
      :class="['ds-collapse-item', openKeys.includes(item.key) ? 'is-open' : '', item.disabled ? 'is-disabled' : '']"
    >
      <button
        type="button"
        :id="`${baseId}-head-${item.key}`"
        class="ds-collapse-head"
        :aria-expanded="openKeys.includes(item.key)"
        :aria-controls="`${baseId}-body-${item.key}`"
        :disabled="item.disabled"
        @click="toggle(item)"
      >
        <span class="ds-collapse-title">{{ item.title }}</span>
        <span v-if="item.extra !== undefined" class="ds-collapse-extra">{{ item.extra }}</span>
        <span class="ds-collapse-arrow" aria-hidden="true"><Icon name="chevronDown" :size="14" /></span>
      </button>
      <div
        :id="`${baseId}-body-${item.key}`"
        class="ds-collapse-body"
        role="region"
        :aria-labelledby="`${baseId}-head-${item.key}`"
        :inert="!openKeys.includes(item.key) || undefined"
      >
        <div class="ds-collapse-inner"><slot :name="item.key" /></div>
      </div>
    </div>
  </div>
</template>
