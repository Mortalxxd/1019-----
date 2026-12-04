import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import Icon from '../../icons'

/**
 * 数据展示 · 折叠面板
 *
 * 口径：
 * - 受控（value / onChange）与受控默认值（defaultValue）二选一，与 Tabs 一致；
 * - 展开动画走 grid-template-rows 0fr → 1fr，不需要 JS 量测高度，内容高度变化也能自适应；
 * - 收起时给正文挂 `inert`，避免键盘 Tab 进到看不见的控件里；
 * - 标题由一个真实 button 承担，`aria-expanded` / `aria-controls` 齐全，Enter / Space 天然可用。
 * - 样式在 styles/pages.css 的「组件库 · 折叠面板」段，只引用语义变量。
 */

export interface CollapseItem {
  key: string
  title: ReactNode
  /** 标题右侧附加信息，例如计数、状态标签 */
  extra?: ReactNode
  children?: ReactNode
  disabled?: boolean
}

export interface CollapseProps {
  items: CollapseItem[]
  /** 受控的展开项集合 */
  value?: string[]
  /** 非受控的初始展开项 */
  defaultValue?: string[]
  onChange?: (keys: string[]) => void
  /** 手风琴：同时只展开一项 */
  accordion?: boolean
  /** 无外框，仅留分割线；嵌在已有卡片里时用 */
  ghost?: boolean
  /** 紧凑行高，用于属性面板这类密集场景 */
  compact?: boolean
  ariaLabel?: string
  className?: string
}

export function Collapse({
  items,
  value,
  defaultValue,
  onChange,
  accordion = false,
  ghost = false,
  compact = false,
  ariaLabel,
  className,
}: CollapseProps) {
  const [inner, setInner] = useState<string[]>(defaultValue ?? [])
  const open = value ?? inner
  const baseId = useId()

  const toggle = (key: string, disabled?: boolean) => {
    if (disabled) return
    const next = open.includes(key)
      ? open.filter((item) => item !== key)
      : accordion
        ? [key]
        : [...open, key]
    if (value === undefined) setInner(next)
    onChange?.(next)
  }

  const classes = ['ds-collapse', ghost ? 'is-ghost' : '', compact ? 'is-compact' : '', className ?? '']
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} role="group" aria-label={ariaLabel}>
      {items.map((item) => {
        const expanded = open.includes(item.key)
        const headId = `${baseId}-head-${item.key}`
        const bodyId = `${baseId}-body-${item.key}`
        return (
          <div
            key={item.key}
            className={[
              'ds-collapse-item',
              expanded ? 'is-open' : '',
              item.disabled ? 'is-disabled' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <button
              type="button"
              id={headId}
              className="ds-collapse-head"
              aria-expanded={expanded}
              aria-controls={bodyId}
              disabled={item.disabled}
              onClick={() => toggle(item.key, item.disabled)}
            >
              <span className="ds-collapse-title">{item.title}</span>
              {item.extra !== undefined && <span className="ds-collapse-extra">{item.extra}</span>}
              <span className="ds-collapse-arrow" aria-hidden="true">
                <Icon name="chevronDown" size={14} />
              </span>
            </button>
            <div
              id={bodyId}
              className="ds-collapse-body"
              role="region"
              aria-labelledby={headId}
              inert={!expanded}
            >
              <div className="ds-collapse-inner">{item.children}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
