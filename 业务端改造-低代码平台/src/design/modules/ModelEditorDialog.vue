<script setup lang="ts">
/**
 * 模型设计弹窗：基本设置 / 字段集合 / 验证器设置 / 索引设置四个页签。
 *
 * 页签面板全部常驻、同格叠放（`grid-area: 1 / 1` + 非活动 `visibility: hidden`），
 * 弹窗高度恒等于最高页签，切页签不跳动，也不销毁重建表单与校验态（AGENTS §弹窗高度锁定）。
 * 草稿由父级持有，这里只发 patch，不自己 setState。
 */
import { computed, ref, watch } from 'vue'
import {
  Button,
  Checkbox,
  DataTable,
  Icon,
  Input,
  Modal,
  Select,
  Tabs,
  Textarea,
} from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import {
  FIELD_TYPES,
  MODEL_EDIT_TABS,
  type ModelEditTab,
  type ModelField,
  type ModelIndex,
  type ModelSource,
  type ModelValidator,
  type StudioModel,
} from '../data/modelDesignData'

const props = defineProps<{ draft: StudioModel | null; sources: ModelSource[]; error: string }>()
const emit = defineEmits<{ patch: [patch: Partial<StudioModel>]; save: []; close: [] }>()

const editTab = ref<ModelEditTab>('基本设置')
const panelsRef = ref<HTMLDivElement | null>(null)

/** Select 的 update:modelValue 是 `string | string[]`（多选时是数组），这里统一取单值 */
const asText = (value: string | string[]) => (Array.isArray(value) ? (value[0] ?? '') : value)

const open = computed({
  get: () => props.draft !== null,
  set: (value: boolean) => {
    if (!value) emit('close')
  },
})

watch(
  () => props.draft?.id,
  () => {
    editTab.value = '基本设置'
  },
)

const tabs = MODEL_EDIT_TABS.map((item) => ({ key: item, label: item }))

function pickTab(key: string) {
  editTab.value = key as ModelEditTab
  const panel = panelsRef.value?.querySelector<HTMLElement>(`[data-panel="${key}"]`)
  if (panel) panel.scrollTop = 0
}

const usageOptions = [
  { label: '业务数据存储', value: 'storage' },
  { label: '查询结果结构（不建表）', value: 'query' },
]

const writeGuardApiOptions = [
  { label: '搜索并选择校验 API', value: '' },
  { label: '人员资格校验', value: 'api-verify' },
  { label: '企业范围校验', value: 'api-scope' },
]

const allowedFieldOptions = [
  { label: '选择布尔结果字段', value: '' },
  { label: 'allowed', value: 'allowed' },
]

const reasonFieldOptions = [
  { label: '选择文本结果字段', value: '' },
  { label: 'reason', value: 'reason' },
]

const typeOptions = FIELD_TYPES.map((type) => ({ label: type, value: type }))

const titleFieldOptions = computed(() => [
  { label: '请选择', value: '' },
  ...(props.draft?.fields ?? []).map((field) => ({ label: `${field.label} · ${field.key}`, value: field.key })),
])

const sourceOptions = computed(() => props.sources.map((item) => ({ label: item.name, value: item.id })))

const fieldOptions = computed(() => (props.draft?.fields ?? []).map((field) => ({ label: field.label, value: field.key })))

/* ---------------------------------------------------------------- 基本设置 */

function patch(patchValue: Partial<StudioModel>) {
  emit('patch', patchValue)
}

function pickUsage(value: string | string[]) {
  const next = Array.isArray(value) ? (value[0] ?? '') : value
  patch({ usage: next === 'query' ? 'query' : 'storage' })
}

function patchWriteGuard(patchValue: Partial<StudioModel['writeGuard']>) {
  if (!props.draft) return
  patch({ writeGuard: { ...props.draft.writeGuard, ...patchValue } })
}

/* ---------------------------------------------------------------- 字段集合 */

