/**
 * 大屏组件内容：数据展示与表单控件的正文与标题栏。
 *
 * 分工：`ScreenCanvas` 负责摆放与选中，这里只管「框里面画什么」。
 * 7 类图表统一走 `ScreenChart`（VChart），区域地图在 `ScreenChart` 里转给自绘 SVG 的 `ScreenMap`，
 * 表单控件走 `ScreenFieldVisual`，其余面板类组件用中台标记与语义变量。
 */

import { useEffect, useMemo, useState } from 'react'
import Icon from '../../低代码平台/icons'
import { Pagination, Select } from '../../components/ds'
import ScreenChart from './ScreenChart'
import ScreenFieldVisual from './ScreenFieldVisual'
import { screenAssetOf, screenDemoOf, screenRows, SCREEN_DISTRICTS, type ScreenFilters } from './screenAssets'
import {
  SCREEN_CHART_TYPES,
  isScreenFieldType,
  screenThemeOf,
  type ScreenBinding,
  type ScreenComponent,
} from './screenData'
import { bareBackdrop, dividerStyle, frameStyle, isBare, textStyle, titleBarStyle } from './screenStyle'

interface ScreenVisualProps {
  component: ScreenComponent
  themeKey: string
  bindings: ScreenBinding[]
  filters?: ScreenFilters
  runtime?: boolean
  onInteract?: (component: ScreenComponent, row: Record<string, unknown>) => void
  onFilterChange?: (value: string) => void
}

const TABLE_PAGE_SIZE = 5

function formatValue(value: unknown, precision = 0) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '—'
  return num.toLocaleString('zh-CN', { minimumFractionDigits: precision, maximumFractionDigits: precision })
}

