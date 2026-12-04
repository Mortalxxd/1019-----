/**
 * 图表主题注册。
 *
 * 为什么必须注册：VChart 不注册主题时会退回内置的**亮色**主题，
 * 里面 `hoverBackgroundColor` 是一块浅灰（#f1f2f5）。深色画布上悬停某一列时，
 * 那块浅灰就会盖成一块灰斑 —— 看起来像柱子变色。同理，轴、图例、tooltip 的默认值
 * 也都是亮色口径，在暗色底上读不清。
 *
 * 这里按 `chartTokens()` 注册两套主题（亮 / 暗），组件只按名字挂载，
 * 不再逐项去 spec 里覆盖默认值。
 */

import VChart from '@visactor/vchart'
import type { ITheme } from '@visactor/vchart'
import { chartTokens } from './token'
import type { ChartThemeName } from './token'

const THEME_NAME: Record<ChartThemeName, string> = {
  light: 'ds-chart-light',
  dark: 'ds-chart-dark',
}

let ready = false

function build(theme: ChartThemeName): ITheme {
  const tokens = chartTokens(theme)
  const dark = theme === 'dark'
  return {
    name: THEME_NAME[theme],
    type: dark ? 'dark' : 'light',
    background: 'transparent',
    colorScheme: {
      default: {
        dataScheme: [...tokens.palette],
        palette: {
          backgroundColor: dark ? '#07182d' : '#ffffff',
          borderColor: dark ? 'rgba(83, 135, 188, 0.45)' : '#e0e1e6',
          shadowColor: dark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(33, 37, 44, 0.1)',
          // 悬停某列时铺的那层底：亮色压到很淡，暗色用白色低透明
          hoverBackgroundColor: dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(30, 31, 36, 0.04)',
          popupBackgroundColor: tokens.tooltipBg,
          primaryFontColor: tokens.text,
          secondaryFontColor: tokens.sub,
          tertiaryFontColor: tokens.sub,
          axisLabelFontColor: tokens.sub,
          axisGridColor: tokens.grid,
          axisDomainColor: tokens.domain,
          disableFontColor: dark ? 'rgba(255, 255, 255, 0.3)' : '#b9bbc5',
          markLabelBackgroundColor: dark ? '#0b2340' : '#f1f2f5',
          markLineStrokeColor: tokens.sub,
          dataZoomChartColor: dark ? '#123a56' : '#c9ced8',
          dataZoomHandleStrokeColor: dark ? '#3fa9d8' : '#aeb5be',
          scrollBarSliderColor: dark ? 'rgba(255, 255, 255, 0.24)' : 'rgba(0, 0, 0, 0.3)',
        },
      },
    },
  } as ITheme
}

/** 首次使用时注册；重复调用无副作用 */
export function ensureChartThemes() {
  if (ready) return
  ready = true
  ;(['light', 'dark'] as ChartThemeName[]).forEach((key) => {
    VChart.ThemeManager.registerTheme(THEME_NAME[key], build(key))
  })
}

export function chartThemeName(theme: ChartThemeName) {
  return THEME_NAME[theme]
}
