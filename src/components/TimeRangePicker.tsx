import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Button } from './ds'
import { createPortal } from 'react-dom'
import Icon from '../icons'
import { scrollColumnTo } from './dateShared'

export interface TimeRange {
  start: string
  end: string
}

export interface TimeRangePreset {
  label: string
  start: string
  end: string
}

export interface TimeRangePickerProps {
  value?: TimeRange
  defaultValue?: TimeRange
  onChange?: (value: TimeRange) => void
  placeholder?: string
  ariaLabel?: string
  /** 分钟档位，默认 30 分钟一档 */
  step?: number
  /** 快捷时段，默认「全天 / 上午 / 下午 / 夜间」 */
  presets?: TimeRangePreset[]
  disabled?: boolean
}

const buildSlots = (step: number): string[] => {
  const slots: string[] = []
  for (let minutes = 0; minutes < 24 * 60; minutes += step) {
    const hour = Math.floor(minutes / 60)
    const minute = minutes % 60
    slots.push(`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`)
  }
  return slots
}

const DEFAULT_PRESETS: TimeRangePreset[] = [
  { label: '全天', start: '00:00', end: '23:30' },
  { label: '上午', start: '08:00', end: '12:00' },
  { label: '下午', start: '13:00', end: '18:00' },
  { label: '夜间', start: '18:00', end: '22:00' },
]

const PANEL_WIDTH = 336
const PANEL_GAP = 6
const VIEWPORT_MARGIN = 8
const PANEL_ESTIMATED_HEIGHT = 300
/** 与 `.trp-time` 的行高一致；只用来算「目标上方留两行」的偏移 */
const TIME_ROW_HEIGHT = 28

interface PanelPosition {
  left: number
  top?: number
  bottom?: number
}

export default function TimeRangePicker({
  value,
  defaultValue,
  onChange,
  placeholder = '请选择时间段',
  ariaLabel,
  step = 30,
  presets = DEFAULT_PRESETS,
  disabled = false,
}: TimeRangePickerProps) {
  const isControlled = value !== undefined
  const [innerValue, setInnerValue] = useState<TimeRange | null>(defaultValue ?? null)
  const current = isControlled ? value ?? null : innerValue
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<TimeRange | null>(current)
  const slots = useMemo(() => buildSlots(step), [step])
  const [position, setPosition] = useState<PanelPosition | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const startListRef = useRef<HTMLDivElement>(null)
  const endListRef = useRef<HTMLDivElement>(null)
  /** 待滚动到的目标值：打开面板、点快捷项时才设置；用户自己点列表不设，避免列表跟着手跑 */
  const scrollTargetRef = useRef<TimeRange | null>(null)

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom - PANEL_GAP - VIEWPORT_MARGIN
    const spaceAbove = rect.top - PANEL_GAP - VIEWPORT_MARGIN
    const openUp = spaceBelow < PANEL_ESTIMATED_HEIGHT && spaceAbove > spaceBelow
    setPosition({
      left: Math.max(
        VIEWPORT_MARGIN,
        Math.min(rect.left, window.innerWidth - PANEL_WIDTH - VIEWPORT_MARGIN),
      ),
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

  /**
   * 打开面板 / 点快捷项后把起止两个档位同时滚进视窗。
   * 用 ref 传「待滚目标」而不是直接调滚动：setDraft 是异步的，必须等新值渲染完再量位置。
   */
  useLayoutEffect(() => {
    if (!open) {
      scrollTargetRef.current = null
      return
    }
    const target = scrollTargetRef.current
    if (!target || !position) return
    scrollColumnTo(startListRef.current, slots, target.start, TIME_ROW_HEIGHT)
    scrollColumnTo(endListRef.current, slots, target.end, TIME_ROW_HEIGHT)
    scrollTargetRef.current = null
  }, [open, position, draft, slots])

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

  const commit = (next: TimeRange) => {
    if (!isControlled) setInnerValue(next)
    onChange?.(next)
  }

  const openPanel = () => {
    const next =
      current?.start && current?.end ? current : { start: '08:00', end: '18:00' }
    scrollTargetRef.current = next
    setDraft(next)
    setOpen(true)
  }

  const togglePanel = () => {
    if (disabled) return
    if (open) {
      setOpen(false)
      return
    }
    openPanel()
  }

  const pickStart = (slot: string) => {
    setDraft((prev) => {
      const base = prev ?? { start: slot, end: '18:00' }
      if (slot < base.end) return { start: slot, end: base.end }
      const nextIndex = Math.min(slots.indexOf(slot) + 1, slots.length - 1)
      return { start: slot, end: slots[nextIndex] }
    })
  }

  const pickEnd = (slot: string) => {
    setDraft((prev) => {
      const base = prev ?? { start: '08:00', end: slot }
      if (slot > base.start) return { start: base.start, end: slot }
      const prevIndex = Math.max(slots.indexOf(slot) - 1, 0)
      return { start: slots[prevIndex], end: slot }
    })
  }

  const displayValue = current?.start && current?.end ? `${current.start} - ${current.end}` : ''

  return (
    <div className="sel-wrap" ref={wrapRef}>
      <button
        ref={triggerRef}
        type="button"
        className={`sel dp-trigger${open ? ' is-focus is-open' : ''}${disabled ? ' is-disabled' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={togglePanel}
      >
        <span className={displayValue ? 'sel-value' : 'sel-placeholder'}>{displayValue || placeholder}</span>
        <span className="dp-trigger-icon" aria-hidden="true">
          <Icon name="clock" size={14} />
        </span>
      </button>

      {open &&
        position &&
        draft &&
        createPortal(
          <div
            ref={panelRef}
            className="trp-panel"
            role="dialog"
            aria-label={ariaLabel ? `${ariaLabel}时间段选择` : '时间段选择'}
            style={{
              left: position.left,
              width: PANEL_WIDTH,
              top: position.top,
              bottom: position.bottom,
            }}
          >
            <div className="trp-presets">
              {presets.map((preset) => {
                const active = draft.start === preset.start && draft.end === preset.end
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className={`trp-preset${active ? ' is-selected' : ''}`}
                    aria-pressed={active}
                    onClick={() => {
                      scrollTargetRef.current = { start: preset.start, end: preset.end }
                      setDraft({ start: preset.start, end: preset.end })
                    }}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>

            <div className="trp-cols">
              <div className="trp-col">
                <span className="trp-col-title">开始时间</span>
                <div className="trp-list" ref={startListRef} role="listbox" aria-label="开始时间">
                  {slots.map((slot) => (
                    <button
                      key={`start-${slot}`}
                      type="button"
                      role="option"
                      aria-selected={draft.start === slot}
                      className={`trp-time${draft.start === slot ? ' is-active' : ''}`}
                      onClick={() => pickStart(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
              <div className="trp-col">
                <span className="trp-col-title">结束时间</span>
                <div className="trp-list" ref={endListRef} role="listbox" aria-label="结束时间">
                  {slots.map((slot) => (
                    <button
                      key={`end-${slot}`}
                      type="button"
                      role="option"
                      aria-selected={draft.end === slot}
                      className={`trp-time${draft.end === slot ? ' is-active' : ''}`}
                      onClick={() => pickEnd(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="trp-foot">
              <span className="trp-summary">
                {draft.start} - {draft.end}
              </span>
              <div className="trp-foot-actions">
                <Button type="button" variant="tertiary" size="small" onClick={() => setOpen(false)}>
                  取消
                </Button>
                <Button
                  type="button"
                  variant="primary" size="small"
                  onClick={() => {
                    commit(draft)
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
