<script setup lang="ts">
/**
 * 编辑态：组件库 / 页面大纲 + 画布 + 属性面板 + 页面设置，对齐原型 `.form-builder`。
 * 大屏页面走 ScreenStudio，不进这里。
 */
import { computed, ref } from 'vue'
import { Button, Icon, Input, Select, Tabs, Tag, message } from '@jiaotongbang/ds-vue'
import { PALETTE_GROUPS, PALETTE_TOTAL, type StudioField, type StudioPage } from '../data/pageDesignData'
import { NODE_TYPE_LABEL, validateNode, type FlowPageRef, type StudioFlow } from '../data/flowDesignData'
import FormPaper from './FormPaper.vue'
import PageFieldInspector from './PageFieldInspector.vue'
import PageSettingsPanel from './PageSettingsPanel.vue'
import PageSourceView from './PageSourceView.vue'

type EditorTab = 'form' | 'flow' | 'settings'

const props = defineProps<{
  page: StudioPage
  device: 'desktop' | 'mobile'
  canUndo: boolean
  canRedo: boolean
  apis: { id: string; name: string }[]
  flow?: StudioFlow | undefined
}>()

const emit = defineEmits<{
  device: [device: 'desktop' | 'mobile']
  back: []
  undo: []
  redo: []
  preview: []
  save: []
  release: []
  update: [page: StudioPage]
  'flow-change': [updater: (flow: StudioFlow) => void]
  'flow-saved': []
}>()

const editorTab = ref<EditorTab>('form')
const editorMode = ref<'visual' | 'source'>('visual')
const paletteTab = ref<'components' | 'outline'>('components')
const systemTab = ref<'props' | 'events'>('props')
const selectedId = ref<string>(props.page.fields[0]?.id ?? '')
const canvasMode = ref<'responsive' | 'free'>('responsive')
const inspectorWidth = ref(360)
const dragOver = ref(false)

const modeTabs = [
  { key: 'visual', icon: 'grid', ariaLabel: '组件视图' },
  { key: 'source', label: '〈/〉', ariaLabel: '源码视图' },
]

const editorTabs = [
  { key: 'form', label: '表单设计' },
  { key: 'flow', label: '流程配置' },
  { key: 'settings', label: '页面设置' },
]

const paletteTabs = [
  { key: 'components', label: '组件库' },
  { key: 'outline', label: '页面大纲' },
]

const systemTabs = [
  { key: 'props', label: '组件设置' },
  { key: 'events', label: '数据与交互' },
]

const deviceTabs = [
  { key: 'desktop', icon: 'device-desktop', ariaLabel: 'PC' },
  { key: 'mobile', icon: 'device-mobile', ariaLabel: '移动端' },
]

const canvasModeOptions = [
  { label: '自适应布局', value: 'responsive' },
  { label: '自由定位布局', value: 'free' },
]

const pcLayoutOptions = [
  { label: '一列', value: 'one' },
  { label: '两列', value: 'two' },
]

const dataEntryOptions = [
  { label: '人工录入与维护', value: 'manual' },
  { label: '仅查询与展示', value: 'readonly' },
  { label: '由服务生成数据', value: 'service' },
]

const selectedField = computed<StudioField | null>(
  () => props.page.fields.find((field) => field.id === selectedId.value) ?? props.page.fields[0] ?? null,
)
const activeFieldId = computed(() => selectedField.value?.id ?? '')
const systemButton = computed(() =>
  selectedId.value === 'system:submit' || selectedId.value === 'system:cancel' ? selectedId.value : null,
)

const flowPageRef = computed<FlowPageRef>(() => ({
  id: props.page.id,
  name: props.page.name,
  type: props.page.type,
  fields: props.page.fields,
}))

