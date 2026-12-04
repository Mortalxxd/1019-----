<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Icon from '../icons/Icon.vue'
import Input from './Input.vue'
import Tree from './Tree.vue'
import { findTreeNode, type TreeNodeData } from './treeData'
import { useFixedPanel } from '../composables/useFixedPanel'

/**
 * 数据录入 · 树选择：下拉里是一棵树，选中后只回填一个节点。
 * 检索命中父节点时保留整枝，只命中子节点时把父链沿途留成「只带命中子项」的浅树。
 */
const props = withDefaults(
  defineProps<{
    treeData: TreeNodeData[]
    modelValue?: string
    placeholder?: string
    searchable?: boolean
    defaultExpandAll?: boolean
    disabled?: boolean
    clearable?: boolean
    ariaLabel?: string
  }>(),
  {
    placeholder: '请选择',
    searchable: true,
    defaultExpandAll: true,
    disabled: false,
    clearable: false,
    ariaLabel: '树选择',
  },
)

const emit = defineEmits<{ 'update:modelValue': [key: string, node?: TreeNodeData]; change: [key: string, node?: TreeNodeData] }>()

const open = ref(false)
const keyword = ref('')
const triggerRef = ref<HTMLButtonElement | null>(null)

function close() {
  open.value = false
  keyword.value = ''
}

const { panelRef, position } = useFixedPanel(open, triggerRef, 'bottom-start', close)

watch(open, (next) => {
  if (!next) document.removeEventListener('mousedown', onDocPointerDown)
  else document.addEventListener('mousedown', onDocPointerDown)
})

function onDocPointerDown(event: MouseEvent) {
  const target = event.target as Node
  if (triggerRef.value?.contains(target) || panelRef.value?.contains(target)) return
  close()
}

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

watch(open, (next) => {
  if (next) document.addEventListener('keydown', onDocKeydown)
  else document.removeEventListener('keydown', onDocKeydown)
})

const filtered = computed<TreeNodeData[]>(() => {
  const text = keyword.value.trim().toLowerCase()
  if (!text) return props.treeData
  const walk = (nodes: TreeNodeData[]): TreeNodeData[] =>
    nodes.flatMap((node) => {
      const hitSelf = String(node.label ?? '').toLowerCase().includes(text)
      const kids = node.children ? walk(node.children) : []
      if (!hitSelf && !kids.length) return []
      return [{ ...node, children: hitSelf ? node.children : kids }]
    })
  return walk(props.treeData)
})

const selectedNode = computed(() => (props.modelValue ? findTreeNode(props.treeData, props.modelValue) : undefined))
const display = computed(() => selectedNode.value?.label ?? '')

function choose(key: string) {
  const node = findTreeNode(props.treeData, key)
  emit('update:modelValue', key, node)
  emit('change', key, node)
  close()
}

function clear() {
  emit('update:modelValue', '', undefined)
  emit('change', '', undefined)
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
      @click="open ? close() : (open = true)"
    >
      <span :class="display ? 'sel-value' : 'sel-placeholder'">{{ display || placeholder }}</span>
      <span
        v-if="clearable && display && !disabled"
        class="inp-clear"
        role="button"
        tabindex="0"
        aria-label="清空选择"
        @click.stop="clear"
        @keydown.enter.stop="clear"
      >
        <Icon name="x" :size="14" :stroke-width="2.4" />
      </span>
      <span v-else class="dp-trigger-icon" aria-hidden="true">
        <Icon name="chevron-down" :size="14" />
      </span>
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        class="ds-treeselect-panel"
        :style="{ top: `${position.top}px`, left: `${position.left}px` }"
        role="dialog"
        :aria-label="ariaLabel"
      >
        <div v-if="searchable" class="ds-treeselect-search">
          <Input
            :model-value="keyword"
            size="sm"
            placeholder="搜索节点"
            prefix-icon="search"
            clearable
            aria-label="搜索节点"
            @update:model-value="keyword = $event"
          />
        </div>
        <div class="ds-treeselect-tree">
          <Tree
            v-if="filtered.length"
            :data="filtered"
            :selected="modelValue"
            :default-expand-all="defaultExpandAll || Boolean(keyword.trim())"
            @select="choose"
          />
          <div v-else class="ds-treeselect-empty">没有匹配的节点</div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
