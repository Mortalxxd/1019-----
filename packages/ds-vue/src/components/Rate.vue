<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../icons/Icon.vue'

/** 数据录入 · 评分：点星打分，可只读展示已有分值 */
const props = withDefaults(
  defineProps<{
    modelValue?: number
    defaultValue?: number
    count?: number
    allowHalf?: boolean
    disabled?: boolean
    /** 只读：能看不能改，仍可被读屏读到 */
    readOnly?: boolean
    /** 右侧显示「4.5 / 5」这类读数 */
    showText?: boolean
    ariaLabel?: string
  }>(),
  { defaultValue: 0, count: 5, allowHalf: false, disabled: false, readOnly: false, showText: false, ariaLabel: '评分' },
)

const emit = defineEmits<{ 'update:modelValue': [value: number]; change: [value: number] }>()

const inner = ref(props.defaultValue)
const hover = ref<number | null>(null)

const isControlled = computed(() => props.modelValue !== undefined)
const current = computed(() => (isControlled.value ? (props.modelValue ?? 0) : inner.value))
const shown = computed(() => hover.value ?? current.value)
const locked = computed(() => props.disabled || props.readOnly)
const stars = computed(() => Array.from({ length: props.count }, (_, index) => index + 1))

/** 开半星时按点击位置就近取：左半边算 n-0.5，右半边算 n */
function pickValue(event: MouseEvent, star: number) {
  if (!props.allowHalf) return star
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  return event.clientX - rect.left < rect.width / 2 ? star - 0.5 : star
}

function commit(next: number) {
  if (locked.value) return
  if (!isControlled.value) inner.value = next
  emit('update:modelValue', next)
  emit('change', next)
}

const fillOf = (star: number) => Math.min(Math.max(shown.value - star + 1, 0), 1)
const fillWidth = (star: number) => {
  const fill = fillOf(star)
  return props.allowHalf ? `${fill * 100}%` : fill >= 1 ? '100%' : '0%'
}
const text = computed(() => (Number.isInteger(current.value) ? String(current.value) : current.value.toFixed(1)))
</script>

<template>
  <span :class="['ds-rate', locked ? 'is-locked' : '']" role="group" :aria-label="ariaLabel">
    <span class="ds-rate-stars">
      <span
        v-for="star in stars"
        :key="star"
        class="ds-rate-star"
        :role="locked ? undefined : 'button'"
        :tabindex="locked ? -1 : 0"
        :aria-label="`${star} 分`"
        @mouseenter="!locked && (hover = pickValue($event, star))"
        @mousemove="!locked && (hover = pickValue($event, star))"
        @mouseleave="!locked && (hover = null)"
        @click="commit(pickValue($event, star))"
        @keydown="
          (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              commit(star)
            }
          }
        "
      >
        <Icon name="star" :size="16" />
        <span class="ds-rate-star-fill" :style="{ width: fillWidth(star) }" aria-hidden="true">
          <Icon name="star" :size="16" variant="filled" />
        </span>
      </span>
    </span>
    <span v-if="showText" class="ds-rate-text">{{ text }}<span class="ds-rate-total"> / {{ count }}</span></span>
  </span>
</template>