/** 右栏宽度可拖拽（原型 290–520px）：向左拖变宽，方向键微调 */
function startResize(rawEvent: Event) {
  const event = rawEvent as PointerEvent
  event.preventDefault()
  const startX = event.clientX
  const startWidth = inspectorWidth.value
  const onMove = (moveEvent: PointerEvent) => {
    inspectorWidth.value = Math.min(520, Math.max(290, startWidth - (moveEvent.clientX - startX)))
  }
  const onUp = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

function nudgeInspector(rawEvent: Event) {
  const event = rawEvent as KeyboardEvent
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  const delta = event.key === 'ArrowLeft' ? 16 : -16
  inspectorWidth.value = Math.min(520, Math.max(290, inspectorWidth.value + delta))
}

function patchField(id: string, patch: Partial<StudioField>) {
  emit('update', {
    ...props.page,
    fields: props.page.fields.map((field) => (field.id === id ? { ...field, ...patch } : field)),
  })
}

function handleFieldAction(action: string, fieldId: string) {
  if (action === 'select') {
    selectedId.value = fieldId
    return
  }
  const index = props.page.fields.findIndex((field) => field.id === fieldId)
  if (index < 0) return
  const fields = [...props.page.fields]
  const target = index + (action === 'move-up' ? -1 : action === 'move-down' ? 1 : 0)
  if (action === 'remove') {
    fields.splice(index, 1)
  } else if (action === 'copy') {
    const source = fields[index]
    fields.splice(index + 1, 0, {
      ...source,
      id: `${source.id}-copy-${fields.length}`,
      key: `${source.key}_copy`,
    })
  } else if (target >= 0 && target < fields.length) {
    const [moved] = fields.splice(index, 1)
    fields.splice(target, 0, moved)
  }
  emit('update', { ...props.page, fields })
}

function addField(type: string, label: string) {
  const id = `field_${Date.now().toString(36)}`
  emit('update', {
    ...props.page,
    fields: [...props.page.fields, { id, key: id, label, type, placeholder: `请输入${label}` }],
  })
  selectedId.value = id
}

function onPaletteDragStart(rawEvent: Event, type: string, label: string) {
  const event = rawEvent as DragEvent
  if (!event.dataTransfer) return
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.setData('text/plain', JSON.stringify({ type, label }))
}

function onCanvasDragOver(rawEvent: Event) {
  const event = rawEvent as DragEvent
  if (!event.dataTransfer || !event.dataTransfer.types.includes('text/plain')) return
  event.preventDefault()
  event.dataTransfer.dropEffect = 'copy'
  dragOver.value = true
}

function onCanvasDragLeave(rawEvent: Event) {
  const event = rawEvent as DragEvent
  const current = event.currentTarget as HTMLElement | null
  if (current && event.relatedTarget && current.contains(event.relatedTarget as Node)) return
  dragOver.value = false
}

function onCanvasDrop(rawEvent: Event) {
  const event = rawEvent as DragEvent
  const raw = event.dataTransfer?.getData('text/plain') ?? ''
  dragOver.value = false
  if (!raw) return
  event.preventDefault()
  try {
    const payload = JSON.parse(raw) as { type?: string; label?: string }
    if (payload.type && payload.label) addField(payload.type, payload.label)
  } catch {
    /* 非组件拖拽（例如从外部拖入文本），忽略 */
  }
}

function setSystemLabel(next: string) {
  const key = systemButton.value === 'system:submit' ? 'submitLabel' : 'cancelLabel'
  emit('update', {
    ...props.page,
    settings: {
      ...props.page.settings,
      workflowButtons: { ...props.page.settings.workflowButtons, [key]: next },
    },
  })
}

function setDataEntry(raw: string | string[]) {
  const next = Array.isArray(raw) ? raw[0] ?? '' : raw
  emit('update', {
    ...props.page,
    settings: {
      ...props.page.settings,
      dataEntry: next === 'readonly' ? 'readonly' : next === 'service' ? 'service' : 'manual',
    },
  })
}

function checkFlow() {
  const flow = props.flow
  if (!flow) return
  const issues = flow.nodes.flatMap((node) =>
    validateNode(node, flowPageRef.value).map((issue) => `${node.name}：${issue}`),
  )
  if (issues.length) {
    message.warning(`流程仍有 ${issues.length} 项待完善：${issues[0]}`)
    return
  }
  message.success('流程结构检查通过，可保存草稿后在应用发布中测试')
}

function patchNodeName(id: string, name: string) {
  emit('flow-change', (flow) => {
    const node = flow.nodes.find((item) => item.id === id)
    if (node) node.name = name
  })
}

function patchNodeActor(id: string, actor: string) {
  emit('flow-change', (flow) => {
    const node = flow.nodes.find((item) => item.id === id)
    if (node) node.actor = actor
  })
}

function flowNodeLabel(type: string): string {
  return NODE_TYPE_LABEL[type] ?? type
}

function pickDevice(key: string) {
  emit('device', key === 'mobile' ? 'mobile' : 'desktop')
}
</script>

<template>
  <div class="ct-editor">
    <div class="ct-editor-bar">
      <Button variant="text" size="small" @click="emit('back')">
        <Icon name="arrow-left" :size="14" />
        返回页面管理
      </Button>
      <span class="ct-editor-divider" />
      <strong class="ct-editor-name">{{ page.name }}</strong>
      <Tag tone="blue">{{ page.pageVersion }}</Tag>
      <div class="ct-editor-actions">
        <Button variant="text" icon="undo" aria-label="撤销" title="撤销" :disabled="!canUndo" @click="emit('undo')" />
        <Button
          variant="text"
          icon="refresh"
          aria-label="重做"
          title="重做"
          :disabled="!canRedo"
          @click="emit('redo')"
        />
        <Button variant="tertiary" size="small" @click="emit('preview')">
          <Icon name="eye" :size="14" />
          预览
        </Button>
        <Button variant="tertiary" size="small" @click="emit('save')">保存草稿</Button>
        <Button variant="primary" size="small" @click="emit('release')">应用发布</Button>
      </div>
    </div>

    <div class="ct-editor-tabs">
      <Tabs
        variant="segment"
        aria-label="页面设计方式"
        :items="modeTabs"
        :model-value="editorMode"
        @update:model-value="(next: string) => (editorMode = next === 'source' ? 'source' : 'visual')"
      />
      <Tabs
        aria-label="编辑器分区"
        :items="editorTabs"
        :model-value="editorTab"
        @update:model-value="
          (next: string) => (editorTab = next === 'flow' ? 'flow' : next === 'settings' ? 'settings' : 'form')
        "
      />
    </div>

    <PageSourceView v-if="editorMode === 'source'" :page="page" :apis="apis" @update="(next) => emit('update', next)" />

    <div v-else-if="editorTab === 'form'" class="ct-builder">
      <aside class="ct-palette" aria-label="组件库与页面大纲">
        <div class="ct-palette-tabs">
          <Tabs
            size="sm"
            aria-label="组件库与页面大纲"
            :items="paletteTabs"
            :model-value="paletteTab"
            @update:model-value="(next: string) => (paletteTab = next === 'outline' ? 'outline' : 'components')"
          />
        </div>

        <div class="ct-palette-scroll">
          <div v-if="paletteTab === 'components'" class="ct-palette-body">
            <div class="ct-palette-title">
              组件库 <span>{{ PALETTE_TOTAL }} 类组件</span>
            </div>
            <section v-for="group in PALETTE_GROUPS" :key="group.name" class="ct-palette-group">
              <h4>{{ group.name }}</h4>
              <div class="ct-palette-grid">
                <button
                  v-for="item in group.items"
                  :key="item.type"
                  type="button"
                  class="ct-palette-item"
                  draggable="true"
                  @dragstart="onPaletteDragStart($event, item.type, item.label)"
                  @click="addField(item.type, item.label)"
                >
                  <Icon :name="item.icon" :size="16" />
                  <span>{{ item.label }}</span>
                </button>
              </div>
            </section>
            <p class="ct-palette-note">
              点击或拖入组件
              <br />
              自定义操作使用“按钮”
              <br />
              流程办理按钮由系统提供
            </p>
          </div>

          <nav v-else class="ct-outline" aria-label="页面组件大纲">
            <strong>页面内容</strong>
            <small>第 1 栏</small>
            <button
              v-for="field in page.fields"
              :key="field.id"
              type="button"
              :class="{ 'is-active': selectedId === field.id }"
              @click="selectedId = field.id"
            >
              {{ field.label }}
            </button>
          </nav>
        </div>
      </aside>

      <div class="ct-builder-stage">
        <nav class="ct-breadcrumb-bar" aria-label="当前组件位置">
          <span>页面内容</span>
          <span aria-hidden="true">›</span>
          <span>第 1 栏</span>
        </nav>

        <div class="ct-device-bar">
          <span>页面画布</span>
          <Select
            aria-label="页面布局方式"
            :model-value="canvasMode"
            :options="canvasModeOptions"
            @update:model-value="(next) => (canvasMode = next === 'free' ? 'free' : 'responsive')"
          />
          <Tabs
            variant="segment"
            aria-label="画布终端"
            :items="deviceTabs"
            :model-value="device"
            @update:model-value="pickDevice"
          />
          <span class="ct-device-label">{{ device === 'desktop' ? 'PC' : '移动端' }}</span>
        </div>

        <div class="ct-canvas">
          <div
            class="ct-canvas-sheet"
            :class="{ 'is-dragover': dragOver }"
            @dragover="onCanvasDragOver"
            @dragleave="onCanvasDragLeave"
            @drop="onCanvasDrop"
          >
            <FormPaper
              :page="page"
              mode="canvas"
              :device="device"
              :selected-field="activeFieldId"
              @field-action="handleFieldAction"
            />
            <div v-if="page.type === 'workflow'" class="ct-system-actions">
              <button
                type="button"
                :class="{ 'is-selected': systemButton === 'system:cancel' }"
                @click="selectedId = 'system:cancel'"
              >
                {{ page.settings.workflowButtons.cancelLabel }}
              </button>
              <button
                type="button"
                class="is-primary"
                :class="{ 'is-selected': systemButton === 'system:submit' }"
                @click="selectedId = 'system:submit'"
              >
                {{ page.settings.workflowButtons.submitLabel }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        class="ct-inspector-resizer"
        role="separator"
        aria-label="调整属性面板宽度"
        aria-orientation="vertical"
        :aria-valuenow="inspectorWidth"
        :aria-valuemin="290"
        :aria-valuemax="520"
        tabindex="0"
        @pointerdown="startResize"
        @keydown="nudgeInspector"
      />

      <aside v-if="systemButton" class="ct-props" aria-label="流程按钮属性" :style="{ width: inspectorWidth + 'px' }">
        <div class="ct-prop-tabs">
          <Tabs
            size="sm"
            aria-label="流程按钮属性"
            :items="systemTabs"
            :model-value="systemTab"
            @update:model-value="(next: string) => (systemTab = next === 'events' ? 'events' : 'props')"
          />
        </div>
        <header class="ct-prop-head">
          <strong>{{ systemButton === 'system:submit' ? '流程提交按钮' : '取消按钮' }}</strong>
          <small>系统按钮 · <code>{{ systemButton }}</code></small>
        </header>
        <div class="ct-prop-scroll">
          <div class="ct-prop-group">
            <label v-if="systemTab === 'props'" class="ct-field">
              <span class="ct-field-label is-required">按钮文案</span>
              <Input
                :max-length="30"
                :model-value="
                  systemButton === 'system:submit'
                    ? page.settings.workflowButtons.submitLabel
                    : page.settings.workflowButtons.cancelLabel
                "
                @update:model-value="setSystemLabel"
              />
            </label>
            <p v-else class="ct-prop-note">
              {{
                systemButton === 'system:submit'
                  ? '按页面权限校验并保存，成功后发起本页默认流程。'
                  : '退出本次填写，不提交业务记录。'
              }}
              流程及办理按钮在「流程配置」中维护。
            </p>
          </div>
        </div>
      </aside>

      <PageFieldInspector
        v-else
        :field="selectedField"
        :page="page"
        :width="inspectorWidth"
        @patch="(next) => selectedField && patchField(selectedField.id, next)"
        @patch-config="
          (next) =>
            selectedField && patchField(selectedField.id, { config: { ...(selectedField.config ?? {}), ...next } })
        "
      />
    </div>

    <div v-else-if="editorTab === 'flow'" class="ct-flow-tab">
      <header>
        <h2>配置本页流程</h2>
        <p>表单提交成功后，按本页流程办理。</p>
      </header>

      <div v-if="flow" class="ct-flow-card">
        <div class="ct-flow-head">
          <strong>{{ flow.name }}</strong>
          <Tag tone="blue">{{ page.flowVersion }}</Tag>
          <Button variant="tertiary" size="small" @click="checkFlow">流程检查</Button>
        </div>
        <ol class="ct-flow-nodes">
          <li v-for="node in flow.nodes" :key="node.id">
            <span class="ct-flow-index" aria-hidden="true">
              {{ node.type === 'start' ? '起' : node.type === 'end' ? '终' : '·' }}
            </span>
            <Tag tone="purple">{{ flowNodeLabel(node.type) }}</Tag>
            <Input
              class="ct-flow-name"
              aria-label="节点名称"
              :model-value="node.name"
              @update:model-value="(next: string) => patchNodeName(node.id, next)"
            />
            <Input
              v-if="node.type !== 'start' && node.type !== 'end'"
              class="ct-flow-actor"
              aria-label="办理人"
              placeholder="办理人 / 系统按配置处理"
              :model-value="node.actor ?? ''"
              @update:model-value="(next: string) => patchNodeActor(node.id, next)"
            />
          </li>
        </ol>
        <p class="ct-prop-note">节点名称与办理人在此处登记；分支条件与完整流程编排在「流程管理」中维护。</p>
      </div>

      <p v-else class="ct-inspector-note">
        当前页面还没有默认流程。流程页面的默认流程随页面一起创建，可在「流程管理」中查看。
      </p>
    </div>

    <PageSettingsPanel
      v-else
      :value="page.settings"
      @save="emit('save')"
      @change="(patch) => emit('update', { ...page, settings: { ...page.settings, ...patch } })"
    >
      <template v-if="page.type === 'form'" #basic-extra>
        <label class="ct-field">
          <span class="ct-field-label">PC 默认布局</span>
          <Select aria-label="PC 默认布局" default-value="two" :options="pcLayoutOptions" />
          <small>用于未放入布局组件的内容；布局组件按自身分栏，移动端默认纵向排列。</small>
        </label>
        <label class="ct-field">
          <span class="ct-field-label">页面用途</span>
          <Select
            aria-label="页面用途"
            :model-value="page.settings.dataEntry"
            :options="dataEntryOptions"
            @update:model-value="setDataEntry"
          />
          <small>仅查询页面与服务生成页面不开放人工新增、编辑和删除；业务按钮仍按各自事件授权。</small>
        </label>
      </template>
    </PageSettingsPanel>
  </div>
</template>

<style scoped>
.ct-editor {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding-top: var(--space-2);
}

.ct-editor-bar {
  display: flex;
  align-items: center;
  flex: none;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-5);
  border-bottom: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.ct-editor-divider {
  height: 16px;
  border-left: 1px solid var(--color-border-2);
}

.ct-editor-name {
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-editor-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-left: auto;
}

.ct-editor-tabs {
  display: flex;
  align-items: center;
  flex: none;
  gap: var(--space-4);
  padding: var(--space-2) var(--space-5);
  border-bottom: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.ct-builder {
  display: flex;
  flex: 1;
  min-height: 0;
  margin-top: 0;
}

.ct-palette {
  display: flex;
  flex-direction: column;
  width: 268px;
  flex: none;
  overflow: hidden;
  border-right: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.ct-palette-tabs {
  display: flex;
  align-items: stretch;
  flex: 0 0 auto;
  padding: var(--space-2) var(--space-3) 0;
  background: var(--color-bg-white);
}

.ct-palette-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}

.ct-palette-body {
  padding: var(--space-3) var(--space-4) var(--space-4);
}

.ct-palette-title {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: var(--space-2);
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-semibold);
}

.ct-palette-title span {
  color: var(--color-text-3);
  font-weight: var(--font-weight-regular);
}

.ct-palette-group + .ct-palette-group {
  margin-top: var(--space-4);
}

.ct-palette-group h4 {
  margin: 0 0 var(--space-2);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-medium);
}

.ct-palette-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
}

