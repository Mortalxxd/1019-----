<script setup lang="ts">
/**
 * 数据模型模块（对应外壳 `tab === 'models'`，原型 `资源/models-api.js` 的 ModelsPanel）。
 *
 * 左侧按「数据资源 / 共享的数据」筛选，主区是实体模型的列表 · 卡片 · 结构三种视图与模型变更记录；
 * 模型设计弹窗四个页签（基本设置 / 字段集合 / 验证器设置 / 索引设置）交给 ModelEditorDialog，
 * 另外三个弹窗（删除模型 / 数据资源 / 记录）留在这里。
 * 有未保存修改时 `emit('dirty')`，保存或记录落地后 `emit('saved')` 让外壳的脏标记回落。
 */
import { computed, ref } from 'vue'
import {
  Button,
  DataTable,
  Dropdown,
  Empty,
  Icon,
  Input,
  Modal,
  Select,
  Tag,
  Tabs,
  message,
} from '@jiaotongbang/ds-vue'
import type { DataColumn, DropdownItem } from '@jiaotongbang/ds-vue'
import type { ProtoApp } from '../data/data'
import {
  DEFAULT_SOURCES,
  MODEL_VIEWS,
  STUDIO_MODELS,
  cloneModel,
  cloneModels,
  countRefs,
  stamp,
  type ModelLog,
  type ModelRecord,
  type ModelSource,
  type ModelView,
  type StudioModel,
} from '../data/modelDesignData'
import { STUDIO_PAGES } from '../data/pageDesignData'
import ModelEditorDialog from './ModelEditorDialog.vue'

/** 应用身份由外壳下发；模型数据是模块内的草稿种子，不按 app 复制（与 React 版一致） */
defineProps<{ app: ProtoApp }>()
const emit = defineEmits<{ dirty: []; saved: [] }>()

/** Select 的 update:modelValue 是 `string | string[]`（多选时是数组），这里统一取单值 */
const asText = (value: string | string[]) => (Array.isArray(value) ? (value[0] ?? '') : value)

type ModelSection = '实体模型' | '数据库日志'

const models = ref<StudioModel[]>(cloneModels(STUDIO_MODELS))
const sources = ref<ModelSource[]>(DEFAULT_SOURCES.map((item) => ({ ...item })))
const logs = ref<ModelLog[]>([])
const source = ref<string>('all')
const section = ref<ModelSection>('实体模型')
const view = ref<ModelView>('list')
const query = ref('')
/** 当前展开「更多」菜单的数据资源 id：菜单打开时该行必须保持三点图标可见 */
const openSourceMenu = ref<string | null>(null)

const draft = ref<StudioModel | null>(null)
const editError = ref('')
const deleteTarget = ref<StudioModel | null>(null)
const sourceDraft = ref<ModelSource | null>(null)
const sourceMode = ref<'new' | 'edit' | 'isolation'>('edit')
const sourceError = ref('')

/* 「访问业务数据」：原型 dataModel / dataQuery / record* 一组状态 */
const dataModelId = ref<string | null>(null)
const dataQuery = ref('')
const recordDraft = ref<ModelRecord | null>(null)
const recordIndex = ref(-1)
const recordView = ref(false)
const recordError = ref('')

const dataModel = computed(() => (dataModelId.value ? (models.value.find((item) => item.id === dataModelId.value) ?? null) : null))

const filtered = computed(() =>
  models.value.filter((model) => {
    const bySource = source.value === 'all' || (source.value === 'shared' && model.shared) || model.source === source.value
    const byQuery = `${model.name} ${model.table}`.toLowerCase().includes(query.value.trim().toLowerCase())
    return bySource && byQuery
  }),
)

/* 数据管理视图里按「所有字段」模糊匹配的记录（原型 records 计算属性） */
const visibleRecords = computed(() => {
  const model = dataModel.value
  if (!model) return []
  const keyword = dataQuery.value.trim().toLowerCase()
  if (!keyword) return model.records
  return model.records.filter((record) =>
    model.fields.some((field) => String(record[field.key] ?? '').toLowerCase().includes(keyword)),
  )
})

const viewTabs = MODEL_VIEWS.map((item) => ({ key: item.key, label: item.label }))
const sectionTabs = [
  { key: '实体模型', label: '实体模型' },
  { key: '数据库日志', label: '数据库日志' },
]

