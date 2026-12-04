<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../icons/Icon.vue'

/** 数据展示 · 时间轴：按时间倒序讲一件事的经过 */
export type TimelineTone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral'

export interface TimelineItemData {
  key: string
  title: string
  description?: string
  /** 时间文本 */
  time?: string
  tone?: TimelineTone
  /** 自定义节点图标；不给则画圆点 */
  icon?: string
}

const props = withDefaults(
  defineProps<{
    items: TimelineItemData[]
    /** left：时间在内容右侧；label：时间独立成左侧一列，适合审批流 */
    mode?: 'left' | 'label'
  }>(),
  { mode: 'left' },
)

const classes = computed(() => `ds-timeline${props.mode === 'label' ? ' is-label' : ''}`)
const dotClass = (item: TimelineItemData) => `ds-timeline-dot is-${item.tone ?? 'neutral'}`
</script>

<template>
  <ol :class="classes">
    <li v-for="(item, index) in items" :key="item.key" class="ds-timeline-item">
      <span v-if="mode === 'label'" class="ds-timeline-label">{{ item.time }}</span>
      <span class="ds-timeline-rail" aria-hidden="true">
        <span :class="dotClass(item)">
          <Icon v-if="item.icon" :name="item.icon" :size="10" />
        </span>
        <span v-if="index < items.length - 1" class="ds-timeline-line" />
      </span>
      <span class="ds-timeline-body">
        <span class="ds-timeline-head">
          <span class="ds-timeline-title">{{ item.title }}</span>
          <span v-if="mode === 'left' && item.time" class="ds-timeline-time">{{ item.time }}</span>
        </span>
        <span v-if="item.description" class="ds-timeline-desc">{{ item.description }}</span>
      </span>
    </li>
  </ol>
</template>
