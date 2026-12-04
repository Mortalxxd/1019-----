/**
 * 图表 Chart：中台图表模块的唯一出口。
 *
 * 一个大组件 + `type` 参数，而不是九个子组件 ——
 * `type` 取值与低代码平台大屏的 `ScreenVisualType` 一一对应，
 * 大屏换用本组件时是纯替换，不必再建一层分发映射。
 *
 * 颜色、轴、网格、tooltip 全部按 `theme` 从 `chartTokens()` 取，
 * 不读全站语义变量 —— 因为「暗色图表」要能在亮色页面里演示。
 */

import { useMemo } from 'react'
import { Empty } from '../ds/status'
import ChartHost from './ChartHost'
import type { BuildSpecOptions, ChartDatum, ChartType } from './spec'
import { CHART_HEIGHTS } from './token'
import type { ChartThemeName } from './token'

export type { ChartDatum, ChartType, ChartThemeName }

export interface ChartProps {
  type: ChartType
  data: ChartDatum[]
  /** 亮色 / 暗色令牌，默认亮色 */
  theme?: ChartThemeName
  /** 画布高度，默认 280 */
  height?: number
  /** 覆盖内置色板：大屏换主题时把自己的 12 色传进来 */
  palette?: string[]
  /** 图例；不传按类型与系列数自动判断 */
  legend?: boolean
  /** 数值标签；饼图 / 环形默认开，其余默认关 */
  label?: boolean
  /** 折线 / 面积平滑 */
  smooth?: boolean
  /** 柱形横向 */
  horizontal?: boolean
  /** 仪表盘上限，默认 100 */
  max?: number
  /** 数值单位，如 %、辆、次 */
  unit?: string
  emptyText?: string
  onPick?: (datum: ChartDatum) => void
  ariaLabel?: string
}

export default function Chart({
  type,
  data,
  theme = 'light',
  height = CHART_HEIGHTS.md,
  palette,
  legend,
  label,
  smooth,
  horizontal,
  max,
  unit,
  emptyText = '暂无数据',
  onPick,
  ariaLabel,
}: ChartProps) {
  /** 数组依赖收成字符串，避免父组件每次渲染都重建图表实例 */
  const paletteKey = palette?.join(',') ?? ''

  const options = useMemo<BuildSpecOptions>(
    () => ({
      type,
      data,
      theme,
      // 首帧兜底尺寸，真实尺寸由 ChartHost 量父容器后覆盖
      width: 480,
      height,
      palette: paletteKey ? paletteKey.split(',') : undefined,
      legend,
      label,
      smooth,
      horizontal,
      max,
      unit,
    }),
    [type, data, theme, paletteKey, legend, label, smooth, horizontal, max, unit, height],
  )

  if (!data.length) {
    return (
      <div className="chart chart-empty" style={{ height }}>
        <Empty description={emptyText} />
      </div>
    )
  }

  return (
    <div className="chart" style={{ height }}>
      <ChartHost
        options={options}
        ariaLabel={ariaLabel}
        onPick={(value) => {
          const hit = data.find((item) => item.label === value)
          if (hit) onPick?.(hit)
        }}
      />
    </div>
  )
}
