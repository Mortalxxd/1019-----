<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../icons/Icon.vue'
import Select from './Select.vue'

/** 导航 · 分页器 */
const props = withDefaults(
  defineProps<{
    total: number
    page: number
    pageSize: number
    showTotal?: boolean
    showSizeChanger?: boolean
    showJumper?: boolean
    simple?: boolean
    small?: boolean
    alignEnd?: boolean
    pageSizes?: number[]
  }>(),
  {
    showTotal: false,
    showSizeChanger: false,
    showJumper: false,
    simple: false,
    small: false,
    alignEnd: false,
    pageSizes: () => [10, 20, 50, 100],
  },
)

const emit = defineEmits<{
  'update:page': [page: number]
  'update:pageSize': [size: number]
  change: [page: number]
}>()

/** 页码窗口：首尾常驻，中间保留当前页前后各两页，其余折叠成省略号 */
function pageList(current: number, count: number) {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1) as (number | string)[]
  let start = Math.max(2, current - 2)
  let end = Math.min(count - 1, current + 2)
  if (current <= 3) {
    start = 2
    end = 5
  }
  if (current >= count - 2) {
    start = count - 4
    end = count - 1
  }
  const items: (number | string)[] = [1]
  if (start > 2) items.push('prev-jump')
  for (let page = start; page <= end; page += 1) items.push(page)
  if (end < count - 1) items.push('next-jump')
  items.push(count)
  return items
}

const jump = ref('')
const count = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))
const current = computed(() => Math.min(Math.max(1, props.page), count.value))
const classes = computed(() => `pg${props.small ? ' is-sm' : ''}${props.alignEnd ? ' is-end' : ''}`)
const sizeOptions = computed(() => props.pageSizes.map((size) => ({ label: `${size} 条/页`, value: String(size) })))

function goTo(next: number) {
  const page = Math.min(count.value, Math.max(1, next))
  emit('update:page', page)
  emit('change', page)
}

function submitJump() {
  const next = Number(jump.value)
  if (!jump.value || Number.isNaN(next)) {
    jump.value = ''
    return
  }
  goTo(Math.trunc(next))
  jump.value = ''
}

function onJumpInput(event: Event) {
  jump.value = (event.target as HTMLInputElement).value.replace(/[^\d]/g, '')
}
</script>

<template>
  <div :class="classes">
    <span v-if="showTotal" class="pg-total">共 {{ total.toLocaleString('en-US') }} 条</span>
    <span v-if="showSizeChanger" class="pg-size">
      <Select
        :options="sizeOptions"
        :model-value="String(pageSize)"
        aria-label="每页条数"
        @change="(value) => emit('update:pageSize', Number(value))"
      />
    </span>
    <div class="pg-items">
      <button type="button" class="pg-arrow" aria-label="上一页" :disabled="current <= 1" @click="goTo(current - 1)">
        <Icon name="chevronLeft" :size="14" />
      </button>
      <template v-if="simple">
        <span class="pg-simple-text"><strong>{{ current }}</strong> / {{ count }}</span>
      </template>
      <template v-else>
        <template v-for="item in pageList(current, count)" :key="item">
          <button
            v-if="typeof item === 'number'"
            type="button"
            :class="['pg-item', item === current ? 'is-active' : '']"
            :aria-current="item === current ? 'page' : undefined"
            @click="goTo(item)"
          >
            {{ item }}
          </button>
          <button
            v-else
            type="button"
            class="pg-jump"
            :aria-label="item === 'prev-jump' ? '向前 5 页' : '向后 5 页'"
            @click="goTo(current + (item === 'prev-jump' ? -5 : 5))"
          >
            <span class="pg-jump-dots"><Icon name="dots" :size="16" /></span>
            <span class="pg-jump-arrow">
              <Icon name="doubleChevronRight" :size="16" :class="item === 'prev-jump' ? 'is-flip' : undefined" />
            </span>
          </button>
        </template>
      </template>
      <button
        type="button"
        class="pg-arrow"
        aria-label="下一页"
        :disabled="current >= count"
        @click="goTo(current + 1)"
      >
        <Icon name="chevronRight" :size="14" />
      </button>
    </div>
    <span v-if="showJumper" class="pg-jumper">
      跳至
      <input
        class="pg-jump-input"
        :value="jump"
        inputmode="numeric"
        aria-label="跳至页码"
        @input="onJumpInput"
        @keydown.enter="submitJump"
        @blur="submitJump"
      />
      页
    </span>
  </div>
</template>
