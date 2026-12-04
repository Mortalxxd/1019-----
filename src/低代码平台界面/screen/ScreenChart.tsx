/**
 * 大屏图表的唯一出口。
 *
 * 组件侧只传入「配置 + 行数据 + 主题」，这里负责：
 * - 把 `mapping`（标签字段 / 数值字段 / 堆叠系列）翻译成 VChart spec
 * - 用 `sc-<主题>` 主题 + `screenAxisTheme()` 的轴色，保证深色 / 浅色画布都读得清
 * - 生命周期收口（mount 建实例、更新 spec、卸载 release），避免切组件时泄漏 canvas
 *
 * 区域地图例外：原型的地图是自绘 SVG（`screen-renderer.js`），这里同样交给 `ScreenMap`，
 * 边界来自组件的 `geojson`（上传）或 `geoBoundary`（内置行政区），见 `screenGeo.ts`。
 */

import { useEffect, useRef } from 'react'
import Icon from '../../低代码平台/icons'
import { VChart, ensureVChartThemes, screenAxisTheme, vchartThemeName } from './vchart'
import ScreenMap from './ScreenMap'
import { screenGeoOf, type ScreenGeoJson } from './screenGeo'
import { screenThemeOf, type ScreenComponent } from './screenData'

/** 组件当前生效的边界：上传优先，其次内置行政区，都没有则为空（走示意图） */
function boundaryOf(component: ScreenComponent): ScreenGeoJson | null {
  if (component.geojson) return component.geojson
  return screenGeoOf(component.geoBoundary)?.geojson ?? null
}

interface ScreenChartProps {
  component: ScreenComponent
  rows: Record<string, unknown>[]
  themeKey: string
  /** 预览态才响应点击；设计器里点击留给选中 */
  runtime?: boolean
  onPick?: (row: Record<string, unknown>) => void
}

