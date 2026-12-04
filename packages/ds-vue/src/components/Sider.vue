<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../icons/Icon.vue'

/** 布局 · 侧栏：固定宽度的一列，可收起 */
const props = withDefaults(
  defineProps<{
    width?: number
    collapsed?: boolean
    collapsedWidth?: number
    collapsible?: boolean
    ariaLabel?: string
  }>(),
  { width: 220, collapsed: false, collapsedWidth: 56, collapsible: false },
)

const emit = defineEmits<{ collapse: [collapsed: boolean] }>()

const classes = computed(() => ['ds-layout-sider', props.collapsed ? 'is-collapsed' : ''].filter(Boolean).join(' '))
const style = computed(() => ({ width: `${props.collapsed ? props.collapsedWidth : props.width}px` }))
</script>

<template>
  <aside :class="classes" :style="style" :aria-label="ariaLabel">
    <button
      v-if="collapsible"
      type="button"
      class="ds-layout-sider-toggle"
      :aria-label="collapsed ? '展开侧栏' : '收起侧栏'"
      :aria-expanded="!collapsed"
      @click="emit('collapse', !collapsed)"
    >
      <Icon :name="collapsed ? 'chevrons-right' : 'chevrons-left'" :size="14" />
    </button>
    <slot />
  </aside>
</template>
