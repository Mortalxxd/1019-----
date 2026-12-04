<script setup lang="ts">
/**
 * 流程工作台：画布 + 节点配置面板。
 *
 * 「流程管理 → 设计流程」进入这里；画布负责选节点 / 插入节点 / 分支编排，
 * 右侧面板负责节点设置、字段权限与高级设置。所有改动都往上抛 `change`，
 * 由调用方决定落到哪份草稿，避免工作台自己持有一份会分叉的流程。
 */
import { computed, ref } from 'vue'
import { Button, Empty, Modal, Tag, message } from '@jiaotongbang/ds-vue'
import {
  branchNodesOf,
  descendantsOf,
  ensureConfig,
  initializeSplit,
  specOf,
  syncNodes,
  uid,
  validateNode,
  viewSegments,
  type FlowNode,
  type FlowNodeType,
  type FlowPageRef,
  type StudioFlow,
} from '../data/flowDesignData'
import FlowCanvas, { insertKey, type InsertContext } from './FlowCanvas.vue'
import FlowNodePanel from './FlowNodePanel.vue'

const props = defineProps<{ flow: StudioFlow; page: FlowPageRef }>()
const emit = defineEmits<{ change: [updater: (flow: StudioFlow) => void]; saved: [] }>()

type PanelTab = 'settings' | 'permissions' | 'advanced'

const selectedId = ref('')
const selectedBranch = ref('')
const branchTabId = ref('')
const panelTab = ref<PanelTab>('settings')
const insertContext = ref<InsertContext | null>(null)
const showPalette = ref(false)
const nodeError = ref('')
const branchDelete = ref<{ nodeId: string; branchId: string; name: string } | null>(null)

const segments = computed(() => viewSegments(props.flow.nodes))
const selected = computed(() => props.flow.nodes.find((node) => node.id === selectedId.value))
const nodeCount = computed(() => props.flow.nodes.filter((node) => node.type !== 'end').length)
const hasStart = computed(() => props.flow.nodes.some((node) => node.type === 'start'))
const activeKey = computed(() => (insertContext.value ? insertKey(insertContext.value) : ''))

function selectNode(node: FlowNode) {
  selectedId.value = node.id
  selectedBranch.value = ''
  panelTab.value = 'settings'
  nodeError.value = ''
  branchTabId.value = specOf(node)?.branches?.[0]?.id ?? ''
}

function handleInsert(context: InsertContext) {
  const same =
    showPalette.value && insertContext.value && insertKey(insertContext.value) === insertKey(context)
  insertContext.value = context
  showPalette.value = !same
}

function pickNode(type: { type: FlowNodeType; label: string }) {
  const context = insertContext.value
  if (!context) return
  if (type.type === 'start' && hasStart.value) {
    message.warning('每个流程只保留一个发起节点')
    return
  }
  const node: FlowNode = {
    id: uid('node'),
    type: type.type,
    name: type.label,
    actor: '',
    api: '',
    description: '',
    config: undefined as never,
  }
  if (context.ownerId) {
    node.branchOwnerId = context.ownerId
    node.branchId = context.branchId
  }
  ensureConfig(node, props.page)
  if (type.type === 'condition' || type.type === 'parallel') initializeSplit(node)
  emit('change', (next) => {
    const at = context.afterId
      ? next.nodes.findIndex((item) => item.id === context.afterId) + 1
      : context.ownerId
        ? next.nodes.findIndex((item) => item.id === context.ownerId) + 1
        : 0
    next.nodes.splice(Math.max(0, at), 0, node)
    syncNodes(next.nodes)
    const inserted = next.nodes.find((item) => item.id === node.id)
    if (inserted) inserted.validationIssues = validateNode(inserted, props.page)
  })
  showPalette.value = false
  insertContext.value = null
  selectedId.value = node.id
  selectedBranch.value = ''
  panelTab.value = 'settings'
  nodeError.value = ''
}

