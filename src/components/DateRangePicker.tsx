import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './ds'
import Icon from '../icons'
import {
  WEEKDAY_LABELS,
  buildMonthCells,
  clampLeft,
  parseISO,
  resolvePresetValue,
  shiftMonth,
  todayISO,
} from './dateShared'

export interface DateRange {
  start: string
  end: string
}

export interface DateRangePreset {
  label: string
  start: string | (() => string)
  end: string | (() => string)
}

export interface DateRangePickerProps {
  value?: DateRange
  defaultValue?: DateRange
  onChange?: (value: DateRange) => void
  placeholder?: string
  ariaLabel?: string
  disabled?: boolean
  /** 禁用某些日期；返回 true 表示该日不可选 */
  disabledDate?: (iso: string) => boolean
  /** 面板上方的快捷区间，如近 7 天、本月 */
  presets?: DateRangePreset[]
}

const PANEL_WIDTH = 288
const PANEL_GAP = 6
const VIEWPORT_MARGIN = 8
const PANEL_ESTIMATED_HEIGHT = 396

interface PanelPosition {
  left: number
  top?: number
  bottom?: number
}

function isComplete(range: DateRange | null): boolean {
  return Boolean(range?.start && range?.end)
}

function formatRange(range: DateRange | null | undefined) {
  if (!range?.start || !range?.end) return ''
  return `${range.start} → ${range.end}`
}

