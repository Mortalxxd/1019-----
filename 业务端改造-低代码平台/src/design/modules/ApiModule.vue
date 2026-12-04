<script setup lang="ts">
/**
 * 05-应用配置 · API 管理。对应原型 `资源/models-api.js` 的 `window.ApiPanel`：
 * 左侧能力类型 + 能力分组，主区列表与能力配置弹窗（基本信息 / 输入与输出 / 模拟接口 / 定时触发 / 编排步骤）。
 */
import { computed, ref } from 'vue'
import {
  Button,
  Checkbox,
  DataTable,
  Dropdown,
  Empty,
  Icon,
  Input,
  Modal,
  Select,
  Tabs,
  Tag,
  Textarea,
  message,
} from '@jiaotongbang/ds-vue'
import type { DataColumn, DropdownItem } from '@jiaotongbang/ds-vue'
import type { ProtoApp } from '../data/data'
import {
  API_EDITOR_TABS,
  API_GROUPS,
  API_KINDS,
  API_SEED,
  cloneApiList,
  emptyDependency,
  emptyMock,
  emptySchedule,
  validateApi,
} from '../data/apiManageData'
import type { ApiKind, ApiMethod, ApiRecord } from '../data/apiManageData'
import { STUDIO_PAGES } from '../data/pageDesignData'
import ApiContractEditor from './ApiContractEditor.vue'
import ApiDebugPanel from './ApiDebugPanel.vue'
import ApiMockEditor from './ApiMockEditor.vue'
import ApiScheduleEditor from './ApiScheduleEditor.vue'

defineProps<{ app: ProtoApp }>()

const emit = defineEmits<{ dirty: []; saved: [] }>()

type EditorTab = (typeof API_EDITOR_TABS)[number]

const pages = STUDIO_PAGES

const apis = ref<ApiRecord[]>(cloneApiList(API_SEED))
const groups = ref<string[]>([...API_GROUPS])
const kind = ref<ApiKind>('业务 API')
const group = ref('全部API')
const query = ref('')
const selected = ref<string[]>([])
const newGroup = ref(false)
const groupName = ref('')

const draft = ref<ApiRecord | null>(null)
const editTab = ref<EditorTab>('基本信息')
const error = ref('')
/** 能力配置弹窗的页签面板常驻叠放（AGENTS.md H1–H6），切换后把目标面板滚回顶部 */
const panelsRef = ref<HTMLElement | null>(null)

const usage = ref<ApiRecord | null>(null)
const debugTarget = ref<ApiRecord | null>(null)
const importer = ref(false)
const importText = ref('')
const confirmDelete = ref<ApiRecord[] | null>(null)

const editorOpen = computed({
  get: () => draft.value !== null,
  set: (open: boolean) => {
    if (!open) draft.value = null
  },
})
const usageOpen = computed({
  get: () => usage.value !== null,
  set: (open: boolean) => {
    if (!open) usage.value = null
  },
})
const debugOpen = computed({
  get: () => debugTarget.value !== null,
  set: (open: boolean) => {
    if (!open) debugTarget.value = null
  },
})
const importerOpen = computed({
  get: () => importer.value,
  set: (open: boolean) => {
    importer.value = open
  },
})
const deleteOpen = computed({
  get: () => confirmDelete.value !== null,
  set: (open: boolean) => {
    if (!open) confirmDelete.value = null
  },
})

const kindTabs = API_KINDS.map((item) => ({ key: item.key, label: item.label, icon: item.icon }))
const groupTabs = computed(() => [
  {
    key: '全部API',
    label: '全部API',
    badge: apis.value.filter((api) => api.type === kind.value).length,
  },
  ...groups.value.map((name) => ({
    key: name,
    label: name,
    badge: apis.value.filter((api) => api.type === kind.value && api.group === name).length,
  })),
])
const editorTabItems = API_EDITOR_TABS.map((item) => ({ key: item, label: item }))

const filtered = computed(() =>
  apis.value.filter(
    (api) =>
      api.type === kind.value &&
      (group.value === '全部API' || api.group === group.value) &&
      `${api.name} ${api.key}`.toLowerCase().includes(query.value.toLowerCase()),
  ),
)

