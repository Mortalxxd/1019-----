<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../icons/Icon.vue'

/** 数据展示 · 表格内嵌分页器（极简版，无总数切换） */
const props = defineProps<{ total: number; page: number; pageSize: number }>()
const emit = defineEmits<{ change: [page: number] }>()

function pagerItems(current: number, count: number): Array<number | 'prev' | 'next'> {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1)
  if (current <= 4) return [1, 2, 3, 4, 5, 'next', count]
  if (current >= count - 3) return [1, 'prev', count - 4, count - 3, count - 2, count - 1, count]
  return [1, 'prev', current - 1, current, current + 1, 'next', count]
}

const count = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))
const current = computed(() => Math.min(Math.max(1, props.page), count.value))
const items = computed(() => pagerItems(current.value, count.value))
</script>

<template>
  <div class="pg is-end ds-pager">
    <span class="pg-total">共 {{ total.toLocaleString('en-US') }} 条</span>
    <div class="pg-items">
      <button
        type="button"
        class="pg-arrow"
        aria-label="上一页"
        :disabled="current <= 1"
        @click="emit('change', current - 1)"
      >
        <Icon name="chevronLeft" :size="14" />
      </button>
      <template v-for="item in items" :key="item">
        <button
          v-if="typeof item === 'number'"
          type="button"
          :class="['pg-item', item === current ? 'is-active' : '']"
          :aria-current="item === current ? 'page' : undefined"
          @click="emit('change', item)"
        >
          {{ item }}
        </button>
        <button
          v-else
          type="button"
          class="pg-jump"
          :aria-label="item === 'prev' ? '向前 5 页' : '向后 5 页'"
          @click="emit('change', current + (item === 'prev' ? -5 : 5))"
        >
          <span class="pg-jump-dots"><Icon name="dots" :size="16" /></span>
          <span class="pg-jump-arrow">
            <Icon name="doubleChevronRight" :size="16" :class="item === 'prev' ? 'is-flip' : undefined" />
          </span>
        </button>
      </template>
      <button
        type="button"
        class="pg-arrow"
        aria-label="下一页"
        :disabled="current >= count"
        @click="emit('change', current + 1)"
      >
        <Icon name="chevronRight" :size="14" />
      </button>
    </div>
  </div>
</template>
