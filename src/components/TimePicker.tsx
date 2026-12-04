import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../icons'
import { Button } from './ds'
import { useFixedPanel } from './ds/floating'

export interface TimePickerProps {
  /** 单点时间，格式 `HH:mm` */
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  /** 分钟档位，默认 5 分钟一档 */
  minuteStep?: number
  /** 小时档位，默认 1 小时一档 */
  hourStep?: number
  /** 是否显示「秒」列；此时值格式为 `HH:mm:ss` */
  showSeconds?: boolean
  /** 秒档位，默认 1 秒一档 */
  secondStep?: number
  disabled?: boolean
  clearable?: boolean
  ariaLabel?: string
}

const PANEL_WIDTH = 220

const pad = (value: number) => String(value).padStart(2, '0')

const buildSlots = (total: number, step: number) => {
  const safeStep = Math.max(1, Math.floor(step))
  const out: string[] = []
  for (let value = 0; value < total; value += safeStep) out.push(pad(value))
  return out
}

const parseTime = (text: string | undefined): { hour: string; minute: string; second: string } | null => {
  if (!text) return null
  const hit = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/.exec(text.trim())
  if (!hit) return null
  const hour = Number(hit[1])
  const minute = Number(hit[2])
  const second = hit[3] ? Number(hit[3]) : 0
  if (hour > 23 || minute > 59 || second > 59) return null
  return { hour: pad(hour), minute: pad(minute), second: pad(second) }
}

/** 数据录入 · 时间选择：单点时间，时 / 分（可含秒）三列点选，确定后回填 */
export default function TimePicker({
  value,
  defaultValue,
  onChange,
  placeholder = '请选择时间',
  minuteStep = 5,
  hourStep = 1,
  showSeconds = false,
  secondStep = 1,
  disabled = false,
  clearable = false,
  ariaLabel,
}: TimePickerProps) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState<string>(defaultValue ?? '')
  const current = isControlled ? value ?? '' : inner

  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<{ hour: string; minute: string; second: string }>({
    hour: '08',
    minute: '00',
    second: '00',
  })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const hourListRef = useRef<HTMLDivElement>(null)
  const minuteListRef = useRef<HTMLDivElement>(null)
  const secondListRef = useRef<HTMLDivElement>(null)

  const hours = buildSlots(24, hourStep)
  const minutes = buildSlots(60, minuteStep)
  const seconds = buildSlots(60, secondStep)

  const close = () => setOpen(false)
  const { panelRef, position } = useFixedPanel(open ? triggerRef.current : null, 'bottom-start', close)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return
      close()
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [open, panelRef])

  // 打开面板时把已选档位滚到视野内，否则默认停在 00:00
  useEffect(() => {
    if (!open) return
    const scroll = (el: HTMLDivElement | null, list: string[], target: string) => {
      if (!el) return
      const index = list.indexOf(target)
      el.scrollTop = index > 1 ? index * 30 - 60 : 0
    }
    scroll(hourListRef.current, hours, draft.hour)
    scroll(minuteListRef.current, minutes, draft.minute)
    if (showSeconds) scroll(secondListRef.current, seconds, draft.second)
    // 只在首次打开时定位，之后用户自己滚
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const openPanel = () => {
    if (disabled) return
    const parsed = parseTime(current)
    setDraft(parsed ?? { hour: '08', minute: '00', second: '00' })
    setOpen(true)
  }

  const commit = (next: string) => {
    if (!isControlled) setInner(next)
    onChange?.(next)
    setOpen(false)
  }

  const parsedCurrent = parseTime(current)
  const display = parsedCurrent
    ? `${parsedCurrent.hour}:${parsedCurrent.minute}${showSeconds ? `:${parsedCurrent.second}` : ''}`
    : ''
  const draftText = `${draft.hour}:${draft.minute}${showSeconds ? `:${draft.second}` : ''}`

  return (
    <div className="sel-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`sel dp-trigger${open ? ' is-focus is-open' : ''}${disabled ? ' is-disabled' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => (open ? close() : openPanel())}
      >
        <span className={display ? 'sel-value' : 'sel-placeholder'}>{display || placeholder}</span>
        {clearable && display && !disabled ? (
          <span
            className="inp-clear"
            role="button"
            tabIndex={0}
            aria-label="清空时间"
            onClick={(event) => {
              event.stopPropagation()
              if (!isControlled) setInner('')
              onChange?.('')
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return
              event.stopPropagation()
              if (!isControlled) setInner('')
              onChange?.('')
            }}
          >
            <Icon name="x" size={14} strokeWidth={2.4} />
          </span>
        ) : (
          <span className="dp-trigger-icon" aria-hidden="true">
            <Icon name="clock" size={14} />
          </span>
        )}
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            className="trp-panel"
            role="dialog"
            aria-label={ariaLabel ? `${ariaLabel}时间选择` : '时间选择'}
            style={{ top: position.top, left: position.left, width: PANEL_WIDTH }}
          >
            <div className="trp-cols">
              <div className="trp-col">
                <span className="trp-col-title">时</span>
                <div className="trp-list" ref={hourListRef} role="listbox" aria-label="小时">
                  {hours.map((hour) => (
                    <button
                      key={`h-${hour}`}
                      type="button"
                      role="option"
                      aria-selected={draft.hour === hour}
                      className={`trp-time${draft.hour === hour ? ' is-active' : ''}`}
                      onClick={() => setDraft((prev) => ({ ...prev, hour }))}
                    >
                      {hour}
                    </button>
                  ))}
                </div>
              </div>
              <div className="trp-col">
                <span className="trp-col-title">分</span>
                <div className="trp-list" ref={minuteListRef} role="listbox" aria-label="分钟">
                  {minutes.map((minute) => (
                    <button
                      key={`m-${minute}`}
                      type="button"
                      role="option"
                      aria-selected={draft.minute === minute}
                      className={`trp-time${draft.minute === minute ? ' is-active' : ''}`}
                      onClick={() => setDraft((prev) => ({ ...prev, minute }))}
                    >
                      {minute}
                    </button>
                  ))}
                </div>
              </div>
              {showSeconds && (
                <div className="trp-col">
                  <span className="trp-col-title">秒</span>
                  <div className="trp-list" ref={secondListRef} role="listbox" aria-label="秒">
                    {seconds.map((second) => (
                      <button
                        key={`s-${second}`}
                        type="button"
                        role="option"
                        aria-selected={draft.second === second}
                        className={`trp-time${draft.second === second ? ' is-active' : ''}`}
                        onClick={() => setDraft((prev) => ({ ...prev, second }))}
                      >
                        {second}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="trp-foot">
              <span className="trp-summary">{draftText}</span>
              <div className="trp-foot-actions">
                <Button type="button" variant="tertiary" size="small" onClick={close}>
                  取消
                </Button>
                <Button type="button" variant="primary" size="small" onClick={() => commit(draftText)}>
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
