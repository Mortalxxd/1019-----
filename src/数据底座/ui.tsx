import type { ReactNode } from 'react'
import * as React from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import emptyState from '../assets/data-workbench/empty-state.svg'
import Icon from '../icons'
import {
  Dialog,
  EmptyState,
  Labelled,
  Modal,
  ReadField,
  SectionCard,
  StatusTag,
  Switch,
} from '../低代码平台/ui'

export { Dialog, EmptyState, Labelled, Modal, ReadField, SectionCard, StatusTag, Switch }

/** 数据底座状态标签：沿用中台 .tag 语义色，未登记的状态回落到中性标签 */
const STATUS_TONE: Record<string, string> = {
  已连通: 'is-green',
  已发布: 'is-green',
  已启用: 'is-green',
  成功: 'is-green',
  通过: 'is-green',
  已上线: 'is-green',
  待测试: 'is-amber',
  待发布: 'is-amber',
  待试算: 'is-amber',
  部分成功: 'is-amber',
  已停用: 'is-amber',
  测试失败: 'is-red',
  失败: 'is-red',
  已回滚: 'is-red',
  草稿: 'is-blue',
  设计中: 'is-blue',
}

export function DataStatusTag({ status, dot = true }: { status: string; dot?: boolean }) {
  const tone = STATUS_TONE[status]
  if (!tone) {
    return <span className="tag">{status}</span>
  }
  return (
    <span className={`tag is-light ${tone}`}>
      {dot && <span className="tag-dot" />}
      {status}
    </span>
  )
}

export function DataPageHead({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <header className="db-page-head">
      <div className="db-page-head-main">
        <h1 className="db-page-title">{title}</h1>
        {description && <p className="db-page-desc">{description}</p>}
      </div>
      {actions && <div className="db-page-actions">{actions}</div>}
    </header>
  )
}

export function DataStatCard({
  label,
  value,
  sub,
  to,
  warning,
  icon,
}: {
  label: string
  value: string
  sub: string
  to: string
  warning?: boolean
  icon?: ReactNode
}) {
  return (
    <Link to={to} className="dsc db-stat">
      <span className="dsc-head">
        <span className="dsc-label">{label}</span>
        {icon && <span className="db-stat-icon" aria-hidden="true">{icon}</span>}
      </span>
      <span className={`dsc-value${warning ? ' is-warning' : ''}`}>{value}</span>
      <span className="dsc-sub">{sub}</span>
    </Link>
  )
}

export function DataToolbar({ children }: { children: ReactNode }) {
  return <div className="db-toolbar">{children}</div>
}

export function DataEmpty({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <EmptyState
      illustration={<img src={emptyState} alt="" />}
      title={title}
      description={description}
      action={action}
    />
  )
}

export function DataHint({ children }: { children: ReactNode }) {
  return <p className="db-hint"><Icon name="info" size={14} />{children}</p>
}

/* ---------------- 表格 / 分页器：已上收为中台公共组件 ---------------- */

export { DataTable, DataPager } from '../components/ds'
export type { DataColumn } from '../components/ds'

/* ---------------- 行操作菜单 ---------------- */
/**
 * 行操作菜单：浮层渲染到 body 并用 fixed 定位，
 * 避免被表格的 overflow 裁剪或被下一行数据的固定列遮挡。
 */
export function RowMenu({
  label,
  items,
}: {
  label: string
  items: Array<{ label: string; onSelect: () => void; danger?: boolean }>
}) {
  const [open, setOpen] = React.useState(false)
  const [pos, setPos] = React.useState<{ top: number; left: number } | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  const place = React.useCallback(() => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const menuWidth = 168
    const estimatedHeight = items.length * 36 + 12
    const left = Math.min(window.innerWidth - menuWidth - 8, Math.max(8, rect.right - menuWidth))
    const fitsBelow = rect.bottom + estimatedHeight + 8 < window.innerHeight
    const top = fitsBelow ? rect.bottom + 4 : Math.max(8, rect.top - estimatedHeight - 4)
    setPos({ top, left })
  }, [items.length])

  React.useEffect(() => {
    if (!open) return
    place()
    const close = () => setOpen(false)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, place])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="lc-menu-trigger"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation()
          setOpen((next) => !next)
        }}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <Icon name="more" />
      </button>
      {open && pos && createPortal(
        <div
          className="db-row-menu"
          role="menu"
          style={{ top: pos.top, left: pos.left }}
          onMouseDown={(event) => event.stopPropagation()}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              className={item.danger ? 'is-danger' : undefined}
              onClick={() => {
                setOpen(false)
                item.onSelect()
              }}
            >
              {item.label}
            </button>
          ))}
        </div>,
        document.body,
      )}
    </>
  )
}

