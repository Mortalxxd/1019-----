/**
 * 图表令牌：亮 / 暗两套。
 *
 * 亮色取中台语义色（主题色与功能色 9 阶 + 4 个扩展色），
 * 暗色直接取低代码平台大屏「深蓝科技」主题的色板与文字阶，
 * 保证规范站看到的暗色图表与大屏真实长相一致。
 *
 * 色值只在 `src/data/colors.ts` 与 `src/styles/global.css` 里定义，
 * 本文件只做「按主题取哪一组」的映射，不重复写色值。
 */

import { chartPalette, chartPaletteDark } from '../../data/colors'

export type ChartThemeName = 'light' | 'dark'

export interface ChartTokens {
  /** 系列色板，12 位 */
  palette: string[]
  /** 轴标签、图例文字 */
  sub: string
  /** 数值标签、强调文字 */
  text: string
  /** 网格线 */
  grid: string
  /** 轴线 */
  domain: string
  /** 悬停时的高亮描边 */
  emphasis: string
  tooltipBg: string
  tooltipBorder: string
  tooltipText: string
}

const LIGHT: ChartTokens = {
  palette: chartPalette.map((item) => item.hex),
  sub: '#62636b',
  text: '#1e1f24',
  grid: '#eff0f3',
  domain: '#d8d9e0',
  emphasis: 'rgba(30, 31, 36, 0.12)',
  tooltipBg: '#ffffff',
  tooltipBorder: '#e0e1e6',
  tooltipText: '#1e1f24',
}

const DARK: ChartTokens = {
  palette: chartPaletteDark.map((item) => item.hex),
  sub: '#8fc6ff',
  text: '#e2f3ff',
  grid: 'rgba(255, 255, 255, 0.12)',
  domain: 'rgba(255, 255, 255, 0.28)',
  emphasis: 'rgba(255, 255, 255, 0.2)',
  tooltipBg: 'rgba(9, 25, 45, 0.94)',
  tooltipBorder: 'rgba(83, 135, 188, 0.6)',
  tooltipText: '#e2f3ff',
}

export function chartTokens(theme: ChartThemeName = 'light'): ChartTokens {
  return theme === 'dark' ? DARK : LIGHT
}

/** 演示容器与页面示例共用的高度档 */
export const CHART_HEIGHTS = {
  sm: 200,
  md: 280,
  lg: 340,
} as const
