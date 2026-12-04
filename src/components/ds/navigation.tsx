import { cloneElement, isValidElement, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../../icons'
import Select from '../Select'
import { Button, ButtonGroup, type ButtonSize, type ButtonVariant } from './general'
import { useFixedPanel, type FloatingPlacement } from './floating'

/* ------------------------------------------------------------------- 菜单 */

export type MenuVariant = 'plain' | 'icon' | 'tree'

export interface MenuItem {
  key: string
  label: ReactNode
  /** 给了就渲染成 <a>（可用中键新开标签页）；不给则渲染 <button> */
  href?: string
  /** 一级目录前置图标，走 <Icon name> 唯一来源 */
  icon?: string
  /** 右侧计数 / 标记，如「10」「NEW」 */
  badge?: ReactNode
  /** 子项：给了就是可折叠的一级目录 */
  children?: MenuItem[]
  /** 分组小标题：不可选中、不参与键盘，仅用于切段 */
  group?: boolean
  disabled?: boolean
}

export interface MenuProps {
  items: MenuItem[]
  /** 当前选中的叶子节点 key */
  activeKey?: string
  onSelect?: (key: string, item: MenuItem) => void
  /** 受控展开的分组 key；不给则由组件自己管 */
  openKeys?: string[]
  defaultOpenKeys?: string[]
  onOpenChange?: (keys: string[]) => void
  /** plain：只有文字与箭头；icon：一级带图标；tree：图标 + 二级引导线 */
  variant?: MenuVariant
  /** vertical：侧栏竖排；horizontal：顶栏横排（只取一级项，不展开子级） */
  mode?: 'vertical' | 'horizontal'
  size?: 'default' | 'sm'
  ariaLabel?: string
  className?: string
}

/**
 * 导航 · 菜单：一级目录（可折叠）、二级目录、分组小标题与右侧计数一套收口。
 * 规范站 / 低代码平台 / 数据底座三套侧栏共用它，避免每个壳各写一套。
 */
export function Menu({
  items,
  activeKey,
  onSelect,
  openKeys,
  defaultOpenKeys,
  onOpenChange,
  variant = 'plain',
  mode = 'vertical',
  size = 'default',
  ariaLabel,
  className,
}: MenuProps) {
  const isControlled = openKeys !== undefined
  const [innerOpen, setInnerOpen] = useState<string[]>(defaultOpenKeys ?? [])
  const expanded = isControlled ? openKeys ?? [] : innerOpen

  const toggle = (key: string) => {
    const next = expanded.includes(key) ? expanded.filter((item) => item !== key) : [...expanded, key]
    if (!isControlled) setInnerOpen(next)
    onOpenChange?.(next)
  }

  const hasActiveChild = (item: MenuItem): boolean =>
    Boolean(item.children?.some((child) => child.key === activeKey || hasActiveChild(child)))

  const renderEntry = (item: MenuItem, level: 1 | 2) => {
    const classes = [
      'ds-menu-item',
      level === 1 ? 'is-l1' : 'is-l2',
      item.key === activeKey ? 'is-active' : '',
      item.disabled ? 'is-disabled' : '',
    ]
      .filter(Boolean)
      .join(' ')

    const body = (
      <>
        <span className="ds-menu-label">
          {variant !== 'plain' && item.icon && (
            <span className="ds-menu-icon" aria-hidden="true">
              <Icon name={item.icon} size={16} />
            </span>
          )}
          <span className="ds-menu-text">{item.label}</span>
        </span>
        {item.badge !== undefined && item.badge !== null && <span className="ds-menu-badge">{item.badge}</span>}
      </>
    )

    if (item.href && !item.disabled) {
      return (
        <a
          key={item.key}
          href={item.href}
          className={classes}
          aria-current={item.key === activeKey ? 'page' : undefined}
          onClick={() => onSelect?.(item.key, item)}
        >
          {body}
        </a>
      )
    }

    return (
      <button
        key={item.key}
        type="button"
        className={classes}
        disabled={item.disabled}
        aria-current={item.key === activeKey ? 'page' : undefined}
        onClick={() => onSelect?.(item.key, item)}
      >
        {body}
      </button>
    )
  }

  const renderNode = (item: MenuItem, level: 1 | 2): ReactNode => {
    if (item.group) {
      return (
        <div className="ds-menu-caption" key={item.key} role="presentation">
          {item.label}
        </div>
      )
    }

    // 横排只取一级项：顶栏放不下二级，需要二级就回到侧栏
    if (mode === 'horizontal') {
      return renderEntry({ ...item, badge: item.badge }, 1)
    }

    if (item.children?.length) {
      const isOpen = expanded.includes(item.key)
      const groupActive = hasActiveChild(item)
      const classes = [
        'ds-menu-item',
        'is-l1',
        isOpen ? 'is-expanded' : '',
        groupActive ? 'is-group-active' : '',
        item.disabled ? 'is-disabled' : '',
      ]
        .filter(Boolean)
        .join(' ')
      return (
        <div className="ds-menu-group" key={item.key}>
          <button
            type="button"
            className={classes}
            aria-expanded={isOpen}
            disabled={item.disabled}
            onClick={() => !item.disabled && toggle(item.key)}
          >
            <span className="ds-menu-label">
              {variant !== 'plain' && item.icon && (
                <span className="ds-menu-icon" aria-hidden="true">
                  <Icon name={item.icon} size={16} />
                </span>
              )}
              <span className="ds-menu-text">{item.label}</span>
            </span>
            <span className="ds-menu-chevron" aria-hidden="true">
              <Icon name="chevronRight" size={12} />
            </span>
          </button>
          {isOpen && (
            <div className="ds-menu-children">
              {item.children.map((child) => renderNode(child, 2))}
            </div>
          )}
        </div>
      )
    }

    return renderEntry(item, level)
  }

  return (
    <nav
      className={[
        'ds-menu',
        variant === 'icon' ? 'is-icon' : '',
        variant === 'tree' ? 'is-tree' : '',
        mode === 'horizontal' ? 'is-horizontal' : '',
        size === 'sm' ? 'is-sm' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={ariaLabel}
    >
      {items.map((item) => renderNode(item, 1))}
    </nav>
  )
}

/* ------------------------------------------------------------------ 锚点 */

export interface AnchorItem {
  key: string
  label: ReactNode
  /** 目标锚点 id（不含 #） */
  id: string
}

/**
 * 导航 · 锚点：跟随滚动高亮当前章节。
 * 用 IntersectionObserver 而不是 scroll + offsetTop 计算 —— 后者在嵌套滚动容器里
 * 每次滚动都要重算所有标题位置，页面一长就掉帧。
 */
export function Anchor({
  items,
  title,
  offsetTop = 80,
  getContainer,
  ariaLabel = '本页目录',
  className,
}: {
  items: AnchorItem[]
  /** 栏目标题，例如「本页目录」 */
  title?: ReactNode
  /** 章节进入视野的判定线（距容器顶部像素） */
  offsetTop?: number
  /** 滚动容器；不给则用视口 */
  getContainer?: () => HTMLElement | null
  ariaLabel?: string
  className?: string
}) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '')

  useEffect(() => {
    const container = getContainer?.() ?? null
    const targets = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (!targets.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { root: container, rootMargin: `-${offsetTop}px 0px -60% 0px`, threshold: 0 },
    )
    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [items, offsetTop, getContainer])

  return (
    <nav className={['ds-anchor', className ?? ''].filter(Boolean).join(' ')} aria-label={ariaLabel}>
      {title && <div className="ds-anchor-title">{title}</div>}
      <ul className="ds-anchor-list">
        {items.map((item) => (
          <li key={item.key}>
            <a
              href={`#${item.id}`}
              className={`ds-anchor-link${item.id === activeId ? ' is-active' : ''}`}
              aria-current={item.id === activeId ? 'location' : undefined}
              onClick={(event) => {
                event.preventDefault()
                const target = document.getElementById(item.id)
                const container = getContainer?.() ?? null
                if (container && target) {
                  // 只滚自己的容器：scrollIntoView 会连带把外层页面也滚走
                  const top =
                    target.getBoundingClientRect().top -
                    container.getBoundingClientRect().top +
                    container.scrollTop -
                    offsetTop
                  container.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
                } else {
                  target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                setActiveId(item.id)
              }}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/* ---------------------------------------------------------------- 面包屑 */

export interface BreadcrumbItem {
  label: ReactNode
  href?: string
  onClick?: () => void
}

/** 导航 · 面包屑；最后一项自动作为当前页 */
export function Breadcrumb({ items, separator = '/' }: { items: BreadcrumbItem[]; separator?: ReactNode }) {
  return (
    <nav className="ds-breadcrumb" aria-label="面包屑">
      {items.map((item, index) => {
        const isLast = index === items.length - 1
        return (
          <span key={index} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {index > 0 && (
              <span className="ds-breadcrumb-sep" aria-hidden="true">
                {separator}
              </span>
            )}
            {isLast || (!item.href && !item.onClick) ? (
              <span className={`ds-breadcrumb-item${isLast ? ' is-current' : ''}`} aria-current={isLast ? 'page' : undefined}>
                {item.label}
              </span>
            ) : item.href ? (
              <a className="ds-breadcrumb-item" href={item.href}>
                {item.label}
              </a>
            ) : (
              <span className="ds-breadcrumb-item is-link" role="button" tabIndex={0} onClick={item.onClick}>
                {item.label}
              </span>
            )}
          </span>
        )
      })}
    </nav>
  )
}

/* ---------------------------------------------------------------- 步骤条 */

export interface StepItem {
  title: ReactNode
  description?: ReactNode
  /**
   * 手动指定该节点状态；不传则按 current 推导。
   * error 用于「该环节办理失败/被驳回」。
   */
  status?: 'wait' | 'process' | 'finish' | 'error'
}

/** 导航 · 步骤条 */
export function Steps({
  items,
  current = 0,
  direction = 'horizontal',
  type = 'default',
}: {
  items: StepItem[]
  /** 当前进行中的步骤下标，0 起 */
  current?: number
  direction?: 'horizontal' | 'vertical'
  /** default：数字节点；dot：点状节点，用于轨迹与审批流这类只关心「走到哪」的场景 */
  type?: 'default' | 'dot'
}) {
  const isDot = type === 'dot'
  const resolveState = (item: StepItem, index: number) => {
    const status = item.status ?? (index < current ? 'finish' : index === current ? 'process' : 'wait')
    if (status === 'finish') return 'is-finish'
    if (status === 'process') return 'is-active'
    if (status === 'error') return 'is-error'
    return ''
  }

  return (
    <div
      className={`ds-steps${direction === 'vertical' ? ' is-vertical' : ''}${isDot ? ' is-dot' : ''}`}
    >
      {items.map((item, index) => {
        const state = resolveState(item, index)
        const isError = state === 'is-error'
        const isFinish = state === 'is-finish'
        return (
          <div key={index} style={{ display: 'contents' }}>
            <div
              className={`ds-step${state ? ` ${state}` : ''}`}
              aria-current={state === 'is-active' ? 'step' : undefined}
            >
              <span className="ds-step-dot" aria-hidden="true">
                {isDot ? null : isError ? <Icon name="warning" size={12} /> : isFinish ? <Icon name="check" size={12} /> : index + 1}
              </span>
              <span>
                {item.title}
                {item.description && (
                  <span style={{ display: 'block', color: 'var(--color-text-3)', fontWeight: 400 }}>
                    {item.description}
                  </span>
                )}
              </span>
            </div>
            {index < items.length - 1 && (
              <span className={`ds-step-line${isFinish ? ' is-finish' : ''}`} aria-hidden="true" />
            )}
          </div>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ 页签 */

export interface TabItem {
  key: string
  /** 文字标签；纯图标项可省略，此时必须给 ariaLabel */
  label?: ReactNode
  /** 图标名，走 <Icon name> 唯一来源 */
  icon?: string
  ariaLabel?: string
  badge?: ReactNode
  disabled?: boolean
}

export type TabsVariant = 'line' | 'card' | 'segment'

/** 导航 · 页签；滑块位移由 utils/tabsIndicator 统一量测驱动 */
export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  variant = 'line',
  size = 'md',
  vertical = false,
  ariaLabel,
}: {
  items: TabItem[]
  value?: string
  defaultValue?: string
  onChange?: (key: string) => void
  variant?: TabsVariant
  /** md：页面级页签；sm：面板内的行内小号页签 */
  size?: 'md' | 'sm'
  /** 竖排侧栏：左侧导航式的页签列 */
  vertical?: boolean
  ariaLabel?: string
}) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState(defaultValue ?? items[0]?.key ?? '')
  const current = isControlled ? value : inner

  const classes = [
    'tabs',
    variant === 'card' ? 'is-card' : variant === 'segment' ? 'is-segment' : '',
    size === 'sm' ? 'is-sm' : '',
    vertical ? 'is-vertical' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} role="tablist" aria-label={ariaLabel}>
      {items.map((item) => {
        const iconOnly = Boolean(item.icon) && item.label === undefined
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={current === item.key}
            aria-label={iconOnly ? item.ariaLabel : undefined}
            title={iconOnly ? item.ariaLabel : undefined}
            disabled={item.disabled}
            className={`tabs-item${current === item.key ? ' is-active' : ''}${iconOnly ? ' is-icon-only' : ''}`}
            onClick={() => {
              if (item.disabled) return
              if (!isControlled) setInner(item.key)
              onChange?.(item.key)
            }}
          >
            {item.icon && (
              <span className="tabs-icon">
                <Icon name={item.icon} size={16} />
              </span>
            )}
            {item.label !== undefined && item.label !== null && (
              <span className="tabs-label">{item.label}</span>
            )}
            {item.badge !== undefined && <span className="tabs-badge">{item.badge}</span>}
          </button>
        )
      })}
    </div>
  )
}

/* ---------------------------------------------------------------- 分页器 */

const DEFAULT_PAGE_SIZES = [10, 20, 50, 100]

/** 页码窗口：首尾常驻，中间保留当前页前后各两页，其余折叠成省略号 */
function pageList(current: number, count: number) {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1) as (number | string)[]
  let start = Math.max(2, current - 2)
  let end = Math.min(count - 1, current + 2)
  if (current <= 3) {
    start = 2
    end = 5
  }
  if (current >= count - 2) {
    start = count - 4
    end = count - 1
  }
  const items: (number | string)[] = [1]
  if (start > 2) items.push('prev-jump')
  for (let page = start; page <= end; page += 1) items.push(page)
  if (end < count - 1) items.push('next-jump')
  items.push(count)
  return items
}

export interface PaginationProps {
  total: number
  page: number
  pageSize: number
  onChange: (page: number) => void
  onPageSizeChange?: (size: number) => void
  showTotal?: boolean
  showSizeChanger?: boolean
  showJumper?: boolean
  simple?: boolean
  small?: boolean
  alignEnd?: boolean
  pageSizes?: number[]
}

/** 导航 · 分页器 */
export function Pagination({
  total,
  page,
  pageSize,
  onChange,
  onPageSizeChange,
  showTotal = false,
  showSizeChanger = false,
  showJumper = false,
  simple = false,
  small = false,
  alignEnd = false,
  pageSizes = DEFAULT_PAGE_SIZES,
}: PaginationProps) {
  const count = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(Math.max(1, page), count)
  const [jump, setJump] = useState('')

  const goTo = (next: number) => onChange(Math.min(count, Math.max(1, next)))

  const submitJump = () => {
    const next = Number(jump)
    if (!jump || Number.isNaN(next)) {
      setJump('')
      return
    }
    goTo(Math.trunc(next))
    setJump('')
  }

  return (
    <div className={`pg${small ? ' is-sm' : ''}${alignEnd ? ' is-end' : ''}`}>
      {showTotal && <span className="pg-total">共 {total.toLocaleString('en-US')} 条</span>}
      {showSizeChanger && (
        <span className="pg-size">
          <Select
            options={pageSizes.map((size) => ({ label: `${size} 条/页`, value: String(size) }))}
            value={String(pageSize)}
            onChange={(value) => onPageSizeChange?.(Number(value))}
            ariaLabel="每页条数"
          />
        </span>
      )}
      <div className="pg-items">
        <button
          type="button"
          className="pg-arrow"
          aria-label="上一页"
          disabled={current <= 1}
          onClick={() => goTo(current - 1)}
        >
          <Icon name="chevronLeft" size={14} />
        </button>
        {simple ? (
          <span className="pg-simple-text">
            <strong>{current}</strong> / {count}
          </span>
        ) : (
          pageList(current, count).map((item) =>
            typeof item === 'number' ? (
              <button
                type="button"
                key={item}
                className={`pg-item${item === current ? ' is-active' : ''}`}
                aria-current={item === current ? 'page' : undefined}
                onClick={() => goTo(item)}
              >
                {item}
              </button>
            ) : (
              <button
                type="button"
                key={item}
                className="pg-jump"
                aria-label={item === 'prev-jump' ? '向前 5 页' : '向后 5 页'}
                onClick={() => goTo(current + (item === 'prev-jump' ? -5 : 5))}
              >
                <span className="pg-jump-dots">
                  <Icon name="dots" size={16} />
                </span>
                <span className="pg-jump-arrow">
                  <Icon
                    name="doubleChevronRight"
                    size={16}
                    className={item === 'prev-jump' ? 'is-flip' : undefined}
                  />
                </span>
              </button>
            ),
          )
        )}
        <button
          type="button"
          className="pg-arrow"
          aria-label="下一页"
          disabled={current >= count}
          onClick={() => goTo(current + 1)}
        >
          <Icon name="chevronRight" size={14} />
        </button>
      </div>
      {showJumper && (
        <span className="pg-jumper">
          跳至
          <input
            className="pg-jump-input"
            value={jump}
            onChange={(event) => setJump(event.target.value.replace(/[^\d]/g, ''))}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submitJump()
            }}
            onBlur={submitJump}
            inputMode="numeric"
            aria-label="跳至页码"
          />
          页
        </span>
      )}
    </div>
  )
}


/* ---------------------------------------------------------------- 下拉菜单 */

export interface DropdownItem {
  key: string
  label?: ReactNode
  /** 图标名，走 <Icon name> 唯一来源 */
  icon?: string
  /** 右侧快捷键提示 */
  shortcut?: string
  disabled?: boolean
  /** 破坏性操作：文字转危险色 */
  danger?: boolean
  /** 分隔线；为 true 时忽略其余字段 */
  divider?: boolean
  onSelect?: () => void
}

export type DropdownPlacement = FloatingPlacement

interface DropdownPanelProps {
  items: DropdownItem[]
  placement: DropdownPlacement
  selectedKey?: string
  footer?: ReactNode
  ariaLabel: string
  /** 触发器元素：每次定位都重新读它的矩形，页面滚动时才跟得上 */
  anchorEl: HTMLElement
  onPick: (item: DropdownItem) => void
  onClose: () => void
}

/** 浮层本体：定位到 body，避免被表格 / 抽屉的 overflow 裁掉 */
function DropdownPanel({ items, placement, selectedKey, footer, ariaLabel, anchorEl, onPick, onClose }: DropdownPanelProps) {
  const { panelRef, position } = useFixedPanel(anchorEl, placement, onClose)
  const [activeIndex, setActiveIndex] = useState(-1)

  const selectable = items.map((item, index) => ({ item, index })).filter(({ item }) => !item.divider && !item.disabled)

  // 打开后把焦点交给面板，键盘的 ↓↑ / Home / End / Enter / Esc 才有落点
  useEffect(() => {
    panelRef.current?.focus()
  }, [panelRef])

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) onClose()
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [onClose])

  const move = (step: number) => {
    if (!selectable.length) return
    const at = selectable.findIndex(({ index }) => index === activeIndex)
    const next = at < 0 ? (step > 0 ? 0 : selectable.length - 1) : (at + step + selectable.length) % selectable.length
    setActiveIndex(selectable[next].index)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(selectable[0]?.index ?? -1)
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(selectable[selectable.length - 1]?.index ?? -1)
      return
    }
    if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault()
      onClose()
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      const hit = items[activeIndex]
      if (hit && !hit.divider && !hit.disabled) {
        event.preventDefault()
        onPick(hit)
      }
    }
  }

  const itemRole = selectedKey === undefined ? 'menuitem' : 'menuitemradio'
  // 整组都没图标时不占图标位，否则纯文字菜单左侧会空出一条无意义的留白
  const hasIcon = items.some((item) => Boolean(item.icon))

  return createPortal(
    <div
      ref={panelRef}
      className={`ds-dropdown-panel is-${placement}`}
      style={{ top: position.top, left: position.left }}
      role="menu"
      aria-label={ariaLabel}
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      {items.map((item, index) =>
        item.divider ? (
          <span key={item.key} className="ds-dropdown-divider" role="separator" />
        ) : (
          <button
            key={item.key}
            type="button"
            role={itemRole}
            aria-checked={selectedKey === undefined ? undefined : selectedKey === item.key}
            className={`ds-dropdown-item${item.danger ? ' is-danger' : ''}${activeIndex === index ? ' is-active' : ''}${
              selectedKey === item.key ? ' is-selected' : ''
            }`}
            disabled={item.disabled}
            aria-disabled={item.disabled || undefined}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => {
              if (item.disabled) return
              onPick(item)
            }}
          >
            {item.icon ? (
              <Icon name={item.icon} size={14} />
            ) : hasIcon ? (
              <span className="ds-dropdown-icon-space" aria-hidden="true" />
            ) : null}
            <span className="ds-dropdown-label">{item.label}</span>
            {item.shortcut && <span className="ds-dropdown-shortcut">{item.shortcut}</span>}
            {selectedKey === item.key && <Icon name="check" size={14} className="ds-dropdown-check" />}
          </button>
        ),
      )}
      {footer && <div className="ds-dropdown-footer">{footer}</div>}
    </div>,
    document.body,
  )
}

/** 导航 · 下拉菜单；点空白或 Esc 收起，支持键盘操作 */
export function Dropdown({
  children,
  items,
  trigger = 'click',
  placement = 'bottom-start',
  disabled = false,
  selectedKey,
  open,
  onOpenChange,
  footer,
  ariaLabel = '操作菜单',
}: {
  children: ReactNode
  items: DropdownItem[]
  trigger?: 'click' | 'hover'
  placement?: DropdownPlacement
  disabled?: boolean
  selectedKey?: string
  open?: boolean
  onOpenChange?: (next: boolean) => void
  footer?: ReactNode
  ariaLabel?: string
}) {
  const [innerOpen, setInnerOpen] = useState(false)
  const visible = !disabled && (open ?? innerOpen)
  const rootRef = useRef<HTMLSpanElement>(null)
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const hoverTimer = useRef<number | undefined>(undefined)

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setInnerOpen(next)
      onOpenChange?.(next)
    },
    [open, onOpenChange],
  )

  const openPanel = useCallback(() => {
    if (disabled) return
    if (!anchorEl) setAnchorEl(rootRef.current)
    setOpen(true)
  }, [disabled, anchorEl, setOpen])

  const closePanel = useCallback(() => {
    window.clearTimeout(hoverTimer.current)
    setOpen(false)
  }, [setOpen])

  const toggle = useCallback(() => {
    if (visible) closePanel()
    else openPanel()
  }, [visible, closePanel, openPanel])

  useEffect(() => () => window.clearTimeout(hoverTimer.current), [])

  // 受控打开（open 由外部给）时没有走过 openPanel，这里补上触发器引用
  useEffect(() => {
    if (visible && !anchorEl && rootRef.current) setAnchorEl(rootRef.current)
  }, [visible, anchorEl])

  useEffect(() => {
    if (!visible) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePanel()
        rootRef.current?.querySelector<HTMLElement>('button, a, [role="button"], [tabindex]')?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [visible, closePanel])

  // 触发器本身就该是可聚焦的控件：把 aria 与事件挂到子元素上，避免出现「按钮套按钮」
  const child = isValidElement(children) ? children : null
  const isDomElement = child ? typeof child.type === 'string' : false
  const childProps = (child?.props ?? {}) as {
    onClick?: (event: React.MouseEvent) => void
    onKeyDown?: (event: React.KeyboardEvent) => void
  }

  const merged = isDomElement
    ? {
        role: 'button',
        tabIndex: disabled ? -1 : 0,
        'aria-disabled': disabled || undefined,
      }
    : {}

  const handlers = {
    'aria-haspopup': 'menu' as const,
    'aria-expanded': visible,
    ...merged,
    onClick: trigger === 'click'
      ? (event: React.MouseEvent) => {
          childProps.onClick?.(event)
          if (!event.defaultPrevented) toggle()
        }
      : childProps.onClick,
    onKeyDown: (event: React.KeyboardEvent) => {
      childProps.onKeyDown?.(event)
      if (event.defaultPrevented) return
      if (isDomElement && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault()
        toggle()
      }
      if (event.key === 'ArrowDown' && !visible) {
        event.preventDefault()
        openPanel()
      }
    },
  }

  const hoverProps =
    trigger === 'hover'
      ? {
          onMouseEnter: () => {
            window.clearTimeout(hoverTimer.current)
            openPanel()
          },
          onMouseLeave: () => {
            window.clearTimeout(hoverTimer.current)
            hoverTimer.current = window.setTimeout(closePanel, 120)
          },
        }
      : {}

  return (
    <span className={`ds-dropdown${disabled ? ' is-disabled' : ''}`} ref={rootRef} {...hoverProps}>
      <span className="ds-dropdown-trigger">
        {child ? cloneElement(child, handlers as Record<string, unknown>) : <span {...handlers}>{children}</span>}
      </span>
      {visible && anchorEl && (
        <DropdownPanel
          items={items}
          placement={placement}
          selectedKey={selectedKey}
          footer={footer}
          ariaLabel={ariaLabel}
          anchorEl={anchorEl}
          onPick={(item) => {
            item.onSelect?.()
            closePanel()
          }}
          onClose={closePanel}
        />
      )}
    </span>
  )
}

