import * as React from 'react'
import type { ReactNode } from 'react'
import Icon from '../../icons'
import { Empty } from './status'
import { watchScrollEdges } from '../../utils/scrollEdges'

/* ---------------------------------------------------------------- 分页器 */

/** 数据展示 · 表格内嵌分页器（极简版，无总数切换） */
export function DataPager({
  total,
  page,
  pageSize,
  onChange,
}: {
  total: number
  page: number
  pageSize: number
  onChange: (next: number) => void
}) {
  const count = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(Math.max(1, page), count)
  const items = pagerItems(current, count)

  return (
    <div className="pg is-end ds-pager">
      <span className="pg-total">共 {total.toLocaleString('en-US')} 条</span>
      <div className="pg-items">
        <button
          type="button"
          className="pg-arrow"
          aria-label="上一页"
          disabled={current <= 1}
          onClick={() => onChange(current - 1)}
        >
          <Icon name="chevronLeft" size={14} />
        </button>
        {items.map((item) =>
          typeof item === 'number' ? (
            <button
              type="button"
              key={item}
              className={`pg-item${item === current ? ' is-active' : ''}`}
              aria-current={item === current ? 'page' : undefined}
              onClick={() => onChange(item)}
            >
              {item}
            </button>
          ) : (
            <button
              type="button"
              key={item}
              className="pg-jump"
              aria-label={item === 'prev' ? '向前 5 页' : '向后 5 页'}
              onClick={() => onChange(current + (item === 'prev' ? -5 : 5))}
            >
              <span className="pg-jump-dots">
                <Icon name="dots" size={16} />
              </span>
              <span className="pg-jump-arrow">
                <Icon name="doubleChevronRight" size={16} className={item === 'prev' ? 'is-flip' : undefined} />
              </span>
            </button>
          ),
        )}
        <button
          type="button"
          className="pg-arrow"
          aria-label="下一页"
          disabled={current >= count}
          onClick={() => onChange(current + 1)}
        >
          <Icon name="chevronRight" size={14} />
        </button>
      </div>
    </div>
  )
}

function pagerItems(current: number, count: number): Array<number | 'prev' | 'next'> {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1)
  if (current <= 4) return [1, 2, 3, 4, 5, 'next', count]
  if (current >= count - 3) return [1, 'prev', count - 4, count - 3, count - 2, count - 1, count]
  return [1, 'prev', current - 1, current, current + 1, 'next', count]
}

/* ------------------------------------------------------------------ 表格 */

export interface DataColumn<T> {
  key: string
  title: ReactNode
  render?: (row: T, index: number) => ReactNode
  width?: number | string
  align?: 'left' | 'right' | 'center'
  /**
   * 列语义，决定默认水平对齐（显式 `align` 优先，表头与单元格用同一套对齐）：
   * - `stat` 统计 / 计数 / 版本号等短数字 → 居中
   * - `check` 复选框、开关等勾选类 → 居中
   * - `number` 金额、数量等需要按位对齐的数值 → 右对齐
   * - `text` 文本 → 左对齐（默认）
   */
  kind?: 'text' | 'number' | 'stat' | 'check'
  /** 文本列默认截断省略，配合 title 显示全文；复合内容列设 false */
  ellipsis?: boolean
  maxWidth?: number
  className?: string
  /** 固定列；缺省时由 stickyFirst / stickyLast 推断，操作列不需逐个声明 */
  fixed?: 'left' | 'right'
  /** 单元格跨列：说明性表格里「多列同一口径」的行用得到（被跨过的列在本行跳过） */
  colSpan?: number | ((row: T) => number)
}

function renderPlain(value: unknown): ReactNode {
  if (value === null || value === undefined || value === '') return '—'
  return String(value)
}

/** 操作列识别：显式声明优先，其次按字段名或表头文案判断 */
function isActionColumn<T>(column: DataColumn<T>) {
  if (column.fixed) return column.fixed === 'right'
  if (column.key === 'actions') return true
  return typeof column.title === 'string' && column.title.trim() === '操作'
}

