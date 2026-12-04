<script setup lang="ts">
import { computed, ref } from 'vue'
import TreeNodes from './TreeNodes.vue'
import { collectExpandableKeys, flattenTree, type TreeNodeData } from './treeData'

/**
 * 数据展示 · 树：多层级、复选框、分组头、行内操作（悬停出现）。
 * 与 React 版 ds/display.tsx 的 Tree 行为一一对应。
 */
const props = withDefaults(
  defineProps<{
    data: TreeNodeData[]
    /** 受控选中项；不传则组件自己管 */
    selected?: string
    defaultExpandAll?: boolean
    checkable?: boolean
    checkedKeys?: string[]
    defaultCheckedKeys?: string[]
    onAdd?: (node: TreeNodeData) => void
    onEdit?: (node: TreeNodeData) => void
    emptyText?: string
  }>(),
  { defaultExpandAll: false, checkable: false, emptyText: '暂无数据' },
)

const emit = defineEmits<{
  select: [key: string, node: TreeNodeData]
  check: [keys: string[]]
}>()

const expanded = ref<string[]>(props.defaultExpandAll ? collectExpandableKeys(props.data) : [])
const innerSelected = ref<string | undefined>(undefined)
const innerChecked = ref<string[]>(props.defaultCheckedKeys ?? [])

const activeKey = computed(() => props.selected ?? innerSelected.value)
const checked = computed(() => props.checkedKeys ?? innerChecked.value)
const isEmpty = computed(() => flattenTree(props.data).length === 0)
const rootReserve = computed(() => props.data.some((node) => !node.group && Boolean(node.children?.length)))

function toggle(key: string) {
  expanded.value = expanded.value.includes(key)
    ? expanded.value.filter((item) => item !== key)
    : [...expanded.value, key]
}

function pick(node: TreeNodeData) {
  if (node.disabled || node.group || node.selectable === false) return
  if (props.selected === undefined) innerSelected.value = node.key
  emit('select', node.key, node)
}

function toggleCheck(node: TreeNodeData) {
  if (node.disabled) return
  const next = checked.value.includes(node.key)
    ? checked.value.filter((item) => item !== node.key)
    : [...checked.value, node.key]
  if (props.checkedKeys === undefined) innerChecked.value = next
  emit('check', next)
}
</script>

<template>
  <div v-if="isEmpty" class="ds-tree-empty">{{ emptyText }}</div>
  <div v-else class="ds-tree-wrap">
    <div class="ds-tree" role="tree">
      <TreeNodes
        :nodes="data"
        :expanded="expanded"
        :active-key="activeKey"
        :checked="checked"
        :checkable="checkable"
        :reserve-toggle="rootReserve"
        :on-pick="pick"
        :on-toggle="toggle"
        :on-toggle-check="toggleCheck"
        :on-add="onAdd"
        :on-edit="onEdit"
      />
    </div>
    <div v-if="$slots.footer" class="ds-tree-footer"><slot name="footer" /></div>
  </div>
</template>
