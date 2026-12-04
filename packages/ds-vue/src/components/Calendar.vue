<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../icons/Icon.vue'

/**
 * 数据展示 · 日历：月视图选一天，周一开头。
 * 日期一律用 `YYYY-MM-DD` 字符串进出，避免时区把「今天」算成昨天。
 */
const props = withDefaults(
  defineProps<{
    /** `YYYY-MM-DD`；受控时由外部持有 */
    modelValue?: string
    defaultValue?: string
    /** 不可选的日期，返回 true 即置灰 */
    disabledDate?: (date: string) => boolean
    ariaLabel?: string
  }>(),
  { defaultValue: '', ariaLabel: '日历' },
)

const emit = defineEmits<{
  'update:modelValue': [date: string]
  change: [date: string]
  'panel-change': [month: string]
}>()

const WEEK_LABELS = ['一', '二', '三', '四', '五', '六', '日']

const pad2 = (value: number) => String(value).padStart(2, '0')
const toKey = (date: Date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`

function parseDate(text?: string): Date | null {
  if (!text) return null
  const hit = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
  if (!hit) return null
  const date = new Date(Number(hit[1]), Number(hit[2]) - 1, Number(hit[3]))
  return Number.isNaN(date.getTime()) ? null : date
}

const inner = ref(props.defaultValue)
const current = computed(() => props.modelValue ?? inner.value)
const selected = computed(() => parseDate(current.value))

const panel = ref({
  year: (selected.value ?? new Date()).getFullYear(),
  month: (selected.value ?? new Date()).getMonth(),
})

function shiftMonth(delta: number) {
  const next = new Date(panel.value.year, panel.value.month + delta, 1)
  panel.value = { year: next.getFullYear(), month: next.getMonth() }
  emit('panel-change', `${next.getFullYear()}-${pad2(next.getMonth() + 1)}`)
}

const todayKey = toKey(new Date())

const cells = computed(() => {
  const firstDay = new Date(panel.value.year, panel.value.month, 1)
  // 周一开头：getDay() 里周日是 0，先归一成 0=周一
  const leading = (firstDay.getDay() + 6) % 7
  const daysInMonth = new Date(panel.value.year, panel.value.month + 1, 0).getDate()
  const blanks = Array.from({ length: leading }, (_, index) => ({ blank: true as const, id: `blank-${index}` }))
  const days = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1
    const date = `${panel.value.year}-${pad2(panel.value.month + 1)}-${pad2(day)}`
    return { blank: false as const, id: date, day, date }
  })
  return [...blanks, ...days]
})

function pick(date: string) {
  if (props.disabledDate?.(date)) return
  if (props.modelValue === undefined) inner.value = date
  emit('update:modelValue', date)
  emit('change', date)
}
</script>

<template>
  <div class="ds-calendar" :aria-label="ariaLabel">
    <div class="ds-calendar-head">
      <button type="button" class="ds-calendar-nav" aria-label="上个月" @click="shiftMonth(-1)">
        <Icon name="chevron-left" :size="14" />
      </button>
      <span class="ds-calendar-month">{{ panel.year }} 年 {{ panel.month + 1 }} 月</span>
      <button type="button" class="ds-calendar-nav" aria-label="下个月" @click="shiftMonth(1)">
        <Icon name="chevron-right" :size="14" />
      </button>
    </div>
    <div class="ds-calendar-week">
      <span v-for="label in WEEK_LABELS" :key="label" class="ds-calendar-week-cell">{{ label }}</span>
    </div>
    <div class="ds-calendar-grid">
      <template v-for="cell in cells" :key="cell.id">
        <span v-if="cell.blank" class="ds-calendar-cell is-empty" />
        <button
          v-else
          type="button"
          :class="[
            'ds-calendar-cell',
            cell.date === current ? 'is-selected' : '',
            cell.date === todayKey ? 'is-today' : '',
            disabledDate?.(cell.date) ? 'is-disabled' : '',
          ]"
          :disabled="disabledDate?.(cell.date)"
          :aria-current="cell.date === current ? 'date' : undefined"
          @click="pick(cell.date)"
        >
          {{ cell.day }}
        </button>
      </template>
    </div>
  </div>
</template>
