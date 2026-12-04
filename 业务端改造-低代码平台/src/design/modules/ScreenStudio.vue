<script setup lang="ts">
/**
 * 大屏设计工作区（独立整屏，对应 React `pages/design/ScreenStudio.tsx`）。
 *
 * 结构照原型「页面设计 → 大屏设计」：编辑器头 → 中间页签 → 三栏（左 248 / 中画布 / 右可拖宽）→ 弹窗。
 * 这一层只负责「状态与编排」：文档、选中、缩放、撤销栈、弹窗；
 * 具体渲染分别交给 ScreenCanvas / ScreenPalette（组件库 + 页面大纲）/ ScreenBindings / ScreenInspector。
 *
 * 本轮不做的入口（整屏预览、移动端预览、分享入口）保留按钮并明确提示，不假装可用。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { CSSProperties } from 'vue'
import { Button, Checkbox, DataTable, Drawer, Icon, Input, Modal, Select, Slider, Tabs, Textarea, buttonClass, message } from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import ScreenBindings from '../screen/ScreenBindings.vue'
import ScreenCanvas from '../screen/ScreenCanvas.vue'
import ScreenChecks from '../screen/ScreenChecks.vue'
import ScreenColorField from '../screen/ScreenColorField.vue'
import ScreenInspector from '../screen/ScreenInspector.vue'
import ScreenPalette from '../screen/ScreenPalette.vue'
import PageSettingsPanel from './PageSettingsPanel.vue'
import { EMPTY_FILTERS, SCREEN_ASSETS, type ScreenFilters } from '../data/screen/screenAssets'
import {
  DEFAULT_SCREEN_PAGE_SETTINGS,
  SCREEN_REGISTRY,
  SCREEN_THEMES,
  applyScreenTheme,
  screenComponent,
  screenId,
  screenTemplate,
  screenThemeOf,
  validateScreen,
  type ScreenBinding,
  type ScreenComponent,
  type ScreenComponentType,
  type ScreenDoc,
  type ScreenPage,
  type ScreenParam,
  type ScreenTemplateKey,
} from '../data/screen/screenData'
import type { ProtoApp } from '../data/data'

type ModalKind = '' | 'canvas' | 'binding' | 'bindings' | 'checks' | 'templates' | 'layers' | 'params' | 'ai' | 'share'

/** 右栏拖拽区间：与表单设计器的属性面板一致 */
const INSPECTOR_MIN = 290
const INSPECTOR_MAX = 520
/** 与 `.sc-workspace` 的网格常量保持一致：左栏 248 + 画布最小 320 */
const PALETTE_WIDTH = 248
const STAGE_MIN_WIDTH = 320

/** 缩放档位；「适应宽度」算出的值如果不在档位里会临时补一项 */
const SCREEN_ZOOMS = [0.15, 0.25, 0.35, 0.42, 0.5, 0.65, 0.8, 1]

/** 模板 / AI 的候选：只描述将要发生的变化，采纳前不写文档 */
interface StudioCandidate {
  mode: 'template' | 'ops'
  notes: string[]
  pages?: number
  components?: number
  /** mode==='ops' 时逐条列出将改动的组件 */
  ops?: { id: string; title: string; change: string }[]
}

/** 页面参数编辑行：uid 只用于表格行标识，不写进文档 */
type ParamDraft = ScreenParam & { uid: string }

/** 文档永远至少有 1 页；读不到时给一个不落盘的占位页，避免各处反复判空 */
const BLANK_PAGE: ScreenPage = { id: '', name: '', components: [] }

const props = defineProps<{ app: ProtoApp; doc: ScreenDoc }>()
const emit = defineEmits<{ dirty: []; back: []; save: []; release: [] }>()

const doc = computed(() => props.doc)

const pageId = ref(props.doc.homePageId || props.doc.pages[0]?.id || '')
const selection = ref<string[]>([])
/** 中间页签：大屏设计 / 页面设置（原型 editor-tabs） */
const editorTab = ref<'form' | 'settings'>('form')
/** 右栏宽度可拖拽（290–520），与表单设计器同口径；默认 360 */
const inspectorWidth = ref(360)
const workspaceRef = ref<HTMLDivElement | null>(null)
const stageRef = ref<HTMLDivElement | null>(null)

const scale = ref(0.42)
const history = ref<string[]>([])
const future = ref<string[]>([])
const modal = ref<ModalKind>('')

const bindingDraft = ref<ScreenBinding | null>(null)
/** 静态示例数据的记录数组（JSON 文本，保存时解析） */
const bindingRows = ref('[]')
const filters = ref<ScreenFilters>({ ...EMPTY_FILTERS })

const templatePick = ref<ScreenTemplateKey>('county')
const templateCandidate = ref<StudioCandidate | null>(null)
const aiPrompt = ref('')
const aiOnlySelected = ref(false)
const aiError = ref('')
const aiCandidate = ref<StudioCandidate | null>(null)

const paramDraft = ref<ParamDraft[]>([])
const paramError = ref('')

const page = computed<ScreenPage>(
  () => props.doc.pages.find((item) => item.id === pageId.value) ?? props.doc.pages[0] ?? BLANK_PAGE,
)
const selected = computed(() => page.value.components.filter((component) => selection.value.includes(component.id)))
const selectedOne = computed(() => (selected.value.length === 1 ? selected.value[0] : null))
const preset = computed(() => screenThemeOf(props.doc.theme?.key))
const palette = computed(() => props.doc.theme?.palette ?? preset.value.palette)
/** 大屏页面的页面级设置：与表单共用同一套字段，缺省补默认值 */
const pageSettings = computed(() => ({ ...DEFAULT_SCREEN_PAGE_SETTINGS, ...(page.value.settings ?? {}) }))
const checks = computed(() => validateScreen(props.doc))

const layerOrder = computed(() => [...page.value.components].sort((a, b) => b.z - a.z))

/**
 * 右栏上限要跟着窗口让位：画布列最小 320px，左栏固定 248px，
 * 窗口窄时若还放到 520 会把右栏顶出容器被裁掉。
 */
function clampInspector(next: number) {
  const available = workspaceRef.value?.getBoundingClientRect().width ?? 0
  const max = available
    ? Math.min(INSPECTOR_MAX, Math.max(INSPECTOR_MIN, available - PALETTE_WIDTH - STAGE_MIN_WIDTH))
    : INSPECTOR_MAX
  return Math.min(max, Math.max(INSPECTOR_MIN, next))
}

/** 任何写操作都先压撤销栈；文档对象在父级，原地合并以保住引用 */
function commit(next: ScreenDoc, remember = true) {
  if (remember) {
    history.value = [...history.value.slice(-59), JSON.stringify(props.doc)]
    future.value = []
  }
  Object.assign(props.doc, { ...next, revision: (next.revision || 0) + 1 })
  emit('dirty')
}

function applySnapshot(text: string) {
  Object.assign(props.doc, JSON.parse(text) as ScreenDoc)
  emit('dirty')
}

function patchComponent(id: string, patch: Partial<ScreenComponent>) {
  const current = page.value
  if (!current.id) return
  commit({
    ...props.doc,
    pages: props.doc.pages.map((item) =>
      item.id === current.id
        ? {
            ...item,
            components: item.components.map((component) => (component.id === id ? { ...component, ...patch } : component)),
          }
        : item,
    ),
  })
}

function patchSelected(patch: Partial<ScreenComponent>) {
  if (!selectedOne.value) return
  patchComponent(selectedOne.value.id, patch)
}

/** 绑定的来源 / 刷新 / 查询参数都在右栏改，改完立即落到文档，不重开弹窗 */
function patchBinding(id: string, patch: Partial<ScreenBinding>) {
  commit({ ...props.doc, bindings: props.doc.bindings.map((item) => (item.id === id ? { ...item, ...patch } : item)) })
}

