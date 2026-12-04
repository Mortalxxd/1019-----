<script setup lang="ts">
/**
 * 应用管理（原型 `views/workspace/pages/AppCatalog.vue`）。
 *
 * 已按中台规范对齐（磁贴走 `.app-icon is-<tone>`、四态齐全、块间距只认父级 gap）；
 * 改动前先看 `.github/skills/tb-ds-pages`。
 *
 * 结构照原型：页头 → KPI 4 卡 → 范围页签（可把卡片拖到页签改归属）→ 筛选行 →
 * 卡片 / 列表双视图 → 空态 / 错误态 / 加载 → 分页；下方 8 个弹层。
 * 「智能体」是同一页面的第二个数据源（另一套卡片、列、空态），原型如此，不做合并。
 */
import { computed, ref } from 'vue'
import {
  Alert,
  Button,
  DataTable,
  Dropdown,
  Empty,
  Icon,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  StatCard,
  Tabs,
  Tag,
  message,
} from '@jiaotongbang/ds-vue'
import type { DataColumn, DropdownItem } from '@jiaotongbang/ds-vue'
import { wsAgents, wsApps } from '../data/apps'
import type { WsAgent, WsApp } from '../data/apps'
import { toneNameOf, toneOf } from '../data/tones'
import CreateAppDialog from '../components/apps/CreateAppDialog.vue'
import AppManageDrawer from '../components/apps/AppManageDrawer.vue'
import ReleaseDialog from '../components/apps/ReleaseDialog.vue'
import AccessDialog from '../components/apps/AccessDialog.vue'
import CodeAccessDialog from '../components/apps/CodeAccessDialog.vue'
import ExcelLedgerDialog from '../components/apps/ExcelLedgerDialog.vue'
import DraftNameDialog from '../components/apps/DraftNameDialog.vue'
import RuntimePreviewDialog from '../components/apps/RuntimePreviewDialog.vue'
import FlowHistoryDialog from '../components/apps/FlowHistoryDialog.vue'
import DesignWorkspace from '../design/DesignWorkspace.vue'
import { route } from '../store'

type Scope = 'all' | 'agents' | 'owned' | 'installed'

/** 同一个宫格两种口径：`#/workspace/catalog` 是应用管理，`#/workspace/design` 是应用设计 */
const isDesign = computed(() => route.ws === 'design')
/** 应用设计工作区（全屏）：点卡片「设计」进入 */
const workspaceOpen = ref(false)

const apps = ref<WsApp[]>(wsApps)
const agents = ref<WsAgent[]>(wsAgents)

const scope = ref<Scope>('all')
const keyword = ref('')
const sourceFilter = ref('')
const statusFilter = ref('')
const viewMode = ref<'cards' | 'list'>('cards')
const page = ref(1)
const pageSize = ref(12)
const PAGE_SIZES = [8, 12, 24, 48]
const loading = ref(false)
const error = ref('')

const scopeTabs = computed(() => [
  { key: 'all', label: '全部应用', badge: apps.value.length },
  { key: 'agents', label: '智能体', badge: agents.value.length },
  { key: 'owned', label: '我可设计的' },
  { key: 'installed', label: '企业在用' },
])

const sourceOptions = [
  { label: '全部来源', value: '' },
  { label: '自主搭建', value: '自主搭建' },
  { label: '应用市场', value: '应用市场' },
]

const statusOptions = computed(() =>
  scope.value === 'agents'
    ? [
        { label: '全部状态', value: '' },
        { label: '已发布', value: '已发布' },
        { label: '设计中', value: '设计中' },
        { label: '已停用', value: '已停用' },
      ]
    : [
        { label: '全部状态', value: '' },
        { label: '已发布', value: '已发布' },
        { label: '仅测试', value: '仅测试' },
        { label: '部署已停用', value: '部署已停用' },
        { label: '设计中', value: '设计中' },
      ],
)

const searchPlaceholder = computed(() =>
  scope.value === 'agents' ? '搜索智能体名称或描述' : '搜索应用名称或描述',
)

