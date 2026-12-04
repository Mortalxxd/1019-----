<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'
import Button from './Button.vue'
import { useFixedPanel } from '../composables/useFixedPanel'
import {
  WEEKDAY_LABELS,
  buildMonthCells,
  parseISO,
  resolvePresetValue,
  shiftMonth,
  todayISO,
  type MonthView,
} from './dateShared'

/**
 * 数据录入 · 日期区间：点起点、再点终点，中间日期连成一段。
 * 区间完整后再点会重开一段 —— 否则用户想换区间得先清空。
 */
export interface DateRange {
  start: string
  end: string
}

export interface DateRangePreset {
  label: string
  start: string | (() => string)
  end: string | (() => string)
}

const props = withDefaults(
  defineProps<{
    modelValue?: DateRange | null
    defaultValue?: DateRange | null
    placeholder?: string
    ariaLabel?: string
    disabled?: boolean
    disabledDate?: (iso: string) => boolean
    presets?: DateRangePreset[]
  }>(),
  { defaultValue: null, placeholder: '请选择日期区间', disabled: false, ariaLabel: '日期区间选择' },
)

const emit = defineEmits<{ 'update:modelValue': [value: DateRange]; change: [value: DateRange] }>()

/* 比单日面板宽一点：底部要同时放下「起始 → 结束」摘要与两个按钮 */
const PANEL_WIDTH = 336

const innerValue = ref<DateRange | null>(props.defaultValue)
const current = computed<DateRange | null>(() => props.modelValue ?? innerValue.value)
const open = ref(false)
const draft = ref<DateRange | null>(current.value)
const triggerRef = ref<HTMLButtonElement | null>(null)
const today = todayISO()

const view = ref<MonthView>((() => {
  const base = parseISO(current.value?.start) ?? parseISO(today)!
  return { year: base.year, month: base.month }
})())

function close() {
  open.value = false
}

const { panelRef, position } = useFixedPanel(open, triggerRef, 'bottom-start', close)

watch(open, (next) => {
  document.removeEventListener('mousedown', onDocPointerDown)
  document.removeEventListener('keydown', onDocKeydown)
  if (!next) return
  document.addEventListener('mousedown', onDocPointerDown)
  document.addEventListener('keydown', onDocKeydown)
})

function onDocPointerDown(event: MouseEvent) {
  const target = event.target as Node
  if (triggerRef.value?.contains(target) || panelRef.value?.contains(target)) return
  close()
}

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

const cells = computed(() => buildMonthCells(view.value))
const complete = computed(() => Boolean(draft.value?.start && draft.value?.end))

const displayValue = computed(() =>
  current.value?.start && current.value?.end ? `${current.value.start} → ${current.value.end}` : '',
)

const summary = computed(() => {
  if (complete.value) return `${draft.value!.start} → ${draft.value!.end}`
  return draft.value?.start ? `${draft.value.start} → 选择结束日` : '选择开始日'
})

function commit(next: DateRange) {
  if (props.modelValue === undefined) innerValue.value = next
  emit('update:modelValue', next)
  emit('change', next)
}

function openPanel() {
  if (props.disabled) return
  draft.value = current.value ? { ...current.value } : null
  const base = parseISO(current.value?.start) ?? parseISO(today)
  if (base) view.value = { year: base.year, month: base.month }
  open.value = true
}

function togglePanel() {
  if (open.value) close()
  else openPanel()
}

/** 第一次点选起点，第二次点选终点；区间已完整时再点则重新开始 */
function pickDay(iso: string) {
  const prev = draft.value
  if (prev?.start && prev.end) draft.value = { start: iso, end: '' }
  else if (!prev?.start) draft.value = { start: iso, end: '' }
  else draft.value = iso < prev.start ? { start: iso, end: prev.start } : { start: prev.start, end: iso }
}

function applyPreset(preset: DateRangePreset) {
  const next = { start: resolvePresetValue(preset.start), end: resolvePresetValue(preset.end) }
  const base = parseISO(next.start)
  if (base) view.value = { year: base.year, month: base.month }
  draft.value = next
}

function moveMonth(delta: number) {
  view.value = shiftMonth(view.value, delta)
}

function confirm() {
  if (!draft.value?.start || !draft.value.end) return
  commit({ start: draft.value.start, end: draft.value.end })
  close()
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
      <span :class="displayValue ? 'sel-value dp-range-value' : 'sel-placeholder'">
        {{ displayValue || placeholder }}
      </span>
      <span class="dp-trigger-icon" aria-hidden="true"><Icon name="calendar" :size="14" /></span>
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        class="dp-panel dp-panel-range"
        role="dialog"
        :aria-label="ariaLabel"
        :style="{ top: `${position.top}px`, left: `${position.left}px`, width: `${PANEL_WIDTH}px` }"
      >
        <div v-if="presets?.length" class="dp-presets is-inline" role="group" aria-label="快捷区间">
          <button
            v-for="preset in presets"
            :key="preset.label"
            type="button"
            :class="[
              'dp-preset',
              draft?.start === resolvePresetValue(preset.start) && draft?.end === resolvePresetValue(preset.end)
                ? 'is-selected'
                : '',
            ]"
            :aria-pressed="
              draft?.start === resolvePresetValue(preset.start) && draft?.end === resolvePresetValue(preset.end)
            "
            @click="applyPreset(preset)"
          >
            {{ preset.label }}
          </button>
        </div>

        <div class="dp-body">
          <div class="dp-head">
            <button type="button" class="dp-nav" aria-label="上个月" @click="moveMonth(-1)">
              <Icon name="chevron-left" :size="12" />
            </button>
            <div class="dp-title" aria-live="polite">{{ view.year }} 年 {{ view.month + 1 }} 月</div>
            <button type="button" class="dp-nav" aria-label="下个月" @click="moveMonth(1)">
              <Icon name="chevron-right" :size="12" />
            </button>
          </div>

          <div class="dp-week" aria-hidden="true">
            <span v-for="label in WEEKDAY_LABELS" :key="label" class="dp-weekday">{{ label }}</span>
          </div>

          <div class="dp-grid is-range">
            <button
              v-for="cell in cells"
              :key="cell.iso"
              type="button"
              :class="[
                'dp-day',
                cell.inMonth ? '' : 'is-outside',
                disabledDate?.(cell.iso) ? 'is-disabled' : '',
                cell.iso === today ? 'is-today' : '',
                draft?.start && cell.iso === draft.start ? 'is-range-start' : '',
                draft?.end && cell.iso === draft.end ? 'is-range-end' : '',
                complete && draft && cell.iso > draft.start && cell.iso < draft.end ? 'is-in-range' : '',
              ]"
              :aria-label="`${cell.year} 年 ${cell.month + 1} 月 ${cell.day} 日${disabledDate?.(cell.iso) ? '（不可选）' : ''}`"
              :aria-pressed="cell.iso === draft?.start || cell.iso === draft?.end"
              :aria-disabled="disabledDate?.(cell.iso) || undefined"
              :disabled="disabledDate?.(cell.iso)"
              @click="pickDay(cell.iso)"
            >
              {{ cell.day }}
            </button>
          </div>

          <div class="dp-foot is-range">
            <span :class="['dp-range-summary', complete ? '' : 'is-empty']">{{ summary }}</span>
            <div class="dp-foot-actions">
              <Button variant="tertiary" size="small" @click="close">取消</Button>
              <Button variant="primary" size="small" :disabled="!complete" @click="confirm">确定</Button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