.ct-palette-item {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2);
  overflow: hidden;
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-md);
  background: var(--color-bg-white);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}

.ct-palette-item span {
  overflow: hidden;
  text-overflow: ellipsis;
}

.ct-palette-item:hover {
  border-color: var(--color-primary-border);
  color: var(--color-primary-text);
}

.ct-palette-note {
  margin: var(--space-4) 0 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-outline {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-4);
}

.ct-outline strong {
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
}

.ct-outline small {
  margin-bottom: var(--space-1);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-outline button {
  height: 30px;
  padding: 0 var(--space-2);
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  text-align: left;
  cursor: pointer;
}

.ct-outline button:hover {
  background: var(--color-fill-1);
}

.ct-outline button.is-active {
  background: var(--color-primary-bg-subtle);
  color: var(--color-primary-text);
}

.ct-builder-stage {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  background: var(--color-fill-1);
}

.ct-breadcrumb-bar {
  display: flex;
  align-items: center;
  flex: none;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-5);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  background: var(--color-bg-white);
}

.ct-device-bar {
  display: flex;
  align-items: center;
  flex: none;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-5);
  border-bottom: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.ct-device-label {
  color: var(--color-text-3);
}

.ct-canvas {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  min-height: 0;
  padding: var(--space-6) var(--space-5);
  overflow: auto;
}