const kpiAll = computed(() => apps.value.length)
const kpiLive = computed(() => apps.value.filter((a) => a.status === '已发布').length)
const kpiNode = computed(() => apps.value.reduce((sum, a) => sum + a.instanceCount, 0))
const kpiDraft = computed(() => apps.value.filter((a) => a.status !== '已发布').length)

function matchesKeyword(text: string) {
  return !keyword.value || text.toLowerCase().includes(keyword.value.trim().toLowerCase())
}

const filteredApps = computed(() =>
  apps.value.filter((a) => {
    if (scope.value === 'owned' && a.shelf !== 'owned') return false
    if (scope.value === 'installed' && a.shelf !== 'installed') return false
    if (sourceFilter.value && a.source !== sourceFilter.value) return false
    if (statusFilter.value && a.status !== statusFilter.value) return false
    return matchesKeyword(`${a.name} ${a.description}`)
  }),
)

const filteredAgents = computed(() =>
  agents.value.filter((a) => {
    if (statusFilter.value && a.status !== statusFilter.value) return false
    return matchesKeyword(`${a.name} ${a.description}`)
  }),
)

const total = computed(() => (scope.value === 'agents' ? filteredAgents.value.length : filteredApps.value.length))
const pagedApps = computed(() => filteredApps.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value))
const pagedAgents = computed(() =>
  filteredAgents.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value),
)
const rangeText = computed(() => {
  if (!total.value) return ''
  const start = (page.value - 1) * pageSize.value + 1
  return `${start}-${Math.min(page.value * pageSize.value, total.value)}`
})

const isFilterEmpty = computed(() => !keyword.value && !sourceFilter.value && !statusFilter.value)

function switchScope(key: string) {
  scope.value = key as Scope
  page.value = 1
  keyword.value = ''
  statusFilter.value = ''
  sourceFilter.value = ''
}

