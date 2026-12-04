import type { CSSProperties, SVGProps } from 'react'
import {
  ICON_ALIASES,
  ICON_CATEGORIES,
  TABLER_ICONS,
  type IconCategoryMeta,
  type TablerIconDef,
} from './tablerSource'

/**
 * 项目图标唯一来源。
 *
 * 图形取自 Tabler Icons（MIT License，https://github.com/tabler/tabler-icons），
 * 中文名、分类与检索关键词在 scripts/tabler-icons.config.mjs 中维护，
 * 执行 npm run icons:build 重新生成 tablerSource.tsx。
 * 页面、业务组件与低代码平台统一通过 <Icon name="..." /> 使用，不各自内联 SVG。
 */

export { ICON_CATEGORIES }
export type { IconCategoryMeta }

export type IconCategory = string
export type IconVariant = 'outline' | 'filled'
export type IconName = string

export interface ProjectIconMeta {
  /** Tabler 图标名，也是 <Icon name="..." /> 的规范写法 */
  name: string
  /** 中文标准名，界面展示用 */
  zh: string
  /** 分类 id */
  category: IconCategory
  /** 检索关键词 */
  keywords: string[]
  /** 是否提供实心变体 */
  hasFilled: boolean
  /** 是否含第二色层（节点里引用了 --icon-accent） */
  hasAccent: boolean
  /** 是否来自 src/icons/custom 的自绘图标 */
  isCustom: boolean
}

const ACCENT_TOKEN = 'var(--icon-accent)'
/** 复制出去的 SVG 要能独立运行：把默认第二色写进 style，不再依赖页面上的变量 */
const DEFAULT_ACCENT = 'color-mix(in srgb, currentColor 38%, transparent)'

const CATEGORY_ORDER = new Map(ICON_CATEGORIES.map((item, index) => [item.id, index]))
const CATEGORY_LABELS = new Map(ICON_CATEGORIES.map((item) => [item.id, item.label]))

export const PROJECT_ICONS: ProjectIconMeta[] = Object.entries(TABLER_ICONS)
  .map(([name, def]: [string, TablerIconDef]) => ({
    name,
    zh: def.zh,
    category: def.cat,
    keywords: def.kw,
    hasFilled: Boolean(def.filled),
    hasAccent: `${def.outline}${def.filled ?? ''}`.includes(ACCENT_TOKEN),
    isCustom: Boolean(def.custom),
  }))
  .sort((a, b) => {
    const left = CATEGORY_ORDER.get(a.category) ?? 999
    const right = CATEGORY_ORDER.get(b.category) ?? 999
    return left - right || a.name.localeCompare(b.name)
  })

const ICON_BY_NAME = new Map(PROJECT_ICONS.map((item) => [item.name, item]))

export function iconCategoryLabel(id: IconCategory): string {
  return CATEGORY_LABELS.get(id) ?? id
}

export function getIconMeta(name: string): ProjectIconMeta | null {
  const key = resolveIconName(name)
  return key ? ICON_BY_NAME.get(key) ?? null : null
}

/** 历史 camelCase 名称优先走别名，其次按 Tabler 原名查找 */
export function resolveIconName(name: string): string | null {
  if (TABLER_ICONS[name]) return name
  const alias = ICON_ALIASES[name]
  if (alias && TABLER_ICONS[alias]) return alias
  return null
}

const FALLBACK_KEY = TABLER_ICONS['help-circle'] ? 'help-circle' : Object.keys(TABLER_ICONS)[0]

export function getIconDef(name: string): TablerIconDef {
  const key = resolveIconName(name) ?? FALLBACK_KEY
  return TABLER_ICONS[key]
}

interface SvgOptions {
  size?: number
  variant?: IconVariant
  /** 第二色：语义变量名（`color-bg-white`）、`--x` 或完整 `var(--x)` */
  accent?: string
}

/** 把 `color-bg-white` / `--x` / `var(--x)` 统一成 `var(--…)`；第二色只认语义变量，不认任意色值 */
function resolveAccent(accent?: string): string | undefined {
  if (!accent) return undefined
  const value = accent.trim()
  if (!value) return undefined
  if (value.startsWith('var(')) return value
  if (value.startsWith('--')) return `var(${value})`
  return `var(--${value})`
}

/** 生成独立可用的 SVG 字符串，用于复制到业务工程 */
export function iconToSvg(name: string, { size = 24, variant = 'outline', accent }: SvgOptions = {}): string {
  const def = getIconDef(name)
  const filled = variant === 'filled' && Boolean(def.filled)
  const node = (filled ? def.filled : def.outline) as string
  const accentVar = resolveAccent(accent) ?? (node.includes(ACCENT_TOKEN) ? DEFAULT_ACCENT : undefined)
  const attrs = [
    'xmlns="http://www.w3.org/2000/svg"',
    `width="${size}"`,
    `height="${size}"`,
    'viewBox="0 0 24 24"',
    filled ? 'fill="currentColor"' : 'fill="none"',
    ...(filled
      ? []
      : ['stroke="currentColor"', 'stroke-width="2"', 'stroke-linecap="round"', 'stroke-linejoin="round"']),
    ...(accentVar ? [`style="--icon-accent: ${accentVar}"`] : []),
  ]
  return `<svg ${attrs.join(' ')}>${node}</svg>`
}

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: string
  size?: number
  variant?: IconVariant
  /**
   * 双色图标的第二色。只接受语义变量名（如 `color-bg-white`）、`--x` 或 `var(--x)`，
   * 不接受写死色值；不传则沿用全局 `--icon-accent`（由 currentColor 派生，随主题与按钮色自动变化）。
   */
  accent?: string
}

export default function Icon({ name, size = 16, variant = 'outline', accent, className, style, ...rest }: IconProps) {
  const def = getIconDef(name)
  const filled = variant === 'filled' && Boolean(def.filled)
  const accentVar = resolveAccent(accent)

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={filled ? undefined : 2}
      strokeLinecap={filled ? undefined : 'round'}
      strokeLinejoin={filled ? undefined : 'round'}
      className={className}
      style={accentVar ? ({ ...style, '--icon-accent': accentVar } as CSSProperties) : style}
      aria-hidden="true"
      focusable="false"
      {...rest}
      dangerouslySetInnerHTML={{ __html: filled ? (def.filled as string) : def.outline }}
    />
  )
}
