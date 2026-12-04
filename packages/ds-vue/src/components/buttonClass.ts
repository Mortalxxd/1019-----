/** 按钮类名构造器（与 React 版 general.tsx 的 buttonClass 同一口径） */
export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'dashed' | 'text'
export type ButtonSize = 'mini' | 'small' | 'default' | 'large'
export type ButtonTone = 'default' | 'success' | 'warning' | 'danger'
export type ButtonShape = 'default' | 'round' | 'circle'

export interface ButtonClassOptions {
  variant?: ButtonVariant
  size?: ButtonSize
  tone?: ButtonTone
  shape?: ButtonShape
  long?: boolean
  loading?: boolean
  className?: string
}

export function buttonClass({
  variant = 'tertiary',
  size = 'default',
  tone = 'default',
  shape = 'default',
  long = false,
  loading = false,
  className,
}: ButtonClassOptions = {}): string {
  const classes = ['ds-btn', `ds-btn-${variant}`]
  if (size !== 'default') classes.push(`ds-btn-${size}`)
  if (tone !== 'default') classes.push(`is-${tone}`)
  if (shape !== 'default') classes.push(`ds-btn-${shape}`)
  if (long) classes.push('ds-btn-long')
  if (loading) classes.push('is-loading')
  if (className) classes.push(className)
  return classes.join(' ')
}
