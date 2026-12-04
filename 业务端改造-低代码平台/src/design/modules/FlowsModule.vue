<script setup lang="ts">
/**
 * 流程管理模块（外壳 `tab === 'flows'`，原型 04-流程设计）。
 *
 * 列表维护「流程页面默认流程」与「独立流程」；「设计流程」进入工作台（画布 + 节点配置）。
 * 流程由页面推导：流程页面自带默认流程，独立流程复用来源普通表单的字段与权限。
 * 改动只落在模块自己的草稿里，通过 `dirty` 事件回传「有未保存修改」。
 */
import { computed, ref, watch } from 'vue'
import { Button, DataTable, Empty, Form, FormItem, Icon, Input, Modal, Select, message } from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import type { ProtoApp } from '../data/data'
import { STUDIO_PAGES, clonePages, screenPageOf, type StudioPage } from '../data/pageDesignData'
import {
  ensureConfig,
  flowFromPage,
  seedFlows,
  specOf,
  syncNodes,
  uid,
  validateNode,
  type FlowNode,
  type FlowNodeType,
  type FlowPageRef,
  type StudioFlow,
} from '../data/flowDesignData'
import FlowWorkbench from './FlowWorkbench.vue'

const props = defineProps<{ app: ProtoApp }>()
const emit = defineEmits<{ dirty: [] }>()

interface FlowFormValue {
  id: string
  name: string
  ownerPageId: string
}

interface CopyFormValue {
  flowId: string
  name: string
  ownerPageId: string
}

function pageRefOf(page: StudioPage): FlowPageRef {
  return { id: page.id, name: page.name, type: page.type, fields: page.fields }
}

function initialPages(app: ProtoApp): StudioPage[] {
  return app.tags[0] === '数据大屏' ? [screenPageOf('page-screen-home', '总览')] : clonePages(STUDIO_PAGES)
}

function initialFlows(pages: StudioPage[]): StudioFlow[] {
  if (!pages.some((page) => page.type === 'workflow')) return []
  const seeded = seedFlows(pages.map(pageRefOf))
  const extra = pages
    .filter((page) => page.type === 'workflow' && !seeded.some((flow) => flow.ownerPageId === page.id))
    .map((page) => flowFromPage(page))
  return [...seeded, ...extra]
}

const pages = ref<StudioPage[]>(initialPages(props.app))
const flows = ref<StudioFlow[]>(initialFlows(pages.value))
const activeFlowId = ref('')

const flowDialog = ref(false)
const flowForm = ref<FlowFormValue>({ id: '', name: '', ownerPageId: '' })
const flowError = ref('')
const copyDialog = ref(false)
const copyForm = ref<CopyFormValue>({ flowId: '', name: '', ownerPageId: '' })
const copyError = ref('')
const removeTarget = ref<StudioFlow | null>(null)

const pageRefs = computed<FlowPageRef[]>(() => pages.value.map(pageRefOf))
const activeFlow = computed(() => flows.value.find((flow) => flow.id === activeFlowId.value) ?? null)
const flowPage = computed(() => (activeFlow.value ? pageOf(activeFlow.value) : undefined))
const flowEditing = computed(() => Boolean(flowForm.value.id))
const formPages = computed(() => pageRefs.value.filter((page) => page.type === 'form' || page.type === 'workflow'))
const rows = computed(() => flows.value as unknown as Record<string, unknown>[])

const formPageOptions = computed(() => [
  { label: '请选择现有普通表单', value: '' },
  ...formPages.value.map((page) => ({ label: page.name, value: page.id })),
])
const copyPageOptions = computed(() => [
  { label: '请选择流程来源页面', value: '' },
  ...formPages.value.map((page) => ({ label: page.name, value: page.id })),
])

const columns: DataColumn[] = [
  { key: 'name', title: '流程名称 / 类型', width: 220, ellipsis: false },
  { key: 'source', title: '表单来源', width: 180 },
  { key: 'nodes', title: '节点', width: 70, kind: 'stat' },
  { key: 'uses', title: '触发与引用', width: 250, ellipsis: false },
  { key: 'actions', title: '操作', width: 220, ellipsis: false },
]

