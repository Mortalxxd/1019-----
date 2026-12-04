<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'
import type { FloatingPlacement } from '../composables/floating'

/** 导航 · 下拉菜单；点空白或 Esc 收起，支持键盘操作 */
export interface DropdownItem {
  key: string
  label?: string
  icon?: string
  /** 右侧快捷键提示 */
  shortcut?: string
  disabled?: boolean
  /** 破坏性操作：文字转危险色 */
  danger?: boolean
  /** 分隔线；为 true 时忽略其余字段 */
  divider?: boolean
}

const props = withDefaults(
  defineProps<{
    items: DropdownItem[]
    trigger?: 'click' | 'hover'
    placement?: FloatingPlacement
    disabled?: boolean
    selectedKey?: string
    ariaLabel?: string
  }>(),
  { trigger: 'click', placement: 'bottom-start', disabled: false, ariaLabel: '操作菜单' },
)

/**
 * 开合状态：`v-model:open` 可受控；不传时组件自己管。
 * 用 defineModel 而不是普通 boolean prop —— 普通 Boolean prop 在没传时会被 Vue 转成 false，
 * 组件就分不出「外部说收起」和「外部没管」。
 */
const openModel = defineModel<boolean | undefined>('open')

const emit = defineEmits<{
  select: [item: DropdownItem]
}>()

const rootRef = ref<HTMLSpanElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLDivElement | null>(null)
const activeIndex = ref(-1)
const position = ref({ top: 0, left: 0 })
let hoverTimer: number | undefined

const PANEL_GAP = 4
const VIEWPORT_PAD = 8

const visible = () => !props.disabled && Boolean(openModel.value)

function setOpen(next: boolean) {
  openModel.value = next
}

function place() {
  const panel = panelRef.value
  const anchor = triggerRef.value
  if (!panel || !anchor) return
  const rect = anchor.getBoundingClientRect()
  const wantAbove = props.placement.startsWith('top')
  const wantEnd = props.placement.endsWith('end')
  const spaceBelow = window.innerHeight - rect.bottom - PANEL_GAP - VIEWPORT_PAD
  const spaceAbove = rect.top - PANEL_GAP - VIEWPORT_PAD
  const openUp = wantAbove ? spaceAbove >= panel.offsetHeight || spaceAbove > spaceBelow : spaceBelow < panel.offsetHeight && spaceAbove > spaceBelow
  const top = openUp
    ? Math.max(VIEWPORT_PAD, rect.top - panel.offsetHeight - PANEL_GAP)
    : Math.min(rect.bottom + PANEL_GAP, window.innerHeight - panel.offsetHeight - VIEWPORT_PAD)
  const rawLeft = wantEnd ? rect.right - panel.offsetWidth : rect.left
  const left = Math.min(Math.max(VIEWPORT_PAD, rawLeft), window.innerWidth - panel.offsetWidth - VIEWPORT_PAD)
  position.value = { top, left }
}

function onDocPointerDown(event: MouseEvent) {
  if (panelRef.value?.contains(event.target as Node)) return
  if (triggerRef.value?.contains(event.target as Node)) return
  setOpen(false)
}

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    setOpen(false)
    triggerRef.value?.querySelector<HTMLElement>('button, a, [role="button"], [tabindex]')?.focus()
  }
}

function syncListeners(next: boolean) {
  window.removeEventListener('mousedown', onDocPointerDown)
  window.removeEventListener('keydown', onDocKeydown)
  window.removeEventListener('scroll', place, true)
  window.removeEventListener('resize', place)
  if (!next) return
  window.addEventListener('mousedown', onDocPointerDown)
  window.addEventListener('keydown', onDocKeydown)
  window.addEventListener('scroll', place, true)
  window.addEventListener('resize', place)
  requestAnimationFrame(() => {
    place()
    panelRef.value?.focus()
  })
}

watch(
  () => visible(),
  async (next) => {
    syncListeners(next)
    if (!next) return
    activeIndex.value = -1
    // flush: 'post' 保证面板已经挂进 DOM，量出来的宽高才是真值
    await nextTick()
    place()
    panelRef.value?.focus()
  },
  { flush: 'post' },
)

function openPanel() {
  if (props.disabled) return
  setOpen(true)
}

function closePanel() {
  window.clearTimeout(hoverTimer)
  setOpen(false)
}

function toggle() {
  if (visible()) closePanel()
  else openPanel()
}