function fit() {
  const el = stageRef.value
  if (!el) return
  const next = Math.min(1, Math.max(0.15, (el.clientWidth - 50) / props.doc.canvas.width))
  scale.value = Number(next.toFixed(2))
}

watch(
  () => props.doc.canvas.width,
  () => fit(),
  { immediate: true },
)

function addComponent(type: ScreenComponentType, at?: { x: number; y: number }) {
  const current = page.value
  if (!current.id) return
  const item = screenComponent(type, undefined, undefined, preset.value)
  const clamp = (value: number, max: number) => Math.max(0, Math.min(value, Math.max(0, max)))
  item.x = clamp(at?.x ?? Math.round((props.doc.canvas.width - item.w) / 2), props.doc.canvas.width - item.w)
  item.y = clamp(at?.y ?? Math.round((props.doc.canvas.height - item.h) / 3), props.doc.canvas.height - item.h)
  item.z = Math.max(0, ...current.components.map((component) => component.z)) + 1
  commit({
    ...props.doc,
    pages: props.doc.pages.map((item2) =>
      item2.id === current.id ? { ...item2, components: [...item2.components, item] } : item2,
    ),
  })
  selection.value = [item.id]
}

function removeSelection() {
  const current = page.value
  if (!current.id || !selection.value.length) return
  commit({
    ...props.doc,
    pages: props.doc.pages.map((item) =>
      item.id === current.id
        ? { ...item, components: item.components.filter((component) => !selection.value.includes(component.id)) }
        : item,
    ),
  })
  selection.value = []
}

function duplicateSelection() {
  const current = page.value
  if (!current.id || !selected.value.length) return
  const copies = selected.value.map((component, index) => ({
    ...component,
    id: screenId('cmp'),
    x: component.x + 20 + index * 4,
    y: component.y + 20 + index * 4,
    title: `${component.title} 副本`,
  }))
  commit({
    ...props.doc,
    pages: props.doc.pages.map((item) =>
      item.id === current.id ? { ...item, components: [...item.components, ...copies] } : item,
    ),
  })
  selection.value = copies.map((item) => item.id)
}

function align(kind: 'x' | 'y' | 'space') {
  const current = page.value
  if (!current.id || selected.value.length < 2) return
  const list = selected.value
  const minX = Math.min(...list.map((item) => item.x))
  const minY = Math.min(...list.map((item) => item.y))
  const sorted = [...list].sort((a, b) => a.x - b.x)
  const gap = 32
  const patches = new Map<string, Partial<ScreenComponent>>()
  sorted.forEach((component, index) => {
    if (kind === 'x') patches.set(component.id, { x: minX })
    else if (kind === 'y') patches.set(component.id, { y: minY })
    else {
      const cursor = sorted.slice(0, index).reduce((sum, item, i) => sum + item.w + (i ? gap : 0), sorted[0].x)
      patches.set(component.id, { x: index === 0 ? sorted[0].x : cursor + gap })
    }
  })
  commit({
    ...props.doc,
    pages: props.doc.pages.map((item) =>
      item.id === current.id
        ? {
            ...item,
            components: item.components.map((component) => ({ ...component, ...(patches.get(component.id) ?? {}) })),
          }
        : item,
    ),
  })
}

function undo() {
  const last = history.value[history.value.length - 1]
  if (!last) return
  future.value = [...future.value, JSON.stringify(props.doc)]
  history.value = history.value.slice(0, -1)
  applySnapshot(last)
  selection.value = []
}

function redo() {
  const next = future.value[future.value.length - 1]
  if (!next) return
  history.value = [...history.value, JSON.stringify(props.doc)]
  future.value = future.value.slice(0, -1)
  applySnapshot(next)
  selection.value = []
}

function resetThemeStyle() {
  if (!selectedOne.value) return
  const theme = screenThemeOf(props.doc.theme?.key)
  patchComponent(selectedOne.value.id, { ...theme.component })
  message.success('已恢复当前主题的组件样式')
}

function addPage() {
  const nextPage = { id: screenId('screen-page'), name: `页面 ${props.doc.pages.length + 1}`, components: [] }
  commit({ ...props.doc, pages: [...props.doc.pages, nextPage] })
  pageId.value = nextPage.id
  selection.value = []
}

function deletePage(id = page.value.id) {
  if (props.doc.pages.length <= 1) {
    message.warning('至少保留一张大屏页')
    return
  }
  const rest = props.doc.pages.filter((item) => item.id !== id)
  commit({ ...props.doc, pages: rest, homePageId: props.doc.homePageId === id ? rest[0].id : props.doc.homePageId })
  if (pageId.value === id) pageId.value = rest[0].id
  selection.value = []
}

function patchCanvas(patch: Partial<ScreenDoc['canvas']>) {
  commit({ ...props.doc, canvas: { ...props.doc.canvas, ...patch } })
}

/** 背景图先转 data URL 再落文档，避免依赖上传服务 */
function uploadBackground(file: File | undefined) {
  if (!file) return
  if (file.size > 2 * 1024 * 1024) {
    message.warning('背景图片不能超过 2MB')
    return
  }
  const reader = new FileReader()
  reader.onload = () => patchCanvas({ backgroundImage: String(reader.result ?? '') })
  reader.onerror = () => message.warning('背景图片读取失败，已保留原背景')
  reader.readAsDataURL(file)
}

/** 组件树里的上移/下移：按当前显示顺序换位，并把整页 z 重排成连续层级 */
function moveLayer(id: string, direction: 1 | -1) {
  const current = page.value
  if (!current.id) return
  const list = [...layerOrder.value]
  const from = list.findIndex((item) => item.id === id)
  const to = from - direction
  if (from < 0 || to < 0 || to >= list.length) return
  const next = list.slice()
  const moved = next.splice(from, 1)[0]
  next.splice(to, 0, moved)
  const zOf = new Map(next.map((item, index) => [item.id, next.length - index]))
  commit({
    ...props.doc,
    pages: props.doc.pages.map((item) =>
      item.id === current.id
        ? {
            ...item,
            components: item.components.map((component) => ({ ...component, z: zOf.get(component.id) ?? component.z })),
          }
        : item,
    ),
  })
}

function setParams(params: ScreenParam[]) {
  commit({ ...props.doc, params })
}

function openParams() {
  paramDraft.value = (props.doc.params ?? []).map((item) => ({ ...item, uid: screenId('param') }))
  paramError.value = ''
  modal.value = 'params'
}

function patchParamDraft(index: number, patch: Partial<ScreenParam>) {
  paramError.value = ''
  paramDraft.value = paramDraft.value.map((item, i) => (i === index ? { ...item, ...patch } : item))
}

function addParam() {
  paramError.value = ''
  paramDraft.value = [...paramDraft.value, { uid: screenId('param'), key: '', label: '', type: 'string', required: false }]
}

function saveParams() {
  const rows = paramDraft.value.filter((item) => item.key.trim())
  if (rows.length !== paramDraft.value.length) {
    paramError.value = '参数标识不能为空'
    return
  }
  setParams(rows.map(({ uid: _uid, ...rest }) => rest))
  modal.value = ''
  message.success('参数声明已保存')
}

function openBinding(binding: ScreenBinding | null) {
  const draft: ScreenBinding = binding ?? {
    id: screenId('bind'),
    name: '',
    kind: 'metric',
    sourceId: '',
    version: 'demo.1',
    refresh: 0,
    responsePath: 'items',
    filters: [],
  }
  bindingDraft.value = draft
  bindingRows.value = JSON.stringify(binding?.rows ?? [], null, 2)
  modal.value = 'binding'
}