export default function DateRangePicker({
  value,
  defaultValue,
  onChange,
  placeholder = '请选择日期区间',
  ariaLabel,
  disabled = false,
  disabledDate,
  presets,
}: DateRangePickerProps) {
  const isControlled = value !== undefined
  const [innerValue, setInnerValue] = useState<DateRange | null>(defaultValue ?? null)
  const current = isControlled ? value ?? null : innerValue
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<DateRange | null>(current)
  const [position, setPosition] = useState<PanelPosition | null>(null)
  const [view, setView] = useState(() => {
    const base = parseISO(current?.start) ?? parseISO(todayISO())!
    return { year: base.year, month: base.month }
  })
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const today = todayISO()

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom - PANEL_GAP - VIEWPORT_MARGIN
    const spaceAbove = rect.top - PANEL_GAP - VIEWPORT_MARGIN
    const openUp = spaceBelow < PANEL_ESTIMATED_HEIGHT && spaceAbove > spaceBelow
    setPosition({
      left: clampLeft(rect.left, PANEL_WIDTH, VIEWPORT_MARGIN),
      top: openUp ? undefined : rect.bottom + PANEL_GAP,
      bottom: openUp ? window.innerHeight - rect.top + PANEL_GAP : undefined,
    })
  }, [])

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null)
      return
    }
    updatePosition()
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    const closeOnOutside = (event: MouseEvent) => {
      const target = event.target as Node
      if (wrapRef.current?.contains(target) || panelRef.current?.contains(target)) return
      setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const realign = () => updatePosition()
    document.addEventListener('mousedown', closeOnOutside)
    document.addEventListener('keydown', closeOnEscape)
    window.addEventListener('scroll', realign, true)
    window.addEventListener('resize', realign)
    return () => {
      document.removeEventListener('mousedown', closeOnOutside)
      document.removeEventListener('keydown', closeOnEscape)
      window.removeEventListener('scroll', realign, true)
      window.removeEventListener('resize', realign)
    }
  }, [open, updatePosition])

  const commit = (next: DateRange) => {
    if (!isControlled) setInnerValue(next)
    onChange?.(next)
  }

  const openPanel = () => {
    if (disabled) return
    setDraft(current)
    const base = parseISO(current?.start) ?? parseISO(today)
    if (base) setView({ year: base.year, month: base.month })
    setOpen(true)
  }

  const togglePanel = () => {
    if (open) {
      setOpen(false)
      return
    }
    openPanel()
  }

  const moveMonth = (delta: number) => setView((prev) => shiftMonth(prev, delta))

  const cells = useMemo(() => buildMonthCells(view), [view])

  /** 第一次点选起点，第二次点选终点；区间已完整时再点则重新开始 */
  const pickDay = (iso: string) => {
    setDraft((prev) => {
      if (prev?.start && prev.end) return { start: iso, end: '' }
      if (!prev?.start) return { start: iso, end: '' }
      return iso < prev.start ? { start: iso, end: prev.start } : { start: prev.start, end: iso }
    })
  }

  const applyPreset = (preset: DateRangePreset) => {
    const next = { start: resolvePresetValue(preset.start), end: resolvePresetValue(preset.end) }
    const base = parseISO(next.start)
    if (base) setView({ year: base.year, month: base.month })
    setDraft(next)
  }

  const displayValue = formatRange(current)
  const complete = isComplete(draft)

  const triggerClasses = ['sel', 'dp-trigger']
  if (open) triggerClasses.push('is-focus', 'is-open')
  if (disabled) triggerClasses.push('is-disabled')

  return (
    <div className="sel-wrap" ref={wrapRef}>
      <button
        ref={triggerRef}
        type="button"
        className={triggerClasses.join(' ')}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={togglePanel}
      >
        <span className={displayValue ? 'sel-value dp-range-value' : 'sel-placeholder'}>
          {displayValue || placeholder}
        </span>
        <span className="dp-trigger-icon" aria-hidden="true">
          <Icon name="calendar" size={14} />
        </span>
      </button>

      {open &&
        position &&
        createPortal(
          <div
            ref={panelRef}
            className="dp-panel dp-panel-range"
            role="dialog"
            aria-label={ariaLabel ? `${ariaLabel}日期区间选择` : '日期区间选择'}
            style={{
              left: position.left,
              width: PANEL_WIDTH,
              top: position.top,
              bottom: position.bottom,
            }}
          >
            {presets?.length ? (
              <div className="dp-presets is-inline" role="group" aria-label="快捷区间">
                {presets.map((preset) => {
                  const start = resolvePresetValue(preset.start)
                  const end = resolvePresetValue(preset.end)
                  const active = draft?.start === start && draft?.end === end
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      className={`dp-preset${active ? ' is-selected' : ''}`}
                      aria-pressed={active}
                      onClick={() => applyPreset(preset)}
                    >
                      {preset.label}
                    </button>
                  )
                })}
              </div>
            ) : null}

            <div className="dp-body">
              <div className="dp-head">
                <button type="button" className="dp-nav" aria-label="上个月" onClick={() => moveMonth(-1)}>
                  <Icon name="chevronLeft" size={12} />
                </button>
                <div className="dp-title" aria-live="polite">
                  {view.year} 年 {view.month + 1} 月
                </div>
                <button type="button" className="dp-nav" aria-label="下个月" onClick={() => moveMonth(1)}>
                  <Icon name="chevronRight" size={12} />
                </button>
              </div>

              <div className="dp-week" aria-hidden="true">
                {WEEKDAY_LABELS.map((label) => (
                  <span key={label} className="dp-weekday">
                    {label}
                  </span>
                ))}
              </div>

              <div className="dp-grid is-range">
                {cells.map((cell) => {
                  const blocked = Boolean(disabledDate?.(cell.iso))
                  const classes = ['dp-day']
                  if (!cell.inMonth) classes.push('is-outside')
                  if (blocked) classes.push('is-disabled')
                  if (cell.iso === today) classes.push('is-today')
                  if (draft?.start && cell.iso === draft.start) classes.push('is-range-start')
                  if (draft?.end && cell.iso === draft.end) classes.push('is-range-end')
                  if (complete && cell.iso > draft!.start && cell.iso < draft!.end) classes.push('is-in-range')
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      className={classes.join(' ')}
                      aria-label={`${cell.year} 年 ${cell.month + 1} 月 ${cell.day} 日${blocked ? '（不可选）' : ''}`}
                      aria-pressed={cell.iso === draft?.start || cell.iso === draft?.end}
                      aria-disabled={blocked || undefined}
                      disabled={blocked}
                      onClick={() => pickDay(cell.iso)}
                    >
                      {cell.day}
                    </button>
                  )
                })}
              </div>

              <div className="dp-foot is-range">
                <span className={`dp-range-summary${complete ? '' : ' is-empty'}`}>
                  {complete ? formatRange(draft) : draft?.start ? `${draft.start} → 选择结束日` : '选择开始日'}
                </span>
                <div className="dp-foot-actions">
                  <Button type="button" variant="tertiary" size="small" onClick={() => setOpen(false)}>
                    取消
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="small"
                    disabled={!complete}
                    onClick={() => {
                      if (!draft?.start || !draft.end) return
                      commit(draft)
                      setOpen(false)
                    }}
                  >
                    确定
                  </Button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
