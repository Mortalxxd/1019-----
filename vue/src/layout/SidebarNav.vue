<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Menu from '@ds-vue/components/Menu.vue'
import type { MenuItem } from '@ds-vue/components/Menu.vue'
import { NAV_GROUPS } from '@/data/nav'
import { READY_PATHS } from '@/pages/registry'

/** 目录项 key 就是路由 path：选中态直接和 pathname 比，不用额外状态 */
const route = useRoute()
const ready = new Set(READY_PATHS)

const toMenuItem = (child: { label: string; en: string; path: string }): MenuItem =>
  ready.has(child.path)
    ? { key: child.path, label: `${child.label} ${child.en}`, href: `#${child.path}` }
    : { key: child.path, label: `${child.label} ${child.en}`, href: `#${child.path}`, badge: '未接入' }

const MENU_ITEMS = computed<MenuItem[]>(() => [
  { key: '/', label: '首页 Home', href: '#/' },
  ...NAV_GROUPS.map((group) => ({
    key: group.key,
    label: group.label,
    children: [
      ...(group.children ?? []).map(toMenuItem),
      ...(group.subGroups ?? []).flatMap((subGroup) => [
        { key: `group-${subGroup.key}`, label: subGroup.label, group: true },
        ...subGroup.children.map(toMenuItem),
      ]),
    ],
  })),
])

const openKeys = ref<string[]>(['color', 'design-variables', 'components'])
const currentPath = computed(() => route.path)

/** 路由变化时展开对应的一级目录，与 React 版 AppLayout 一致 */
watch(
  () => route.path,
  (path) => {
    const next = new Set(openKeys.value)
    if (path.startsWith('/color')) next.add('color')
    if (path.startsWith('/variables')) next.add('design-variables')
    if (path.startsWith('/components')) next.add('components')
    openKeys.value = [...next]
  },
  { immediate: true },
)
</script>

<template>
  <Menu
    aria-label="设计规范目录"
    variant="plain"
    :items="MENU_ITEMS"
    :active-key="currentPath"
    :open-keys="openKeys"
    @update:open-keys="openKeys = $event"
  />
</template>