const recordsOfSource = (id: string) => models.value.filter((model) => model.source === id).length
const sharedCount = computed(() => models.value.filter((model) => model.shared).length)
const refsOf = (model: StudioModel) => countRefs(STUDIO_PAGES, model.id)

function markChanged(action: string) {
  logs.value = [{ time: stamp(), action, operator: '当前设计者', result: '草稿已保存' }, ...logs.value]
  emit('dirty')
}

function pickSource(next: string) {
  source.value = next
  dataModelId.value = null
}

/* ---------------------------------------------------------------- 模型 */

function openModel(model?: StudioModel) {
  editError.value = ''
  draft.value = model
    ? cloneModel(model)
    : {
        id: `model_${Date.now().toString(36)}`,
        name: '',
        table: '',
        source: source.value === 'all' || source.value === 'shared' ? 'owned' : source.value,
        usage: 'storage',
        description: '',
        titleField: '',
        shared: false,
        softDelete: true,
        tree: false,
        auditTime: true,
        auditUser: true,
        owner: '当前设计者',
        updated: stamp(),
        fields: [{ key: 'id', label: '记录ID', type: '文本', required: false, locked: true }],
        validators: [],
        indexes: [],
        writeGuard: { enabled: false, apiId: '', allowedPath: 'allowed', reasonPath: 'reason' },
        records: [],
      }
}

function patchDraft(patch: Partial<StudioModel>) {
  if (!draft.value) return
  draft.value = { ...draft.value, ...patch }
}

function saveModel() {
  const current = draft.value
  if (!current) return
  if (!current.name.trim()) {
    editError.value = '请填写模型名称。'
    return
  }
  if (!current.table.trim()) {
    editError.value = current.usage === 'query' ? '请填写结构标识。' : '请填写表名。'
    return
  }
  const exists = models.value.some((model) => model.id === current.id)
  const saved: StudioModel = { ...current, updated: stamp(), sync: '草稿待发布' }
  models.value = exists
    ? models.value.map((model) => (model.id === current.id ? saved : model))
    : [...models.value, saved]
  markChanged(`${exists ? '修改模型：' : '新建模型：'}${saved.name}`)
  draft.value = null
  emit('saved')
  message.success(`${saved.name}已保存到草稿`)
}

function closeEditor() {
  draft.value = null
  editError.value = ''
}

function toggleShare(model: StudioModel) {
  const next = !model.shared
  models.value = models.value.map((item) =>
    item.id === model.id ? { ...item, shared: next, updated: stamp() } : item,
  )
  markChanged(`${next ? '标记共享资源：' : '取消共享标记：'}${model.name}`)
  message.success(next ? '已标记为应用可共享资源；实际消费者仍需获权。' : '已取消共享标记。')
}

function requestRemove(model: StudioModel) {
  const refs = refsOf(model)
  if (refs) {
    message.warning(`「${model.name}」被 ${refs} 个页面引用，请先解除引用。`)
    return
  }
  deleteTarget.value = model
}

function confirmRemove() {
  const target = deleteTarget.value
  if (!target) return
  models.value = models.value.filter((model) => model.id !== target.id)
  markChanged(`删除模型：${target.name}`)
  deleteTarget.value = null
  message.success('已从草稿移除该模型')
}

function openData(model: StudioModel) {
  if (model.usage === 'query') {
    message.warning(`「${model.name}」是查询结果结构，不存储业务记录。`)
    return
  }
  if (refsOf(model) === 0) {
    message.warning(`「${model.name}」尚未关联业务页面，当前没有可访问的数据入口。`)
    return
  }
  dataModelId.value = model.id
  dataQuery.value = ''
}

/* ---------------------------------------------------------- 业务记录 */

function patchModel(modelId: string, updater: (model: StudioModel) => StudioModel) {
  models.value = models.value.map((model) => (model.id === modelId ? updater(model) : model))
}

const readOnlySource = (model: StudioModel) =>
  sources.value.find((item) => item.id === model.source)?.kind === '只读引用'

