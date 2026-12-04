<script setup lang="ts">
/**
 * 应用管理抽屉（原型 `components/AppManageDrawer.vue`，920px 宽）。
 *
 * 6 个页签：应用概览 / 企业实例 / 版本部署 / 权限绑定 / 业务数据 / 流程实例。
 * 原型里「业务数据」与「流程实例」落到同一个分支（按环境与企业打开管理端），
 * 这里照抄该行为，不自行补内容 —— 已在交付说明里标注为原型待确认项。
 */
import { computed, ref, watch } from 'vue'
import {
  Button,
  CheckboxGroup,
  DataTable,
  Descriptions,
  Drawer,
  Empty,
  Icon,
  Input,
  Tabs,
  Tag,
  message,
} from '@jiaotongbang/ds-vue'
import type { DataColumn, DescriptionItem } from '@jiaotongbang/ds-vue'
import type { WsApp } from '../../data/apps'

const open = defineModel<boolean>('open', { default: false })

const props = withDefaults(
  defineProps<{
    app: WsApp | null
    initialTab?: string
  }>(),
  { initialTab: 'overview' },
)

const emit = defineEmits<{
  design: [app: WsApp]
  notice: [title: string, message: string]
  runtime: [action: string]
  'derive-draft': [deployment: { id: string; version: string }]
  'flow-history': [deployment: { version: string; enterprise: string }]
  'open-release': [app: WsApp]
}>()

const TABS = [
  { key: 'overview', label: '应用概览' },
  { key: 'instances', label: '企业实例' },
  { key: 'versions', label: '版本部署' },
  { key: 'permissions', label: '权限绑定' },
  { key: 'data', label: '业务数据' },
  { key: 'flows', label: '流程实例' },
]

const tab = ref(props.initialTab)
watch(
  () => props.initialTab,
  (v) => {
    tab.value = v
  },
)
watch(open, (v) => {
  if (v) tab.value = props.initialTab
})

const app = computed(() => props.app)

const overviewItems = computed<DescriptionItem[]>(() => {
  const a = app.value
  if (!a) return []
  return [
    { label: '应用来源', value: a.source },
    { label: '负责人', value: a.owner },
    { label: '当前版本', value: a.version },
    { label: '业务页面', value: `${a.pageCount} 个` },
    { label: '企业实例', value: `${a.instanceCount} 个` },
    { label: '最近更新', value: a.updated },
  ]
})

const designLabel = computed(() => {
  const a = app.value
  if (!a) return '进入应用设计'
  if (a.developmentMode === 'code') return '进入接入管理'
  return a.status === '已发布' ? '设计新版本' : '进入应用设计'
})

/* 企业实例 */
const instanceColumns: DataColumn[] = [
  { key: 'enterprise', title: '企业' },
  { key: 'name', title: '实例 / 来源' },
  { key: 'version', title: '版本', width: 120 },
  { key: 'state', title: '状态', width: 100 },
  { key: 'actions', title: '操作', width: 260 },
]
const instanceRows = computed<Record<string, unknown>[]>(() =>
  (app.value?.instances ?? []).map((i) => ({ ...i })),
)

/* 版本与部署 */
const deploymentColumns: DataColumn[] = [
  { key: 'version', title: '固定版本 / 部署编号' },
  { key: 'env', title: '环境', width: 80 },
  { key: 'enterprise', title: '企业' },
  { key: 'state', title: '状态', width: 100 },
  { key: 'conclusion', title: '测试结果', width: 100 },
  { key: 'at', title: '部署时间 / 操作人', width: 190 },
  { key: 'actions', title: '操作', width: 220 },
]
const deploymentRows = computed<Record<string, unknown>[]>(() =>
  (app.value?.deployments ?? []).map((d) => ({
    id: d.id,
    version: d.version,
    env: d.env === 'test' ? '测试' : '正式',
    enterprise: d.enterprise,
    state: d.active ? '当前使用' : '历史部署',
    conclusion: d.conclusion,
    at: `${d.at} · ${d.operator}`,
    rawVersion: d.version,
    rawEnterprise: d.enterprise,
  })),
)

