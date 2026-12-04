/**
 * 图表 spec 构造：九种图形各自的 VChart 配置。
 *
 * 只在这里拼 spec，不碰生命周期（交给 `ChartHost`）。
 * 颜色一律从 `chartTokens(theme)` 取，不依赖 VChart 内置主题的默认值 ——
 * 内置主题的轴标签是浅色，在浅底卡片上读不清。
 */

import { chartTokens } from './token'
import type { ChartThemeName } from './token'

export type ChartType =
  | 'bar'
  | 'line'
  | 'area'
  | 'stacked'
  | 'pie'
  | 'donut'
  | 'scatter'
  | 'gauge'
  | 'radar'

export interface ChartDatum {
  label: string
  value: number
  /** 多系列时用于分组；不传视为单系列 */
  series?: string
}

export interface BuildSpecOptions {
  type: ChartType
  data: ChartDatum[]
  theme: ChartThemeName
  width: number
  height: number
  /** 覆盖内置色板 */
  palette?: string[]
  legend?: boolean
  label?: boolean
  smooth?: boolean
  horizontal?: boolean
  /** 仪表盘上限，默认 100 */
  max?: number
  unit?: string
}

const FONT_SIZE = 12

/** 柱宽上限：分类少时 VChart 会把柱子撑满整个带宽，柱子越宽越容易被当成「面积」估数 */
const BAR_WIDTH = {
  /** 竖向单系列 */
  vertical: 22,
  /** 横向单系列 */
  horizontal: 16,
  /** 并排多系列：每根更细，靠组内间距区分 */
  grouped: 12,
  /** 堆叠：一根柱子承载总量与构成，可以比单系列略宽 */
  stacked: 26,
} as const

