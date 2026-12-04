<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../icons/Icon.vue'

/** 数据展示 · 列表：一行一条记录，标题 + 说明 + 右侧信息 */
export interface ListItemData {
  key: string
  title: string
  description?: string
  extra?: string
  /** 左侧图标（走图标库唯一来源） */
  icon?: string
  clickable?: boolean
}

const props = withDefaults(
  defineProps<{
    data: ListItemData[]
    size?: 'default' | 'sm'
    divided?: boolean
    bordered?: boolean
    header?: string
    footer?: string
    loading?: boolean
  }>(),
  { size: 'default', divided: true, bordered: false, loading: false },
)

const emit = defineEmits<{ select: [item: ListItemData] }>()

const classes = computed(() =>
  ['ds-list', props.size === 'sm' ? 'is-sm' : '', props.divided ? 'is-divided' : '', props.bordered ? 'is-bordered' : '']
    .filter(Boolean)
    .join(' '),
)
</script>

<template>
  <div :class="classes">
    <div v-if="header" class="ds-list-head">{{ header }}</div>
    <div v-if="data.length === 0 && !loading" class="ds-list-empty"><slot name="empty" /></div>
    <div v-else class="ds-list-body">
      <component
        :is="item.clickable ? 'button' : 'div'"
        v-for="item in data"
        :key="item.key"
        :class="['ds-list-item', item.clickable ? 'is-clickable' : '']"
        :type="item.clickable ? 'button' : undefined"
        @click="item.clickable ? emit('select', item) : undefined"
      >
        <slot name="item" :item="item">
          <span v-if="item.icon" class="ds-list-icon" aria-hidden="true"><Icon :name="item.icon" :size="16" /></span>
          <span class="ds-list-main">
            <span class="ds-list-title">{{ item.title }}</span>
            <span v-if="item.description" class="ds-list-desc">{{ item.description }}</span>
          </span>
          <span v-if="item.extra" class="ds-list-extra">{{ item.extra }}</span>
        </slot>
      </component>
    </div>
    <div v-if="footer || $slots.footer" class="ds-list-foot">
      <template v-if="footer">{{ footer }}</template>
      <slot v-else name="footer" />
    </div>
  </div>
</template>
