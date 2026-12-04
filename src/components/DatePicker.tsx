import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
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

export interface DatePreset {
  label: string
  /** ISO 日期；给函数时每次渲染求值，适合「今天 / 近 7 天」这类相对日期 */
  value: string | (() => string)
}

export interface DatePickerProps {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  ariaLabel?: string
  disabled?: boolean
  /** 禁用某些日期；返回 true 表示该日不可选（不能选未来、只允许工作日） */
  disabledDate?: (iso: string) => boolean
  /** 面板左侧的快捷日期；不给时只在底部保留今天 / 清除 */
  presets?: DatePreset[]
}

const PANEL_WIDTH = 288
const PRESET_COLUMN_WIDTH = 88
const PANEL_GAP = 6
const VIEWPORT_MARGIN = 8
const PANEL_ESTIMATED_HEIGHT = 340

interface PanelPosition {
  left: number
  top?: number
  bottom?: number
}

export default function DatePicker({
  value,
  defaultValue,
  onChange,
  placeholder = '请选择日期',
  ariaLabel,
  disabled = false,
  disabledDate,
  presets,
}: DatePickerProps) {
  const isControlled = value !== undefined
  const [innerValue, setInnerValue] = useState(defaultValue ?? '')
  const current = isControlled ? value : innerValue
  const selected = parseISO(current)
  const [open, setOpen] = useState(false)
  const [view, setView] = useState(() => {
    const base = selected ?? parseISO(todayISO())!
    return { year: base.year, month: base.month }
  })
  const [position, setPosition] = useState<PanelPosition | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const today = todayISO()
  const hasPresets = Boolean(presets?.length)
  const panelWidth = hasPresets ? PANEL_WIDTH + PRESET_COLUMN_WIDTH + 8 : PANEL_WIDTH

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom - PANEL_GAP - VIEWPORT_MARGIN
    const spaceAbove = rect.top - PANEL_GAP - VIEWPORT_MARGIN
    const openUp = spaceBelow < PANEL_ESTIMATED_HEIGHT && spaceAbove > spaceBelow
    setPosition({
      left: clampLeft(rect.left, panelWidth, VIEWPORT_MARGIN),
      top: openUp ? undefined : rect.bottom + PANEL_GAP,
      bottom: openUp ? window.innerHeight - rect.top + PANEL_GAP : undefined,
    })
  }, [panelWidth])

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

  const commit = (next: string) => {
    if (!isControlled) setInnerValue(next)
    onChange?.(next)
  }

  const openPanel = () => {
    if (disabled) return
    const base = parseISO(current) ?? parseISO(today)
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

  const choose = (iso: string) => {
    commit(iso)
    setOpen(false)
  }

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
        <span className={current ? 'sel-value' : 'sel-placeholder'}>{current || placeholder}</span>
        <span className="dp-trigger-icon" aria-hidden="true">
          <Icon name="calendar" size={14} />
        </span>
      </button>

      {open &&
        position &&
        createPortal(
          <div
            ref={panelRef}
            className={`dp-panel${hasPresets ? ' is-with-presets' : ''}`}
            role="dialog"
            aria-label={ariaLabel ? `${ariaLabel}日期选择` : '日期选择'}
            style={{
              left: position.left,
              width: panelWidth,
              top: position.top,
              bottom: position.bottom,
            }}
          >
            {hasPresets ? (
              <div className="dp-presets" role="group" aria-label="快捷日期">
                {presets!.map((preset) => {
                  const iso = resolvePresetValue(preset.value)
                  const active = iso === current
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      className={`dp-preset${active ? ' is-selected' : ''}`}
                      aria-pressed={active}
                      onClick={() => {
                        const parsed = parseISO(iso)
                        if (parsed) setView({ year: parsed.year, month: parsed.month })
                        choose(iso)
                      }}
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

              <div className="dp-grid">
                {cells.map((cell) => {
                  const blocked = Boolean(disabledDate?.(cell.iso))
                  const classes = ['dp-day']
                  if (!cell.inMonth) classes.push('is-outside')
                  if (blocked) classes.push('is-disabled')
                  if (cell.iso === current) classes.push('is-selected')
                  if (cell.iso === today) classes.push('is-today')
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      className={classes.join(' ')}
                      aria-label={`${cell.year} 年 ${cell.month + 1} 月 ${cell.day} 日${blocked ? '（不可选）' : ''}`}
                      aria-pressed={cell.iso === current}
                      aria-current={cell.iso === today ? 'date' : undefined}
                      aria-disabled={blocked || undefined}
                      disabled={blocked}
                      onClick={() => choose(cell.iso)}
                    >
                      {cell.day}
                    </button>
                  )
                })}
              </div>

              <div className="dp-foot">
                <button type="button" className="dp-link" onClick={() => choose(today)}>
                  今天
                </button>
                <button
                  type="button"
                  className="dp-link"
                  onClick={() => {
                    commit('')
                    setOpen(false)
                  }}
                >
                  清除
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
