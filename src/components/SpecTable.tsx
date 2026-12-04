import type { ReactNode } from 'react'
import { DataTable, type DataColumn } from './ds'

interface SpecTableRow {
  key: string
  cells: ReactNode[]
}

interface SpecTableProps {
  head: ReactNode[]
  rows: SpecTableRow[]
  /** 每列数据单元格的附加类名（mono / td-strong / td-muted 等），与表头按序对应 */
  cellClass?: Array<string | undefined>
  minWidth?: number
}

/**
 * 规范站文档表格：统一走中台 DataTable，
 * 文档表格不翻页、不吸附首列，长文本按原样换行展示。
 */
export default function SpecTable({ head, rows, cellClass, minWidth }: SpecTableProps) {
  const columns: Array<DataColumn<SpecTableRow>> = head.map((title, index) => ({
    key: String(index),
    title,
    ellipsis: false,
    className: cellClass?.[index],
    render: (row) => row.cells[index] ?? null,
  }))

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(row) => row.key}
      pageSize={Math.max(rows.length, 1)}
      stickyFirst={false}
      pager={false}
      className="spec-doc-table"
      minWidth={minWidth}
    />
  )
}
