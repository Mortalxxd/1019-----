<script setup lang="ts">
/**
 * 节点配置面板（原型 `FlowNodeConfigurator`）。
 *
 * 节点设置 / 字段权限 / 高级设置三块按节点类型露出不同配置：
 * 人工节点多出办理人与按钮，消息节点多出渠道与内容，API 节点多出参数与写回，
 * 条件与并行节点多出分支编排。面板常驻叠放，切页签不重建、不跳高。
 */
import { computed } from 'vue'
import { Button, Checkbox, Icon, Input, Radio, Select, Switch, Tabs, Textarea } from '@jiaotongbang/ds-vue'
import {
  STUDIO_APIS,
  emptyRule,
  specOf,
  type ActorSpec,
  type ConditionSpec,
  type FlowBranch,
  type FlowNode,
  type FlowNodeConfig,
  type FlowPageRef,
} from '../data/flowDesignData'
import FlowActorFields from './FlowActorFields.vue'
import FlowConditionFields from './FlowConditionFields.vue'

type PanelTab = 'settings' | 'permissions' | 'advanced'
type BoolButtonKey = 'approve' | 'reject' | 'save' | 'transfer' | 'addBefore' | 'addAfter' | 'return' | 'recall'

/** 原型 `apiTimeoutLimit`：接口未声明超时上限时默认 15 秒 */
const API_TIMEOUT_LIMIT = 15

const BUTTON_LABELS: [BoolButtonKey, string][] = [
  ['approve', '同意'],
  ['reject', '拒绝'],
  ['save', '保存'],
  ['transfer', '转交'],
  ['addBefore', '前加签'],
  ['addAfter', '后加签'],
  ['return', '退回'],
  ['recall', '收回'],
]

const props = defineProps<{
  node: FlowNode
  nodes: FlowNode[]
  page: FlowPageRef
  tab: PanelTab
  branchId: string
}>()

const emit = defineEmits<{
  'tab-change': [tab: PanelTab]
  change: [node: FlowNode]
  'branch-select': [id: string]
  'branch-add': []
  'branch-delete': [id: string]
}>()

const config = computed(() => props.node.config)
const human = computed(() => ['approval', 'execute', 'copy'].includes(props.node.type))
const spec = computed(() => specOf(props.node))
const selectedApi = computed(() => STUDIO_APIS.find((item) => item.id === config.value.api?.apiId))
const apiFields = computed(() => selectedApi.value?.outputs ?? [])
const activeBranch = computed(
  () => spec.value?.branches?.find((item) => item.id === props.branchId) || spec.value?.branches?.[0],
)

const tabs = computed(() => [
  { key: 'settings', label: '节点设置' },
  ...(human.value ? [{ key: 'permissions', label: '字段权限' }] : []),
  ...(props.node.type === 'approval' || props.node.type === 'execute' ? [{ key: 'advanced', label: '高级设置' }] : []),
])

const channelOptions = [
  { value: 'inbox', label: '站内信' },
  { value: 'sms', label: '短信' },
]

const returnModeOptions = [
  { label: '原始发起人补正方式', value: 'restart' },
  { label: '当前办理人所在节点重新办理', value: 'current' },
  { label: '指定办理人重新办理', value: 'operator' },
  { label: '直接退回指定节点', value: 'direct' },
  { label: '办理人选择直接退回目标', value: 'directSelect' },
]

const unknownOptions = [
  { label: '同一流程实例只执行一次', value: 'once' },
  { label: '每轮重新办理', value: 'round' },
]

const failureOptions = [
  { label: '暂停，由管理员处理', value: 'pause' },
  { label: '按接口幂等约定重试', value: 'retry' },
]

const emptyActorOptions = [
  { label: '自动跳过节点', value: 'skip' },
  { label: '转交应用管理员', value: 'admin' },
  { label: '流程暂停', value: 'pause' },
]

const parallelModeOptions = [
  { label: '按条件规则进入', value: 'rules' },
  { label: '按公式进入', value: 'formula' },
  { label: '所有数据均可进入', value: 'all' },
]

