<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../icons/Icon.vue'

/** 数据展示 · 标签 */
export type TagTone =
  | 'orange'
  | 'blue'
  | 'purple'
  | 'green'
  | 'amber'
  | 'cyan'
  | 'pink'
  | 'sky'
  | 'lime'
  | 'red'
export type TagVariant = 'light' | 'soft' | 'outline' | 'solid'

const props = withDefaults(
  defineProps<{
    tone?: TagTone
    variant?: TagVariant
    pill?: boolean
    dot?: boolean
    icon?: string
    /** 传了就出现右侧关闭按钮 */
    closable?: boolean
  }>(),
  { tone: 'blue', variant: 'light', pill: false, dot: false, closable: false },
)

const emit = defineEmits<{ close: [] }>()

const classes = computed(() =>
  ['tag', `is-${props.tone}`, `is-${props.variant}`, props.pill ? 'is-pill' : '', props.closable ? 'is-closable' : '']
    .filter(Boolean)
    .join(' '),
)
</script>

<template>
  <span :class="classes">
    <span v-if="dot" class="tag-dot" />
    <Icon v-if="icon" :name="icon" :size="12" />
    <slot />
    <button v-if="closable" type="button" class="tag-close" aria-label="移除标签" @click="emit('close')">
      <Icon name="x" :size="12" />
    </button>
  </span>
</template>
