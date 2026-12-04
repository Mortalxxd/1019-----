<script setup lang="ts">
import { computed, useSlots } from 'vue'
import Icon from '../icons/Icon.vue'
import Button from './Button.vue'
import Spinner from './Spinner.vue'
import OverlayShell from './OverlayShell.vue'

/**
 * 浮层 · 居中弹窗。面板视觉复用 `.mdl` 样式；壳层负责 portal / 遮罩 / 滚动锁定 / 焦点陷阱 / ESC。
 * 底部操作区：给 `#footer` 插槽就按插槽渲染，否则渲染「取消 / 确定」默认对。
 */
const props = withDefaults(
  defineProps<{
    title?: string
    /** 标题下方说明，用于需要解释「为什么」的弹窗 */
    description?: string
    /** 沿用既有口径：sm 400（确认）/ md 520 / lg 640 / xl 820 */
    size?: 'sm' | 'md' | 'lg' | 'xl'
    /**
     * 数字宽度（px）。原型常写 `width="min(1500px, 96vw)"` 这类精确值，四档取整永远差一截。
     * 传数字就按它走（仍受 `100vw - 32px` 上限约束），不传则用 `size` 档位。
     */
    width?: number
    maskClosable?: boolean
    keyboard?: boolean
    /** 右上角关闭按钮，默认 true */
    closable?: boolean
    /** 确认类按钮的加载态；加载中禁止关闭，避免半途中断 */
    loading?: boolean
    /** 传 false 表示不需要底部 */
    footer?: boolean
    ariaLabel?: string
  }>(),
  {
    size: 'md',
    maskClosable: true,
    keyboard: true,
    closable: true,
    loading: false,
    footer: true,
  },
)

/**
 * 开合状态：`v-model:open` 可受控（关闭时会把模型置 false，父级自动同步）。
 * 用 defineModel 而不是普通 boolean prop —— 普通 prop 写不回去，`v-model:open` 就成了摆设：
 * 点 X / 按 Esc / 点遮罩都只 emit('close')，父级的 ref 不会变，弹窗关不掉。
 */
const open = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{ close: []; 'after-close': []; confirm: [] }>()

const slots = useSlots()
const titleId = `ds-modal-title-${Math.random().toString(36).slice(2, 8)}`
const panelClass = computed(() => `mdl ds-modal-size-${props.size}`)
/* 数字宽度：走行内 style，并把 max-width 一起放宽到「视口 - 32px」——
   只写 width 会被 .mdl 的 max-width 档位（如 820）截住，看起来像没生效 */
const panelStyle = computed(() =>
  props.width ? { width: `${props.width}px`, maxWidth: 'calc(100vw - 32px)' } : undefined,
)
const hasFooterSlot = computed(() => Boolean(slots.footer))

function requestClose() {
  if (props.loading) return
  /* 先写回模型（有 v-model:open 的父级会同步收起），再发既有事件（`:open` + `@close` 的旧用法不受影响） */
  open.value = false
  emit('close')
}
</script>

<template>
  <OverlayShell
    :open="open"
    :mask-closable="maskClosable"
    :keyboard="keyboard"
    layer-class-name="is-modal"
    :labelled-by="title ? titleId : undefined"
    :aria-label="title ? undefined : ariaLabel"
    @request-close="requestClose"
    @after-close="emit('after-close')"
  >
    <div :class="panelClass" :style="panelStyle">
      <div v-if="title || closable || $slots.head" class="mdl-head">
        <slot name="head">
          <h2 v-if="title" :id="titleId" class="mdl-title">{{ title }}</h2>
          <button v-if="closable" type="button" class="mdl-close" aria-label="关闭" @click="requestClose">
            <Icon name="x" :size="16" :stroke-width="2.4" />
          </button>
        </slot>
      </div>
      <div v-if="$slots.subheader" class="mdl-subhead"><slot name="subheader" /></div>
      <div class="mdl-body">
        <p v-if="description" class="mdl-desc">{{ description }}</p>
        <slot />
      </div>
      <div v-if="footer" class="mdl-foot">
        <slot v-if="hasFooterSlot" name="footer" />
        <template v-else>
          <Button variant="tertiary" :disabled="loading" @click="requestClose">取消</Button>
          <Button variant="primary" :disabled="loading" @click="emit('confirm')">
            <Spinner v-if="loading" size="sm" tone="inherit" label="" />
            确定
          </Button>
        </template>
      </div>
    </div>
  </OverlayShell>
</template>
