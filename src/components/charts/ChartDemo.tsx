/**
 * 图表演示容器 + 页面级亮暗切换。
 *
 * 规范站要同时讲清「亮色后台里的图表」和「暗色大屏里的图表」，
 * 但全站主题是另一层东西（右上角亮色 / 暗色）。因此这里做**页面内的预览底**：
 * 页面顶部一个分段开关，切换该页所有演示的底色，与全站主题互不影响。
 *
 * 暗色预览底带 `is-chart-dark-surface` 作用域，让 CSS 侧的图例色块
 * 在亮色页面里也能取到暗色板（见 `global.css`）。
 */

import { createContext, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Tabs } from '../ds'
import Chart from './Chart'
import type { ChartProps } from './Chart'
import type { ChartThemeName } from './token'

interface ChartPreviewState {
  theme: ChartThemeName
  setTheme: (theme: ChartThemeName) => void
}

const PreviewContext = createContext<ChartPreviewState>({ theme: 'light', setTheme: () => undefined })

export function ChartPreviewProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ChartThemeName>('light')
  const value = useMemo(() => ({ theme, setTheme }), [theme])
  return <PreviewContext.Provider value={value}>{children}</PreviewContext.Provider>
}

export function useChartPreviewTheme(): ChartThemeName {
  return useContext(PreviewContext).theme
}

/** 页面顶部的「亮色 / 暗色」分段，放在 PageHeader 的 extra 位 */
export function ChartThemeBar() {
  const { theme, setTheme } = useContext(PreviewContext)
  return (
    <div className="chart-theme-bar">
      <span className="chart-theme-label">预览底色</span>
      <Tabs
        ariaLabel="图表预览底色"
        size="sm"
        variant="segment"
        value={theme}
        onChange={(key) => setTheme(key as ChartThemeName)}
        items={[
          { key: 'light', label: '亮色' },
          { key: 'dark', label: '暗色' },
        ]}
      />
    </div>
  )
}

export interface ChartDemoProps extends Omit<ChartProps, 'theme' | 'ariaLabel'> {
  title: string
  hint?: string
  /** 固定底色：不跟随页面开关（并排对照或固定暗色示例用） */
  theme?: ChartThemeName
}

export default function ChartDemo({ title, hint, theme, ...chartProps }: ChartDemoProps) {
  const pageTheme = useChartPreviewTheme()
  const active = theme ?? pageTheme
  const dark = active === 'dark'

  return (
    <div className={`chart-preview${dark ? ' is-dark is-chart-dark-surface' : ''}`}>
      <div className="chart-preview-head">
        <span className="chart-preview-title">{title}</span>
        {hint && <span className="chart-preview-hint">{hint}</span>}
      </div>
      <Chart {...chartProps} theme={active} ariaLabel={title} />
    </div>
  )
}