function saveBinding() {
  const draft = bindingDraft.value
  if (!draft) return
  if (!draft.name.trim()) {
    message.warning('请填写绑定名称')
    return
  }
  if (draft.kind === 'json') {
    try {
      const rows = JSON.parse(bindingRows.value || '[]')
      if (!Array.isArray(rows)) throw new Error('需要对象数组')
      draft.rows = rows as Record<string, unknown>[]
    } catch (error) {
      message.warning(`记录数组需为 JSON 对象数组：${(error as Error).message}`)
      return
    }
  } else if (!draft.sourceId) {
    message.warning('请选择数据来源')
    return
  }
  const exists = props.doc.bindings.some((item) => item.id === draft.id)
  commit({
    ...props.doc,
    bindings: exists
      ? props.doc.bindings.map((item) => (item.id === draft.id ? draft : item))
      : [...props.doc.bindings, draft],
  })
  modal.value = ''
  message.success(exists ? '绑定已更新' : '绑定已创建')
}

function removeBinding(binding: ScreenBinding) {
  commit({
    ...props.doc,
    bindings: props.doc.bindings.filter((item) => item.id !== binding.id),
    pages: props.doc.pages.map((item) => ({
      ...item,
      components: item.components.map((component) =>
        component.bindingId === binding.id ? { ...component, bindingId: '' } : component,
      ),
    })),
  })
  modal.value = ''
  message.success('绑定已删除，引用它的组件已回到「待绑定」')
}

function applyTemplate(kind: ScreenTemplateKey) {
  const next = screenTemplate(kind, props.doc.pages[0]?.name || '交通安全运行总览')
  commit({ ...next, canvas: { ...next.canvas, width: props.doc.canvas.width, height: props.doc.canvas.height } })
  pageId.value = next.homePageId
  selection.value = []
  modal.value = ''
  templateCandidate.value = null
  message.success('模板已套用（会替换当前大屏页面与组件）')
}

/** 模板候选：只统计会生成多少页多少组件，采纳才写文档 */
function previewTemplate() {
  const next = screenTemplate(templatePick.value, page.value.name || '交通安全运行总览')
  templateCandidate.value = {
    mode: 'template',
    pages: next.pages.length,
    components: next.pages.reduce((sum, item) => sum + item.components.length, 0),
    notes: ['替换当前大屏页面的组件；候选中的其他页面追加到应用，不修改现有其他页面与发布版本。未调用模型。'],
  }
}

