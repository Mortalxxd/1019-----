import { useMemo, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import Icon from '../../../低代码平台/icons'
import { Checkbox, Collapse, Input, Tabs, Textarea, Select, Button, message } from '../../../components/ds'
import {
  PALETTE_GROUPS,
  PALETTE_TOTAL,
  type StudioField,
  type StudioPage,
} from '../../pageDesignData'
import { validateNode, type FlowPageRef, type StudioFlow } from '../../flowDesignData'
import FlowWorkbench from './FlowWorkbench'
import FormPaper from './FormPaper'
import PageFieldInspector from './PageFieldInspector'
import PageSettingsPanel from './PageSettingsPanel'
import PageSourceView from './PageSourceView'

/** 编辑态：组件库 / 页面大纲 + 画布 + 属性面板 + 页面设置，对齐原型 `.form-builder`。 */

type EditorTab = 'form' | 'flow' | 'settings'

interface PageEditorProps {
  page: StudioPage
  device: 'desktop' | 'mobile'
  canUndo: boolean
  canRedo: boolean
  onDevice: (device: 'desktop' | 'mobile') => void
  onBack: () => void
  onUndo: () => void
  onRedo: () => void
  onPreview: () => void
  onSave: () => void
  onRelease: () => void
  /** 已登记且启用的 API，源码视图里可选 */
  apis: { id: string; name: string }[]
  /** 本页默认流程；由 DesignPage 统一持有，与「流程管理」共用同一份草稿 */
  flow?: StudioFlow
  onFlowChange?: (updater: (flow: StudioFlow) => void) => void
  onFlowSaved?: () => void
  onUpdate: (updater: (page: StudioPage) => StudioPage) => void
}

export default function PageEditor({
  page,
  device,
  canUndo,
  canRedo,
  onDevice,
  onBack,
  onUndo,
  onRedo,
  onPreview,
  onSave,
  onRelease,
  apis,
  flow,
  onFlowChange,
  onFlowSaved,
  onUpdate,
}: PageEditorProps) {
  const [editorTab, setEditorTab] = useState<EditorTab>('form')
  const [editorMode, setEditorMode] = useState<'visual' | 'source'>('visual')
  const [paletteTab, setPaletteTab] = useState<'components' | 'outline'>('components')
  const [propertyTab, setPropertyTab] = useState<'props' | 'events'>('props')
  const [selectedId, setSelectedId] = useState<string>(page.fields[0]?.id ?? '')
  const [canvasMode, setCanvasMode] = useState<'responsive' | 'free'>('responsive')
  const [inspectorWidth, setInspectorWidth] = useState(360)
  /** 从组件库拖组件进画布时给放置区加高亮 */
  const [dragOver, setDragOver] = useState(false)

  /** 右栏宽度可拖拽（原型 290–520px）：向左拖变宽，方向键微调 */
  const startResize = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    const startX = event.clientX
    const startWidth = inspectorWidth
    const onMove = (moveEvent: PointerEvent) => {
      setInspectorWidth(Math.min(520, Math.max(290, startWidth - (moveEvent.clientX - startX))))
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
    setInspectorWidth((current) => Math.min(520, Math.max(290, current + delta)))
  }

  const selectedField = page.fields.find((field) => field.id === selectedId) ?? page.fields[0] ?? null
  const activeFieldId = selectedField?.id ?? ''
  const systemButton = selectedId === 'system:submit' || selectedId === 'system:cancel' ? selectedId : null

  const patchField = (id: string, patch: Partial<StudioField>) => {
    onUpdate((current) => ({
      ...current,
      fields: current.fields.map((field) => (field.id === id ? { ...field, ...patch } : field)),
    }))
  }

  const handleFieldAction = (action: string, fieldId: string) => {
    if (action === 'select') {
      setSelectedId(fieldId)
      setPropertyTab('props')
      return
    }
    onUpdate((current) => {
      const index = current.fields.findIndex((field) => field.id === fieldId)
      if (index < 0) return current
      const fields = [...current.fields]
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
      return { ...current, fields }
    })
  }

  const addField = (type: string, label: string) => {
    const id = `field_${Date.now().toString(36)}`
    onUpdate((current) => ({
      ...current,
      fields: [
        ...current.fields,
        { id, key: id, label, type, placeholder: `请输入${label}` },
      ],
    }))
    setSelectedId(id)
    setPropertyTab('props')
  }

  const flowPageRef: FlowPageRef = useMemo(
    () => ({ id: page.id, name: page.name, type: page.type, fields: page.fields }),
    [page.id, page.name, page.type, page.fields],
  )

  const checkFlow = () => {
    if (!flow) return
    const issues = flow.nodes.flatMap((node) =>
      validateNode(node, flowPageRef).map((issue) => `${node.name}：${issue}`),
    )
    if (issues.length) {
      message.warning(`流程仍有 ${issues.length} 项待完善：${issues[0]}`)
      return
    }
    message.success('流程结构检查通过，可保存草稿后在应用发布中测试')
  }

  return (
    <div className="st-editor">
      <div className="st-editor-bar">
        <Button type="button" variant="text" size="small" onClick={onBack}>
          <Icon name="arrow-left" size={14} />
          返回页面管理
        </Button>
        <span className="st-editor-divider" />
        <strong className="st-editor-name">{page.name}</strong>
        <span className="tag is-blue">{page.pageVersion}</span>
        <div className="st-editor-actions">
          <button type="button" className="st-icon-btn" aria-label="撤销" title="撤销" disabled={!canUndo} onClick={onUndo}>
            <Icon name="undo" />
          </button>
          <button type="button" className="st-icon-btn" aria-label="重做" title="重做" disabled={!canRedo} onClick={onRedo}>
            <Icon name="refresh" />
          </button>
          <Button type="button" variant="tertiary" size="small" onClick={onPreview}>
            <Icon name="eye" size={14} />
            预览
          </Button>
          <Button type="button" variant="tertiary" size="small" onClick={onSave}>
            保存草稿
          </Button>
          <Button type="button" variant="primary" size="small" onClick={onRelease}>
            应用发布
          </Button>
        </div>
      </div>

      <div className="st-editor-tabs">
        <Tabs
          variant="segment"
          ariaLabel="页面设计方式"
          value={editorMode}
          onChange={(key) => setEditorMode(key === 'source' ? 'source' : 'visual')}
          items={[
            { key: 'visual', icon: 'grid', ariaLabel: '组件视图' },
            { key: 'source', label: '〈/〉', ariaLabel: '源码视图' },
          ]}
        />
        <Tabs
          ariaLabel="编辑器分区"
          value={editorTab}
          onChange={(key) => setEditorTab(key as EditorTab)}
          items={[
            { key: 'form', label: '表单设计' },
            { key: 'flow', label: '流程配置' },
            { key: 'settings', label: '页面设置' },
          ]}
        />
      </div>

      {editorMode === 'source' ? (
        <PageSourceView page={page} apis={apis} onUpdate={onUpdate} />
      ) : (
        <>
          {editorTab === 'form' && (
            <div className="st-builder">
          <aside className="st-palette" aria-label="组件库与页面大纲">
            <div className="st-palette-tabs">
              <Tabs
                size="sm"
                ariaLabel="组件库与页面大纲"
                value={paletteTab}
                onChange={(key) => setPaletteTab(key as 'components' | 'outline')}
                items={[
                  { key: 'components', label: '组件库' },
                  { key: 'outline', label: '页面大纲' },
                ]}
              />
            </div>

            <div className="st-palette-scroll">
            {paletteTab === 'components' ? (
              <div className="st-palette-body">
                <div className="st-palette-title">
                  组件库 <span>{PALETTE_TOTAL} 类组件</span>
                </div>
                {PALETTE_GROUPS.map((group) => (
                  <section className="st-palette-group" key={group.name}>
                    <h4>{group.name}</h4>
                    <div className="st-palette-grid">
                      {group.items.map((item) => (
                        <button
                          key={item.type}
                          type="button"
                          draggable
                          onDragStart={(event) => {
                            event.dataTransfer.effectAllowed = 'copy'
                            event.dataTransfer.setData('text/plain', JSON.stringify({ type: item.type, label: item.label }))
                          }}
                          onClick={() => addField(item.type, item.label)}
                        >
                          <Icon name={item.icon} size={16} />
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
                <p className="st-palette-note">
                  点击或拖入组件
                  <br />
                  自定义操作使用“按钮”
                  <br />
                  流程办理按钮由系统提供
                </p>
              </div>
            ) : (
              <nav className="st-outline" aria-label="页面组件大纲">
                <strong>页面内容</strong>
                <small>第 1 栏</small>
                {page.fields.map((field) => (
                  <button
                    key={field.id}
                    type="button"
                    className={selectedId === field.id ? 'is-active' : ''}
                    onClick={() => {
                      setSelectedId(field.id)
                      setPropertyTab('props')
                    }}
                  >
                    {field.label}
                  </button>
                ))}
              </nav>
            )}
            </div>
          </aside>

          <div className="st-builder-stage">
            <nav className="st-breadcrumb-bar" aria-label="当前组件位置">
              <span>页面内容</span>
              <span aria-hidden="true">›</span>
              <span>第 1 栏</span>
            </nav>

            <div className="st-device-bar">
              <span>页面画布</span>
              <Select value={canvasMode} ariaLabel={'页面布局方式'} onChange={(nextValue) => setCanvasMode(nextValue as 'responsive' | 'free')} options={[{ label: '自适应布局', value: 'responsive' }, { label: '自由定位布局', value: 'free' }]} />
              <Tabs
                variant="segment"
                ariaLabel="画布终端"
                value={device}
                onChange={(key) => onDevice(key as 'desktop' | 'mobile')}
                items={[
                  { key: 'desktop', icon: 'device-desktop', ariaLabel: 'PC' },
                  { key: 'mobile', icon: 'device-mobile', ariaLabel: '移动端' },
                ]}
              />
              <span className="st-device-label">{device === 'desktop' ? 'PC' : '移动端'}</span>
            </div>

            <div className="st-canvas">
              <div
                className={`st-canvas-sheet${dragOver ? ' is-dragover' : ''}`}
                onDragOver={(event) => {
                  if (!event.dataTransfer.types.includes('text/plain')) return
                  event.preventDefault()
                  event.dataTransfer.dropEffect = 'copy'
                  if (!dragOver) setDragOver(true)
                }}
                onDragLeave={(event) => {
                  if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
                  setDragOver(false)
                }}
                onDrop={(event) => {
                  const raw = event.dataTransfer.getData('text/plain')
                  setDragOver(false)
                  if (!raw) return
                  event.preventDefault()
                  try {
                    const payload = JSON.parse(raw) as { type?: string; label?: string }
                    if (payload.type && payload.label) addField(payload.type, payload.label)
                  } catch {
                    /* 非组件拖拽（例如从外部拖入文本），忽略 */
                  }
                }}
              >
                <FormPaper
                  page={page}
                  mode="canvas"
                  device={device}
                  selectedField={activeFieldId}
                  onFieldAction={handleFieldAction}
                />
                {page.type === 'workflow' && (
                  <div className="st-system-actions">
                  <button
                    type="button"
                    className={systemButton === 'system:cancel' ? 'is-selected' : ''}
                    onClick={() => {
                      setSelectedId('system:cancel')
                      setPropertyTab('props')
                    }}
                  >
                    {page.settings.workflowButtons.cancelLabel}
                  </button>
                  <button
                    type="button"
                    className={`is-primary${systemButton === 'system:submit' ? ' is-selected' : ''}`}
                    onClick={() => {
                      setSelectedId('system:submit')
                      setPropertyTab('props')
                    }}
                  >
                    {page.settings.workflowButtons.submitLabel}
                  </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div
            className="st-inspector-resizer"
            role="separator"
            aria-label="调整属性面板宽度"
            aria-orientation="vertical"
            tabIndex={0}
            aria-valuenow={inspectorWidth}
            aria-valuemin={290}
            aria-valuemax={520}
            onPointerDown={startResize}
            onKeyDown={nudgeInspector}
          />
          {systemButton ? (
            <aside className="st-props" aria-label="流程按钮属性" style={{ width: inspectorWidth }}>
              <div className="st-prop-tabs">
                <Tabs
                  size="sm"
                  ariaLabel="流程按钮属性"
                  value={propertyTab}
                  onChange={(key) => setPropertyTab(key as 'props' | 'events')}
                  items={[
                    { key: 'props', label: '组件设置' },
                    { key: 'events', label: '数据与交互' },
                  ]}
                />
              </div>
              <header className="st-prop-head">
                <strong>{systemButton === 'system:submit' ? '流程提交按钮' : '取消按钮'}</strong>
                <small>系统按钮 · <code>{systemButton}</code></small>
              </header>
              <div className="st-prop-scroll">
                <div className="st-prop-group">
                  {propertyTab === 'props' ? (
                    <label className="st-field">
                      <span className="st-field-label is-required">按钮文案</span>
                      <Input
                        maxLength={30}
                        value={
                          systemButton === 'system:submit'
                            ? page.settings.workflowButtons.submitLabel
                            : page.settings.workflowButtons.cancelLabel
                        }
                        onChange={(nextValue) =>
                          onUpdate((current) => ({
                            ...current,
                            settings: {
                              ...current.settings,
                              workflowButtons: {
                                ...current.settings.workflowButtons,
                                [systemButton === 'system:submit' ? 'submitLabel' : 'cancelLabel']: nextValue,
                              },
                            },
                          }))
                        }
                      />
                    </label>
                  ) : (
                    <p className="st-prop-note">
                      {systemButton === 'system:submit'
                        ? '按页面权限校验并保存，成功后发起本页默认流程。'
                        : '退出本次填写，不提交业务记录。'}
                      流程及办理按钮在「流程配置」中维护。
                    </p>
                  )}
                </div>
              </div>
            </aside>
          ) : (
            <PageFieldInspector
              field={selectedField}
              page={page}
              width={inspectorWidth}
              onPatch={(patch) => selectedField && patchField(selectedField.id, patch)}
              onPatchConfig={(patch) =>
                selectedField &&
                patchField(selectedField.id, { config: { ...(selectedField.config ?? {}), ...patch } })
              }
            />
          )}
        </div>
      )}

      {editorTab === 'flow' &&
        (flow && onFlowChange ? (
          <FlowWorkbench
            flow={flow}
            page={flowPageRef}
            onChange={onFlowChange}
            onSaved={onFlowSaved}
            tag={<span className="tag is-light">{page.flowVersion}</span>}
            actions={
              <Button type="button" variant="tertiary" size="small" onClick={checkFlow}>
                流程检查
              </Button>
            }
          />
        ) : (
          <div className="st-flow-tab">
            <header>
              <h2>配置本页流程</h2>
              <p>表单提交成功后，按本页流程办理。</p>
            </header>
            <p className="st-inspector-note">
              当前页面还没有默认流程。流程页面的默认流程随页面一起创建，可在「流程管理」中查看。
            </p>
          </div>
        ))}

      {editorTab === 'settings' && (
        <PageSettingsPanel
          value={page.settings}
          onSave={onSave}
          onChange={(patch) => onUpdate((current) => ({ ...current, settings: { ...current.settings, ...patch } }))}
          basicExtra={
            page.type === 'form' ? (
              <>
                <label className="st-field">
                  <span className="st-field-label">PC 默认布局</span>
                  <Select
                    defaultValue={'two'}
                    options={[
                      { label: '一列', value: 'one' },
                      { label: '两列', value: 'two' },
                    ]}
                  />
                  <small>用于未放入布局组件的内容；布局组件按自身分栏，移动端默认纵向排列。</small>
                </label>
                <label className="st-field">
                  <span className="st-field-label">页面用途</span>
                  <Select
                    value={page.settings.dataEntry}
                    onChange={(nextValue) =>
                      onUpdate((current) => ({
                        ...current,
                        settings: {
                          ...current.settings,
                          dataEntry: nextValue as StudioPage['settings']['dataEntry'],
                        },
                      }))
                    }
                    options={[
                      { label: '人工录入与维护', value: 'manual' },
                      { label: '仅查询与展示', value: 'readonly' },
                      { label: '由服务生成数据', value: 'service' },
                    ]}
                  />
                  <small>仅查询页面与服务生成页面不开放人工新增、编辑和删除；业务按钮仍按各自事件授权。</small>
                </label>
              </>
            ) : undefined
          }
        />
      )}
        </>
      )}
    </div>
  )
}
