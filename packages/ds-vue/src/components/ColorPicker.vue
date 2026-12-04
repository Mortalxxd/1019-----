<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'
import { useFixedPanel } from '../composables/useFixedPanel'
import { clamp01, clampPercent, formatHexColor, hsvaToRgb, parseHexColor, rgbToHsva, type Hsva } from './colorUtils'

/**
 * 数据录入 · 颜色选择器：触发器显示色板与色值，展开是饱和面 + 色相条 + 透明度条 + 十六进制 + 预设。
 * 透明度是独立字段，不拼进色值；色值一律六位大写。
 */
const props = withDefaults(
  defineProps<{
    /** 六位十六进制 `#RRGGBB`；空串表示未选 */
    modelValue: string
    presets?: string[]
    /** 显示透明度条与百分比输入 */
    alpha?: boolean
    alphaValue?: number
    allowClear?: boolean
    disabled?: boolean
    ariaLabel?: string
    placeholder?: string
  }>(),
  {
    presets: () => [],
    alpha: false,
    alphaValue: 100,
    allowClear: false,
    disabled: false,
    ariaLabel: '选择颜色',
    placeholder: '未选择',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
  'update:alphaValue': [percent: number]
  'alpha-change': [percent: number]
}>()

/** 光谱渐变：色相条必须铺真实彩虹，无法用语义变量表达 */
const HUE_SPECTRUM =
  'linear-gradient(to bottom, #FF0000 0%, #FFFF00 17%, #00FF00 33%, #00FFFF 50%, #0000FF 67%, #FF00FF 83%, #FF0000 100%)'

const FALLBACK_HSVA: Hsva = { h: 217, s: 0.86, v: 1 }

const open = ref(false)
const triggerRef = ref<HTMLButtonElement | null>(null)
const areaRef = ref<HTMLDivElement | null>(null)

const parsed = computed(() => parseHexColor(props.modelValue))
const hex = computed(() => (parsed.value ? formatHexColor(parsed.value) : ''))
const percent = computed(() => clampPercent(props.alphaValue))

const hsva = ref<Hsva>(parsed.value ? rgbToHsva(parsed.value) : { ...FALLBACK_HSVA })
const hexText = ref(formatHexColor(parsed.value ?? hsvaToRgb(FALLBACK_HSVA)).slice(1))
const alphaPercent = ref(percent.value)

const opaque = computed(() => formatHexColor(hsvaToRgb(hsva.value)))

/** 外部改了值（表单回填、清空）时对齐内部状态；拖拽产生的回写不再打断 */
watch(
  () => props.modelValue,
  () => {
    const next = parsed.value
    if (!next) return
    if (formatHexColor(next) === opaque.value) return
    hsva.value = rgbToHsva(next)
    hexText.value = formatHexColor(next).slice(1)
  },
)

watch(
  () => props.alphaValue,
  (next) => {
    alphaPercent.value = clampPercent(next)
  },
)

function close() {
  open.value = false
}

const { panelRef, position } = useFixedPanel(open, triggerRef, 'bottom-start', close)

watch(open, (next) => {
  document.removeEventListener('mousedown', onDocPointerDown)
  if (next) document.addEventListener('mousedown', onDocPointerDown)
})

function onDocPointerDown(event: MouseEvent) {
  const target = event.target as Node
  if (panelRef.value?.contains(target) || triggerRef.value?.contains(target)) return
  close()
}

function emitColor(next: string) {
  emit('update:modelValue', next)
  emit('change', next)
}

function commit(next: Hsva) {
  hsva.value = next
  const value = formatHexColor(hsvaToRgb(next))
  hexText.value = value.slice(1)
  emitColor(value)
}

function commitAlpha(value: number) {
  const next = clampPercent(value)
  alphaPercent.value = next
  emit('update:alphaValue', next)
  emit('alpha-change', next)
}

function commitHexText(text: string) {
  const input = parseHexColor(text)
  if (!input) {
    hexText.value = opaque.value.slice(1)
    return
  }
  const next = rgbToHsva(input)
  hsva.value = next
  hexText.value = formatHexColor(hsvaToRgb(next)).slice(1)
  emitColor(formatHexColor(hsvaToRgb(next)))
}

function readRatio(el: HTMLElement, event: PointerEvent, horizontal: boolean) {
  const rect = el.getBoundingClientRect()
  return clamp01(horizontal ? (event.clientX - rect.left) / rect.width : (event.clientY - rect.top) / rect.height)
}

function readArea(event: PointerEvent) {
  const el = areaRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  commit({
    ...hsva.value,
    s: clamp01((event.clientX - rect.left) / rect.width),
    v: 1 - clamp01((event.clientY - rect.top) / rect.height),
  })
}

function onAreaKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    triggerRef.value?.focus()
    return
  }
  const step = event.shiftKey ? 0.1 : 0.02
  if (event.key === 'ArrowLeft') commit({ ...hsva.value, s: clamp01(hsva.value.s - step) })
  else if (event.key === 'ArrowRight') commit({ ...hsva.value, s: clamp01(hsva.value.s + step) })
  else if (event.key === 'ArrowUp') commit({ ...hsva.value, v: clamp01(hsva.value.v + step) })
  else if (event.key === 'ArrowDown') commit({ ...hsva.value, v: clamp01(hsva.value.v - step) })
  else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    close()
    triggerRef.value?.focus()
  } else return
  event.preventDefault()
}