const allSelected = computed(
  () => filtered.value.length > 0 && filtered.value.every((item) => selected.value.includes(item.id)),
)

function commit(next: ApiRecord[], notice?: string) {
  apis.value = next
  emit('dirty')
  if (notice) message.success(notice)
}

function pickKind(next: string) {
  kind.value = next as ApiKind
  selected.value = []
  query.value = ''
  group.value = '全部API'
}

function pickGroup(next: string) {
  group.value = next
  selected.value = []
}

function toggleRow(id: string, checked: boolean) {
  selected.value = checked ? [...selected.value, id] : selected.value.filter((item) => item !== id)
}

function toggleAll(checked: boolean) {
  selected.value = checked ? filtered.value.map((item) => item.id) : []
}

function patchDraft(patch: Partial<ApiRecord>) {
  if (draft.value) draft.value = { ...draft.value, ...patch }
}

function patchDependency(patch: Partial<ApiRecord['deliveryDependency']>) {
  if (draft.value) {
    draft.value = { ...draft.value, deliveryDependency: { ...draft.value.deliveryDependency, ...patch } }
  }
}

function openCreate() {
  error.value = ''
  editTab.value = '基本信息'
  draft.value = {
    id: `api-${Date.now().toString(36)}`,
    key: '',
    name: '',
    type: kind.value,
    group: group.value === '全部API' ? groups.value[0] : group.value,
    method: 'POST',
    path: '',
    description: '',
    version: '1.0',
    enabled: false,
    updated: '',
    timeout: 15,
    input: '{}',
    output: '{}',
    inputFields: [],
    outputFields: [],
    refs: [],
    steps: ['调用业务服务'],
    code: '',
    mock: emptyMock(),
    schedule: emptySchedule(),
    deliveryDependency: emptyDependency(),
  }
}

function openEdit(api: ApiRecord, copy = false) {
  error.value = ''
  editTab.value = '基本信息'
  const next = JSON.parse(JSON.stringify(api)) as ApiRecord
  if (copy) {
    next.id = `api-${Date.now().toString(36)}`
    next.key = `${next.key}_copy`
    next.name = `${next.name}（副本）`
    next.refs = []
    next.enabled = false
  }
  draft.value = next
}

function pickEditorTab(next: string) {
  editTab.value = next as EditorTab
  const panel = panelsRef.value?.querySelector<HTMLElement>(`[data-panel="${next}"]`)
  if (panel) panel.scrollTop = 0
}

function saveDraft() {
  const current = draft.value
  if (!current) return
  const errors = validateApi(current, apis.value)
  if (errors.length) {
    error.value = errors.join('；')
    return
  }
  const exists = apis.value.findIndex((item) => item.id === current.id)
  const next: ApiRecord = {
    ...current,
    updated: '刚刚',
    deliveryDependency: { ...current.deliveryDependency, validationMode: 'simulation' },
  }
  const list = exists < 0 ? [...apis.value, next] : apis.value.map((item) => (item.id === next.id ? next : item))
  if (!groups.value.includes(next.group)) groups.value = [...groups.value, next.group]
  draft.value = null
  commit(list, '能力定义已保存到应用草稿。')
  emit('saved')
}

function toggle(api: ApiRecord) {
  if (api.enabled !== false && api.refs.length) {
    usage.value = api
    message.warning('该能力仍有引用，请先调整引用再停用。')
    return
  }
  const next = apis.value.map((item) =>
    item.id === api.id ? { ...item, enabled: !(item.enabled !== false), updated: '刚刚' } : item,
  )
  commit(next, api.enabled !== false ? '已停用草稿中的能力定义。' : '已启用草稿中的能力定义。')
}

function remove(api: ApiRecord) {
  if (api.refs.length) {
    usage.value = api
    message.warning('存在使用引用，暂不能删除。')
    return
  }
  confirmDelete.value = [api]
}