/** 导出保留组件与画布，剥掉绑定、组合与素材引用 */
function exportStructure() {
  const current = page.value
  if (!current.id) return
  const structure = {
    schema: 'jtb-screen-structure-1',
    name: current.name,
    canvas: props.doc.canvas,
    components: current.components.map((component) => ({ ...component, bindingId: '', groupId: '' })),
  }
  const blob = new Blob([JSON.stringify(structure, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${current.name}-结构模板.json`
  link.click()
  URL.revokeObjectURL(url)
  message.success('已导出本页结构，不含数据来源、权限与素材')
}

async function importStructure(file: File | undefined) {
  const current = page.value
  if (!file || !current.id) return
  try {
    if (file.size > 2 * 1024 * 1024) throw new Error('结构模板不能超过 2MB')
    const parsed = JSON.parse(await file.text()) as {
      schema?: string
      canvas?: ScreenDoc['canvas']
      components?: ScreenComponent[]
    }
    if (parsed.schema !== 'jtb-screen-structure-1' || !Array.isArray(parsed.components)) {
      throw new Error('请选择本设计器导出的结构模板')
    }
    const components = parsed.components.map((component) => ({
      ...component,
      id: screenId('cmp'),
      bindingId: '',
      groupId: '',
    }))
    commit({
      ...props.doc,
      canvas: parsed.canvas ? { ...props.doc.canvas, ...parsed.canvas } : props.doc.canvas,
      pages: props.doc.pages.map((item) => (item.id === current.id ? { ...item, components } : item)),
    })
    selection.value = []
    modal.value = ''
    message.success(`已导入 ${components.length} 个组件，请重新绑定数据来源`)
  } catch (error) {
    message.warning((error as Error).message)
  }
}

/** 演示环境没有模型服务：不伪造模型结果，直接告知改走模板建议 */
function aiGenerate() {
  aiCandidate.value = null
  if (!aiPrompt.value.trim()) {
    aiError.value = '请填写页面需求或修改要求'
    return
  }
  aiError.value = '当前演示环境未接入模型服务；请用「查看模板建议」生成候选，再采纳到草稿。'
}

function aiSuggest() {
  aiError.value = ''
  if (aiOnlySelected.value && selectedOne.value) {
    const theme = screenThemeOf(props.doc.theme?.key)
    aiCandidate.value = {
      mode: 'ops',
      notes: ['模板建议，仅调整选中组件的样式，未调用模型。'],
      ops: [{ id: selectedOne.value.id, title: selectedOne.value.title, change: `恢复「${theme.name}」主题样式` }],
    }
    return
  }
  const next = screenTemplate(templatePick.value, page.value.name || '交通安全运行总览')
  aiCandidate.value = {
    mode: 'template',
    pages: next.pages.length,
    components: next.pages.reduce((sum, item) => sum + item.components.length, 0),
    notes: ['替换当前大屏页面的组件；候选中的其他页面追加到应用，不修改现有其他页面与发布版本。未调用模型。'],
  }
}

function adoptAiCandidate() {
  const candidate = aiCandidate.value
  if (!candidate) return
  if (candidate.mode === 'ops') {
    if (!selectedOne.value) return
    resetThemeStyle()
    aiCandidate.value = null
    modal.value = ''
    return
  }
  applyTemplate(templatePick.value)
  aiCandidate.value = null
}

function placeholder(label: string) {
  message.info(`${label}将在下一轮还原；本轮交付设计器与组件`)
}

/* ---------------- 弹窗开合（Modal 走 v-model:open，关闭时清掉对应的临时态） ---------------- */

function closeModal(kind: ModalKind) {
  if (modal.value !== kind) return
  modal.value = ''
  if (kind === 'ai') {
    aiCandidate.value = null
    aiError.value = ''
  }
}

function modalModel(kind: ModalKind) {
  return computed({
    get: () => modal.value === kind,
    set: (open: boolean) => {
      if (!open) closeModal(kind)
    },
  })
}

const canvasModal = modalModel('canvas')
const bindingModal = modalModel('binding')
const bindingsModal = modalModel('bindings')
const checksModal = modalModel('checks')
const templatesModal = modalModel('templates')
const layersModal = modalModel('layers')
const paramsModal = modalModel('params')
const aiModal = modalModel('ai')
const shareModal = modalModel('share')

function pickEditorTab(key: string) {
  editorTab.value = key === 'settings' ? 'settings' : 'form'
}

function pickPage(value: string | string[]) {
  pageId.value = String(Array.isArray(value) ? (value[0] ?? '') : value)
  selection.value = []
}

/** 应用发布：先跑发布前检查，有阻断就打开检查结果，不静默发布 */
function publish() {
  if (checks.value.errors.length) {
    modal.value = 'checks'
    message.warning(`有 ${checks.value.errors.length} 项阻断需先处理`)
    return
  }
  emit('release')
}

/* ---------------- 右栏宽度拖拽（原型 290–520px，与表单设计器同一套手感） ---------------- */

function startResize(event: PointerEvent) {
  event.preventDefault()
  const startX = event.clientX
  const startWidth = inspectorWidth.value
  const onMove = (moveEvent: PointerEvent) => {
    inspectorWidth.value = clampInspector(startWidth - (moveEvent.clientX - startX))
  }
  const onUp = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

function nudgeInspector(event: KeyboardEvent) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  const delta = event.key === 'ArrowLeft' ? 16 : -16
  inspectorWidth.value = clampInspector(inspectorWidth.value + delta)
}

/* ---------------- 键盘：撤销 / 重做 / 微调 / 复制 / 删除 ---------------- */

function onKeydown(event: KeyboardEvent) {
  if (modal.value) return
  const target = event.target as HTMLElement | null
  if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
  const meta = event.ctrlKey || event.metaKey
  if (meta && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    if (event.shiftKey) redo()
    else undo()
    return
  }
  if (meta && event.key.toLowerCase() === 'd') {
    event.preventDefault()
    duplicateSelection()
    return
  }
  if (event.key === 'Delete' || event.key === 'Backspace') {
    if (!selectedOne.value) return
    event.preventDefault()
    removeSelection()
    return
  }
  const one = selectedOne.value
  if (!one) return
  const step = event.shiftKey ? 10 : 1
  const map: Record<string, Partial<ScreenComponent>> = {
    ArrowLeft: { x: Math.max(0, one.x - step) },
    ArrowRight: { x: one.x + step },
    ArrowUp: { y: Math.max(0, one.y - step) },
    ArrowDown: { y: one.y + step },
  }
  const patch = map[event.key]
  if (patch) {
    event.preventDefault()
    patchComponent(one.id, patch)
  }
}

function onWindowResize() {
  inspectorWidth.value = clampInspector(inspectorWidth.value)
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', onWindowResize)
  inspectorWidth.value = clampInspector(inspectorWidth.value)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', onWindowResize)
})

/* ---------------- 字段清单 ---------------- */

function screenTypeLabel(type: string) {
  return SCREEN_REGISTRY.find((item) => item.type === type)?.name ?? '组件'
}

const workspaceStyle = computed(
  () => ({ '--sc-inspector-w': `${inspectorWidth.value}px` }) as CSSProperties,
)

const pageOptions = computed(() =>
  props.doc.pages.map((item) => ({
    label: `${item.name}${props.doc.homePageId === item.id ? ' · 首页' : ''}`,
    value: item.id,
  })),
)

const zoomOptions = computed(() =>
  [...new Set([...SCREEN_ZOOMS, scale.value])].sort((a, b) => a - b).map((item) => ({ label: `${Math.round(item * 100)}%`, value: String(item) })),
)

const brandOptions = computed(() => [
  { label: '保留自定义样式', value: '' },
  ...SCREEN_THEMES.map((item) => ({ label: item.name, value: item.key })),
])

const sourceOptions = computed(() => [
  { label: '请选择来源', value: '' },
  ...SCREEN_ASSETS.filter((item) =>
    bindingDraft.value?.kind === 'api' ? item.kind === 'api' : item.kind !== 'api',
  ).map((item) => ({
    label: `${item.name} · ${item.kind === 'metric' ? '指标数据' : item.kind === 'api' ? 'API' : '标准数据'}`,
    value: item.id,
  })),
])

const PARAM_COLUMNS: DataColumn[] = [
  { key: 'key', title: '标识', width: 150 },
  { key: 'label', title: '名称', width: 140 },
  { key: 'type', title: '类型', width: 110 },
  { key: 'required', title: '必填', width: 64, align: 'center' },
  { key: 'defaultValue', title: '默认值（JSON）', width: 160 },
  { key: 'flow', title: '流程快照', width: 90, align: 'center' },
  { key: 'allowUrl', title: '允许网址传入', width: 110, align: 'center' },
  { key: 'actions', title: '操作', width: 72 },
]

const PARAM_TYPES = [
  { label: 'string', value: 'string' },
  { label: 'number', value: 'number' },
  { label: 'boolean', value: 'boolean' },
  { label: 'array', value: 'array' },
  { label: 'object', value: 'object' },
]

const THEME_PICK_OPTIONS = [
  { label: '区县监管', value: 'county' },
  { label: '企业安全', value: 'enterprise' },
  { label: '纯样式模板', value: 'style' },
]

function setTheme(value: string | string[]) {
  const key = String(Array.isArray(value) ? (value[0] ?? '') : value)
  if (!key) {
    message.info('已保留当前自定义样式，不套用主题')
    return
  }
  commit(applyScreenTheme(props.doc, key))
}

function setTemplatePick(value: string | string[]) {
  templatePick.value = String(Array.isArray(value) ? (value[0] ?? 'county') : value) as ScreenTemplateKey
  templateCandidate.value = null
}

function setBindingSource(value: string | string[]) {
  const sourceId = String(Array.isArray(value) ? (value[0] ?? '') : value)
  if (!bindingDraft.value) return
  const asset = SCREEN_ASSETS.find((item) => item.id === sourceId)
  bindingDraft.value = { ...bindingDraft.value, sourceId, filters: asset?.filters ?? [] }
}

function setBindingKind(value: string | string[]) {
  const kind = String(Array.isArray(value) ? (value[0] ?? '') : value) as ScreenBinding['kind']
  if (!bindingDraft.value) return
  bindingDraft.value = { ...bindingDraft.value, kind, sourceId: '' }
}

function toggleScope(id: string, next: boolean) {
  commit({
    ...props.doc,
    scope: next ? [...props.doc.scope, id] : props.doc.scope.filter((item) => item !== id),
  })
}

function setDraftName(value: string) {
  if (!bindingDraft.value) return
  bindingDraft.value = { ...bindingDraft.value, name: value }
}

function setDraftRefresh(value: string) {
  if (!bindingDraft.value) return
  bindingDraft.value = { ...bindingDraft.value, refresh: Number(value) || 0 }
}

function deleteDraft() {
  if (bindingDraft.value) removeBinding(bindingDraft.value)
}

function draftExists() {
  return Boolean(bindingDraft.value && props.doc.bindings.some((item) => item.id === bindingDraft.value?.id))
}

function updatePageSettings(part: Partial<typeof pageSettings.value>) {
  const current = page.value
  commit({
    ...props.doc,
    pages: props.doc.pages.map((item) =>
      item.id === current.id ? { ...item, settings: { ...pageSettings.value, ...part } } : item,
    ),
  })
}

function handleImport(event: Event) {
  const input = event.target as HTMLInputElement
  void importStructure(input.files?.[0])
  input.value = ''
}

function handleBackground(event: Event) {
  const input = event.target as HTMLInputElement
  uploadBackground(input.files?.[0])
  input.value = ''
}
</script>

<template>
  <div class="sc-studio">
    <div class="sc-editor-bar">
      <Button variant="text" size="small" icon="arrow-left" @click="emit('back')">返回页面管理</Button>
      <span class="sc-editor-divider" aria-hidden="true" />
      <Select aria-label="大屏页面" :model-value="pageId" :options="pageOptions" @update:model-value="pickPage" />
      <span class="sc-tag">草稿</span>
      <div class="sc-editor-actions">
        <Button variant="tertiary" size="small" shape="circle" icon="arrow-back-up" aria-label="撤销" :disabled="!history.length" @click="undo" />
        <Button variant="tertiary" size="small" shape="circle" icon="arrow-forward-up" aria-label="重做" :disabled="!future.length" @click="redo" />
        <Button variant="tertiary" size="small" icon="eye" @click="placeholder('整屏预览')">预览</Button>
        <Button variant="tertiary" size="small" icon="device-floppy" @click="emit('save')">保存草稿</Button>
        <Button variant="primary" size="small" @click="publish">应用发布</Button>
      </div>
    </div>

    <div class="sc-editor-tabs">
      <div class="sc-mode-switch" aria-label="页面设计方式">
        <button type="button" class="is-active" title="组件视图" aria-label="组件视图" aria-pressed="true">
          <Icon name="layout-grid" :size="14" />
        </button>
        <button type="button" title="源码视图（下一轮还原）" aria-label="源码视图" disabled>
          <Icon name="code" :size="14" />
        </button>
      </div>
      <Tabs
        aria-label="编辑器分区"
        :model-value="editorTab"
        :items="[
          { key: 'form', label: '大屏设计' },
          { key: 'settings', label: '页面设置' },
        ]"
        @update:model-value="pickEditorTab"
      />
    </div>

    <div class="sc-editor-panels">
      <div class="sc-editor-panel" :class="{ 'is-active': editorTab === 'form' }">
        <div ref="workspaceRef" class="sc-workspace" :style="workspaceStyle">
          <aside class="sc-left">
            <ScreenPalette :page="page" :selection="selection" @add="(type) => addComponent(type)" @select="(ids) => (selection = ids)" />
          </aside>

          <div ref="stageRef" class="sc-stage" @pointerdown.self="selection = []">
            <div class="sc-canvas-bar">
              <Button variant="tertiary" size="small" @click="modal = 'canvas'">画布设置</Button>
              <Button variant="tertiary" size="small" @click="modal = 'layers'">组件树与图层</Button>
              <Button variant="tertiary" size="small" @click="openParams">页面参数</Button>
              <Button variant="tertiary" size="small" @click="modal = 'templates'">模板</Button>
              <Button variant="tertiary" size="small" @click="modal = 'ai'">AI 搭建</Button>
              <Button variant="tertiary" size="small" @click="modal = 'share'">分享管理</Button>
              <span class="sc-canvas-bar-spacer" />
              <label class="sc-zoom">
                缩放
                <Select
                  aria-label="画布缩放"
                  size="sm"
                  :model-value="String(scale)"
                  :options="zoomOptions"
                  @update:model-value="(value) => (scale = Number(value))"
                />
              </label>
              <Button variant="tertiary" size="small" aria-label="适合宽度" @click="fit">适应宽度</Button>
              <div class="sc-devices">
                <Button variant="secondary" size="small" icon="device-desktop" aria-label="PC" />
                <Button variant="tertiary" size="small" icon="device-mobile" aria-label="移动端（大屏不支持）" @click="placeholder('移动端预览')" />
              </div>
              <span class="sc-canvas-bar-label">{{ doc.canvas.width }} × {{ doc.canvas.height }}</span>
              <span class="sc-canvas-bar-selected" aria-live="polite">
                {{ selectedOne ? `已选 ${selectedOne.title}` : selection.length > 1 ? `已选 ${selection.length} 个组件` : '' }}
              </span>
            </div>

            <div class="sc-stage-scroll">
              <ScreenCanvas
                :doc="doc"
                :page="page"
                :scale="scale"
                :selection="selection"
                :filters="filters"
                @select="(ids) => (selection = ids)"
                @geometry="patchComponent"
                @filter-change="(value) => (filters = { ...filters, district: value })"
                @drop-component="(type, at) => addComponent(type, at)"
              />
            </div>
          </div>

          <div
            class="sc-inspector-resizer"
            role="separator"
            aria-label="调整属性面板宽度"
            aria-orientation="vertical"
            tabindex="0"
            :aria-valuenow="inspectorWidth"
            :aria-valuemin="INSPECTOR_MIN"
            :aria-valuemax="INSPECTOR_MAX"
            @pointerdown="startResize"
            @keydown="nudgeInspector"
          />

          <ScreenInspector
            :doc="doc"
            :component="selectedOne"
            :selection="selection"
            @patch="patchSelected"
            @patch-binding="patchBinding"
            @reset-theme-style="resetThemeStyle"
            @align="align"
            @open-binding="openBinding"
            @manage-bindings="modal = 'bindings'"
          />
        </div>
      </div>

      <div class="sc-editor-panel" :class="{ 'is-active': editorTab === 'settings' }">
        <PageSettingsPanel :value="pageSettings" @save="emit('save')" @change="updatePageSettings">
          <template #basic-extra>
            <div class="sc-field">
              <span class="sc-field-label">页面</span>
              <div class="sc-page-list">
                <div v-for="item in doc.pages" :key="item.id" class="sc-page-row" :class="{ 'is-active': item.id === page.id }">
                  <button type="button" class="sc-page-row-name" @click="pickPage(item.id)">
                    {{ item.name }}
                    <em v-if="doc.homePageId === item.id">首页</em>
                  </button>
                  <span class="sc-page-row-actions">
                    <Button variant="text" size="small" :disabled="doc.homePageId === item.id" @click="commit({ ...doc, homePageId: item.id })">
                      设为首页
                    </Button>
                    <Button variant="text" size="small" tone="danger" :disabled="doc.pages.length <= 1" @click="deletePage(item.id)">
                      删除
                    </Button>
                  </span>
                </div>
              </div>
              <div class="sc-actions">
                <Button variant="tertiary" size="small" icon="plus" @click="addPage">新增页面</Button>
              </div>
            </div>

            <div class="sc-field">
              <span class="sc-field-label">画布尺寸</span>
              <div class="sc-grid2">
                <Input
                  type="number"
                  aria-label="画布宽度"
                  :model-value="String(doc.canvas.width)"
                  @update:model-value="(value: string) => patchCanvas({ width: Number(value) || doc.canvas.width })"
                />
                <Input
                  type="number"
                  aria-label="画布高度"
                  :model-value="String(doc.canvas.height)"
                  @update:model-value="(value: string) => patchCanvas({ height: Number(value) || doc.canvas.height })"
                />
              </div>
              <small>主题、底色、底图与遮罩在「画布设置」里维护；当前主题：{{ doc.theme?.name ?? '默认' }}。</small>
              <div class="sc-actions">
                <Button variant="tertiary" size="small" @click="modal = 'canvas'">打开画布设置</Button>
              </div>
            </div>

            <label class="sc-field">
              <span class="sc-field-label">使用场景</span>
              <Select
                aria-label="使用场景"
                :model-value="doc.context"
                :options="[
                  { label: '企业安全', value: 'enterprise' },
                  { label: '区县监管', value: 'county' },
                ]"
                @update:model-value="(value) => commit({ ...doc, context: String(value) as ScreenDoc['context'] })"
              />
              <small>只缩小当前应用的查看主体范围；行政区域不产生额外授权。</small>
            </label>

            <div class="sc-field">
              <span class="sc-field-label">本地获权企业范围</span>
              <div class="sc-scope-options">
                <Checkbox
                  v-for="tenant in [
                    { id: 'jinjiang', name: '锦江运输集团' },
                    { id: 'qingyang', name: '青羊旅游客运' },
                  ]"
                  :key="tenant.id"
                  :label="tenant.name"
                  :model-value="doc.scope.includes(tenant.id)"
                  @update:model-value="(next: boolean) => toggleScope(tenant.id, next)"
                />
              </div>
            </div>
          </template>
        </PageSettingsPanel>
      </div>
    </div>

    <Drawer v-model:open="bindingsModal" title="数据绑定" width="lg" @close="bindingsModal = false">
      <ScreenBindings :doc="doc" @open="openBinding" @remove="openBinding" />
      <template #footer>
        <Button variant="primary" @click="bindingsModal = false">关闭</Button>
      </template>
    </Drawer>

    <Modal v-model:open="layersModal" title="组件树与图层" size="lg">
      <p class="sc-info">
        树展示真实容器和列；联动组合只控制一起移动，不是嵌套父级。上下移在当前列调整顺序，自由画布同步层级。
      </p>
      <div class="sc-tree" role="tree" aria-label="页面组件树">
        <div class="sc-tree-container" role="treeitem">
          <b>页面根容器</b>
          <span class="sc-layer-meta">自由定位布局</span>
        </div>
        <div class="sc-tree-column">
          <div class="sc-tree-column-title">第 1 列 · 共 {{ layerOrder.length }} 个组件</div>
          <div
            v-for="(component, index) in layerOrder"
            :key="component.id"
            class="sc-tree-item"
            :class="{ 'is-active': selection.includes(component.id) }"
            role="treeitem"
            :aria-selected="selection.includes(component.id)"
          >
            <Checkbox
              :aria-label="`选择${component.title}`"
              :model-value="selection.includes(component.id)"
              @update:model-value="
                (next: boolean) => (selection = next ? [...selection, component.id] : selection.filter((id) => id !== component.id))
              "
            />
            <button type="button" class="sc-tree-label" @click="selection = [component.id]">{{ component.title }}</button>
            <small class="sc-layer-meta">
              {{ screenTypeLabel(component.type) }} · 层 {{ layerOrder.length - index }}
              {{ component.groupId ? ' · 联动组合' : '' }}
            </small>
            <span class="sc-tree-ops">
              <Button
                variant="tertiary"
                size="small"
                icon="arrow-up"
                :disabled="component.locked || index === 0"
                :aria-label="`上移${component.title}`"
                @click="moveLayer(component.id, 1)"
              />
              <Button
                variant="tertiary"
                size="small"
                icon="arrow-down"
                :disabled="component.locked || index === layerOrder.length - 1"
                :aria-label="`下移${component.title}`"
                @click="moveLayer(component.id, -1)"
              />
              <Button variant="tertiary" size="small" @click="patchComponent(component.id, { locked: !component.locked })">
                {{ component.locked ? '解锁' : '锁定' }}
              </Button>
              <Button
                variant="tertiary"
                size="small"
                @click="
                  patchComponent(component.id, {
                    state: component.state === 'hidden' ? 'normal' : 'hidden',
                    hidden: component.state !== 'hidden',
                  })
                "
              >
                {{ component.state === 'hidden' ? '显示' : '隐藏' }}
              </Button>
            </span>
          </div>
          <p v-if="!layerOrder.length" class="sc-info">当前页还没有组件，先从「组件库」里添加。</p>
        </div>
      </div>
      <template #footer>
        <Button variant="primary" @click="layersModal = false">完成</Button>
      </template>
    </Modal>

    <Modal v-model:open="paramsModal" title="页面输入参数" size="xl">
      <div class="sc-dialog-form">
        <p class="sc-info">
          声明当前页面可以接收的业务参数。公式使用 [params.标识]；勾选“流程快照”后，发起流程时固定为
          [flow.params.标识]。参数不能替代登录身份或数据权限。
        </p>
        <DataTable
          :columns="PARAM_COLUMNS"
          :rows="paramDraft as unknown as Record<string, unknown>[]"
          :row-key="(row) => String(row.uid)"
          :page-size="20"
          keep-header
        >
          <template #empty>
            <span class="sc-info">尚未声明任何参数。</span>
          </template>
          <template #cell-key="{ row, index }">
            <Input
              size="sm"
              :aria-label="`参数标识 ${index + 1}`"
              placeholder="district"
              :model-value="String(row.key ?? '')"
              @update:model-value="(value: string) => patchParamDraft(index, { key: value })"
            />
          </template>
          <template #cell-label="{ row, index }">
            <Input
              size="sm"
              :aria-label="`参数名称 ${index + 1}`"
              placeholder="辖区"
              :model-value="String(row.label ?? '')"
              @update:model-value="(value: string) => patchParamDraft(index, { label: value })"
            />
          </template>
          <template #cell-type="{ row, index }">
            <Select
              size="sm"
              :aria-label="`参数类型 ${index + 1}`"
              :model-value="String(row.type ?? 'string')"
              :options="PARAM_TYPES"
              @update:model-value="(value) => patchParamDraft(index, { type: String(value) as ScreenParam['type'] })"
            />
          </template>
          <template #cell-required="{ row, index }">
            <Checkbox
              :aria-label="`必填 ${index + 1}`"
              :model-value="Boolean(row.required)"
              @update:model-value="(next: boolean) => patchParamDraft(index, { required: next })"
            />
          </template>
          <template #cell-defaultValue="{ row, index }">
            <Input
              size="sm"
              :aria-label="`参数默认值 ${index + 1}`"
              placeholder="留空表示无默认值"
              :model-value="String(row.defaultValue ?? '')"
              @update:model-value="(value: string) => patchParamDraft(index, { defaultValue: value })"
            />
          </template>
          <template #cell-flow="{ row, index }">
            <Checkbox
              :aria-label="`流程快照 ${index + 1}`"
              :model-value="Boolean(row.flow)"
              @update:model-value="(next: boolean) => patchParamDraft(index, { flow: next })"
            />
          </template>
          <template #cell-allowUrl="{ row, index }">
            <Checkbox
              :aria-label="`允许网址传入 ${index + 1}`"
              :model-value="Boolean(row.allowUrl)"
              @update:model-value="(next: boolean) => patchParamDraft(index, { allowUrl: next })"
            />
          </template>
          <template #cell-actions="{ index }">
            <Button variant="text" size="small" tone="danger" @click="paramDraft = paramDraft.filter((_item, i) => i !== index)">
              移除
            </Button>
          </template>
        </DataTable>
        <div class="sc-actions">
          <Button variant="tertiary" size="small" icon="plus" @click="addParam">添加参数</Button>
        </div>
        <p v-if="paramError" class="sc-error" role="alert">{{ paramError }}</p>
      </div>
      <template #footer>
        <Button variant="tertiary" @click="paramsModal = false">取消</Button>
        <Button variant="primary" @click="saveParams">保存参数声明</Button>
      </template>
    </Modal>

    <Modal v-model:open="checksModal" title="发布前检查" size="md">
      <ScreenChecks :errors="checks.errors" :warnings="checks.warnings" />
      <template #footer>
        <Button variant="primary" @click="checksModal = false">知道了</Button>
      </template>
    </Modal>

    <Modal v-model:open="templatesModal" title="页面模板与复用" size="md">
      <div class="sc-dialog-form">
        <label class="sc-field">
          <span>起步模板</span>
          <Select aria-label="起步模板" :model-value="templatePick" :options="THEME_PICK_OPTIONS" @update:model-value="setTemplatePick" />
        </label>
        <div class="sc-actions">
          <Button variant="tertiary" size="small" @click="previewTemplate">查看模板候选</Button>
          <Button variant="tertiary" size="small" @click="exportStructure">导出本页结构</Button>
        </div>
        <div class="sc-field">
          <span>导入页面结构</span>
          <label :class="buttonClass({ variant: 'tertiary', size: 'small' })">
            选择文件
            <input type="file" accept=".json" hidden @change="handleImport" />
          </label>
        </div>
        <p class="sc-muted">复用结构后重新绑定数据来源与按钮事件；不复制权限、凭据或业务记录。</p>
        <article v-if="templateCandidate" class="sc-candidate">
          <b>模板建议，未调用模型</b>
          <p v-for="note in templateCandidate.notes" :key="note">{{ note }}</p>
          <p>{{ templateCandidate.pages }} 个页面，{{ templateCandidate.components }} 个组件</p>
        </article>
      </div>
      <template #footer>
        <Button variant="tertiary" @click="templatesModal = false">取消</Button>
        <Button variant="primary" :disabled="!templateCandidate" @click="applyTemplate(templatePick)">采纳到草稿</Button>
      </template>
    </Modal>

    <Modal v-model:open="aiModal" title="AI 调整大屏页面" size="md">
      <div class="sc-dialog-form">
        <Checkbox
          v-if="selectedOne"
          :label="`仅修改选中组件 ${selectedOne.title}`"
          :model-value="aiOnlySelected"
          @update:model-value="
            (next: boolean) => {
              aiOnlySelected = next
              aiCandidate = null
            }
          "
        />
        <label class="sc-field">
          <span>需求描述</span>
          <Textarea
            :rows="5"
            aria-label="需求描述"
            :model-value="aiPrompt"
            @update:model-value="
              (value: string) => {
                aiPrompt = value
                aiCandidate = null
              }
            "
          />
        </label>
        <div class="sc-actions">
          <Button variant="tertiary" size="small" @click="aiGenerate">调用模型生成候选</Button>
          <Button variant="tertiary" size="small" @click="aiSuggest">查看模板建议</Button>
        </div>
        <p v-if="aiError" class="sc-error" role="alert">{{ aiError }}</p>
        <article v-if="aiCandidate" class="sc-candidate">
          <b>模板建议，未调用模型</b>
          <p v-for="note in aiCandidate.notes" :key="note">{{ note }}</p>
          <p v-if="aiCandidate.mode === 'template'">{{ aiCandidate.pages }} 个页面，{{ aiCandidate.components }} 个组件</p>
          <pre v-else class="sc-candidate-pre">{{ JSON.stringify(aiCandidate.ops ?? [], null, 2) }}</pre>
        </article>
      </div>
      <template #footer>
        <Button variant="tertiary" @click="aiModal = false">取消</Button>
        <Button variant="primary" :disabled="!aiCandidate" @click="adoptAiCandidate">采纳到草稿</Button>
      </template>
    </Modal>

    <Modal v-model:open="shareModal" title="分享与访问管理" size="md">
      <div class="sc-dialog-form">
        <p class="sc-info">分享引用已有正式部署，由本地服务逐请求核验；该服务只监听127.0.0.1，链接用于本机验证。</p>
        <div class="sc-actions">
          <Button variant="tertiary" size="small" disabled>新建分享</Button>
        </div>
        <p class="sc-info">尚无分享入口。先发布，再配置访问范围。</p>
      </div>
      <template #footer>
        <Button variant="primary" @click="shareModal = false">完成</Button>
      </template>
    </Modal>

    <Modal v-model:open="canvasModal" title="画布设置" size="lg">
      <div class="sc-dialog-form">
        <div class="sc-grid2">
          <label class="sc-field">
            <span>宽度</span>
            <Input
              type="number"
              aria-label="画布宽度"
              :model-value="String(doc.canvas.width)"
              @update:model-value="(value: string) => patchCanvas({ width: Math.max(320, Number(value) || doc.canvas.width) })"
            />
          </label>
          <label class="sc-field">
            <span>高度</span>
            <Input
              type="number"
              aria-label="画布高度"
              :model-value="String(doc.canvas.height)"
              @update:model-value="(value: string) => patchCanvas({ height: Math.max(240, Number(value) || doc.canvas.height) })"
            />
          </label>
          <ScreenColorField label="背景" :value="doc.canvas.background" :palette="palette" @change="(value) => patchCanvas({ background: value })" />
          <label class="sc-field">
            <span>对齐网格</span>
            <Input
              type="number"
              aria-label="对齐网格"
              :model-value="String(doc.canvas.gridSize ?? 10)"
              @update:model-value="
                (value: string) => {
                  const size = Math.max(1, Math.min(100, Number(value) || 10))
                  patchCanvas({ gridSize: size, grid: true })
                }
              "
            />
          </label>
        </div>
        <label class="sc-field">
          <span>大屏页轮播间隔（秒，0 为手动）</span>
          <Input
            type="number"
            aria-label="大屏页轮播间隔"
            :model-value="String(doc.rotation)"
            @update:model-value="(value: string) => commit({ ...doc, rotation: Math.max(0, Math.min(3600, Number(value) || 0)) })"
          />
        </label>
        <label class="sc-field">
          <span>显示适配</span>
          <Select
            aria-label="显示适配"
            :model-value="doc.canvas.fit"
            :options="[
              { label: '整屏等比适配', value: 'contain' },
              { label: '铺满裁切', value: 'cover' },
              { label: '原尺寸滚动', value: 'native' },
            ]"
            @update:model-value="(value) => patchCanvas({ fit: String(value) as ScreenDoc['canvas']['fit'] })"
          />
        </label>
        <label class="sc-field">
          <span>页面主题</span>
          <Select aria-label="页面主题" :model-value="doc.theme?.key ?? ''" :options="brandOptions" @update:model-value="setTheme" />
        </label>
        <Checkbox label="渐变背景" :model-value="doc.canvas.gradient" @update:model-value="(next: boolean) => patchCanvas({ gradient: next })" />
        <ScreenColorField
          v-if="doc.canvas.gradient"
          label="渐变终点"
          :value="doc.canvas.backgroundEnd"
          :palette="palette"
          @change="(value) => patchCanvas({ backgroundEnd: value })"
        />
        <div class="sc-field">
          <span>背景图片</span>
          <div class="sc-actions">
            <label :class="buttonClass({ variant: 'tertiary', size: 'small' })">
              选择图片
              <input type="file" accept="image/png,image/jpeg,image/webp" hidden @change="handleBackground" />
            </label>
            <Button v-if="doc.canvas.backgroundImage" variant="tertiary" size="small" @click="patchCanvas({ backgroundImage: '' })">
              清除背景图
            </Button>
          </div>
          <p class="sc-info">{{ doc.canvas.backgroundImage ? '已上传背景图' : '未选择文件' }} · 支持 PNG/JPEG/WebP，≤2MB</p>
        </div>
        <label class="sc-field">
          <span>图片显示</span>
          <Select
            aria-label="图片显示"
            :model-value="doc.canvas.backgroundFit"
            :options="[
              { label: '铺满裁切', value: 'cover' },
              { label: '完整显示', value: 'contain' },
              { label: '平铺', value: 'repeat' },
            ]"
            @update:model-value="(value) => patchCanvas({ backgroundFit: String(value) as ScreenDoc['canvas']['backgroundFit'] })"
          />
        </label>
        <div class="sc-field">
          <span>遮罩强度</span>
          <Slider
            aria-label="遮罩强度"
            :model-value="doc.canvas.mask"
            :min="0"
            :max="0.9"
            :step="0.05"
            @update:model-value="(value: number) => patchCanvas({ mask: value })"
          />
        </div>
        <p class="sc-info">位置与尺寸保存在当前页面；切换布局不会删除字段、事件或业务数据。</p>
      </div>
      <template #footer>
        <Button variant="primary" @click="canvasModal = false">完成</Button>
      </template>
    </Modal>

    <Modal v-model:open="bindingModal" title="配置数据绑定" size="md">
      <div v-if="bindingDraft" class="sc-dialog-form">
        <label class="sc-field">
          <span>绑定名称</span>
          <Input aria-label="绑定名称" :model-value="bindingDraft.name" placeholder="如 隐患趋势" @update:model-value="setDraftName" />
        </label>
        <label class="sc-field">
          <span>数据来源类型</span>
          <Select
            aria-label="数据来源类型"
            :model-value="bindingDraft.kind"
            :options="[
              { label: '静态示例数据', value: 'json' },
              { label: '数据底座授权资产', value: 'metric' },
              { label: '本应用只读 API', value: 'api' },
            ]"
            @update:model-value="setBindingKind"
          />
        </label>
        <label v-if="bindingDraft.kind === 'json'" class="sc-field">
          <span>记录数组（JSON）</span>
          <Textarea
            :rows="6"
            aria-label="记录数组"
            :model-value="bindingRows"
            placeholder='[{"name":"示例一","value":12}]'
            @update:model-value="(value: string) => (bindingRows = value)"
          />
        </label>
        <label v-else class="sc-field">
          <span>数据来源</span>
          <Select aria-label="数据来源" :model-value="bindingDraft.sourceId" :options="sourceOptions" @update:model-value="setBindingSource" />
        </label>
        <label class="sc-field">
          <span>自动刷新秒数（0 不刷新）</span>
          <Input type="number" aria-label="自动刷新秒数" :model-value="String(bindingDraft.refresh)" @update:model-value="setDraftRefresh" />
        </label>
        <p class="sc-info">
          来源支持筛选：{{ bindingDraft.filters.length ? bindingDraft.filters.join('、') : '无' }}
          <br />
          本轮接本地示例数据；接入真实服务时只需替换取数实现，绑定口径不变。
        </p>
      </div>
      <template #footer>
        <Button v-if="draftExists()" variant="text" tone="danger" @click="deleteDraft">删除绑定</Button>
        <Button variant="tertiary" @click="bindingModal = false">取消</Button>
        <Button variant="primary" @click="saveBinding">保存绑定</Button>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.sc-studio {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  background: var(--color-fill-1);
  /* 强调文字（选中态 / 悬停态）：浅色取主题 9 阶、暗色取 10 阶，这里统一用文字色变量 */
  --sc-accent-text: var(--color-primary-text);
}

/* ---------------- 编辑器头 ---------------- */

.sc-editor-bar {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex: none;
  height: 52px;
  padding: 0 var(--space-4);
  border-bottom: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.sc-editor-divider {
  width: 1px;
  height: 18px;
  background: var(--color-fill-4);
}

.sc-tag {
  flex: none;
  padding: 0 var(--space-2);
  border-radius: var(--radius-sm);
  background: var(--color-primary-solid);
  color: var(--color-on-solid-text);
  font-size: var(--font-size-caption);
}

.sc-editor-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

/* ---------------- 中间页签 ---------------- */

.sc-editor-tabs {
  position: relative;
  display: flex;
  justify-content: center;
  flex: none;
  height: 40px;
  border-bottom: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

.sc-editor-tabs :deep(.tabs) {
  height: 100%;
  border-bottom: 0;
}

.sc-mode-switch {
  position: absolute;
  left: var(--space-2);
  top: 5px;
  display: flex;
  gap: var(--space-1);
}

.sc-mode-switch button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-3);
  cursor: pointer;
}

.sc-mode-switch button.is-active {
  border-color: var(--color-primary-border);
  background: var(--color-primary-bg-subtle);
  color: var(--sc-accent-text);
}

.sc-mode-switch button:disabled {
  cursor: not-allowed;
  opacity: var(--opacity-disabled);
}

/* 编辑器页签面板：常驻挂载 + 同格叠放，切页签不重建、高度不塌 */
.sc-editor-panels {
  display: grid;
  flex: 1 1 auto;
  min-height: 0;
}

.sc-editor-panel {
  grid-area: 1 / 1;
  display: flex;
  min-width: 0;
  min-height: 0;
}

.sc-editor-panels > .sc-editor-panel:not(.is-active) {
  visibility: hidden;
}

/* ---------------- 三栏 ---------------- */

.sc-workspace {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
  /* 右栏宽度由 --sc-inspector-w 驱动（默认 360px，与表单设计器的属性面板同宽）； */
  /* 拖拽手柄绝对定位在「画布 | 右栏」的接缝上，不占用网格轨道 */
  --sc-inspector-w: 360px;
  grid-template-columns: 248px minmax(320px, 1fr) var(--sc-inspector-w);
}

.sc-inspector-resizer {
  position: absolute;
  top: 0;
  bottom: 0;
  right: calc(var(--sc-inspector-w) - 4px);
  z-index: 2;
  width: 8px;
  cursor: col-resize;
  background: transparent;
}

.sc-inspector-resizer::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 3px;
  width: 2px;
  background: transparent;
  transition: background-color var(--duration-base) var(--ease-standard);
}

.sc-inspector-resizer:hover::after,
.sc-inspector-resizer:focus-visible::after {
  background: var(--color-primary-border);
}

.sc-inspector-resizer:focus-visible {
  outline: none;
}

.sc-left {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: auto;
  border-right: 1px solid var(--color-border-1);
  background: var(--color-bg-white);
}

/* ---------------- 画布区 ---------------- */

.sc-stage {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--color-bg-1);
}

.sc-canvas-bar {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  flex: none;
  height: 42px;
  padding: 0 var(--space-4);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  /* 窗口窄时横向滚动而不是裁掉右侧入口 */
  overflow-x: auto;
  scrollbar-width: none;
}

.sc-canvas-bar::-webkit-scrollbar {
  display: none;
}

.sc-canvas-bar-spacer {
  flex: 1 1 auto;
}

.sc-canvas-bar-label {
  flex: none;
  white-space: nowrap;
}

/* 「已选 xxx」贴在本行最右侧 */
.sc-canvas-bar-selected {
  flex: none;
  margin-left: auto;
  color: var(--color-text-2);
  white-space: nowrap;
}

.sc-zoom {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  white-space: nowrap;
}

.sc-zoom :deep(.sel-wrap) {
  width: 78px;
}

.sc-devices {
  display: flex;
  gap: var(--space-1);
}

.sc-stage-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: var(--space-1) var(--space-4) var(--space-5);
}

/* 子元素按容器宽度收缩，不再把中间栏撑出右栏 */
.sc-stage > * {
  min-width: 0;
}

/* ---------------- 弹窗内的表单与候选 ---------------- */

.sc-dialog-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.sc-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
  margin-bottom: var(--space-2);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.sc-field-label {
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
}

.sc-grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2);
}

.sc-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  margin-bottom: var(--space-2);
}

.sc-info {
  margin: 0 0 var(--space-2);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.sc-muted {
  margin: 0 0 var(--space-2);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.sc-error {
  margin: 0 0 var(--space-2);
  color: var(--color-danger-text);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.sc-candidate {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3);
  border: 1px solid var(--color-border-2);
  border-radius: var(--radius-md);
  background: var(--color-fill-1);
  color: var(--color-text-2);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

.sc-candidate b {
  color: var(--color-text-1);
  font-weight: var(--font-weight-medium);
}

.sc-candidate p {
  margin: 0;
}

.sc-candidate-pre {
  margin: 0;
  padding: var(--space-2);
  max-height: 220px;
  overflow: auto;
  border-radius: var(--radius-sm);
  background: var(--color-bg-white);
  color: var(--color-text-2);
  font-family: var(--font-family-mono);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-relaxed);
}

/* 获权范围：两个企业横向排 */
.sc-scope-options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

/* ---------------- 页面设置里的页面清单 ---------------- */

.sc-page-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin: var(--space-2) 0;
}

.sc-page-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-sm);
}

.sc-page-row.is-active {
  border-color: var(--color-primary-border);
  background: var(--color-primary-bg-subtle);
}

.sc-page-row-name {
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  text-align: left;
  cursor: pointer;
}

.sc-page-row-name em {
  margin-left: var(--space-2);
  color: var(--sc-accent-text);
  font-style: normal;
}

.sc-page-row-actions {
  display: flex;
  flex: none;
  gap: var(--space-1);
}

/* ---------------- 组件树 ---------------- */

.sc-tree {
  border: 1px solid var(--color-border-1);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.sc-tree-container {
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: var(--color-fill-1);
}

.sc-tree-container b {
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  font-weight: var(--font-weight-medium);
}

.sc-tree-column {
  padding: var(--space-1) var(--space-2) var(--space-2) var(--space-5);
  border-left: 2px solid var(--color-border-2);
  margin: 0 var(--space-3) var(--space-2) var(--space-4);
}

.sc-tree-column-title {
  padding: var(--space-1) 0;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.sc-tree-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-2);
  border-bottom: 1px solid var(--color-border-1);
  font-size: var(--font-size-caption);
}

.sc-tree-item:last-child {
  border-bottom: 0;
}

.sc-tree-item.is-active {
  background: var(--color-primary-bg-subtle);
}

.sc-tree-label {
  flex: 1 1 auto;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-text-1);
  font-size: var(--font-size-caption);
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}

.sc-tree-label:hover {
  color: var(--color-primary-text);
}

.sc-tree-ops {
  flex: none;
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.sc-layer-meta {
  flex: none;
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  white-space: nowrap;
}
</style>