/* 权限绑定：三个子页签 */
const permissionPanes = [
  { key: 'roles', label: '成员角色绑定' },
  { key: 'release', label: '发布能力授权' },
  { key: 'admins', label: '应用管理员' },
]
const permissionPane = ref('roles')

const roleColumns: DataColumn[] = [
  { key: 'role', title: '角色' },
  { key: 'member', title: '成员说明' },
  { key: 'scope', title: '数据范围' },
]
const roleRows = computed<Record<string, unknown>[]>(() => (app.value?.roles ?? []).map((r) => ({ ...r })))
const adminColumns: DataColumn[] = [
  { key: 'name', title: '成员' },
  { key: 'title', title: '职责' },
]
const adminRows = computed<Record<string, unknown>[]>(() => (app.value?.admins ?? []).map((r) => ({ ...r })))

const RELEASE_CAPS = [
  { value: 'test-deploy', label: '生成测试部署' },
  { value: 'prod-deploy', label: '部署正式环境' },
  { value: 'market', label: '上架到应用市场' },
]
const releaseAuth = ref<string[]>(['test-deploy'])

const refreshing = ref(false)
function refreshRecords() {
  refreshing.value = true
  window.setTimeout(() => {
    refreshing.value = false
    message.success('版本与部署记录已刷新')
  }, 400)
}

function onRuntime(action: string) {
  emit('runtime', action)
}

function saveWith(label: string) {
  message.success(`${label}已保存`)
}
</script>

