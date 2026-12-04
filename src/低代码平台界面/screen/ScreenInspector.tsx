/**
 * 右栏：组件属性。
 *
 * 口径取自原型「页面设计 → 大屏设计」的检查器：
 * - 顶部两页签：组件设置 / 数据与交互（原型 `pages.js` 的 `.property-tabs`）；
 * - 页签之上是「位置与尺寸」（横向位置/纵向位置/宽度/高度/层级，原型 `.uv-box-settings`）；
 * - 组件设置下按原型 `UnifiedVisualSettings` 的分节：
 *   展示内容 → 动态比较样式（指标卡）→ 查询复用 → 数据绑定；
 * - 数据与交互下是动作设置（原型「点击组件或数据项」）。
 *
 * 颜色统一用「色块 + #RRGGBB 输入」而不是原生取色器：中台组件库里没有取色器，
 * 用原生 input[type=color] 会绕开规范；色块可直接点当前主题色板里的 12 色。
 */

import { useState } from 'react'
import type { ReactNode } from 'react'
import { Button, Checkbox, Collapse, Input, Select, Switch, Tabs, Textarea, Upload, type UploadFile } from '../../components/ds'
import { SCREEN_ASSETS, SCREEN_DISTRICTS, screenDemoOf } from './screenAssets'
import ScreenColorField from './ScreenColorField'
import { SCREEN_GEO_PRESETS, parseScreenGeo } from './screenGeo'
import {
  SCREEN_DATA_TYPES,
  isScreenFieldType,
  screenThemeOf,
  type ScreenBinding,
  type ScreenComponent,
  type ScreenComponentState,
  type ScreenComparison,
  type ScreenDoc,
  type ScreenGeoBoundary,
} from './screenData'

type PanelTab = 'props' | 'event'

const KIND_LABEL: Record<ScreenBinding['kind'], string> = {
  json: '静态示例数据',
  api: '本应用只读 API',
  standard: '数据底座授权资产',
  metric: '数据底座指标',
}

const STATE_OPTIONS: { label: string; value: ScreenComponentState }[] = [
  { label: '普通', value: 'normal' },
  { label: '禁用交互', value: 'disabled' },
  { label: '只读展示', value: 'readonly' },
  { label: '隐藏', value: 'hidden' },
]

const CHART_SERIES_TYPES = ['line', 'area', 'stacked']

interface ScreenInspectorProps {
  doc: ScreenDoc
  component: ScreenComponent | null
  selection: string[]
  onPatch: (patch: Partial<ScreenComponent>) => void
  onPatchBinding: (id: string, patch: Partial<ScreenBinding>) => void
  onResetThemeStyle: () => void
  onAlign: (kind: 'x' | 'y' | 'space') => void
  onOpenBinding: (binding: ScreenBinding | null) => void
  /** 打开全部绑定的管理抽屉 */
  onManageBindings: () => void
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="sc-field">
      <span>{label}</span>
      {children}
    </label>
  )
}

function NumberField({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string
  value: number | null | undefined
  min?: number
  max?: number
  step?: number
  onChange: (value: number) => void
}) {
  return (
    <Row label={label}>
      <Input
        type="number"
        ariaLabel={label}
        min={min}
        max={max}
        value={value === null || value === undefined ? '' : String(value)}
        onChange={(next) => onChange(Number(next))}
      />
    </Row>
  )
}

function ColorField({
  label,
  value,
  palette,
  onChange,
}: {
  label: string
  value: string
  palette: string[]
  onChange: (value: string) => void
}) {
  return <ScreenColorField label={label} value={value} palette={palette} onChange={onChange} />
}

/**
 * 区域地图的边界：内置行政区 + 获权边界上传（原型「获权行政边界 GeoJSON」）。
 * 上传规则与错误文案照抄原型 `uploadGeo`，不另立一套。
 */
