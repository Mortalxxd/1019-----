<script setup lang="ts">
import { computed, ref } from 'vue'

/**
 * 数据录入 · 滑块：单值拖动，键盘微调（←→ 一步、PgUp/PgDn 十步、Home/End 两端）。
 * 原生 range 的样式在各浏览器不一致，因此自绘轨道与滑块。
 */
export interface SliderMark {
  value: number
  label: string
}

const props = withDefaults(
  defineProps<{
    modelValue: number
    min?: number
    max?: number
    step?: number
    disabled?: boolean
    /** 右端显示当前值 */
    showValue?: boolean
    /** 刻度说明，只用于标注，不改变可选值 */
    marks?: SliderMark[]
    ariaLabel?: string
  }>(),
  { min: 0, max: 100, step: 1, disabled: false, showValue: true, ariaLabel: '滑块' },
)

const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

const trackRef = ref<HTMLDivElement | null>(null)
const decimalsOf = (step: number) => {
  const text = String(step)
  return text.includes('.') ? text.split('.')[1].length : 0
}

const digits = computed(() => decimalsOf(props.step))
const span = computed(() => props.max - props.min || 1)
const percent = computed(() => Math.min(100, Math.max(0, ((props.modelValue - props.min) / span.value) * 100)))
const display = computed(() => String(Number(props.modelValue.toFixed(digits.value))))

function snap(raw: number) {
  const stepped = Math.round((raw - props.min) / props.step) * props.step + props.min
  return Number(Math.min(props.max, Math.max(props.min, stepped)).toFixed(digits.value))
}

function readFromPointer(event: { clientX: number }) {
  const el = trackRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (!rect.width) return
  emit('update:modelValue', snap(props.min + ((event.clientX - rect.left) / rect.width) * span.value))
}

function onPointerDown(event: PointerEvent) {
  if (props.disabled) return
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  readFromPointer(event)
}

function onPointerMove(event: PointerEvent) {
  if (props.disabled) return
  if (!(event.currentTarget as HTMLElement).hasPointerCapture(event.pointerId)) return
  readFromPointer(event)
}

function onKeydown(event: KeyboardEvent) {
  if (props.disabled) return
  const big = props.step * 10
  if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') emit('update:modelValue', snap(props.modelValue - props.step))
  else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') emit('update:modelValue', snap(props.modelValue + props.step))
  else if (event.key === 'PageDown') emit('update:modelValue', snap(props.modelValue - big))
  else if (event.key === 'PageUp') emit('update:modelValue', snap(props.modelValue + big))
  else if (event.key === 'Home') emit('update:modelValue', props.min)
  else if (event.key === 'End') emit('update:modelValue', props.max)
  else return
  event.preventDefault()
}

const markLeft = (value: number) => `${(((value - props.min) / span.value) * 100).toFixed(2)}%`
</script>

<template>
  <div :class="['ds-slider', disabled ? 'is-disabled' : '']">
    <div class="ds-slider-main">
      <div
        ref="trackRef"
        class="ds-slider-track"
        role="slider"
        :tabindex="disabled ? -1 : 0"
        :aria-label="ariaLabel"
        :aria-valuemin="min"
        :aria-valuemax="max"
        :aria-valuenow="modelValue"
        :aria-disabled="disabled || undefined"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @keydown="onKeydown"
      >
        <span class="ds-slider-rail" aria-hidden="true" />
        <span class="ds-slider-fill" :style="{ width: `${percent}%` }" aria-hidden="true" />
        <span class="ds-slider-thumb" :style="{ left: `${percent}%` }" aria-hidden="true" />
      </div>
      <span v-if="showValue" class="ds-slider-value">{{ display }}</span>
    </div>
    <div v-if="marks && marks.length" class="ds-slider-marks" aria-hidden="true">
      <span v-for="mark in marks" :key="mark.value" class="ds-slider-mark" :style="{ left: markLeft(mark.value) }">
        {{ mark.label }}
      </span>
    </div>
  </div>
</template>
