<script setup lang="ts">
/**
 * 固定版本流程（只读，照原型 `components/FlowHistoryDialog.vue` 211 行）。
 *
 * 形态照抄：左边流程画布（节点卡片），右边节点属性面板（节点设置 / 字段权限 / 高级设置），
 * 全部只读 —— 历史版本不可改。**不是表格**：原型在画布上看节点顺序与类型，表格会把流程画丢。
 */
import { computed, ref, watch } from 'vue'
import { Button, Empty, Icon, Input, Modal, Select, Tabs, Tag, Textarea } from '@jiaotongbang/ds-vue'
import type { TabItem } from '@jiaotongbang/ds-vue'
import type { WsApp } from '../../data/apps'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{
  app: WsApp | null
  deployment: { version: string; enterprise: string } | null
}>()

type NodeType = 'start' | 'approval' | 'execute' | 'copy' | 'condition' | 'end'

type HistoryNode = {
  id: string
  name: string
  type: NodeType
  summary: string
  fields?: string[]
  slaHours?: number
}

type HistoryFlow = { id: string; name: string; independent: boolean; nodes: HistoryNode[] }

const TYPE_LABEL: Record<NodeType, string> = {
  start: '开始',
  approval: '审批',
  execute: '办理',
  copy: '抄送',
  condition: '条件',
  end: '结束',
}

// TODO 替换为接口请求（固定版本流程快照）
const flows = ref<HistoryFlow[]>([
  {
    id: 'flow-default',
    name: '页面默认流程',
    independent: false,
    nodes: [
      { id: 'n1', name: '发起', type: 'start', summary: '员工提交入职申请' },
      {
        id: 'n2',
        name: '部门审核',
        type: 'approval',
        summary: '部门负责人核对岗位与编制',
        fields: ['姓名', '身份证号', '入职日期'],
        slaHours: 48,
      },
      {
        id: 'n3',
        name: '安全培训登记',
        type: 'execute',
        summary: '安全管理员登记三级教育与培训记录',
        fields: ['培训日期', '考试成绩'],
        slaHours: 24,
      },
      { id: 'n4', name: '抄送人事', type: 'copy', summary: '抄送人事专员建档', fields: ['姓名'] },
      { id: 'n5', name: '归档', type: 'end', summary: '流程结束，档案归档' },
    ],
  },
  {
    id: 'flow-exception',
    name: '异常处理流程',
    independent: true,
    nodes: [
      { id: 'e1', name: '发起', type: 'start', summary: '提报异常入职情形' },
      {
        id: 'e2',
        name: '合规复核',
        type: 'approval',
        summary: '合规岗核对材料完整性',
        fields: ['说明', '附件'],
        slaHours: 24,
      },
      { id: 'e3', name: '归档', type: 'end', summary: '流程结束' },
    ],
  },
])

const flowId = ref(flows.value[0]?.id ?? '')
const nodeId = ref('')
const configTab = ref<'settings' | 'permissions' | 'advanced'>('settings')

const currentFlow = computed(() => flows.value.find((f) => f.id === flowId.value) ?? flows.value[0] ?? null)
const nodes = computed(() => currentFlow.value?.nodes ?? [])
const currentNode = computed(() => nodes.value.find((n) => n.id === nodeId.value) ?? null)
const isHuman = computed(() => ['approval', 'execute', 'copy'].includes(currentNode.value?.type ?? ''))
const isAdvanced = computed(() => ['approval', 'execute'].includes(currentNode.value?.type ?? ''))

const configTabs = computed<TabItem[]>(() => [
  { key: 'settings', label: '节点设置' },
  ...(isHuman.value ? [{ key: 'permissions', label: '字段权限' }] : []),
  ...(isAdvanced.value ? [{ key: 'advanced', label: '高级设置' }] : []),
])

function selectNode(id: string) {
  nodeId.value = id
  configTab.value = 'settings'
}

function selectFlow(id: string) {
  flowId.value = id
  selectNode(currentFlow.value?.nodes[0]?.id ?? '')
}

