<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

/** 数据展示 · 统计数值：说明 + 数值 + 单位排成一组，数字带千分位 */
const props = withDefaults(
  defineProps<{
    title?: string
    value: number | string
    /** 小数位；给了就按精度补零 */
    precision?: number
    prefix?: string
    suffix?: string
    /** 千分位分隔，默认开；编号类应关掉 */
    groupSeparator?: boolean
    tone?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
    size?: 'default' | 'lg'
    hint?: string
    /** 倒计时剩余秒数；给了就按 mm:ss 展示并每秒递减 */
    countDown?: number
  }>(),
  { groupSeparator: true, tone: 'default', size: 'default' },
)

const emit = defineEmits<{ 'count-down-end': [] }>()

const STAT_TONE: Record<string, string> = {
  default: '',
  primary: 'is-primary',
  success: 'is-success',
  warning: 'is-warning',
  danger: 'is-danger',
}

const remaining = ref(props.countDown ?? 0)
let timer: number | undefined

const stop = () => {
  if (timer !== undefined) {
    window.clearTimeout(timer)
    timer = undefined
  }
}

function tick() {
  stop()
  if (props.countDown === undefined) return
  if (remaining.value <= 0) {
    emit('count-down-end')
    return
  }
  timer = window.setTimeout(() => {
    remaining.value -= 1
    tick()
  }, 1000)
}

watch(
  () => props.countDown,
  (next) => {
    remaining.value = next ?? 0
    tick()
  },
  { immediate: true },
)

onBeforeUnmount(stop)

const pad2 = (input: number) => String(input).padStart(2, '0')

const formatted = computed(() => {
  if (typeof props.value !== 'number') return props.value
  const fixed = props.precision !== undefined ? props.value.toFixed(props.precision) : String(props.value)
  if (!props.groupSeparator) return fixed
  const [int, decimal] = fixed.split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return decimal === undefined ? grouped : `${grouped}.${decimal}`
})

const displayValue = computed(() => {
  if (props.countDown === undefined) return formatted.value
  const total = Math.max(0, remaining.value)
  const hours = Math.floor(total / 3600)
  const mmss = `${pad2(Math.floor((total % 3600) / 60))}:${pad2(total % 60)}`
  return hours > 0 ? `${pad2(hours)}:${mmss}` : mmss
})

const classes = computed(() => ['ds-statistic', props.size === 'lg' ? 'is-lg' : ''].filter(Boolean).join(' '))
const valueClass = computed(() => ['ds-statistic-value', STAT_TONE[props.tone]].filter(Boolean).join(' '))
</script>

<template>
  <div :class="classes">
    <span v-if="title" class="ds-statistic-title">{{ title }}</span>
    <span :class="valueClass">
      <span v-if="prefix" class="ds-statistic-affix">{{ prefix }}</span>
      <span class="ds-statistic-number">{{ displayValue }}</span>
      <span v-if="suffix" class="ds-statistic-affix">{{ suffix }}</span>
    </span>
    <span v-if="hint" class="ds-statistic-hint">{{ hint }}</span>
  </div>
</template>