const apiOptions = computed(() => STUDIO_APIS.map((item) => ({ label: item.name, value: item.id })))
const stateFieldOptions = computed(() => [
  { label: '请选择本表字段', value: '' },
  ...props.page.fields.map((field) => ({ label: field.label, value: field.key })),
])
const returnTargetOptions = computed(() => [
  { label: '请选择前序节点', value: '' },
  ...directReturnTargets(props.nodes, props.node).map((item) => ({ label: item.name, value: item.id })),
])
const messageVariableOptions = computed(() => [
  { label: '插入变量', value: '' },
  ...props.page.fields.map((field) => ({ label: field.label, value: `form.${field.key}` })),
])
const valueSourceOptions = computed(() => [
  { label: '选择值来源', value: '' },
  ...props.page.fields.map((field) => ({ label: field.label, value: `form.${field.key}` })),
  { label: '固定值', value: 'literal' },
])
const businessKeyOptions = computed(() => [
  { label: '未设置', value: '' },
  ...props.page.fields.map((field) => ({ label: field.label, value: `form.${field.key}` })),
  { label: '流程实例 ID', value: 'system.instanceId' },
])
const outputToOptions = computed(() => [
  { label: '写入表单字段', value: '' },
  ...props.page.fields.map((field) => ({ label: field.label, value: field.key })),
])

const text = (value: string | string[]) => (Array.isArray(value) ? value[0] ?? '' : value)

function patch(next: Partial<FlowNodeConfig>) {
  emit('change', { ...props.node, config: { ...props.node.config, ...next } })
}

function pickTab(key: string) {
  emit('tab-change', key === 'permissions' ? 'permissions' : key === 'advanced' ? 'advanced' : 'settings')
}

function setButton(key: BoolButtonKey, next: boolean) {
  const buttons = { ...config.value.buttons }
  buttons[key] = next
  patch({ buttons })
}

function patchReturn(patchValue: Partial<FlowNodeConfig['buttons']>) {
  patch({ buttons: { ...config.value.buttons, ...patchValue } })
}

function toggleChannel(value: string, checked: boolean) {
  patch({
    notification: {
      ...config.value.notification,
      channels: checked
        ? [...config.value.notification.channels, value]
        : config.value.notification.channels.filter((item) => item !== value),
    },
  })
}

function insertMessageVariable(value: string | string[]) {
  const key = text(value)
  if (!key) return
  patch({
    notification: { ...config.value.notification, content: `${config.value.notification.content}{{${key}}}` },
  })
}

function patchBranch(next: Partial<FlowBranch>) {
  const currentSpec = specOf(props.node)
  const branch = activeBranch.value
  if (!currentSpec || !branch) return
  const branches = (currentSpec.branches || []).map((item) =>
    item.id === branch.id ? { ...item, ...next } : item,
  )
  patch(props.node.type === 'condition' ? { condition: { ...currentSpec, branches } } : { parallel: { ...currentSpec, branches } })
}

function moveBranch(delta: number) {
  const currentSpec = specOf(props.node)
  const branch = activeBranch.value
  if (!currentSpec || !branch) return
  const branches = [...(currentSpec.branches || [])]
  const index = branches.findIndex((item) => item.id === branch.id)
  const target = index + delta
  if (index < 0 || target < 0 || target > branches.length - 1) return
  const [moved] = branches.splice(index, 1)
  branches.splice(target, 0, moved)
  patch(props.node.type === 'condition' ? { condition: { ...currentSpec, branches } } : { parallel: { ...currentSpec, branches } })
}

function pickParallelMode(value: string | string[]) {
  const currentSpec = specOf(props.node)
  if (!currentSpec) return
  const mode = text(value) as ConditionSpec['mode']
  patch({
    parallel: {
      ...currentSpec,
      mode,
      branches: (currentSpec.branches || []).map((item) => ({
        ...item,
        condition: item.condition ? { ...item.condition, mode } : item.condition,
      })),
    },
  })
}

/* ------------------------------------------------------- API 节点参数 */

function addApiInput() {
  patch({ api: { ...config.value.api, input: [...config.value.api.input, { key: '', value: '', type: 'text' }] } })
}

function removeApiInput(index: number) {
  patch({ api: { ...config.value.api, input: config.value.api.input.filter((_, i) => i !== index) } })
}

function patchApiInput(index: number, next: { key?: string; value?: string }) {
  patch({
    api: {
      ...config.value.api,
      input: config.value.api.input.map((row, i) => (i === index ? { ...row, ...next } : row)),
    },
  })
}

const isLiteralValue = (value: string) =>
  value.startsWith('literal:') || (value !== '' && !value.startsWith('form.'))