const fieldColumns: DataColumn[] = [
  { key: 'key', title: '字段名', width: 170, ellipsis: false },
  { key: 'label', title: '显示标题', width: 140, ellipsis: false },
  { key: 'type', title: '字段类型', width: 134 },
  { key: 'defaultValue', title: '默认值', width: 120, ellipsis: false },
  { key: 'required', title: '必填', width: 68, kind: 'check', ellipsis: false },
  // 末列不给宽度：`.ds-cell-actions` 自己撑，给死宽度会在窄弹窗里压住「必填」
  { key: 'actions', title: '操作', ellipsis: false },
]

const isLocked = (field: ModelField) => Boolean(field.locked) || field.key === 'id'

function patchField(index: number, patchValue: Partial<ModelField>) {
  if (!props.draft) return
  patch({ fields: props.draft.fields.map((item, i) => (i === index ? { ...item, ...patchValue } : item)) })
}

function addField() {
  if (!props.draft) return
  const key = `field_${Date.now().toString(36)}`
  patch({ fields: [...props.draft.fields, { key, label: '新字段', type: '文本', required: false }] })
}

function removeField(index: number) {
  if (!props.draft) return
  patch({ fields: props.draft.fields.filter((_, i) => i !== index) })
}

/* ---------------------------------------------------------------- 验证器设置 */

const validatorColumns: DataColumn[] = [
  { key: 'field', title: '字段' },
  { key: 'type', title: '类型', width: 120 },
  { key: 'param', title: '参数', width: 120, ellipsis: false },
  { key: 'message', title: '错误提示', ellipsis: false },
  { key: 'onChange', title: '修改即验证', width: 110, kind: 'check', ellipsis: false },
  { key: 'actions', title: '', width: 80, ellipsis: false },
]

/** 行 key：验证器没有 id，按位置补一个稳定 key（值会随编辑变化，不能当 key） */
const validatorRows = computed(() =>
  (props.draft?.validators ?? []).map((item, index) => ({ ...item, rowKey: `validator-${index}` })),
)

function patchValidator(index: number, patchValue: Partial<ModelValidator>) {
  if (!props.draft) return
  patch({
    validators: props.draft.validators.map((item, i) => (i === index ? { ...item, ...patchValue } : item)),
  })
}

function addValidator() {
  if (!props.draft) return
  patch({
    validators: [
      ...props.draft.validators,
      {
        field: props.draft.fields.find((field) => field.key !== 'id')?.key ?? 'id',
        type: '最大长度',
        param: '50',
        message: '请输入正确的内容',
        onChange: true,
      },
    ],
  })
}

function removeValidator(index: number) {
  if (!props.draft) return
  patch({ validators: props.draft.validators.filter((_, i) => i !== index) })
}

/* ---------------------------------------------------------------- 索引设置 */

const indexColumns: DataColumn[] = [
  { key: 'name', title: '索引名称', ellipsis: false },
  { key: 'field', title: '字段' },
  { key: 'unique', title: '是否唯一', width: 110, kind: 'check', ellipsis: false },
  { key: 'actions', title: '', width: 80, ellipsis: false },
]

const indexRows = computed(() =>
  (props.draft?.indexes ?? []).map((item, index) => ({ ...item, rowKey: `index-${index}` })),
)

const indexFieldOptions = computed(() => [{ label: '选择字段', value: '' }, ...fieldOptions.value])

function patchIndex(index: number, patchValue: Partial<ModelIndex>) {
  if (!props.draft) return
  patch({ indexes: props.draft.indexes.map((item, i) => (i === index ? { ...item, ...patchValue } : item)) })
}

function addIndex() {
  if (!props.draft) return
  patch({ indexes: [...props.draft.indexes, { name: '', field: '', unique: false }] })
}

function removeIndex(index: number) {
  if (!props.draft) return
  patch({ indexes: props.draft.indexes.filter((_, i) => i !== index) })
}
</script>