function MapBoundaryFields({
  component,
  onPatch,
}: {
  component: ScreenComponent
  onPatch: (patch: Partial<ScreenComponent>) => void
}) {
  const [error, setError] = useState('')
  /** 每次选完文件就换 key 重置上传器，否则错误文件会占住唯一位，用户改好文件也传不进来 */
  const [attempt, setAttempt] = useState(0)
  const boundary = component.geoBoundary ?? 'demo'
  const options = [
    { label: '示例区域（未上传边界）', value: 'demo' },
    ...SCREEN_GEO_PRESETS.map((item) => ({ label: item.label, value: item.id })),
    ...(component.geojson ? [{ label: '自定义边界（已上传）', value: 'custom' }] : []),
  ]

  const readFile = async (files: UploadFile[]) => {
    const file = files[files.length - 1]?.originFile
    setAttempt((value) => value + 1)
    if (!file) return
    const result = parseScreenGeo(await file.text(), file.size)
    if (result.error) {
      setError(result.error)
      return
    }
    setError('')
    onPatch({ geojson: result.geojson ?? null, geoBoundary: 'custom' })
  }

  return (
    <>
      <Row label="区域边界">
        <Select
          ariaLabel="区域边界"
          value={boundary}
          options={options}
          onChange={(value) => onPatch({ geoBoundary: value as ScreenGeoBoundary })}
        />
      </Row>
      <Upload
        key={`${component.id}-${attempt}`}
        accept=".json,.geojson"
        maxSizeMB={1}
        maxCount={1}
        hint="上传获权行政边界 GeoJSON，单个不超过 1MB"
        onChange={readFile}
      />
      <p className="sc-info">区域名称使用 properties.name 与数据维度匹配。未上传时仅呈现示意区域。</p>
      {error && <p className="sc-error">{error}</p>}
      {component.geojson && (
        <Button
          variant="tertiary"
          size="small"
          onClick={() => {
            setError('')
            onPatch({ geojson: null, geoBoundary: 'demo' })
          }}
        >
          清除已上传边界
        </Button>
      )}
    </>
  )
}