const literalValueOf = (value: string) =>
  value.startsWith('literal:') ? value.slice(8) : isLiteralValue(value) ? value : ''

function addApiOutput() {
  patch({ api: { ...config.value.api, outputs: [...config.value.api.outputs, { from: '', to: '' }] } })
}

function removeApiOutput(index: number) {
  patch({ api: { ...config.value.api, outputs: config.value.api.outputs.filter((_, i) => i !== index) } })
}

function patchApiOutput(index: number, next: { from?: string; to?: string }) {
  patch({
    api: {
      ...config.value.api,
      outputs: config.value.api.outputs.map((row, i) => (i === index ? { ...row, ...next } : row)),
    },
  })
}

/** API 契约里没有的旧值仍保留成可选项，避免切换接口后静默丢配置 */
function outputFromOptions(from: string) {
  const options = [
    { label: 'API 返回字段', value: '' },
    ...apiFields.value.map((field) => ({ label: `${field.label || field.key} · ${field.type}`, value: field.key })),
  ]
  if (from && !apiFields.value.some((field) => field.key === from)) options.push({ label: from, value: from })
  return options
}

/* ------------------------------------------------------------- 字段权限 */

function pickPermission(key: string, value: 'editable' | 'readonly' | 'hidden') {
  patch({ fieldPermissions: { ...config.value.fieldPermissions, [key]: value } })
}

function toggleRequired(key: string, checked: boolean) {
  patch({
    requiredFields: checked
      ? [...config.value.requiredFields, key]
      : config.value.requiredFields.filter((item) => item !== key),
  })
}

/** 原型 directReturnCandidates 的简化版：当前节点之前的人工节点（审批 / 执行） */
function directReturnTargets(nodes: FlowNode[], node: FlowNode) {
  const index = nodes.findIndex((item) => item.id === node.id)
  return nodes.filter((item, i) => i < index && (item.type === 'approval' || item.type === 'execute'))
}
</script>