function addBranch(nodeId: string) {
  emit('change', (next) => {
    const node = next.nodes.find((item) => item.id === nodeId)
    const spec = node && specOf(node)
    if (!node || !spec) return
    const branch = {
      id: uid('branch'),
      name: `${node.type === 'condition' ? '条件分支 ' : '并行分支 '}${(spec.branches?.length || 0) + 1}`,
      isDefault: node.type === 'condition' ? false : undefined,
      condition: {
        mode: 'rules' as const,
        logic: 'all' as const,
        rules: [{ source: 'form' as const, field: '', operator: 'eq', valueType: 'text', value: '' }],
        formula: '',
        apiId: '',
        apiInput: [],
        apiField: '',
        apiOperator: 'eq',
        apiValue: '',
        apiValueType: 'text',
      },
      target: '',
    }
    if (!spec.branches) spec.branches = []
    if (node.type === 'condition') spec.branches.splice(spec.branches.length - 1, 0, branch)
    else spec.branches.push(branch)
    syncNodes(next.nodes)
  })
  selectedId.value = nodeId
  selectedBranch.value = ''
}

function requestBranchDelete(branchId: string) {
  const node = props.flow.nodes.find((item) => item.id === selectedId.value)
  const spec = node && specOf(node)
  const branch = spec?.branches?.find((item) => item.id === branchId)
  if (!branch || !spec || (spec.branches?.length || 0) <= 2 || branch.isDefault) {
    message.warning('至少保留两条分支，默认分支不可删除')
    return
  }
  branchDelete.value = { nodeId: selectedId.value, branchId, name: branch.name }
}

function confirmBranchDelete() {
  const target = branchDelete.value
  if (!target) return
  const ids = branchNodesOf(props.flow.nodes, target.nodeId, target.branchId, true).map((node) => node.id)
  emit('change', (next) => {
    const node = next.nodes.find((item) => item.id === target.nodeId)
    const spec = node && specOf(node)
    if (!spec?.branches) return
    next.nodes = next.nodes.filter((item) => !ids.includes(item.id))
    spec.branches = spec.branches.filter((item) => item.id !== target.branchId)
    syncNodes(next.nodes)
  })
  branchDelete.value = null
  message.success('分支已移除，分支内节点一并移除')
}

function removeNode() {
  const node = props.flow.nodes.find((item) => item.id === selectedId.value)
  if (!node) return
  if (node.type === 'start' || node.type === 'end') {
    message.warning('发起节点与系统终点不可删除')
    return
  }
  if (descendantsOf(props.flow.nodes, node.id).length) {
    message.warning('该节点的分支仍有后续节点，请先清空各分支再移除分支节点')
    return
  }
  if (
    props.flow.nodes.some(
      (item) =>
        item.id !== node.id &&
        item.type !== 'condition' &&
        item.type !== 'parallel' &&
        JSON.stringify(item.config || {}).includes(`"${node.id}"`),
    )
  ) {
    message.warning('该节点仍被分支或退回配置引用，请先调整引用')
    return
  }
  const nodeId = node.id
  emit('change', (next) => {
    next.nodes = next.nodes.filter((item) => item.id !== nodeId)
    syncNodes(next.nodes)
  })
  selectedId.value = ''
  message.success('节点已移除')
}

function saveNode() {
  const node = props.flow.nodes.find((item) => item.id === selectedId.value)
  if (!node) return
  if (!node.name.trim()) {
    nodeError.value = '请填写节点名称'
    return
  }
  const issues = validateNode(node, props.page)
  nodeError.value = ''
  const nodeId = node.id
  emit('change', (next) => {
    const target = next.nodes.find((item) => item.id === nodeId)
    if (target) target.validationIssues = issues
    syncNodes(next.nodes)
  })
  emit('saved')
  message.success(`节点已保存到应用草稿${issues.length ? `，还有 ${issues.length} 项待完善` : ''}`)
}

function selectBranch(payload: { node: FlowNode; branch: { id: string } }) {
  selectNode(payload.node)
  selectedBranch.value = payload.branch.id
  branchTabId.value = payload.branch.id
}

function addBranchAt(node: FlowNode) {
  selectedId.value = node.id
  addBranch(node.id)
}

function applyNode(next: FlowNode) {
  emit('change', (draft) => {
    draft.nodes = draft.nodes.map((item) => (item.id === next.id ? next : item))
    syncNodes(draft.nodes)
  })
}

function pickBranchTab(id: string) {
  branchTabId.value = id
}

function pickPanelTab(key: string) {
  panelTab.value = key === 'permissions' ? 'permissions' : key === 'advanced' ? 'advanced' : 'settings'
}
</script>

