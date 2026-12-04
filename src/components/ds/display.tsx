import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../../icons'

/* ------------------------------------------------------------------ 卡片 */

export interface CardProps {
  /** 卡片标题；不给就没有标题栏 */
  title?: ReactNode
  /** 标题下的补充说明 */
  subtitle?: ReactNode
  /** 标题右侧操作区，通常放按钮或页签 */
  extra?: ReactNode
  /** 底部操作区 */
  footer?: ReactNode
  children?: ReactNode
  /** 标题栏下画一条分割线；此时正文自带 16px 以上的顶部留白，别让表格贴线 */
  divided?: boolean
  /** 去掉正文上下内边距：内容自己是表格 / 列表这类自带留白的模块时用 */
  flush?: boolean
  /** 关掉描边，只留背景与圆角（贴在同一底色上时用） */
  borderless?: boolean
  className?: string
}

/** 数据展示 · 卡片：标题栏 + 正文 + 底部操作区，语义与间距统一，页面里不再手拼卡片头 */
export function Card({
  title,
  subtitle,
  extra,
  footer,
  children,
  divided = false,
  flush = false,
  borderless = false,
  className,
}: CardProps) {
  const head = title || subtitle || extra
  return (
    <section
      className={[
        'card',
        'ds-card',
        divided ? 'is-divided' : '',
        borderless ? 'is-borderless' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {head && (
        <div className="ds-card-head">
          <div className="ds-card-heading">
            {title && <h3 className="ds-card-title">{title}</h3>}
            {subtitle && <p className="ds-card-subtitle">{subtitle}</p>}
          </div>
          {extra && <div className="ds-card-extra">{extra}</div>}
        </div>
      )}
      <div className={`ds-card-body${flush ? ' is-flush' : ''}`}>{children}</div>
      {footer && <div className="ds-card-foot">{footer}</div>}
    </section>
  )
}

/* ------------------------------------------------------------------ 标签 */

export type TagTone =
  | 'orange'
  | 'blue'
  | 'purple'
  | 'green'
  | 'amber'
  | 'cyan'
  | 'pink'
  | 'sky'
  | 'lime'
  | 'red'

export type TagVariant = 'light' | 'soft' | 'outline' | 'solid'

export interface TagProps {
  children: ReactNode
  tone?: TagTone
  variant?: TagVariant
  pill?: boolean
  dot?: boolean
  icon?: string
  onClose?: () => void
  className?: string
}

/** 数据展示 · 标签 */
export function Tag({
  children,
  tone = 'blue',
  variant = 'light',
  pill = false,
  dot = false,
  icon,
  onClose,
  className,
}: TagProps) {
  const classes = [
    'tag',
    `is-${tone}`,
    `is-${variant}`,
    pill ? 'is-pill' : '',
    onClose ? 'is-closable' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes}>
      {dot && <span className="tag-dot" />}
      {icon && <Icon name={icon} size={12} />}
      {children}
      {onClose && (
        <button type="button" className="tag-close" onClick={onClose} aria-label="移除标签">
          <Icon name="x" size={12} />
        </button>
      )}
    </span>
  )
}

/* ------------------------------------------------------------------ 徽标 */

/** 数据展示 · 徽标 */
export function Badge({
  children,
  count,
  max = 99,
  dot = false,
  tone = 'danger',
  showZero = false,
}: {
  children?: ReactNode
  count?: number
  max?: number
  dot?: boolean
  tone?: 'danger' | 'info' | 'neutral'
  showZero?: boolean
}) {
  const hidden = !dot && (count === undefined || (count === 0 && !showZero))
  const toneClass = tone === 'info' ? 'is-info' : tone === 'neutral' ? 'is-neutral' : ''
  const text = count !== undefined && count > max ? `${max}+` : `${count ?? ''}`

  const badge = hidden ? null : (
    <span className={`ds-badge${dot ? ' is-dot' : ''}${toneClass ? ` ${toneClass}` : ''}`}>
      {dot ? null : text}
    </span>
  )

  if (children === undefined) return badge
  return (
    <span className="ds-badge-wrap">
      {children}
      {badge}
    </span>
  )
}

/* ------------------------------------------------------------------ 头像 */

/** 数据展示 · 头像；无图时取名称首字 */
export function Avatar({
  name,
  src,
  size = 'default',
  square = false,
}: {
  name: string
  src?: string
  size?: 'small' | 'default' | 'large'
  square?: boolean
}) {
  const classes = [
    'ds-avatar',
    size === 'small' ? 'is-small' : size === 'large' ? 'is-large' : '',
    square ? 'is-square' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes} title={name}>
      {src ? <img src={src} alt={name} /> : name.slice(0, 1)}
    </span>
  )
}

