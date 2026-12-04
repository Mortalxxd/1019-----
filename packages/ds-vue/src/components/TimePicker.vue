<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'
import Button from './Button.vue'
import { useFixedPanel } from '../composables/useFixedPanel'
import { scrollColumnTo } from './dateShared'

/**
 * 数据录入 · 时间选择：时 / 分（可含秒）三列点选，确定后回填 `HH:mm[:ss]`。
 * 点选只改草稿，按「确定」才落值 —— 不然滚一下列就提交一次，撤销不回来。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string
    defaultValue?: string
    placeholder?: string
    minuteStep?: number
    hourStep?: number
    /** 是否显示「秒」列；此时值格式为 `HH:mm:ss` */
    showSeconds?: boolean
    secondStep?: number
    disabled?: boolean
    clearable?: boolean
    ariaLabel?: string
  }>(),
  {
    defaultValue: '',
    placeholder: '请选择时间',
    minuteStep: 5,
    hourStep: 1,
    showSeconds: false,
    secondStep: 1,
    disabled: false,
    clearable: false,
    ariaLabel: '时间选择',
  },
)

const emit = defineEmits<{ 'update:modelValue': [value: string]; change: [value: string] }>()

const PANEL_WIDTH = 220
const TIME_ROW_HEIGHT = 28

const pad = (value: number) => String(value).padStart(2, '0')

function buildSlots(total: number, step: number) {
  const safeStep = Math.max(1, Math.floor(step))
  const out: string[] = []
  for (let value = 0; value < total; value += safeStep) out.push(pad(value))
  return out
}

function parseTime(text: string | undefined) {
  if (!text) return null
  const hit = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/.exec(text.trim())
  if (!hit) return null
  const hour = Number(hit[1])
  const minute = Number(hit[2])
  const second = hit[3] ? Number(hit[3]) : 0
  if (hour > 23 || minute > 59 || second > 59) return null
  return { hour: pad(hour), minute: pad(minute), second: pad(second) }
}

const inner = ref(props.defaultValue)
const current = computed(() => props.modelValue ?? inner.value)
const open = ref(false)
const draft = ref({ hour: '08', minute: '00', second: '00' })
const triggerRef = ref<HTMLButtonElement | null>(null)
const hourListRef = ref<HTMLDivElement | null>(null)
const minuteListRef = ref<HTMLDivElement | null>(null)
const secondListRef = ref<HTMLDivElement | null>(null)

const hours = computed(() => buildSlots(24, props.hourStep))
const minutes = computed(() => buildSlots(60, props.minuteStep))
const seconds = computed(() => buildSlots(60, props.secondStep))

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
  // 只在打开时定位到已选档位，之后让用户自己滚
  await nextTick()
  scrollColumnTo(hourListRef.value, hours.value, draft.value.hour, TIME_ROW_HEIGHT)
  scrollColumnTo(minuteListRef.value, minutes.value, draft.value.minute, TIME_ROW_HEIGHT)
  if (props.showSeconds) scrollColumnTo(secondListRef.value, seconds.value, draft.value.second, TIME_ROW_HEIGHT)
})

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

function onDocPointerDown(event: MouseEvent) {
  const target = event.target as Node
  if (triggerRef.value?.contains(target) || panelRef.value?.contains(target)) return
  close()
}

const parsedCurrent = computed(() => parseTime(current.value))
const display = computed(() =>
  parsedCurrent.value
    ? `${parsedCurrent.value.hour}:${parsedCurrent.value.minute}${props.showSeconds ? `:${parsedCurrent.value.second}` : ''}`
    : '',
)
const draftText = computed(
  () => `${draft.value.hour}:${draft.value.minute}${props.showSeconds ? `:${draft.value.second}` : ''}`,
)

function openPanel() {
  if (props.disabled) return
  draft.value = parseTime(current.value) ?? { hour: '08', minute: '00', second: '00' }
  open.value = true
}

function commit(next: string) {
  if (props.modelValue === undefined) inner.value = next
  emit('update:modelValue', next)
  emit('change', next)
  close()
}

function clear() {
  if (props.modelValue === undefined) inner.value = ''
  emit('update:modelValue', '')
  emit('change', '')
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
      @click="open ? close() : openPanel()"
    >
      <span :class="display ? 'sel-value' : 'sel-placeholder'">{{ display || placeholder }}</span>
      <span
        v-if="clearable && display && !disabled"
        class="inp-clear"
        role="button"
        tabindex="0"
        aria-label="清空时间"
        @click.stop="clear"
        @keydown.enter.stop="clear"
      >
        <Icon name="x" :size="14" :stroke-width="2.4" />
      </span>
      <span v-else class="dp-trigger-icon" aria-hidden="true"><Icon name="clock" :size="14" /></span>
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        class="trp-panel"
        role="dialog"
        :aria-label="ariaLabel"
        :style="{ top: `${position.top}px`, left: `${position.left}px`, width: `${PANEL_WIDTH}px` }"
      >
        <div class="trp-cols">
          <div class="trp-col">
            <span class="trp-col-title">时</span>
            <div ref="hourListRef" class="trp-list" role="listbox" aria-label="小时">
              <button
                v-for="hour in hours"
                :key="`h-${hour}`"
                type="button"
                role="option"
                :aria-selected="draft.hour === hour"
                :class="['trp-time', draft.hour === hour ? 'is-active' : '']"
                @click="draft = { ...draft, hour }"
              >
                {{ hour }}
              </button>
            </div>
          </div>
          <div class="trp-col">
            <span class="trp-col-title">分</span>
            <div ref="minuteListRef" class="trp-list" role="listbox" aria-label="分钟">
              <button
                v-for="minute in minutes"
                :key="`m-${minute}`"
                type="button"
                role="option"
                :aria-selected="draft.minute === minute"
                :class="['trp-time', draft.minute === minute ? 'is-active' : '']"
                @click="draft = { ...draft, minute }"
              >
                {{ minute }}
              </button>
            </div>
          </div>
          <div v-if="showSeconds" class="trp-col">
            <span class="trp-col-title">秒</span>
            <div ref="secondListRef" class="trp-list" role="listbox" aria-label="秒">
              <button
                v-for="second in seconds"
                :key="`s-${second}`"
                type="button"
                role="option"
                :aria-selected="draft.second === second"
                :class="['trp-time', draft.second === second ? 'is-active' : '']"
                @click="draft = { ...draft, second }"
              >
                {{ second }}
              </button>
            </div>
          </div>
        </div>

        <div class="trp-foot">
          <span class="trp-summary">{{ draftText }}</span>
          <div class="trp-foot-actions">
            <Button variant="tertiary" size="small" @click="close">取消</Button>
            <Button variant="primary" size="small" @click="commit(draftText)">确定</Button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
