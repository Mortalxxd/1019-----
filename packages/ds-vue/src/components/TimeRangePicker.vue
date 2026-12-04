<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'
import Button from './Button.vue'
import { useFixedPanel } from '../composables/useFixedPanel'
import { scrollColumnTo } from './dateShared'

/**
 * 数据录入 · 时间段：左右两列点开始 / 结束，给了快捷时段。
 * 选开始晚于结束、或结束早于开始时会互相推一格，不会留下反向区间。
 */
export interface TimeRange {
  start: string
  end: string
}

export interface TimeRangePreset {
  label: string
  start: string
  end: string
}

const props = withDefaults(
  defineProps<{
    modelValue?: TimeRange | null
    defaultValue?: TimeRange | null
    placeholder?: string
    ariaLabel?: string
    /** 分钟档位，默认 30 分钟一档 */
    step?: number
    /** 快捷时段，默认「全天 / 上午 / 下午 / 夜间」 */
    presets?: TimeRangePreset[]
    disabled?: boolean
  }>(),
  {
    defaultValue: null,
    placeholder: '请选择时间段',
    ariaLabel: '时间段选择',
    step: 30,
    disabled: false,
    presets: () => [
      { label: '全天', start: '00:00', end: '23:30' },
      { label: '上午', start: '08:00', end: '12:00' },
      { label: '下午', start: '13:00', end: '18:00' },
      { label: '夜间', start: '18:00', end: '22:00' },
    ],
  },
)

const emit = defineEmits<{ 'update:modelValue': [value: TimeRange]; change: [value: TimeRange] }>()

const PANEL_WIDTH = 336
const TIME_ROW_HEIGHT = 28

function buildSlots(step: number) {
  const slots: string[] = []
  for (let minutes = 0; minutes < 24 * 60; minutes += step) {
    slots.push(`${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`)
  }
  return slots
}

const inner = ref<TimeRange | null>(props.defaultValue)
const current = computed<TimeRange | null>(() => props.modelValue ?? inner.value)
const open = ref(false)
const draft = ref<TimeRange | null>(current.value ? { ...current.value } : null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const startListRef = ref<HTMLDivElement | null>(null)
const endListRef = ref<HTMLDivElement | null>(null)

const slots = computed(() => buildSlots(props.step))

function close() {
  open.value = false
}

const { panelRef, position } = useFixedPanel(open, triggerRef, 'bottom-start', close)

watch(open, async (next) => {
  document.removeEventListener('keydown', onDocKeydown)
  document.removeEventListener('mousedown', onDocPointerDown)
  if (!next) return
  document.addEventListener('keydown', onDocKeydown)
  document.addEventListener('mousedown', onDocPointerDown)
  await nextTick()
  scrollColumnTo(startListRef.value, slots.value, draft.value?.start, TIME_ROW_HEIGHT)
  scrollColumnTo(endListRef.value, slots.value, draft.value?.end, TIME_ROW_HEIGHT)
})

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

function onDocPointerDown(event: MouseEvent) {
  const target = event.target as Node
  if (triggerRef.value?.contains(target) || panelRef.value?.contains(target)) return
  close()
}

const displayValue = computed(() =>
  current.value?.start && current.value?.end ? `${current.value.start} - ${current.value.end}` : '',
)

function commit(next: TimeRange) {
  if (props.modelValue === undefined) inner.value = next
  emit('update:modelValue', next)
  emit('change', next)
  close()
}

function openPanel() {
  if (props.disabled) return
  draft.value = current.value?.start && current.value?.end ? { ...current.value } : { start: '08:00', end: '18:00' }
  open.value = true
}

function togglePanel() {
  if (props.disabled) return
  if (open.value) close()
  else openPanel()
}

function pickStart(slot: string) {
  const base = draft.value ?? { start: slot, end: '18:00' }
  if (slot < base.end) draft.value = { start: slot, end: base.end }
  else {
    const nextIndex = Math.min(slots.value.indexOf(slot) + 1, slots.value.length - 1)
    draft.value = { start: slot, end: slots.value[nextIndex] }
  }
}

function pickEnd(slot: string) {
  const base = draft.value ?? { start: '08:00', end: slot }
  if (slot > base.start) draft.value = { start: base.start, end: slot }
  else {
    const prevIndex = Math.max(slots.value.indexOf(slot) - 1, 0)
    draft.value = { start: slots.value[prevIndex], end: slot }
  }
}
</script>

<template>
  <div class="sel-wrap">
    <button
      ref="triggerRef"
      type="button"
      :class="['sel', 'dp-trigger', open ? 'is-focus is-open' : '', disabled ? 'is-disabled' : '']"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-label="ariaLabel"
      :disabled="disabled"
      @click="togglePanel"
    >
      <span :class="displayValue ? 'sel-value' : 'sel-placeholder'">{{ displayValue || placeholder }}</span>
      <span class="dp-trigger-icon" aria-hidden="true"><Icon name="clock" :size="14" /></span>
    </button>

    <Teleport to="body">
      <div
        v-if="open && draft"
        ref="panelRef"
        class="trp-panel"
        role="dialog"
        :aria-label="ariaLabel"
        :style="{ top: `${position.top}px`, left: `${position.left}px`, width: `${PANEL_WIDTH}px` }"
      >
        <div class="trp-presets">
          <button
            v-for="preset in presets"
            :key="preset.label"
            type="button"
            :class="['trp-preset', draft.start === preset.start && draft.end === preset.end ? 'is-selected' : '']"
            :aria-pressed="draft.start === preset.start && draft.end === preset.end"
            @click="draft = { start: preset.start, end: preset.end }"
          >
            {{ preset.label }}
          </button>
        </div>

        <div class="trp-cols">
          <div class="trp-col">
            <span class="trp-col-title">开始时间</span>
            <div ref="startListRef" class="trp-list" role="listbox" aria-label="开始时间">
              <button
                v-for="slot in slots"
                :key="`start-${slot}`"
                type="button"
                role="option"
                :aria-selected="draft.start === slot"
                :class="['trp-time', draft.start === slot ? 'is-active' : '']"
                @click="pickStart(slot)"
              >
                {{ slot }}
              </button>
            </div>
          </div>
          <div class="trp-col">
            <span class="trp-col-title">结束时间</span>
            <div ref="endListRef" class="trp-list" role="listbox" aria-label="结束时间">
              <button
                v-for="slot in slots"
                :key="`end-${slot}`"
                type="button"
                role="option"
                :aria-selected="draft.end === slot"
                :class="['trp-time', draft.end === slot ? 'is-active' : '']"
                @click="pickEnd(slot)"
              >
                {{ slot }}
              </button>
            </div>
          </div>
        </div>

        <div class="trp-foot">
          <span class="trp-summary">{{ draft.start }} - {{ draft.end }}</span>
          <div class="trp-foot-actions">
            <Button variant="tertiary" size="small" @click="close">取消</Button>
            <Button variant="primary" size="small" @click="commit({ start: draft.start, end: draft.end })">
              确定
            </Button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
