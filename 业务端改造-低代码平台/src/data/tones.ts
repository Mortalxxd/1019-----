/**
 * 应用图标磁贴色系。
 *
 * 画法固定为「渐变圆角方块 + 纯白图形」（参考设计稿的应用图标风格）：
 * 底色取 --app-tile-<tone>（同族 135 度渐变，深端纯实色），图形固定纯白。
 * 页面各抄一份色板会漂移，所以统一从这里取；中台骨架 .app-icon 是同一套口径。
 */

export type ToneName =
  | 'blue'
  | 'green'
  | 'orange'
  | 'purple'
  | 'amber'
  | 'cyan'
  | 'sky'
  | 'pink'
  | 'red'
  | 'lime'

export type ToneStyle = { background: string; color: string }

const TONE_NAMES: ToneName[] = [
  'blue',
  'green',
  'orange',
  'purple',
  'amber',
  'cyan',
  'sky',
  'pink',
  'red',
  'lime',
]

const tile = (name: ToneName): ToneStyle => ({
  background: `var(--app-tile-${name})`,
  color: 'var(--color-white)',
})

export const TONE_STYLES: ToneStyle[] = TONE_NAMES.map(tile)

export function toneAt(index: number): ToneStyle {
  return TONE_STYLES[index % TONE_STYLES.length]
}

/** 同一份数据每次渲染保持同色：按种子字符串取，不按渲染顺序取 */
export function toneOf(seed: string): ToneStyle {
  let sum = 0
  for (const ch of seed) sum += ch.charCodeAt(0)
  return TONE_STYLES[sum % TONE_STYLES.length]
}