<template>
  <div class="ct-flp-config">
    <label class="ct-flp-field">
      <span class="ct-flp-label">节点名称</span>
      <Input :max-length="60" :model-value="node.name" @update:model-value="(next: string) => emit('change', { ...node, name: next })" />
    </label>

    <Tabs aria-label="节点配置" :items="tabs" :model-value="tab" @update:model-value="pickTab" />

    <div class="ct-flp-panels">
      <!-- ---------------------------------------------------- 节点设置 -->
      <div class="ct-flp-panel" :class="{ 'is-active': tab === 'settings' }">
        <section v-if="node.type === 'start' || node.type === 'approval' || node.type === 'execute' || node.type === 'end'" class="ct-flp-section">
          <h4>业务状态联动</h4>
          <Checkbox
            label="进入此节点时更新本表状态"
            :model-value="config.stateBinding.enabled"
            @update:model-value="(next: boolean) => patch({ stateBinding: { ...config.stateBinding, enabled: next } })"
          />
          <template v-if="config.stateBinding.enabled">
            <label class="ct-flp-field">
              <span class="ct-flp-label">状态字段</span>
              <Select
                aria-label="状态字段"
                :model-value="config.stateBinding.fieldKey"
                :options="stateFieldOptions"
                @update:model-value="(next) => patch({ stateBinding: { ...config.stateBinding, fieldKey: text(next), value: '' } })"
              />
            </label>
            <label class="ct-flp-field">
              <span class="ct-flp-label">目标状态</span>
              <Input
                :max-length="200"
                :model-value="config.stateBinding.value"
                @update:model-value="(next: string) => patch({ stateBinding: { ...config.stateBinding, value: next } })"
              />
            </label>
            <p class="ct-flp-note">
              正常进入和退回进入均执行；与本次流转一起保存。字段须在页面及办理节点中设为只读或隐藏。
            </p>
          </template>
        </section>

        <template v-if="human">
          <FlowActorFields
            :actor="config.actor"
            :allow-self="node.type !== 'copy'"
            :show-mode="node.type !== 'copy' && config.actor.source !== 'invitation'"
            @change="(next: ActorSpec) => patch({ actor: next })"
          />

          <section v-if="node.type !== 'copy'" class="ct-flp-section">
            <h4>办理按钮</h4>
            <div class="ct-flp-buttons">
              <div v-for="[key, label] in BUTTON_LABELS" :key="key" class="ct-flp-button-row">
                <span>{{ key === 'approve' && node.type === 'execute' ? '完成' : label }}</span>
                <Switch
                  size="sm"
                  :label="label"
                  :model-value="Boolean(config.buttons[key])"
                  @update:model-value="(next: boolean) => setButton(key, next)"
                />
              </div>
            </div>
            <template v-if="config.buttons.return">
              <label class="ct-flp-field">
                <span class="ct-flp-label">退回后审批方式</span>
                <Select
                  aria-label="退回后审批方式"
                  :model-value="config.buttons.returnMode"
                  :options="returnModeOptions"
                  @update:model-value="(next) => patchReturn({ returnMode: text(next) as FlowNodeConfig['buttons']['returnMode'] })"
                />
              </label>
              <label v-if="config.buttons.returnMode === 'direct'" class="ct-flp-field">
                <span class="ct-flp-label">直接退回目标</span>
                <Select
                  aria-label="直接退回目标"
                  :model-value="config.buttons.returnTarget"
                  :options="returnTargetOptions"
                  @update:model-value="(next) => patchReturn({ returnTarget: text(next) })"
                />
              </label>
              <p v-if="config.buttons.returnMode === 'direct' || config.buttons.returnMode === 'directSelect'" class="ct-flp-note">
                选择前序人工节点或直接通往人工节点的 API；运行时只允许该实例历史上实际完成的合法目标。
              </p>
            </template>
          </section>
        </template>

        <template v-if="node.type === 'message'">
          <section class="ct-flp-section">
            <h4>通知渠道</h4>
            <div class="ct-flp-chips">
              <Checkbox
                v-for="channel in channelOptions"
                :key="channel.value"
                :label="channel.label"
                :model-value="config.notification.channels.includes(channel.value)"
                @update:model-value="(next: boolean) => toggleChannel(channel.value, next)"
              />
            </div>
          </section>
          <FlowActorFields
            :actor="config.notification.recipient"
            :show-mode="false"
            :allow-self="false"
            @change="(next: ActorSpec) => patch({ notification: { ...config.notification, recipient: next } })"
          />
          <label class="ct-flp-field">
            <span class="ct-flp-label">通知内容</span>
            <Textarea
              :rows="5"
              placeholder="例如：您好，您的材料已通过审核。"
              :model-value="config.notification.content"
              @update:model-value="(next: string) => patch({ notification: { ...config.notification, content: next } })"
            />
          </label>
          <div class="ct-flp-inline">
            <Select
              aria-label="插入变量"
              :model-value="''"
              :options="messageVariableOptions"
              @update:model-value="insertMessageVariable"
            />
          </div>
        </template>

        <template v-if="(node.type === 'condition' || node.type === 'parallel') && spec">
          <p class="ct-flp-note">
            {{
              node.type === 'condition'
                ? '按顺序判断各条件，只进入首个满足的分支；其他情况进入末尾默认分支。'
                : '所有进入的分支完成后汇合，继续后续节点。'
            }}
          </p>
          <label v-if="node.type === 'parallel'" class="ct-flp-field">
            <span class="ct-flp-label">进入分支的方式</span>
            <Select
              aria-label="进入分支的方式"
              :model-value="spec.mode"
              :options="parallelModeOptions"
              @update:model-value="pickParallelMode"
            />
          </label>
          <div class="ct-flp-branch-tabs">
            <button
              v-for="item in spec.branches || []"
              :key="item.id"
              type="button"
              class="ct-flp-branch-tab"
              :class="{ 'is-active': activeBranch?.id === item.id }"
              @click="emit('branch-select', item.id)"
            >
              {{ item.name }}
            </button>
            <button type="button" class="ct-flp-branch-tab is-add" @click="emit('branch-add')">
              <Icon name="plus" :size="13" />增加分支
            </button>
          </div>
          <template v-if="activeBranch">
            <label class="ct-flp-field">
              <span class="ct-flp-label">分支名称</span>
              <Input :model-value="activeBranch.name" @update:model-value="(next: string) => patchBranch({ name: next })" />
            </label>
            <p v-if="activeBranch.isDefault" class="ct-flp-note">
              {{
                node.type === 'condition'
                  ? '其他分支均不满足时进入本分支，不需要设置判断条件。'
                  : spec.mode === 'all'
                    ? '所有数据都进入本分支。'
                    : '仅当其他分支全部未命中时进入本分支。'
              }}
            </p>
            <FlowConditionFields
              v-else
              :value="activeBranch.condition || { ...spec, branches: undefined }"
              :page="page"
              :hide-mode="node.type === 'parallel'"
              @change="(next: ConditionSpec) => patchBranch({ condition: next })"
            />
            <div class="ct-flp-branch-actions">
              <Button
                variant="text"
                :disabled="node.type !== 'condition' || Boolean(activeBranch.isDefault)"
                @click="moveBranch(-1)"
              >
                条件前移
              </Button>
              <Button
                variant="text"
                :disabled="node.type !== 'condition' || Boolean(activeBranch.isDefault)"
                @click="moveBranch(1)"
              >
                条件后移
              </Button>
              <Button
                variant="text"
                tone="danger"
                :disabled="(spec.branches || []).length <= 2 || Boolean(activeBranch.isDefault)"
                @click="emit('branch-delete', activeBranch.id)"
              >
                删除该分支
              </Button>
            </div>
          </template>
          <p class="ct-flp-note">在画布各分支的＋添加节点。汇合位置自动随分支编排更新。</p>
        </template>

        <template v-if="node.type === 'service'">
          <label class="ct-flp-field">
            <span class="ct-flp-label">调用 API</span>
            <Select
              aria-label="调用 API"
              :model-value="config.api.apiId"
              :options="[{ label: '请选择', value: '' }, ...apiOptions]"
              @update:model-value="(next) => patch({ api: { ...config.api, apiId: text(next), input: [], outputs: [] } })"
            />
          </label>
          <label class="ct-flp-field">
            <span class="ct-flp-label">退回后再次到达此节点</span>
            <Select
              aria-label="退回后再次到达此节点"
              :model-value="config.api.unknown"
              :options="unknownOptions"
              @update:model-value="(next) => patch({ api: { ...config.api, unknown: text(next) } })"
            />
          </label>
          <p class="ct-flp-note">
            只执行一次：沿用本节点已成功的原结果；输入变化时暂停处理。每轮重新办理：产生新一轮操作，原结果保留。
          </p>

          <section class="ct-flp-section">
            <div class="ct-flp-inline">
              <h4>请求参数</h4>
              <Button variant="tertiary" @click="addApiInput">
                <Icon name="plus" :size="13" /> 参数
              </Button>
            </div>
            <p v-if="!config.api.input.length" class="ct-flp-note">尚未配置请求参数。</p>
            <div v-for="(item, index) in config.api.input" :key="index" class="ct-flp-map">
              <div class="ct-flp-two">
                <Input
                  aria-label="API 参数名"
                  placeholder="API 参数名"
                  :model-value="item.key"
                  @update:model-value="(next: string) => patchApiInput(index, { key: next })"
                />
                <div class="ct-flp-inline">
                  <Select
                    aria-label="值来源"
                    :model-value="isLiteralValue(item.value) ? 'literal' : item.value"
                    :options="valueSourceOptions"
                    @update:model-value="(next) => patchApiInput(index, { value: text(next) === 'literal' ? `literal:${literalValueOf(item.value)}` : text(next) })"
                  />
                  <button type="button" class="ct-flp-icon" aria-label="删除参数" @click="removeApiInput(index)">
                    <Icon name="x" :size="14" />
                  </button>
                </div>
              </div>
              <Input
                v-if="isLiteralValue(item.value)"
                aria-label="固定值"
                placeholder="固定值"
                :model-value="literalValueOf(item.value)"
                @update:model-value="(next: string) => patchApiInput(index, { value: `literal:${next}` })"
              />
            </div>
          </section>

          <section class="ct-flp-section">
            <div class="ct-flp-inline">
              <h4>响应写回表单</h4>
              <Button variant="tertiary" @click="addApiOutput">
                <Icon name="plus" :size="13" /> 映射
              </Button>
            </div>
            <p v-if="!config.api.outputs.length" class="ct-flp-note">尚未配置写回映射。</p>
            <div v-for="(item, index) in config.api.outputs" :key="index" class="ct-flp-three">
              <Select
                aria-label="API 返回字段"
                :model-value="item.from"
                :options="outputFromOptions(item.from)"
                @update:model-value="(next) => patchApiOutput(index, { from: text(next) })"
              />
              <Select
                aria-label="写入表单字段"
                :model-value="item.to"
                :options="outputToOptions"
                @update:model-value="(next) => patchApiOutput(index, { to: text(next) })"
              />
              <Button variant="tertiary" long @click="removeApiOutput(index)">移除</Button>
            </div>
          </section>

          <div class="ct-flp-two">
            <label class="ct-flp-field">
              <span class="ct-flp-label">超时时间（秒，上限 {{ API_TIMEOUT_LIMIT }}）</span>
              <Input
                type="number"
                :min="1"
                :max="API_TIMEOUT_LIMIT"
                :model-value="String(config.api.timeoutSeconds)"
                @update:model-value="(next: string) => patch({ api: { ...config.api, timeoutSeconds: Math.min(API_TIMEOUT_LIMIT, Math.max(1, Number(next) || 1)) } })"
              />
            </label>
            <label class="ct-flp-field">
              <span class="ct-flp-label">明确失败时</span>
              <Select
                aria-label="明确失败时"
                :model-value="config.api.failure"
                :options="failureOptions"
                @update:model-value="(next) => patch({ api: { ...config.api, failure: text(next) as FlowNodeConfig['api']['failure'] } })"
              />
            </label>
          </div>

          <label class="ct-flp-field">
            <span class="ct-flp-label">请求业务幂等键</span>
            <Select
              aria-label="请求业务幂等键"
              :model-value="config.api.businessKey"
              :options="businessKeyOptions"
              @update:model-value="(next) => patch({ api: { ...config.api, businessKey: text(next) } })"
            />
          </label>
          <p class="ct-flp-note">超时且结果未知时先查询原请求状态，未确认结果不得再次写入。</p>
        </template>

        <template v-if="node.type === 'start'">
          <label class="ct-flp-field">
            <span class="ct-flp-label">发起页面</span>
            <Input :model-value="page.name" read-only />
          </label>
          <p class="ct-flp-note">发起权限继承绑定页面及触发组件的权限。流程运行仍校验当前企业资格与数据范围。</p>
        </template>

        <label class="ct-flp-field">
          <span class="ct-flp-label">节点说明</span>
          <Textarea
            :rows="2"
            placeholder="填写办理说明"
            :model-value="config.description"
            @update:model-value="(next: string) => patch({ description: next })"
          />
        </label>
      </div>

      <!-- ---------------------------------------------------- 字段权限 -->
      <div class="ct-flp-panel" :class="{ 'is-active': tab === 'permissions' }">
        <p class="ct-flp-note">当前节点只在权限允许的字段范围内读写；隐藏字段不向办理人返回。</p>
        <div class="table-wrap">
          <table class="ds-table is-mini">
            <thead>
              <tr>
                <th>表单字段</th>
                <th v-if="node.type !== 'copy'">可编辑</th>
                <th>只读</th>
                <th>隐藏</th>
                <th v-if="node.type !== 'copy'">当前节点必填</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="field in page.fields" :key="field.key">
                <td>{{ field.label }}</td>
                <td v-if="node.type !== 'copy'">
                  <Radio
                    :aria-label="`${field.label}可编辑`"
                    :name="`perm-${field.key}`"
                    :model-value="(config.fieldPermissions[field.key] ?? 'readonly') === 'editable'"
                    @update:model-value="() => pickPermission(field.key, 'editable')"
                  />
                </td>
                <td>
                  <Radio
                    :aria-label="`${field.label}只读`"
                    :name="`perm-${field.key}`"
                    :model-value="(config.fieldPermissions[field.key] ?? 'readonly') === 'readonly'"
                    @update:model-value="() => pickPermission(field.key, 'readonly')"
                  />
                </td>
                <td>
                  <Radio
                    :aria-label="`${field.label}隐藏`"
                    :name="`perm-${field.key}`"
                    :model-value="config.fieldPermissions[field.key] === 'hidden'"
                    @update:model-value="() => pickPermission(field.key, 'hidden')"
                  />
                </td>
                <td v-if="node.type !== 'copy'">
                  <Checkbox
                    :aria-label="`${field.label}必填`"
                    :disabled="(config.fieldPermissions[field.key] ?? 'readonly') !== 'editable' && !config.requiredFields.includes(field.key)"
                    :model-value="config.requiredFields.includes(field.key)"
                    @update:model-value="(next: boolean) => toggleRequired(field.key, next)"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ---------------------------------------------------- 高级设置 -->
      <div class="ct-flp-panel" :class="{ 'is-active': tab === 'advanced' }">
        <section class="ct-flp-section">
          <h4>办理前校验</h4>
          <Checkbox
            label="同意或完成前调用校验接口"
            :model-value="config.precheck.enabled"
            @update:model-value="(next: boolean) => patch({ precheck: { ...config.precheck, enabled: next } })"
          />
          <template v-if="config.precheck.enabled">
            <Checkbox
              label="退回前也执行校验"
              :model-value="Boolean(config.precheck.onReturn)"
              @update:model-value="(next: boolean) => patch({ precheck: { ...config.precheck, onReturn: next } })"
            />
            <FlowConditionFields
              :value="{ ...config.precheck, mode: 'api', logic: 'all', rules: [emptyRule()], formula: '', apiInput: [] }"
              :page="page"
              hide-mode
              force-api
              @change="(next: ConditionSpec) => patch({ precheck: { ...config.precheck, ...next } })"
            />
          </template>
        </section>

        <section class="ct-flp-section">
          <h4>自动审批</h4>
          <Checkbox
            label="办理人为发起人时自动通过"
            :model-value="config.advanced.initiatorAuto"
            @update:model-value="(next: boolean) => patch({ advanced: { ...config.advanced, initiatorAuto: next } })"
          />
          <Checkbox
            label="相邻节点同一办理人自动通过"
            :model-value="config.advanced.adjacentAuto"
            @update:model-value="(next: boolean) => patch({ advanced: { ...config.advanced, adjacentAuto: next } })"
          />
          <label class="ct-flp-field">
            <span class="ct-flp-label">办理人为空时</span>
            <Select
              aria-label="办理人为空时"
              :model-value="config.advanced.emptyActor"
              :options="emptyActorOptions"
              @update:model-value="(next) => patch({ advanced: { ...config.advanced, emptyActor: text(next) as FlowNodeConfig['advanced']['emptyActor'] } })"
            />
          </label>
          <label class="ct-flp-field">
            <span class="ct-flp-label">超时通知（小时，0 表示关闭）</span>
            <Input
              type="number"
              :min="0"
              :model-value="String(config.advanced.timeoutHours)"
              @update:model-value="(next: string) => patch({ advanced: { ...config.advanced, timeoutHours: Number(next) || 0 } })"
            />
          </label>
          <p v-if="config.advanced.timeoutHours > 0" class="ct-flp-note">
            超时通知人员选择器依赖组织架构数据，本工作区暂以角色「应用管理员」为默认接收人。
          </p>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ct-flp-config {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: var(--space-3);
  min-height: 0;
}