.ct-canvas-sheet {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  width: 100%;
  max-width: 680px;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
  box-shadow: var(--shadow-sm);
}

.ct-canvas-sheet.is-dragover {
  box-shadow: 0 0 0 2px var(--color-primary-border), var(--shadow-sm);
}

.ct-system-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-6);
  border-top: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.ct-system-actions button {
  min-width: 96px;
  height: 32px;
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border-2);
  border-radius: var(--radius-md);
  background: var(--color-bg-white);
  color: var(--color-text-2);
  font-size: var(--font-size-body);
  cursor: pointer;
}

.ct-system-actions button.is-primary {
  border-color: var(--color-primary-solid);
  background: var(--color-primary-solid);
  color: var(--color-bg-white);
}

.ct-system-actions button.is-selected {
  border-color: var(--color-primary-solid);
  box-shadow: 0 0 0 2px var(--color-primary-bg-selected);
}

.ct-inspector-resizer {
  position: relative;
  flex: none;
  width: 8px;
  margin-left: calc(var(--space-1) * -1);
  background: transparent;
  cursor: col-resize;
}

.ct-inspector-resizer::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 3px;
  width: 2px;
  border-radius: var(--radius-sm);
  background: transparent;
  transition: background-color 0.16s ease;
}

.ct-inspector-resizer:hover::after,
.ct-inspector-resizer:focus-visible::after {
  background: var(--color-primary-border);
}

