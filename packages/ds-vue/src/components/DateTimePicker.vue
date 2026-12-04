<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'
import Button from './Button.vue'
import { useFixedPanel } from '../composables/useFixedPanel'
import {
  WEEKDAY_LABELS,
  buildMonthCells,
  pad2,
  parseISO,
  scrollColumnTo,
  shiftMonth,
  todayISO,
  type MonthView,
} from './dateShared'

/**
 * 数据录入 · 日期时间：左边点日期、右边点时分，一次落成 `YYYY-MM-DD HH:mm`。
 * 打开时把时分列滚到已选档位，否则永远停在 00:00。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string
    defaultValue?: string
    placeholder?: string
    ariaLabel?: string
    disabled?: boolean
    /** 分钟档位；同时决定分钟列的候选个数 */
    minuteStep?: number
    disabledDate?: (iso: string) => boolean
  }>(),
  { defaultValue: '', placeholder: '请选择日期时间', disabled: false, minuteStep: 5, ariaLabel: '日期时间选择' },
)

const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [value: string] }>()

const PANEL_WIDTH = 414
const HOURS = Array.from({ length: 24 }, (_, index) => pad2(index))
/** 与 `.dtp-time` 的行高一致，用于把滚动位置换算成档位序号 */
const TIME_ROW_HEIGHT = 28

interface Draft {
  date: string
  hour: string
  minute: string
}

function buildMinutes(step: number) {
  const safeStep = Math.max(1, Math.min(30, step))
  const slots: string[] = []
  for (let value = 0; value < 60; value += safeStep) slots.push(pad2(value))
  return slots
}

function parseDateTime(value: string | undefined) {
  const match = value ? /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(value) : null
  if (!match) return null
  return { date: `${match[1]}-${match[2]}-${match[3]}`, hour: match[4], minute: match[5] }
}

function nowDraft(minutes: string[]): Draft {
  const now = new Date()
  const target = now.getMinutes()
  /* 取不超过当前分钟的最近一档，避免「此刻」落到未来 */
  const minute = [...minutes].reverse().find((slot) => Number(slot) <= target) ?? minutes[0]
  return { date: todayISO(), hour: pad2(now.getHours()), minute }
}

const formatDateTime = (draft: Draft) => `${draft.date} ${draft.hour}:${draft.minute}`

const minutes = computed(() => buildMinutes(props.minuteStep))
const innerValue = ref(props.defaultValue)
const current = computed(() => props.modelValue ?? innerValue.value)
const open = ref(false)
const draft = ref<Draft>(parseDateTime(current.value) ?? nowDraft(minutes.value))
const triggerRef = ref<HTMLButtonElement | null>(null)
const hourListRef = ref<HTMLDivElement | null>(null)
const minuteListRef = ref<HTMLDivElement | null>(null)
const today = todayISO()

const view = ref<MonthView>((() => {
  const base = parseISO(parseDateTime(current.value)?.date) ?? parseISO(today)!
  return { year: base.year, month: base.month }
})())

function close() {
  open.value = false
}

const { panelRef, position } = useFixedPanel(open, triggerRef, 'bottom-start', close)

watch(open, async (next) => {
  document.removeEventListener('mousedown', onDocPointerDown)
  document.removeEventListener('keydown', onDocKeydown)
  if (!next) return
  document.addEventListener('mousedown', onDocPointerDown)
  document.addEventListener('keydown', onDocKeydown)
  await nextTick()
  scrollColumnTo(hourListRef.value, HOURS, draft.value.hour, TIME_ROW_HEIGHT)
  scrollColumnTo(minuteListRef.value, minutes.value, draft.value.minute, TIME_ROW_HEIGHT)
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

function commit(next: string) {
  if (props.modelValue === undefined) innerValue.value = next
  emit('update:modelValue', next)
  emit('change', next)
}

function openPanel() {
  if (props.disabled) return
  draft.value = parseDateTime(current.value) ?? nowDraft(minutes.value)
  const base = parseISO(draft.value.date)
  if (base) view.value = { year: base.year, month: base.month }
  open.value = true
}

function togglePanel() {
  if (open.value) close()
  else openPanel()
}

function pickNow() {
  draft.value = nowDraft(minutes.value)
  const base = parseISO(draft.value.date)
  if (base) view.value = { year: base.year, month: base.month }
}

function moveMonth(delta: number) {
  view.value = shiftMonth(view.value, delta)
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
      <span :class="current ? 'sel-value dp-range-value' : 'sel-placeholder'">{{ current || placeholder }}</span>
      <span class="dp-trigger-icon" aria-hidden="true"><Icon name="calendar" :size="14" /></span>
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        class="dp-panel dtp-panel"
        role="dialog"
        :aria-label="ariaLabel"
        :style="{ top: `${position.top}px`, left: `${position.left}px`, width: `${PANEL_WIDTH}px` }"
      >
        <div class="dtp-body">
          <div class="dtp-calendar">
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

            <div class="dp-grid">
              <button
                v-for="cell in cells"
                :key="cell.iso"
                type="button"
                :class="[
                  'dp-day',
                  cell.inMonth ? '' : 'is-outside',
                  disabledDate?.(cell.iso) ? 'is-disabled' : '',
                  cell.iso === draft.date ? 'is-selected' : '',
                  cell.iso === today ? 'is-today' : '',
                ]"
                :aria-label="`${cell.year} 年 ${cell.month + 1} 月 ${cell.day} 日${disabledDate?.(cell.iso) ? '（不可选）' : ''}`"
                :aria-pressed="cell.iso === draft.date"
                :aria-disabled="disabledDate?.(cell.iso) || undefined"
                :disabled="disabledDate?.(cell.iso)"
                @click="draft = { ...draft, date: cell.iso }"
              >
                {{ cell.day }}
              </button>
            </div>
          </div>

          <div class="dtp-times">
            <div class="dtp-col">
              <span class="dtp-col-title">时</span>
              <div ref="hourListRef" class="dtp-list" role="listbox" aria-label="小时">
                <button
                  v-for="hour in HOURS"
                  :key="hour"
                  type="button"
                  role="option"
                  :aria-selected="draft.hour === hour"
                  :class="['dtp-time', draft.hour === hour ? 'is-active' : '']"
                  @click="draft = { ...draft, hour }"
                >
                  {{ hour }}
                </button>
              </div>
            </div>
            <div class="dtp-col">
              <span class="dtp-col-title">分</span>
              <div ref="minuteListRef" class="dtp-list" role="listbox" aria-label="分钟">
                <button
                  v-for="minute in minutes"
                  :key="minute"
                  type="button"
                  role="option"
                  :aria-selected="draft.minute === minute"
                  :class="['dtp-time', draft.minute === minute ? 'is-active' : '']"
                  @click="draft = { ...draft, minute }"
                >
                  {{ minute }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="dp-foot is-range">
          <span class="dp-range-summary">{{ formatDateTime(draft) }}</span>
          <div class="dp-foot-actions">
            <button type="button" class="dp-link" @click="pickNow">此刻</button>
            <Button variant="tertiary" size="small" @click="close">取消</Button>
            <Button
              variant="primary"
              size="small"
              @click="
                () => {
                  commit(formatDateTime(draft))
                  close()
                }
              "
            >
              确定
            </Button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