function removeSelected() {
  const rows = apis.value.filter((item) => selected.value.includes(item.id))
  if (!rows.length) {
    message.warning('请先选择需要删除的资源。')
    return
  }
  const used = rows.find((item) => item.refs.length)
  if (used) {
    usage.value = used
    message.warning('所选资源包含正在使用的能力，本次未删除任何资源。')
    return
  }
  confirmDelete.value = rows
}

function doDelete() {
  const rows = confirmDelete.value
  if (!rows) return
  const ids = rows.map((item) => item.id)
  confirmDelete.value = null
  selected.value = []
  commit(
    apis.value.filter((item) => !ids.includes(item.id)),
    '所选资源已从草稿中删除。',
  )
  emit('saved')
}

function addGroup() {
  const name = groupName.value.trim()
  if (!name) {
    message.warning('请填写分组名称。')
    return
  }
  if (groups.value.includes(name)) {
    message.warning('分组名称已存在。')
    return
  }
  groups.value = [...groups.value, name]
  group.value = name
  groupName.value = ''
  newGroup.value = false
  emit('dirty')
}

function onGroupKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') addGroup()
}

function openImporter() {
  error.value = ''
  importText.value = JSON.stringify(
    [
      {
        name: '人员联系方式查询',
        key: 'query_contact_demo',
        type: '业务 API',
        group: '人员查询',
        method: 'GET',
        path: '/hr/personnel/contact',
        description: '本地导入的能力定义示例',
        input: '{}',
        output: '{}',
      },
    ],
    null,
    2,
  )
  importer.value = true
}

function importApi() {
  error.value = ''
  try {
    const list = JSON.parse(importText.value) as Partial<ApiRecord>[]
    if (!Array.isArray(list) || !list.length) throw new Error('请提供非空 JSON 数组。')
    if (
      list.some(
        (item) =>
          !item ||
          (['name', 'key', 'path'] as const).some((field) => typeof item[field] !== 'string' || !item[field]?.trim()) ||
          !API_KINDS.some((option) => option.key === item.type),
      )
    )
      throw new Error('每项须包含名称、标识、类型和路径。')
    if (
      new Set(list.map((item) => item.key)).size !== list.length ||
      list.some((item) => apis.value.some((api) => api.key === item.key))
    )
      throw new Error('导入标识重复，或与现有资源冲突。')
    const created = list.map((item, index) => ({
      ...(item as ApiRecord),
      id: `api-import-${Date.now().toString(36)}-${index}`,
      enabled: false,
      refs: [],
      steps: Array.isArray(item.steps) ? item.steps : ['调用业务服务'],
      code: typeof item.code === 'string' ? item.code : '',
      group: item.group || '未分组',
      version: '1.0',
      updated: '刚刚',
      timeout: 15,
      input: item.input || '{}',
      output: item.output || '{}',
      inputFields: [],
      outputFields: [],
      mock: emptyMock(),
      schedule: emptySchedule(),
      deliveryDependency: emptyDependency(),
    }))
    importer.value = false
    commit([...apis.value, ...created], `已导入 ${list.length} 项能力定义，默认停用，未调用任何外部服务。`)
    emit('saved')
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason)
  }
}

function refsFor(api: ApiRecord) {
  return api.refs
}

const columns: DataColumn[] = [
  { key: 'select', title: '', width: 44, kind: 'check' },
  { key: 'name', title: 'API / 资源名称', width: 220, ellipsis: false },
  { key: 'key', title: '标识与路径', width: 220, ellipsis: false },
  { key: 'version', title: '版本', width: 70, kind: 'stat' },
  { key: 'enabled', title: '状态', width: 104, kind: 'check', ellipsis: false },
  { key: 'refs', title: '引用数', width: 70, kind: 'stat' },
  { key: 'updated', title: '修改时间', width: 116 },
  { key: 'actions', title: '操作', width: 150, ellipsis: false },
]

const usageColumns: DataColumn[] = [
  { key: 'ref', title: '引用位置' },
  { key: 'rel', title: '关系' },
]