watch(
  () => props.app.id,
  () => {
    pages.value = initialPages(props.app)
    flows.value = initialFlows(pages.value)
    activeFlowId.value = ''
    flowDialog.value = false
    copyDialog.value = false
    removeTarget.value = null
  },
)

function pageOf(flow: StudioFlow) {
  return pageRefs.value.find((page) => page.id === flow.ownerPageId)
}

function nodeCount(flow: StudioFlow) {
  return flow.nodes.filter((node) => node.type !== 'end').length
}

/** 原型 flowUses：目前只有流程页面的默认提交绑定，独立流程没有按钮引用 */
function flowUses(flow: StudioFlow) {
  return flow.independent ? [] : [`${pageOf(flow)?.name ?? '来源页面'} 默认提交`]
}

function commit() {
  emit('dirty')
}

function patchFlow(flowId: string, updater: (flow: StudioFlow) => void) {
  flows.value = flows.value.map((flow) => {
    if (flow.id !== flowId) return flow
    const next = JSON.parse(JSON.stringify(flow)) as StudioFlow
    updater(next)
    return next
  })
}

/* --------------------------------------------------------- 流程增删改 */

function openFlowDialog(flow?: StudioFlow) {
  flowError.value = ''
  flowForm.value = flow
    ? { id: flow.id, name: flow.name, ownerPageId: flow.ownerPageId }
    : { id: '', name: '', ownerPageId: formPages.value[0]?.id ?? '' }
  flowDialog.value = true
}

function saveFlowDialog() {
  const name = flowForm.value.name.trim()
  if (!name || name.length > 50) {
    flowError.value = '请填写 1 至 50 字的流程名称'
    return
  }
  if (flows.value.some((flow) => flow.id !== flowForm.value.id && flow.name === name)) {
    flowError.value = '当前应用已存在同名流程，请使用不同名称'
    return
  }
  if (flowForm.value.id) {
    patchFlow(flowForm.value.id, (flow) => {
      flow.name = name
    })
    flowDialog.value = false
    commit()
    message.success('流程名称已更新')
    return
  }
  const source = pageRefs.value.find((page) => page.id === flowForm.value.ownerPageId)
  if (!source) {
    flowError.value = '请选择现有普通表单；请先从页面管理创建表单并配置字段'
    return
  }
  const startNode = (id: string, type: FlowNodeType, nodeName: string): FlowNode => {
    const node: FlowNode = { id, type, name: nodeName, config: undefined as never }
    ensureConfig(node, source)
    return node
  }
  const flow: StudioFlow = {
    id: uid('flow'),
    name,
    independent: true,
    ownerPageId: source.id,
    status: 'draft',
    nodes: [
      startNode(uid('start'), 'start', '发起流程'),
      startNode(uid('approval'), 'approval', '负责人审批'),
      startNode(uid('end'), 'end', '流程结束'),
    ],
  }
  syncNodes(flow.nodes)
  flows.value = [...flows.value, flow]
  flowDialog.value = false
  openFlow(flow)
  commit()
  message.success('独立流程已记入应用草稿，请配置节点后保存草稿')
}

function openCopyDialog(flow: StudioFlow) {
  copyError.value = ''
  copyForm.value = { flowId: flow.id, name: `${flow.name} 副本`.slice(0, 50), ownerPageId: flow.ownerPageId }
  copyDialog.value = true
}

