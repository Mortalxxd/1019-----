import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Icon from './icons'
import CloseIcon from '../components/CloseIcon'

/** 开关已上收为中台公共组件，这里只做再导出，保持既有导入路径可用 */
export { Switch } from '../components/ds'

export function PageHead({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string
  title: string
  description: string
  actions?: ReactNode
}) {
  return (
    <header className="lc-page-head">
      <div className="lc-page-head-main">
        <div className="lc-eyebrow">{eyebrow}</div>
        <h1 className="lc-page-title">{title}</h1>
        <p className="lc-page-desc">{description}</p>
      </div>
      {actions && <div className="lc-page-actions">{actions}</div>}
    </header>
  )
}

export function IconButton({
  icon,
  label,
  onClick,
  disabled,
  active,
  danger,
}: {
  icon: string
  label: string
  onClick?: () => void
  disabled?: boolean
  active?: boolean
  danger?: boolean
}) {
  return (
    <button
      type="button"
      className={`lc-icon-btn${active ? ' is-active' : ''}${danger ? ' is-danger' : ''}`}
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      <Icon name={icon} />
    </button>
  )
}

export function SectionCard({
  title,
  description,
  extra,
  children,
  className = '',
}: {
  title?: string
  description?: string
  extra?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`lc-card ${className}`.trim()}>
      {(title || extra) && (
        <div className="lc-card-head">
          <div>
            {title && <h2 className="lc-card-title">{title}</h2>}
            {description && <p className="lc-card-desc">{description}</p>}
          </div>
          {extra && <div className="lc-card-extra">{extra}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

const STATUS_TONE: Record<string, string> = {
  已发布: 'is-green',
  已启用: 'is-green',
  可用: 'is-green',
  成功结束: 'is-green',
  设计中: 'is-blue',
  草稿: 'is-blue',
  运行中: 'is-blue',
  会签中: 'is-blue',
  进行中: 'is-blue',
  待发布: 'is-amber',
  待审批: 'is-amber',
  待处理: 'is-amber',
  待配置: 'is-amber',
  已回滚: 'is-red',
  停用: 'is-red',
}

export function StatusTag({ status, dot = true }: { status: string; dot?: boolean }) {
  const tone = STATUS_TONE[status] ?? 'is-blue'
  return (
    <span className={`tag is-light ${tone}`}>
      {dot && <span className="tag-dot" />}
      {status}
    </span>
  )
}

export function EmptyState({
  icon = 'search',
  illustration,
  title,
  description,
  action,
}: {
  icon?: string
  illustration?: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="lc-empty">
      {illustration ? (
        <span className="lc-empty-illustration">{illustration}</span>
      ) : (
        <span className="lc-empty-icon">
          <Icon name={icon} size={22} />
        </span>
      )}
      <strong>{title}</strong>
      <p>{description}</p>
      {action}
    </div>
  )
}

function Overlay({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return createPortal(
    <div
      className="lc-overlay"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="lc-overlay-mask" onClick={onClose} />
      {children}
    </div>,
    document.body,
  )
}

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  width = 'md',
}: {
  open: boolean
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  width?: 'sm' | 'md' | 'lg'
}) {
  if (!open) return null
  return (
    <Overlay onClose={onClose}>
      <div className={`mdl lc-modal is-${width}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="mdl-head">
          <h2 className="mdl-title">{title}</h2>
          <button type="button" className="mdl-close" onClick={onClose} aria-label="关闭弹窗">
            <CloseIcon />
          </button>
        </div>
        {description && <p className="mdl-desc lc-modal-desc">{description}</p>}
        <div className="mdl-body">{children}</div>
        {footer && <div className="mdl-foot lc-modal-foot">{footer}</div>}
      </div>
    </Overlay>
  )
}

export function Dialog({
  open,
  title,
  titleExtra,
  description,
  onClose,
  children,
  footer,
  width = 'md',
  className,
}: {
  open: boolean
  title: string
  titleExtra?: ReactNode
  description?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  width?: 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  className?: string
}) {
  if (!open) return null
  return (
    <Overlay onClose={onClose}>
      <div className={`lc-dialog is-${width}${className ? ` ${className}` : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="drw-head">
          <div className="drw-head-text">
            <div className="drw-title-row">
              <h2 className="drw-title">{title}</h2>
              {titleExtra}
            </div>
            {description && <p className="drw-desc">{description}</p>}
          </div>
          <button type="button" className="drw-close" onClick={onClose} aria-label="关闭弹窗">
            <CloseIcon />
          </button>
        </div>
        <div className="drw-body">{children}</div>
        {footer && <div className="drw-foot">{footer}</div>}
      </div>
    </Overlay>
  )
}

export function Labelled({
  label,
  required,
  hint,
  children,
  span,
}: {
  label: string
  required?: boolean
  hint?: string
  children: ReactNode
  span?: boolean
}) {
  return (
    <div className={`lc-field${span ? ' is-span-2' : ''}`}>
      <span className="lc-field-label">
        {label}
        {required && <i className="lc-required">*</i>}
      </span>
      {children}
      {hint && <span className="lc-field-hint">{hint}</span>}
    </div>
  )
}

export function ReadField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="lc-read-field">
      <span className="lc-read-label">{label}</span>
      <span className="lc-read-value">{children}</span>
    </div>
  )
}