function onTriggerClick() {
  if (props.trigger === 'click') toggle()
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    toggle()
  }
  if (event.key === 'ArrowDown' && !visible()) {
    event.preventDefault()
    openPanel()
  }
}

function onHoverEnter() {
  if (props.trigger !== 'hover') return
  window.clearTimeout(hoverTimer)
  openPanel()
}

function onHoverLeave() {
  if (props.trigger !== 'hover') return
  window.clearTimeout(hoverTimer)
  hoverTimer = window.setTimeout(closePanel, 120)
}

const selectable = () =>
  props.items.map((item, index) => ({ item, index })).filter(({ item }) => !item.divider && !item.disabled)

function move(step: number) {
  const list = selectable()
  if (!list.length) return
  const at = list.findIndex(({ index }) => index === activeIndex.value)
  const next = at < 0 ? (step > 0 ? 0 : list.length - 1) : (at + step + list.length) % list.length
  activeIndex.value = list[next].index
}

function onPanelKeydown(event: KeyboardEvent) {
  const list = selectable()
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    move(1)
    return
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    move(-1)
    return
  }
  if (event.key === 'Home') {
    event.preventDefault()
    activeIndex.value = list[0]?.index ?? -1
    return
  }
  if (event.key === 'End') {
    event.preventDefault()
    activeIndex.value = list[list.length - 1]?.index ?? -1
    return
  }
  if (event.key === 'Escape' || event.key === 'Tab') {
    event.preventDefault()
    closePanel()
    return
  }
  if (event.key === 'Enter' || event.key === ' ') {
    const hit = props.items[activeIndex.value]
    if (hit && !hit.divider && !hit.disabled) {
      event.preventDefault()
      emit('select', hit)
      closePanel()
    }
  }
}

const itemRole = () => (props.selectedKey === undefined ? 'menuitem' : 'menuitemradio')
const hasIcon = () => props.items.some((item) => Boolean(item.icon))
const itemClass = (item: DropdownItem, index: number) =>
  [
    'ds-dropdown-item',
    item.danger ? 'is-danger' : '',
    activeIndex.value === index ? 'is-active' : '',
    props.selectedKey === item.key ? 'is-selected' : '',
  ]
    .filter(Boolean)
    .join(' ')
</script>

<template>
  <span
    ref="rootRef"
    :class="['ds-dropdown', disabled ? 'is-disabled' : '']"
    @mouseenter="onHoverEnter"
    @mouseleave="onHoverLeave"
  >
    <span
      ref="triggerRef"
      class="ds-dropdown-trigger"
      role="button"
      :tabindex="disabled ? -1 : 0"
      :aria-disabled="disabled || undefined"
      aria-haspopup="menu"
      :aria-expanded="visible()"
      @click="onTriggerClick"
      @keydown="onTriggerKeydown"
    >
      <slot />
    </span>

    <Teleport to="body">
      <div
        v-if="visible()"
        ref="panelRef"
        :class="['ds-dropdown-panel', `is-${placement}`]"
        :style="{ top: `${position.top}px`, left: `${position.left}px` }"
        role="menu"
        :aria-label="ariaLabel"
        tabindex="-1"
        @keydown="onPanelKeydown"
      >
        <template v-for="(item, index) in items" :key="item.key">
          <span v-if="item.divider" class="ds-dropdown-divider" role="separator" />
          <button
            v-else
            type="button"
            :role="itemRole()"
            :aria-checked="selectedKey === undefined ? undefined : selectedKey === item.key"
            :class="itemClass(item, index)"
            :disabled="item.disabled"
            :aria-disabled="item.disabled || undefined"
            @mouseenter="activeIndex = index"
            @click="
              () => {
                if (item.disabled) return
                emit('select', item)
                closePanel()
              }
            "
          >
            <Icon v-if="item.icon" :name="item.icon" :size="14" />
            <span v-else-if="hasIcon()" class="ds-dropdown-icon-space" aria-hidden="true" />
            <span class="ds-dropdown-label">{{ item.label }}</span>
            <span v-if="item.shortcut" class="ds-dropdown-shortcut">{{ item.shortcut }}</span>
            <Icon v-if="selectedKey === item.key" name="check" :size="14" class="ds-dropdown-check" />
          </button>
        </template>
        <div v-if="$slots.footer" class="ds-dropdown-footer"><slot name="footer" /></div>
      </div>
    </Teleport>
  </span>
</template>