function saveCopyDialog() {
  const source = flows.value.find((flow) => flow.id === copyForm.value.flowId)
  if (!source) {
    copyError.value = '原流程已不存在，请关闭后重新打开'
    return
  }
  const owner = pageRefs.value.find((page) => page.id === copyForm.value.ownerPageId)
  if (!owner) {
    copyError.value = '请选择流程来源页面'
    return
  }
  const copy: StudioFlow = JSON.parse(JSON.stringify(source)) as StudioFlow
  copy.id = uid('flow')
  copy.name = copyForm.value.name.trim() || `${source.name} 副本`
  copy.independent = true
  copy.ownerPageId = owner.id
  copy.nodes = copy.nodes.map((node) => ({ ...node, id: uid('node'), branchOwnerId: node.branchOwnerId }))
  // 重排节点 id 引用：分支归属、分支 target、nextNodeId 一起换
  const idMap = new Map(source.nodes.map((node, index) => [node.id, copy.nodes[index].id]))
  copy.nodes = copy.nodes.map((node) => ({
    ...node,
    branchOwnerId: node.branchOwnerId ? idMap.get(node.branchOwnerId) : undefined,
    nextNodeId: node.nextNodeId ? idMap.get(node.nextNodeId) : undefined,
    config: {
      ...node.config,
      condition: node.config.condition
        ? {
            ...node.config.condition,
            branches: node.config.condition.branches?.map((item) => ({
              ...item,
              id: uid('branch'),
              target: item.target ? idMap.get(item.target) || '' : '',
            })),
            mergeTarget: node.config.condition.mergeTarget
              ? idMap.get(node.config.condition.mergeTarget) || ''
              : '',
          }
        : undefined,
      parallel: node.config.parallel
        ? {
            ...node.config.parallel,
            branches: node.config.parallel.branches?.map((item) => ({
              ...item,
              id: uid('branch'),
              target: item.target ? idMap.get(item.target) || '' : '',
            })),
            mergeTarget: node.config.parallel.mergeTarget ? idMap.get(node.config.parallel.mergeTarget) || '' : '',
          }
        : undefined,
    },
  }))
  const branchMap = new Map<string, string>()
  source.nodes.forEach((node, index) => {
    const from = specOf(node)
    const to = specOf(copy.nodes[index])
    ;(from?.branches || []).forEach((item, i) => {
      const target = to?.branches?.[i]
      if (target) branchMap.set(item.id, target.id)
    })
  })
  copy.nodes = copy.nodes.map((node) => ({
    ...node,
    branchId: node.branchId ? branchMap.get(node.branchId) || node.branchId : undefined,
  }))
  syncNodes(copy.nodes)
  flows.value = [...flows.value, copy]
  copyDialog.value = false
  openFlow(copy)
  commit()
  message.success('流程已复制为独立草稿；原流程及按钮绑定保持原样')
}

function requestRemove(flow: StudioFlow) {
  if (!flow.independent) {
    message.warning('流程页面的默认流程须在对应页面中维护')
    return
  }
  if (flowUses(flow).length) {
    message.warning(`流程仍被引用：${flowUses(flow).join('、')}。请先解除对应按钮或事件引用。`)
    return
  }
  removeTarget.value = flow
}

function confirmRemove() {
  const target = removeTarget.value
  if (!target) return
  flows.value = flows.value.filter((flow) => flow.id !== target.id)
  if (activeFlowId.value === target.id) closeFlow()
  removeTarget.value = null
  commit()
  message.success('独立流程已从草稿移除；已发布版本及历史实例保留')
}

/* ------------------------------------------------------------- 工作台 */

function openFlow(flow: StudioFlow) {
  activeFlowId.value = flow.id
}

function closeFlow() {
  activeFlowId.value = ''
}

/** 工作台就地改流程：深拷贝后写回，避免直接改到 ref 里的对象 */
function changeFlow(updater: (flow: StudioFlow) => void) {
  const flowId = activeFlowId.value
  if (!flowId) return
  patchFlow(flowId, updater)
  commit()
}

function checkFlow() {
  const flow = activeFlow.value
  if (!flow) return
  const page = pageOf(flow) ?? pageRefs.value[0]
  if (!page) {
    message.warning('来源页面已失效，请先恢复来源表单')
    return
  }
  const issues = flow.nodes.flatMap((node) =>
    validateNode(node, page).map((issue) => `${node.name}：${issue}`),
  )
  if (issues.length) {
    message.warning(`流程仍有 ${issues.length} 项待完善：${issues[0]}`)
    return
  }
  message.success('流程结构检查通过，可保存草稿后在应用发布中测试')
}
</script>

