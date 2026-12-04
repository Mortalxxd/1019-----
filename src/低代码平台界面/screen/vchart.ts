/**
 * 大屏图表：VChart + vScreen 主题。
 *
 * 「图表用 VChart」这件事在这里收口，组件侧只通过 `ScreenChart` 使用，不关心 VChart API。
 *
 * 主题策略（按 VChart Theme Extension 的做法）：
 * 1. 先把 `@visactor/vchart-theme` 的 `allThemeMap` 全量注册，拿到官方大屏主题（vScreen*）；
 * 2. 再把本项目 6 套大屏主题各「派生」一个 `sc-<key>` 主题：
 *    - 背景透明（画布底色由组件自己的背景层承担，图表不能自带底色，否则叠不到面板上）
 *    - 数据色板换成原型 12 色板（`SCREEN_THEMES[].palette`），保证图表与指标卡同色系
 *    - 轴 / 网格 / 标签 / 图例的颜色由 `screenAxisTheme()` 在 spec 里下发，
 *      因为「浅色政务」必须用深色文字，靠主题默认值对不齐
 */

import VChart from '@visactor/vchart'
import { allThemeMap } from '@visactor/vchart-theme'
import type { ITheme } from '@visactor/vchart'
import { SCREEN_THEMES, screenThemeOf, type ScreenThemePreset } from './screenData'

/** 原型主题 → 官方大屏主题基座（浅色政务没有对应基座，单独构造） */
const BASE_THEME: Record<string, string> = {
  deepblue: 'vScreenVolcanoBlue',
  lightgov: '',
  starry: 'vScreenOutskirts',
  techcyan: 'vScreenWenLvCyan',
  darkred: 'vScreenRedBlue',
  neutral: 'vScreenClean',
}

let ready = false

function minimalLightTheme(preset: ScreenThemePreset): ITheme {
  return {
    name: `sc-${preset.key}`,
    type: 'light',
    background: 'transparent',
    colorScheme: { default: { dataScheme: [...preset.palette] } },
  } as ITheme
}

function deriveTheme(preset: ScreenThemePreset): ITheme {
  const baseName = BASE_THEME[preset.key]
  const base = baseName ? allThemeMap.get(baseName) : undefined
  if (!base) return minimalLightTheme(preset)
  return {
    ...base,
    name: `sc-${preset.key}`,
    description: `${preset.name}（交通帮大屏）`,
    background: 'transparent',
    colorScheme: {
      ...base.colorScheme,
      default: { ...(base.colorScheme?.default ?? {}), dataScheme: [...preset.palette] },
    },
  } as ITheme
}

/** 首次使用时注册主题；重复调用无副作用 */
export function ensureVChartThemes() {
  if (ready) return
  ready = true
  allThemeMap.forEach((theme, name) => VChart.ThemeManager.registerTheme(name, theme))
  SCREEN_THEMES.forEach((preset) => {
    VChart.ThemeManager.registerTheme(`sc-${preset.key}`, deriveTheme(preset))
  })
}

export function vchartThemeName(key: string | undefined) {
  return `sc-${screenThemeOf(key).key}`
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
    splitArea: light ? ['rgba(22,55,84,0.03)', 'transparent'] : ['rgba(255,255,255,0.02)', 'transparent'],
    tooltipBg: light ? '#ffffff' : 'rgba(9,25,45,0.94)',
    tooltipBorder: light ? '#c3d7ea' : 'rgba(83,135,188,0.6)',
  }
}

export { VChart }
export type { ScreenThemePreset }