/** 导航 · 主操作 + 更多：左侧主按钮立即执行，右侧箭头展开菜单 */
export function DropdownButton({
  label,
  onClick,
  items,
  variant = 'primary',
  size,
  loading = false,
  disabled = false,
  menuLabel = '更多操作',
  trigger = 'click',
  placement = 'bottom-end',
  selectedKey,
  footer,
  ariaLabel,
}: {
  label: ReactNode
  onClick?: () => void
  items: DropdownItem[]
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  disabled?: boolean
  menuLabel?: string
  trigger?: 'click' | 'hover'
  placement?: DropdownPlacement
  selectedKey?: string
  footer?: ReactNode
  ariaLabel?: string
}) {
  return (
    <ButtonGroup className="ds-btn-split">
      <Button
        className="ds-split-main"
        variant={variant}
        size={size}
        loading={loading}
        disabled={disabled}
        onClick={onClick}
      >
        {label}
      </Button>
      <Dropdown
        items={items}
        trigger={trigger}
        placement={placement}
        disabled={disabled}
        selectedKey={selectedKey}
        footer={footer}
        ariaLabel={ariaLabel ?? menuLabel}
      >
        <Button
          className="ds-split-more"
          variant={variant}
          size={size}
          disabled={disabled}
          ariaLabel={menuLabel}
        >
          <Icon name="chevronDown" size={14} />
        </Button>
      </Dropdown>
    </ButtonGroup>
  )
}