<template>
  <section class="ct-flw-workbench">
    <div class="ct-flw-toolbar">
      <slot name="leading" />
      <Tag>{{ flow.independent ? '独立流程' : '流程页面默认流程' }}</Tag>
      <span class="ct-flw-count">{{ nodeCount }} 个节点</span>
      <slot name="actions" />
    </div>

    <div class="ct-flw-main">
      <div class="ct-flw-stage">
        <FlowCanvas
          :segments="segments"
          :selected="selectedId"
          :selected-branch="selectedBranch"
          :active-key="activeKey"
          :show-palette="showPalette"
          :has-start="hasStart"
          @select="selectNode"
          @insert="handleInsert"
          @pick="pickNode"
          @branch-select="selectBranch"
          @branch-add="addBranchAt"
        />
      </div>

      <aside class="ct-flw-panel" aria-label="节点配置">
        <div class="ct-flw-panel-head">
          <strong>{{ selected?.name || '节点配置' }}</strong>
          <span>配置实时记入应用草稿</span>
        </div>

        <template v-if="selected">
          <FlowNodePanel
            :node="selected"
            :nodes="flow.nodes"
            :page="page"
            :tab="panelTab"
            :branch-id="branchTabId"
            @tab-change="pickPanelTab"
            @change="applyNode"
            @branch-select="pickBranchTab"
            @branch-add="addBranch(selected.id)"
            @branch-delete="requestBranchDelete"
          />
          <p v-if="nodeError" class="ct-flw-error" role="alert">{{ nodeError }}</p>
          <div class="ct-flw-panel-actions">
            <Button
              v-if="selected.type !== 'start' && selected.type !== 'end'"
              variant="tertiary"
              tone="danger"
              @click="removeNode"
            >
              移除节点
            </Button>
            <Button variant="primary" @click="saveNode">保存节点草稿</Button>
          </div>
        </template>

        <Empty
          v-else
          size="sm"
          illustration="search"
          title="未选择节点"
          description="选择流程节点，在这里配置办理规则；点击连线上的＋插入新节点。"
        />
      </aside>
    </div>

    <Modal
      :open="Boolean(branchDelete)"
      title="删除分支"
      size="sm"
      :footer="false"
      @close="branchDelete = null"
    >
      <div class="ct-flw-dialog">
        <p class="ct-flw-dialog-text">
          删除分支「{{ branchDelete?.name }}」会同时移除该分支内的全部节点，确定继续？
        </p>
        <div class="ct-flw-dialog-actions">
          <Button variant="tertiary" @click="branchDelete = null">取消</Button>
          <Button variant="primary" tone="danger" @click="confirmBranchDelete">删除分支</Button>
        </div>
      </div>
    </Modal>
  </section>
</template>

<style scoped>
.ct-flw-workbench {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: var(--space-3);
  min-height: 0;
  padding: var(--space-4);
  overflow: hidden;
}

.ct-flw-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  flex: none;
  gap: var(--space-3);
}

.ct-flw-count {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-flw-main {
  display: flex;
  flex: 1 1 auto;
  align-items: stretch;
  gap: var(--space-4);
  min-height: 0;
}

.ct-flw-stage {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  padding: var(--space-6) var(--space-4);
  overflow: auto;
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-fill-1);
  background-image: radial-gradient(var(--color-fill-4) 1px, transparent 1px);
  background-size: 16px 16px;
}

.ct-flw-panel {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: var(--space-3);
  width: 400px;
  min-height: 0;
  padding: var(--space-4);
  overflow: hidden;
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
}

.ct-flw-panel-head {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: var(--space-1);
}

.ct-flw-panel-head strong {
  color: var(--color-text-1);
  font-size: var(--font-size-title-1);
  font-weight: var(--font-weight-semibold);
}

.ct-flw-panel-head span {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-flw-error {
  flex: none;
  margin: 0;
  color: var(--color-danger-text);
  font-size: var(--font-size-caption);
}

.ct-flw-panel-actions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-2);
  padding-top: var(--space-2);
  border-top: 1px solid var(--color-border-1);
}

.ct-flw-dialog {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.ct-flw-dialog-text {
  margin: 0;
  color: var(--color-text-2);
  font-size: var(--font-size-body);
  line-height: var(--line-height-relaxed);
}

.ct-flw-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}
</style>
