/**
 * 大屏设计工作区（独立整屏）。
 *
 * 结构照原型「页面设计 → 大屏设计」：工具栏 → 数据横幅 → 三栏（左 248 / 中画布 / 右 360）→ 底栏。
 * 这一层只负责「状态与编排」：文档、选中、缩放、撤销栈、弹窗；
 * 具体渲染分别交给 ScreenCanvas / ScreenPalette（组件库 + 页面大纲）/ ScreenBindings / ScreenInspector。
 *
 * 本轮不做的入口（预览、分享管理、AI 搭建、运行诊断）保留按钮并明确提示，不假装可用。
 */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Button, Checkbox, DataTable, Drawer, Input, Modal, Select, Slider, Tabs, Textarea, buttonClass, message } from '../../../components/ds'
import Icon from '../../../低代码平台/icons'
import ScreenBindings from '../../screen/ScreenBindings'
import ScreenCanvas from '../../screen/ScreenCanvas'
import ScreenChecks from '../../screen/ScreenChecks'
import ScreenInspector from '../../screen/ScreenInspector'
import ScreenPalette from '../../screen/ScreenPalette'
import ScreenColorField from '../../screen/ScreenColorField'
import PageSettingsPanel from './PageSettingsPanel'
import { EMPTY_FILTERS, SCREEN_ASSETS, type ScreenFilters } from '../../screen/screenAssets'
import {
  DEFAULT_SCREEN_PAGE_SETTINGS,
  SCREEN_THEMES,
  SCREEN_REGISTRY,
  applyScreenTheme,
  screenClone,
  screenComponent,
  screenId,
  screenTemplate,
  screenThemeOf,
  validateScreen,
  type ScreenBinding,
  type ScreenComponent,
  type ScreenComponentType,
  type ScreenDoc,
  type ScreenParam,
  type ScreenTemplateKey,
} from '../../screen/screenData'
import '../../styles/screen.css'

type ModalKind = '' | 'canvas' | 'binding' | 'bindings' | 'checks' | 'templates' | 'layers' | 'params' | 'ai' | 'share'

/** 右栏拖拽区间：与表单设计器的属性面板一致 */
const INSPECTOR_MIN = 290
const INSPECTOR_MAX = 520
/** 与 `.sc-workspace` 的网格常量保持一致：左栏 248 + 画布最小 320 */
const PALETTE_WIDTH = 248
const STAGE_MIN_WIDTH = 320

/** 组件显示名：取组件库登记名称，不把类型标识暴露到界面 */
function screenTypeLabel(type: string) {
  return SCREEN_REGISTRY.find((item) => item.type === type)?.name ?? '组件'
}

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

/** 缩放档位；「适应宽度」算出的值如果不在档位里会临时补一项 */
const SCREEN_ZOOMS = [0.15, 0.25, 0.35, 0.42, 0.5, 0.65, 0.8, 1]

interface ScreenStudioProps {
  doc: ScreenDoc
  onChange: (doc: ScreenDoc) => void
  onBack: () => void
  onSave: () => void
  onRelease: () => void
}

/** 候选卡片：模板与 AI 共用，先看将发生什么再决定是否采纳 */
function StudioCandidateCard({ candidate }: { candidate: StudioCandidate }) {
  return (
    <article className="sc-candidate">
      <b>模板建议，未调用模型</b>      {candidate.notes.map((note) => (
        <p key={note}>{note}</p>
      ))}
      {candidate.mode === 'template' ? (
        <p>
          {candidate.pages} 个页面，{candidate.components} 个组件
        </p>
      ) : (
        <pre className="sc-candidate-pre">{JSON.stringify(candidate.ops ?? [], null, 2)}</pre>
      )}
    </article>
  )
}

