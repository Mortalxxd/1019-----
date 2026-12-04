<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../icons/Icon.vue'
import { buttonClass } from './buttonClass'
import type { ButtonShape, ButtonSize, ButtonTone, ButtonVariant } from './buttonClass'

/**
 * 数据录入 · 按钮。样式全部由 `.ds-btn` 系列类承担，组件只负责组合类名与状态。
 * 加载态按设计规范走 `.ds-btn-spinner`（外层 `.is-loading` 已屏蔽点击）。
 */
interface Props {
  variant?: ButtonVariant
  size?: ButtonSize
  tone?: ButtonTone
  shape?: ButtonShape
  long?: boolean
  loading?: boolean
  /** 图标名，渲染成 <Icon name>，放在文字前 */
  icon?: string
  /** 纯图标按钮的无障碍名（shape="circle" 时必填） */
  ariaLabel?: string
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'tertiary',
  size: 'default',
  tone: 'default',
  shape: 'default',
  long: false,
  loading: false,
  type: 'button',
})

const classes = computed(() =>
  buttonClass({
    variant: props.variant,
    size: props.size,
    tone: props.tone,
    shape: props.shape,
    long: props.long,
    loading: props.loading,
  }),
)
</script>

<template>
  <button
    :type="type"
    :class="classes"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :aria-busy="loading || undefined"
  >
    <span v-if="loading" class="ds-btn-spinner" aria-hidden="true" />
    <Icon v-if="icon" :name="icon" />
    <slot />
  </button>
</template>
