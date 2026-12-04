import type { ReactNode } from 'react'
import emptyDefault from '../../assets/empty/empty-default.svg?raw'
import emptyData from '../../assets/empty/empty-data.svg?raw'
import emptyFilter from '../../assets/empty/empty-filter.svg?raw'
import emptySearch from '../../assets/empty/empty-search.svg?raw'
import Icon from '../../icons'

/**
 * 状态反馈：Empty / Spinner / Loading
 * 样式在 pages.css 的「组件库 · 状态反馈」段；插图是 assets/empty/*.svg（currentColor，随主题变色）。
 */

const ILLUSTRATIONS = {
  default: emptyDefault,
  search: emptySearch,
  filter: emptyFilter,
  data: emptyData,
} as const

export type EmptyIllustration = keyof typeof ILLUSTRATIONS

export interface EmptyProps {
  size?: 'sm' | 'default' | 'lg'
  /** 内建插图；也可传 ReactNode 完全自定义 */
  illustration?: EmptyIllustration | ReactNode
  title?: ReactNode
  description?: ReactNode
  /** 底部操作区，通常放一个主按钮 */
  extra?: ReactNode
  className?: string
}

export function Empty({
  size = 'default',
  illustration = 'default',
  title = '暂无数据',
  description,
  extra,
  className,
}: EmptyProps) {
  const graphic =
    typeof illustration === 'string' && illustration in ILLUSTRATIONS
      ? ILLUSTRATIONS[illustration as EmptyIllustration]
      : null

  return (
    <div className={`ds-empty is-${size}${className ? ` ${className}` : ''}`}>
      {graphic ? (
        <span
          className="ds-empty-graphic"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: graphic }}
        />
      ) : (
        <span className="ds-empty-graphic is-custom" aria-hidden="true">
          {illustration as ReactNode}
        </span>
      )}
      {title && <p className="ds-empty-title">{title}</p>}
      {description && <p className="ds-empty-desc">{description}</p>}
      {extra && <div className="ds-empty-extra">{extra}</div>}
    </div>
  )
}

export interface SpinnerProps {
  size?: 'sm' | 'default' | 'lg'
  /** primary 取主题色；inherit 跟随父级文字色，用于按钮内或深色底 */
  tone?: 'primary' | 'inherit'
  label?: string
  className?: string
}

/**
 * 加载指示：直接复用全局提示里既有的 `.msg-spinner` 圆环（18px / 3px 描边 / 0.8s linear），
 * 只补尺寸与 tone 修饰，避免出现第二个「长得差不多但不一样」的转圈。
 */
export function Spinner({ size = 'default', tone = 'primary', label, className }: SpinnerProps) {
  return (
    <span className={`ds-spinner is-${size} is-${tone}${className ? ` ${className}` : ''}`}>
      <span className={`msg-spinner is-${size} is-${tone}`} aria-hidden="true" />
      {/* label 传空串表示「由父级文字表达状态」（如按钮内），不再额外播报 */}
      {label === undefined ? <span className="ds-spinner-sr">加载中</span> : label ? <span className="ds-spinner-sr">{label}</span> : null}
    </span>
  )
}

export interface LoadingProps {
  loading: boolean
  tip?: ReactNode
  /**
   * inline：行内小尺寸，嵌在按钮/卡片角落
   * block：盖住一块区域（需要父级 position: relative）
   * page：整页遮罩，仅用于首屏或阻断式等待
   */
  mode?: 'inline' | 'block' | 'page'
  /** block / page 模式的最小高度 */
  minHeight?: number
  /** block 模式被遮住的内容 */
  children?: ReactNode
  className?: string
}

export function Loading({
  loading,
  tip,
  mode = 'inline',
  minHeight,
  children,
  className,
}: LoadingProps) {
  if (mode === 'inline') {
    if (!loading) return null
    return (
      <span className={`ds-loading-inline${className ? ` ${className}` : ''}`}>
        <Spinner size="sm" />
        {tip && <span className="ds-loading-tip">{tip}</span>}
      </span>
    )
  }

  const body = (
    <div
      className={`ds-loading-overlay is-${mode}${className ? ` ${className}` : ''}`}
      style={minHeight ? { minHeight } : undefined}
      role="status"
      aria-live="polite"
      aria-busy={loading}
    >
      <span className="ds-loading-box">
        <Spinner size={mode === 'page' ? 'lg' : 'default'} />
        {tip && <span className="ds-loading-tip">{tip}</span>}
      </span>
    </div>
  )

  if (mode === 'page') return loading ? body : null

  return (
    <div className="ds-loading-host">
      {children}
      {loading && body}
    </div>
  )
}

/** 空态的极简内联版：表格单元格、下拉面板这类窄空间用 */
export function EmptyInline({ text = '暂无数据' }: { text?: string }) {
  return (
    <span className="ds-empty-inline">
      <Icon name="search" size={14} />
      {text}
    </span>
  )
}