export default function ScreenInspector({
  doc,
  component,
  selection,
  onPatch,
  onPatchBinding,
  onResetThemeStyle,
  onAlign,
  onOpenBinding,
  onManageBindings,
}: ScreenInspectorProps) {
  const [tab, setTab] = useState<PanelTab>('props')
  const [open, setOpen] = useState<string[]>(['content'])
  const preset = screenThemeOf(doc.theme?.key)
  const palette = doc.theme?.palette ?? preset.palette
  const pageComponentCount = doc.pages.reduce((sum, page) => sum + page.components.length, 0)

  if (!component) {
    return (
      <aside className="sc-right" aria-label="组件属性">
        <div className="sc-inspector-empty">
          选择组件，配置样式、数据和交互。
          <br />
          <br />
          全部页面共 {pageComponentCount} 个组件
        </div>
      </aside>
    )
  }

  const binding = doc.bindings.find((item) => item.id === component.bindingId)
  const asset = SCREEN_ASSETS.find((item) => item.id === binding?.sourceId)
  const demo = screenDemoOf(component.type)
  const fields = asset?.fields ?? demo?.fields ?? []
  const needsData = SCREEN_DATA_TYPES.includes(component.type)
  const isField = isScreenFieldType(component.type)
  const state = component.state ?? 'normal'
  const comparison: ScreenComparison = component.comparison ?? {
    enabled: false,
    field: '',
    label: '环比',
    unit: '%',
    precision: 2,
    placement: 'secondary',
    showArrow: true,
    positiveColor: '#e5484d',
    zeroColor: preset.theme.sub,
    negativeColor: '#30a46c',
  }

  const toggleSection = (keys: string[], key: string, nextOpen: boolean) => {
    if (nextOpen) {
      if (!keys.includes(key)) setOpen([...keys, key])
    } else {
      setOpen(keys.filter((item) => item !== key))
    }
  }

  const setComparison = (patch: Partial<ScreenComparison>) =>
    onPatch({ comparison: { ...comparison, ...patch } })

  /* ---------------- 组件设置 ---------------- */

  const contentItems: { key: string; title: string; children: ReactNode }[] = [
    {
      key: 'content',
      title: '展示内容',
      children: (
        <>
          <Row label="标题">
            <Input ariaLabel="标题" value={component.title} onChange={(value) => onPatch({ title: value })} />
          </Row>

          {component.type === 'text' && (
            <Row label="文本">
              <Textarea rows={3} ariaLabel="文本" value={component.text} onChange={(value) => onPatch({ text: value })} />
            </Row>
          )}
          {component.type === 'image' && (
            <Row label="图片地址">
              <Input ariaLabel="图片地址" value={component.bgImage} placeholder="https://…" onChange={(value) => onPatch({ bgImage: value })} />
            </Row>
          )}

          {isField && (
            <>
              <Row label="占位提示">
                <Input
                  ariaLabel="占位提示"
                  value={component.placeholder ?? ''}
                  onChange={(value) => onPatch({ placeholder: value })}
                />
              </Row>
              <Row label="描述">
                <Textarea
                  rows={2}
                  ariaLabel="描述"
                  value={component.description ?? ''}
                  onChange={(value) => onPatch({ description: value })}
                />
              </Row>
              {['fc-radio', 'fc-checkbox', 'fc-select', 'fc-multiselect'].includes(component.type) && (
                <Row label="选项（每行一项）">
                  <Textarea
                    rows={3}
                    ariaLabel="选项"
                    value={(component.options ?? []).join('\n')}
                    onChange={(value) =>
                      onPatch({ options: value.split('\n').map((item) => item.trim()).filter(Boolean) })
                    }
                  />
                </Row>
              )}
              <Checkbox
                label="必填"
                checked={Boolean(component.required)}
                onChange={(next) => onPatch({ required: next })}
              />
            </>
          )}

          {/* 颜色控件自带「色块 + 十六进制 + 箭头」，最小宽度 132px，塞进两列会互相压住，各占一行 */}
          <ColorField label="文字颜色" value={component.color} palette={palette} onChange={(value) => onPatch({ color: value })} />
          <ColorField
            label="背景颜色"
            value={component.background}
            palette={palette}
            onChange={(value) => onPatch({ background: value })}
          />
          <div className="sc-grid2">
            <NumberField label="高度" value={component.h} min={40} max={4320} onChange={(value) => onPatch({ h: value })} />
            <NumberField label="字号" value={component.fontSize} min={10} max={200} onChange={(value) => onPatch({ fontSize: value })} />
          </div>

          <Checkbox
            label="透明背景"
            checked={Boolean(component.transparentBackground)}
            onChange={(next) => onPatch({ transparentBackground: next })}
          />

          {/* 文本 / 时钟默认不画底；配了背景图才铺图，用于顶部标题底板这类素材 */}
          {(component.type === 'text' || component.type === 'clock') && (
            <>
              <Row label="背景图地址">
                <Input
                  ariaLabel="背景图地址"
                  value={component.bgImage}
                  placeholder="https://…"
                  onChange={(value) => onPatch({ bgImage: value })}
                />
              </Row>
              <Row label="背景图填充">
                <Select
                  ariaLabel="背景图填充"
                  value={component.bgFit}
                  options={[
                    { label: '拉伸铺满', value: 'stretch' },
                    { label: '等比覆盖', value: 'cover' },
                    { label: '等比适应', value: 'contain' },
                    { label: '平铺', value: 'repeat' },
                  ]}
                  onChange={(value) => onPatch({ bgFit: value as ScreenComponent['bgFit'] })}
                />
              </Row>
            </>
          )}

          {needsData && (
            <div className="sc-grid2">
              <NumberField
                label="标题字号"
                value={component.titleFontSize || 14}
                min={10}
                max={100}
                onChange={(value) => onPatch({ titleFontSize: value })}
              />
              <NumberField
                label="单位字号"
                value={component.unitFontSize ?? 20}
                min={10}
                max={100}
                onChange={(value) => onPatch({ unitFontSize: value })}
              />
            </div>
          )}

          <div className="sc-grid2">
            <Row label="状态">
              <Select
                ariaLabel="状态"
                value={state}
                options={STATE_OPTIONS}
                onChange={(value) => onPatch({ state: value as ScreenComponentState })}
              />
            </Row>
            <NumberField
              label="透明度"
              value={component.opacity}
              min={0}
              max={1}
              step={0.1}
              onChange={(value) => onPatch({ opacity: value })}
            />
          </div>
          <Checkbox
            label="显示边框"
            checked={component.borderWidth > 0}
            onChange={(next) => onPatch({ borderWidth: next ? 1 : 0 })}
          />

          {needsData && (
            <div className="sc-grid2">
              <Row label="单位">
                <Input ariaLabel="单位" value={component.unit} onChange={(value) => onPatch({ unit: value })} />
              </Row>
              <NumberField
                label="小数位数"
                value={component.precision}
                min={0}
                max={10}
                onChange={(value) => onPatch({ precision: value })}
              />
            </div>
          )}
        </>
      ),
    },
  ]

  if (component.type === 'map') {
    contentItems.push({
      key: 'geo',
      title: '区域边界',
      children: (
        <MapBoundaryFields component={component} onPatch={onPatch} />
      ),
    })
  }

  if (component.type === 'metric') {
    contentItems.push({
      key: 'comparison',
      title: '动态比较样式',
      children: (
        <>
          <Checkbox
            label="启用比较样式"
            checked={comparison.enabled}
            onChange={(next) => setComparison({ enabled: next })}
          />
          {comparison.enabled && (
            <>
              <Row label="显示位置">
                <Select
                  ariaLabel="显示位置"
                  value={comparison.placement}
                  options={[
                    { label: '主指标下方', value: 'secondary' },
                    { label: '主指标本身', value: 'value' },
                  ]}
                  onChange={(value) => setComparison({ placement: value as ScreenComparison['placement'] })}
                />
              </Row>
              <Row label="比较字段">
                <Select
                  ariaLabel="比较字段"
                  value={comparison.field}
                  options={[{ label: '请选择数值字段', value: '' }, ...fields.map((field) => ({ label: field.label, value: field.key }))]}
                  onChange={(value) => setComparison({ field: value })}
                />
              </Row>
              {comparison.placement === 'secondary' && (
                <div className="sc-grid2">
                  <Row label="比较标题">
                    <Input ariaLabel="比较标题" value={comparison.label} onChange={(value) => setComparison({ label: value })} />
                  </Row>
                  <Row label="比较单位">
                    <Input ariaLabel="比较单位" value={comparison.unit} onChange={(value) => setComparison({ unit: value })} />
                  </Row>
                </div>
              )}
              <NumberField
                label="比较小数位"
                value={comparison.precision}
                min={0}
                max={10}
                onChange={(value) => setComparison({ precision: value })}
              />
              <Checkbox
                label="显示方向箭头"
                checked={comparison.showArrow}
                onChange={(next) => setComparison({ showArrow: next })}
              />
              <ColorField
                label="大于0颜色"
                value={comparison.positiveColor}
                palette={palette}
                onChange={(value) => setComparison({ positiveColor: value })}
              />
              <ColorField
                label="等于0颜色"
                value={comparison.zeroColor}
                palette={palette}
                onChange={(value) => setComparison({ zeroColor: value })}
              />
              <ColorField
                label="小于0颜色"
                value={comparison.negativeColor}
                palette={palette}
                onChange={(value) => setComparison({ negativeColor: value })}
              />
              <p className="sc-info">按来源原值判断方向；颜色由你定义，不重算环比。</p>
            </>
          )}
        </>
      ),
    })
  }

  if (needsData) {
    contentItems.push({
      key: 'reuse',
      title: '查询复用',
      children: (
        <>
          <Row label="已命名绑定">
            <Select
              ariaLabel="已命名绑定"
              value={component.bindingId}
              options={[
                { label: '独立查询（未复用）', value: '' },
                ...doc.bindings.map((item) => ({ label: `${item.name} · ${KIND_LABEL[item.kind]}`, value: item.id })),
              ]}
              onChange={(value) => onPatch({ bindingId: value })}
            />
          </Row>
          <div className="sc-actions">
            <Button type="button" variant="tertiary" size="small" onClick={() => onOpenBinding(binding ?? null)}>
              {binding ? '编辑当前绑定' : '新建数据绑定'}
            </Button>
            <Button type="button" variant="text" size="small" onClick={onManageBindings}>
              管理全部绑定
            </Button>
          </div>
          <p className="sc-info">多个组件选同一条绑定即共用来源与刷新策略；字段映射仍各自配置。</p>
        </>
      ),
    })

    contentItems.push({
      key: 'binding',
      title: '数据绑定',
      children: binding ? (
        <>
          <Row label="数据来源">
            <Select
              ariaLabel="数据来源"
              value={binding.kind}
              options={[
                { label: KIND_LABEL.json, value: 'json' },
                { label: KIND_LABEL.api, value: 'api' },
                { label: KIND_LABEL.standard, value: 'standard' },
                ...(binding.kind === 'metric' ? [{ label: KIND_LABEL.metric, value: 'metric' }] : []),
              ]}
              onChange={(value) =>
                onPatchBinding(binding.id, {
                  kind: value as ScreenBinding['kind'],
                  sourceId: value === 'json' ? '' : binding.sourceId,
                })
              }
            />
          </Row>

          {binding.kind === 'json' ? (
            <p className="sc-info">静态示例数据在「{binding.name}」的绑定配置里维护记录数组。</p>
          ) : (
            <>
              <Row label="结果路径">
                <Input
                  ariaLabel="结果路径"
                  value={binding.responsePath}
                  placeholder="items"
                  onChange={(value) => onPatchBinding(binding.id, { responsePath: value })}
                />
              </Row>
              <Row label={binding.kind === 'api' ? '只读 API' : '授权资产'}>
                <Select
                  ariaLabel={binding.kind === 'api' ? '只读 API' : '授权资产'}
                  value={binding.sourceId}
                  options={[
                    { label: '请选择', value: '' },
                    ...SCREEN_ASSETS.filter((item) =>
                      binding.kind === 'api' ? item.kind === 'api' : item.kind !== 'api',
                    ).map((item) => ({ label: item.name, value: item.id })),
                  ]}
                  onChange={(value) => onPatchBinding(binding.id, { sourceId: value })}
                />
              </Row>
            </>
          )}

          {component.type !== 'table' && (
            <>
              <Row label="维度字段">
                <Select
                  ariaLabel="维度字段"
                  value={component.mapping.label}
                  options={fields.map((field) => ({ label: `${field.label} · ${field.key}`, value: field.key }))}
                  onChange={(value) => onPatch({ mapping: { ...component.mapping, label: value } })}
                />
              </Row>
              <Row label="数值字段">
                <Select
                  ariaLabel="数值字段"
                  value={component.mapping.value}
                  options={fields.map((field) => ({ label: `${field.label} · ${field.key}`, value: field.key }))}
                  onChange={(value) => onPatch({ mapping: { ...component.mapping, value: value } })}
                />
              </Row>
            </>
          )}

          {component.type === 'table' && (
            <>
              <Row label="显示列">
                <div className="sc-checkset">
                  {fields.map((field) => (
                    <Checkbox
                      key={field.key}
                      label={field.label}
                      checked={component.mapping.columns.includes(field.key)}
                      onChange={(next) =>
                        onPatch({
                          mapping: {
                            ...component.mapping,
                            columns: next
                              ? [...component.mapping.columns, field.key]
                              : component.mapping.columns.filter((key) => key !== field.key),
                          },
                        })
                      }
                    />
                  ))}
                </div>
              </Row>
              <Row label="每页条数">
                <Select
                  ariaLabel="每页条数"
                  value={String(component.limit || 10)}
                  options={[10, 20, 50, 100].map((size) => ({ label: String(size), value: String(size) }))}
                  onChange={(value) => onPatch({ limit: Number(value) })}
                />
              </Row>
            </>
          )}

          {CHART_SERIES_TYPES.includes(component.type) && (
            <Row label="系列字段">
              <Select
                ariaLabel="系列字段"
                value={component.mapping.series ?? ''}
                options={[{ label: '请选择', value: '' }, ...fields.map((field) => ({ label: field.label, value: field.key }))]}
                onChange={(value) => onPatch({ mapping: { ...component.mapping, series: value } })}
              />
            </Row>
          )}

          <Row label="查询参数">
            <div className="sc-checkset">
              <Checkbox
                label="辖区"
                checked={binding.filters.includes('district')}
                onChange={(next) =>
                  onPatchBinding(binding.id, {
                    filters: next
                      ? [...new Set([...binding.filters, 'district'])]
                      : binding.filters.filter((key) => key !== 'district'),
                  })
                }
              />
              <Checkbox
                label="日期区间"
                checked={binding.filters.includes('dateFrom')}
                onChange={(next) =>
                  onPatchBinding(binding.id, {
                    filters: next
                      ? [...new Set([...binding.filters, 'dateFrom', 'dateTo'])]
                      : binding.filters.filter((key) => key !== 'dateFrom' && key !== 'dateTo'),
                  })
                }
              />
            </div>
          </Row>

          <NumberField
            label="自动刷新间隔（秒，0 为不刷新）"
            value={binding.refresh}
            min={0}
            max={3600}
            onChange={(value) => onPatchBinding(binding.id, { refresh: value })}
          />

          <p className="sc-info">
            {asset ? `${asset.grain} · ${asset.unit}` : '静态数据'}
            {asset ? <br /> : null}
            {asset?.period}
            {asset ? <br /> : null}
            数据水位：本地示例 · 2026-11-04
          </p>
        </>
      ) : (
        <>
          <p className="sc-info">
            尚未绑定数据，画布用示例数据预览（{fields.length} 个字段）。
            <br />
            绑定后自动改用真实来源，示例数据不参与发布取数。
          </p>
          <div className="sc-actions">
            <Button type="button" variant="primary" size="small" onClick={() => onOpenBinding(null)}>
              新建数据绑定
            </Button>
          </div>
        </>
      ),
    })
  }

  /* ---------------- 数据与交互 ---------------- */

  const eventContent = (
    <div className="sc-panel-body">
      <Row label="点击动作">
        <Select
          ariaLabel="点击动作"
          value={component.interaction.action}
          options={[
            { label: '不执行', value: 'none' },
            { label: '打开大屏页面', value: 'page' },
            { label: '更新全屏筛选', value: 'filter' },
          ]}
          onChange={(value) =>
            onPatch({ interaction: { ...component.interaction, action: value as ScreenComponent['interaction']['action'] } })
          }
        />
      </Row>
      {component.interaction.action === 'page' && (
        <Row label="目标页面">
          <Select
            ariaLabel="目标页面"
            value={component.interaction.target}
            options={[
              { label: '请选择', value: '' },
              ...doc.pages.map((page) => ({ label: page.name, value: page.id })),
            ]}
            onChange={(value) => onPatch({ interaction: { ...component.interaction, target: value } })}
          />
        </Row>
      )}
      {component.interaction.action === 'filter' && (
        <>
          <Row label="来源字段">
            <Select
              ariaLabel="来源字段"
              value={component.interaction.field}
              options={fields.map((field) => ({ label: field.label, value: field.key }))}
              onChange={(value) => onPatch({ interaction: { ...component.interaction, field: value } })}
            />
          </Row>
          <Row label="目标筛选">
            <Select
              ariaLabel="目标筛选"
              value={component.interaction.parameter}
              options={[
                { label: '区域', value: 'district' },
                { label: '风险码', value: 'risk' },
              ]}
              onChange={(value) =>
                onPatch({ interaction: { ...component.interaction, parameter: value as 'district' | 'risk' } })
              }
            />
          </Row>
        </>
      )}
      <p className="sc-info">
        跳转继承当前获权范围；无可用字段时不执行，不调用写业务接口。
        <br />
        可选辖区：{SCREEN_DISTRICTS.join('、')}
      </p>
    </div>
  )

  return (
    <aside className="sc-right" aria-label="组件属性">
      <div className="sc-prop-tabs">
        <Tabs
          ariaLabel="组件属性分区"
          size="sm"
          variant="segment"
          value={tab}
          onChange={(key) => setTab(key as PanelTab)}
          items={[
            { key: 'props', label: '组件设置' },
            { key: 'event', label: '数据与交互' },
          ]}
        />
      </div>

      <div className="sc-prop-scroll">
        {selection.length > 1 && (
          <div className="sc-actions">
            <Button type="button" variant="tertiary" size="small" onClick={() => onAlign('x')}>
              左对齐
            </Button>
            <Button type="button" variant="tertiary" size="small" onClick={() => onAlign('y')}>
              顶对齐
            </Button>
            <Button type="button" variant="tertiary" size="small" onClick={() => onAlign('space')}>
              水平等距
            </Button>
          </div>
        )}

        {tab === 'props' ? (
          <>
            <div className="sc-box-settings">
              <h4>位置与尺寸</h4>
              <div className="sc-grid2">
                <NumberField label="横向位置" value={component.x} onChange={(value) => onPatch({ x: value })} />
                <NumberField label="纵向位置" value={component.y} onChange={(value) => onPatch({ y: value })} />
                <NumberField label="宽度" value={component.w} min={30} onChange={(value) => onPatch({ w: value })} />
                <NumberField label="高度" value={component.h} min={25} onChange={(value) => onPatch({ h: value })} />
                <NumberField label="层级" value={component.z} min={0} onChange={(value) => onPatch({ z: value })} />
              </div>
            </div>

            <div className="sc-panel-body">
              <Collapse
                ghost
                compact
                ariaLabel="组件设置分组"
                value={open}
                onChange={setOpen}
                items={contentItems as never}
              />
              <Button type="button" variant="tertiary" size="small" onClick={onResetThemeStyle}>
                恢复主题样式
              </Button>
            </div>
          </>
        ) : (
          eventContent
        )}
      </div>
    </aside>
  )
}
