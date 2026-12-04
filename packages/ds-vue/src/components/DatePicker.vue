<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'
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
 * 数据录入 · 日期选择：点一天回填 `YYYY-MM-DD`。
 * 面板固定 42 格，切月时高度不跳；快捷日期可以是函数，避免把「今天」写死成打开页面那天。
 */
export interface DatePreset {
  label: string
  value: string | (() => string)
}

const props = withDefaults(
  defineProps<{
    modelValue?: string
    defaultValue?: string
    placeholder?: string
    ariaLabel?: string
    disabled?: boolean
    /** 禁用某些日期；返回 true 表示该日不可选 */
    disabledDate?: (iso: string) => boolean
    /** 面板左侧的快捷日期；不给时只在底部保留今天 / 清除 */
    presets?: DatePreset[]
  }>(),
  { defaultValue: '', placeholder: '请选择日期', disabled: false, ariaLabel: '日期选择' },
)

const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [value: string] }>()

const PANEL_WIDTH = 288
const PRESET_COLUMN_WIDTH = 88

const innerValue = ref(props.defaultValue)
const current = computed(() => props.modelValue ?? innerValue.value)
const open = ref(false)
const triggerRef = ref<HTMLButtonElement | null>(null)

const today = todayISO()
/** 有快捷列时面板要更宽：多出一列 88px 与 8px 间隙 */
const hasPresets = computed(() => Boolean(props.presets?.length))
const panelWidth = computed(() => (hasPresets.value ? PANEL_WIDTH + PRESET_COLUMN_WIDTH + 8 : PANEL_WIDTH))

const view = ref<MonthView>((() => {
  const base = parseISO(current.value) ?? parseISO(today)!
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

function commit(next: string) {
  if (props.modelValue === undefined) innerValue.value = next
  emit('update:modelValue', next)
  emit('change', next)
}

function openPanel() {
  if (props.disabled) return
  const base = parseISO(current.value) ?? parseISO(today)
  if (base) view.value = { year: base.year, month: base.month }
  open.value = true
}

function togglePanel() {
  if (open.value) close()
  else openPanel()
}

function choose(iso: string) {
  commit(iso)
  close()
}

function pickPreset(preset: DatePreset) {
  const iso = resolvePresetValue(preset.value)
  const parsed = parseISO(iso)
  if (parsed) view.value = { year: parsed.year, month: parsed.month }
  choose(iso)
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
      <span :class="current ? 'sel-value' : 'sel-placeholder'">{{ current || placeholder }}</span>
      <span class="dp-trigger-icon" aria-hidden="true"><Icon name="calendar" :size="14" /></span>
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        :class="['dp-panel', hasPresets ? 'is-with-presets' : '']"
        role="dialog"
        :aria-label="ariaLabel"
        :style="{ top: `${position.top}px`, left: `${position.left}px`, width: `${panelWidth}px` }"
      >
        <div v-if="hasPresets" class="dp-presets" role="group" aria-label="快捷日期">
          <button
            v-for="preset in presets"
            :key="preset.label"
            type="button"
            :class="['dp-preset', resolvePresetValue(preset.value) === current ? 'is-selected' : '']"
            :aria-pressed="resolvePresetValue(preset.value) === current"
            @click="pickPreset(preset)"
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

          <div class="dp-grid">
            <button
              v-for="cell in cells"
              :key="cell.iso"
              type="button"
              :class="[
                'dp-day',
                cell.inMonth ? '' : 'is-outside',
                disabledDate?.(cell.iso) ? 'is-disabled' : '',
                cell.iso === current ? 'is-selected' : '',
                cell.iso === today ? 'is-today' : '',
              ]"
              :aria-label="`${cell.year} 年 ${cell.month + 1} 月 ${cell.day} 日${disabledDate?.(cell.iso) ? '（不可选）' : ''}`"
              :aria-pressed="cell.iso === current"
              :aria-current="cell.iso === today ? 'date' : undefined"
              :aria-disabled="disabledDate?.(cell.iso) || undefined"
              :disabled="disabledDate?.(cell.iso)"
              @click="choose(cell.iso)"
            >
              {{ cell.day }}
            </button>
          </div>

          <div class="dp-foot">
            <button type="button" class="dp-link" @click="choose(today)">今天</button>
            <button
              type="button"
              class="dp-link"
              @click="
                () => {
                  commit('')
                  close()
                }
              "
            >
              清除
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
