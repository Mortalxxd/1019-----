/** 颜色选择器的色彩换算（与 React 版 ds/entry.tsx 的 ColorPicker 同口径） */
export interface Rgb {
  r: number
  g: number
  b: number
}

export interface Hsva {
  h: number
  s: number
  v: number
}

const HEX_PATTERN = /^([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
export const clampPercent = (value: number) => Math.min(100, Math.max(0, Math.round(value)))

const toHexPair = (value: number) =>
  Math.round(Math.min(255, Math.max(0, value)))
    .toString(16)
    .padStart(2, '0')

/** '#RGB' / '#RRGGBB' / '#RRGGBBAA' → RGB；非法或空串返回 null（空串代表「未选」，八位只取前六位） */
export function parseHexColor(input: string): Rgb | null {
  const raw = (input || '').trim().replace(/^#/, '')
  if (!HEX_PATTERN.test(raw)) return null
  const full = raw.length === 3 ? raw.split('').map((char) => char + char).join('') : raw
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  }
}

/** 一律输出六位大写；透明度是独立字段，不拼进色值 */
export function formatHexColor({ r, g, b }: Rgb) {
  return `#${toHexPair(r)}${toHexPair(g)}${toHexPair(b)}`.toUpperCase()
}

export function rgbToHsva({ r, g, b }: Rgb): Hsva {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const delta = max - min
  let h = 0
  if (delta) {
    if (max === rn) h = ((gn - bn) / delta) % 6
    else if (max === gn) h = (bn - rn) / delta + 2
    else h = (rn - gn) / delta + 4
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s: max ? delta / max : 0, v: max }
}

export function hsvaToRgb({ h, s, v }: Hsva): Rgb {
  const c = v * s
  const sector = h / 60
  const x = c * (1 - Math.abs((sector % 2) - 1))
  let r = 0
  let g = 0
  let b = 0
  if (sector < 1) {
    r = c
    g = x
  } else if (sector < 2) {
    r = x
    g = c
  } else if (sector < 3) {
    g = c
    b = x
  } else if (sector < 4) {
    g = x
    b = c
  } else if (sector < 5) {
    r = x
    b = c
  } else {
    r = c
    b = x
  }
  const m = v - c
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 }
}
