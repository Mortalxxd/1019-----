<script setup lang="ts">
import { computed } from 'vue'

/** 数据展示 · 进度条 / 进度环 */
const RING_RADIUS = 20
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

const props = withDefaults(
  defineProps<{
    percent: number
    tone?: 'primary' | 'success' | 'warning' | 'danger'
    type?: 'line' | 'ring'
    showText?: boolean
  }>(),
  { tone: 'primary', type: 'line', showText: true },
)

const value = computed(() => Math.max(0, Math.min(100, Math.round(props.percent))))
const toneClass = computed(() => (props.tone === 'primary' ? '' : ` is-${props.tone}`))
const dashOffset = computed(() => RING_LENGTH * (1 - value.value / 100))
</script>

<template>
  <div v-if="type === 'ring'" class="ds-progress-ring">
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle class="is-track" cx="24" cy="24" :r="RING_RADIUS" />
      <circle
        class="is-bar"
        cx="24"
        cy="24"
        :r="RING_RADIUS"
        :stroke-dasharray="RING_LENGTH"
        :stroke-dashoffset="dashOffset"
      />
    </svg>
    <span>{{ value }}%</span>
  </div>
  <div
    v-else
    :class="['ds-progress', toneClass]"
    role="progressbar"
    :aria-valuenow="value"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <span class="ds-progress-track"><span class="ds-progress-bar" :style="{ width: `${value}%` }" /></span>
    <span v-if="showText" class="ds-progress-text">{{ value }}%</span>
  </div>
</template>