export default function ScreenStudio({ doc, onChange, onBack, onSave, onRelease }: ScreenStudioProps) {
  const [pageId, setPageId] = useState(doc.homePageId || doc.pages[0]?.id || '')
  const [selection, setSelection] = useState<string[]>([])
  /** 中间页签：大屏设计 / 页面设置（原型 editor-tabs） */
  const [editorTab, setEditorTab] = useState<'form' | 'settings'>('form')
  /** 右栏宽度可拖拽（290–520），与表单设计器同口径；默认 360 由 CSS 变量兜底 */
  const [inspectorWidth, setInspectorWidth] = useState(360)
  const workspaceRef = useRef<HTMLDivElement>(null)

  /**
   * 右栏上限要跟着窗口让位：画布列最小 320px，左栏固定 248px，
   * 窗口窄时若还放到 520 会把右栏顶出容器被裁掉（弹窗是 overflow:hidden）。
   */
  const clampInspector = (next: number) => {
    const available = workspaceRef.current?.getBoundingClientRect().width ?? 0
    const max = available
      ? Math.min(INSPECTOR_MAX, Math.max(INSPECTOR_MIN, available - PALETTE_WIDTH - STAGE_MIN_WIDTH))
      : INSPECTOR_MAX
    return Math.min(max, Math.max(INSPECTOR_MIN, next))
  }

  /* 窗口 / 弹窗变窄时把已拉宽的右栏收回来，否则内容被裁；首帧也夹一次，保证 360 放不下时自动让位 */
  useEffect(() => {
    const el = workspaceRef.current
    if (!el) return
    const fit = () => setInspectorWidth((current) => clampInspector(current))
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    window.addEventListener('resize', fit)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', fit)
    }
    // clampInspector 只读 DOM 与常量，首帧引用即可
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [scale, setScale] = useState(0.42)
  const [history, setHistory] = useState<string[]>([])
  const [future, setFuture] = useState<string[]>([])
  const [modal, setModal] = useState<ModalKind>('')
  const [bindingDraft, setBindingDraft] = useState<ScreenBinding | null>(null)
  /** 静态示例数据的记录数组（JSON 文本，保存时解析） */
  const [bindingRows, setBindingRows] = useState('[]')
  const [filters, setFilters] = useState<ScreenFilters>(EMPTY_FILTERS)
  const [templatePick, setTemplatePick] = useState<ScreenTemplateKey>('county')
  /** 模板 / AI 两个入口都走「先出候选、再采纳」的两步，候选只预览不落盘 */
  const [templateCandidate, setTemplateCandidate] = useState<StudioCandidate | null>(null)
  const [aiPrompt, setAiPrompt] = useState('')
  const [aiOnlySelected, setAiOnlySelected] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiCandidate, setAiCandidate] = useState<StudioCandidate | null>(null)
  /** 页面输入参数按原型走「先编辑草稿、再保存声明」 */
  const [paramDraft, setParamDraft] = useState<ParamDraft[]>([])
  const [paramError, setParamError] = useState('')
  const stageRef = useRef<HTMLDivElement>(null)

  const page = doc.pages.find((item) => item.id === pageId) ?? doc.pages[0]
  const selected = page ? page.components.filter((component) => selection.includes(component.id)) : []
  const selectedOne = selected.length === 1 ? selected[0] : null
  const preset = screenThemeOf(doc.theme?.key)
  const palette = doc.theme?.palette ?? preset.palette
  /** 大屏页面的页面级设置：与表单共用同一套字段，缺省补默认值 */
  const pageSettings = { ...DEFAULT_SCREEN_PAGE_SETTINGS, ...(page?.settings ?? {}) }
  const checks = useMemo(() => validateScreen(doc), [doc])

  /** 任何写操作都先压撤销栈 */
  const commit = useCallback(
    (next: ScreenDoc, remember = true) => {
      if (remember) {
        setHistory((prev) => [...prev.slice(-59), JSON.stringify(doc)])
        setFuture([])
      }
      onChange({ ...next, revision: (next.revision || 0) + 1 })
    },
    [doc, onChange],
  )

  const patchComponent = (id: string, patch: Partial<ScreenComponent>) => {
    commit({
      ...doc,
      pages: doc.pages.map((item) =>
        item.id === page.id
          ? {
              ...item,
              components: item.components.map((component) =>
                component.id === id ? { ...component, ...patch } : component,
              ),
            }
          : item,
      ),
    })
  }

  const patchSelected = (patch: Partial<ScreenComponent>) => {
    if (!selectedOne) return
    patchComponent(selectedOne.id, patch)
  }

  /** 绑定的来源 / 刷新 / 查询参数都在右栏改，改完立即落到文档，不重开弹窗 */
  const patchBinding = (id: string, patch: Partial<ScreenBinding>) => {
    commit({
      ...doc,
      bindings: doc.bindings.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    })
  }

  const fit = useCallback(() => {
    const el = stageRef.current
    if (!el) return
    const next = Math.min(1, Math.max(0.15, (el.clientWidth - 50) / doc.canvas.width))
    setScale(Number(next.toFixed(2)))
  }, [doc.canvas.width])

  useEffect(() => {
    fit()
    // 只在画布宽度变化时重算一次，用户手动缩放不被覆盖
  }, [doc.canvas.width, fit])

  const addComponent = (type: ScreenComponentType, at?: { x: number; y: number }) => {
    const item = screenComponent(type, undefined, undefined, preset)
    const clamp = (value: number, max: number) => Math.max(0, Math.min(value, Math.max(0, max)))
    item.x = clamp(at?.x ?? Math.round((doc.canvas.width - item.w) / 2), doc.canvas.width - item.w)
    item.y = clamp(at?.y ?? Math.round((doc.canvas.height - item.h) / 3), doc.canvas.height - item.h)
    item.z = Math.max(0, ...page.components.map((component) => component.z)) + 1
    commit({
      ...doc,
      pages: doc.pages.map((item2) =>
        item2.id === page.id ? { ...item2, components: [...item2.components, item] } : item2,
      ),
    })
    setSelection([item.id])
  }

  const removeSelection = () => {
    if (!selection.length) return
    commit({
      ...doc,
      pages: doc.pages.map((item) =>
        item.id === page.id
          ? { ...item, components: item.components.filter((component) => !selection.includes(component.id)) }
          : item,
      ),
    })
    setSelection([])
  }

  const duplicateSelection = () => {
    if (!selected.length) return
    const copies = selected.map((component, index) => ({
      ...component,
      id: screenId('cmp'),
      x: component.x + 20 + index * 4,
      y: component.y + 20 + index * 4,
      title: `${component.title} 副本`,
    }))
    commit({
      ...doc,
      pages: doc.pages.map((item) =>
        item.id === page.id ? { ...item, components: [...item.components, ...copies] } : item,
      ),
    })
    setSelection(copies.map((item) => item.id))
  }

  const align = (kind: 'x' | 'y' | 'space') => {
    if (selected.length < 2) return
    const minX = Math.min(...selected.map((item) => item.x))
    const minY = Math.min(...selected.map((item) => item.y))
    const sorted = [...selected].sort((a, b) => a.x - b.x)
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
      ...doc,
      pages: doc.pages.map((item) =>
        item.id === page.id
          ? {
              ...item,
              components: item.components.map((component) => ({ ...component, ...(patches.get(component.id) ?? {}) })),
            }
          : item,
      ),
    })
  }

  const undo = () => {
    const last = history.at(-1)
    if (!last) return
    setFuture((prev) => [...prev, JSON.stringify(doc)])
    setHistory((prev) => prev.slice(0, -1))
    onChange(JSON.parse(last) as ScreenDoc)
    setSelection([])
  }

  const redo = () => {
    const next = future.at(-1)
    if (!next) return
    setHistory((prev) => [...prev, JSON.stringify(doc)])
    setFuture((prev) => prev.slice(0, -1))
    onChange(JSON.parse(next) as ScreenDoc)
    setSelection([])
  }

  /** 键盘：撤销 / 重做 / 微调 / 复制 / 删除 */
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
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
        if (!selectedOne) return
        event.preventDefault()
        removeSelection()
        return
      }
      if (!selectedOne) return
      const step = event.shiftKey ? 10 : 1
      const map: Record<string, Partial<ScreenComponent>> = {
        ArrowLeft: { x: Math.max(0, selectedOne.x - step) },
        ArrowRight: { x: selectedOne.x + step },
        ArrowUp: { y: Math.max(0, selectedOne.y - step) },
        ArrowDown: { y: selectedOne.y + step },
      }
      const patch = map[event.key]
      if (patch) {
        event.preventDefault()
        patchComponent(selectedOne.id, patch)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  })

  const resetThemeStyle = () => {
    if (!selectedOne) return
    const theme = screenThemeOf(doc.theme?.key)
    patchComponent(selectedOne.id, { ...theme.component })
    message.success('已恢复当前主题的组件样式')
  }

  const addPage = () => {
    const nextPage = { id: screenId('screen-page'), name: `页面 ${doc.pages.length + 1}`, components: [] }
    commit({ ...doc, pages: [...doc.pages, nextPage] })
    setPageId(nextPage.id)
    setSelection([])
  }

  const deletePage = (id = page.id) => {
    if (doc.pages.length <= 1) {
      message.warning('至少保留一张大屏页')
      return
    }
    const rest = doc.pages.filter((item) => item.id !== id)
    commit({ ...doc, pages: rest, homePageId: doc.homePageId === id ? rest[0].id : doc.homePageId })
    if (pageId === id) setPageId(rest[0].id)
    setSelection([])
  }

  const patchCanvas = (patch: Partial<ScreenDoc['canvas']>) => {
    commit({ ...doc, canvas: { ...doc.canvas, ...patch } })
  }

  /** 背景图先转 data URL 再落文档，避免依赖上传服务 */
  const uploadBackground = (file: File | undefined) => {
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
  const layerOrder = useMemo(
    () => [...(page?.components ?? [])].sort((a, b) => b.z - a.z),
    [page?.components],
  )

  const moveLayer = (id: string, direction: 1 | -1) => {
    const list = [...layerOrder]
    const from = list.findIndex((item) => item.id === id)
    const to = from - direction
    if (from < 0 || to < 0 || to >= list.length) return
    const next = list.slice()
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    const zOf = new Map(next.map((item, index) => [item.id, next.length - index]))
    commit({
      ...doc,
      pages: doc.pages.map((item) =>
        item.id === page.id
          ? { ...item, components: item.components.map((component) => ({ ...component, z: zOf.get(component.id) ?? component.z })) }
          : item,
      ),
    })
  }

  const setParams = (params: ScreenParam[]) => commit({ ...doc, params })

  const openParams = () => {
    setParamDraft((doc.params ?? []).map((item) => ({ ...item, uid: screenId('param') })))
    setParamError('')
    setModal('params')
  }

  const patchParamDraft = (index: number, patch: Partial<ScreenParam>) => {
    setParamError('')
    setParamDraft((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  }

  const openBinding = (binding: ScreenBinding | null) => {
    const draft = binding ?? {
      id: screenId('bind'),
      name: '',
      kind: 'metric' as ScreenBinding['kind'],
      sourceId: '',
      version: 'demo.1',
      refresh: 0,
      responsePath: 'items',
      filters: [],
    }
    setBindingDraft(draft)
    setBindingRows(JSON.stringify(binding?.rows ?? [], null, 2))
    setModal('binding')
  }

  const saveBinding = () => {
    if (!bindingDraft) return
    if (!bindingDraft.name.trim()) {
      message.warning('请填写绑定名称')
      return
    }
    if (bindingDraft.kind === 'json') {
      try {
        const rows = JSON.parse(bindingRows || '[]')
        if (!Array.isArray(rows)) throw new Error('需要对象数组')
        bindingDraft.rows = rows as Record<string, unknown>[]
      } catch (error) {
        message.warning(`记录数组需为 JSON 对象数组：${(error as Error).message}`)
        return
      }
    } else if (!bindingDraft.sourceId) {
      message.warning('请选择数据来源')
      return
    }
    const exists = doc.bindings.some((item) => item.id === bindingDraft.id)
    commit({
      ...doc,
      bindings: exists
        ? doc.bindings.map((item) => (item.id === bindingDraft.id ? bindingDraft : item))
        : [...doc.bindings, bindingDraft],
    })
    setModal('')
    message.success(exists ? '绑定已更新' : '绑定已创建')
  }

  const removeBinding = (binding: ScreenBinding) => {
    commit({
      ...doc,
      bindings: doc.bindings.filter((item) => item.id !== binding.id),
      pages: doc.pages.map((item) => ({
        ...item,
        components: item.components.map((component) =>
          component.bindingId === binding.id ? { ...component, bindingId: '' } : component,
        ),
      })),
    })
    setModal('')
    message.success('绑定已删除，引用它的组件已回到「待绑定」')
  }

  const applyTemplate = (kind: ScreenTemplateKey) => {
    const next = screenTemplate(kind, doc.pages[0]?.name || '交通安全运行总览')
    commit({ ...next, canvas: { ...next.canvas, width: doc.canvas.width, height: doc.canvas.height } })
    setPageId(next.homePageId)
    setSelection([])
    setModal('')
    setTemplateCandidate(null)
    message.success('模板已套用（会替换当前大屏页面与组件）')
  }

  /** 模板候选：只统计会生成多少页多少组件，采纳才写文档 */
  const previewTemplate = () => {
    const next = screenTemplate(templatePick, page?.name || '交通安全运行总览')
    setTemplateCandidate({
      mode: 'template',
      pages: next.pages.length,
      components: next.pages.reduce((sum, item) => sum + item.components.length, 0),
      notes: [
        '替换当前大屏页面的组件；候选中的其他页面追加到应用，不修改现有其他页面与发布版本。未调用模型。',
      ],
    })
  }

  /** 导出保留组件与画布，剥掉绑定、组合与素材引用 */
  const exportStructure = () => {
    const structure = {
      schema: 'jtb-screen-structure-1',
      name: page.name,
      canvas: doc.canvas,
      components: page.components.map((component) => ({ ...component, bindingId: '', groupId: '' })),
    }
    const blob = new Blob([JSON.stringify(structure, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${page.name}-结构模板.json`
    link.click()
    URL.revokeObjectURL(url)
    message.success('已导出本页结构，不含数据来源、权限与素材')
  }

  const importStructure = async (file: File | undefined) => {
    if (!file) return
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
        ...doc,
        canvas: parsed.canvas ? { ...doc.canvas, ...parsed.canvas } : doc.canvas,
        pages: doc.pages.map((item) => (item.id === page.id ? { ...item, components } : item)),
      })
      setSelection([])
      setModal('')
      message.success(`已导入 ${components.length} 个组件，请重新绑定数据来源`)
    } catch (error) {
      message.warning((error as Error).message)
    }
  }

  /** 演示环境没有模型服务：不伪造模型结果，直接告知改走模板建议 */
  const aiGenerate = () => {
    setAiCandidate(null)
    if (!aiPrompt.trim()) {
      setAiError('请填写页面需求或修改要求')
      return
    }
    setAiError('当前演示环境未接入模型服务；请用「查看模板建议」生成候选，再采纳到草稿。')
  }

  const aiSuggest = () => {
    setAiError('')
    if (aiOnlySelected && selectedOne) {
      const theme = screenThemeOf(doc.theme?.key)
      setAiCandidate({
        mode: 'ops',
        notes: ['模板建议，仅调整选中组件的样式，未调用模型。'],
        ops: [{ id: selectedOne.id, title: selectedOne.title, change: `恢复「${theme.name}」主题样式` }],
      })
      return
    }
    const next = screenTemplate(templatePick, page?.name || '交通安全运行总览')
    setAiCandidate({
      mode: 'template',
      pages: next.pages.length,
      components: next.pages.reduce((sum, item) => sum + item.components.length, 0),
      notes: [
        '替换当前大屏页面的组件；候选中的其他页面追加到应用，不修改现有其他页面与发布版本。未调用模型。',
      ],
    })
  }

  const adoptAiCandidate = () => {
    if (!aiCandidate) return
    if (aiCandidate.mode === 'ops') {
      if (!selectedOne) return
      resetThemeStyle()
      setAiCandidate(null)
      setModal('')
      return
    }
    applyTemplate(templatePick)
    setAiCandidate(null)
  }

  const placeholder = (label: string) => message.info(`${label}将在下一轮还原；本轮交付设计器与组件`)

  /** 右栏宽度可拖拽（原型 290–520px）：向左拖变宽，方向键微调；与表单设计器同一套手感 */
  const startResize = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    const startX = event.clientX
    const startWidth = inspectorWidth
    const onMove = (moveEvent: PointerEvent) => {
      setInspectorWidth(clampInspector(startWidth - (moveEvent.clientX - startX)))
    }
    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const nudgeInspector = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const delta = event.key === 'ArrowLeft' ? 16 : -16
    setInspectorWidth((current) => clampInspector(current + delta))
  }

  /** 应用发布：先跑发布前检查，有阻断就打开检查结果，不静默发布 */
  const publish = () => {
    if (checks.errors.length) {
      setModal('checks')
      message.warning(`有 ${checks.errors.length} 项阻断需先处理`)
      return
    }
    onRelease()
  }

  return (
    <div className="sc-studio">
      <div className="sc-editor-bar">
        <Button type="button" variant="text" size="small" onClick={onBack} icon="arrow-left">
          返回页面管理
        </Button>
        <span className="sc-editor-divider" aria-hidden="true" />
        <Select
          ariaLabel="大屏页面"
          value={pageId}
          options={doc.pages.map((item) => ({
            label: `${item.name}${doc.homePageId === item.id ? ' · 首页' : ''}`,
            value: item.id,
          }))}
          onChange={(value) => {
            setPageId(value)
            setSelection([])
          }}
        />
        <span className="sc-tag">草稿</span>
        <div className="sc-editor-actions">
          <Button
            type="button"
            variant="tertiary"
            size="small"
            shape="circle"
            icon="arrow-back-up"
            ariaLabel="撤销"
            onClick={undo}
            disabled={!history.length}
          />
          <Button
            type="button"
            variant="tertiary"
            size="small"
            shape="circle"
            icon="arrow-forward-up"
            ariaLabel="重做"
            onClick={redo}
            disabled={!future.length}
          />
          <Button type="button" variant="tertiary" size="small" icon="eye" onClick={() => placeholder('整屏预览')}>
            预览
          </Button>
          <Button type="button" variant="tertiary" size="small" icon="device-floppy" onClick={onSave} data-testid="screen-save">
            保存草稿
          </Button>
          <Button type="button" variant="primary" size="small" onClick={publish} data-testid="screen-release">
            应用发布
          </Button>
        </div>
      </div>

      <div className="sc-editor-tabs">
        <div className="sc-mode-switch" aria-label="页面设计方式">
          <button type="button" className="is-active" title="组件视图" aria-label="组件视图" aria-pressed="true">
            <Icon name="layout-grid" size={14} />
          </button>
          <button type="button" title="源码视图（下一轮还原）" aria-label="源码视图" disabled>
            <Icon name="code" size={14} />
          </button>
        </div>
        <Tabs
          ariaLabel="编辑器分区"
          value={editorTab}
          onChange={(key) => setEditorTab(key as 'form' | 'settings')}
          items={[
            { key: 'form', label: '大屏设计' },
            { key: 'settings', label: '页面设置' },
          ]}
        />
      </div>

      {editorTab === 'form' ? (
        <div ref={workspaceRef} className="sc-workspace" style={{ '--sc-inspector-w': `${inspectorWidth}px` } as CSSProperties}>
          <aside className="sc-left">
            <ScreenPalette
              page={page}
              selection={selection}
              onAdd={(type) => addComponent(type)}
              onSelect={setSelection}
            />
          </aside>

          <div
            className="sc-stage"
            ref={stageRef}
            onPointerDown={(event) => event.target === event.currentTarget && setSelection([])}
          >
            <div className="sc-canvas-bar">
              <Button type="button" variant="tertiary" size="small" onClick={() => setModal('canvas')} data-testid="canvas-settings">
                画布设置
              </Button>
              <Button type="button" variant="tertiary" size="small" onClick={() => setModal('layers')} data-testid="canvas-layers">
                组件树与图层
              </Button>
              <Button type="button" variant="tertiary" size="small" onClick={openParams} data-testid="page-input-parameters">
                页面参数
              </Button>
              <Button type="button" variant="tertiary" size="small" onClick={() => setModal('templates')} data-testid="unified-template">
                模板
              </Button>
              <Button type="button" variant="tertiary" size="small" onClick={() => setModal('ai')} data-testid="unified-ai">
                AI 搭建
              </Button>
              <Button type="button" variant="tertiary" size="small" onClick={() => setModal('share')} data-testid="unified-share">
                分享管理
              </Button>
              <span className="sc-canvas-bar-spacer" />
              <label className="sc-zoom">
                缩放
                <Select
                  ariaLabel="画布缩放"
                  size="sm"
                  value={String(scale)}
                  options={[...new Set([...SCREEN_ZOOMS, scale])]
                    .sort((a, b) => a - b)
                    .map((item) => ({ label: `${Math.round(item * 100)}%`, value: String(item) }))}
                  onChange={(value) => setScale(Number(value))}
                />
              </label>
              <Button type="button" variant="tertiary" size="small" ariaLabel="适合宽度" onClick={fit} data-testid="canvas-fit">
                适应宽度
              </Button>
              <div className="sc-devices">
                <Button
                  type="button"
                  variant="tertiary"
                  size="small"
                  className="is-current"
                  icon="device-desktop"
                  ariaLabel="PC"
                  aria-pressed
                />
                <Button
                  type="button"
                  variant="tertiary"
                  size="small"
                  icon="device-mobile"
                  ariaLabel="移动端（大屏不支持）"
                  aria-pressed={false}
                  onClick={() => placeholder('移动端预览')}
                />
              </div>
              <span className="sc-canvas-bar-label">{doc.canvas.width} × {doc.canvas.height}</span>
              <span className="sc-canvas-bar-selected" aria-live="polite">
                {selectedOne ? `已选 ${selectedOne.title}` : selection.length > 1 ? `已选 ${selection.length} 个组件` : ''}
              </span>
            </div>

            <div className="sc-stage-scroll">
              <ScreenCanvas
                doc={doc}
                page={page}
                scale={scale}
                selection={selection}
                filters={filters}
                onSelect={setSelection}
                onGeometry={patchComponent}
                onFilterChange={(value) => setFilters((prev) => ({ ...prev, district: value }))}
                onDropComponent={(type, at) => addComponent(type, at)}
              />
            </div>
          </div>

          <div
            className="sc-inspector-resizer"
            role="separator"
            aria-label="调整属性面板宽度"
            aria-orientation="vertical"
            tabIndex={0}
            aria-valuenow={inspectorWidth}
            aria-valuemin={INSPECTOR_MIN}
            aria-valuemax={INSPECTOR_MAX}
            onPointerDown={startResize}
            onKeyDown={nudgeInspector}
          />

          <ScreenInspector
            doc={doc}
            component={selectedOne}
            selection={selection}
            onPatch={patchSelected}
            onPatchBinding={patchBinding}
            onResetThemeStyle={resetThemeStyle}
            onAlign={align}
            onOpenBinding={openBinding}
            onManageBindings={() => setModal('bindings')}
          />
        </div>
      ) : (
        <PageSettingsPanel
          value={pageSettings}
          onSave={onSave}
          onChange={(patch) =>
            commit({
              ...doc,
              pages: doc.pages.map((item) =>
                item.id === page.id ? { ...item, settings: { ...pageSettings, ...patch } } : item,
              ),
            })
          }
          basicExtra={
            <>
              <div className="st-field">
                <span className="st-field-label">页面</span>
                <div className="sc-page-list">
                  {doc.pages.map((item) => (
                    <div className={`sc-page-row${item.id === page.id ? ' is-active' : ''}`} key={item.id}>
                      <button
                        type="button"
                        className="sc-page-row-name"
                        onClick={() => {
                          setPageId(item.id)
                          setSelection([])
                        }}
                      >
                        {item.name}
                        {doc.homePageId === item.id ? <em>首页</em> : null}
                      </button>
                      <span className="sc-page-row-actions">
                        <Button
                          type="button"
                          variant="text"
                          size="small"
                          disabled={doc.homePageId === item.id}
                          onClick={() => commit({ ...doc, homePageId: item.id })}
                        >
                          设为首页
                        </Button>
                        <Button
                          type="button"
                          variant="text"
                          size="small"
                          tone="danger"
                          disabled={doc.pages.length <= 1}
                          onClick={() => deletePage(item.id)}
                        >
                          删除
                        </Button>
                      </span>
                    </div>
                  ))}
                </div>
                <div className="sc-actions">
                  <Button type="button" variant="tertiary" size="small" onClick={addPage}>
                    ＋新增页面
                  </Button>
                </div>
              </div>
              <div className="st-field">
                <span className="st-field-label">画布尺寸</span>
                <div className="sc-grid2">
                  <Input
                    type="number"
                    ariaLabel="画布宽度"
                    value={String(doc.canvas.width)}
                    onChange={(value) => patchCanvas({ width: Number(value) || doc.canvas.width })}
                  />
                  <Input
                    type="number"
                    ariaLabel="画布高度"
                    value={String(doc.canvas.height)}
                    onChange={(value) => patchCanvas({ height: Number(value) || doc.canvas.height })}
                  />
                </div>
                <small>
                  主题、底色、底图与遮罩在「画布设置」里维护；当前主题：{doc.theme?.name ?? '默认'}。
                </small>
                <div className="sc-actions">
                  <Button type="button" variant="tertiary" size="small" onClick={() => setModal('canvas')}>
                    打开画布设置
                  </Button>
                </div>
              </div>
              <label className="st-field">
                <span className="st-field-label">使用场景</span>
                <Select
                  ariaLabel="使用场景"
                  value={doc.context}
                  options={[
                    { label: '企业安全', value: 'enterprise' },
                    { label: '区县监管', value: 'county' },
                  ]}
                  onChange={(value) => commit({ ...doc, context: value as ScreenDoc['context'] })}
                />
                <small>只缩小当前应用的查看主体范围；行政区域不产生额外授权。</small>
              </label>
              <div className="st-field">
                <span className="st-field-label">本地获权企业范围</span>
                <div className="sc-scope-options">
                  {[
                    { id: 'jinjiang', name: '锦江运输集团' },
                    { id: 'qingyang', name: '青羊旅游客运' },
                  ].map((tenant) => (
                    <Checkbox
                      key={tenant.id}
                      label={tenant.name}
                      checked={doc.scope.includes(tenant.id)}
                      onChange={(next) =>
                        commit({
                          ...doc,
                          scope: next ? [...doc.scope, tenant.id] : doc.scope.filter((item) => item !== tenant.id),
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            </>
          }
        />
      )}

      <Drawer
        open={modal === 'bindings'}
        title="数据绑定"
        width="lg"
        onClose={() => setModal('')}
        footer={
          <Button type="button" variant="primary" onClick={() => setModal('')}>
            关闭
          </Button>
        }
      >
        <ScreenBindings
          doc={doc}
          onOpen={openBinding}
          onDelete={(binding) => {
            setBindingDraft(binding)
            setModal('binding')
          }}
        />
      </Drawer>

      <Modal
        open={modal === 'layers'}
        title="组件树与图层"
        size="lg"
        onClose={() => setModal('')}
        footer={
          <Button type="button" variant="primary" onClick={() => setModal('')}>
            完成
          </Button>
        }
      >
        <p className="sc-info">
          树展示真实容器和列；联动组合只控制一起移动，不是嵌套父级。上下移在当前列调整顺序，自由画布同步层级。
        </p>
        <div className="sc-tree" role="tree" aria-label="页面组件树">
          <div className="sc-tree-container" role="treeitem">
            <b>页面根容器</b>
            <span className="sc-layer-meta">自由定位布局</span>
          </div>
          <div className="sc-tree-column">
            <div className="sc-tree-column-title">
              第 1 列 · 共 {layerOrder.length} 个组件
            </div>
            {layerOrder.map((component, index) => {
              const hidden = component.state === 'hidden'
              const picked = selection.includes(component.id)
              return (
                <div
                  className={`sc-tree-item${picked ? ' is-active' : ''}`}
                  role="treeitem"
                  aria-selected={picked}
                  key={component.id}
                >
                  <Checkbox
                    ariaLabel={`选择${component.title}`}
                    checked={picked}
                    onChange={(next) =>
                      setSelection(next ? [...selection, component.id] : selection.filter((id) => id !== component.id))
                    }
                  />
                  <button
                    type="button"
                    className="sc-tree-label"
                    onClick={() => setSelection([component.id])}
                  >
                    {component.title}
                  </button>
                  <small className="sc-layer-meta">
                    {screenTypeLabel(component.type)} · 层 {layerOrder.length - index}
                    {component.groupId ? ' · 联动组合' : ''}
                  </small>
                  <span className="sc-tree-ops">
                    <Button
                      type="button"
                      variant="tertiary"
                      size="small"
                      icon="arrow-up"
                      disabled={component.locked || index === 0}
                      onClick={() => moveLayer(component.id, 1)}
                      ariaLabel={`上移${component.title}`}
                    />
                    <Button
                      type="button"
                      variant="tertiary"
                      size="small"
                      icon="arrow-down"
                      disabled={component.locked || index === layerOrder.length - 1}
                      onClick={() => moveLayer(component.id, -1)}
                      ariaLabel={`下移${component.title}`}
                    />
                    <Button
                      type="button"
                      variant="tertiary"
                      size="small"
                      onClick={() => patchComponent(component.id, { locked: !component.locked })}
                    >
                      {component.locked ? '解锁' : '锁定'}
                    </Button>
                    <Button
                      type="button"
                      variant="tertiary"
                      size="small"
                      onClick={() =>
                        patchComponent(component.id, { state: hidden ? 'normal' : 'hidden', hidden: !hidden })
                      }
                    >
                      {hidden ? '显示' : '隐藏'}
                    </Button>
                  </span>
                </div>
              )
            })}
            {!layerOrder.length && <p className="sc-info">当前页还没有组件，先从「组件库」里添加。</p>}
          </div>
        </div>
      </Modal>

      <Modal
        open={modal === 'params'}
        title="页面输入参数"
        size="lg"
        onClose={() => setModal('')}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setModal('')}>
              取消
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                const rows = paramDraft.filter((item) => item.key.trim())
                if (rows.length !== paramDraft.length) {
                  setParamError('参数标识不能为空')
                  return
                }
                setParams(rows.map(({ uid: _uid, ...rest }) => rest))
                setModal('')
                message.success('参数声明已保存')
              }}
              data-testid="params-save"
            >
              保存参数声明
            </Button>
          </>
        }
      >
        <div className="sc-dialog-form">
          <p className="sc-info">
            声明当前页面可以接收的业务参数。公式使用 [params.标识]；勾选“流程快照”后，发起流程时固定为
            [flow.params.标识]。参数不能替代登录身份或数据权限。
          </p>
          <DataTable
            rows={paramDraft}
            rowKey={(row) => row.uid}
            pageSize={20}
            keepHeader
            empty={<span className="sc-info">尚未声明任何参数。</span>}
            columns={[
              {
                key: 'key',
                title: '标识',
                width: 150,
                render: (row, index) => (
                  <Input
                    size="sm"
                    ariaLabel={`参数标识 ${index + 1}`}
                    placeholder="district"
                    value={row.key}
                    onChange={(value) => patchParamDraft(index, { key: value })}
                  />
                ),
              },
              {
                key: 'label',
                title: '名称',
                width: 140,
                render: (row, index) => (
                  <Input
                    size="sm"
                    ariaLabel={`参数名称 ${index + 1}`}
                    placeholder="辖区"
                    value={row.label}
                    onChange={(value) => patchParamDraft(index, { label: value })}
                  />
                ),
              },
              {
                key: 'type',
                title: '类型',
                width: 110,
                render: (row, index) => (
                  <Select
                    size="sm"
                    ariaLabel={`参数类型 ${index + 1}`}
                    value={row.type}
                    options={[
                      { label: 'string', value: 'string' },
                      { label: 'number', value: 'number' },
                      { label: 'boolean', value: 'boolean' },
                      { label: 'array', value: 'array' },
                      { label: 'object', value: 'object' },
                    ]}
                    onChange={(value) => patchParamDraft(index, { type: value as ScreenParam['type'] })}
                  />
                ),
              },
              {
                key: 'required',
                title: '必填',
                width: 64,
                align: 'center',
                render: (row, index) => (
                  <Checkbox
                    ariaLabel={`必填 ${index + 1}`}
                    checked={row.required}
                    onChange={(next) => patchParamDraft(index, { required: next })}
                  />
                ),
              },
              {
                key: 'defaultValue',
                title: '默认值（JSON）',
                width: 160,
                render: (row, index) => (
                  <Input
                    size="sm"
                    ariaLabel={`参数默认值 ${index + 1}`}
                    placeholder="留空表示无默认值"
                    value={row.defaultValue ?? ''}
                    onChange={(value) => patchParamDraft(index, { defaultValue: value })}
                  />
                ),
              },
              {
                key: 'flow',
                title: '流程快照',
                width: 90,
                align: 'center',
                render: (row, index) => (
                  <Checkbox
                    ariaLabel={`流程快照 ${index + 1}`}
                    checked={Boolean(row.flow)}
                    onChange={(next) => patchParamDraft(index, { flow: next })}
                  />
                ),
              },
              {
                key: 'allowUrl',
                title: '允许网址传入',
                width: 110,
                align: 'center',
                render: (row, index) => (
                  <Checkbox
                    ariaLabel={`允许网址传入 ${index + 1}`}
                    checked={Boolean(row.allowUrl)}
                    onChange={(next) => patchParamDraft(index, { allowUrl: next })}
                  />
                ),
              },
              {
                key: 'actions',
                title: '操作',
                width: 72,
                render: (_row, index) => (
                  <Button
                    type="button"
                    variant="text"
                    size="small"
                    tone="danger"
                    onClick={() => setParamDraft((prev) => prev.filter((_, i) => i !== index))}
                  >
                    移除
                  </Button>
                ),
              },
            ]}
          />
          <div className="sc-actions">
            <Button
              type="button"
              variant="tertiary"
              size="small"
              data-testid="params-add"
              onClick={() => {
                setParamError('')
                setParamDraft((prev) => [
                  ...prev,
                  { uid: screenId('param'), key: '', label: '', type: 'string', required: false },
                ])
              }}
            >
              ＋ 添加参数
            </Button>
          </div>
          {paramError && (
            <p className="sc-error" role="alert">
              {paramError}
            </p>
          )}
        </div>
      </Modal>

      <Modal
        open={modal === 'checks'}
        title="发布前检查"
        size="md"
        onClose={() => setModal('')}
        footer={
          <Button type="button" variant="primary" onClick={() => setModal('')}>
            知道了
          </Button>
        }
      >
        <ScreenChecks errors={checks.errors} warnings={checks.warnings} />
      </Modal>

      <Modal
        open={modal === 'templates'}
        title="页面模板与复用"
        size="md"
        onClose={() => setModal('')}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setModal('')}>
              取消
            </Button>
            <Button type="button" variant="primary" disabled={!templateCandidate} onClick={() => applyTemplate(templatePick)} data-testid="template-adopt">
              采纳到草稿
            </Button>
          </>
        }
      >
        <div className="sc-dialog-form">
          <label className="sc-field">
            <span>起步模板</span>
            <Select
              ariaLabel="起步模板"
              value={templatePick}
              options={[
                { label: '区县监管', value: 'county' },
                { label: '企业安全', value: 'enterprise' },
                { label: '纯样式模板', value: 'style' },
              ]}
              onChange={(value) => {
                setTemplatePick(value as ScreenTemplateKey)
                setTemplateCandidate(null)
              }}
            />
          </label>
          <div className="sc-actions">
            <Button type="button" variant="tertiary" size="small" onClick={previewTemplate} data-testid="template-preview">
              查看模板候选
            </Button>
            <Button type="button" variant="tertiary" size="small" onClick={exportStructure} data-testid="template-export">
              导出本页结构
            </Button>
          </div>
          <div className="sc-field">
            <span>导入页面结构</span>
            <label className={buttonClass({ variant: 'tertiary', size: 'small' })}>
              选择文件
              <input
                type="file"
                accept=".json"
                hidden
                data-testid="template-import"
                onChange={(event) => {
                  void importStructure(event.target.files?.[0])
                  event.target.value = ''
                }}
              />
            </label>
          </div>
          <p className="sc-muted">复用结构后重新绑定数据来源与按钮事件；不复制权限、凭据或业务记录。</p>
          {templateCandidate && <StudioCandidateCard candidate={templateCandidate} />}
        </div>
      </Modal>

      <Modal
        open={modal === 'ai'}
        title="AI 调整大屏页面"
        size="md"
        onClose={() => {
          setModal('')
          setAiCandidate(null)
          setAiError('')
        }}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setModal('')}>
              取消
            </Button>
            <Button type="button" variant="primary" disabled={!aiCandidate} onClick={adoptAiCandidate} data-testid="ai-adopt">
              采纳到草稿
            </Button>
          </>
        }
      >
        <div className="sc-dialog-form">
          {selectedOne && (
            <Checkbox
              label={`仅修改选中组件 ${selectedOne.title}`}
              checked={aiOnlySelected}
              onChange={(next) => {
                setAiOnlySelected(next)
                setAiCandidate(null)
              }}
            />
          )}
          <label className="sc-field">
            <span>需求描述</span>
            <Textarea
              rows={5}
              ariaLabel="需求描述"
              value={aiPrompt}
              onChange={(value) => {
                setAiPrompt(value)
                setAiCandidate(null)
              }}
            />
          </label>
          <div className="sc-actions">
            <Button type="button" variant="tertiary" size="small" onClick={aiGenerate} data-testid="ai-generate">
              调用模型生成候选
            </Button>
            <Button type="button" variant="tertiary" size="small" onClick={aiSuggest} data-testid="ai-template">
              查看模板建议
            </Button>
          </div>
          {aiError && <p className="sc-error" role="alert">{aiError}</p>}
          {aiCandidate && <StudioCandidateCard candidate={aiCandidate} />}
        </div>
      </Modal>

      <Modal
        open={modal === 'share'}
        title="分享与访问管理"
        size="md"
        onClose={() => setModal('')}
        footer={
          <Button type="button" variant="primary" onClick={() => setModal('')}>
            完成
          </Button>
        }
      >
        <div className="sc-dialog-form">
          <p className="sc-info">
            分享引用已有正式部署，由本地服务逐请求核验；该服务只监听127.0.0.1，链接用于本机验证。
          </p>
          <div className="sc-actions">
            <Button type="button" variant="tertiary" size="small" disabled data-testid="share-create">
              新建分享
            </Button>
          </div>
          <p className="sc-info">尚无分享入口。先发布，再配置访问范围。</p>
        </div>
      </Modal>

      <Modal
        open={modal === 'canvas'}
        title="画布设置"
        size="lg"
        onClose={() => setModal('')}
        footer={
          <Button type="button" variant="primary" onClick={() => setModal('')} data-testid="canvas-done">
            完成
          </Button>
        }
      >
        <div className="sc-dialog-form">
          <div className="sc-grid2">
            <label className="sc-field">
              <span>宽度</span>
              <Input
                type="number"
                ariaLabel="画布宽度"
                value={String(doc.canvas.width)}
                onChange={(value) => patchCanvas({ width: Math.max(320, Number(value) || doc.canvas.width) })}
              />
            </label>
            <label className="sc-field">
              <span>高度</span>
              <Input
                type="number"
                ariaLabel="画布高度"
                value={String(doc.canvas.height)}
                onChange={(value) => patchCanvas({ height: Math.max(240, Number(value) || doc.canvas.height) })}
              />
            </label>
            <ScreenColorField
              label="背景"
              value={doc.canvas.background}
              palette={palette}
              onChange={(value) => patchCanvas({ background: value })}
            />
            <label className="sc-field">
              <span>对齐网格</span>
              <Input
                type="number"
                ariaLabel="对齐网格"
                value={String(doc.canvas.gridSize ?? 10)}
                onChange={(value) => {
                  const size = Math.max(1, Math.min(100, Number(value) || 10))
                  patchCanvas({ gridSize: size, grid: true })
                }}
              />
            </label>
          </div>
          <label className="sc-field">
            <span>大屏页轮播间隔（秒，0 为手动）</span>
            <Input
              type="number"
              ariaLabel="大屏页轮播间隔"
              value={String(doc.rotation)}
              onChange={(value) => commit({ ...doc, rotation: Math.max(0, Math.min(3600, Number(value) || 0)) })}
            />
          </label>
          <label className="sc-field">
            <span>显示适配</span>
            <Select
              ariaLabel="显示适配"
              value={doc.canvas.fit}
              options={[
                { label: '整屏等比适配', value: 'contain' },
                { label: '铺满裁切', value: 'cover' },
                { label: '原尺寸滚动', value: 'native' },
              ]}
              onChange={(value) => patchCanvas({ fit: value as ScreenDoc['canvas']['fit'] })}
            />
          </label>
          <label className="sc-field">
            <span>页面主题</span>
            <Select
              ariaLabel="页面主题"
              value={doc.theme?.key ?? ''}
              options={[
                { label: '保留自定义样式', value: '' },
                ...SCREEN_THEMES.map((item) => ({ label: item.name, value: item.key })),
              ]}
              onChange={(value) => {
                if (!value) {
                  message.info('已保留当前自定义样式，不套用主题')
                  return
                }
                commit(applyScreenTheme(doc, value))
              }}
            />
          </label>
          <Checkbox
            label="渐变背景"
            checked={doc.canvas.gradient}
            onChange={(next) => patchCanvas({ gradient: next })}
          />
          {doc.canvas.gradient && (
            <ScreenColorField
              label="渐变终点"
              value={doc.canvas.backgroundEnd}
              palette={palette}
              onChange={(value) => patchCanvas({ backgroundEnd: value })}
            />
          )}
          <div className="sc-field">
            <span>背景图片</span>
            <div className="sc-actions">
              <label className={buttonClass({ variant: 'tertiary', size: 'small' })}>
                选择图片
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  hidden
                  data-testid="canvas-background-upload"
                  onChange={(event) => {
                    uploadBackground(event.target.files?.[0])
                    event.target.value = ''
                  }}
                />
              </label>
              {doc.canvas.backgroundImage && (
                <Button
                  type="button"
                  variant="tertiary"
                  size="small"
                  onClick={() => patchCanvas({ backgroundImage: '' })}
                >
                  清除背景图
                </Button>
              )}
            </div>
            <p className="sc-info">
              {doc.canvas.backgroundImage ? '已上传背景图' : '未选择文件'} · 支持 PNG/JPEG/WebP，≤2MB
            </p>
          </div>
          <label className="sc-field">
            <span>图片显示</span>
            <Select
              ariaLabel="图片显示"
              value={doc.canvas.backgroundFit}
              options={[
                { label: '铺满裁切', value: 'cover' },
                { label: '完整显示', value: 'contain' },
                { label: '平铺', value: 'repeat' },
              ]}
              onChange={(value) =>
                patchCanvas({ backgroundFit: value as ScreenDoc['canvas']['backgroundFit'] })
              }
            />
          </label>
          <div className="sc-field">
            <span>遮罩强度</span>
            <Slider
              ariaLabel="遮罩强度"
              value={doc.canvas.mask}
              onChange={(value) => patchCanvas({ mask: value })}
              min={0}
              max={0.9}
              step={0.05}
              formatValue={(value) => value.toFixed(2)}
            />
          </div>
          <p className="sc-info">位置与尺寸保存在当前页面；切换布局不会删除字段、事件或业务数据。</p>
        </div>
      </Modal>

      <Modal
        open={modal === 'binding'}
        title="配置数据绑定"
        size="md"
        onClose={() => setModal('')}
        footer={
          <>
            {bindingDraft && doc.bindings.some((item) => item.id === bindingDraft.id) && (
              <Button type="button" variant="text" tone="danger" onClick={() => removeBinding(bindingDraft)}>
                删除绑定
              </Button>
            )}
            <Button type="button" variant="tertiary" onClick={() => setModal('')}>
              取消
            </Button>
            <Button type="button" variant="primary" onClick={saveBinding}>
              保存绑定
            </Button>
          </>
        }
      >
        {bindingDraft && (
          <div className="sc-dialog-form">
            <label className="sc-field">
              <span>绑定名称</span>
              <Input
                ariaLabel="绑定名称"
                value={bindingDraft.name}
                placeholder="如 隐患趋势"
                onChange={(value) => setBindingDraft({ ...bindingDraft, name: value })}
              />
            </label>
            <label className="sc-field">
              <span>数据来源类型</span>
              <Select
                ariaLabel="数据来源类型"
                value={bindingDraft.kind}
                options={[
                  { label: '静态示例数据', value: 'json' },
                  { label: '数据底座授权资产', value: 'metric' },
                  { label: '本应用只读 API', value: 'api' },
                ]}
                onChange={(value) =>
                  setBindingDraft({ ...bindingDraft, kind: value as ScreenBinding['kind'], sourceId: '' })
                }
              />
            </label>
            {bindingDraft.kind === 'json' ? (
              <label className="sc-field">
                <span>记录数组（JSON）</span>
                <Textarea
                  rows={6}
                  ariaLabel="记录数组"
                  value={bindingRows}
                  placeholder='[{"name":"示例一","value":12}]'
                  onChange={setBindingRows}
                />
              </label>
            ) : (
              <label className="sc-field">
                <span>数据来源</span>
                <Select
                  ariaLabel="数据来源"
                  value={bindingDraft.sourceId}
                  options={[
                    { label: '请选择来源', value: '' },
                    ...SCREEN_ASSETS.filter((item) =>
                      bindingDraft.kind === 'api' ? item.kind === 'api' : item.kind !== 'api',
                    ).map((item) => ({
                      label: `${item.name} · ${item.kind === 'metric' ? '指标数据' : item.kind === 'api' ? 'API' : '标准数据'}`,
                      value: item.id,
                    })),
                  ]}
                  onChange={(value) => {
                    const asset = SCREEN_ASSETS.find((item) => item.id === value)
                    setBindingDraft({
                      ...bindingDraft,
                      sourceId: value,
                      filters: asset?.filters ?? [],
                    })
                  }}
                />
              </label>
            )}
            <label className="sc-field">
              <span>自动刷新秒数（0 不刷新）</span>
              <Input
                type="number"
                ariaLabel="自动刷新秒数"
                value={String(bindingDraft.refresh)}
                onChange={(value) => setBindingDraft({ ...bindingDraft, refresh: Number(value) || 0 })}
              />
            </label>
            <p className="sc-info">
              来源支持筛选：
              {bindingDraft.filters.length ? bindingDraft.filters.join('、') : '无'}
              <br />
              本轮接本地示例数据；接入真实服务时只需替换取数实现，绑定口径不变。
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}