/** 查询 / 重试都走这里：接真实接口后把 mock 换成请求，失败由 catch 落到错误态 */
async function loadCatalog() {
  loading.value = true
  error.value = ''
  page.value = 1
  try {
    // 原型是接口请求，这里用 240ms 模拟
    await new Promise((resolve) => window.setTimeout(resolve, 240))
  } catch (e) {
    error.value = e instanceof Error ? e.message : '应用列表加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  keyword.value = ''
  sourceFilter.value = ''
  statusFilter.value = ''
  page.value = 1
}

/* ---------- 视图切换 ---------- */
const viewItems = [
  { key: 'cards', icon: 'layout-grid', ariaLabel: '卡片视图' },
  { key: 'list', icon: 'list', ariaLabel: '列表视图' },
]

/* ---------- 卡片拖拽改归属（原型：拖到「我可设计的 / 企业在用」页签） ---------- */
const dragId = ref('')
const dropTarget = ref('')

function onDragStart(app: WsApp) {
  dragId.value = app.id
}
function onDragEnd() {
  dragId.value = ''
  dropTarget.value = ''
}
function onTabDragOver(key: string) {
  if (key !== 'owned' && key !== 'installed') return
  dropTarget.value = key
}
function onTabDrop(key: string) {
  dropTarget.value = ''
  const target = apps.value.find((a) => a.id === dragId.value)
  dragId.value = ''
  if (!target || (key !== 'owned' && key !== 'installed')) return
  target.shelf = key
  message.success(`已把「${target.name}」移入「${key === 'owned' ? '我可设计的' : '企业在用'}」`)
}

/* ---------- 表格视图列 ---------- */
const columns: DataColumn[] = [
  { key: 'name', title: '应用名称' },
  { key: 'source', title: '来源', width: 110 },
  { key: 'status', title: '状态', width: 110 },
  { key: 'version', title: '当前版本', width: 140 },
  { key: 'instances', title: '企业实例', width: 100, kind: 'number' },
  { key: 'actions', title: '操作', width: 240 },
]

const appRows = computed<Record<string, unknown>[]>(() =>
  pagedApps.value.map((a) => ({
    id: a.id,
    name: a.name,
    description: a.description,
    source: a.source,
    status: a.status,
    version: a.version,
    instances: a.instanceCount,
  })),
)

const agentColumns: DataColumn[] = [
  { key: 'name', title: '智能体名称' },
  { key: 'category', title: '分类', width: 100 },
  { key: 'status', title: '状态', width: 100 },
  { key: 'model', title: '模型 / 技能', width: 200 },
  { key: 'actions', title: '操作', width: 260 },
]

const agentRows = computed<Record<string, unknown>[]>(() =>
  pagedAgents.value.map((a) => ({
    id: a.id,
    name: a.name,
    description: a.description,
    category: a.category,
    status: a.status,
    model: `${a.version} · ${a.model} · ${a.skillCount} 技能`,
  })),
)

/* ---------- 状态标签色 ---------- */
function statusTone(status: string) {
  if (status === '已发布') return 'green'
  if (status === '仅测试') return 'blue'
  if (status === '部署已停用') return 'red'
  return 'amber'
}

/* ---------- 弹层状态 ---------- */
const createOpen = ref(false)
const createMode = ref('blank')
const excelOpen = ref(false)
const draftOpen = ref(false)
const draftDeploymentId = ref('')
const draftName = ref('')
const manageOpen = ref(false)
const manageTab = ref('overview')
const releaseOpen = ref(false)
const accessOpen = ref(false)
const codeOpen = ref(false)
const runtimeOpen = ref(false)
const runtimeMode = ref<'preview' | 'runtime' | 'manage'>('preview')
const runtimeAction = ref('预览')
const flowOpen = ref(false)
const flowDeployment = ref<{ version: string; enterprise: string } | null>(null)
const currentApp = ref<WsApp | null>(null)

const noticeOpen = ref(false)
const noticeTitle = ref('')
const noticeMessage = ref('')

function openNotice(title: string, text: string) {
  noticeTitle.value = title
  noticeMessage.value = text
  noticeOpen.value = true
}

function openCreate(mode: string) {
  createMode.value = mode
  createOpen.value = true
}

function openManage(app: WsApp, tab = 'overview') {
  currentApp.value = app
  manageTab.value = tab
  manageOpen.value = true
}

function openRelease(app: WsApp) {
  currentApp.value = app
  releaseOpen.value = true
}

function openEnter(app: WsApp) {
  currentApp.value = app
  accessOpen.value = true
}

function openCode(app: WsApp) {
  currentApp.value = app
  codeOpen.value = true
}

function openRuntime(app: WsApp, action: string, mode: 'preview' | 'runtime' | 'manage' = 'runtime') {
  currentApp.value = app
  runtimeAction.value = action
  runtimeMode.value = mode
  runtimeOpen.value = true
}

function openDesign(app: WsApp) {
  if (app.developmentMode === 'code') {
    openCode(app)
    return
  }
  currentApp.value = app
  workspaceOpen.value = true
}

function openFlowHistory(app: WsApp, deployment: { version: string; enterprise: string }) {
  currentApp.value = app
  flowDeployment.value = deployment
  flowOpen.value = true
}

function onCreated(payload: { name: string; description: string; icon: string }) {
  const code = `draft-${apps.value.length + 1}`
  const next: WsApp = {
    id: `app-${apps.value.length + 1}`,
    code,
    name: payload.name,
    description: payload.description || '暂无应用说明',
    category: '业务应用',
    source: '自主搭建',
    status: '设计中',
    version: '—',
    owner: '林悦',
    updated: '2026-12-04 09:10',
    pageCount: 0,
    instanceCount: 0,
    tone: toneOf(code),
    toneName: toneNameOf(code),
    icon: payload.icon || 'layout-grid',
    shelf: 'owned',
    developmentMode: 'lowcode',
    pages: [],
    drafts: [{ id: 'draft-new', name: '主设计草稿' }],
    instances: [],
    deployments: [],
    roles: [],
    admins: [{ name: '林悦', title: '应用管理员' }],
  }
  apps.value = [next, ...apps.value]
  message.success(`已创建「${payload.name}」，可在草稿里继续设计`)
}

function onExcelCreated(count: number) {
  message.success(`已按 Excel 结构生成 ${count} 张台账，应用进入设计草稿`)
}

function onDraftNamed(name: string) {
  message.success(`草稿已命名为「${name}」`)
}

function onDelete(app: WsApp) {
  apps.value = apps.value.filter((a) => a.id !== app.id)
  message.success(`已删除「${app.name}」`)
}

function onMore(cmd: string, app: WsApp) {
  if (cmd === 'details') openManage(app, 'overview')
  else if (cmd === 'clone') message.success(`已复制「${app.name}」，新应用进入设计草稿`)
  else if (cmd === 'export') message.success(`已导出「${app.name}」的应用配置`)
  else if (cmd === 'delete') onDelete(app)
}

function onAgentMore(cmd: string, agent: WsAgent) {
  if (cmd === 'publish') message.success(`已发布「${agent.name}」`)
  else if (cmd === 'download') message.success(`已下载「${agent.name}」的配置`)
  else if (cmd === 'delete') {
    agents.value = agents.value.filter((a) => a.id !== agent.id)
    message.success(`已删除「${agent.name}」`)
  } else openNotice(agent.name, '智能体问答属智能体运行时能力，本交付件只还原目录与管理入口。')
}
</script>

<template>
  <div class="page">
    <div class="ct-pagetop">
      <div>
        <h1 class="page-title">{{ isDesign ? '应用设计' : '应用管理' }}</h1>
        <p class="page-desc">
          {{
            isDesign
              ? '选择一个应用，进入专属设计空间。'
              : '统一管理应用、版本与企业实例，进入设计后继续配置页面、模型与发布。'
          }}
        </p>
      </div>
      <div class="ct-pagetop-actions">
        <Button v-if="isDesign && scope !== 'agents'" variant="secondary" icon="upload" @click="excelOpen = true">
          从 Excel 创建
        </Button>
        <Button v-if="scope === 'agents'" variant="primary" icon="plus" @click="openCreate('agent')">
          创建智能体
        </Button>
        <Button v-else variant="primary" icon="plus" @click="openCreate('blank')">创建应用</Button>
      </div>
    </div>

    <div v-if="!isDesign" class="ct-ws-kpis">
      <StatCard label="全部应用" :value="kpiAll" unit="个" icon="layout-grid" tone="primary" />
      <StatCard label="已发布" :value="kpiLive" unit="个" icon="rocket" tone="success" />
      <StatCard label="企业实例" :value="kpiNode" unit="个" icon="building" tone="warning" />
      <StatCard label="未发布" :value="kpiDraft" unit="个" icon="file-text" tone="neutral" />
    </div>

    <section class="card ct-card-panel">
      <div class="tabs-bar">
        <Tabs
          :items="scopeTabs"
          :model-value="scope"
          aria-label="应用范围，可拖入卡片调整归属"
          @update:model-value="switchScope"
        />
        <div v-if="dragId" class="ct-ws-dropbar">
          <button
            v-for="target in [{ key: 'owned', label: '我可设计的' }, { key: 'installed', label: '企业在用' }]"
            :key="target.key"
            type="button"
            class="ct-ws-dropzone"
            :class="{ 'is-over': dropTarget === target.key }"
            @dragover.prevent="onTabDragOver(target.key)"
            @dragleave="dropTarget = ''"
            @drop.prevent="onTabDrop(target.key)"
          >
            拖到「{{ target.label }}」
          </button>
        </div>
      </div>

      <div class="ct-card-body ct-stack">
        <div class="ct-pagetop">
          <div class="ct-ws-filters">
            <Input
              v-model="keyword"
              :placeholder="searchPlaceholder"
              :aria-label="scope === 'agents' ? '搜索智能体' : '搜索应用'"
              prefix-icon="search"
              clearable
              class="ct-ws-search"
              @keyup.enter="loadCatalog"
            />
            <Select
              v-if="scope !== 'agents'"
              v-model="sourceFilter"
              :options="sourceOptions"
              aria-label="应用来源"
              class="ct-ws-select"
            />
            <Select
              v-model="statusFilter"
              :options="statusOptions"
              :aria-label="scope === 'agents' ? '智能体状态' : '应用状态'"
              class="ct-ws-select"
            />
            <Button variant="primary" @click="loadCatalog">查询</Button>
            <Button @click="resetFilters">重置</Button>
          </div>

          <div class="ct-ws-viewbar">
            <span class="ct-panel-count">{{ total }} 个</span>
            <Tabs
              :items="viewItems"
              :model-value="viewMode"
              variant="segment"
              aria-label="视图切换"
              @update:model-value="(v: string) => (viewMode = v as 'cards' | 'list')"
            />
          </div>
        </div>

        <Alert
          v-if="error"
          tone="danger"
          :title="error"
          description="请检查网络连接；重试仍失败时可联系应用管理员确认服务状态。"
        >
          <template #actions>
            <Button @click="loadCatalog">重新加载</Button>
          </template>
        </Alert>

        <template v-else>
        <!-- 智能体范围 -->
        <template v-if="scope === 'agents'">
          <div v-if="viewMode === 'cards' && pagedAgents.length" class="ct-ws-grid">
            <article v-for="agent in pagedAgents" :key="agent.id" class="ct-ws-card">
              <div class="ct-ws-card-top">
                <span class="app-icon" :class="`is-${agent.toneName}`">
                  <Icon :name="agent.icon" :size="20" />
                </span>
                <Dropdown
                  :items="[
                    { key: 'chat', label: '体验问答' },
                    { key: 'download', label: '下载配置' },
                    { key: 'publish', label: '发布智能体' },
                    { key: 'delete', label: '删除智能体' },
                  ]"
                  @select="(item: DropdownItem) => onAgentMore(item.key, agent)"
                >
                  <span class="ct-ws-card-more" role="img" aria-label="更多操作"><Icon name="dots" :size="16" /></span>
                </Dropdown>
              </div>
              <h2 class="ct-ws-card-title">{{ agent.name }}</h2>
              <p class="ct-ws-card-desc">{{ agent.description || '暂无智能体说明' }}</p>
              <div class="ct-ws-tags">
                <Tag :tone="agent.status === '已发布' ? 'green' : agent.status === '设计中' ? 'amber' : 'red'">
                  {{ agent.status }}
                </Tag>
                <Tag tone="purple">{{ agent.category }}</Tag>
                <Tag tone="cyan">{{ agent.model }}</Tag>
                <Tag tone="blue">{{ agent.skillCount }} 技能</Tag>
              </div>
              <div class="ct-ws-card-foot">
                <Button variant="text" @click="openNotice(agent.name, '智能体管理将在智能体工作台完成，本交付件只还原目录。')">
                  管理
                </Button>
                <Button variant="text" @click="openNotice(agent.name, '智能体问答属运行时能力，本交付件不内嵌对话。')">体验</Button>
                <Button variant="text" @click="onAgentMore('download', agent)">下载</Button>
                <Button variant="text" @click="onAgentMore('publish', agent)">发布</Button>
              </div>
            </article>
            <button type="button" class="ct-ws-new" @click="openCreate('agent')">
              <span class="ct-ws-new-icon"><Icon name="plus" :size="20" /></span>
              <b>创建下一个智能体</b>
            </button>
          </div>

          <DataTable
            v-else-if="viewMode === 'list' && agentRows.length"
            :columns="agentColumns"
            :rows="agentRows"
            :row-key="(row) => String(row.id)"
            :pager="false"
          >
            <template #cell-name="{ row }">
              <strong>{{ row.name }}</strong>
              <div class="ds-table-sub">{{ row.description }}</div>
            </template>
            <template #cell-status="{ value }">
              <Tag :tone="value === '已发布' ? 'green' : value === '设计中' ? 'amber' : 'red'">{{ value }}</Tag>
            </template>
            <template #cell-actions="{ row }">
              <Button variant="text" @click="onAgentMore('chat', row as unknown as WsAgent)">体验</Button>
              <Button variant="text" @click="onAgentMore('download', row as unknown as WsAgent)">下载</Button>
              <Button variant="text" @click="onAgentMore('publish', row as unknown as WsAgent)">发布</Button>
              <Button variant="text" tone="danger" @click="onAgentMore('delete', row as unknown as WsAgent)">删除</Button>
            </template>
          </DataTable>

          <Empty
            v-else-if="!loading"
            :title="isFilterEmpty ? '从第一个智能体开始' : '没有找到匹配的智能体'"
            :description="isFilterEmpty ? '创建后可在此管理提示词、技能、模型与发布。' : '试试缩短关键词，或清除状态筛选后重新搜索。'"
            :illustration="isFilterEmpty ? 'default' : 'search'"
          >
            <template #extra>
              <div class="ct-ws-empty-actions">
                <Button v-if="!isFilterEmpty" @click="resetFilters">清除筛选</Button>
                <Button variant="primary" @click="openCreate('agent')">创建智能体</Button>
              </div>
            </template>
          </Empty>
          <Skeleton v-if="loading" :lines="4" /> 
        </template>

        <!-- 应用范围 -->
        <template v-else>
          <div v-if="viewMode === 'cards' && pagedApps.length" class="ct-ws-grid">
            <article
              v-for="app in pagedApps"
              :key="app.id"
              class="ct-ws-card"
              :class="{ 'is-dragging': dragId === app.id }"
              draggable="true"
              title="拖动可排序；拖到上方「我可设计的 / 企业在用」可调整展示归属"
              @dragstart="onDragStart(app)"
              @dragend="onDragEnd"
            >
              <div class="ct-ws-card-top">
                <span class="app-icon" :class="`is-${app.toneName}`">
                  <Icon :name="app.icon" :size="20" />
                </span>
                <Dropdown
                  :items="[
                    { key: 'details', label: '管理详情' },
                    { key: 'clone', label: '复制为新应用' },
                    { key: 'export', label: '导出应用配置' },
                    { key: 'delete', label: '删除应用' },
                  ]"
                  @select="(item: DropdownItem) => onMore(item.key, app)"
                >
                  <span class="ct-ws-card-more" role="img" aria-label="更多操作"><Icon name="dots" :size="16" /></span>
                </Dropdown>
              </div>
              <h2 class="ct-ws-card-title">{{ app.name }}</h2>
              <p class="ct-ws-card-desc">{{ app.description || '暂无应用说明' }}</p>
              <div class="ct-ws-tags">
                <Tag :tone="statusTone(app.status)">{{ app.status }}</Tag>
                <Tag tone="purple">{{ app.category }}</Tag>
                <Tag tone="cyan">{{ app.pageCount }} 页</Tag>
                <Tag v-if="app.shelf" tone="blue">{{ app.shelf === 'owned' ? '我可设计' : '企业在用' }}</Tag>
              </div>
              <div class="ct-ws-card-foot">
                <Button variant="text" @click="openManage(app, 'overview')">管理</Button>
                <Button variant="text" @click="openEnter(app)">访问</Button>
                <Button variant="text" @click="openRelease(app)">发布</Button>
                <Button icon="edit" @click="openDesign(app)">
                  {{ app.status === '已发布' ? '新版本设计' : '设计' }}
                </Button>
              </div>
            </article>
            <button v-if="scope !== 'installed'" type="button" class="ct-ws-new" @click="openCreate('blank')">
              <span class="ct-ws-new-icon"><Icon name="plus" :size="20" /></span>
              <b>搭建下一个应用</b>
            </button>
          </div>

          <DataTable
            v-else-if="viewMode === 'list' && appRows.length"
            :columns="columns"
            :rows="appRows"
            :row-key="(row) => String(row.id)"
            :pager="false"
          >
            <template #cell-name="{ row }">
              <strong>{{ row.name }}</strong>
              <div class="ds-table-sub">{{ row.description }}</div>
            </template>
            <template #cell-status="{ value }">
              <Tag :tone="statusTone(String(value))">{{ value }}</Tag>
            </template>
            <template #cell-actions="{ row }">
              <Button variant="text" @click="openEnter(row as unknown as WsApp)">访问</Button>
              <Button variant="text" @click="openRelease(row as unknown as WsApp)">发布</Button>
              <Button variant="text" @click="openManage(row as unknown as WsApp, 'overview')">管理</Button>
              <Button variant="text" @click="openDesign(row as unknown as WsApp)">设计</Button>
              <Button variant="text" tone="danger" @click="onDelete(row as unknown as WsApp)">删除</Button>
            </template>
          </DataTable>

          <Empty
            v-else-if="!loading"
            :title="isFilterEmpty ? '从第一个应用开始' : '没有找到匹配的应用'"
            :description="isFilterEmpty ? '创建后可在此管理页面、数据模型、流程与发布。' : '试试缩短关键词，或清除来源/状态筛选后重新搜索。'"
            :illustration="isFilterEmpty ? 'default' : 'search'"
          >
            <template #extra>
              <div class="ct-ws-empty-actions">
                <Button v-if="!isFilterEmpty" @click="resetFilters">清除筛选</Button>
                <Button variant="primary" @click="openCreate('blank')">创建应用</Button>
              </div>
            </template>
          </Empty>
          <Skeleton v-if="loading" :lines="4" />
        </template>
        </template>
        <!-- /v-else：错误态占位时列表整块不渲染 -->

        <footer v-if="total > 0 && !error" class="ct-pagefoot ct-ws-foot">
          <span>共 {{ total }} 个 <span class="ct-pagefoot-range">{{ rangeText }}</span></span>
          <Pagination
            v-model:page="page"
            v-model:page-size="pageSize"
            :total="total"
            :page-sizes="PAGE_SIZES"
            show-size-changer
            align-end
          />
        </footer>
      </div>
    </section>

    <CreateAppDialog
      v-model:open="createOpen"
      :initial-mode="createMode"
      :existing-names="apps.map((a) => a.name)"
      @submitted="onCreated"
      @excel="() => { createOpen = false; excelOpen = true }"
    />
    <ExcelLedgerDialog v-model:open="excelOpen" @created="onExcelCreated" />
    <DraftNameDialog v-model:open="draftOpen" :initial-name="draftName" :deployment-id="draftDeploymentId" @confirmed="onDraftNamed" />
    <AppManageDrawer
      v-model:open="manageOpen"
      :app="currentApp"
      :initial-tab="manageTab"
      @design="openDesign"
      @notice="(t: string, m: string) => openNotice(t, m)"
      @runtime="(action: string) => currentApp && openRuntime(currentApp, action)"
      @derive-draft="(d) => { manageOpen = false; draftDeploymentId = d.id; draftName = '基于 ' + d.version + ' 的草稿'; draftOpen = true }"
      @flow-history="(d) => currentApp && openFlowHistory(currentApp, d)"
      @open-release="openRelease"
    />
    <ReleaseDialog v-model:open="releaseOpen" :app="currentApp" @notice="(t: string, m: string) => openNotice(t, m)" />
    <AccessDialog
      v-model:open="accessOpen"
      :app="currentApp"
      @release="(app: WsApp) => { accessOpen = false; openRelease(app) }"
      @preview="(app: WsApp) => { accessOpen = false; openRuntime(app, '门户预览', 'preview') }"
      @notice="(t: string, m: string) => openNotice(t, m)"
    />
    <CodeAccessDialog v-model:open="codeOpen" :app="currentApp" @release="(app: WsApp) => { codeOpen = false; openRelease(app) }" />
    <RuntimePreviewDialog v-model:open="runtimeOpen" :app="currentApp" :mode="runtimeMode" :action="runtimeAction" />
    <FlowHistoryDialog v-model:open="flowOpen" :app="currentApp" :deployment="flowDeployment" />

    <DesignWorkspace v-model:open="workspaceOpen" :app="currentApp" />

    <Modal v-model:open="noticeOpen" :title="noticeTitle" size="sm" :footer="false">
      <p class="ct-ws-notice">{{ noticeMessage }}</p>
      <div class="ct-ws-notice-foot">
        <Button variant="primary" @click="noticeOpen = false">知道了</Button>
      </div>
    </Modal>
  </div>
</template>