/** 原型 recordCheck()：必填、数值、验证器、唯一索引 */
function checkRecord(model: StudioModel, record: ModelRecord, ignore = -1) {
  if (record.id && model.records.some((item, index) => index !== ignore && item.id === record.id)) return '记录ID不能重复'
  for (const field of model.fields) {
    if (field.key === 'id') continue
    if (field.required && !String(record[field.key] ?? '').trim()) return `${field.label}不能为空`
    if (
      ['整数', '小数', 'integer', 'number'].includes(field.type) &&
      record[field.key] !== '' &&
      record[field.key] !== undefined
    ) {
      if (!Number.isFinite(Number(record[field.key]))) return `${field.label}需要有效数值`
      if (['整数', 'integer'].includes(field.type) && !Number.isInteger(Number(record[field.key])))
        return `${field.label}需要整数`
    }
  }
  for (const validator of model.validators) {
    if (validator.type === '最大长度' && String(record[validator.field] ?? '').length > Number(validator.param)) {
      return validator.message
    }
  }
  for (const index of model.indexes.filter((item) => item.unique)) {
    const duplicated = model.records.some(
      (item, position) =>
        position !== ignore && item[index.field] === record[index.field] && record[index.field] !== '',
    )
    if (duplicated) return `${index.name}不允许重复值`
  }
  return ''
}

function openRecord(record?: ModelRecord, index = -1, viewOnly = false) {
  const model = dataModel.value
  if (!model) return
  if (!viewOnly && readOnlySource(model)) {
    message.warning('标准资产引用只读，请通过所属业务服务维护。')
    return
  }
  recordError.value = ''
  recordView.value = viewOnly
  recordIndex.value = index
  recordDraft.value = record
    ? { ...record }
    : {
        ...Object.fromEntries(model.fields.map((field) => [field.key, field.defaultValue ?? ''])),
        id: '',
      }
}

const recordIndexOf = (row: Record<string, unknown>) =>
  dataModel.value ? dataModel.value.records.findIndex((item) => item.id === String(row.id)) : -1

function setRecordValue(key: string, value: string) {
  if (!recordDraft.value) return
  recordDraft.value = { ...recordDraft.value, [key]: value }
}

function saveRecord() {
  const model = dataModel.value
  const current = recordDraft.value
  if (!model || !current) return
  const next: ModelRecord = { ...current }
  if (recordIndex.value < 0 && !next.id) next.id = `R-${Date.now().toString(36).toUpperCase()}`
  const error = checkRecord(model, next, recordIndex.value)
  if (error) {
    recordError.value = error
    return
  }
  const index = recordIndex.value
  patchModel(model.id, (item) => ({
    ...item,
    records:
      index < 0 ? [...item.records, next] : item.records.map((row, position) => (position === index ? next : row)),
  }))
  markChanged(`维护记录：${model.name}`)
  recordDraft.value = null
  message.success('记录已保存。')
}

function removeRecord(record: ModelRecord) {
  const model = dataModel.value
  if (!model) return
  if (readOnlySource(model)) {
    message.warning('当前数据资源为只读引用。')
    return
  }
  if (STUDIO_PAGES.some((page) => page.modelId === model.id && page.type === 'workflow')) {
    message.warning('流程业务记录请从对应流程管理页处理，不能从模型层绕过流程删除。')
    return
  }
  patchModel(model.id, (item) => ({ ...item, records: item.records.filter((row) => row.id !== record.id) }))
  markChanged(`删除记录：${model.name}`)
}

