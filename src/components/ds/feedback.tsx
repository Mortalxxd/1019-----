import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from './general'
import type { ReactNode } from 'react'
import resultPrimary from '../../assets/result/result-primary.svg?raw'
import resultSuccess from '../../assets/result/result-success.svg?raw'
import resultWarning from '../../assets/result/result-warning.svg?raw'
import resultDanger from '../../assets/result/result-danger.svg?raw'
import CloseIcon from '../CloseIcon'
import StatusIcon from '../StatusIcon'
import type { StatusTone } from '../StatusIcon'

/** 点面板外部或按 Esc 收起，浮层类组件的共用行为 */
function useDismiss(active: boolean, onClose: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!active) return
    const onPointerDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [active, onClose, ref])
}

/* -------------------------------------------------------------------- 提示 */

/** 反馈 · 页面内提示 */
export function Alert({
  tone = 'primary',
  title,
  description,
  actions,
  closable = false,
  showIcon = true,
  onClose,
  children,
}: {
  tone?: StatusTone
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  closable?: boolean
  showIcon?: boolean
  onClose?: () => void
  children?: ReactNode
}) {
  const [closed, setClosed] = useState(false)
  if (closed) return null

  return (
    <div className={`alert is-${tone}`} role="alert">
      {showIcon && (
        <span className="alert-icon">
          <StatusIcon tone={tone} />
        </span>
      )}
      <div className="alert-body">
        <p className="alert-title">{title}</p>
        {(description || children) && <p className="alert-desc">{description ?? children}</p>}
      </div>
      {actions && <div className="alert-actions">{actions}</div>}
      {closable && (
        <button
          type="button"
          className="alert-close"
          aria-label="关闭提示"
          onClick={() => {
            setClosed(true)
            onClose?.()
          }}
        >
          <CloseIcon />
        </button>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ 结果页 */

/**
 * 结果页插画：设计稿专属图形，按状态各一套（assets/result/*.svg）。
 * 图形里只有 var(--illu-*) 语义变量，两套主题自动换色；四套共用同一构图，
 * 只换配色与徽标符号（对勾 / 感叹号 / 叉号 / i），保证四种状态并排时不打架。
 */
const RESULT_ILLUSTRATIONS = {
  primary: resultPrimary,
  success: resultSuccess,
  warning: resultWarning,
  danger: resultDanger,
} as const

/** 反馈 · 结果页 */
export function Result({
  status = 'primary',
  title,
  description,
  extra,
}: {
  status?: StatusTone
  title: ReactNode
  description?: ReactNode
  extra?: ReactNode
}) {
  return (
    <div className={`ds-result is-${status}`}>
      <span
        className="ds-result-graphic"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: RESULT_ILLUSTRATIONS[status] }}
      />
      <strong className="ds-result-title">{title}</strong>
      {description && <span className="ds-result-desc">{description}</span>}
      {extra && <div className="ds-result-extra">{extra}</div>}
    </div>
  )
}

/* ---------------------------------------------------------------- 气泡确认 */

/** 反馈 · 气泡确认；用于一次性破坏性操作，比整页弹窗轻 */
export function Popconfirm({
  title,
  description,
  confirmText = '确定',
  cancelText = '取消',
  onConfirm,
  children,
}: {
  title: string
  description?: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLSpanElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(open, close, rootRef)

  return (
    <span className="ds-popover" ref={rootRef}>
      <span
        role="button"
        tabIndex={0}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(event) => event.key === 'Enter' && setOpen((prev) => !prev)}
      >
        {children}
      </span>
      {open && (
        <div className="ds-popover-panel" role="dialog" aria-label={title}>
          <p className="ds-popover-title">{title}</p>
          {description && <div className="ds-popconfirm-body">{description}</div>}
          <div className="ds-popover-foot">
            <Button type="button" variant="tertiary" size="small" onClick={() => setOpen(false)}>
              {cancelText}
            </Button>
            <Button
              type="button"
              variant="primary" size="small"
              onClick={() => {
                setOpen(false)
                onConfirm()
              }}
            >
              {confirmText}
            </Button>
          </div>
        </div>
      )}
    </span>
  )
}
