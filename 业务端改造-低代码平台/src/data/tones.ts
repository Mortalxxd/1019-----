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

/** 磁贴色名（中台骨架 `.app-icon` 直接吃 `is-<tone>`，所以页面要的是名字不是样式对象） */
export function toneNameAt(index: number): ToneName {
  return TONE_NAMES[index % TONE_NAMES.length]
}

function hashSeed(seed: string): number {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 33 + seed.charCodeAt(i)) >>> 0
  return h
}

/** 同一份数据每次渲染保持同色：按种子字符串取，不按渲染顺序取 */
export function toneNameOf(seed: string): ToneName {
  return TONE_NAMES[hashSeed(seed) % TONE_NAMES.length]
}

/**
 * 一批磁贴的取色：种子哈希 ×3 打散低位偏置，再叠加位置步长 7（与 10 互质）拉开相邻色差，
 * 最后与最近 4 个去重。原实现按位置循环 10 色、两个分区各自从 0 开始，
 * 会出现「蓝蓝蓝红红橙橙」这种成片重复。
 */
export function toneSequence(seeds: string[]): ToneName[] {
  const out: ToneName[] = []
  seeds.forEach((seed, position) => {
    let index = (hashSeed(seed) * 3 + position * 7) % TONE_NAMES.length
    const recent = new Set(out.slice(-4))
    let guard = 0
    while (recent.has(TONE_NAMES[index]) && guard < TONE_NAMES.length) {
      index = (index + 1) % TONE_NAMES.length
      guard += 1
    }
    out.push(TONE_NAMES[index])
  })
  return out
}

export function toneStyleOf(name: ToneName): ToneStyle {
  return tile(name)
}

export const TONE_STYLES: ToneStyle[] = TONE_NAMES.map(tile)

export function toneAt(index: number): ToneStyle {
  return tile(toneNameAt(index))
}

export function toneOf(seed: string): ToneStyle {
  return tile(toneNameOf(seed))
}