function exportRecords() {
  const model = dataModel.value
  if (!model) return
  const fields = model.fields
  const rows = [
    fields.map((field) => field.label),
    ...model.records.map((record) => fields.map((field) => record[field.key] ?? '')),
  ]
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${model.name}.csv`
  link.click()
  URL.revokeObjectURL(url)
  message.success('已导出当前筛选的记录。')
}

/* -------------------------------------------------------------- 数据资源 */

function openSource(item: ModelSource | null, mode: 'new' | 'edit' | 'isolation') {
  sourceMode.value = mode
  sourceError.value = ''
  sourceDraft.value = item
    ? { ...item }
    : { id: `source_${Date.now().toString(36)}`, name: '', kind: '应用自有', isolation: '按企业隔离' }
}

function saveSource() {
  const current = sourceDraft.value
  if (!current) return
  if (!current.name.trim()) {
    sourceError.value = '请填写数据源名称。'
    return
  }
  if (sources.value.some((item) => item.id !== current.id && item.name === current.name)) {
    sourceError.value = '数据源名称已存在。'
    return
  }
  const next: ModelSource = {
    ...current,
    isolation: current.kind === '只读引用' ? '沿用资产授权' : '按企业隔离',
  }
  const exists = sources.value.some((item) => item.id === next.id)
  sources.value = exists
    ? sources.value.map((item) => (item.id === next.id ? next : item))
    : [...sources.value, next]
  markChanged(`${exists ? '修改' : '新增'}数据资源：${next.name}`)
  sourceDraft.value = null
  message.success('数据资源已保存')
}

function removeSource(item: ModelSource) {
  const used = models.value.filter((model) => model.source === item.id)
  if (used.length) {
    message.warning(`该数据资源被${used.map((model) => model.name).join('、')}使用，请先调整模型来源。`)
    return
  }
  sources.value = sources.value.filter((row) => row.id !== item.id)
  if (source.value === item.id) pickSource('all')
  markChanged(`删除未使用数据资源：${item.name}`)
  message.success('已移除未使用的应用数据资源引用。')
}

function onSourceMenu(key: string, item: ModelSource) {
  if (key === 'edit') openSource(item, 'edit')
  if (key === 'isolation') openSource(item, 'isolation')
  if (key === 'delete') removeSource(item)
}

const sourceMenuItems: DropdownItem[] = [
  { key: 'edit', label: '编辑' },
  { key: 'isolation', label: '数据隔离' },
  { key: 'delete', label: '删除', danger: true },
]

const sourceKindOptions = [
  { label: '应用自有', value: '应用自有' },
  { label: '只读引用', value: '只读引用' },
]
const sourceIsolationOptions = [
  { label: '按企业隔离', value: '按企业隔离' },
  { label: '沿用资产授权', value: '沿用资产授权' },
]

/* -------------------------------------------------------------- 表格列 */

const modelColumns: DataColumn[] = [
  { key: 'name', title: '模型名称', width: 240, ellipsis: false },
  { key: 'table', title: '表名', width: 180 },
  { key: 'shared', title: '共享', width: 110 },
  { key: 'owner', title: '创建人', width: 100 },
  { key: 'updated', title: '修改时间', width: 150 },
  { key: 'state', title: '定义状态', width: 120 },
  { key: 'actions', title: '操作', width: 280, ellipsis: false },
]

const logColumns: DataColumn[] = [
  { key: 'time', title: '时间', width: 180 },
  { key: 'action', title: '操作' },
  { key: 'operator', title: '操作者', width: 120 },
  { key: 'result', title: '结果', width: 140 },
]

const recordColumns = computed<DataColumn[]>(() => {
  const model = dataModel.value
  if (!model) return []
  return [
    ...model.fields.map((field) => ({ key: field.key, title: field.label })),
    { key: 'actions', title: '操作', width: 200, ellipsis: false },
  ]
})

const recordMinWidth = computed(() => (dataModel.value ? dataModel.value.fields.length * 160 + 200 : 0))

const recordInputType = (type: string) => {
  if (type === '日期') return 'date'
  if (['整数', '小数', 'integer', 'number'].includes(type)) return 'number'
  return 'text'
}

const sourceDialogTitle = computed(() =>
  sourceMode.value === 'new' ? '新建数据资源' : sourceMode.value === 'isolation' ? '数据隔离设置' : '编辑数据资源',
)
</script>

<template>
  <div class="ct-models">
    <aside class="ct-model-filter" aria-label="数据资源">
      <div class="ct-tree-head">
        <strong>数据资源</strong>
        <button type="button" class="ct-icon-btn is-primary" aria-label="新建数据资源" title="新建数据资源" @click="openSource(null, 'new')">
          <Icon name="plus" />
        </button>
      </div>

      <button type="button" class="ct-model-filter-item" :class="{ 'is-active': source === 'all' }" @click="pickSource('all')">
        <Icon name="database" :size="14" />
        <span>全部模型</span>
        <span class="ct-model-count">{{ models.length }}</span>
      </button>

      <h4>应用数据</h4>
      <div
        v-for="item in sources"
        :key="item.id"
        class="ct-model-filter-row"
        :class="{ 'is-active': source === item.id, 'is-menu-open': openSourceMenu === item.id }"
      >
        <button type="button" class="ct-model-filter-item" :class="{ 'is-active': source === item.id }" @click="pickSource(item.id)">
          <Icon name="table" :size="14" />
          <span class="ct-model-resource">
            {{ item.name }}
            <small>{{ item.kind }}</small>
          </span>
        </button>
        <!-- 右侧尾部：默认显示模型计数，悬停或菜单打开时换成三点更多按钮 -->
        <span class="ct-model-row-tail">
          <span class="ct-model-count">{{ recordsOfSource(item.id) }}</span>
          <span class="ct-model-more">
            <Dropdown
              :items="sourceMenuItems"
              placement="bottom-end"
              :aria-label="`${item.name}更多操作`"
              :open="openSourceMenu === item.id"
              @update:open="(next: boolean | undefined) => { openSourceMenu = next ? item.id : null }"
              @select="(menuItem: DropdownItem) => onSourceMenu(menuItem.key, item)"
            >
              <button type="button" class="ct-icon-btn" :aria-label="`${item.name}更多操作`">
                <Icon name="more" :size="14" />
              </button>
            </Dropdown>
          </span>
        </span>
      </div>

      <h4>复用资源</h4>
      <button type="button" class="ct-model-filter-item" :class="{ 'is-active': source === 'shared' }" @click="pickSource('shared')">
        <Icon name="share" :size="14" />
        <span>共享的数据</span>
        <span class="ct-model-count">{{ sharedCount }}</span>
      </button>

      <p class="ct-model-filter-foot">
        当前应用的数据空间
        <br />
        业务模型与标准资产引用分别管理
      </p>
    </aside>

    <main class="ct-model-main">
      <!-- ------------------------------------------------ 数据管理 -->
      <template v-if="dataModel">
        <header class="ct-model-head">
          <div>
            <Button variant="text" size="small" @click="dataModelId = null">
              <Icon name="arrow-left" :size="14" /> 返回模型列表
            </Button>
            <h2>{{ dataModel.name }} · 数据管理</h2>
            <p>当前应用 / 本地演示数据</p>
          </div>
          <Tag tone="sky">{{ dataModel.records.length }} 条记录</Tag>
        </header>

        <div class="ct-model-record-filter">
          <span>关键字</span>
          <div class="ct-search">
            <Input
              prefix-icon="search"
              placeholder="搜索当前模型所有字段"
              aria-label="搜索当前模型所有字段"
              :model-value="dataQuery"
              @update:model-value="(next: string) => (dataQuery = next)"
            />
          </div>
          <Button @click="dataQuery = ''">重置</Button>
        </div>

        <div class="ct-model-toolbar">
          <div class="ct-model-toolbar-group">
            <Button variant="primary" @click="openRecord()">
              <Icon name="plus" :size="14" /> 新增记录
            </Button>
            <Button @click="message.warning('上传 Excel / CSV 数据由「数据底座」承接，尚未接入本工作区。')">
              上传 Excel / CSV 数据
            </Button>
            <Button @click="exportRecords">导出数据</Button>
          </div>
          <Button variant="text" size="small" @click="message.success('已从当前应用草稿重新读取演示记录。')">
            ↻ 刷新
          </Button>
        </div>

        <DataTable
          :columns="recordColumns"
          :rows="visibleRecords as unknown as Record<string, unknown>[]"
          :row-key="(row) => String(row.id)"
          :page-size="Math.max(visibleRecords.length, 10)"
          :min-width="recordMinWidth"
        >
          <template #cell-actions="{ row }">
            <Button variant="text" size="small" @click="openRecord(row as unknown as ModelRecord, recordIndexOf(row), true)">
              查看
            </Button>
            <Button variant="text" size="small" @click="openRecord(row as unknown as ModelRecord, recordIndexOf(row))">
              编辑
            </Button>
            <Button variant="text" size="small" tone="danger" @click="removeRecord(row as unknown as ModelRecord)">
              删除
            </Button>
          </template>
          <template #empty>
            <Empty size="sm" :title="dataQuery ? '没有符合查询条件的记录' : '当前模型暂无演示记录'" />
          </template>
        </DataTable>
      </template>

      <!-- ------------------------------------------------ 模型列表 -->
      <template v-else>
        <header class="ct-model-head">
          <div>
            <h2>数据模型</h2>
            <p>定义业务对象，让表单、流程和接口使用同一份数据结构。</p>
          </div>
          <Tag tone="blue">应用级资源</Tag>
        </header>

        <Tabs
          aria-label="数据模型分区"
          :items="sectionTabs"
          :model-value="section"
          @update:model-value="(next: string) => (section = next as ModelSection)"
        />

        <template v-if="section === '实体模型'">
          <div class="ct-model-toolbar">
            <div class="ct-model-toolbar-group">
              <Button variant="primary" @click="openModel()">
                <Icon name="plus" :size="14" /> 新建实体模型
              </Button>
              <Button @click="message.warning('通过 Excel / CSV 创建模型在「数据底座」模块承接，尚未接入本工作区。')">
                通过 Excel / CSV 创建
              </Button>
            </div>
            <div class="ct-model-toolbar-group">
              <div class="ct-search">
                <Input
                  prefix-icon="search"
                  placeholder="搜索模型名称 / 表名"
                  aria-label="搜索数据模型"
                  :model-value="query"
                  @update:model-value="(next: string) => (query = next)"
                />
              </div>
              <Tabs
                variant="segment"
                aria-label="模型视图"
                :items="viewTabs"
                :model-value="view"
                @update:model-value="(next: string) => (view = next as ModelView)"
              />
            </div>
          </div>

          <Empty
            v-if="filtered.length === 0"
            size="lg"
            illustration="search"
            title="暂无匹配的模型"
            description="调整搜索条件，或在当前应用中新建模型。"
          />

          <DataTable
            v-else-if="view === 'list'"
            :columns="modelColumns"
            :rows="filtered as unknown as Record<string, unknown>[]"
            :row-key="(row) => String(row.id)"
            :min-width="1180"
          >
            <template #cell-name="{ row }">
              <span class="ct-model-cell-stack">
                <button type="button" class="ct-model-name" @click="openModel(row as unknown as StudioModel)">
                  {{ row.name }}
                </button>
                <small class="ct-model-cell-note">
                  {{ (row as unknown as StudioModel).fields.length }} 个字段 ·
                  {{ refsOf(row as unknown as StudioModel) }} 个引用
                </small>
              </span>
            </template>
            <template #cell-table="{ value }">
              <span class="mono">{{ value }}</span>
            </template>
            <template #cell-shared="{ row }">
              <Tag :tone="(row as unknown as StudioModel).shared ? 'blue' : 'sky'">
                {{ (row as unknown as StudioModel).shared ? '已共享' : '仅本应用' }}
              </Tag>
            </template>
            <template #cell-state="{ row }">
              <Tag :tone="(row as unknown as StudioModel).sync ? 'orange' : 'green'">
                {{ (row as unknown as StudioModel).sync || '已配置' }}
              </Tag>
            </template>
            <template #cell-actions="{ row }">
              <Button variant="text" size="small" @click="openModel(row as unknown as StudioModel)">模型设计</Button>
              <Button variant="text" size="small" @click="openData(row as unknown as StudioModel)">数据管理</Button>
              <Button variant="text" size="small" @click="toggleShare(row as unknown as StudioModel)">
                {{ (row as unknown as StudioModel).shared ? '取消共享' : '设为共享' }}
              </Button>
              <Button variant="text" size="small" tone="danger" @click="requestRemove(row as unknown as StudioModel)">
                删除模型
              </Button>
            </template>
          </DataTable>

          <div v-else-if="view === 'card'" class="ct-model-cards">
            <article v-for="model in filtered" :key="model.id" class="ct-model-card">
              <h3>{{ model.name }}</h3>
              <span class="mono ct-model-card-table">{{ model.table }}</span>
              <p>{{ model.description || '尚未填写模型说明' }}</p>
              <Tag tone="sky">{{ model.fields.length }} 个字段</Tag>
              <div class="ct-model-card-foot">
                <Button variant="text" size="small" @click="openModel(model)">模型设计</Button>
                <Button variant="text" size="small" @click="openData(model)">数据管理 →</Button>
              </div>
            </article>
          </div>

          <div v-else class="ct-model-graph">
            <article v-for="model in filtered" :key="model.id" class="ct-model-graph-card">
              <strong>{{ model.name }}</strong>
              <div v-for="field in model.fields" :key="field.key" class="ct-model-graph-field">
                {{ field.label }}
                <span>{{ field.type }}</span>
              </div>
              <Button variant="text" size="small" @click="openModel(model)">编辑结构 →</Button>
            </article>
          </div>

          <!-- 列表视图的条数由表格翻页器给出，这里不再重复 -->
          <div class="ct-model-pager">
            <span v-if="view !== 'list'">共 {{ filtered.length }} 个模型</span>
            <span>当前应用 · 草稿空间</span>
          </div>
        </template>

        <template v-else-if="logs.length">
          <p class="ct-inspector-note">此处为本地配置与数据操作记录，未连接数据库执行日志。</p>
          <DataTable
            :columns="logColumns"
            :rows="logs as unknown as Record<string, unknown>[]"
            :row-key="(row) => `${row.time}-${row.action}-${row.operator}`"
            :min-width="720"
          >
            <template #cell-time="{ value }">
              <span class="mono">{{ value }}</span>
            </template>
          </DataTable>
        </template>

        <Empty
          v-else
          size="lg"
          illustration="data"
          title="暂无操作记录"
          description="保存模型或维护数据后，记录将显示在这里。"
        />
      </template>
    </main>

    <ModelEditorDialog
      :draft="draft"
      :sources="sources"
      :error="editError"
      @patch="patchDraft"
      @save="saveModel"
      @close="closeEditor"
    />

    <!-- -------------------------------------------------- 删除模型确认 -->
    <Modal
      :open="Boolean(deleteTarget)"
      title="删除模型"
      size="sm"
      :mask-closable="false"
      @close="deleteTarget = null"
    >
      <p class="ct-dialog-text">
        确认删除模型「{{ deleteTarget?.name }}」？已发布版本与业务记录保留，草稿中的字段与校验规则一并移除。
      </p>
      <template #footer>
        <Button variant="tertiary" @click="deleteTarget = null">取消</Button>
        <Button variant="primary" tone="danger" @click="confirmRemove">确认删除</Button>
      </template>
    </Modal>

    <!-- ------------------------------------------------ 数据资源编辑弹窗 -->
    <Modal
      :open="Boolean(sourceDraft)"
      :title="sourceDialogTitle"
      size="md"
      :mask-closable="false"
      @close="sourceDraft = null"
    >
      <div v-if="sourceDraft" class="ct-model-form is-single">
        <label class="ct-field">
          <span class="ct-field-label" :class="{ 'is-required': true }">数据资源名称</span>
          <Input
            :model-value="sourceDraft.name"
            @update:model-value="(next: string) => { if (sourceDraft) sourceDraft = { ...sourceDraft, name: next } }"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">资源类型</span>
          <Select
            :model-value="sourceDraft.kind"
            :disabled="sourceMode === 'isolation'"
            :options="sourceKindOptions"
            @update:model-value="(next: string | string[]) => { if (sourceDraft) sourceDraft = { ...sourceDraft, kind: asText(next) } }"
          />
        </label>
        <label class="ct-field">
          <span class="ct-field-label">隔离方式</span>
          <Select
            :model-value="sourceDraft.isolation"
            :options="sourceIsolationOptions"
            @update:model-value="(next: string | string[]) => { if (sourceDraft) sourceDraft = { ...sourceDraft, isolation: asText(next) } }"
          />
        </label>
        <p class="ct-dialog-note">只读引用的数据资源沿用资产授权，不按企业复制结构。</p>
        <p v-if="sourceError" class="ct-model-error" role="alert">{{ sourceError }}</p>
      </div>
      <template #footer>
        <Button variant="tertiary" @click="sourceDraft = null">取消</Button>
        <Button variant="primary" @click="saveSource">保存</Button>
      </template>
    </Modal>

    <!-- ------------------------------------------------------ 记录弹窗 -->
    <Modal
      :open="Boolean(recordDraft)"
      :title="recordView ? '查看记录' : recordIndex < 0 ? '新增记录' : '编辑记录'"
      size="lg"
      :mask-closable="false"
      @close="recordDraft = null"
    >
      <template v-if="recordDraft && dataModel">
        <dl v-if="recordView" class="ct-model-record-values">
          <div v-for="field in dataModel.fields" :key="field.key">
            <dt>{{ field.label }}</dt>
            <dd>{{ recordDraft[field.key] ?? '—' }}</dd>
          </div>
        </dl>
        <div v-else class="ct-model-form">
          <label v-for="field in dataModel.fields" :key="field.key" class="ct-field">
            <span class="ct-field-label" :class="{ 'is-required': field.required }">{{ field.label }}</span>
            <Input
              :aria-label="field.label"
              :disabled="field.key === 'id'"
              :placeholder="field.key === 'id' ? '保存后自动生成' : ''"
              :type="recordInputType(field.type)"
              :model-value="recordDraft[field.key] ?? ''"
              @update:model-value="(next: string) => setRecordValue(field.key, next)"
              @change="recordError = ''"
            />
          </label>
          <p v-if="recordError" class="ct-model-error" role="alert">{{ recordError }}</p>
        </div>
      </template>
      <template #footer>
        <Button variant="tertiary" @click="recordDraft = null">{{ recordView ? '关闭' : '取消' }}</Button>
        <Button v-if="!recordView" variant="primary" @click="saveRecord">保存记录</Button>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.ct-models {
  display: flex;
  flex: 1;
  min-height: 0;
  background: var(--color-bg-white);
}

/* ------------------------------------------------------------ 左侧资源树 */

.ct-model-filter {
  display: flex;
  flex: 0 0 240px;
  flex-direction: column;
  gap: var(--space-1);
  width: 240px;
  padding: var(--space-3);
  overflow: auto;
  border-right: 1px solid var(--color-border-1);
}

.ct-tree-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-1) var(--space-2);
}

.ct-tree-head strong {
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-model-filter h4 {
  margin: var(--space-3) 0 var(--space-1);
  padding: 0 var(--space-2);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-medium);
}

.ct-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-2);
  cursor: pointer;
}

.ct-icon-btn:hover {
  background: var(--color-fill-2);
  color: var(--color-text-1);
}

.ct-icon-btn.is-primary {
  color: var(--color-primary-solid);
}

.ct-model-filter-item {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: var(--space-2);
  min-width: 0;
  padding: var(--space-2);
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text-2);
  font-size: var(--font-size-body);
  text-align: left;
  cursor: pointer;
}

.ct-model-filter-row .ct-model-filter-item {
  flex: 1 1 auto;
}

.ct-model-filter-item:hover {
  background: var(--color-fill-2);
}

.ct-model-filter-item.is-active {
  background: var(--color-primary-bg-subtle);
  color: var(--color-primary-solid);
}

.ct-model-filter-row {
  display: flex;
  align-items: center;
  min-width: 0;
  border-radius: var(--radius-md);
}

.ct-model-filter-row.is-active {
  background: var(--color-primary-bg-subtle);
}

.ct-model-resource {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.ct-model-resource small {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-model-count {
  flex: none;
  margin-left: auto;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-model-row-tail {
  display: flex;
  align-items: center;
  flex: none;
  gap: var(--space-1);
  padding-right: var(--space-2);
}

.ct-model-more {
  display: none;
}

.ct-model-filter-row:hover .ct-model-more,
.ct-model-filter-row.is-menu-open .ct-model-more {
  display: inline-flex;
}

.ct-model-filter-row:hover .ct-model-row-tail .ct-model-count,
.ct-model-filter-row.is-menu-open .ct-model-row-tail .ct-model-count {
  display: none;
}

.ct-model-filter-foot {
  margin: auto 0 0;
  padding: var(--space-2);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

/* ------------------------------------------------------------ 右侧主区 */

.ct-model-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  padding: var(--space-5) var(--space-6);
  overflow: auto;
}

.ct-model-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.ct-model-head h2 {
  margin: var(--space-1) 0 var(--space-1);
  color: var(--color-text-1);
  font-size: var(--font-size-title-3);
  font-weight: var(--font-weight-semibold);
}

.ct-model-head p {
  margin: 0;
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}

.ct-model-record-filter {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-search {
  flex: 1;
  min-width: 0;
  max-width: 320px;
}

.ct-model-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.ct-model-toolbar-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.ct-model-cell-stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.ct-model-name {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-primary-solid);
  font-size: var(--font-size-body);
  text-align: left;
  cursor: pointer;
}

.ct-model-name:hover {
  text-decoration: underline;
}

.ct-model-cell-note {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-model-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: var(--space-3);
}

.ct-model-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
}

.ct-model-card h3 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-model-card p {
  margin: 0;
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-model-card-table {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-model-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  margin-top: auto;
}

.ct-model-graph {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--space-3);
}

.ct-model-graph-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-fill-1);
}

.ct-model-graph-card strong {
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-model-graph-field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-1) 0;
  border-bottom: 1px dashed var(--color-border-1);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-model-graph-field span {
  color: var(--color-text-3);
}

.ct-model-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

/* ------------------------------------------------------------ 弹窗内表单 */

.ct-model-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3) var(--space-4);
}

.ct-model-form.is-single {
  grid-template-columns: minmax(0, 1fr);
}

.ct-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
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

.ct-dialog-text {
  margin: 0;
  color: var(--color-text-2);
  font-size: var(--font-size-body);
  line-height: var(--line-height-relaxed);
}

.ct-dialog-note {
  grid-column: 1 / -1;
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-model-error {
  grid-column: 1 / -1;
  margin: 0;
  color: var(--color-danger-solid);
  font-size: var(--font-size-caption);
}

.ct-inspector-note {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-model-record-values {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3) var(--space-4);
  margin: 0;
}

.ct-model-record-values dt {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-model-record-values dd {
  margin: var(--space-1) 0 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  word-break: break-all;
}
</style>
