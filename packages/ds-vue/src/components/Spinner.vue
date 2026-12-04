<script setup lang="ts">
import { computed } from 'vue'

/**
 * 加载指示：直接复用全局提示里既有的 `.msg-spinner` 圆环（18px / 3px 描边），
 * 只补尺寸与 tone 修饰，避免出现第二个「长得差不多但不一样」的转圈。
 */
const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'default' | 'lg'
    /** primary 取主题色；inherit 跟随父级文字色，用于按钮内或深色底 */
    tone?: 'primary' | 'inherit'
    /** 读屏文案；传空串表示由父级文字表达状态（按钮内） */
    label?: string
  }>(),
  { size: 'default', tone: 'primary' },
)

const classes = computed(() => `ds-spinner is-${props.size} is-${props.tone}`)
const ringClass = computed(() => `msg-spinner is-${props.size} is-${props.tone}`)
</script>

<template>
  <span :class="classes">
    <span :class="ringClass" aria-hidden="true" />
    <span v-if="label === undefined" class="ds-spinner-sr">加载中</span>
    <span v-else-if="label" class="ds-spinner-sr">{{ label }}</span>
  </span>
</template>