function moreItems(row: ApiRecord): DropdownItem[] {
  return [
    { key: 'copy', label: '复制' },
    { key: 'usage', label: '使用情况' },
    { key: 'mock', label: 'Mock预览' },
    { key: 'toggle', label: row.enabled !== false ? '停用' : '启用' },
    { key: 'delete', label: '删除', danger: true },
  ]
}

function onMore(item: DropdownItem, row: ApiRecord) {
  if (item.key === 'copy') openEdit(row, true)
  else if (item.key === 'usage') usage.value = row
  else if (item.key === 'mock') debugTarget.value = row
  else if (item.key === 'toggle') toggle(row)
  else if (item.key === 'delete') remove(row)
}

const methodOptions = ['GET', 'POST', 'PUT', 'DELETE', 'SCRIPT', 'QUERY'].map((item) => ({ label: item, value: item }))

/** 单选下拉的 modelValue 类型是 string | string[]，取第一项即可 */
function text(value: string | string[]) {
  return Array.isArray(value) ? (value[0] ?? '') : value
}
</script>

<template>
  <section class="ct-api">
    <aside class="ct-api-kind" aria-label="能力类型">
      <div class="ct-api-kind-title">能力类型</div>
      <Tabs vertical aria-label="能力类型" :items="kindTabs" :model-value="kind" @update:model-value="pickKind" />
      <div class="ct-api-kind-foot">
        页面与流程引用
        <br />
        同一份业务能力定义
      </div>
    </aside>

    <aside class="ct-api-group" aria-label="能力分组">
      <div class="ct-tree-head">
        <strong>能力分组</strong>
      </div>
      <Tabs vertical aria-label="能力分组" :items="groupTabs" :model-value="group" @update:model-value="pickGroup" />
      <div class="ct-api-group-foot">
        <div v-if="newGroup" class="ct-api-group-form">
          <Input
            placeholder="分组名称"
            aria-label="分组名称"
            :model-value="groupName"
            @update:model-value="(next: string) => (groupName = next)"
            @keydown="onGroupKeydown"
          />
          <Button variant="tertiary" @click="addGroup">确定</Button>
        </div>
        <Button v-else variant="tertiary" long @click="newGroup = true">
          <Icon name="plus" :size="14" /> 新建分组
        </Button>
      </div>
    </aside>

    <main class="ct-api-main">
      <header class="ct-api-head">
        <div>
          <h2>{{ kind }}</h2>
          <p>为页面、流程与服务编排提供可复用的业务能力。</p>
        </div>
        <Tag tone="blue">{{ filtered.length }} 项资源</Tag>
      </header>

      <div class="ct-api-toolbar">
        <div class="ct-api-toolbar-group">
          <Button variant="primary" @click="openCreate">
            <Icon name="plus" :size="14" /> 新建
          </Button>
          <Button variant="tertiary" @click="openImporter">批量导入</Button>
          <Button variant="tertiary" :disabled="!selected.length" @click="removeSelected">删除</Button>
        </div>
        <div class="ct-search">
          <Input
            prefix-icon="search"
            placeholder="搜索标题 / 标识"
            aria-label="搜索API"
            :model-value="query"
            @update:model-value="(next: string) => (query = next)"
          />
        </div>
      </div>

      <DataTable
        :columns="columns"
        :rows="filtered as unknown as Record<string, unknown>[]"
        :row-key="(row) => String(row.id)"
        :page-size="10"
        :min-width="1000"
        :sticky-first="false"
        sticky-last
      >
        <template #cell-select="{ row }">
          <Checkbox
            :aria-label="`选择${(row as unknown as ApiRecord).name}`"
            :model-value="selected.includes((row as unknown as ApiRecord).id)"
            @update:model-value="(next: boolean) => toggleRow((row as unknown as ApiRecord).id, next)"
          />
        </template>
        <template #cell-name="{ row }">
          <div class="ct-api-name">
            <strong>{{ (row as unknown as ApiRecord).name }}</strong>
            <small>{{ (row as unknown as ApiRecord).description }}</small>
          </div>
        </template>
        <template #cell-key="{ row }">
          <div class="ct-api-key">
            <span class="ct-mono">{{ (row as unknown as ApiRecord).key }}</span>
            <small>
              <Tag tone="blue">{{ (row as unknown as ApiRecord).method }}</Tag>
              <span class="ct-mono">{{ (row as unknown as ApiRecord).path }}</span>
            </small>
          </div>
        </template>
        <template #cell-version="{ value }">
          <span class="ct-mono">{{ value }}</span>
        </template>
        <template #cell-enabled="{ row }">
          <span class="ct-api-switch">
            <Checkbox
              :aria-label="`${(row as unknown as ApiRecord).name}启用状态`"
              :model-value="(row as unknown as ApiRecord).enabled !== false"
              @update:model-value="() => toggle(row as unknown as ApiRecord)"
            />
            <span>{{ (row as unknown as ApiRecord).enabled !== false ? '启用' : '停用' }}</span>
          </span>
        </template>
        <template #cell-refs="{ row }">
          {{ refsFor(row as unknown as ApiRecord).length }}
        </template>
        <template #cell-actions="{ row }">
          <div class="ct-api-actions">
            <Button variant="text" size="small" @click="openEdit(row as unknown as ApiRecord)">编辑</Button>
            <Button variant="text" size="small" @click="debugTarget = row as unknown as ApiRecord">调试</Button>
            <Dropdown
              aria-label="API更多操作"
              placement="bottom-end"
              :items="moreItems(row as unknown as ApiRecord)"
              @select="(item: DropdownItem) => onMore(item, row as unknown as ApiRecord)"
            >
              <Icon name="dots" />
            </Dropdown>
          </div>
        </template>
        <template #empty>
          <Empty title="暂无匹配的资源" description="调整筛选条件，或在当前分组中新建。" />
        </template>
      </DataTable>

      <!-- 页码由表格翻页器给出，这里只保留选择状态 -->
      <div class="ct-api-pager">
        <Checkbox label="全选当前筛选结果" :disabled="!filtered.length" :model-value="allSelected" @update:model-value="toggleAll" />
        <span>共 {{ filtered.length }} 项 · 已选 {{ selected.length }} 项</span>
      </div>
    </main>

    <!-- ---------------------------------------------------- 能力配置 -->
    <Modal
      v-model:open="editorOpen"
      size="xl"
      :title="`能力配置 · ${draft?.name || `新建${kind}`}`"
      :mask-closable="false"
    >
      <template #subheader>
        <Tabs
          aria-label="能力配置分区"
          :items="editorTabItems"
          :model-value="editTab"
          @update:model-value="pickEditorTab"
        />
      </template>
      <template #footer>
        <Button variant="tertiary" @click="draft = null">取消</Button>
        <Button variant="primary" @click="saveDraft">保存能力定义</Button>
      </template>

      <div v-if="draft" class="ct-api-editor">
        <div ref="panelsRef" class="ct-tab-panels">
          <div
            v-for="name in API_EDITOR_TABS"
            :key="name"
            class="ct-tab-panel"
            :class="{ 'is-active': editTab === name }"
            :data-panel="name"
          >
            <!-- ---------------------------------------------- 基本信息 -->
            <div v-if="name === '基本信息'" class="ct-api-grid">
              <label class="ct-field">
                <span class="ct-field-label is-required">资源名称</span>
                <Input :model-value="draft.name" @update:model-value="(next: string) => patchDraft({ name: next })" />
              </label>
              <label class="ct-field">
                <span class="ct-field-label is-required">唯一标识</span>
                <Input :model-value="draft.key" @update:model-value="(next: string) => patchDraft({ key: next })" />
              </label>
              <label class="ct-field">
                <span class="ct-field-label">所属分组</span>
                <Select
                  aria-label="所属分组"
                  :options="groups.map((item) => ({ label: item, value: item }))"
                  :model-value="draft.group"
                  @update:model-value="(next) => patchDraft({ group: text(next) })"
                />
              </label>
              <label class="ct-field">
                <span class="ct-field-label">请求方式</span>
                <Select
                  aria-label="请求方式"
                  :options="methodOptions"
                  :model-value="draft.method"
                  @update:model-value="(next) => patchDraft({ method: text(next) as ApiMethod })"
                />
              </label>
              <label class="ct-field is-full">
                <span class="ct-field-label is-required">业务接口路径</span>
                <Input
                  placeholder="/hr/..."
                  :model-value="draft.path"
                  @update:model-value="(next: string) => patchDraft({ path: next })"
                />
              </label>
              <label class="ct-field is-full">
                <span class="ct-field-label">用途说明</span>
                <Textarea
                  :rows="2"
                  aria-label="用途说明"
                  :model-value="draft.description"
                  @update:model-value="(next: string) => patchDraft({ description: next })"
                />
              </label>
              <label class="ct-field">
                <span class="ct-field-label">超时时间（秒）</span>
                <Input
                  type="number"
                  :min="1"
                  :max="120"
                  :model-value="String(draft.timeout)"
                  @update:model-value="(next: string) => patchDraft({ timeout: Number(next) })"
                />
              </label>
              <div class="ct-field">
                <span class="ct-field-label">资源状态</span>
                <Checkbox
                  label="启用"
                  :model-value="draft.enabled"
                  @update:model-value="(next: boolean) => patchDraft({ enabled: next })"
                />
              </div>

              <fieldset class="ct-api-fieldset is-full">
                <legend>固定发布中的交付依赖</legend>
                <p class="ct-hint">
                  随应用正式版本冻结。未知保持待确认；本机仅登记模拟依据，不代表生产连接已经校验。不能填写凭据、令牌或密钥。
                </p>
                <div class="ct-api-grid">
                  <label class="ct-field">
                    <span class="ct-field-label">依赖分类</span>
                    <Select
                      aria-label="依赖分类"
                      :options="[
                        { label: '待确认', value: 'unconfirmed' },
                        { label: '内部服务', value: 'internal' },
                        { label: '外部连接', value: 'external' },
                      ]"
                      :model-value="draft.deliveryDependency.classification"
                      @update:model-value="(next) => patchDependency({ classification: text(next) as 'unconfirmed' })"
                    />
                  </label>
                  <label class="ct-field">
                    <span class="ct-field-label">是否必需</span>
                    <Select
                      aria-label="是否必需"
                      :options="[
                        { label: '待确认', value: 'null' },
                        { label: '必需', value: 'true' },
                        { label: '可选', value: 'false' },
                      ]"
                      :model-value="draft.deliveryDependency.required === null ? 'null' : String(draft.deliveryDependency.required)"
                      @update:model-value="(next) => patchDependency({ required: text(next) === 'null' ? null : text(next) === 'true' })"
                    />
                  </label>
                  <label class="ct-field">
                    <span class="ct-field-label">配置状态</span>
                    <Select
                      aria-label="配置状态"
                      :options="[
                        { label: '待确认', value: 'unconfirmed' },
                        { label: '未配置', value: 'unconfigured' },
                        { label: '已配置', value: 'configured' },
                      ]"
                      :model-value="draft.deliveryDependency.configurationStatus"
                      @update:model-value="(next) => patchDependency({ configurationStatus: text(next) as 'unconfirmed' })"
                    />
                  </label>
                  <label class="ct-field">
                    <span class="ct-field-label">验证状态</span>
                    <Select
                      aria-label="验证状态"
                      :options="[
                        { label: '未验证', value: 'unverified' },
                        { label: '已登记验证', value: 'verified' },
                        { label: '验证失败', value: 'failed' },
                      ]"
                      :model-value="draft.deliveryDependency.validationStatus"
                      @update:model-value="(next) => patchDependency({ validationStatus: text(next) as 'unverified' })"
                    />
                  </label>
                  <label class="ct-field is-full">
                    <span class="ct-field-label">验证依据引用</span>
                    <Input
                      placeholder="回执编号或受控证据引用；不填秘密"
                      :model-value="draft.deliveryDependency.validationReference"
                      @update:model-value="(next: string) => patchDependency({ validationReference: next })"
                    />
                  </label>
                </div>
              </fieldset>
            </div>

            <!-- ---------------------------------------------- 输入与输出 -->
            <div v-else-if="name === '输入与输出'" class="ct-api-grid">
              <div class="ct-api-fieldset is-full">
                <ApiContractEditor
                  :input-fields="draft.inputFields"
                  :output-fields="draft.outputFields"
                  @update:input-fields="(next) => patchDraft({ inputFields: next })"
                  @update:output-fields="(next) => patchDraft({ outputFields: next })"
                />
              </div>
              <label class="ct-field">
                <span class="ct-field-label">输入示例 · JSON 对象</span>
                <Textarea
                  :rows="10"
                  aria-label="输入示例"
                  :model-value="draft.input"
                  @update:model-value="(next: string) => patchDraft({ input: next })"
                />
              </label>
              <label class="ct-field">
                <span class="ct-field-label">输出示例 · JSON 对象</span>
                <Textarea
                  :rows="10"
                  aria-label="输出示例"
                  :model-value="draft.output"
                  @update:model-value="(next: string) => patchDraft({ output: next })"
                />
              </label>
              <p class="ct-hint is-full">输入/输出用于本地 Mock 预览；实际请求身份、企业范围和写入权限由服务端校验。</p>
            </div>

            <!-- ---------------------------------------------- 模拟接口 -->
            <ApiMockEditor
              v-else-if="name === '模拟接口'"
              :api="draft"
              :pages="pages"
              @update:api="(next) => (draft = next)"
            />

            <!-- ---------------------------------------------- 定时触发 -->
            <ApiScheduleEditor
              v-else-if="name === '定时触发'"
              :api="draft"
              :pages="pages"
              @update:api="(next) => (draft = next)"
            />

            <!-- ---------------------------------------------- 编排步骤 -->
            <div v-else class="ct-api-steps">
              <div v-for="(step, index) in draft.steps" :key="`step-${index}`" class="ct-api-step">
                <b>STEP {{ index + 1 }}</b>
                <Input
                  :aria-label="`第 ${index + 1} 步`"
                  :model-value="step"
                  @update:model-value="(next: string) => patchDraft({ steps: draft!.steps.map((item, i) => (i === index ? next : item)) })"
                />
              </div>
              <Button variant="tertiary" @click="patchDraft({ steps: [...draft!.steps, '调用业务服务'] })">
                <Icon name="plus" :size="14" /> 添加步骤
              </Button>
              <p class="ct-hint">保存编排定义，执行服务尚未连接。</p>
            </div>
          </div>
        </div>

        <p v-if="error" class="ct-error">{{ error }}</p>
      </div>
    </Modal>

    <!-- ---------------------------------------------------- 使用情况 -->
    <Modal v-model:open="usageOpen" size="lg" title="使用情况">
      <template #footer>
        <Button variant="primary" @click="usage = null">知道了</Button>
      </template>
      <div v-if="usage" class="ct-api-editor">
        <h3 class="ct-api-usage-title">{{ usage.name }}</h3>
        <DataTable
          v-if="refsFor(usage).length"
          :columns="usageColumns"
          :rows="refsFor(usage).map((ref) => ({ ref })) as unknown as Record<string, unknown>[]"
          :row-key="(row) => String(row.ref)"
          :page-size="10"
        >
          <template #cell-rel>
            <Tag tone="blue">当前应用引用</Tag>
          </template>
        </DataTable>
        <Empty v-else title="暂无引用" description="当前应用尚无页面或流程使用该资源。" />
        <p class="ct-hint">被使用的能力需先调整引用再停用或删除。</p>
      </div>
    </Modal>

    <!-- ---------------------------------------------------- 调试 -->
    <Modal
      v-model:open="debugOpen"
      size="xl"
      :title="`调试 · ${debugTarget?.name ?? ''}`"
      :footer="false"
      :mask-closable="false"
    >
      <ApiDebugPanel v-if="debugTarget" :api="debugTarget" @close="debugTarget = null" />
    </Modal>

    <!-- ---------------------------------------------------- 批量导入 -->
    <Modal v-model:open="importerOpen" size="lg" title="批量导入能力定义">
      <template #footer>
        <Button variant="tertiary" @click="importer = false">取消</Button>
        <Button variant="primary" @click="importApi">确认导入</Button>
      </template>
      <div class="ct-api-editor">
        <p class="ct-hint">粘贴 JSON 数组。所有标识校验通过后一起导入，导入项默认停用；不导入密钥与真实用户数据。</p>
        <Textarea
          :rows="15"
          aria-label="批量导入JSON"
          :model-value="importText"
          @update:model-value="(next: string) => (importText = next)"
        />
        <p v-if="error" class="ct-error">{{ error }}</p>
      </div>
    </Modal>

    <!-- ---------------------------------------------------- 删除确认 -->
    <Modal v-model:open="deleteOpen" size="sm" title="删除能力定义">
      <template #footer>
        <Button variant="tertiary" @click="confirmDelete = null">取消</Button>
        <Button variant="primary" @click="doDelete">确认删除</Button>
      </template>
      <p>删除所选 {{ confirmDelete?.length ?? 0 }} 项未引用的能力定义？</p>
    </Modal>
  </section>