function toNumber(value: unknown) {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

function toText(value: unknown) {
  return value === null || value === undefined ? '—' : String(value)
}

/** 只保留图表需要的三列，避免把整行数据塞进 spec */
function shapeRows(component: ScreenComponent, rows: Record<string, unknown>[]) {
  const { label, value, series } = component.mapping
  return rows.map((row) => ({
    label: toText(row[label] ?? row.name ?? row.label),
    value: toNumber(row[value] ?? row.value),
    series: series ? toText(row[series]) : '',
    __row: row,
  }))
}

function buildSpec(component: ScreenComponent, rows: Record<string, unknown>[], themeKey: string) {
  const preset = screenThemeOf(themeKey)
  const axis = screenAxisTheme(themeKey)
  const values = shapeRows(component, rows)
  const color = component.seriesColors.length ? component.seriesColors.filter(Boolean) : [...preset.palette]
  const legendVisible = ['bar', 'line', 'area', 'scatter', 'stacked', 'pie', 'donut'].includes(component.type)
  const labelVisible = ['pie', 'donut', 'metric'].includes(component.type) || component.type === 'bar'

  const axisCommon = [
    {
      orient: 'bottom',
      type: 'band',
      label: { visible: true, style: { fill: axis.label, fontSize: 12 } },
      domainLine: { visible: true, style: { stroke: axis.domain } },
      grid: { visible: false },
      tick: { visible: false },
    },
    {
      orient: 'left',
      type: 'linear',
      label: { visible: true, style: { fill: axis.label, fontSize: 12 } },
      domainLine: { visible: false },
      grid: { visible: true, style: { stroke: axis.grid, lineDash: [3, 3] } },
      tick: { visible: false },
    },
  ]

  const base = {
    background: 'transparent',
    // 上下留白取同值（16）：底部原来只留 8，图例与坐标文字贴边被裁
    padding: { top: 16, right: 16, bottom: 16, left: 8 },
    color,
    animation: false as const,
    legends: {
      visible: legendVisible,
      orient: 'bottom',
      padding: 0,
      item: {
        label: { style: { fill: axis.label, fontSize: 12 } },
      },
    },
    tooltip: {
      mark: {
        content: { key: (datum: Record<string, unknown>) => toText(datum?.label), value: (datum: Record<string, unknown>) => toText(datum?.value) },
      },
      style: { panel: { backgroundColor: axis.tooltipBg, border: { color: axis.tooltipBorder, width: 1 } } },
    },
  }

  switch (component.type) {
    case 'pie':
    case 'donut':
      return {
        ...base,
        type: 'pie',
        data: [{ id: 'data', values }],
        categoryField: 'label',
        valueField: 'value',
        outerRadius: 0.86,
        innerRadius: component.type === 'donut' ? 0.58 : 0,
        label: {
          visible: true,
          position: 'outside',
          style: { fill: axis.labelStrong, fontSize: 12 },
        },
        legends: { ...base.legends, orient: 'right', padding: { right: 4 } },
      }
    case 'scatter':
      return {
        ...base,
        type: 'scatter',
        data: [{ id: 'data', values }],
        xField: 'label',
        yField: 'value',
        axes: axisCommon,
        point: { style: { size: 8, fill: component.color } },
      }
    case 'line':
    case 'area':
      return {
        ...base,
        type: component.type === 'area' ? 'area' : 'line',
        data: [{ id: 'data', values }],
        xField: 'label',
        yField: 'value',
        axes: axisCommon,
        point: { visible: component.type === 'line', style: { size: 6 } },
        line: { style: { lineWidth: 2 } },
        area: { style: { fillOpacity: 0.22 } },
      }
    case 'stacked':
      return {
        ...base,
        type: 'bar',
        data: [{ id: 'data', values }],
        xField: 'label',
        yField: 'value',
        seriesField: 'series',
        stack: true,
        axes: axisCommon,
        bar: { style: { cornerRadius: 2 } },
      }
    case 'bar':
    default:
      return {
        ...base,
        type: 'bar',
        data: [{ id: 'data', values }],
        xField: 'label',
        yField: 'value',
        axes: axisCommon,
        bar: { style: { cornerRadius: 3 } },
        label: {
          visible: labelVisible,
          position: 'outside',
          style: { fill: axis.labelStrong, fontSize: 12 },
        },
      }
  }
}

export default function ScreenChart({ component, rows, themeKey, runtime = false, onPick }: ScreenChartProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<InstanceType<typeof VChart> | null>(null)
  const boundary = boundaryOf(component)
  const isEmptyMap = component.type === 'map' && !boundary

  useEffect(() => {
    const host = hostRef.current
    if (!host || component.type === 'map') return
    ensureVChartThemes()
    const theme = vchartThemeName(themeKey)

    /**
     * 画布是被 CSS 缩放的：用「设计像素」定尺寸（clientWidth/Height 不受 transform 影响），
     * 缩放交给外层 transform，图表内部尺寸保持稳定。VChart 的尺寸走 spec 的 width/height。
     *
     * 必须量「父容器」而不是宿主自身：VChart 会把自己的高度写回容器，
     * 一旦首帧量到 0 用了兜底值，下一帧就会把自己写歪的高度当成真实高度，永远修不回来
     * （底部图例会因此被 overflow 切掉几个像素）。
     */
    const measure = () => {
      const box = host.parentElement ?? host
      const fallbackHeight = Math.max(60, component.h - (component.titleVisible === false ? 0 : component.titleHeight || 32))
      const width = Math.max(40, box.clientWidth || component.w)
      const height = Math.max(30, box.clientHeight || fallbackHeight)
      return { width, height }
    }

    const { width, height } = measure()
    const spec = { ...buildSpec(component, rows, themeKey), width, height }
    const chart = new VChart(spec as never, {
      dom: host,
      theme,
      autoFit: false,
    })
    chartRef.current = chart
    chart.renderSync()

    if (runtime && onPick) {
      const pick = (params: { datum?: Record<string, unknown> }) => {
        const row = params?.datum?.__row as Record<string, unknown> | undefined
        if (row) onPick(row)
      }
      try {
        chart.on('pointerdown', pick as never)
      } catch {
        /* 事件注册失败不影响渲染 */
      }
    }

    /** 容器尺寸变化（切页面、缩放档位、属性面板调宽）后同步重排，避免图表停在旧尺寸 */
    let lastW = width
    let lastH = height
    const observer = new ResizeObserver(() => {
      const next = measure()
      if (next.width === lastW && next.height === lastH) return
      lastW = next.width
      lastH = next.height
      try {
        chart.resize(next.width, next.height)
      } catch {
        /* noop */
      }
    })
    observer.observe(host.parentElement ?? host)

    return () => {
      observer.disconnect()
      chartRef.current = null
      try {
        chart.release()
      } catch {
        /* noop */
      }
    }
  }, [component.id, component.type, component.mapping.label, component.mapping.value, component.mapping.series, component.w, component.h, component.titleHeight, component.titleVisible, themeKey, JSON.stringify(rows), JSON.stringify(component.seriesColors), component.color, component.geoBoundary, component.geojson, runtime])

  if (isEmptyMap) {
    return (
      <div className="sc-chart sc-chart-map-empty">
        <Icon name="map-pin" size={22} />
        <span>区域示意 · 请上传真实获权 GeoJSON 边界</span>
      </div>
    )
  }

  if (component.type === 'map' && boundary) {
    return (
      <ScreenMap
        component={component}
        geo={boundary}
        rows={rows}
        themeKey={themeKey}
        runtime={runtime}
        onPick={onPick}
      />
    )
  }

  return <div className="sc-chart" ref={hostRef} aria-label={component.title} />
}
