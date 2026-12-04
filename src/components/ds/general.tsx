import type { ButtonHTMLAttributes, ReactNode } from 'react'
import Icon from '../../icons'

/** 通用 · 文字链接 */
export function Link({
  children,
  href,
  onClick,
  disabled = false,
}: {
  children: ReactNode
  href?: string
  onClick?: () => void
  disabled?: boolean
}) {
  if (disabled) return <span className="ds-link is-disabled">{children}</span>
  if (href) {
    return (
      <a className="ds-link" href={href}>
        {children}
      </a>
    )
  }
  return (
    <span className="ds-link" role="link" tabIndex={0} onClick={onClick}>
      {children}
    </span>
  )
}

/* ---------------------------------------------------------------- 按钮 */

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'dashed' | 'text'
export type ButtonSize = 'mini' | 'small' | 'default' | 'large'
export type ButtonTone = 'default' | 'success' | 'warning' | 'danger'
export type ButtonShape = 'default' | 'round' | 'circle'

export interface ButtonClassOptions {
  /** 按钮类型：按操作优先级从高到低排列，默认三级 */
  variant?: ButtonVariant
  /** 尺寸档：mini 24 / small 28 / default 32 / large 36 */
  size?: ButtonSize
  /** 业务结果色，可叠加在任意类型上 */
  tone?: ButtonTone
  /** 形状：默认长方形，round 全圆角，circle 只用于纯图标 */
  shape?: ButtonShape
  /** 撑满父级宽度 */
  long?: boolean
  /** 加载态：不响应点击 */
  loading?: boolean
  /** 追加的平台类名（st- / lc- 骨架类） */
  className?: string
}

/**
 * 按钮的类名构造器。
 * 单独导出是为了让 `<label>` 包文件输入框这类「长得像按钮、但不能是 button」的元素复用同一套类名。
 */
export function buttonClass({
  variant = 'tertiary',
  size = 'default',
  tone = 'default',
  shape = 'default',
  long = false,
  loading = false,
  className,
}: ButtonClassOptions = {}) {
  const classes = ['ds-btn', `ds-btn-${variant}`]
  if (size !== 'default') classes.push(`ds-btn-${size}`)
  if (tone !== 'default') classes.push(`is-${tone}`)
  if (shape !== 'default') classes.push(`ds-btn-${shape}`)
  if (long) classes.push('ds-btn-long')
  if (loading) classes.push('is-loading')
  if (className) classes.push(className)
  return classes.join(' ')
}

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>,
    ButtonClassOptions {
  children?: ReactNode
  /** 图标名，渲染成 <Icon name>，放在文字前 */
  icon?: string
  /** 纯图标按钮的无障碍名（shape="circle" 时必填） */
  ariaLabel?: string
}

/**
 * 数据录入 · 按钮。样式全部由 `.ds-btn` 系列类承担，组件只负责组合类名与状态。
 * 加载态按设计规范走 `.ds-btn-spinner`（外层 `.is-loading` 已屏蔽点击）。
 */
export function Button({
  variant,
  size,
  tone,
  shape,
  long,
  loading = false,
  icon,
  ariaLabel,
  className,
  children,
  type = 'button',
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={buttonClass({ variant, size, tone, shape, long, loading, className })}
      disabled={disabled}
      aria-label={ariaLabel ?? rest['aria-label']}
      aria-busy={loading || undefined}
    >
      {loading && <span className="ds-btn-spinner" aria-hidden="true" />}
      {icon && <Icon name={icon} />}
      {children}
    </button>
  )
}

/** 通用 · 按钮组：相邻按钮去圆角、拼边框，间距 6px 的分隔形态见规范页 */
export function ButtonGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`ds-btn-group${className ? ` ${className}` : ''}`}>{children}</div>
}

/* -------------------------------------------------------------- 文字排版 */

export type TextTone = 'primary' | 'secondary' | 'tertiary' | 'disabled' | 'danger' | 'success' | 'warning'
export type TextSize = 'body' | 'caption' | 'title-1' | 'title-2' | 'title-3'
export type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold'

const TONE_CLASS: Record<TextTone, string> = {
  primary: '',
  secondary: 'is-secondary',
  tertiary: 'is-tertiary',
  disabled: 'is-disabled',
  danger: 'is-danger',
  success: 'is-success',
  warning: 'is-warning',
}

const SIZE_CLASS: Record<TextSize, string> = {
  body: '',
  caption: 'is-caption',
  'title-1': 'is-title-1',
  'title-2': 'is-title-2',
  'title-3': 'is-title-3',
}

export interface TextProps {
  children?: ReactNode
  /** 语义层级：主要 / 次要 / 辅助 / 禁用 / 危险 / 成功 / 警告 */
  tone?: TextTone
  /** 字号档：正文 / 说明 / 标题 1·2·3 */
  size?: TextSize
  weight?: TextWeight
  /** 单行省略：需要容器有确定宽度 */
  truncate?: boolean
  /** 多行截断行数，给 2 以上时优先于单行省略 */
  lines?: number
  /** 行内代码外观，用于字段名、路径这类原文 */
  code?: boolean
  className?: string
}

/** 通用 · 文本：把「字号档 + 语义色 + 字重」收成一套，不在页面里拼 font-size / color */
export function Text({
  children,
  tone = 'primary',
  size = 'body',
  weight = 'regular',
  truncate = false,
  lines,
  code = false,
  className,
}: TextProps) {
  const classes = [
    'ds-text',
    TONE_CLASS[tone],
    SIZE_CLASS[size],
    weight !== 'regular' ? `is-${weight}` : '',
    truncate ? 'is-truncate' : '',
    lines && lines > 1 ? 'is-clamp' : '',
    code ? 'is-code' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')
  const style = lines && lines > 1 ? { WebkitLineClamp: lines } : undefined
  return (
    <span className={classes} style={style}>
      {children}
    </span>
  )
}

/** 通用 · 标题：level 只决定语义层级（h1…h6），字号按档位取，不与浏览器默认样式挂钩 */
export function Title({
  children,
  level = 3,
  size,
  weight = 'semibold',
  className,
}: {
  children?: ReactNode
  /** 语义层级 h1–h6，默认 h3 */
  level?: 1 | 2 | 3 | 4 | 5 | 6
  size?: TextSize
  weight?: TextWeight
  className?: string
}) {
  const Tag = `h${level}` as 'h1'
  const resolved: TextSize = size ?? (level <= 2 ? 'title-3' : level === 3 ? 'title-2' : 'title-1')
  return (
    <Tag className={['ds-title', SIZE_CLASS[resolved], `is-${weight}`, className ?? ''].filter(Boolean).join(' ')}>
      {children}
    </Tag>
  )
}

/** 通用 · 段落：行高放宽到 1.7，用于说明性正文 */
export function Paragraph({
  children,
  tone = 'secondary',
  size = 'body',
  className,
}: {
  children?: ReactNode
  tone?: TextTone
  size?: TextSize
  className?: string
}) {
  return (
    <p className={['ds-paragraph', TONE_CLASS[tone], SIZE_CLASS[size], className ?? ''].filter(Boolean).join(' ')}>
      {children}
    </p>
  )
}
