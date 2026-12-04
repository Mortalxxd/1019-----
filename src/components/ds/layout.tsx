import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import Icon from '../../icons'

/** 布局 · 分割线；带文案时复用 .ds-divider.is-with-text 家族，对齐走 is-left / is-right */
export function Divider({
  vertical = false,
  dashed = false,
  align = 'center',
  children,
}: {
  vertical?: boolean
  dashed?: boolean
  align?: 'center' | 'left' | 'right'
  children?: ReactNode
}) {
  if (vertical) return <span className="ds-divider-vertical" role="separator" aria-orientation="vertical" />

  const classes = [
    'ds-divider',
    dashed ? 'is-dashed' : '',
    children ? 'is-with-text' : '',
    children && align !== 'center' ? `is-${align}` : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} role="separator">
      {children && <span>{children}</span>}
    </div>
  )
}

export type SpaceSize = 'sm' | 'md' | 'lg'

const SPACE_GAP: Record<SpaceSize, number> = { sm: 8, md: 12, lg: 20 }

/** 布局 · 间距容器 */
export function Space({
  children,
  direction = 'horizontal',
  size = 'md',
  wrap = false,
  block = false,
  align,
  className,
}: {
  children?: ReactNode
  direction?: 'horizontal' | 'vertical'
  size?: SpaceSize
  wrap?: boolean
  block?: boolean
  align?: 'start' | 'center' | 'end' | 'baseline'
  className?: string
}) {
  const classes = [
    'ds-space',
    direction === 'vertical' ? 'is-vertical' : '',
    wrap ? 'is-wrap' : '',
    block ? 'is-block' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={classes}
      style={{
        gap: SPACE_GAP[size],
        alignItems:
          align === 'baseline'
            ? 'baseline'
            : align === 'start'
              ? 'flex-start'
              : align === 'end'
                ? 'flex-end'
                : undefined,
      }}
    >
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ 栅格 */

export type GutterSize = 'sm' | 'md' | 'lg'

const GUTTER_PX: Record<GutterSize, number> = { sm: 8, md: 16, lg: 24 }

export interface ColProps {
  /** 占几份，1–24；默认 24（独占一行） */
  span?: number
  /** 左侧空出几份 */
  offset?: number
  /** 各断点下的份数；断点取自栅格规范：sm ≥576 / md ≥768 / lg ≥992 / xl ≥1200 */
  xs?: number
  sm?: number
  md?: number
  lg?: number
  xl?: number
  className?: string
  children?: ReactNode
}

/** 布局 · 栅格列：24 份等分，列宽按容器自适应 */
export function Col({ span = 24, offset = 0, xs, sm, md, lg, xl, className, children }: ColProps) {
  const style = {
    '--ds-col-span': String(span),
    '--ds-col-offset': String(offset),
    ...(xs !== undefined ? { '--ds-col-span-xs': String(xs) } : {}),
    ...(sm !== undefined ? { '--ds-col-span-sm': String(sm) } : {}),
    ...(md !== undefined ? { '--ds-col-span-md': String(md) } : {}),
    ...(lg !== undefined ? { '--ds-col-span-lg': String(lg) } : {}),
    ...(xl !== undefined ? { '--ds-col-span-xl': String(xl) } : {}),
  } as CSSProperties

  return (
    <div className={['ds-col', className].filter(Boolean).join(' ')} style={style}>
      {children}
    </div>
  )
}

export interface RowProps {
  /** 列间隔：8 / 16 / 24 三档，也可直接给像素数 */
  gutter?: GutterSize | number
  /** 纵向对齐 */
  align?: 'start' | 'center' | 'end' | 'stretch'
  /** 横向分布 */
  justify?: 'start' | 'center' | 'end' | 'between'
  wrap?: boolean
  className?: string
  children?: ReactNode
}

/** 布局 · 栅格行：24 份栅格的容器，负责列间隔 */
export function Row({ gutter = 0, align, justify, wrap = true, className, children }: RowProps) {
  const px = typeof gutter === 'number' ? gutter : GUTTER_PX[gutter]
  const classes = [
    'ds-row',
    wrap ? '' : 'is-nowrap',
    align ? `is-align-${align}` : '',
    justify ? `is-justify-${justify}` : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} style={{ '--ds-row-gutter': `${px}px` } as CSSProperties}>
      {children}
    </div>
  )
}

/* -------------------------------------------------------------- 布局容器 */

/** 布局 · 外壳：横向（带侧栏）或纵向（顶栏 + 内容） */
export function Layout({
  children,
  hasSider = false,
  className,
}: {
  children?: ReactNode
  /** true 时横向排列，左侧放 <Sider> */
  hasSider?: boolean
  className?: string
}) {
  return (
    <div className={['ds-layout', hasSider ? 'is-horizontal' : '', className ?? ''].filter(Boolean).join(' ')}>
      {children}
    </div>
  )
}

export interface SiderProps {
  width?: number
  /** 收起后只留图标位的宽度 */
  collapsed?: boolean
  collapsedWidth?: number
  collapsible?: boolean
  onCollapse?: (collapsed: boolean) => void
  ariaLabel?: string
  className?: string
  children?: ReactNode
}

/** 布局 · 侧栏：固定宽度的一列，可收起 */
export function Sider({
  width = 220,
  collapsed = false,
  collapsedWidth = 56,
  collapsible = false,
  onCollapse,
  ariaLabel,
  className,
  children,
}: SiderProps) {
  return (
    <aside
      className={['ds-layout-sider', collapsed ? 'is-collapsed' : '', className ?? ''].filter(Boolean).join(' ')}
      style={{ width: collapsed ? collapsedWidth : width }}
      aria-label={ariaLabel}
    >
      {collapsible && (
        <button
          type="button"
          className="ds-layout-sider-toggle"
          aria-label={collapsed ? '展开侧栏' : '收起侧栏'}
          aria-expanded={!collapsed}
          onClick={() => onCollapse?.(!collapsed)}
        >
          <Icon name={collapsed ? 'chevrons-right' : 'chevrons-left'} size={14} />
        </button>
      )}
      {children}
    </aside>
  )
}

/* ---------------------------------------------------------------- 拖拽分栏 */

export interface ResizeBoxProps {
  /** 右侧面板初始宽度（px） */
  defaultWidth?: number
  /** 受控宽度 */
  width?: number
  /** 右栏最小宽度 */
  minWidth?: number
  maxWidth?: number
  onWidthChange?: (width: number) => void
  /** 左侧内容 */
  children?: ReactNode
  /** 右侧内容 */
  extra?: ReactNode
  className?: string
}

/** 布局 · 拖拽分栏：中间一条把手，左右各自滚动 */
export function ResizeBox({
  defaultWidth = 320,
  width,
  minWidth = 240,
  maxWidth = 560,
  onWidthChange,
  children,
  extra,
  className,
}: ResizeBoxProps) {
  const isControlled = width !== undefined
  const [inner, setInner] = useState(defaultWidth)
  const current = isControlled ? width ?? defaultWidth : inner
  const rootRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)

  const apply = (next: number) => {
    const clamped = Math.min(maxWidth, Math.max(minWidth, next))
    if (!isControlled) setInner(clamped)
    onWidthChange?.(clamped)
  }

  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      if (!draggingRef.current || !rootRef.current) return
      const rect = rootRef.current.getBoundingClientRect()
      apply(rect.right - event.clientX)
    }
    const stop = () => {
      if (!draggingRef.current) return
      draggingRef.current = false
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', stop)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', stop)
    }
  })

  return (
    <div className={['ds-resizebox', className ?? ''].filter(Boolean).join(' ')} ref={rootRef}>
      <div className="ds-resizebox-main">{children}</div>
      <span
        className="ds-resizebox-handle"
        role="separator"
        aria-orientation="vertical"
        aria-label="拖动调整右侧宽度"
        aria-valuenow={Math.round(current)}
        tabIndex={0}
        onMouseDown={() => {
          draggingRef.current = true
          document.body.style.cursor = 'col-resize'
          document.body.style.userSelect = 'none'
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') apply(current + 16)
          if (event.key === 'ArrowRight') apply(current - 16)
        }}
      >
        <span className="ds-resizebox-grip" aria-hidden="true" />
      </span>
      <div className="ds-resizebox-extra" style={{ width: current }}>
        {extra}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- 固钉 */

/**
 * 布局 · 固钉：元素滚到 `top` 之后钉在滚动容器顶部。
 * 走 `position: sticky` 而不是监听滚动改 left/top —— 后者在嵌套滚动容器里会抖，
 * 且每次滚动都要同步一次坐标。所以它必须放在滚动容器内部使用。
 */
export function Affix({
  top = 0,
  zIndex = 20,
  className,
  children,
}: {
  /** 钉住时距容器顶部多少像素 */
  top?: number
  zIndex?: number
  className?: string
  children?: ReactNode
}) {
  return (
    <div
      className={['ds-affix', className ?? ''].filter(Boolean).join(' ')}
      style={{ top, zIndex }}
    >
      {children}
    </div>
  )
}

/* ------------------------------------------------------------ 回到顶部 */

export interface BackTopProps {
  /** 滚动容器；不给则用 window */
  target?: () => HTMLElement | null
  /** 滚动超过多少像素才出现 */
  threshold?: number
  right?: number
  bottom?: number
  label?: string
}

/** 布局 · 回到顶部：滚动超过阈值后浮出，点击平滑回顶 */
export function BackTop({
  target,
  threshold = 320,
  right = 24,
  bottom = 24,
  label = '回到顶部',
}: BackTopProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const container: HTMLElement | Window = target?.() ?? window
    const readTop = () => (container === window ? window.scrollY : (container as HTMLElement).scrollTop)
    const onScroll = () => setVisible(readTop() > threshold)
    onScroll()
    container.addEventListener('scroll', onScroll, { passive: true })
    return () => container.removeEventListener('scroll', onScroll)
  }, [target, threshold])

  if (!visible) return null

  return (
    <button
      type="button"
      className="ds-backtop"
      style={{ right, bottom }}
      aria-label={label}
      onClick={() => {
        const container = target?.() ?? window
        if (container === window) window.scrollTo({ top: 0, behavior: 'smooth' })
        else (container as HTMLElement).scrollTo({ top: 0, behavior: 'smooth' })
      }}
    >
      <Icon name="arrow-up" size={16} />
    </button>
  )
}