<template>
  <div class="ct-fl-module">
    <FlowWorkbench
      v-if="activeFlow && flowPage"
      :key="activeFlow.id"
      :flow="activeFlow"
      :page="flowPage"
      @change="changeFlow"
      @saved="emit('dirty')"
    >
      <template #leading>
        <Button variant="text" icon="arrow-left" @click="closeFlow">流程管理</Button>
        <strong class="ct-fl-title">{{ flowPage.name }}</strong>
      </template>
      <template #actions>
        <Button variant="tertiary" @click="checkFlow">流程检查</Button>
      </template>
    </FlowWorkbench>

    <section v-else class="ct-fl-library">
      <header class="ct-fl-library-head">
        <div>
          <h2>流程管理</h2>
          <p>维护独立流程或流程页面的默认流程；测试、发布后用于新实例。</p>
        </div>
        <div class="ct-fl-library-actions">
          <Button variant="tertiary" @click="message.info('请在「页面管理」页签中切换')">返回页面管理</Button>
          <Button variant="primary" @click="openFlowDialog()">
            <Icon name="plus" :size="14" /> 新建流程
          </Button>
          <Button
            variant="tertiary"
            @click="message.info('新建流程页面请在「页面管理」页签中创建并选择流程页面类型')"
          >
            新建流程页面
          </Button>
        </div>
      </header>

      <DataTable :columns="columns" :rows="rows" :row-key="(row) => String(row.id)" :min-width="900">
        <template #cell-name="{ row }">
          <span class="ct-fl-cell-stack">
            <strong>{{ (row as unknown as StudioFlow).name }}</strong>
            <small class="ct-fl-cell-note">
              {{ (row as unknown as StudioFlow).independent ? '独立流程' : '流程页面默认流程' }}
            </small>
          </span>
        </template>
        <template #cell-source="{ row }">
          <span class="ct-fl-ellipsis">{{ pageOf(row as unknown as StudioFlow)?.name ?? '来源页面已失效' }}</span>
        </template>
        <template #cell-nodes="{ row }">
          {{ nodeCount(row as unknown as StudioFlow) }}
        </template>
        <template #cell-uses="{ row }">
          <span class="ct-fl-cell-stack">
            <template v-if="(row as unknown as StudioFlow).independent">
              <span v-if="flowUses(row as unknown as StudioFlow).length" class="ct-fl-uses">
                <span v-for="item in flowUses(row as unknown as StudioFlow)" :key="item" class="ct-fl-use">
                  {{ item }}
                </span>
              </span>
              <span v-else class="ct-fl-use is-muted">尚未绑定按钮；请到来源表单配置按钮点击事件。</span>
            </template>
            <span v-else class="ct-fl-use">默认提交 · {{ pageOf(row as unknown as StudioFlow)?.name }}</span>
          </span>
        </template>
        <template #cell-actions="{ row }">
          <Button
            variant="text"
            :disabled="!(row as unknown as StudioFlow).ownerPageId"
            @click="openFlow(row as unknown as StudioFlow)"
          >
            设计流程
          </Button>
          <Button variant="text" @click="openCopyDialog(row as unknown as StudioFlow)">复制流程</Button>
          <template v-if="(row as unknown as StudioFlow).independent">
            <Button variant="text" @click="openFlowDialog(row as unknown as StudioFlow)">改名</Button>
            <Button variant="text" tone="danger" @click="requestRemove(row as unknown as StudioFlow)">移除</Button>
          </template>
        </template>
        <template #empty>
          <Empty size="sm" title="尚未配置流程" description="新建独立流程并选择现有普通表单作为来源。" />
        </template>
      </DataTable>
    </section>

    <Modal
      :open="flowDialog"
      :title="flowEditing ? '流程改名' : '新建流程'"
      size="md"
      :mask-closable="false"
      :footer="false"
      @close="flowDialog = false"
    >
      <div class="ct-fl-dialog">
        <Form :columns="1">
          <FormItem label="流程名称" required>
            <Input
              :max-length="50"
              placeholder="例如：入职审批流程"
              :model-value="flowForm.name"
              @update:model-value="(next: string) => (flowForm = { ...flowForm, name: next })"
            />
          </FormItem>
        </Form>
        <Form v-if="!flowEditing" :columns="1">
          <FormItem label="表单来源" required>
            <Select
              aria-label="表单来源"
              :model-value="flowForm.ownerPageId"
              :options="formPageOptions"
              @update:model-value="
                (next) => (flowForm = { ...flowForm, ownerPageId: Array.isArray(next) ? next[0] ?? '' : next })
              "
            />
          </FormItem>
        </Form>
        <p class="ct-fl-dialog-note">
          {{
            flowEditing
              ? '改名只影响草稿中的流程名称，已发布版本保持原样。'
              : '独立流程复用来源表单的字段与权限，发布后可被按钮点击事件引用。'
          }}
        </p>
        <p v-if="flowError" class="ct-fl-dialog-error" role="alert">{{ flowError }}</p>
        <div class="ct-fl-dialog-actions">
          <Button variant="tertiary" @click="flowDialog = false">取消</Button>
          <Button variant="primary" @click="saveFlowDialog">保存</Button>
        </div>
      </div>
    </Modal>

    <Modal
      :open="copyDialog"
      title="复制流程"
      size="md"
      :mask-closable="false"
      :footer="false"
      @close="copyDialog = false"
    >
      <div class="ct-fl-dialog">
        <Form :columns="1">
          <FormItem label="新流程名称" required>
            <Input
              :max-length="50"
              :model-value="copyForm.name"
              @update:model-value="(next: string) => (copyForm = { ...copyForm, name: next })"
            />
          </FormItem>
        </Form>
        <Form :columns="1">
          <FormItem label="表单来源" required>
            <Select
              aria-label="表单来源"
              :model-value="copyForm.ownerPageId"
              :options="copyPageOptions"
              @update:model-value="
                (next) => (copyForm = { ...copyForm, ownerPageId: Array.isArray(next) ? next[0] ?? '' : next })
              "
            />
          </FormItem>
        </Form>
        <p class="ct-fl-dialog-note">复制后独立调整，原流程与按钮绑定保持原样；节点、分支与条件一并复制。</p>
        <p v-if="copyError" class="ct-fl-dialog-error" role="alert">{{ copyError }}</p>
        <div class="ct-fl-dialog-actions">
          <Button variant="tertiary" @click="copyDialog = false">取消</Button>
          <Button variant="primary" @click="saveCopyDialog">复制</Button>
        </div>
      </div>
    </Modal>

    <Modal
      :open="Boolean(removeTarget)"
      title="移除独立流程"
      size="sm"
      :footer="false"
      @close="removeTarget = null"
    >
      <div class="ct-fl-dialog">
        <p class="ct-fl-dialog-text">
          确认从草稿移除「{{ removeTarget?.name }}」？已发布版本及历史实例保留，按钮与事件引用需先解除。
        </p>
        <div class="ct-fl-dialog-actions">
          <Button variant="tertiary" @click="removeTarget = null">取消</Button>
          <Button variant="primary" tone="danger" @click="confirmRemove">移除</Button>
        </div>
      </div>
    </Modal>
  </div>