function onHueKeydown(event: KeyboardEvent) {
  const step = event.shiftKey ? 10 : 2
  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') commit({ ...hsva.value, h: (hsva.value.h - step + 360) % 360 })
  else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') commit({ ...hsva.value, h: (hsva.value.h + step) % 360 })
  else return
  event.preventDefault()
}

function onAlphaKeydown(event: KeyboardEvent) {
  const step = event.shiftKey ? 10 : 2
  if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') commitAlpha(alphaPercent.value - step)
  else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') commitAlpha(alphaPercent.value + step)
  else return
  event.preventDefault()
}

function clear() {
  emitColor('')
  close()
  triggerRef.value?.focus()
}
</script>

<template>
  <span class="ds-colorpicker">
    <button
      ref="triggerRef"
      type="button"
      :class="['ds-colorpicker-trigger', open ? 'is-open' : '']"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-label="parsed ? `${ariaLabel}，当前 ${hex}` : ariaLabel"
      :disabled="disabled"
      @click="open = !open"
    >
      <span :class="['ds-colorpicker-swatch', parsed ? '' : 'is-empty']" aria-hidden="true">
        <span
          v-if="parsed"
          class="ds-colorpicker-swatch-fill"
          :style="{ background: hex, opacity: percent / 100 }"
        />
      </span>
      <span :class="['ds-colorpicker-value', parsed ? '' : 'is-placeholder']">
        {{ parsed ? hex : placeholder }}
        <span v-if="parsed && alpha && percent < 100" class="ds-colorpicker-value-alpha">{{ percent }}%</span>
      </span>
      <Icon name="chevron-down" :size="14" class="ds-colorpicker-caret" />
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        class="ds-colorpicker-panel"
        :style="{ top: `${position.top}px`, left: `${position.left}px` }"
        role="dialog"
        :aria-label="ariaLabel"
      >
        <div class="ds-colorpicker-body">
          <div
            ref="areaRef"
            class="ds-colorpicker-area"
            :style="{ background: `hsl(${hsva.h} 100% 50%)` }"
            tabindex="0"
            role="group"
            aria-label="饱和度与明度，方向键微调"
            @pointerdown="
              (event) => {
                (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
                readArea(event)
              }
            "
            @pointermove="
              (event) => {
                if ((event.currentTarget as HTMLElement).hasPointerCapture(event.pointerId)) readArea(event)
              }
            "
            @keydown="onAreaKeydown"
          >
            <span class="ds-colorpicker-area-white" aria-hidden="true" />
            <span class="ds-colorpicker-area-black" aria-hidden="true" />
            <span
              class="ds-colorpicker-thumb"
              :style="{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, background: opaque }"
              aria-hidden="true"
            />
          </div>
          <div
            class="ds-colorpicker-hue"
            :style="{ background: HUE_SPECTRUM }"
            tabindex="0"
            role="slider"
            aria-label="色相"
            aria-valuemin="0"
            aria-valuemax="360"
            :aria-valuenow="Math.round(hsva.h)"
            @pointerdown="
              (event) => {
                const el = event.currentTarget as HTMLElement
                el.setPointerCapture(event.pointerId)
                commit({ ...hsva, h: readRatio(el, event, false) * 360 })
              }
            "
            @pointermove="
              (event) => {
                const el = event.currentTarget as HTMLElement
                if (el.hasPointerCapture(event.pointerId)) commit({ ...hsva, h: readRatio(el, event, false) * 360 })
              }
            "
            @keydown="onHueKeydown"
          >
            <span
              class="ds-colorpicker-hue-thumb"
              :style="{ top: `${(hsva.h / 360) * 100}%`, background: opaque }"
              aria-hidden="true"
            />
          </div>
        </div>

        <div
          v-if="alpha"
          class="ds-colorpicker-alpha"
          tabindex="0"
          role="slider"
          aria-label="透明度"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="alphaPercent"
          @pointerdown="
            (event) => {
              const el = event.currentTarget as HTMLElement
              el.setPointerCapture(event.pointerId)
              commitAlpha(readRatio(el, event, true) * 100)
            }
          "
          @pointermove="
            (event) => {
              const el = event.currentTarget as HTMLElement
              if (el.hasPointerCapture(event.pointerId)) commitAlpha(readRatio(el, event, true) * 100)
            }
          "
          @keydown="onAlphaKeydown"
        >
          <span
            class="ds-colorpicker-alpha-fill"
            :style="{ background: `linear-gradient(to right, transparent, ${opaque})` }"
            aria-hidden="true"
          />
          <span
            class="ds-colorpicker-alpha-thumb"
            :style="{ left: `${alphaPercent}%`, background: opaque }"
            aria-hidden="true"
          />
        </div>

        <div class="ds-colorpicker-foot">
          <label class="ds-colorpicker-hex">
            <span aria-hidden="true">#</span>
            <input
              v-model="hexText"
              aria-label="十六进制色值"
              spellcheck="false"
              @input="hexText = (($event.target as HTMLInputElement).value.replace(/[^0-9a-f]/gi, '').slice(0, 6))"
              @blur="commitHexText(hexText)"
              @keydown.enter.prevent="commitHexText(hexText)"
            />
          </label>
          <label v-if="alpha" class="ds-colorpicker-percent">
            <input
              :value="String(alphaPercent)"
              aria-label="透明度百分比"
              inputmode="numeric"
              @input="
                (event) => {
                  const digits = ((event.target as HTMLInputElement).value || '').replace(/[^\d]/g, '').slice(0, 3)
                  commitAlpha(digits === '' ? 0 : Number(digits))
                }
              "
            />
            <span aria-hidden="true">%</span>
          </label>
          <button v-if="allowClear" type="button" class="ds-colorpicker-clear" @click="clear">清除</button>
        </div>

        <div v-if="presets.length" class="ds-colorpicker-presets">
          <button
            v-for="preset in presets"
            :key="preset"
            type="button"
            :class="['ds-colorpicker-preset', parseHexColor(preset) && formatHexColor(parseHexColor(preset)!) === opaque ? 'is-selected' : '']"
            :style="{ background: preset }"
            :title="preset"
            :aria-label="`使用 ${preset}`"
            :aria-pressed="Boolean(parseHexColor(preset) && formatHexColor(parseHexColor(preset)!) === opaque)"
            @click="parseHexColor(preset) && commit(rgbToHsva(parseHexColor(preset)!))"
          />
        </div>
      </div>
    </Teleport>
  </span>
</template>
