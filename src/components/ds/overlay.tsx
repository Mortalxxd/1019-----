import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Button } from './general'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import CloseIcon from '../CloseIcon'
import Icon from '../../icons'
import { useClosingTransition } from '../../utils/useClosingTransition'
import { Spinner } from './status'

/**
 * 浮层交互：Modal（居中弹窗）/ Drawer（侧边抽屉）
 *
 * 设计口径：
 * - 面板视觉完全复用既有 `.mdl` / `.drw-panel` 样式，**不重写**，保证规范站既有演示零变化；
 * - 本组件只负责「全屏层」：portal、遮罩、滚动锁定、焦点陷阱、ESC、遮罩点击、关闭动画、层级。
 * - 层级取 `--z-mask`（遮罩）与 `--z-modal`（面板）。
 */

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

/* ---------------------------------------------------------------- 滚动锁定 */
/* 多个浮层嵌套时只锁一次，全部关闭后恢复原值 */

let lockCount = 0
let originalOverflow = ''

function lockBodyScroll() {
  if (lockCount === 0) {
    originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }
  lockCount += 1
  return () => {
    lockCount = Math.max(0, lockCount - 1)
    if (lockCount === 0) document.body.style.overflow = originalOverflow
  }
}

/* ---------------------------------------------------------------- 共用壳层 */

interface OverlayShellProps {
  open: boolean
  afterClose?: () => void
  maskClosable: boolean
  keyboard: boolean
  layerClassName: string
  onRequestClose: () => void
  children: ReactNode
  labelledBy?: string
  ariaLabel?: string
}

function OverlayShell({
  open,
  afterClose,
  maskClosable,
  keyboard,
  layerClassName,
  onRequestClose,
  children,
  labelledBy,
  ariaLabel,
}: OverlayShellProps) {
  const [mounted, setMounted] = useState(open)
  const layerRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)

  const { closing, startClosing, cancelClosing } = useClosingTransition(() => {
    setMounted(false)
    afterClose?.()
  }, 240)

  useEffect(() => {
    if (open) {
      setMounted(true)
      cancelClosing()
    } else if (mounted) {
      startClosing()
    }
    // mounted 故意不进依赖：只在 open 变化时驱动进出动画
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (!mounted) return
    returnFocusRef.current = document.activeElement as HTMLElement | null
    const release = lockBodyScroll()
    const timer = window.setTimeout(() => {
      const panel = panelRef.current
      if (!panel) return
      const first = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
      ;(first ?? panel).focus()
    }, 0)
    return () => {
      window.clearTimeout(timer)
      release()
      returnFocusRef.current?.focus?.()
    }
  }, [mounted])

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Escape' && keyboard) {
        event.stopPropagation()
        onRequestClose()
        return
      }
      if (event.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return
      const nodes = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (node) => node.offsetParent !== null || node === document.activeElement,
      )
      if (nodes.length === 0) {
        event.preventDefault()
        panel.focus()
        return
      }
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    },
    [keyboard, onRequestClose],
  )

  if (!mounted) return null

  return createPortal(
    <div
      className={`ds-overlay-layer ${layerClassName}${closing ? ' is-closing' : ''}`}
      ref={layerRef}
      onKeyDown={handleKeyDown}
      onMouseDown={(event) => {
        // 遮罩是 layer 的子元素且铺满整层，点击不会落在 layer 自身上，
        // 因此用「不在面板内」作为判据，而不是 target === layer。
        if (!maskClosable) return
        if (panelRef.current?.contains(event.target as Node)) return
        onRequestClose()
      }}
    >
      <div className="ds-overlay-mask" aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={ariaLabel}
        tabIndex={-1}
        className="ds-overlay-panel"
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}

/* ------------------------------------------------------------------ Modal */

export interface ModalProps {
  open: boolean
  title?: ReactNode
  /** 标题下方说明，用于需要解释「为什么」的弹窗 */
  description?: ReactNode
  children?: ReactNode
  /** 固定副标题区（多用于弹窗内页签）：不随内容滚动 */
  subHeader?: ReactNode
  /** 底部操作区；显式传 null 表示不需要底部 */
  footer?: ReactNode | null
  /** 沿用既有口径：sm 400（确认）/ md 520 / lg 640 / xl 820（表单三档） */
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** 点遮罩关闭，默认 true */
  maskClosable?: boolean
  /** ESC 关闭，默认 true */
  keyboard?: boolean
  /** 右上角关闭按钮，默认 true */
  closable?: boolean
  /** 确认类按钮的加载态；加载中禁止关闭，避免半途中断 */
  loading?: boolean
  onClose: () => void
  afterClose?: () => void
  className?: string
  /** 无标题时给屏幕阅读器用的名称 */
  ariaLabel?: string
}