/** 与白色混出浅色，做柱形渐变的顶端。canvas 只吃色值，不能用 CSS 的 color-mix */
function mixWhite(hex: string, ratio: number): string {
  const matched = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!matched) return hex
  const value = Number.parseInt(matched[1], 16)
  const channel = (shift: number) => {
    const base = (value >> shift) & 255
    return Math.round(base + (255 - base) * ratio)
  }
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`
}

/** 单系列柱形用同色系的浅 → 深渐变：颜色仍只表达「主题色」，不引入分类编码 */
function barFill(colors: string[], horizontal: boolean): unknown {
  const base = colors[0] ?? '#1966FF'
  return {
    gradient: 'linear',
    x0: 0,
    y0: 0,
    x1: horizontal ? 1 : 0,
    y1: horizontal ? 0 : 1,
    stops: [
      { offset: 0, color: mixWhite(base, 0.24) },
      { offset: 1, color: base },
    ],
  }
}

/** 是否多系列 —— 决定图例、系列分组是否要出 */
export function hasSeries(data: ChartDatum[]): boolean {
  return data.some((item) => Boolean(item.series))
}

function defaultLegend(type: ChartType, data: ChartDatum[]): boolean {
  if (type === 'gauge') return false
  if (type === 'pie' || type === 'donut') return true
  return hasSeries(data)
}

/** 把行数据摊成「标签 / 数值 / 系列」三列，避免把整行塞进 spec */
function shape(data: ChartDatum[], unit?: string) {
  return data.map((item) => ({
    label: item.label,
    value: Number.isFinite(item.value) ? item.value : 0,
    series: item.series ?? '',
    display: `${item.value}${unit ?? ''}`,
  }))
}

function baseSpec(options: BuildSpecOptions) {
  const tokens = chartTokens(options.theme)
  const colors = options.palette?.length ? options.palette : tokens.palette
  const legendVisible = options.legend ?? defaultLegend(options.type, options.data)
  return {
    background: 'transparent',
    color: colors,
    animation: false as const,
    // 图例放顶部：放到下方会贴着分类轴文字挤成一行，读数与图例互相干扰。
    // 顶部只留图例自身的高度，不要额外垫 36px —— 图例本来就排在标题下方，
    // 再垫一层会在标题与图例之间留出一条空带（视觉上像图表「迟了一行」才开始）
    padding: { top: legendVisible ? 8 : 12, right: 16, bottom: 12, left: 4 },
    legends: {
      visible: legendVisible,
      orient: 'top' as const,
      padding: { bottom: 4 },
      item: {
        label: { style: { fill: tokens.sub, fontSize: FONT_SIZE } },
        shape: { style: { size: 8 } },
      },
    },
    tooltip: {
      mark: {
        content: [
          {
            key: (datum: Record<string, unknown>) => String(datum?.series || '数值'),
            value: (datum: Record<string, unknown>) => String(datum?.display ?? datum?.value ?? ''),
          },
        ],
      },
      style: {
        panel: {
          backgroundColor: tokens.tooltipBg,
          border: { color: tokens.tooltipBorder, width: 1 },
        },
        label: {
          color: tokens.tooltipText,
          fontSize: FONT_SIZE,
        },
      },
    },
  }
}

/** 直角坐标系的轴：分类轴贴底、数值轴在左；横向柱形两者对调 */
function cartesianAxes(horizontal: boolean, theme: ChartThemeName): Record<string, unknown>[] {
  const tokens = chartTokens(theme)
  const band: Record<string, unknown> = {
    type: 'band',
    label: { visible: true, style: { fill: tokens.sub, fontSize: FONT_SIZE } },
    domainLine: { visible: true, style: { stroke: tokens.domain } },
    grid: { visible: false },
    tick: { visible: false },
  }
  const linear: Record<string, unknown> = {
    type: 'linear',
    label: { visible: true, style: { fill: tokens.sub, fontSize: FONT_SIZE } },
    domainLine: { visible: false },
    grid: { visible: true, style: { stroke: tokens.grid, lineDash: [3, 3] } },
    tick: { visible: false },
  }
  return horizontal
    ? [{ ...band, orient: 'left' }, { ...linear, orient: 'bottom' }]
    : [{ ...band, orient: 'bottom' }, { ...linear, orient: 'left' }]
}

function polarAxes(theme: ChartThemeName) {
  const tokens = chartTokens(theme)
  return [
    {
      orient: 'angle',
      type: 'band',
      label: { visible: true, style: { fill: tokens.sub, fontSize: FONT_SIZE } },
      domainLine: { visible: true, style: { stroke: tokens.grid } },
      grid: { visible: true, style: { stroke: tokens.grid, lineDash: [3, 3] } },
      tick: { visible: false },
    },
    {
      orient: 'radius',
      type: 'linear',
      label: { visible: true, style: { fill: tokens.sub, fontSize: FONT_SIZE } },
      domainLine: { visible: false },
      grid: { visible: true, style: { stroke: tokens.grid, lineDash: [3, 3] } },
      tick: { visible: false },
    },
  ]
}

export function buildChartSpec(options: BuildSpecOptions): Record<string, unknown> {
  const tokens = chartTokens(options.theme)
  const values = shape(options.data, options.unit)
  // 尺寸交给 autoFit（见 ChartHost），spec 里不写死 width/height：
  // 写死之后图例不会挤占绘图区，会和坐标轴文字叠在同一行
  const base = baseSpec(options)
  const labelStyle = { fill: tokens.text, fontSize: FONT_SIZE }

  switch (options.type) {
    case 'pie':
    case 'donut':
      return {
        ...base,
        type: 'pie',
        data: [{ id: 'data', values }],
        categoryField: 'label',
        valueField: 'value',
        outerRadius: 0.82,
        innerRadius: options.type === 'donut' ? 0.58 : 0,
        // 默认不出扇区标签：分类名交给图例，窄卡片里外置标签会互相压住
        label: {
          visible: options.label ?? false,
          position: 'outside',
          style: labelStyle,
        },
        legends: {
          ...base.legends,
          orient: 'right',
          padding: { right: 4 },
        },
      }

    case 'scatter':
      return {
        ...base,
        type: 'scatter',
        data: [{ id: 'data', values }],
        xField: 'label',
        yField: 'value',
        seriesField: hasSeries(options.data) ? 'series' : undefined,
        axes: cartesianAxes(false, options.theme),
        point: { style: { size: 9 } },
      }

    case 'line':
    case 'area':
      return {
        ...base,
        type: options.type === 'area' ? 'area' : 'line',
        data: [{ id: 'data', values }],
        xField: 'label',
        yField: 'value',
        seriesField: hasSeries(options.data) ? 'series' : undefined,
        axes: cartesianAxes(false, options.theme),
        point: { visible: options.type === 'line', style: { size: 6 } },
        line: { style: { lineWidth: 2, curveType: options.smooth ? 'monotoneX' : 'linear' } },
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
        barWidth: BAR_WIDTH.stacked,
        axes: cartesianAxes(false, options.theme),
        bar: { style: { cornerRadius: 2 } },
      }

    case 'radar':
      return {
        ...base,
        type: 'radar',
        data: [{ id: 'data', values }],
        categoryField: 'label',
        valueField: 'value',
        seriesField: hasSeries(options.data) ? 'series' : undefined,
        outerRadius: 0.9,
        area: { visible: true, style: { fillOpacity: 0.16 } },
        line: { style: { lineWidth: 2 } },
        point: { style: { size: 5 } },
        axes: polarAxes(options.theme),
      }

    case 'gauge': {
      const max = options.max && options.max > 0 ? options.max : 100
      const first = values[0]?.value ?? 0
      const clamped = Math.min(Math.max(first, 0), max)
      return {
        ...base,
        type: 'gauge',
        padding: { top: 8, right: 8, bottom: 8, left: 8 },
        // 环上弧长按比例画：值先归一化到 0–1，上限交给 maxValue，避免依赖角度轴量程
        data: [{ id: 'gauge', values: [{ type: 'value', value: clamped / max }] }],
        categoryField: 'type',
        valueField: 'value',
        outerRadius: 0.86,
        innerRadius: 0.74,
        startAngle: -210,
        endAngle: 30,
        gauge: {
          type: 'circularProgress',
          maxValue: 1,
          progress: { style: { fill: (options.palette ?? tokens.palette)[0], cornerRadius: 6 } },
          track: { style: { fill: tokens.emphasis, cornerRadius: 6 } },
        },
        // 指针与针脚全部隐藏：只保留环 + 中心读数，否则中心会留一个灰色圆点（pinBackground）
        pointer: { visible: false },
        pin: { visible: false },
        pinBackground: { visible: false },
        legends: { visible: false },
        axes: [
          {
            orient: 'angle',
            type: 'linear',
            label: { visible: false },
            grid: { visible: false },
            domainLine: { visible: false },
            tick: { visible: false },
          },
        ],
        indicator: {
          visible: true,
          fixed: true,
          title: {
            visible: true,
            style: { text: `${clamped}${options.unit ?? ''}`, fill: tokens.text, fontSize: 24, fontWeight: 'bold' },
          },
          content: {
            visible: true,
            style: { text: `上限 ${max}${options.unit ?? ''}`, fill: tokens.sub, fontSize: FONT_SIZE },
          },
        },
      }
    }

    case 'bar':
    default: {
      const horizontal = Boolean(options.horizontal)
      const grouped = hasSeries(options.data)
      const colors = options.palette?.length ? options.palette : tokens.palette
      const axes = cartesianAxes(horizontal, options.theme)
      // 标了读数就省掉数值轴，否则同一信息在图上出现两遍（axes[1] 恒为数值轴）
      if (options.label) {
        axes[1] = {
          ...axes[1],
          label: { visible: false },
          grid: { visible: false },
          domainLine: { visible: false },
          tick: { visible: false },
        }
      }
      return {
        ...base,
        type: 'bar',
        direction: horizontal ? 'horizontal' : 'vertical',
        data: [{ id: 'data', values }],
        // 多系列必须把 series 也写进分类轴字段数组，引擎才会按「分类 × 系列」分组；
        // 只给 seriesField 时引擎会直接把多系列叠成一整根（`_groups` 只认 xField / yField）
        xField: horizontal ? 'value' : grouped ? ['label', 'series'] : 'label',
        yField: horizontal ? (grouped ? ['label', 'series'] : 'label') : 'value',
        seriesField: hasSeries(options.data) ? 'series' : undefined,
        stack: grouped ? false : undefined,
        // 柱宽固定：分类少时引擎会把柱子撑满整个带宽，柱子越宽越容易被当成「面积」估数
        barWidth: grouped
          ? BAR_WIDTH.grouped
          : horizontal
            ? BAR_WIDTH.horizontal
            : BAR_WIDTH.vertical,
        // 并排时补组内间距，否则两根柱子会挤在一起
        barGapInGroup: grouped ? 4 : undefined,
        axes,
        bar: {
          style: {
            cornerRadius: 3,
            // 单系列才上渐变：多系列的颜色要留给「区分系列」，再叠渐变会糊成一片
            ...(grouped ? {} : { fill: barFill(colors, horizontal) }),
          },
        },
        // 悬停时默认会画出整列残留底（barBackground），在深色底上是一块灰；连它的悬停态一起关掉
        barBackground: {
          visible: false,
          style: { fillOpacity: 0 },
          state: {
            hover: { visible: false, fillOpacity: 0 },
            hover_reverse: { visible: false, fillOpacity: 0 },
          },
        },
        label: {
          visible: options.label ?? false,
          position: horizontal ? 'right' : 'top',
          style: labelStyle,
        },
      }
    }
  }
}