</template>

<style scoped>
.ct-fl-module {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.ct-fl-library {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: var(--space-4);
  min-height: 0;
  padding: var(--space-4);
  overflow: auto;
}

.ct-fl-library-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.ct-fl-library-head h2 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-title-3);
  font-weight: var(--font-weight-semibold);
}

.ct-fl-library-head p {
  margin: var(--space-1) 0 0;
  color: var(--color-text-2);
  font-size: var(--font-size-body);
  line-height: var(--line-height-relaxed);
}

.ct-fl-library-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.ct-fl-title {
  color: var(--color-text-1);
  font-size: var(--font-size-title-1);
  font-weight: var(--font-weight-semibold);
}

.ct-fl-cell-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.ct-fl-cell-stack strong {
  color: var(--color-text-1);
  font-weight: var(--font-weight-medium);
}

.ct-fl-cell-note {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-fl-uses {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
}

.ct-fl-use {
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-fl-use.is-muted {
  color: var(--color-text-3);
}

.ct-fl-ellipsis {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ct-fl-dialog {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.ct-fl-dialog-note {
  margin: 0;
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-fill-1);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-fl-dialog-text {
  margin: 0;
  color: var(--color-text-2);
  font-size: var(--font-size-body);
  line-height: var(--line-height-relaxed);
}

.ct-fl-dialog-error {
  margin: 0;
  color: var(--color-danger-text);
  font-size: var(--font-size-caption);
}

.ct-fl-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}
</style>