.ct-inspector-resizer:focus-visible {
  outline: none;
}

.ct-props {
  display: flex;
  flex-direction: column;
  width: 320px;
  min-width: 290px;
  max-width: 520px;
  flex: none;
  overflow: hidden;
  border-left: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.ct-prop-tabs {
  display: flex;
  align-items: center;
  flex: none;
  padding: var(--space-2) var(--space-3);
  border-bottom: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.ct-prop-head {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-4) var(--space-2);
}

.ct-prop-head strong {
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-prop-head small {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.ct-prop-head code {
  font-family: var(--font-family-mono);
}

.ct-prop-scroll {
  flex: 1 1 auto;
  min-height: 0;
  padding: var(--space-2) var(--space-4) var(--space-4);
  overflow: auto;
}

.ct-prop-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.ct-prop-note {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.ct-field-label {
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}

.ct-field-label.is-required::after {
  content: '*';
  margin-left: var(--space-1);
  color: var(--color-danger-solid);
}

.ct-field small {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.ct-flow-tab {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-4);
  min-height: 0;
  padding: var(--space-6) var(--space-8);
  overflow: auto;
}

.ct-flow-tab header h2 {
  margin: 0 0 var(--space-1);
  color: var(--color-text-1);
  font-size: var(--font-size-title-2);
  font-weight: var(--font-weight-semibold);
}

.ct-flow-tab header p {
  margin: 0;
  color: var(--color-text-2);
  font-size: var(--font-size-body);
}

.ct-flow-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  max-width: 720px;
  padding: var(--space-5);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-lg);
  background: var(--color-bg-white);
}

.ct-flow-head {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.ct-flow-head strong {
  color: var(--color-text-1);
  font-size: var(--font-size-body);
  font-weight: var(--font-weight-semibold);
}

.ct-flow-head > :last-child {
  margin-left: auto;
}

.ct-flow-nodes {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.ct-flow-nodes li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-md);
  background: var(--color-fill-1);
}

.ct-flow-index {
  display: inline-grid;
  place-items: center;
  width: 20px;
  height: 20px;
  flex: none;
  border-radius: 50%;
  background: var(--color-primary-bg-subtle);
  color: var(--color-primary-text);
  font-size: var(--font-size-caption);
}

.ct-flow-name {
  flex: 1 1 auto;
  min-width: 0;
}

.ct-flow-actor {
  flex: 0 1 220px;
  min-width: 0;
}

.ct-inspector-note {
  margin: 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

/* 容器已自己画通栏线，页签自身的下边框必须关掉，否则两条线叠成一深一浅 */
.ct-editor-tabs :deep(.tabs) {
  border-bottom: 0;
}
</style>
