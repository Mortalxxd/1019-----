import type { TokenItem } from '../data/variables'
import CopyButton from './CopyButton'
import SpecTable from './SpecTable'

interface TokenTableProps {
  items: TokenItem[]
  valueLabel?: string
}

export default function TokenTable({ items, valueLabel = '变量值' }: TokenTableProps) {
  return (
    <SpecTable
      head={['变量名', '名称', valueLabel, '使用说明']}
      cellClass={['mono td-strong', undefined, undefined, 'td-muted']}
      rows={items.map((item) => ({
        key: item.token,
        cells: [
          item.token,
          item.name,
          <span className="token-value-cell" key="value">
            <span className="mono">{item.value}</span>
            <CopyButton value={item.value} compact />
          </span>,
          item.usage,
        ],
      }))}
    />
  )
}