/* -------------------------------------------------------------- 描述列表 */

export interface DescriptionItem {
  label: ReactNode
  value: ReactNode
  /** 独占一行（长文本用） */
  block?: boolean
}

/** 数据展示 · 描述列表 */
export function Descriptions({
  items,
  columns = 2,
}: {
  items: DescriptionItem[]
  columns?: 1 | 2 | 3 | 4
}) {
  return (
    <div className="ds-desc" style={{ ['--ds-desc-columns' as string]: columns }}>
      {items.map((item, index) => (
        <div className={`ds-desc-item${item.block ? ' is-block' : ''}`} key={index}>
          <span className="ds-desc-label">{item.label}</span>
          <span className="ds-desc-value">{item.value}</span>
        </div>
      ))}
    </div>
  )
}

/* ---------------------------------------------------------------- 骨架屏 */

/** 数据展示 · 骨架屏；复用数据卡片已有的 .dsc-skeleton 家族 */
export function Skeleton({
  lines = 3,
  avatar = false,
  title = true,
}: {
  lines?: number
  avatar?: boolean
  title?: boolean
}) {
  const body = Array.from({ length: lines }, (_, index) => (
    <span className={`dsc-skeleton-line${index === lines - 1 ? ' is-sm' : ''}`} key={index} />
  ))

  return (
    <div className="dsc-skeleton" aria-hidden="true">
      {title && <span className="dsc-skeleton-line is-lg" />}
      {avatar ? (
        <div className="dsc-skeleton-row">
          <span className="dsc-skeleton-line is-circle" />
          <div className="dsc-skeleton" style={{ flex: 1 }}>
            {body}
          </div>
        </div>
      ) : (
        body
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ 进度 */

const RING_RADIUS = 20
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

/** 数据展示 · 进度条 / 进度环 */
export function Progress({
  percent,
  tone = 'primary',
  type = 'line',
  showText = true,
}: {
  percent: number
  tone?: 'primary' | 'success' | 'warning' | 'danger'
  type?: 'line' | 'ring'
  showText?: boolean
}) {
  const value = Math.max(0, Math.min(100, Math.round(percent)))
  const toneClass = tone === 'primary' ? '' : ` is-${tone}`

  if (type === 'ring') {
    return (
      <div className={`ds-progress-ring`}>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle className="is-track" cx="24" cy="24" r={RING_RADIUS} />
          <circle
            className="is-bar"
            cx="24"
            cy="24"
            r={RING_RADIUS}
            strokeDasharray={RING_LENGTH}
            strokeDashoffset={RING_LENGTH * (1 - value / 100)}
          />
        </svg>
        <span>{value}%</span>
      </div>
    )
  }

  return (
    <div className={`ds-progress${toneClass}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <span className="ds-progress-track">
        <span className="ds-progress-bar" style={{ width: `${value}%` }} />
      </span>
      {showText && <span className="ds-progress-text">{value}%</span>}
    </div>
  )
}

/* -------------------------------------------------------------- 气泡提示 */

/** 数据展示 · 气泡提示（纯 CSS 悬挂，无需 JS 定位） */
export function Tooltip({
  content,
  placement = 'top',
  align = 'center',
  children,
}: {
  content: string
  placement?: 'top' | 'bottom'
  align?: 'center' | 'start'
  children: ReactNode
}) {
  const classes = ['ds-tip', placement === 'bottom' ? 'is-bottom' : '', align === 'start' ? 'is-start' : '']
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes} data-tip={content} tabIndex={0}>
      {children}
    </span>
  )
}

/* -------------------------------------------------------------- 弹出面板 */

/** 数据展示 · 弹出面板；受控优先，未传 open 时自己管开合 */
export function Popover({
  children,
  content,
  title,
  footer,
  placement = 'top',
  align = 'center',
  open,
  onOpenChange,
}: {
  children: ReactNode
  content: ReactNode
  title?: ReactNode
  footer?: ReactNode
  placement?: 'top' | 'bottom'
  align?: 'center' | 'start'
  open?: boolean
  onOpenChange?: (next: boolean) => void
}) {
  const [innerOpen, setInnerOpen] = useState(false)
  const visible = open ?? innerOpen
  const rootRef = useRef<HTMLSpanElement>(null)

  const toggle = () => {
    if (open === undefined) setInnerOpen(!innerOpen)
    onOpenChange?.(!visible)
  }

  const close = () => {
    if (open === undefined) setInnerOpen(false)
    onOpenChange?.(false)
  }

  // 点空白处或按 Esc 收起
  useEffect(() => {
    if (!visible) return
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  })

  const classes = [
    'ds-popover',
    placement === 'bottom' ? 'is-bottom' : '',
    align === 'start' ? 'is-start' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes} ref={rootRef}>
      <span onClick={toggle} onKeyDown={(event) => event.key === 'Enter' && toggle()} role="button" tabIndex={0}>
        {children}
      </span>
      {visible && (
        <div className="ds-popover-panel" role="dialog">
          {title && <p className="ds-popover-title">{title}</p>}
          <div className="ds-popover-body">{content}</div>
          {footer && <div className="ds-popover-foot">{footer}</div>}
        </div>
      )}
    </span>
  )
}

/* -------------------------------------------------------------------- 树 */

export interface TreeNodeData {
  key: string
  label: ReactNode
  children?: TreeNodeData[]
  disabled?: boolean
  extra?: ReactNode
  /** 节点前置图标（走 <Icon name> 唯一来源） */
  icon?: string
  /** 分组头：不显示展开箭头、不可选中、始终展开子项 */
  group?: boolean
  /** 设 false 时点击整行不触发选中（分组头默认不可选） */
  selectable?: boolean
  /** 悬停出现的行内操作；每次点击只触发自己的 onClick，不会连带选中 */
  actions?: { icon: string; label: string; onClick: () => void; tone?: 'primary' | 'danger' }[]
}

function collectKeys(nodes: TreeNodeData[], out: string[] = []): string[] {
  nodes.forEach((node) => {
    if (node.children?.length) {
      out.push(node.key)
      collectKeys(node.children, out)
    }
  })
  return out
}

function flatten(nodes: TreeNodeData[]): TreeNodeData[] {
  return nodes.flatMap((node) => [node, ...(node.children ? flatten(node.children) : [])])
}

/** 数据展示 · 树；支持多层级、复选框、分组头与行内操作（悬停出现） */
export function Tree({
  data,
  selected,
  defaultExpandAll = false,
  onSelect,
  checkable = false,
  checkedKeys,
  defaultCheckedKeys,
  onCheck,
  onAdd,
  onEdit,
  footer,
}: {
  data: TreeNodeData[]
  selected?: string
  defaultExpandAll?: boolean
  onSelect?: (key: string) => void
  checkable?: boolean
  checkedKeys?: string[]
  defaultCheckedKeys?: string[]
  onCheck?: (keys: string[]) => void
  onAdd?: (node: TreeNodeData) => void
  onEdit?: (node: TreeNodeData) => void
  /** 树底部统计区，例如「2 个页面 · 应用内资源」 */
  footer?: ReactNode
}) {
  const [expanded, setExpanded] = useState<string[]>(() => (defaultExpandAll ? collectKeys(data) : []))
  const [innerSelected, setInnerSelected] = useState<string>()
  const [innerChecked, setInnerChecked] = useState<string[]>(defaultCheckedKeys ?? [])
  const activeKey = selected ?? innerSelected
  const checked = checkedKeys ?? innerChecked

  const toggle = (key: string) =>
    setExpanded((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]))

  const pick = (node: TreeNodeData) => {
    if (node.disabled || node.group || node.selectable === false) return
    if (selected === undefined) setInnerSelected(node.key)
    onSelect?.(node.key)
  }

  const toggleCheck = (node: TreeNodeData) => {
    if (node.disabled) return
    const next = checked.includes(node.key)
      ? checked.filter((item) => item !== node.key)
      : [...checked, node.key]
    if (checkedKeys === undefined) setInnerChecked(next)
    onCheck?.(next)
  }

  /**
   * reserveToggle：这一层要不要给叶子行留出箭头位。
   * 只在「这一层确实有可展开的行」时留 —— 同层有可展开的兄弟，叶子不留位就跟它错位；
   * 同层全是叶子还留位，每行左边会空出 22px 死白（分组目录那种两级结构最明显）。
   * 向下传递：父行自己占了箭头位，子层必须跟着留，否则子行文字会顶到父行文字左边。
   */
  const renderNodes = (nodes: TreeNodeData[], reserveToggle: boolean): ReactNode =>
    nodes.map((node) => {
      const isGroup = Boolean(node.group)
      const hasChildren = Boolean(node.children?.length)
      const isOpen = isGroup || expanded.includes(node.key)
      const hasActions = Boolean(onAdd || onEdit || node.actions?.length)
      const showToggle = !isGroup && (hasChildren || reserveToggle)

      return (
        <div className="ds-tree-node" key={node.key}>
          <div
            className={[
              'ds-tree-row',
              activeKey === node.key && node.selectable !== false ? 'is-active' : '',
              node.disabled ? 'is-disabled' : '',
              isGroup ? 'is-group' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => pick(node)}
            role="treeitem"
            aria-selected={node.selectable === false || isGroup ? undefined : activeKey === node.key}
            aria-expanded={isGroup ? undefined : hasChildren ? isOpen : undefined}
            tabIndex={node.selectable === false || isGroup ? -1 : 0}
            onKeyDown={(event) => event.key === 'Enter' && pick(node)}
          >
            {isGroup ? (
              <span className="ds-tree-icon" aria-hidden="true">
                <Icon name={node.icon ?? 'folder'} size={14} />
              </span>
            ) : showToggle ? (
              <button
                type="button"
                className={`ds-tree-toggle${hasChildren ? '' : ' is-leaf'}${isOpen ? ' is-open' : ''}`}
                onClick={(event) => {
                  event.stopPropagation()
                  if (hasChildren) toggle(node.key)
                }}
                aria-label={isOpen ? '收起' : '展开'}
                tabIndex={-1}
              >
                <Icon name="chevron-right" size={12} />
              </button>
            ) : null}
            {checkable && (
              <span className="ds-tree-check">
                <input
                  type="checkbox"
                  className="ds-checkbox"
                  checked={checked.includes(node.key)}
                  disabled={node.disabled}
                  aria-label={`选择 ${typeof node.label === 'string' ? node.label : node.key}`}
                  onClick={(event) => event.stopPropagation()}
                  onChange={() => toggleCheck(node)}
                />
              </span>
            )}
            {!isGroup && node.icon && (
              <span className="ds-tree-icon" aria-hidden="true">
                <Icon name={node.icon} size={14} />
              </span>
            )}
            <span className="ds-tree-label">{node.label}</span>
            {node.extra && <span className="ds-tree-extra">{node.extra}</span>}
            {hasActions && (
              <span className="ds-tree-actions">
                {onAdd && (
                  <button
                    type="button"
                    className="ds-tree-action is-primary"
                    aria-label="在此节点下新增"
                    tabIndex={-1}
                    onClick={(event) => {
                      event.stopPropagation()
                      onAdd(node)
                    }}
                  >
                    <Icon name="plus" size={14} />
                  </button>
                )}
                {onEdit && (
                  <button
                    type="button"
                    className="ds-tree-action is-primary"
                    aria-label="编辑此节点"
                    tabIndex={-1}
                    onClick={(event) => {
                      event.stopPropagation()
                      onEdit(node)
                    }}
                  >
                    <Icon name="pencil" size={14} />
                  </button>
                )}
                {node.actions?.map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    className={['ds-tree-action', action.tone ? `is-${action.tone}` : ''].filter(Boolean).join(' ')}
                    aria-label={action.label}
                    title={action.label}
                    tabIndex={-1}
                    onClick={(event) => {
                      event.stopPropagation()
                      action.onClick()
                    }}
                  >
                    <Icon name={action.icon} size={14} />
                  </button>
                ))}
              </span>
            )}
          </div>
          {hasChildren && isOpen && (
            <div className="ds-tree-children">
              {renderNodes(
                node.children as TreeNodeData[],
                showToggle ||
                  (node.children as TreeNodeData[]).some((child) => Boolean(child.children?.length)),
              )}
            </div>
          )}
        </div>
      )
    })

  if (!flatten(data).length) return <div className="ds-tree-empty">暂无数据</div>
  return (
    <div className="ds-tree-wrap">
      <div className="ds-tree" role="tree">
        {renderNodes(data, data.some((node) => !node.group && Boolean(node.children?.length)))}
      </div>
      {footer && <div className="ds-tree-footer">{footer}</div>}
    </div>
  )
}

/* -------------------------------------------------------------- 指标卡 */

/** 数据展示 · 指标卡；结构与 DataCardPage 的 .dsc 完全一致，不另立卡片视觉 */
export function StatCard({
  label,
  value,
  unit,
  icon,
  tone = 'neutral',
  hint,
  trend,
}: {
  label: string
  value: ReactNode
  unit?: string
  icon?: string
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral'
  hint?: ReactNode
  trend?: { direction: 'up' | 'down'; text: string }
}) {
  return (
    <article className="dsc">
      {icon ? (
        <div className="dsc-head">
          <span className="dsc-label">{label}</span>
          <span className={`dsc-icon is-${tone}`}>
            <Icon name={icon} size={16} />
          </span>
        </div>
      ) : (
        <span className="dsc-label">{label}</span>
      )}
      <span className="dsc-value">
        {value}
        {unit && <small className="dsc-sub">{` ${unit}`}</small>}
      </span>
      {trend ? (
        <div className="dsc-meta">
          <span className={`dsc-badge ${trend.direction === 'up' ? 'is-up' : 'is-down'}`}>
            <Icon name={trend.direction === 'up' ? 'arrow-up' : 'arrow-down'} size={12} /> {trend.text}
          </span>
          {hint && <span className="dsc-sub">{hint}</span>}
        </div>
      ) : (
        hint && <span className="dsc-sub">{hint}</span>
      )}
    </article>
  )
}

/* ------------------------------------------------------------------ 日历 */

export interface CalendarProps {
  /** `YYYY-MM-DD`；受控时由外部持有 */
  value?: string
  defaultValue?: string
  onChange?: (date: string) => void
  /** 不可选的日期，返回 true 即置灰 */
  disabledDate?: (date: string) => boolean
  /** 面板切换月份时回调，`YYYY-MM` */
  onPanelChange?: (month: string) => void
  ariaLabel?: string
}

const WEEK_LABELS = ['一', '二', '三', '四', '五', '六', '日']

const pad2 = (value: number) => String(value).padStart(2, '0')

const toKey = (date: Date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`

const parseDate = (text?: string): Date | null => {
  if (!text) return null
  const hit = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
  if (!hit) return null
  const date = new Date(Number(hit[1]), Number(hit[2]) - 1, Number(hit[3]))
  return Number.isNaN(date.getTime()) ? null : date
}

/** 数据展示 · 日历：月视图选一天，周一开头 */
export function Calendar({ value, defaultValue, onChange, disabledDate, onPanelChange, ariaLabel = '日历' }: CalendarProps) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState(defaultValue ?? '')
  const current = isControlled ? value ?? '' : inner
  const selected = parseDate(current)
  const [panel, setPanel] = useState(() => {
    const base = parseDate(current) ?? new Date()
    return { year: base.getFullYear(), month: base.getMonth() }
  })

  const shiftMonth = (delta: number) => {
    const next = new Date(panel.year, panel.month + delta, 1)
    setPanel({ year: next.getFullYear(), month: next.getMonth() })
    onPanelChange?.(`${next.getFullYear()}-${pad2(next.getMonth() + 1)}`)
  }

  // 周一开头：getDay() 里周日是 0，先归一成 0=周一
  const firstDay = new Date(panel.year, panel.month, 1)
  const leading = (firstDay.getDay() + 6) % 7
  const daysInMonth = new Date(panel.year, panel.month + 1, 0).getDate()
  const todayKey = toKey(new Date())

  const cells: Array<{ key: string; day: number; date: string } | null> = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1
      const date = `${panel.year}-${pad2(panel.month + 1)}-${pad2(day)}`
      return { key: date, day, date }
    }),
  ]

  const pick = (date: string) => {
    if (!isControlled) setInner(date)
    onChange?.(date)
  }

  return (
    <div className="ds-calendar" aria-label={ariaLabel}>
      <div className="ds-calendar-head">
        <button type="button" className="ds-calendar-nav" aria-label="上个月" onClick={() => shiftMonth(-1)}>
          <Icon name="chevron-left" size={14} />
        </button>
        <span className="ds-calendar-month">
          {panel.year} 年 {panel.month + 1} 月
        </span>
        <button type="button" className="ds-calendar-nav" aria-label="下个月" onClick={() => shiftMonth(1)}>
          <Icon name="chevron-right" size={14} />
        </button>
      </div>
      <div className="ds-calendar-week">
        {WEEK_LABELS.map((label) => (
          <span key={label} className="ds-calendar-week-cell">
            {label}
          </span>
        ))}
      </div>
      <div className="ds-calendar-grid">
        {cells.map((cell, index) =>
          cell ? (
            <button
              type="button"
              key={cell.key}
              className={[
                'ds-calendar-cell',
                cell.date === current ? 'is-selected' : '',
                cell.date === todayKey ? 'is-today' : '',
                disabledDate?.(cell.date) ? 'is-disabled' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={disabledDate?.(cell.date)}
              aria-current={cell.date === current ? 'date' : undefined}
              onClick={() => pick(cell.date)}
            >
              {cell.day}
            </button>
          ) : (
            <span className="ds-calendar-cell is-empty" key={`empty-${index}`} />
          ),
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------- 图片 */

export interface ImageProps {
  src: string
  alt?: string
  width?: number | string
  height?: number | string
  /** 点开大图预览，默认开 */
  preview?: boolean
  /** 加载失败时的替代文字 */
  fallback?: string
  className?: string
}

/** 数据展示 · 图片：等比填充，点开可预览大图（Esc / 点遮罩关闭） */
export function Image({ src, alt = '', width, height, preview = true, fallback = '图片加载失败', className }: ImageProps) {
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <>
      <span
        className={['ds-image', preview ? 'is-previewable' : '', className ?? ''].filter(Boolean).join(' ')}
        style={{ width, height }}
      >
        {failed ? (
          <span className="ds-image-fallback">
            <Icon name="photo" size={16} />
            {fallback}
          </span>
        ) : (
          <img
            src={src}
            alt={alt}
            onError={() => setFailed(true)}
            onClick={() => preview && setOpen(true)}
          />
        )}
      </span>
      {open &&
        !failed &&
        createPortal(
          <div
            className="ds-image-mask"
            role="dialog"
            aria-modal="true"
            aria-label={alt || '图片预览'}
            onClick={() => setOpen(false)}
          >
            <img src={src} alt={alt} className="ds-image-full" onClick={(event) => event.stopPropagation()} />
            <button type="button" className="ds-image-close" aria-label="关闭预览" onClick={() => setOpen(false)}>
              <Icon name="x" size={16} />
            </button>
          </div>,
          document.body,
        )}
    </>
  )
}

/* -------------------------------------------------------------------- 水印 */

export interface WatermarkProps {
  /** 水印文字；多行用数组 */
  text: string | string[]
  fontSize?: number
  /** 水印之间的间距 */
  gap?: number
  rotate?: number
  /** 0–1 */
  opacity?: number
  /** 铺满的容器内容；不给则水印自己撑满父容器 */
  children?: ReactNode
  className?: string
}

const escapeXml = (text: string) =>
  text.replace(/[<>&"']/g, (char) =>
    ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char] ?? char,
  )

/** 数据展示 · 水印：倾斜平铺的文字层，覆盖在内容之上但不拦截点击 */
export function Watermark({
  text,
  fontSize = 14,
  gap = 120,
  rotate = -22,
  opacity = 0.12,
  children,
  className,
}: WatermarkProps) {
  const lines = Array.isArray(text) ? text : [text]
  const lineHeight = Math.round(fontSize * 1.6)
  const width = gap * 2
  const height = gap + lineHeight * lines.length
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <g transform="rotate(${rotate} ${width / 2} ${height / 2})" fill="currentColor" font-size="${fontSize}" font-family="PingFang SC, Microsoft YaHei, sans-serif">
      ${lines
        .map(
          (line, index) =>
            `<text x="${width / 2}" y="${height / 2 + index * lineHeight}" text-anchor="middle">${escapeXml(line)}</text>`,
        )
        .join('')}
    </g>
  </svg>`
  const background = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`

  return (
    <div className={['ds-watermark-wrap', className ?? ''].filter(Boolean).join(' ')}>
      {children}
      <span
        className="ds-watermark"
        aria-hidden="true"
        style={{ backgroundImage: background, opacity }}
      />
    </div>
  )
}

/* -------------------------------------------------------------------- 轮播 */

export interface CarouselSlide {
  key: string
  /** 图片或任意内容 */
  content: ReactNode
  alt?: string
}

export interface CarouselProps {
  slides: CarouselSlide[]
  /** 自动播放间隔（毫秒），0 关闭 */
  autoPlay?: number
  showDots?: boolean
  showArrows?: boolean
  height?: number
  ariaLabel?: string
}

/** 数据展示 · 轮播：左右切换 + 圆点指示，悬停暂停自动播放 */
export function Carousel({
  slides,
  autoPlay = 0,
  showDots = true,
  showArrows = true,
  height = 220,
  ariaLabel = '轮播',
}: CarouselProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = slides.length
  const current = count ? ((index % count) + count) % count : 0

  useEffect(() => {
    if (!autoPlay || count < 2 || paused) return
    const timer = window.setInterval(() => setIndex((prev) => prev + 1), autoPlay)
    return () => window.clearInterval(timer)
  }, [autoPlay, count, paused])

  if (!count) return null

  const go = (delta: number) => setIndex((prev) => prev + delta)

  return (
    <div
      className="ds-carousel"
      style={{ height }}
      role="region"
      aria-label={ariaLabel}
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') go(-1)
        if (event.key === 'ArrowRight') go(1)
      }}
      tabIndex={0}
    >
      <div className="ds-carousel-track" style={{ transform: `translateX(-${current * 100}%)` }}>
        {slides.map((slide) => (
          <div className="ds-carousel-slide" key={slide.key} role="group" aria-label={slide.alt}>
            {slide.content}
          </div>
        ))}
      </div>
      {showArrows && count > 1 && (
        <>
          <button type="button" className="ds-carousel-arrow is-prev" aria-label="上一张" onClick={() => go(-1)}>
            <Icon name="chevron-left" size={16} />
          </button>
          <button type="button" className="ds-carousel-arrow is-next" aria-label="下一张" onClick={() => go(1)}>
            <Icon name="chevron-right" size={16} />
          </button>
        </>
      )}
      {showDots && count > 1 && (
        <div className="ds-carousel-dots">
          {slides.map((slide, position) => (
            <button
              type="button"
              key={slide.key}
              className={`ds-carousel-dot${position === current ? ' is-active' : ''}`}
              aria-label={`第 ${position + 1} 张`}
              aria-current={position === current ? 'true' : undefined}
              onClick={() => setIndex(position)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------- 评论 */

export interface CommentProps {
  author: ReactNode
  avatar?: string
  /** 头像文字的备用字（不给 avatar 时用姓名首字） */
  avatarText?: string
  time?: string
  content: ReactNode
  actions?: ReactNode
  /** 嵌套回复 */
  children?: ReactNode
}

/** 数据展示 · 评论：头像 + 作者 + 时间 + 正文 + 操作，可嵌套一层回复 */
export function Comment({ author, avatar, avatarText, time, content, actions, children }: CommentProps) {
  return (
    <div className="ds-comment">
      <div className="ds-comment-side">
        {avatar ? (
          <img className="ds-comment-avatar" src={avatar} alt="" />
        ) : (
          <span className="ds-comment-avatar is-text">{avatarText ?? String(author).slice(0, 1)}</span>
        )}
      </div>
      <div className="ds-comment-main">
        <div className="ds-comment-head">
          <span className="ds-comment-author">{author}</span>
          {time && <span className="ds-comment-time">{time}</span>}
        </div>
        <div className="ds-comment-content">{content}</div>
        {actions && <div className="ds-comment-actions">{actions}</div>}
        {children && <div className="ds-comment-children">{children}</div>}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ 统计数值 */

export interface StatisticProps {
  /** 上方说明文字 */
  title?: ReactNode
  value: number | string
  /** 小数位；给了就按精度补零 */
  precision?: number
  prefix?: ReactNode
  suffix?: ReactNode
  /** 千分位分隔，默认开；编号类（如 T-1042）应关掉 */
  groupSeparator?: boolean
  tone?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
  size?: 'default' | 'lg'
  /** 数值下方的补充说明 */
  hint?: ReactNode
  /** 倒计时剩余秒数；给了就按 mm:ss 展示并每秒递减 */
  countDown?: number
  /** 倒计时归零时回调 */
  onCountDownEnd?: () => void
  className?: string
}

const STAT_TONE: Record<NonNullable<StatisticProps['tone']>, string> = {
  default: '',
  primary: 'is-primary',
  success: 'is-success',
  warning: 'is-warning',
  danger: 'is-danger',
}

/** 数据展示 · 统计数值：把「说明 + 数值 + 单位」排成一行，数字等宽右对齐 */
export function Statistic({
  title,
  value,
  precision,
  prefix,
  suffix,
  groupSeparator = true,
  tone = 'default',
  size = 'default',
  hint,
  countDown,
  onCountDownEnd,
  className,
}: StatisticProps) {
  const [remaining, setRemaining] = useState(countDown ?? 0)

  useEffect(() => {
    if (countDown === undefined) return
    setRemaining(countDown)
  }, [countDown])

  useEffect(() => {
    if (countDown === undefined) return
    if (remaining <= 0) {
      onCountDownEnd?.()
      return
    }
    const timer = window.setTimeout(() => setRemaining((prev) => prev - 1), 1000)
    return () => window.clearTimeout(timer)
    // onCountDownEnd 故意不进依赖：父组件每次渲染都会换新函数，进来会重启计时
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, countDown])

  const formatted =
    typeof value === 'number'
      ? (() => {
          const fixed = precision !== undefined ? value.toFixed(precision) : String(value)
          if (!groupSeparator) return fixed
          const [int, decimal] = fixed.split('.')
          const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
          return decimal === undefined ? grouped : `${grouped}.${decimal}`
        })()
      : value

  const displayValue =
    countDown !== undefined
      ? (() => {
          const total = Math.max(0, remaining)
          const hours = Math.floor(total / 3600)
          const minutes = Math.floor((total % 3600) / 60)
          const seconds = total % 60
          const mmss = `${pad2(minutes)}:${pad2(seconds)}`
          return hours > 0 ? `${pad2(hours)}:${mmss}` : mmss
        })()
      : formatted

  return (
    <div className={['ds-statistic', size === 'lg' ? 'is-lg' : '', className ?? ''].filter(Boolean).join(' ')}>
      {title && <span className="ds-statistic-title">{title}</span>}
      <span className={['ds-statistic-value', STAT_TONE[tone]].filter(Boolean).join(' ')}>
        {prefix && <span className="ds-statistic-affix">{prefix}</span>}
        <span className="ds-statistic-number">{displayValue}</span>
        {suffix && <span className="ds-statistic-affix">{suffix}</span>}
      </span>
      {hint && <span className="ds-statistic-hint">{hint}</span>}
    </div>
  )
}

/* -------------------------------------------------------------------- 列表 */

export interface ListItemData {
  key: string
  title: ReactNode
  /** 标题下的补充说明，通常一行 */
  description?: ReactNode
  /** 右侧信息，例如时间、状态标签 */
  extra?: ReactNode
  /** 左侧图标（走 <Icon name> 唯一来源） */
  icon?: string
  /** 左侧自定义内容，如头像；给了就不再渲染 icon */
  avatar?: ReactNode
  onClick?: () => void
}

/** 数据展示 · 列表：一行一条记录，标题 + 说明 + 右侧信息 */
export function List({
  data,
  size = 'default',
  divided = true,
  bordered = false,
  header,
  footer,
  empty,
  loading = false,
}: {
  data: ListItemData[]
  size?: 'default' | 'sm'
  divided?: boolean
  bordered?: boolean
  header?: ReactNode
  footer?: ReactNode
  /** 空态；默认不渲染任何内容，调用方给 Empty */
  empty?: ReactNode
  loading?: boolean
}) {
  const classes = [
    'ds-list',
    size === 'sm' ? 'is-sm' : '',
    divided ? 'is-divided' : '',
    bordered ? 'is-bordered' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      {header && <div className="ds-list-head">{header}</div>}
      {data.length === 0 && !loading ? (
        <div className="ds-list-empty">{empty}</div>
      ) : (
        <div className="ds-list-body">
          {data.map((item) => {
            const content = (
              <>
                {item.avatar ?? (item.icon ? (
                  <span className="ds-list-icon" aria-hidden="true">
                    <Icon name={item.icon} size={16} />
                  </span>
                ) : null)}
                <span className="ds-list-main">
                  <span className="ds-list-title">{item.title}</span>
                  {item.description && <span className="ds-list-desc">{item.description}</span>}
                </span>
                {item.extra && <span className="ds-list-extra">{item.extra}</span>}
              </>
            )
            return item.onClick ? (
              <button type="button" className="ds-list-item is-clickable" key={item.key} onClick={item.onClick}>
                {content}
              </button>
            ) : (
              <div className="ds-list-item" key={item.key}>
                {content}
              </div>
            )
          })}
        </div>
      )}
      {footer && <div className="ds-list-foot">{footer}</div>}
    </div>
  )
}

/* ------------------------------------------------------------------ 时间轴 */

export type TimelineTone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral'

export interface TimelineItemData {
  key: string
  title: ReactNode
  description?: ReactNode
  /** 右侧（label 模式为左侧）的时间文本 */
  time?: string
  /** label 模式下时间放左侧独立列 */
  tone?: TimelineTone
  /** 自定义节点图标；不给则画圆点 */
  icon?: string
}

/** 数据展示 · 时间轴：按时间倒序讲一件事的经过 */
export function Timeline({
  items,
  mode = 'left',
}: {
  items: TimelineItemData[]
  /** left：时间在内容右侧单列显示；label：时间独立成左侧一列，适合审批流 */
  mode?: 'left' | 'label'
}) {
  return (
    <ol className={`ds-timeline${mode === 'label' ? ' is-label' : ''}`}>
      {items.map((item, index) => (
        <li className="ds-timeline-item" key={item.key}>
          {mode === 'label' && <span className="ds-timeline-label">{item.time}</span>}
          <span className="ds-timeline-rail" aria-hidden="true">
            <span className={`ds-timeline-dot is-${item.tone ?? 'neutral'}`}>
              {item.icon ? <Icon name={item.icon} size={10} /> : null}
            </span>
            {index < items.length - 1 && <span className="ds-timeline-line" />}
          </span>
          <span className="ds-timeline-body">
            <span className="ds-timeline-head">
              <span className="ds-timeline-title">{item.title}</span>
              {mode === 'left' && item.time && <span className="ds-timeline-time">{item.time}</span>}
            </span>
            {item.description && <span className="ds-timeline-desc">{item.description}</span>}
          </span>
        </li>
      ))}
    </ol>
  )
}
