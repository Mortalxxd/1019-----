/**
 * 大屏图表的主题口径（Vue 版）。
 *
 * React 版这里直接引 `@visactor/vchart` 并在组件内部建实例；Vue 交付件不引入图表库，
 * 图表统一交给中台 `Chart` 组件（`@jiaotongbang/ds-vue`），本文件只保留两件事：
 * - `screenChartTheme()`：把 6 套大屏主题映射到中台图表的两套令牌（亮 / 暗）；
 * - `screenAxisTheme()`：轴 / 网格 / 标签 / 提示框的颜色，供自绘 SVG 地图（ScreenMap）使用。
 *
 * 大屏的画布底色与组件品牌色来自 `SCREEN_THEMES`（行内 style 下发），这里不写色值。
 */

import { screenThemeOf } from '../data/screen/screenData'

/** 中台图表的主题令牌：只有亮 / 暗两套，浅色政务走亮色，其余走暗色 */
export function screenChartTheme(key: string | undefined): 'light' | 'dark' {
  return screenThemeOf(key).key === 'lightgov' ? 'light' : 'dark'
}

/**
 * 轴 / 网格 / 标签的颜色。
 * 深色主题用亮字 + 低透明白线，浅色主题用深字 + 浅灰线，避免图表贴在画布上看不清。
 */
export function screenAxisTheme(key: string | undefined) {
  const preset = screenThemeOf(key)
  const light = preset.key === 'lightgov'
  return {
    label: preset.theme.sub,
    labelStrong: preset.theme.text,
    grid: light ? 'rgba(22,55,84,0.12)' : 'rgba(255,255,255,0.12)',
    domain: light ? 'rgba(22,55,84,0.28)' : 'rgba(255,255,255,0.28)',
    tooltipBg: light ? '#ffffff' : 'rgba(9,25,45,0.94)',
    tooltipBorder: light ? '#c3d7ea' : 'rgba(83,135,188,0.6)',
  }
}

/**
 * 地图无数据区域的中性底色：浅色主题用深色低透明，深色主题用白色低透明。
 * 与轴色同理，属于画布内容而不是界面骨架。
 */
export function screenNeutralFill(key: string | undefined) {
  return screenThemeOf(key).key === 'lightgov' ? 'rgba(22,55,84,0.06)' : 'rgba(255,255,255,0.06)'
}

/** `#rrggbb` → 色相（0–360）；解析不了返回 null */
function hueOf(hex: string): number | null {
  const matched = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!matched) return null
  const value = Number.parseInt(matched[1], 16)
  const r = ((value >> 16) & 255) / 255
  const g = ((value >> 8) & 255) / 255
  const b = (value & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min
  if (!delta) return null
  let hue = 0
  if (max === r) hue = ((g - b) / delta) % 6
  else if (max === g) hue = (b - r) / delta + 2
  else hue = (r - g) / delta + 4
  hue *= 60
  return hue < 0 ? hue + 360 : hue
}

function nearestHue(palette: string[], target: number) {
  let best = palette[0]
  let bestDistance = Infinity
  for (const color of palette) {
    const hue = hueOf(color)
    if (hue === null) continue
    const direct = Math.abs(hue - target)
    const distance = Math.min(direct, 360 - direct)
    if (distance < bestDistance) {
      bestDistance = distance
      best = color
    }
  }
  return best
}

/**
 * 指标卡「动态比较样式」的默认正负色。
 *
 * 原型给的是固定红 / 绿，但色值写在这里就绕开了「颜色只由主题给」的口径，
 * 因此改成从当前主题的 12 色板里挑最接近红（0°）与绿（120°）的两色 ——
 * 换主题时比较色自动跟着换，仍然只表达「上升 / 下降」。
 */
export function screenCompareColors(key: string | undefined): { positive: string; negative: string } {
  const palette = screenThemeOf(key).palette
  return { positive: nearestHue(palette, 0), negative: nearestHue(palette, 120) }
}
