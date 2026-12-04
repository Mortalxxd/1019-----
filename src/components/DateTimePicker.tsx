import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './ds'
import Icon from '../icons'
import { WEEKDAY_LABELS, buildMonthCells, clampLeft, pad2, parseISO, scrollColumnTo, shiftMonth, todayISO } from './dateShared'

export interface DateTimePickerProps {
  /** `YYYY-MM-DD HH:mm` */
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  ariaLabel?: string
  disabled?: boolean
  /** 分钟档位；同时决定分钟列的候选个数 */
  minuteStep?: number
  /** 禁用某些日期；返回 true 表示该日不可选 */
  disabledDate?: (iso: string) => boolean
}

const PANEL_WIDTH = 414
const PANEL_GAP = 6
const VIEWPORT_MARGIN = 8
const PANEL_ESTIMATED_HEIGHT = 356
const HOURS = Array.from({ length: 24 }, (_, index) => pad2(index))
/** 与 `.dtp-time` 的行高一致，用于把滚动位置换算成档位序号 */
const TIME_ROW_HEIGHT = 28

interface PanelPosition {
  left: number
  top?: number
  bottom?: number
}

interface Draft {
  date: string
  hour: string
  minute: string
}

function buildMinutes(step: number) {
  const safeStep = Math.max(1, Math.min(30, step))
  const slots: string[] = []
  for (let value = 0; value < 60; value += safeStep) slots.push(pad2(value))
  return slots
}

function parseDateTime(value: string | undefined) {
  const match = value ? /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(value) : null
  if (!match) return null
  return { date: `${match[1]}-${match[2]}-${match[3]}`, hour: match[4], minute: match[5] }
}

function nowDraft(minutes: string[]): Draft {
  const now = new Date()
  const hour = pad2(now.getHours())
  const target = now.getMinutes()
  /* 取不超过当前分钟的最近一档，避免「此刻」落到未来 */
  const minute = [...minutes].reverse().find((slot) => Number(slot) <= target) ?? minutes[0]
  return { date: todayISO(), hour, minute }
}

function formatDateTime(draft: Draft) {
  return `${draft.date} ${draft.hour}:${draft.minute}`
}

export default function DateTimePicker({
  value,
  defaultValue,
  onChange,
  placeholder = '请选择日期时间',
  ariaLabel,
  disabled = false,
  minuteStep = 5,
  disabledDate,
}: DateTimePickerProps) {
  const minutes = useMemo(() => buildMinutes(minuteStep), [minuteStep])
  const isControlled = value !== undefined
  const [innerValue, setInnerValue] = useState(defaultValue ?? '')
  const current = isControlled ? value : innerValue
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Draft | null>(() => parseDateTime(current) ?? nowDraft(minutes))
  const [position, setPosition] = useState<PanelPosition | null>(null)
  const [view, setView] = useState(() => {
    const base = parseISO(parseDateTime(current)?.date) ?? parseISO(todayISO())!
    return { year: base.year, month: base.month }
  })
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const hourListRef = useRef<HTMLDivElement>(null)
  const minuteListRef = useRef<HTMLDivElement>(null)
  /** 待滚动到的目标时间：打开面板、点「此刻」时才设置；用户自己点列表不设，避免列表跟着手跑 */
  const scrollTargetRef = useRef<Draft | null>(null)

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

  /*
   * 打开面板后把时 / 分两列滚到当前选中项，否则 24 小时列总是从 00 开始。
   * 点「此刻」同样走这里：`setDraft` 是异步的，必须等新值渲染完再量位置。
   */
  useLayoutEffect(() => {
    if (!open) {
      scrollTargetRef.current = null
      return
    }
    const target = scrollTargetRef.current
    if (!target || !position) return
    scrollColumnTo(hourListRef.current, HOURS, target.hour, TIME_ROW_HEIGHT)
    scrollColumnTo(minuteListRef.current, minutes, target.minute, TIME_ROW_HEIGHT)
    scrollTargetRef.current = null
  }, [open, position, draft, minutes])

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
    const next = parseDateTime(current) ?? nowDraft(minutes)
    scrollTargetRef.current = next
    setDraft(next)
    const base = parseISO(next.date)
    if (base) setView({ year: base.year, month: base.month })
    setOpen(true)
  }

  /** 「此刻」：日期、时、分一起换成当前值，日历与两列时间都要跟着聚焦过去 */
  const pickNow = () => {
    const next = nowDraft(minutes)
    scrollTargetRef.current = next
    setDraft(next)
    const base = parseISO(next.date)
    if (base) setView({ year: base.year, month: base.month })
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
        <span className={current ? 'sel-value dp-range-value' : 'sel-placeholder'}>{current || placeholder}</span>
        <span className="dp-trigger-icon" aria-hidden="true">
          <Icon name="calendar" size={14} />
        </span>
      </button>

      {open &&
        position &&
        draft &&
        createPortal(
          <div
            ref={panelRef}
            className="dp-panel dtp-panel"
            role="dialog"
            aria-label={ariaLabel ? `${ariaLabel}日期时间选择` : '日期时间选择'}
            style={{
              left: position.left,
              width: PANEL_WIDTH,
              top: position.top,
              bottom: position.bottom,
            }}
          >
            <div className="dtp-body">
              <div className="dtp-calendar">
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
                    if (cell.iso === draft.date) classes.push('is-selected')
                    if (cell.iso === today) classes.push('is-today')
                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        className={classes.join(' ')}
                        aria-label={`${cell.year} 年 ${cell.month + 1} 月 ${cell.day} 日${blocked ? '（不可选）' : ''}`}
                        aria-pressed={cell.iso === draft.date}
                        aria-disabled={blocked || undefined}
                        disabled={blocked}
                        onClick={() => setDraft({ ...draft, date: cell.iso })}
                      >
                        {cell.day}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="dtp-times">
                <div className="dtp-col">
                  <span className="dtp-col-title">时</span>
                  <div className="dtp-list" ref={hourListRef} role="listbox" aria-label="小时">
                    {HOURS.map((hour) => (
                      <button
                        key={hour}
                        type="button"
                        role="option"
                        aria-selected={draft.hour === hour}
                        className={`dtp-time${draft.hour === hour ? ' is-active' : ''}`}
                        onClick={() => setDraft({ ...draft, hour })}
                      >
                        {hour}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="dtp-col">
                  <span className="dtp-col-title">分</span>
                  <div className="dtp-list" ref={minuteListRef} role="listbox" aria-label="分钟">
                    {minutes.map((minute) => (
                      <button
                        key={minute}
                        type="button"
                        role="option"
                        aria-selected={draft.minute === minute}
                        className={`dtp-time${draft.minute === minute ? ' is-active' : ''}`}
                        onClick={() => setDraft({ ...draft, minute })}
                      >
                        {minute}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="dp-foot is-range">
              <span className="dp-range-summary">{formatDateTime(draft)}</span>
              <div className="dp-foot-actions">
                <button type="button" className="dp-link" onClick={pickNow}>
                  此刻
                </button>
                <Button type="button" variant="tertiary" size="small" onClick={() => setOpen(false)}>
                  取消
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="small"
                  onClick={() => {
                    commit(formatDateTime(draft))
                    setOpen(false)
                  }}
                >
                  确定
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
