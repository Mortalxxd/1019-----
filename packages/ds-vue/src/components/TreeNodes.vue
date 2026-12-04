<script setup lang="ts">
import Icon from '../icons/Icon.vue'
import type { TreeNodeData } from './treeData'

/**
 * 树的一层渲染；子层递归自己，深度不限。
 * 展开态与选中态都从 Tree 传进来（这里不持有状态），避免每个节点各自维护副本。
 */
defineOptions({ name: 'TreeNodes' })

defineProps<{
  nodes: TreeNodeData[]
  expanded: string[]
  activeKey?: string
  checked: string[]
  checkable: boolean
  reserveToggle: boolean
  onPick: (node: TreeNodeData) => void
  onToggle: (key: string) => void
  onToggleCheck: (node: TreeNodeData) => void
  onAdd?: (node: TreeNodeData) => void
  onEdit?: (node: TreeNodeData) => void
}>()
</script>

<template>
  <template v-for="node in nodes" :key="node.key">
    <div class="ds-tree-node">
      <div
        :class="[
          'ds-tree-row',
          activeKey === node.key && node.selectable !== false ? 'is-active' : '',
          node.disabled ? 'is-disabled' : '',
          node.group ? 'is-group' : '',
        ]"
        role="treeitem"
        :aria-selected="node.selectable === false || node.group ? undefined : activeKey === node.key"
        :aria-expanded="node.group ? undefined : node.children?.length ? expanded.includes(node.key) : undefined"
        :tabindex="node.selectable === false || node.group ? -1 : 0"
        @click="onPick(node)"
        @keydown.enter="onPick(node)"
      >
        <span v-if="node.group" class="ds-tree-icon" aria-hidden="true">
          <Icon :name="node.icon ?? 'folder'" :size="14" />
        </span>
        <button
          v-else-if="node.children?.length || reserveToggle"
          type="button"
          :class="['ds-tree-toggle', node.children?.length ? '' : 'is-leaf', expanded.includes(node.key) ? 'is-open' : '']"
          :aria-label="expanded.includes(node.key) ? '收起' : '展开'"
          tabindex="-1"
          @click.stop="node.children?.length && onToggle(node.key)"
        >
          <Icon name="chevron-right" :size="12" />
        </button>
        <span v-if="checkable" class="ds-tree-check" @click.stop>
          <input
            type="checkbox"
            class="ds-checkbox"
            :checked="checked.includes(node.key)"
            :disabled="node.disabled"
            :aria-label="`选择 ${node.label}`"
            @change="onToggleCheck(node)"
          />
        </span>
        <span v-if="!node.group && node.icon" class="ds-tree-icon" aria-hidden="true">
          <Icon :name="node.icon" :size="14" />
        </span>
        <span class="ds-tree-label">{{ node.label }}</span>
        <span v-if="node.extra" class="ds-tree-extra">{{ node.extra }}</span>
        <span v-if="onAdd || onEdit || node.actions?.length" class="ds-tree-actions">
          <button
            v-if="onAdd"
            type="button"
            class="ds-tree-action is-primary"
            aria-label="在此节点下新增"
            tabindex="-1"
            @click.stop="onAdd(node)"
          >
            <Icon name="plus" :size="14" />
          </button>
          <button
            v-if="onEdit"
            type="button"
            class="ds-tree-action is-primary"
            aria-label="编辑此节点"
            tabindex="-1"
            @click.stop="onEdit(node)"
          >
            <Icon name="pencil" :size="14" />
          </button>
          <button
            v-for="action in node.actions"
            :key="action.label"
            type="button"
            :class="['ds-tree-action', action.tone ? `is-${action.tone}` : '']"
            :aria-label="action.label"
            :title="action.label"
            tabindex="-1"
            @click.stop="action.onClick()"
          >
            <Icon :name="action.icon" :size="14" />
          </button>
        </span>
      </div>
      <div v-if="node.children?.length && (node.group || expanded.includes(node.key))" class="ds-tree-children">
        <TreeNodes
          :nodes="node.children"
          :expanded="expanded"
          :active-key="activeKey"
          :checked="checked"
          :checkable="checkable"
          :reserve-toggle="
            Boolean(node.children?.length) || (node.children ?? []).some((child) => Boolean(child.children?.length))
          "
          :on-pick="onPick"
          :on-toggle="onToggle"
          :on-toggle-check="onToggleCheck"
          :on-add="onAdd"
          :on-edit="onEdit"
        />
      </div>
    </div>
  </template>
</template>