<template>
  <Modal
    v-model:open="open"
    :title="`模型设计 · ${draft?.name || '新增模型'}`"
    size="xl"
    :mask-closable="false"
  >
    <template #subheader>
      <Tabs v-if="draft" aria-label="模型设计分区" :items="tabs" :model-value="editTab" @update:model-value="pickTab" />
    </template>

    <div v-if="draft" class="ct-model-editor">
      <div ref="panelsRef" class="ct-model-panels">
        <div class="ct-model-panel" :class="{ 'is-active': editTab === '基本设置' }" data-panel="基本设置">
          <div class="ct-model-form">
            <label class="ct-field">
              <span class="ct-field-label" :class="{ 'is-required': true }">模型名称</span>
              <Input
                placeholder="例如：企业人员"
                :model-value="draft.name"
                @update:model-value="(next: string) => patch({ name: next })"
              />
            </label>
            <label class="ct-field">
              <span class="ct-field-label">模型用途</span>
              <Select :model-value="draft.usage" :options="usageOptions" @update:model-value="pickUsage" />
            </label>
            <label class="ct-field">
              <span class="ct-field-label" :class="{ 'is-required': true }">
                {{ draft.usage === 'query' ? '结构标识' : '表名' }}
              </span>
              <Input
                placeholder="例如：hr_personnel"
                :model-value="draft.table"
                @update:model-value="(next: string) => patch({ table: next })"
              />
            </label>
            <label class="ct-field is-span">
              <span class="ct-field-label">模型说明</span>
              <Textarea
                :rows="3"
                placeholder="描述这个模型负责维护的业务对象"
                :model-value="draft.description"
                @update:model-value="(next: string) => patch({ description: next })"
              />
            </label>
            <label class="ct-field">
              <span class="ct-field-label">标题字段</span>
              <Select
                :model-value="draft.titleField"
                :options="titleFieldOptions"
                @update:model-value="(next: string | string[]) => patch({ titleField: asText(next) })"
              />
            </label>
            <label class="ct-field">
              <span class="ct-field-label">数据资源</span>
              <Select
                :model-value="draft.source"
                :options="sourceOptions"
                @update:model-value="(next: string | string[]) => patch({ source: asText(next) })"
              />
            </label>
            <template v-if="draft.usage !== 'query'">
              <Checkbox
                label="软删除"
                :model-value="draft.softDelete"
                @update:model-value="(next: boolean) => patch({ softDelete: next })"
              />
              <Checkbox
                label="树形结构"
                :model-value="draft.tree"
                @update:model-value="(next: boolean) => patch({ tree: next })"
              />
              <Checkbox
                label="记录创建 / 修改时间"
                :model-value="draft.auditTime"
                @update:model-value="(next: boolean) => patch({ auditTime: next })"
              />
              <Checkbox
                label="记录操作人"
                :model-value="draft.auditUser"
                @update:model-value="(next: boolean) => patch({ auditUser: next })"
              />
            </template>
          </div>
        </div>

        <div class="ct-model-panel" :class="{ 'is-active': editTab === '字段集合' }" data-panel="字段集合">
          <div class="ct-model-editor-body">
            <div class="ct-model-editor-head">
              <h4>业务字段</h4>
              <Button variant="secondary" size="small" @click="addField">
                <Icon name="plus" :size="13" />添加字段
              </Button>
            </div>
            <DataTable
              :columns="fieldColumns"
              :rows="draft.fields as unknown as Record<string, unknown>[]"
              :row-key="(row) => String(row.key)"
              :page-size="draft.fields.length + 1"
              :pager="false"
              :sticky-first="false"
            >
              <template #cell-key="{ row, index }">
                <Input
                  aria-label="字段名"
                  :disabled="isLocked(row as unknown as ModelField)"
                  :model-value="(row as unknown as ModelField).key"
                  @update:model-value="(next: string) => patchField(index, { key: next })"
                />
              </template>
              <template #cell-label="{ row, index }">
                <Input
                  aria-label="显示标题"
                  :model-value="(row as unknown as ModelField).label"
                  @update:model-value="(next: string) => patchField(index, { label: next })"
                />
              </template>
              <template #cell-type="{ row, index }">
                <Select
                  :model-value="(row as unknown as ModelField).type"
                  :disabled="(row as unknown as ModelField).key === 'id'"
                  :options="typeOptions"
                  @update:model-value="(next: string | string[]) => patchField(index, { type: asText(next) })"
                />
              </template>
              <template #cell-defaultValue="{ row, index }">
                <Input
                  aria-label="默认值"
                  :disabled="(row as unknown as ModelField).key === 'id'"
                  :model-value="(row as unknown as ModelField).defaultValue ?? ''"
                  @update:model-value="(next: string) => patchField(index, { defaultValue: next })"
                />
              </template>
              <template #cell-required="{ row, index }">
                <Checkbox
                  aria-label="必填"
                  :disabled="(row as unknown as ModelField).key === 'id'"
                  :model-value="(row as unknown as ModelField).required"
                  @update:model-value="(next: boolean) => patchField(index, { required: next })"
                />
              </template>
              <template #cell-actions="{ row, index }">
                <Button
                  variant="text"
                  size="small"
                  tone="danger"
                  :disabled="isLocked(row as unknown as ModelField)"
                  @click="removeField(index)"
                >
                  删除
                </Button>
              </template>
            </DataTable>
          </div>
        </div>

        <div class="ct-model-panel" :class="{ 'is-active': editTab === '验证器设置' }" data-panel="验证器设置">
          <div class="ct-model-editor-body">
            <div class="ct-model-editor-intro">
              <div class="ct-model-editor-head">
                <h4>写入前校验</h4>
                <Checkbox
                  label="启用"
                  :model-value="draft.writeGuard.enabled"
                  :disabled="draft.source !== 'owned' || draft.usage === 'query'"
                  @update:model-value="(next: boolean) => patchWriteGuard({ enabled: next })"
                />
              </div>
              <p class="ct-inspector-note">
                为同一模型设置统一的写入条件，复用页面、流程和业务 API 按适用版本执行。校验未通过时，本次数据修改不保存。
              </p>
            </div>
            <div v-if="draft.writeGuard.enabled" class="ct-model-form">
              <label class="ct-field is-span">
                <span class="ct-field-label" :class="{ 'is-required': true }">只读校验 API</span>
                <Select
                  :model-value="draft.writeGuard.apiId"
                  :options="writeGuardApiOptions"
                  @update:model-value="(next: string | string[]) => patchWriteGuard({ apiId: asText(next) })"
                />
                <small>API 接收系统提供的 write 对象，检查本次修改内容、记录归属与操作上下文。</small>
              </label>
              <label class="ct-field">
                <span class="ct-field-label" :class="{ 'is-required': true }">是否允许写入</span>
                <Select :model-value="''" :options="allowedFieldOptions" />
              </label>
              <label class="ct-field">
                <span class="ct-field-label" :class="{ 'is-required': true }">未通过的原因</span>
                <Select :model-value="''" :options="reasonFieldOptions" />
              </label>
              <p class="ct-dialog-note is-span">
                发布后，新流程采用新版本；在途流程及其任务内写入沿用原快照。普通数据维护采用当前发布版本。
              </p>
            </div>

            <div class="ct-model-editor-head">
              <h4>字段校验规则</h4>
              <Button variant="secondary" size="small" @click="addValidator">
                <Icon name="plus" :size="13" />新增规则
              </Button>
            </div>
            <DataTable
              :columns="validatorColumns"
              :rows="validatorRows as unknown as Record<string, unknown>[]"
              :row-key="(row) => String(row.rowKey)"
              :page-size="validatorRows.length + 1"
              :pager="false"
              :sticky-first="false"
            >
              <template #cell-field="{ row, index }">
                <Select
                  :model-value="(row as unknown as ModelValidator).field"
                  :options="fieldOptions"
                  @update:model-value="(next: string | string[]) => patchValidator(index, { field: asText(next) })"
                />
              </template>
              <template #cell-param="{ row, index }">
                <Input
                  type="number"
                  :min="1"
                  aria-label="参数"
                  :model-value="(row as unknown as ModelValidator).param"
                  @update:model-value="(next: string) => patchValidator(index, { param: next })"
                />
              </template>
              <template #cell-message="{ row, index }">
                <Input
                  aria-label="错误提示"
                  :model-value="(row as unknown as ModelValidator).message"
                  @update:model-value="(next: string) => patchValidator(index, { message: next })"
                />
              </template>
              <template #cell-onChange="{ row, index }">
                <Checkbox
                  aria-label="修改即验证"
                  :model-value="(row as unknown as ModelValidator).onChange"
                  @update:model-value="(next: boolean) => patchValidator(index, { onChange: next })"
                />
              </template>
              <template #cell-actions="{ index }">
                <Button variant="text" size="small" tone="danger" @click="removeValidator(index)">删除</Button>
              </template>
              <template #empty>尚未添加验证规则</template>
            </DataTable>
          </div>
        </div>

        <div class="ct-model-panel" :class="{ 'is-active': editTab === '索引设置' }" data-panel="索引设置">
          <div class="ct-model-editor-body">
            <div class="ct-model-editor-head">
              <h4>模型索引</h4>
              <Button variant="secondary" size="small" @click="addIndex">
                <Icon name="plus" :size="13" />新增索引
              </Button>
            </div>
            <DataTable
              :columns="indexColumns"
              :rows="indexRows as unknown as Record<string, unknown>[]"
              :row-key="(row) => String(row.rowKey)"
              :page-size="indexRows.length + 1"
              :pager="false"
              :sticky-first="false"
            >
              <template #cell-name="{ row, index }">
                <Input
                  aria-label="索引名称"
                  :model-value="(row as unknown as ModelIndex).name"
                  @update:model-value="(next: string) => patchIndex(index, { name: next })"
                />
              </template>
              <template #cell-field="{ row, index }">
                <Select
                  :model-value="(row as unknown as ModelIndex).field"
                  :options="indexFieldOptions"
                  @update:model-value="(next: string | string[]) => patchIndex(index, { field: asText(next) })"
                />
              </template>
              <template #cell-unique="{ row, index }">
                <Checkbox
                  aria-label="是否唯一"
                  :model-value="(row as unknown as ModelIndex).unique"
                  @update:model-value="(next: boolean) => patchIndex(index, { unique: next })"
                />
              </template>
              <template #cell-actions="{ index }">
                <Button variant="text" size="small" tone="danger" @click="removeIndex(index)">删除</Button>
              </template>
              <template #empty>尚未配置索引</template>
            </DataTable>
          </div>
        </div>
      </div>

      <p v-if="error" class="ct-model-error" role="alert">{{ error }}</p>
    </div>

    <template #footer>
      <Button variant="tertiary" @click="emit('close')">取消</Button>
      <Button variant="primary" @click="emit('save')">保存模型</Button>
    </template>
  </Modal>
