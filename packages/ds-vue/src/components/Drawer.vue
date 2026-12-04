<script setup lang="ts">
import { computed, useSlots } from 'vue'
import Icon from '../icons/Icon.vue'
import OverlayShell from './OverlayShell.vue'

/** 浮层 · 侧边抽屉；默认 420，也可用 'sm'(320) / 'lg'(560) 或直接给数字 */
const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    width?: number | 'sm' | 'default' | 'lg'
    maskClosable?: boolean
    keyboard?: boolean
    closable?: boolean
    /** 传 false 表示不需要底部 */
    footer?: boolean
    ariaLabel?: string
  }>(),
  { width: 'default', maskClosable: true, keyboard: true, closable: true, footer: false },
)

/* 与 Modal 同口径：open 走 defineModel，父级写 v-model:open 就能被关闭按钮 / 遮罩 / Esc 收起；
   只写 `:open` + `@close` 的旧用法仍然有效（close 事件照发）。 */
const open = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{ close: []; 'after-close': [] }>()

function requestClose() {
  open.value = false
  emit('close')
}

const slots = useSlots()
const titleId = `ds-drawer-title-${Math.random().toString(36).slice(2, 8)}`
const preset = computed(() => (typeof props.width === 'string' ? props.width : null))
const panelClass = computed(() =>
  ['drw-panel', preset.value && preset.value !== 'default' ? `is-${preset.value}` : ''].filter(Boolean).join(' '),
)
const panelStyle = computed(() => (typeof props.width === 'number' ? { width: `${props.width}px` } : undefined))
const hasFooter = computed(() => props.footer || Boolean(slots.footer))
</script>

<template>
  <OverlayShell
    :open="open"
    :mask-closable="maskClosable"
    :keyboard="keyboard"
    layer-class-name="is-drawer"
    :labelled-by="title ? titleId : undefined"
    :aria-label="title ? undefined : ariaLabel"
    @request-close="requestClose"
    @after-close="emit('after-close')"
  >
    <div :class="panelClass" :style="panelStyle">
      <div v-if="title || closable" class="drw-head">
        <div class="drw-head-text">
          <h2 v-if="title" :id="titleId" class="drw-title">{{ title }}</h2>
          <p v-if="description" class="drw-desc">{{ description }}</p>
        </div>
        <button v-if="closable" type="button" class="drw-close" aria-label="关闭" @click="emit('close')">
          <Icon name="x" :size="16" :stroke-width="2.4" />
        </button>
      </div>
      <div class="drw-body"><slot /></div>
      <div v-if="hasFooter" class="drw-foot"><slot name="footer" /></div>
    </div>
  </OverlayShell>
</template>