<template>
  <Drawer
    v-model:open="open"
    :title="app ? `${app.name} · 应用管理` : '应用管理'"
    :width="920"
    :footer="false"
  >
    <div v-if="app" class="ct-ws-drawer">
      <Tabs :items="TABS" v-model="tab" aria-label="应用管理页签" />

      <div class="ct-ws-panels">
        <div class="ct-ws-panel" :class="{ 'is-active': tab === 'overview' }">
          <div class="ct-ws-hero">
            <span class="app-icon is-lg" :class="`is-${app.toneName}`">
              <Icon :name="app.icon" :size="23" />
            </span>
            <div>
              <h2>{{ app.name }}</h2>
              <p>{{ app.description }}</p>
            </div>
            <Tag :tone="app.status === '已发布' ? 'green' : app.status === '部署已停用' ? 'red' : 'amber'">
              {{ app.status }}
            </Tag>
          </div>
          <Descriptions :items="overviewItems" :columns="2" />
          <div class="ct-ws-panel-foot">
            <Button variant="primary" @click="emit('design', app)">{{ designLabel }}</Button>
          </div>
        </div>

      <div class="ct-ws-panel" :class="{ 'is-active': tab === 'instances' }">
        <h3>企业应用实例</h3>
        <DataTable
          v-if="instanceRows.length"
          :columns="instanceColumns"
          :rows="instanceRows"
          :row-key="(row) => String(row.id)"
          :pager="false"
        >
          <template #cell-name="{ row }">
            <strong>{{ row.name }}</strong>
            <div class="ds-table-sub">{{ row.source }}</div>
          </template>
          <template #cell-state="{ value }">
            <Tag :tone="value === '已开通' ? 'green' : value === '已停用' ? 'red' : 'amber'">{{ value }}</Tag>
          </template>
          <template #cell-actions="{ row }">
            <Button variant="text" @click="emit('notice', '配置详情', '实例级配置在统一身份的租户配置里维护，本交付件不内嵌。')">
              配置详情
            </Button>
            <Button v-if="row.active" variant="text" @click="onRuntime('进入应用')">进入应用</Button>
            <Button v-if="row.active" variant="text" @click="onRuntime('管理端')">管理端</Button>
          </template>
        </DataTable>
        <Empty v-else title="当前应用没有正式部署或已登记企业实例" />
      </div>

      <div class="ct-ws-panel" :class="{ 'is-active': tab === 'versions' }">
        <div class="ct-ws-panel-head">
          <h3>版本与部署</h3>
          <Button :loading="refreshing" @click="refreshRecords">刷新记录</Button>
        </div>
        <DataTable
          v-if="deploymentRows.length"
          :columns="deploymentColumns"
          :rows="deploymentRows"
          :row-key="(row) => String(row.id)"
          :pager="false"
        >
          <template #cell-version="{ row }">
            {{ row.version }}
            <div class="ds-table-sub">{{ row.id }}</div>
          </template>
          <template #cell-state="{ value }">
            <Tag :tone="value === '当前使用' ? 'green' : 'blue'">{{ value }}</Tag>
          </template>
          <template #cell-actions="{ row }">
            <Button variant="text" @click="emit('flow-history', { version: String(row.rawVersion), enterprise: String(row.rawEnterprise) })">
              查看流程
            </Button>
            <Button variant="text" @click="emit('derive-draft', { id: String(row.id), version: String(row.rawVersion) })">
              基于此版设计
            </Button>
            <Button v-if="row.state === '当前使用'" variant="text" @click="onRuntime('管理端')">管理端</Button>
          </template>
        </DataTable>
        <Empty v-else title="尚未形成测试或正式部署" />
        <div class="ct-ws-panel-foot">
          <Button variant="primary" @click="emit('open-release', app)">查看发布管理</Button>
        </div>
      </div>

      <div class="ct-ws-panel" :class="{ 'is-active': tab === 'permissions' }">
        <h3>权限绑定</h3>
        <Tabs :items="permissionPanes" v-model="permissionPane" variant="segment" aria-label="权限配置范围" />

        <div class="ct-ws-panels is-nested">
          <div class="ct-ws-panel" :class="{ 'is-active': permissionPane === 'roles' }">
            <DataTable :columns="roleColumns" :rows="roleRows" :row-key="(row) => String(row.role)" :pager="false" />
            <div class="ct-ws-panel-foot">
              <Button variant="primary" @click="saveWith('成员角色绑定')">保存成员角色绑定</Button>
            </div>
          </div>

          <div class="ct-ws-panel" :class="{ 'is-active': permissionPane === 'release' }">
            <div class="ct-frm">
              <div class="ct-frm-label">发布能力授权</div>
              <CheckboxGroup v-model="releaseAuth" :options="RELEASE_CAPS" />
            </div>
            <div class="ct-ws-panel-foot">
              <Button variant="primary" @click="saveWith('发布授权')">保存发布授权</Button>
            </div>
          </div>

          <div class="ct-ws-panel" :class="{ 'is-active': permissionPane !== 'roles' && permissionPane !== 'release' }">
            <DataTable :columns="adminColumns" :rows="adminRows" :row-key="(row) => String(row.name)" :pager="false" />
            <div class="ct-frm">
              <label class="ct-frm-row">
                <span>新增管理员</span>
                <Input placeholder="输入成员姓名" aria-label="新增管理员" />
              </label>
            </div>
            <div class="ct-ws-panel-foot">
              <Button variant="primary" @click="saveWith('应用管理员')">保存应用管理员</Button>
            </div>
          </div>
        </div>
      </div>

      <div class="ct-ws-panel" :class="{ 'is-active': tab === 'data' || tab === 'flow' }">
        <h3>按环境与企业打开管理端</h3>
        <p class="ct-ws-hint">
          「业务数据」与「流程实例」在原型里均落到这一分支：按环境与企业直达管理端，不在此处内嵌数据表。
        </p>
        <div v-for="d in app.deployments" :key="d.id" class="ct-ws-row">
          <strong>{{ d.env === 'test' ? '测试' : '正式' }} · {{ d.enterprise }} · {{ d.version }}</strong>
          <Button variant="text" @click="onRuntime('打开管理端')">打开管理端</Button>
        </div>
        <Empty v-if="!app.deployments.length" title="尚未形成部署，先完成发布" />
      </div>
      </div>
    </div>
    <Empty v-else title="先选择一个应用" />
  </Drawer>
</template>