/** 数据展示 · 数据表格 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  pageSize = 10,
  stickyFirst = true,
  stickyLast = 'auto',
  empty,
  minWidth,
  className,
  caption,
  onRowClick,
  rowClassName,
  wrapRef,
  keepHeader,
  pager = true,
  tableClassName,
  footer,
  loading = false,
  expandable,
}: {
  columns: Array<DataColumn<T>>
  rows: T[]
  rowKey: (row: T) => string
  pageSize?: number
  /** 是否渲染底部翻页器；文档类静态表格可关掉 */
  pager?: boolean
  stickyFirst?: boolean
  /** 末列固定：true 全固定 / false 不固定 / auto（默认）只在末列是操作列时固定 */
  stickyLast?: boolean | 'auto'
  empty?: ReactNode
  minWidth?: number
  className?: string
  caption?: ReactNode
  onRowClick?: (row: T) => void
  rowClassName?: (row: T) => string
  wrapRef?: React.Ref<HTMLDivElement>
  /** 无数据时仍渲染表头（管理弹窗的空表需要给出列结构） */
  keepHeader?: boolean
  /** 附加到 <table> 上的类名（全边框 / 无边框 / 斑马纹 / 固定表头等变体） */
  tableClassName?: string
  /** 表格容器内的自定义页脚（自备分页器时用） */
  footer?: ReactNode
  /** 表体加载遮罩 */
  loading?: boolean
  /** 展开行：给了就在每行右侧（点击行首箭头）展开一块自定义内容 */
  expandable?: { render: (row: T) => ReactNode }
}) {
  const [page, setPage] = React.useState(1)
  const wrapLocalRef = React.useRef<HTMLDivElement | null>(null)
  const total = rows.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(page, pageCount)

  React.useEffect(() => {
    setPage(1)
  }, [total, pageSize])

  // 固定列的投影只在真正可横向滚动且未到两端时显示
  React.useEffect(() => {
    const el = wrapLocalRef.current
    if (!el) return
    return watchScrollEdges(el)
  }, [rows.length])

  const start = (current - 1) * pageSize
  const visible = rows.slice(start, start + pageSize)

  const [expandedRowKeys, setExpandedRowKeys] = React.useState<string[]>([])
  const toggleExpand = (key: string) =>
    setExpandedRowKeys((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]))

  const cellAlign = (align?: DataColumn<T>['align']) =>
    align === 'right' ? ' is-right' : align === 'center' ? ' is-center' : ''

  /** 对齐推导：显式 align 优先，其次看列语义；表头与单元格共用同一结果 */
  const resolveAlign = (column: DataColumn<T>): DataColumn<T>['align'] => {
    if (column.align) return column.align
    if (column.kind === 'number') return 'right'
    if (column.kind === 'stat' || column.kind === 'check') return 'center'
    return 'left'
  }

  /** 空表但保留表头：管理弹窗里「还没有数据」也要能看出这张表有哪些列 */
  if (total === 0 && keepHeader) {
    return (
      <div className={`ds-table-wrap${className ? ` ${className}` : ''}`}>
        <table
          className={`ds-table${tableClassName ? ` ${tableClassName}` : ''}`}
          style={minWidth ? { minWidth } : undefined}
        >
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cellAlign(resolveAlign(column)).trim()}
                  style={column.width ? { width: column.width } : undefined}
                >
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          {empty ? (
            <tbody>
              <tr className="is-empty">
                <td colSpan={columns.length}>{empty}</td>
              </tr>
            </tbody>
          ) : null}
        </table>
      </div>
    )
  }

  if (total === 0) {
    return <>{empty ?? <Empty size="sm" title="暂无数据" />}</>
  }

  /** 固定列判定：显式 fixed 优先，其次首列默认贴左、末列按 stickyLast 口径贴右 */
  const fixedSide = (column: DataColumn<T>, index: number) => {
    if (column.fixed) return column.fixed
    if (stickyFirst && index === 0) return 'left' as const
    if (index === columns.length - 1) {
      if (stickyLast === true) return 'right' as const
      if (stickyLast === 'auto' && isActionColumn(column)) return 'right' as const
    }
    return null
  }

  const fixedClass = (column: DataColumn<T>, index: number) => {
    const side = fixedSide(column, index)
    return side === 'left' ? ' is-fixed-left' : side === 'right' ? ' is-fixed-right' : ''
  }

  /** 列样式只作用于数据单元格（td），表头一律沿用中台表头样式 */
  const cellClass = (column: DataColumn<T>) => (column.className ? ` ${column.className}` : '')

  /** 渲染一行单元格；带 colSpan 的列会吃掉后面若干列 */
  const renderRowCells = (row: T, rowIndex: number, rowId?: string) => {
    const cells: ReactNode[] = []
    let skip = 0
    columns.forEach((column, index) => {
      if (skip > 0) {
        skip -= 1
        return
      }
      const value = (row as Record<string, unknown>)[column.key]
      const content = column.render ? column.render(row, rowIndex) : renderPlain(value)
      const isText = !column.render || typeof content === 'string' || typeof content === 'number'
      const isActions = isActionColumn(column) && index === columns.length - 1
      const span =
        typeof column.colSpan === 'function'
          ? column.colSpan(row)
          : column.colSpan && column.colSpan > 1
            ? column.colSpan
            : 1
      if (span > 1) skip = span - 1
      cells.push(
        <td
          key={column.key}
          colSpan={span > 1 ? span : undefined}
          className={`${cellAlign(resolveAlign(column))}${fixedClass(column, index)}${cellClass(column)}`.trim()}
          style={column.width && span === 1 ? { width: column.width } : undefined}
        >
          {index === 0 && expandable && rowId ? (
            <>
              <button
                type="button"
                className="ds-table-expand-trigger"
                aria-expanded={expandedRowKeys.includes(rowId)}
                aria-label={expandedRowKeys.includes(rowId) ? '收起详情' : '展开详情'}
                onClick={(event) => {
                  event.stopPropagation()
                  toggleExpand(rowId)
                }}
              >
                <Icon name="chevronRight" size={12} />
              </button>
              {isActions ? (
                <span className="ds-cell-actions">{content}</span>
              ) : column.ellipsis !== false && isText ? (
                <span className="ds-cell-ellipsis" style={column.maxWidth ? { maxWidth: column.maxWidth } : undefined}>
                  {content}
                </span>
              ) : (
                content
              )}
            </>
          ) : isActions ? (
            <span className="ds-cell-actions">{content}</span>
          ) : column.ellipsis !== false && isText ? (
            <span className="ds-cell-ellipsis" style={column.maxWidth ? { maxWidth: column.maxWidth } : undefined}>
              {content}
            </span>
          ) : (
            content
          )}
        </td>,
      )
    })
    return cells
  }

  return (
    <>
      <div
        className={`ds-table-wrap${className ? ` ${className}` : ''}${loading ? ' ds-table-loading-wrap' : ''}`}
        ref={(node) => {
          wrapLocalRef.current = node
          if (typeof wrapRef === 'function') wrapRef(node)
          else if (wrapRef) (wrapRef as React.MutableRefObject<HTMLDivElement | null>).current = node
        }}
      >
        <table
          className={`ds-table is-mini${tableClassName ? ` ${tableClassName}` : ''}`}
          style={minWidth ? { minWidth } : undefined}
        >
          {caption}
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th
                  key={column.key}
                  className={`${cellAlign(resolveAlign(column))}${fixedClass(column, index)}`.trim()}
                  style={column.width ? { width: column.width } : undefined}
                >
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, rowIndex) => {
              const key = rowKey(row)
              return (
                <React.Fragment key={key}>
                  <tr
                    className={[
                      rowClassName ? rowClassName(row) : '',
                      expandable ? 'is-expandable' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                  >
                    {renderRowCells(row, start + rowIndex, key)}
                  </tr>
                  {expandable && expandedRowKeys.includes(key) && (
                    <tr className="ds-table-expanded">
                      <td colSpan={columns.length}>
                        <button
                          type="button"
                          className="ds-table-expand-toggle"
                          aria-expanded="true"
                          onClick={() => toggleExpand(key)}
                        >
                          收起
                        </button>
                        {expandable.render(row)}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              )
            })}
          </tbody>
        </table>
        {footer}
        {loading && (
          <div className="ds-table-loading" role="status">
            <span className="ds-table-spinner" aria-hidden="true" />
            加载中
          </div>
        )}
      </div>
      {/* 翻页器常显：即使只有 1 页也给出「共 N 条」与页码，保证所有表格口径一致 */}
      {pager && total > 0 && (
        <DataPager total={total} page={current} pageSize={pageSize} onChange={setPage} />
      )}
    </>
  )
}