</template>

<style scoped>
.ct-api {
  display: grid;
  flex: 1;
  grid-template-columns: 176px 208px minmax(0, 1fr);
  min-height: 0;
  background: var(--color-bg-white);
}

.ct-api-kind,
.ct-api-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-height: 0;
  padding: var(--space-3) var(--space-2);
  overflow: auto;
  border-right: 1px solid var(--color-border-1);
}

.ct-api-kind-title {
  padding: 0 var(--space-2);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-api-kind-foot {
  margin-top: auto;
  padding: var(--space-3) var(--space-2) 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-tree-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-2) var(--space-2);
}

.ct-tree-head strong {
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-semibold);
}

.ct-api-group-foot {
  margin-top: auto;
  padding: var(--space-3) var(--space-2) 0;
}

.ct-api-group-form {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.ct-api-main {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  min-height: 0;
  padding: var(--space-4) var(--space-6);
  overflow: auto;
}

.ct-api-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.ct-api-head h2 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-title-2);
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-tight);
}

.ct-api-head p {
  margin: var(--space-1) 0 0;
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-api-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.ct-api-toolbar-group {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.ct-search {
  width: 240px;
}

.ct-api-name {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.ct-api-name strong {
  color: var(--color-text-1);
  font-weight: var(--font-weight-medium);
}

.ct-api-name small {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-api-key {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.ct-api-key small {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-3);
}

.ct-mono {
  font-family: var(--font-family-mono);
  font-size: var(--font-size-caption);
  color: var(--color-text-2);
}

.ct-api-switch {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-text-2);
}

.ct-api-actions {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.ct-api-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-api-editor {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: var(--space-3);
  min-height: 0;
  overflow: hidden;
}

/* 面板常驻叠放：高度取最高页签，超过封顶由各面板自己滚（AGENTS.md H1–H6） */
.ct-tab-panels {
  display: grid;
  flex: 1 1 auto;
  grid-template-rows: minmax(0, 1fr);
  min-height: 0;
}

.ct-tab-panel {
  grid-area: 1 / 1;
  min-width: 0;
  overflow-y: auto;
  scrollbar-gutter: stable;
}

.ct-tab-panel:not(.is-active) {
  visibility: hidden;
}

.ct-api-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.ct-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.ct-field.is-full,
.ct-hint.is-full,
.ct-api-fieldset.is-full {
  grid-column: 1 / -1;
}

.ct-field-label {
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-field-label.is-required::after {
  margin-left: var(--space-1);
  color: var(--color-danger-solid);
  content: '*';
}

.ct-api-fieldset {
  min-width: 0;
  margin: 0;
  padding: var(--space-3);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-md);
}

.ct-api-fieldset legend {
  padding: 0 var(--space-2);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-medium);
}

.ct-hint {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-error {
  margin: 0;
  color: var(--color-danger-solid);
  font-size: var(--font-size-caption);
}

.ct-api-steps {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
}

.ct-api-step {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
}

.ct-api-step b {
  flex: none;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-medium);
}

.ct-api-usage-title {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-title-1);
  font-weight: var(--font-weight-semibold);
}
</style>