export default function ScreenVisual({
  component,
  themeKey,
  bindings,
  filters,
  runtime = false,
  onInteract,
  onFilterChange,
}: ScreenVisualProps) {
  const [now, setNow] = useState(() => new Date().toLocaleString('zh-CN', { hour12: false }))
  const [page, setPage] = useState(1)
  const preset = screenThemeOf(themeKey)

  useEffect(() => {
    if (component.type !== 'clock') return
    const timer = window.setInterval(() => setNow(new Date().toLocaleString('zh-CN', { hour12: false })), 1000)
    return () => window.clearInterval(timer)
  }, [component.type])

  /** bindingId 只是「命名绑定」的 id，取数要换成它的 sourceId */
  const binding = useMemo(
    () => bindings.find((item) => item.id === component.bindingId),
    [bindings, component.bindingId],
  )
  const asset = binding?.sourceId ? screenAssetOf(binding.sourceId) : undefined
  /** 静态示例数据：绑定自己带记录数组 */
  const staticRows = binding?.kind === 'json' ? binding.rows : undefined
  /** 未绑定 → 用组件自带的示例数据渲染，标「示例数据」，只服务设计预览 */
  const demo = !asset && !staticRows ? screenDemoOf(component.type) : undefined
  const fields = useMemo(() => {
    if (asset) return asset.fields
    if (staticRows?.length) {
      return Object.keys(staticRows[0]).map((key) => ({
        key,
        label: key,
        type: typeof staticRows[0][key] === 'number' ? ('number' as const) : ('string' as const),
      }))
    }
    return demo?.fields ?? []
  }, [asset, staticRows, demo])
  const unit = component.unit || asset?.unit || demo?.unit || ''

  const rows = useMemo(() => {
    if (asset) return screenRows(asset.id, filters)
    if (staticRows) return staticRows
    return demo?.rows ?? []
  }, [asset?.id, staticRows, demo, filters?.district])

  const pick = (row: Record<string, unknown>) => {
    if (!runtime) return
    onInteract?.(component, row)
  }

  const titleVisible = component.titleVisible !== false
  const titlePosition = component.titlePosition ?? 'inside'
  const head =
    titleVisible && titlePosition !== 'above' ? (
      <div
        className="sc-cmp-head"
        style={titleBarStyle(component)}
        onClick={() => component.interaction.action === 'page' && pick({})}
      >
        {component.title}
      </div>
    ) : null

  const divider =
    titleVisible && component.divider !== false && titlePosition !== 'above' ? (
      <div className="sc-cmp-divider" style={dividerStyle(component)} />
    ) : null

  const body = (() => {
    if (isScreenFieldType(component.type)) return <ScreenFieldVisual component={component} themeKey={themeKey} />
    switch (component.type) {
      case 'text':
        return (
          <div className="sc-cmp-text" style={textStyle(component)} onClick={() => pick({})}>
            {component.text || component.title}
          </div>
        )
      case 'clock':
        return (
          <div className="sc-cmp-clock" style={textStyle(component)}>
            {now}
          </div>
        )
      case 'panel':
        return <div className="sc-cmp-panel" />
      case 'image':
        return component.bgImage ? (
          <img
            className="sc-cmp-image"
            src={component.bgImage}
            alt={component.title}
            /* 装饰横条这类素材要铺满整框，用 bgFit 控制填充方式 */
            style={{
              objectFit:
                component.bgFit === 'stretch' ? 'fill' : component.bgFit === 'repeat' ? 'cover' : component.bgFit,
            }}
          />
        ) : (
          <div className="sc-cmp-empty">
            <Icon name="photo" size={18} />
            <span>选择图片素材</span>
          </div>
        )
      case 'button':
        return (
          <button type="button" className="sc-cmp-button" onClick={() => pick({})}>
            {component.title}
          </button>
        )
      case 'filter':
        return (
          <div className="sc-cmp-filter">
            <Select
              ariaLabel={`${component.title}筛选`}
              value={filters?.district ?? ''}
              options={[{ label: '全部获权区域', value: '' }, ...SCREEN_DISTRICTS.map((name) => ({ label: name, value: name }))]}
              onChange={(value) => runtime && onFilterChange?.(value)}
            />
            <small>筛选仅在获权范围内生效</small>
          </div>
        )
      case 'metric': {
        const row = rows[0] ?? {}
        const value = row[component.mapping.value] ?? row.value
        const cmp = component.comparison
        const cmpRaw = cmp?.enabled && cmp.field ? row[cmp.field] : undefined
        const cmpNum = Number(cmpRaw)
        const cmpColor = !Number.isFinite(cmpNum)
          ? cmp?.zeroColor ?? preset.theme.sub
          : cmpNum > 0
            ? cmp?.positiveColor ?? preset.theme.primary
            : cmpNum < 0
              ? cmp?.negativeColor ?? preset.theme.text
              : cmp?.zeroColor ?? preset.theme.sub
        const arrow = cmpNum > 0 ? '↑' : cmpNum < 0 ? '↓' : '→'
        return (
          <div className="sc-cmp-metric" onClick={() => pick(row)}>
            <div className="sc-cmp-metric-main">
              <strong style={{ color: cmp?.enabled && cmp.placement === 'value' ? cmpColor : component.color }}>
                {formatValue(value, component.precision)}
              </strong>
              <span style={{ fontSize: component.unitFontSize || 20 }}>{unit}</span>
            </div>
            {cmp?.enabled && cmp?.placement === 'secondary' && Number.isFinite(cmpNum) ? (
              <small className="sc-cmp-compare" style={{ color: cmpColor }}>
                {cmp.label}
                {cmp.showArrow ? arrow : ''}
                {formatValue(cmpNum, cmp.precision)}
                {cmp.unit}
              </small>
            ) : null}
          </div>
        )
      }
      case 'progress': {
        const row = rows[0] ?? {}
        const raw = Number(row[component.mapping.value] ?? row.value ?? 0)
        const percent = Math.max(0, Math.min(100, raw))
        return (
          <div className="sc-cmp-progress">
            <div className="sc-cmp-progress-value">
              {formatValue(percent, component.precision)}
              <small>{unit || '%'}</small>
            </div>
            <div className="sc-cmp-progress-track">
              <div
                className="sc-cmp-progress-fill"
                style={{ width: `${percent}%`, background: component.color }}
              />
            </div>
            <small className="sc-cmp-note">{component.title}</small>
          </div>
        )
      }
      case 'ranking': {
        const list = rows.slice(0, component.limit || 10)
        const max = Math.max(...list.map((row) => Number(row[component.mapping.value] ?? row.value ?? 0)), 1)
        return (
          <ol className="sc-cmp-ranking">
            {list.map((row, index) => {
              const value = Number(row[component.mapping.value] ?? row.value ?? 0)
              return (
                <li key={String(row[component.mapping.label] ?? index)} onClick={() => pick(row)}>
                  <b>{index + 1}</b>
                  <span className="sc-cmp-ranking-label">{String(row[component.mapping.label] ?? row.name ?? '')}</span>
                  <i style={{ width: `${(value / max) * 100}%`, background: component.color }} />
                  <em>{formatValue(value, component.precision)}</em>
                </li>
              )
            })}
          </ol>
        )
      }
      case 'table': {
        const columns = component.mapping.columns.length
          ? component.mapping.columns
          : fields.map((field) => field.key)
        const pageCount = Math.max(1, Math.ceil(rows.length / TABLE_PAGE_SIZE))
        const current = Math.min(page, pageCount)
        const pageRows = rows.slice((current - 1) * TABLE_PAGE_SIZE, current * TABLE_PAGE_SIZE)
        return (
          <div className="sc-cmp-table">
            <div className="sc-cmp-table-scroll">
              <table>
                <thead>
                  <tr>
                    {columns.map((key) => (
                      <th key={key}>{fields.find((field) => field.key === key)?.label ?? key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((row, index) => (
                    <tr key={index} onClick={() => pick(row)}>
                      {columns.map((key) => (
                        <td key={key}>{String(row[key] ?? '—')}</td>
                      ))}
                    </tr>
                  ))}
                  {pageRows.length === 0 && (
                    <tr>
                      <td colSpan={columns.length || 1}>当前范围暂无数据</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="sc-cmp-pager">
              <span>
                {rows.length} 条获权结果 · 第 {current} / {pageCount} 页
              </span>
              <Pagination page={current} pageSize={TABLE_PAGE_SIZE} total={rows.length} onChange={setPage} small />
            </div>
          </div>
        )
      }
      default: {
        if (SCREEN_CHART_TYPES.includes(component.type)) {
          if (!rows.length) return <div className="sc-cmp-empty">当前范围暂无数据</div>
          return (
            <div className="sc-cmp-chart">
              <ScreenChart
                component={component}
                rows={rows}
                themeKey={themeKey}
                runtime={runtime}
                onPick={(row) => pick(row)}
              />
            </div>
          )
        }
        return <div className="sc-cmp-empty">未知组件</div>
      }
    }
  })()

  if (isBare(component.type)) {
    const backdrop = bareBackdrop(component)
    return (
      <div className={`sc-cmp sc-cmp-bare${backdrop ? ' has-backdrop' : ''}`} style={backdrop ?? undefined}>
        {body}
      </div>
    )
  }

  return (
    <div className="sc-cmp" style={frameStyle(component, themeKey)}>
      {titlePosition === 'above' && titleVisible && (
        <div className="sc-cmp-above-head" style={{ color: preset.theme.sub }}>
          {component.title}
        </div>
      )}
      {head}
      {divider}
      <div className="sc-cmp-body">{body}</div>
      {demo && !runtime && <span className="sc-demo-badge">示例数据</span>}
    </div>
  )
}