</template>

<style scoped>
.ct-model-editor {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-height: 0;
}

/* 面板区：高度取最高页签；超视口由面板自己滚。不能换成 display: none */
.ct-model-panels {
  display: grid;
  flex: 0 1 auto;
  min-height: 0;
}

.ct-model-panel {
  grid-area: 1 / 1;
  min-width: 0;
  overflow-y: auto;
  scrollbar-gutter: stable;
}

.ct-model-panel:not(.is-active) {
  visibility: hidden;
}

.ct-model-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3) var(--space-4);
}

.ct-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.ct-field small {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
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

.ct-field.is-span,
.ct-dialog-note.is-span {
  grid-column: 1 / -1;
}

.ct-model-editor-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

/* 可编辑表格：列宽按列定义固定，输入框吃满单元格。
   不固定布局时，单元格里的输入框会把表撑到比弹窗还宽，
   横向滚动后最右的「操作」列会压住「必填」列。 */
.ct-model-editor-body :deep(.ds-table) {
  min-width: 0;
  table-layout: fixed;
}

.ct-model-editor-body :deep(.inp),
.ct-model-editor-body :deep(.sel) {
  min-width: 0;
}

.ct-model-editor-intro {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.ct-model-editor-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.ct-model-editor-head h4 {
  margin: 0;
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-inspector-note {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-dialog-note {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-model-error {
  margin: 0;
  color: var(--color-danger-solid);
  font-size: var(--font-size-caption);
}
</style>