.ct-flp-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.ct-flp-label {
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-flp-note {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

/* 三块配置常驻叠放：切页签不重建、不跳高 */
.ct-flp-panels {
  display: grid;
  flex: 1 1 auto;
  min-height: 0;
}

.ct-flp-panels > .ct-flp-panel {
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
  overflow-y: auto;
  scrollbar-gutter: stable;
}

.ct-flp-panels > .ct-flp-panel:not(.is-active) {
  visibility: hidden;
}

.ct-flp-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-md);
  background: var(--color-fill-1);
}

.ct-flp-section h4 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-flp-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.ct-flp-buttons {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
}

.ct-flp-button-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-flp-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
}

.ct-flp-inline h4 {
  margin: 0 auto 0 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-flp-two {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
  align-items: start;
}

.ct-flp-three {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
  gap: var(--space-2);
  align-items: center;
}

.ct-flp-map {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.ct-flp-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: var(--size-control-mini);
  height: var(--size-control-mini);
  padding: 0;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-3);
  cursor: pointer;
}

.ct-flp-icon:hover {
  background: var(--color-tag-red-bg);
  color: var(--color-tag-red-text);
}

.ct-flp-branch-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
}

.ct-flp-branch-tab {
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-border-2);
  border-radius: var(--radius-xl);
  background: var(--color-bg-white);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  cursor: pointer;
}

.ct-flp-branch-tab.is-active {
  border-color: var(--color-primary-solid);
  background: var(--color-primary-bg-subtle);
  color: var(--color-primary-text);
}

.ct-flp-branch-tab.is-add {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  border-style: dashed;
  color: var(--color-text-3);
}

.ct-flp-branch-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
</style>