export function Modal({
  open,
  title,
  description,
  children,
  subHeader,
  footer,
  size = 'md',
  maskClosable = true,
  keyboard = true,
  closable = true,
  loading = false,
  onClose,
  afterClose,
  className,
  ariaLabel,
}: ModalProps) {
  const titleId = useId()
  const requestClose = () => {
    if (loading) return
    onClose()
  }

  return (
    <OverlayShell
      open={open}
      afterClose={afterClose}
      maskClosable={maskClosable}
      keyboard={keyboard}
      layerClassName="is-modal"
      onRequestClose={requestClose}
      labelledBy={title ? titleId : undefined}
      ariaLabel={title ? undefined : ariaLabel}
    >
      <div className={`mdl ds-modal-size-${size}${className ? ` ${className}` : ''}`}>
        {(title || closable) && (
          <div className="mdl-head">
            {title && (
              <h2 className="mdl-title" id={titleId}>
                {title}
              </h2>
            )}
            {closable && (
              <button type="button" className="mdl-close" aria-label="关闭" onClick={requestClose}>
                <CloseIcon />
              </button>
            )}
          </div>
        )}
        {subHeader && <div className="mdl-subhead">{subHeader}</div>}
        <div className="mdl-body">
          {description && <p className="mdl-desc">{description}</p>}
          {children}
        </div>
        {footer !== null && (
          <div className="mdl-foot">
            {footer ?? (
              <>
                <Button type="button" variant="tertiary" onClick={requestClose} disabled={loading}>
                  取消
                </Button>
                <Button type="button" variant="primary" disabled={loading}>
                  {loading && <Spinner size="sm" tone="inherit" label="" />}
                  确定
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </OverlayShell>
  )
}

/* ----------------------------------------------------------------- Drawer */

export interface DrawerProps {
  open: boolean
  title?: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode | null
  /** 默认 420；也可传 'sm'(320) / 'lg'(560) */
  width?: number | 'sm' | 'default' | 'lg'
  maskClosable?: boolean
  keyboard?: boolean
  closable?: boolean
  onClose: () => void
  afterClose?: () => void
  className?: string
  ariaLabel?: string
}

export function Drawer({
  open,
  title,
  description,
  children,
  footer,
  width = 'default',
  maskClosable = true,
  keyboard = true,
  closable = true,
  onClose,
  afterClose,
  className,
  ariaLabel,
}: DrawerProps) {
  const titleId = useId()
  const preset = typeof width === 'string' ? width : null
  const sizeClass = preset && preset !== 'default' ? ` is-${preset}` : ''

  return (
    <OverlayShell
      open={open}
      afterClose={afterClose}
      maskClosable={maskClosable}
      keyboard={keyboard}
      layerClassName="is-drawer"
      onRequestClose={onClose}
      labelledBy={title ? titleId : undefined}
      ariaLabel={title ? undefined : ariaLabel}
    >
      <div
        className={`drw-panel${sizeClass}${className ? ` ${className}` : ''}`}
        style={typeof width === 'number' ? { width } : undefined}
      >
        {(title || closable) && (
          <div className="drw-head">
            <div className="drw-head-text">
              {title && (
                <h2 className="drw-title" id={titleId}>
                  {title}
                </h2>
              )}
              {description && <p className="drw-desc">{description}</p>}
            </div>
            {closable && (
              <button type="button" className="drw-close" aria-label="关闭" onClick={onClose}>
                <CloseIcon />
              </button>
            )}
          </div>
        )}
        <div className="drw-body">{children}</div>
        {footer !== null && footer && <div className="drw-foot">{footer}</div>}
      </div>
    </OverlayShell>
  )
}

/** 抽屉里常用的「信息行」，避免每个页面重写 label/value 结构 */
export function DrawerField({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="drw-field">
      <span className="drw-label">{label}</span>
      {children}
    </div>
  )
}

/** 抽屉 / 弹窗内的小节标题 */
export function OverlaySection({
  title,
  extra,
  children,
}: {
  title: ReactNode
  extra?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="ds-overlay-section">
      <div className="ds-overlay-section-head">
        <h3 className="ds-overlay-section-title">{title}</h3>
        {extra}
      </div>
      {children}
    </section>
  )
}

/** 浮层里的紧凑提示行 */
export function OverlayHint({ icon = 'info', children }: { icon?: string; children: ReactNode }) {
  return (
    <p className="ds-overlay-hint">
      <Icon name={icon} size={14} />
      {children}
    </p>
  )
}
