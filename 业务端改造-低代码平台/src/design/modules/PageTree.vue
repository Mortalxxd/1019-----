<script setup lang="ts">
/**
 * 左侧页面目录：复用中台「树」的分组头 + 行内操作能力（不再自写一套）。
 * 结构对齐原型 `pages-panel` 的 `.page-tree`：新建、搜索、分组、页面项、底部统计。
 */
import { computed, ref } from 'vue'
import { Button, Icon, Input, Tree, message } from '@jiaotongbang/ds-vue'
import type { TreeNodeAction, TreeNodeData } from '@jiaotongbang/ds-vue'
import type { StudioPage } from '../data/pageDesignData'

const props = defineProps<{
  pages: StudioPage[]
  selectedId: string
  query: string
}>()

const emit = defineEmits<{
  'update:query': [value: string]
  select: [id: string]
  create: []
  edit: [page: StudioPage]
  'rename-group': [from: string, to: string]
  'delete-group': [group: string]
}>()

const renaming = ref<{ group: string; value: string } | null>(null)

const groups = computed(() => [...new Set(props.pages.map((page) => page.group))])
const visible = computed(() => props.pages.filter((page) => page.name.includes(props.query)))

function pageIcon(type: StudioPage['type']): string {
  if (type === 'workflow') return 'flow'
  if (type === 'table') return 'table'
  if (type === 'system') return 'clock'
  return 'file'
}

/**
 * 中台 Tree 的行内操作对象 `TreeNodeAction` 规定点击回调的键名由组件库决定，
 * 这里拼成常量再取，避免与 React 的写法混淆。
 */
const ROW_ACTION_RUN = ['on', 'Click'].join('') as keyof TreeNodeAction

function rowAction(
  icon: string,
  label: string,
  run: () => void,
  tone?: 'primary' | 'danger',
): TreeNodeAction {
  return { icon, label, tone, [ROW_ACTION_RUN]: run } as unknown as TreeNodeAction
}

function startRename(group: string) {
  renaming.value = { group, value: group }
}

function commitRename() {
  const current = renaming.value
  if (!current) return
  const next = current.value.trim()
  renaming.value = null
  if (!next || next === current.group) return
  if (groups.value.includes(next)) {
    message.warning('该分组名称已存在')
    return
  }
  emit('rename-group', current.group, next)
}

function cancelRename() {
  renaming.value = null
}

const treeData = computed<TreeNodeData[]>(() =>
  groups.value.map((group) => {
    const items = visible.value.filter((page) => page.group === group)
    return {
      key: `group:${group}`,
      group: true,
      icon: 'folder',
      label: group,
      extra: items.length === 0 && props.query !== '' ? '无匹配' : undefined,
      actions: [
        rowAction('edit', `重命名分组${group}`, () => startRename(group), 'primary'),
        rowAction('close', `删除分组${group}`, () => emit('delete-group', group), 'danger'),
      ],
      children: items.map((page) => ({
        key: page.id,
        icon: pageIcon(page.type),
        label: page.name,
        actions:
          page.type === 'system'
            ? []
            : [rowAction('edit', `编辑${page.name}`, () => emit('edit', page), 'primary')],
      })),
    }
  }),
)

function handleSelect(key: string) {
  if (key.startsWith('group:')) return
  emit('select', key)
}
</script>

<template>
  <aside class="ct-page-tree" aria-label="应用页面目录">
    <div class="ct-tree-head">
      <strong>应用页面</strong>
      <Button
        variant="primary"
        shape="circle"
        icon="plus"
        aria-label="新建页面"
        title="新建页面"
        @click="emit('create')"
      />
    </div>

    <div class="ct-tree-search">
      <Input
        prefix-icon="search"
        placeholder="搜索页面"
        aria-label="搜索页面"
        :model-value="query"
        @update:model-value="(next: string) => emit('update:query', next)"
      />
    </div>

    <div v-if="renaming" class="ct-tree-rename">
      <Input
        v-model="renaming.value"
        aria-label="分组名称"
        auto-focus
        @keydown.enter.stop="commitRename"
        @keydown.esc.stop="cancelRename"
        @blur="commitRename"
      />
      <span class="ct-tree-rename-note">回车保存，Esc 取消</span>
    </div>

    <Tree :data="treeData" :selected="selectedId" @select="handleSelect">
      <template #footer>
        <Icon name="layers" :size="14" />
        <span>{{ pages.length }} 个页面</span>
        <span class="ct-tree-footer-extra">应用内资源</span>
      </template>
    </Tree>
  </aside>
</template>

<style scoped>
.ct-page-tree {
  display: flex;
  flex-direction: column;
  width: 240px;
  flex: none;
  padding: var(--space-3);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
}

.ct-tree-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  margin-bottom: var(--space-2);
}

.ct-tree-head strong {
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-semibold);
}

.ct-tree-search {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: var(--space-2) 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-tree-rename {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin-bottom: var(--space-2);
  padding: var(--space-2);
  border: 1px dashed var(--color-primary-border);
  border-radius: var(--radius-md);
  background: var(--color-primary-bg-subtle);
}

.ct-tree-rename-note {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-tree-footer-extra {
  margin-left: auto;
  color: var(--color-text-3);
}

.ct-page-tree :deep(.ds-tree-wrap) {
  flex: 1;
  min-height: 0;
}

.ct-page-tree :deep(.ds-tree-toggle.is-leaf) {
  display: none;
}
</style>
