import { useEffect, useRef, type ReactNode } from 'react'
import { Empty as DsEmpty, Tag, type TagTone } from '../../components/ds'

export function PageHead({
  crumb,
  title,
  desc,
  actions,
}: {
  crumb?: string
  title: string
  desc?: ReactNode
  actions?: ReactNode
}) {
  return (
    <header className="dp-page-head">
      <div>
        {crumb ? <div className="dp-crumb">{crumb}</div> : null}
        <h1 className="dp-page-title">{title}</h1>
        {desc ? <div className="dp-page-desc">{desc}</div> : null}
      </div>
      {actions ? <div className="dp-page-actions">{actions}</div> : null}
    </header>
  )
}

export function Card({
  title,
  meta,
  extra,
  children,
  flush,
  className,
}: {
  title?: ReactNode
  meta?: ReactNode
  extra?: ReactNode
  children: ReactNode
  flush?: boolean
  className?: string
}) {
  return (
    <section className={`dp-card${className ? ` ${className}` : ''}`}>
      {title || extra ? (
        <div className="dp-card-head">
          <div className="dp-card-title">
            {title}
            {meta ? <small>{meta}</small> : null}
          </div>
          {extra ? <div className="dp-card-extra">{extra}</div> : null}
        </div>
      ) : null}
      <div className={`dp-card-body${flush ? ' is-flush' : ''}`}>{children}</div>
    </section>
  )
}

export function Note({
  tone = 'plain',
  children,
}: {
  tone?: 'plain' | 'info' | 'warn'
  children: ReactNode
}) {
  return <div className={`dp-note${tone === 'plain' ? '' : ` is-${tone}`}`}>{children}</div>
}

const TONE_BY_STATUS: Record<string, TagTone> = {
  已连通: 'green',
  已发布: 'green',
  已启用: 'green',
  运行中: 'green',
  成功: 'green',
  已接收: 'green',
  已确认: 'green',
  已关闭: 'green',
  有效: 'green',
  已核验: 'green',
  待测试: 'amber',
  待完善: 'amber',
  待核验: 'amber',
  草稿: 'amber',
  已暂停: 'amber',
  观察: 'amber',
  待处理: 'amber',
  处理中: 'blue',
  未检测: 'blue',
  未评估: 'orange',
  未启用: 'orange',
  连接失败: 'red',
  失败: 'red',
  已停用: 'red',
  不达标: 'red',
  未达标: 'red',
  已阻断: 'red',
  未绑定: 'red',
}

export function Status({ value, dot = true }: { value: string; dot?: boolean }) {
  const tone = TONE_BY_STATUS[value] ?? 'blue'
  return (
    <Tag tone={tone} variant="light" dot={dot}>
      {value}
    </Tag>
  )
}

export function Field({
  label,
  required,
  hint,
  full,
  children,
}: {
  label: ReactNode
  required?: boolean
  hint?: ReactNode
  full?: boolean
  children: ReactNode
}) {
  return (
    <div className={`dp-field${full ? ' is-full' : ''}`}>
      <span className="dp-field-label">
        {required ? <span className="is-required">*</span> : null}
        {label}
      </span>
      {children}
      {hint ? <span className="dp-field-hint">{hint}</span> : null}
    </div>
  )
}

export function KeyValue({ items }: { items: Array<[ReactNode, ReactNode]> }) {
  return (
    <dl className="dp-desc">
      {items.map(([key, value], index) => (
        <div key={index} style={{ display: 'contents' }}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * 弹窗内多页签面板：所有面板常驻并叠放在同一网格单元，
 * 高度恒等于最高页签；非活动面板 visibility:hidden（不占位错乱、不可聚焦）。
 */
export function TabPanels({
  active,
  panels,
}: {
  active: string
  panels: Array<{ key: string; node: ReactNode }>
}) {
  const refs = useRef<Record<string, HTMLDivElement | null>>({})

  useEffect(() => {
    const node = refs.current[active]
    if (node) node.scrollTop = 0
  }, [active])

  return (
    <div className="dp-tab-panels">
      {panels.map((panel) => {
        const isActive = panel.key === active
        return (
          <div
            key={panel.key}
            ref={(node) => {
              refs.current[panel.key] = node
            }}
            className={`dp-tab-panel${isActive ? ' is-active' : ''}`}
            aria-hidden={isActive ? undefined : true}
          >
            {panel.node}
          </div>
        )
      })}
    </div>
  )
}

export function Section({
  title,
  open,
  onToggle,
  children,
}: {
  title: ReactNode
  open: boolean
  onToggle: () => void
  children: ReactNode
}) {
  return (
    <div className="dp-section">
      <button type="button" className="dp-section-head" aria-expanded={open} onClick={onToggle}>
        <span>{open ? '▾' : '▸'}</span>
        <span>{title}</span>
      </button>
      {open ? <div className="dp-section-body">{children}</div> : null}
    </div>
  )
}

/**
 * 缺省页：统一用中台 `Empty`（带插图），不再自造一行灰字。
 * `text` 作标题，`description` 补充说明，`extra` 放按钮或链接。
 */
export function Empty({
  text,
  description,
  extra,
  size = 'sm',
}: {
  text: string
  description?: ReactNode
  extra?: ReactNode
  size?: 'sm' | 'default' | 'lg'
}) {
  return <DsEmpty size={size} title={text} description={description} extra={extra} className="dp-empty-state" />
}

/**
 * 表格模块留白：表头、行高、操作列样式全部由中台 DataTable 提供，
 * 这里只负责模块左右与底部的间距（0 / 20 / 20），保证各页表格对齐同一基线。
 */
export function TableBlock({ children }: { children: ReactNode }) {
  return <div className="dp-table-block">{children}</div>
}
