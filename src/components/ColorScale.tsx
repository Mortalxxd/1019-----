import type { ColorStep } from '../data/colors'
import { readableTextColor } from '../data/colors'
import SpecTable from './SpecTable'

interface ScaleSwatchProps {
  item: ColorStep
  badge?: string
}

export function ScaleSwatch({ item, badge }: ScaleSwatchProps) {
  const textColor = readableTextColor(item.hex)
  return (
    <div className="scale-item">
      <div className="scale-color" style={{ background: item.hex, color: textColor }}>
        <div className="scale-color-top">
          <span className="scale-index mono">{String(item.step).padStart(2, '0')}</span>
          {badge && <span className="scale-brand-badge">{badge}</span>}
        </div>
        <span className="scale-hex mono">{item.hex}</span>
      </div>
      <div className="scale-info">
        <span className="scale-name">{item.name}</span>
        <span className="scale-summary">{item.summary}</span>
      </div>
    </div>
  )
}

interface ColorScaleGridProps {
  items: ColorStep[]
  badgeStep?: number
  badgeText?: string
}

export function ColorScaleGrid({ items, badgeStep, badgeText }: ColorScaleGridProps) {
  return (
    <div className="scale-grid">
      {items.map((item) => (
        <ScaleSwatch
          item={item}
          key={item.step}
          badge={item.step === badgeStep ? badgeText : undefined}
        />
      ))}
    </div>
  )
}

export function ColorScaleTable({ items }: { items: ColorStep[] }) {
  return (
    <SpecTable
      head={['色阶', '颜色值', '语义用途', '推荐使用场景', '使用注意事项']}
      cellClass={['mono td-step', undefined, 'td-strong', undefined, 'td-muted']}
      rows={items.map((item) => ({
        key: String(item.step),
        cells: [
          String(item.step).padStart(2, '0'),
          <span className="table-color" key="hex">
            <span className="table-swatch" style={{ background: item.hex }} />
            <span className="mono">{item.hex}</span>
          </span>,
          item.usage,
          item.scenario,
          item.caution,
        ],
      }))}
    />
  )
}
