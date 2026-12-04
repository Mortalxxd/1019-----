/**
 * 图表宿主：VChart 实例的生命周期收口。
 *
 * 组件侧只管传 spec 选项，这里负责三件事：
 * 1. 尺寸交给 `autoFit`（**不能**在 spec 里写死 width/height）：写死之后图例不会被算进布局、
 *    会和坐标轴文字叠在同一行；autoFit 由引擎自己按容器算绘图区，图例与轴各占一行。
 * 2. 容器尺寸变化（窗口缩放、分栏拖拽）后 `resize()`，避免图表停在旧尺寸。
 * 3. 卸载时 `release()`，切页签、切主题都不残留 canvas。
 */

import { useEffect, useRef } from 'react'
import VChart from '@visactor/vchart'
import { buildChartSpec } from './spec'
import type { BuildSpecOptions } from './spec'
import { chartThemeName, ensureChartThemes } from './theme'

interface ChartHostProps {
  /** 由 Chart 侧 useMemo 稳定过的 spec 选项，直接作为 effect 依赖 */
  options: BuildSpecOptions
  ariaLabel?: string
  onPick?: (label: string) => void
}

export default function ChartHost({ options, ariaLabel, onPick }: ChartHostProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const pickRef = useRef(onPick)
  pickRef.current = onPick

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    ensureChartThemes()
    const chart = new VChart(buildChartSpec(options) as never, {
      dom: host,
      autoFit: true,
      theme: chartThemeName(options.theme),
    })
    chart.renderSync()

    try {
      chart.on('pointerdown', ((params: { datum?: { label?: string } }) => {
        const label = params?.datum?.label
        if (label !== undefined) pickRef.current?.(String(label))
      }) as never)
    } catch {
      /* 事件注册失败不影响渲染 */
    }

    let lastWidth = host.clientWidth
    let lastHeight = host.clientHeight
    const observer = new ResizeObserver(() => {
      const width = host.clientWidth
      const height = host.clientHeight
      if (width === lastWidth && height === lastHeight) return
      lastWidth = width
      lastHeight = height
      try {
        chart.resize(width, height)
      } catch {
        /* 尺寸未变化或实例已释放时忽略 */
      }
    })
    observer.observe(host)

    return () => {
      observer.disconnect()
      try {
        chart.release()
      } catch {
        /* 实例已释放时忽略 */
      }
    }
  }, [options])

  return <div className="chart-host" ref={hostRef} role="img" aria-label={ariaLabel} />
}