watch(
  () => [open.value, props.deployment?.version, props.deployment?.enterprise] as const,
  ([visible]) => {
    if (!visible) return
    flowId.value = flows.value[0]?.id ?? ''
    selectNode(flows.value[0]?.nodes[0]?.id ?? '')
  },
  { immediate: true },
)
</script>

<template>
  <Modal v-model:open="open" title="固定版本流程 · 只读" :width="1180">
    <div v-if="app" class="ct-flow">
      <p class="ct-flow-meta">
        <Tag :tone="currentFlow?.independent ? 'purple' : 'blue'">
          {{ currentFlow?.independent ? '独立流程' : '页面默认流程' }}
        </Tag>
        <span>{{ deployment?.enterprise }} · {{ deployment?.version }} · {{ app.name }}</span>
      </p>

      <div class="ct-flow-pick">
        <span>流程定义</span>
        <Select
          :model-value="flowId"
          :options="flows.map((f) => ({ value: f.id, label: f.name }))"
          aria-label="流程定义"
          @update:model-value="selectFlow(String($event))"
        />
      </div>

      <div class="ct-flow-workspace">
        <div class="ct-flow-canvas">
          <button
            v-for="node in nodes"
            :key="node.id"
            type="button"
            class="ct-flow-node"
            :class="{
              'is-selected': nodeId === node.id,
              'is-start': node.type === 'start',
              'is-end': node.type === 'end',
            }"
            @click="selectNode(node.id)"
          >
            <span class="ct-flow-node-head">
              <b>{{ node.name }}</b>
              <em>{{ TYPE_LABEL[node.type] }}</em>
            </span>
            <small>{{ node.summary }}</small>
          </button>
        </div>

        <aside class="ct-flow-props">
          <h3>{{ currentNode?.name ?? '选择节点' }}</h3>

          <template v-if="currentNode && currentNode.type !== 'end'">
            <Tabs v-model="configTab" :items="configTabs" variant="segment" aria-label="固定版本节点配置" />

            <!-- 面板常驻 + 同格叠放：切页签不重建，读的是同一份快照（AGENTS.md H1–H5） -->
            <div class="ct-flow-panels">
              <div class="ct-flow-panel" :class="{ 'is-active': configTab === 'settings' }">
                <label class="ct-frm-row">
                  <span>节点名称</span>
                  <Input :model-value="currentNode.name" read-only aria-label="节点名称" />
                </label>
                <label class="ct-frm-row">
                  <span>节点类型</span>
                  <Input :model-value="TYPE_LABEL[currentNode.type]" read-only aria-label="节点类型" />
                </label>
                <label class="ct-frm-row">
                  <span>说明</span>
                  <Textarea :model-value="currentNode.summary" :rows="3" read-only aria-label="节点说明" />
                </label>
              </div>

              <div class="ct-flow-panel" :class="{ 'is-active': configTab === 'permissions' }">
                <div v-for="field in currentNode.fields ?? []" :key="field" class="ct-flow-field">
                  <span>{{ field }}</span>
                  <Tag tone="lime">只读</Tag>
                </div>
                <p v-if="!currentNode.fields?.length" class="ct-ws-hint">该节点没有字段级权限记录。</p>
              </div>

              <div class="ct-flow-panel" :class="{ 'is-active': configTab === 'advanced' }">
                <label class="ct-frm-row">
                  <span>办理时限（小时）</span>
                  <Input :model-value="String(currentNode.slaHours ?? '—')" read-only aria-label="办理时限" />
                </label>
              </div>
            </div>
          </template>

          <p v-else-if="currentNode" class="ct-ws-hint">结束节点没有可配置项。</p>
          <p v-else class="ct-ws-hint">在左侧画布里点一个节点，查看它当时的配置。</p>
        </aside>
      </div>

      <p class="ct-flow-note">
        <Icon name="lock" :size="14" />
        快照只读：要改流程请基于此版本建立新草稿，在「应用设计 · 流程管理」里调整后重新发布。
      </p>
    </div>
    <Empty v-else title="先选择一个部署版本" />

    <template #footer>
      <Button @click="open = false">关闭</Button>
    </template>
  </Modal>
</template>
