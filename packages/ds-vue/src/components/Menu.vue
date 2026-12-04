<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'

/**
 * 导航 · 菜单：一级目录（可折叠）、二级目录、分组小标题与右侧计数一套收口。
 * 规范站 / 低代码平台 / 数据底座三套侧栏共用它（与 React 版 Menu 同一套类名）。
 */
export type MenuVariant = 'plain' | 'icon' | 'tree'

export interface MenuItem {
  key: string
  label: string
  /** 给了就渲染成 <a>（可用中键新开标签页）；不给则渲染 <button> */
  href?: string
  icon?: string
  badge?: string | number
  children?: MenuItem[]
  /** 分组小标题：不可选中、不参与键盘，仅用于切段 */
  group?: boolean
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    items: MenuItem[]
    activeKey?: string
    openKeys?: string[]
    defaultOpenKeys?: string[]
    variant?: MenuVariant
    mode?: 'vertical' | 'horizontal'
    size?: 'default' | 'sm'
    ariaLabel?: string
  }>(),
  { variant: 'plain', mode: 'vertical', size: 'default' },
)

const emit = defineEmits<{
  select: [key: string, item: MenuItem]
  'update:openKeys': [keys: string[]]
}>()

const innerOpen = ref<string[]>(props.defaultOpenKeys ?? [])
const isControlled = computed(() => props.openKeys !== undefined)
const expanded = computed(() => (isControlled.value ? (props.openKeys as string[]) : innerOpen.value))

watch(
  () => props.defaultOpenKeys,
  (next) => {
    if (!isControlled.value && next) innerOpen.value = next
  },
)

function toggle(key: string) {
  const next = expanded.value.includes(key)
    ? expanded.value.filter((item) => item !== key)
    : [...expanded.value, key]
  if (!isControlled.value) innerOpen.value = next
  emit('update:openKeys', next)
}

const hasActiveChild = (item: MenuItem): boolean =>
  Boolean(item.children?.some((child) => child.key === props.activeKey || hasActiveChild(child)))

const entryClass = (item: MenuItem, level: 1 | 2) =>
  [
    'ds-menu-item',
    level === 1 ? 'is-l1' : 'is-l2',
    item.key === props.activeKey ? 'is-active' : '',
    item.disabled ? 'is-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')

const groupClass = (item: MenuItem) =>
  [
    'ds-menu-item',
    'is-l1',
    expanded.value.includes(item.key) ? 'is-expanded' : '',
    hasActiveChild(item) ? 'is-group-active' : '',
    item.disabled ? 'is-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')

const rootClass = computed(() =>
  [
    'ds-menu',
    props.variant === 'icon' ? 'is-icon' : '',
    props.variant === 'tree' ? 'is-tree' : '',
    props.mode === 'horizontal' ? 'is-horizontal' : '',
    props.size === 'sm' ? 'is-sm' : '',
  ]
    .filter(Boolean)
    .join(' '),
)
</script>

<template>
  <nav :class="rootClass" :aria-label="ariaLabel">
    <template v-for="item in items" :key="item.key">
      <div v-if="item.group" class="ds-menu-caption" role="presentation">{{ item.label }}</div>

      <div v-else-if="item.children?.length && mode === 'vertical'" class="ds-menu-group">
        <button
          type="button"
          :class="groupClass(item)"
          :aria-expanded="expanded.includes(item.key)"
          :disabled="item.disabled"
          @click="!item.disabled && toggle(item.key)"
        >
          <span class="ds-menu-label">
            <span v-if="variant !== 'plain' && item.icon" class="ds-menu-icon" aria-hidden="true">
              <Icon :name="item.icon" :size="16" />
            </span>
            <span class="ds-menu-text">{{ item.label }}</span>
          </span>
          <span class="ds-menu-chevron" aria-hidden="true"><Icon name="chevronRight" :size="12" /></span>
        </button>
        <div v-if="expanded.includes(item.key)" class="ds-menu-children">
          <template v-for="child in item.children" :key="child.key">
            <div v-if="child.group" class="ds-menu-caption" role="presentation">{{ child.label }}</div>
            <a
              v-else-if="child.href && !child.disabled"
              :href="child.href"
              :class="entryClass(child, 2)"
              :aria-current="child.key === activeKey ? 'page' : undefined"
              @click="emit('select', child.key, child)"
            >
              <span class="ds-menu-label">
                <span v-if="variant !== 'plain' && child.icon" class="ds-menu-icon" aria-hidden="true">
                  <Icon :name="child.icon" :size="16" />
                </span>
                <span class="ds-menu-text">{{ child.label }}</span>
              </span>
              <span v-if="child.badge !== undefined && child.badge !== null" class="ds-menu-badge">{{ child.badge }}</span>
            </a>
            <button
              v-else
              type="button"
              :class="entryClass(child, 2)"
              :disabled="child.disabled"
              :aria-current="child.key === activeKey ? 'page' : undefined"
              @click="emit('select', child.key, child)"
            >
              <span class="ds-menu-label">
                <span v-if="variant !== 'plain' && child.icon" class="ds-menu-icon" aria-hidden="true">
                  <Icon :name="child.icon" :size="16" />
                </span>
                <span class="ds-menu-text">{{ child.label }}</span>
              </span>
              <span v-if="child.badge !== undefined && child.badge !== null" class="ds-menu-badge">{{ child.badge }}</span>
            </button>
          </template>
        </div>
      </div>

      <a
        v-else-if="item.href && !item.disabled"
        :href="item.href"
        :class="entryClass(item, 1)"
        :aria-current="item.key === activeKey ? 'page' : undefined"
        @click="emit('select', item.key, item)"
      >
        <span class="ds-menu-label">
          <span v-if="variant !== 'plain' && item.icon" class="ds-menu-icon" aria-hidden="true">
            <Icon :name="item.icon" :size="16" />
          </span>
          <span class="ds-menu-text">{{ item.label }}</span>
        </span>
        <span v-if="item.badge !== undefined && item.badge !== null" class="ds-menu-badge">{{ item.badge }}</span>
      </a>
      <button
        v-else
        type="button"
        :class="entryClass(item, 1)"
        :disabled="item.disabled"
        :aria-current="item.key === activeKey ? 'page' : undefined"
        @click="emit('select', item.key, item)"
      >
        <span class="ds-menu-label">
          <span v-if="variant !== 'plain' && item.icon" class="ds-menu-icon" aria-hidden="true">
            <Icon :name="item.icon" :size="16" />
          </span>
          <span class="ds-menu-text">{{ item.label }}</span>
        </span>
        <span v-if="item.badge !== undefined && item.badge !== null" class="ds-menu-badge">{{ item.badge }}</span>
      </button>
    </template>
  </nav>
</template>
