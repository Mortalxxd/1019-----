import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './general'
import type {
  ChangeEvent,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
  Ref,
} from 'react'
import Icon, { getIconMeta } from '../../icons'
import { Progress, Tree } from './display'
import type { TreeNodeData } from './display'
import { useFixedPanel } from './floating'

/* ------------------------------------------------------------------ 输入框 */

export interface InputProps {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** 失焦回调；属性面板常需要「填完再落库」 */
  onBlur?: () => void
  /** 聚焦回调；顶栏搜索这类需要「一聚焦就展开面板」的场景用 */
  onFocus?: () => void
  placeholder?: string
  /** number / date 等原生类型；数字仍以字符串进出，由调用方决定何时转 Number */
  type?: 'text' | 'number' | 'date' | 'time' | 'datetime-local' | 'password' | 'tel' | 'email'
  maxLength?: number
  min?: number | string
  max?: number | string
  /** 只读：仍可聚焦与复制，用于「字段标识」这类不可改的展示值 */
  readOnly?: boolean
  /** 行内编辑场景：挂载即聚焦 */
  autoFocus?: boolean
  onClick?: (event: ReactMouseEvent<HTMLInputElement>) => void
  onKeyDown?: (event: ReactKeyboardEvent<HTMLInputElement>) => void
  /** 关联原生 <datalist> 的建议列表 id（它本身不受样式控制，仅做输入建议） */
  list?: string
  /** 追加到根容器的类名（例如等宽 `.mono`） */
  className?: string
  size?: 'sm' | 'default' | 'lg'
  disabled?: boolean
  error?: boolean
  success?: boolean
  prefixIcon?: string
  prefixText?: string
  suffixText?: string
  clearable?: boolean
  ariaLabel?: string
  /** 需要外部聚焦（快捷键、命令面板）时传入 */
  inputRef?: Ref<HTMLInputElement>
}

/** 数据录入 · 单行输入 */
export function Input({
  value,
  defaultValue,
  onChange,
  onBlur,
  onFocus,
  placeholder,
  type = 'text',
  maxLength,
  min,
  max,
  list,
  readOnly = false,
  autoFocus = false,
  onClick,
  onKeyDown,
  className,
  size = 'default',
  disabled = false,
  error = false,
  success = false,
  prefixIcon,
  prefixText,
  suffixText,
  clearable = false,
  ariaLabel,
  inputRef,
}: InputProps) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState(defaultValue ?? '')
  const current = isControlled ? value : inner

  const update = (next: string) => {
    if (!isControlled) setInner(next)
    onChange?.(next)
  }

  const classes = [
    'inp',
    size === 'sm' ? 'is-sm' : size === 'lg' ? 'is-lg' : '',
    disabled ? 'is-disabled' : '',
    error ? 'is-error' : success ? 'is-success' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      {prefixIcon && (
        <span className="inp-affix" aria-hidden="true">
          <Icon name={prefixIcon} size={14} />
        </span>
      )}
      {prefixText && <span className="inp-affix">{prefixText}</span>}
      <input
        ref={inputRef}
        type={type}
        value={current}
        placeholder={placeholder}
        maxLength={maxLength}
        min={min}
        max={max}
        list={list}
        readOnly={readOnly}
        autoFocus={autoFocus}
        onClick={onClick}
        onKeyDown={onKeyDown}
        disabled={disabled}
        aria-label={ariaLabel ?? placeholder}
        onBlur={onBlur}
        onFocus={onFocus}
        onChange={(event: ChangeEvent<HTMLInputElement>) => update(event.target.value)}
      />
      {clearable && current && !disabled ? (
        <button type="button" className="inp-clear" onClick={() => update('')} aria-label="清空">
          <Icon name="x" size={14} strokeWidth={2.4} />
        </button>
      ) : null}
      {suffixText && <span className="inp-affix">{suffixText}</span>}
    </div>
  )
}

/* ---------------------------------------------------------------- 多行文本 */

/** 数据录入 · 多行文本；复用 .mdl-textarea，传 maxLength 时右下角显示字数 */
export function Textarea({
  value,
  defaultValue,
  onChange,
  onBlur,
  placeholder,
  rows = 3,
  maxLength,
  disabled = false,
  readOnly = false,
  error = false,
  ariaLabel,
  className,
}: {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onBlur?: () => void
  placeholder?: string
  rows?: number
  maxLength?: number
  disabled?: boolean
  readOnly?: boolean
  error?: boolean
  ariaLabel?: string
  className?: string
}) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState(defaultValue ?? '')
  const current = isControlled ? value : inner

  const update = (next: string) => {
    if (!isControlled) setInner(next)
    onChange?.(next)
  }

  return (
    <div className={`ds-textarea-wrap${className ? ` ${className}` : ''}`}>
      <textarea
        className={`mdl-textarea${error ? ' is-error' : ''}`}
        value={current}
        rows={rows}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        maxLength={maxLength}
        aria-label={ariaLabel ?? placeholder}
        aria-invalid={error || undefined}
        onBlur={onBlur}
        onChange={(event) => update(event.target.value)}
      />
      {maxLength !== undefined && (
        <span className="inp-count ds-textarea-count">
          {current.length} / {maxLength}
        </span>
      )}
    </div>
  )
}

/* -------------------------------------------------------------- 数字输入框 */

export interface InputNumberProps {
  /** null 表示空值（未填），不要用 NaN 或空串 */
  value: number | null
  onChange: (value: number | null) => void
  min?: number
  max?: number
  /** 步进，默认 1；小数步进请一起给 precision */
  step?: number
  /** 小数位数；不给则按 step 推断 */
  precision?: number
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  size?: 'sm' | 'default'
  /** 前缀，如单位「¥」 */
  prefix?: ReactNode
  /** 后缀，如「%」「秒」 */
  suffix?: ReactNode
  ariaLabel?: string
  className?: string
  onBlur?: () => void
}

const decimalsOf = (step: number) => {
  const text = String(step)
  return text.includes('.') ? text.split('.')[1].length : 0
}

/** 数据录入 · 数字输入框：带步进按钮，提交时按 min/max 与精度收敛 */
export function InputNumber({
  value,
  onChange,
  min,
  max,
  step = 1,
  precision,
  placeholder,
  disabled = false,
  readOnly = false,
  size = 'default',
  prefix,
  suffix,
  ariaLabel,
  className,
  onBlur,
}: InputNumberProps) {
  const digits = precision ?? decimalsOf(step)
  const [text, setText] = useState(value === null ? '' : String(value))

  useEffect(() => {
    setText(value === null ? '' : String(value))
  }, [value])

  const normalize = (input: number) => {
    const clamped = Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min ?? Number.NEGATIVE_INFINITY, input))
    return Number(clamped.toFixed(digits))
  }

  const commit = (raw: string) => {
    const trimmed = raw.trim()
    if (trimmed === '' || trimmed === '-') {
      setText('')
      onChange(null)
      return
    }
    const parsed = Number(trimmed)
    if (Number.isNaN(parsed)) {
      setText(value === null ? '' : String(value))
      return
    }
    const next = normalize(parsed)
    setText(String(next))
    onChange(next)
  }

  const nudge = (direction: 1 | -1) => {
    if (disabled || readOnly) return
    const base = value === null ? (min ?? 0) : value
    const next = normalize(base + step * direction)
    setText(String(next))
    onChange(next)
  }

  const atMin = value !== null && min !== undefined && value <= min
  const atMax = value !== null && max !== undefined && value >= max

  return (
    <div
      className={[
        'ds-num',
        size === 'sm' ? 'is-sm' : '',
        disabled ? 'is-disabled' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {prefix && <span className="ds-num-affix">{prefix}</span>}
      <input
        className="ds-num-input"
        value={text}
        inputMode="decimal"
        placeholder={placeholder}
        aria-label={ariaLabel}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(event) => {
          setText(event.target.value)
          /* 边输边更新可用的值，但不回写文本，避免打断输入过程 */
          const parsed = Number(event.target.value.trim())
          if (event.target.value.trim() !== '' && !Number.isNaN(parsed)) onChange(normalize(parsed))
        }}
        onBlur={(event) => {
          commit(event.target.value)
          onBlur?.()
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            commit((event.target as HTMLInputElement).value)
            return
          }
          if (event.key === 'ArrowUp') {
            event.preventDefault()
            nudge(1)
          } else if (event.key === 'ArrowDown') {
            event.preventDefault()
            nudge(-1)
          }
        }}
      />
      {suffix && <span className="ds-num-affix">{suffix}</span>}
      <span className="ds-num-steppers" aria-hidden={disabled}>
        <button
          type="button"
          className="ds-num-step"
          tabIndex={-1}
          aria-label="增加"
          disabled={disabled || readOnly || atMax}
          onClick={() => nudge(1)}
        >
          <Icon name="chevron-up" size={12} />
        </button>
        <button
          type="button"
          className="ds-num-step"
          tabIndex={-1}
          aria-label="减少"
          disabled={disabled || readOnly || atMin}
          onClick={() => nudge(-1)}
        >
          <Icon name="chevron-down" size={12} />
        </button>
      </span>
    </div>
  )
}

/* -------------------------------------------------------------------- 滑块 */

export interface SliderMark {
  value: number
  label: string
}

export interface SliderProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  /** 步进，默认 1；0.05 这类小数步进会自动按精度取值 */
  step?: number
  disabled?: boolean
  /** 右端显示当前值 */
  showValue?: boolean
  /** 当前值的显示格式，如 (v) => `${Math.round(v * 100)}%` */
  formatValue?: (value: number) => string
  /** 刻度说明，只用于标注，不改变可选值 */
  marks?: SliderMark[]
  ariaLabel?: string
  className?: string
}

/** 数据录入 · 滑块：单值拖动，键盘微调；原生 input[type=range] 的样式在各浏览器不一致，故自绘 */
export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  showValue = true,
  formatValue,
  marks,
  ariaLabel = '滑块',
  className,
}: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const digits = decimalsOf(step)
  const span = max - min || 1
  const percent = Math.min(100, Math.max(0, ((value - min) / span) * 100))
  const display = formatValue ? formatValue(value) : String(Number(value.toFixed(digits)))

  const snap = (raw: number) => {
    const stepped = Math.round((raw - min) / step) * step + min
    return Number(Math.min(max, Math.max(min, stepped)).toFixed(digits))
  }

  const readFromPointer = (event: { clientX: number }) => {
    const el = trackRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (!rect.width) return
    onChange(snap(min + ((event.clientX - rect.left) / rect.width) * span))
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    const big = step * 10
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') onChange(snap(value - step))
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') onChange(snap(value + step))
    else if (event.key === 'PageDown') onChange(snap(value - big))
    else if (event.key === 'PageUp') onChange(snap(value + big))
    else if (event.key === 'Home') onChange(min)
    else if (event.key === 'End') onChange(max)
    else return
    event.preventDefault()
  }

  return (
    <div className={['ds-slider', disabled ? 'is-disabled' : '', className ?? ''].filter(Boolean).join(' ')}>
      <div className="ds-slider-main">
        <div
          ref={trackRef}
          className="ds-slider-track"
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={ariaLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-disabled={disabled || undefined}
          onPointerDown={(event) => {
            if (disabled) return
            event.currentTarget.setPointerCapture(event.pointerId)
            readFromPointer(event)
          }}
          onPointerMove={(event) => {
            if (disabled || !event.currentTarget.hasPointerCapture(event.pointerId)) return
            readFromPointer(event)
          }}
          onKeyDown={onKeyDown}
        >
          <span className="ds-slider-rail" aria-hidden="true" />
          <span className="ds-slider-fill" style={{ width: `${percent}%` }} aria-hidden="true" />
          <span className="ds-slider-thumb" style={{ left: `${percent}%` }} aria-hidden="true" />
        </div>
        {showValue && <span className="ds-slider-value">{display}</span>}
      </div>
      {marks && marks.length > 0 && (
        <div className="ds-slider-marks" aria-hidden="true">
          {marks.map((mark) => (
            <span
              key={mark.value}
              className="ds-slider-mark"
              style={{ left: `${(((mark.value - min) / span) * 100).toFixed(2)}%` }}
            >
              {mark.label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------- 单选 */

export interface OptionItem {
  label: string
  value: string
  disabled?: boolean
  description?: string
}

/** 有真实文案时才渲染 label 文本；空字符串与 null 视为「裸控件」 */
function hasLabel(label: ReactNode): boolean {
  return label !== undefined && label !== null && label !== ''
}

/** 数据录入 · 单选按钮；`label` 可省略（表格内裸控件），此时必须给 `ariaLabel` */
export function Radio({
  label,
  checked,
  onChange,
  disabled = false,
  name,
  ariaLabel,
}: {
  label?: ReactNode
  checked: boolean
  onChange?: () => void
  disabled?: boolean
  name?: string
  ariaLabel?: string
}) {
  return (
    <label className={`ds-check-item${disabled ? ' is-disabled' : ''}`}>
      <input
        type="radio"
        name={name}
        className="ds-radio"
        checked={checked}
        disabled={disabled}
        aria-label={hasLabel(label) ? undefined : ariaLabel}
        onChange={() => onChange?.()}
      />
      {hasLabel(label) && <span>{label}</span>}
    </label>
  )
}

/** 数据录入 · 单选组 */
export function RadioGroup({
  options,
  value,
  defaultValue,
  onChange,
  direction = 'vertical',
  name = 'ds-radio-group',
}: {
  options: OptionItem[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  direction?: 'vertical' | 'horizontal'
  name?: string
}) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState(defaultValue ?? '')
  const current = isControlled ? value : inner

  return (
    <div className={direction === 'vertical' ? 'ds-check-group' : 'ds-check-row'}>
      {options.map((option) => (
        <Radio
          key={option.value}
          name={name}
          label={option.label}
          checked={current === option.value}
          disabled={option.disabled}
          onChange={() => {
            if (!isControlled) setInner(option.value)
            onChange?.(option.value)
          }}
        />
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------- 多选 */

/** 数据录入 · 复选按钮；`label` 可省略（表格内裸控件），此时必须给 `ariaLabel` */
export function Checkbox({
  label,
  checked,
  onChange,
  disabled = false,
  ariaLabel,
}: {
  label?: ReactNode
  checked: boolean
  onChange?: (next: boolean) => void
  disabled?: boolean
  ariaLabel?: string
}) {
  return (
    <label className={`ds-check-item${disabled ? ' is-disabled' : ''}`}>
      <input
        type="checkbox"
        className="ds-checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={hasLabel(label) ? undefined : ariaLabel}
        onChange={(event) => onChange?.(event.target.checked)}
      />
      {hasLabel(label) && <span>{label}</span>}
    </label>
  )
}

/** 数据录入 · 复选组 */
export function CheckboxGroup({
  options,
  value,
  defaultValue,
  onChange,
  direction = 'vertical',
}: {
  options: OptionItem[]
  value?: string[]
  defaultValue?: string[]
  onChange?: (value: string[]) => void
  direction?: 'vertical' | 'horizontal'
}) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState<string[]>(defaultValue ?? [])
  const current = isControlled ? value : inner

  const toggle = (key: string, next: boolean) => {
    const result = next ? [...current, key] : current.filter((item) => item !== key)
    if (!isControlled) setInner(result)
    onChange?.(result)
  }

  return (
    <div className={direction === 'vertical' ? 'ds-check-group' : 'ds-check-row'}>
      {options.map((option) => (
        <Checkbox
          key={option.value}
          label={option.label}
          checked={current.includes(option.value)}
          disabled={option.disabled}
          onChange={(next) => toggle(option.value, next)}
        />
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------- 开关 */

/** 数据录入 · 开关 */
export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  size = 'default',
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  disabled?: boolean
  size?: 'default' | 'sm'
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={`ds-switch${checked ? ' is-on' : ''}${size === 'sm' ? ' is-sm' : ''}`}
      onClick={() => !disabled && onChange(!checked)}
    >
      <span className="ds-switch-thumb" />
    </button>
  )
}

/* ---------------------------------------------------------------- 级联选择 */

export interface CascaderOption {
  value: string
  label: string
  disabled?: boolean
  children?: CascaderOption[]
}

function findPath(options: CascaderOption[], path: string[]): CascaderOption[] {
  const nodes: CascaderOption[] = []
  let level = options
  for (const key of path) {
    const hit = level.find((item) => item.value === key)
    if (!hit) break
    nodes.push(hit)
    level = hit.children ?? []
  }
  return nodes
}

function joinLabels(nodes: CascaderOption[]): string {
  return nodes.map((node) => node.label).join(' / ')
}

/** 数据录入 · 级联选择 */
export function Cascader({
  options,
  placeholder = '请选择',
  defaultValue,
  onChange,
}: {
  options: CascaderOption[]
  placeholder?: string
  defaultValue?: string[]
  onChange?: (path: string[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [path, setPath] = useState<string[]>(defaultValue ?? [])
  const [hoverPath, setHoverPath] = useState<string[]>(defaultValue ?? [])
  const rootRef = useRef<HTMLDivElement>(null)

  // 点空白处或按 Esc 收起，避免面板悬在页面上挡内容
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const columns = useMemo(() => {
    const result: CascaderOption[][] = [options]
    let level = options
    for (const key of hoverPath) {
      const hit = level.find((item) => item.value === key)
      if (!hit?.children?.length) break
      result.push(hit.children)
      level = hit.children
    }
    return result
  }, [options, hoverPath])

  const display = path.length ? joinLabels(findPath(options, path)) : ''

  return (
    <div className="ds-cascader" ref={rootRef}>
      <div className="inp" onClick={() => setOpen((prev) => !prev)} role="presentation">
        <input
          type="text"
          readOnly
          value={display}
          placeholder={placeholder}
          aria-label={placeholder}
          style={{ cursor: 'pointer' }}
        />
        <span className="inp-affix" aria-hidden="true">
          <Icon name="chevron-down" size={14} />
        </span>
      </div>
      {open && (
        <div className="ds-cascader-panel">
          {columns.map((column, depth) => (
            <div className="ds-cascader-col" key={depth}>
              {column.map((option) => {
                const isActive = hoverPath[depth] === option.value
                const hasChildren = Boolean(option.children?.length)
                return (
                  <div
                    key={option.value}
                    className={`ds-cascader-option${isActive ? ' is-active' : ''}${option.disabled ? ' is-disabled' : ''}`}
                    onMouseEnter={() => {
                      if (option.disabled) return
                      setHoverPath([...hoverPath.slice(0, depth), option.value])
                    }}
                    onClick={() => {
                      if (option.disabled || hasChildren) return
                      const next = [...hoverPath.slice(0, depth), option.value]
                      setPath(next)
                      setOpen(false)
                      onChange?.(next)
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <span>{option.label}</span>
                    {hasChildren && (
                      <span className="ds-cascader-arrow">
                        <Icon name="chevron-right" size={12} />
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- 自动补全 */

export interface AutoCompleteProps {
  value?: string
  defaultValue?: string
  /** 每次输入都会回调，业务据此做远端联想时用它 */
  onChange?: (value: string) => void
  /** 用户从候选里点选 / 回车确认时触发 */
  onSelect?: (value: string) => void
  options: string[]
  placeholder?: string
  size?: 'sm' | 'default' | 'lg'
  disabled?: boolean
  error?: boolean
  clearable?: boolean
  /** 未输入时是否列出全部候选（本地词典场景用，远端联想不要开） */
  showAllOnFocus?: boolean
  ariaLabel?: string
}

/** 数据录入 · 自动补全：输入即检索候选，仍允许落一个词典里没有的自定义值 */
export function AutoComplete({
  value,
  defaultValue,
  onChange,
  onSelect,
  options,
  placeholder = '请输入',
  size = 'default',
  disabled = false,
  error = false,
  clearable = false,
  showAllOnFocus = true,
  ariaLabel,
}: AutoCompleteProps) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState(defaultValue ?? '')
  const current = isControlled ? value : inner

  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [anchorWidth, setAnchorWidth] = useState<number>()
  const wrapRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const close = useCallback(() => {
    setOpen(false)
    setActiveIndex(-1)
  }, [])
  const { panelRef, position } = useFixedPanel(open ? wrapRef.current : null, 'bottom-start', close)

  // 候选面板与输入框同宽：不同宽会挡住旁边的字段，或者看着没对齐
  useLayoutEffect(() => {
    if (!open) return
    const width = wrapRef.current?.offsetWidth
    if (width) setAnchorWidth(width)
  }, [open])

  const query = current.trim().toLowerCase()
  const filtered = useMemo(() => {
    if (!query) return showAllOnFocus ? options : []
    return options.filter((option) => option.toLowerCase().includes(query))
  }, [options, query, showAllOnFocus])

  const visible = open ? filtered : []

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (wrapRef.current?.contains(target) || panelRef.current?.contains(target)) return
      close()
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [open, panelRef, close])

  const update = (next: string) => {
    if (!isControlled) setInner(next)
    onChange?.(next)
    setOpen(true)
    setActiveIndex(-1)
  }

  const pick = (option: string) => {
    if (!isControlled) setInner(option)
    onChange?.(option)
    onSelect?.(option)
    close()
    inputRef.current?.focus()
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!visible.length) return
      event.preventDefault()
      const delta = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((prev) => {
        const next = prev + delta
        if (next < 0) return visible.length - 1
        if (next >= visible.length) return 0
        return next
      })
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const hit = visible[activeIndex] ?? visible[0]
      if (hit !== undefined) pick(hit)
      else {
        onSelect?.(current)
        close()
      }
      return
    }
    if (event.key === 'Escape') close()
  }

  const classes = [
    'inp',
    size === 'sm' ? 'is-sm' : size === 'lg' ? 'is-lg' : '',
    disabled ? 'is-disabled' : '',
    error ? 'is-error' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="ds-autocomplete" ref={wrapRef}>
      <div className={classes}>
        <input
          ref={inputRef}
          type="text"
          value={current}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={ariaLabel ?? placeholder}
          aria-expanded={open}
          aria-autocomplete="list"
          onChange={(event: ChangeEvent<HTMLInputElement>) => update(event.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setOpen(filtered.length > 0)}
        />
        {clearable && current && !disabled ? (
          <button
            type="button"
            className="inp-clear"
            aria-label="清空"
            onClick={() => {
              update('')
              inputRef.current?.focus()
            }}
          >
            <Icon name="x" size={14} strokeWidth={2.4} />
          </button>
        ) : null}
      </div>

      {open &&
        visible.length > 0 &&
        createPortal(
          <div
            ref={panelRef}
            className="ds-autocomplete-panel"
            role="listbox"
            style={{ top: position.top, left: position.left, width: anchorWidth }}
          >
            {visible.map((option, index) => (
              <div
                key={option}
                role="option"
                aria-selected={index === activeIndex}
                className={`ds-autocomplete-option${index === activeIndex ? ' is-active' : ''}`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => pick(option)}
              >
                <span className="ds-autocomplete-text">{option}</span>
              </div>
            ))}
          </div>,
          document.body,
        )}
    </div>
  )
}

/* ------------------------------------------------------------------ 标签输入 */

export interface InputTagProps {
  value?: string[]
  defaultValue?: string[]
  onChange?: (tags: string[]) => void
  placeholder?: string
  /** 最多可填几个；到上限后输入框提示已满 */
  maxCount?: number
  disabled?: boolean
  error?: boolean
  ariaLabel?: string
}

/** 数据录入 · 标签输入：回车或逗号成词，退格删最后一个 */
export function InputTag({
  value,
  defaultValue,
  onChange,
  placeholder = '输入后回车',
  maxCount,
  disabled = false,
  error = false,
  ariaLabel,
}: InputTagProps) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState<string[]>(defaultValue ?? [])
  const current = isControlled ? value : inner
  const [draft, setDraft] = useState('')

  const commit = (next: string[]) => {
    if (!isControlled) setInner(next)
    onChange?.(next)
  }

  const addTag = (raw: string) => {
    const text = raw.trim()
    if (!text) return
    if (maxCount !== undefined && current.length >= maxCount) return
    if (current.includes(text)) {
      setDraft('')
      return
    }
    commit([...current, text])
    setDraft('')
  }

  const removeTag = (index: number) => {
    commit(current.filter((_, position) => position !== index))
  }

  const full = maxCount !== undefined && current.length >= maxCount

  return (
    <div className={`inp ds-inputtag${disabled ? ' is-disabled' : ''}${error ? ' is-error' : ''}`}>
      {current.map((tag, index) => (
        <span className="ds-inputtag-chip" key={`${tag}-${index}`}>
          <span className="ds-inputtag-text">{tag}</span>
          {!disabled && (
            <button
              type="button"
              className="ds-inputtag-remove"
              aria-label={`移除 ${tag}`}
              onClick={() => removeTag(index)}
            >
              <Icon name="x" size={9} />
            </button>
          )}
        </span>
      ))}
      <input
        type="text"
        value={draft}
        disabled={disabled || full}
        placeholder={full ? `最多 ${maxCount} 个` : current.length ? '' : placeholder}
        aria-label={ariaLabel ?? placeholder}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          const next = event.target.value
          // 中文输入法用逗号断词很常见，直接吃掉分隔符成词
          if (/[,，]$/.test(next)) addTag(next.slice(0, -1))
          else setDraft(next)
        }}
        onKeyDown={(event: ReactKeyboardEvent<HTMLInputElement>) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            addTag(draft)
            return
          }
          if (event.key === 'Backspace' && !draft && current.length) {
            removeTag(current.length - 1)
          }
        }}
        onBlur={() => addTag(draft)}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ 树选择 */

export interface TreeSelectProps {
  treeData: TreeNodeData[]
  value?: string
  onChange?: (key: string, node?: TreeNodeData) => void
  placeholder?: string
  /** 面板顶部的检索框；默认开 */
  searchable?: boolean
  defaultExpandAll?: boolean
  disabled?: boolean
  clearable?: boolean
  ariaLabel?: string
}

function findNode(nodes: TreeNodeData[], key: string): TreeNodeData | undefined {
  for (const node of nodes) {
    if (node.key === key) return node
    const hit = node.children ? findNode(node.children, key) : undefined
    if (hit) return hit
  }
  return undefined
}

/** 数据录入 · 树选择：下拉里是一棵树，选中后只回填一个节点 */
export function TreeSelect({
  treeData,
  value,
  onChange,
  placeholder = '请选择',
  searchable = true,
  defaultExpandAll = true,
  disabled = false,
  clearable = false,
}: TreeSelectProps) {
  const [open, setOpen] = useState(false)
  const [keyword, setKeyword] = useState('')
  const triggerRef = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => {
    setOpen(false)
    setKeyword('')
  }, [])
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
  }, [open, panelRef, close])

  // 检索时把命中的节点保留为「只有自己的浅树」，避免父节点被过滤后子节点一起消失
  const filteredData = useMemo(() => {
    const text = keyword.trim().toLowerCase()
    if (!text) return treeData
    const walk = (nodes: TreeNodeData[]): TreeNodeData[] =>
      nodes.flatMap((node) => {
        const hitSelf = String(node.label ?? '').toLowerCase().includes(text)
        const kids = node.children ? walk(node.children) : []
        if (!hitSelf && !kids.length) return []
        return [{ ...node, children: hitSelf ? node.children : kids }]
      })
    return walk(treeData)
  }, [treeData, keyword])

  const selectedNode = value ? findNode(treeData, value) : undefined
  const display = selectedNode ? String(selectedNode.label) : ''

  return (
    <div className="sel-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`sel dp-trigger${open ? ' is-focus is-open' : ''}${disabled ? ' is-disabled' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span className={display ? 'sel-value' : 'sel-placeholder'}>{display || placeholder}</span>
        {clearable && display && !disabled ? (
          <span
            className="inp-clear"
            role="button"
            tabIndex={0}
            aria-label="清空选择"
            onClick={(event) => {
              event.stopPropagation()
              onChange?.('', undefined)
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return
              event.stopPropagation()
              onChange?.('', undefined)
            }}
          >
            <Icon name="x" size={14} strokeWidth={2.4} />
          </span>
        ) : (
          <span className="dp-trigger-icon" aria-hidden="true">
            <Icon name="chevron-down" size={14} />
          </span>
        )}
      </button>

      {open &&
        createPortal(
          <div ref={panelRef} className="ds-treeselect-panel" style={{ top: position.top, left: position.left }}>
            {searchable && (
              <div className="ds-treeselect-search">
                <Input
                  size="sm"
                  value={keyword}
                  onChange={setKeyword}
                  placeholder="搜索节点"
                  prefixIcon="search"
                  clearable
                  ariaLabel="搜索节点"
                />
              </div>
            )}
            <div className="ds-treeselect-tree">
              {filteredData.length ? (
                <Tree
                  data={filteredData}
                  selected={value}
                  defaultExpandAll={defaultExpandAll || Boolean(keyword.trim())}
                  onSelect={(key) => {
                    onChange?.(key, findNode(treeData, key))
                    close()
                  }}
                />
              ) : (
                <div className="ds-treeselect-empty">没有匹配的节点</div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}

/* ------------------------------------------------------------------ 评分 */

export interface RateProps {
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  /** 星星总数，默认 5 */
  count?: number
  /** 允许半星 */
  allowHalf?: boolean
  disabled?: boolean
  /** 只读：能看不能改，仍可被读屏读到 */
  readOnly?: boolean
  /** 右侧显示「4.5 / 5」这类读数 */
  showText?: boolean
  ariaLabel?: string
}

/** 数据录入 · 评分：点星打分，可只读展示已有分值 */
export function Rate({
  value,
  defaultValue = 0,
  onChange,
  count = 5,
  allowHalf = false,
  disabled = false,
  readOnly = false,
  showText = false,
  ariaLabel = '评分',
}: RateProps) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState(defaultValue)
  const current = isControlled ? value ?? 0 : inner
  const [hover, setHover] = useState<number | null>(null)
  const shown = hover ?? current
  const locked = disabled || readOnly

  const commit = (next: number) => {
    if (locked) return
    if (!isControlled) setInner(next)
    onChange?.(next)
  }

  const stars = Array.from({ length: count }, (_, index) => index + 1)

  /** 开半星时按点击位置就近取：左半边算 n-0.5，右半边算 n */
  const pickValue = (event: ReactMouseEvent<HTMLSpanElement>, star: number) => {
    if (!allowHalf) return star
    const rect = event.currentTarget.getBoundingClientRect()
    return event.clientX - rect.left < rect.width / 2 ? star - 0.5 : star
  }

  return (
    <span className={`ds-rate${locked ? ' is-locked' : ''}`} role="group" aria-label={ariaLabel}>
      <span className="ds-rate-stars">
        {stars.map((star) => {
          const fill = Math.min(Math.max(shown - star + 1, 0), 1)
          return (
            <span
              key={star}
              className="ds-rate-star"
              role={locked ? undefined : 'button'}
              tabIndex={locked ? -1 : 0}
              aria-label={`${star} 分`}
              onMouseEnter={(event) => !locked && setHover(pickValue(event, star))}
              onMouseMove={(event) => !locked && setHover(pickValue(event, star))}
              onMouseLeave={() => !locked && setHover(null)}
              onClick={(event) => commit(pickValue(event, star))}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  commit(star)
                }
              }}
            >
              <Icon name="star" size={16} variant="outline" />
              <span
                className="ds-rate-star-fill"
                style={{ width: allowHalf ? `${fill * 100}%` : fill >= 1 ? '100%' : '0%' }}
                aria-hidden="true"
              >
                <Icon name="star" size={16} variant="filled" />
              </span>
            </span>
          )
        })}
      </span>
      {showText && (
        <span className="ds-rate-text">
          {Number.isInteger(current) ? current : current.toFixed(1)}
          <span className="ds-rate-total"> / {count}</span>
        </span>
      )}
    </span>
  )
}

/* ------------------------------------------------------------------ 验证码 */

export interface VerificationCodeProps {
  /** 位数，默认 6 */
  length?: number
  value?: string
  defaultValue?: string
  onChange?: (code: string) => void
  /** 填满时回调，等于 onChange 的完成态 */
  onComplete?: (code: string) => void
  disabled?: boolean
  error?: boolean
  ariaLabel?: string
}

/** 数据录入 · 验证码：逐格输入，自动跳格，支持整段粘贴 */
export function VerificationCode({
  length = 6,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  disabled = false,
  error = false,
  ariaLabel = '验证码',
}: VerificationCodeProps) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState(defaultValue)
  const current = isControlled ? value ?? '' : inner
  const inputsRef = useRef<Array<HTMLInputElement | null>>([])

  const commit = (next: string) => {
    if (!isControlled) setInner(next)
    onChange?.(next)
    if (next.length === length) onComplete?.(next)
  }

  const focusAt = (index: number) => {
    const target = inputsRef.current[Math.min(Math.max(index, 0), length - 1)]
    target?.focus()
    target?.select()
  }

  return (
    <div className={`ds-vcode${error ? ' is-error' : ''}${disabled ? ' is-disabled' : ''}`} role="group" aria-label={ariaLabel}>
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el
          }}
          className="ds-vcode-cell"
          value={current[index] ?? ''}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          disabled={disabled}
          aria-label={`${ariaLabel}第 ${index + 1} 位`}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            const char = event.target.value.replace(/\D/g, '').slice(-1)
            if (!char) return
            const chars = current.padEnd(length, ' ').split('')
            chars[index] = char
            commit(chars.join('').trimEnd())
            focusAt(index + 1)
          }}
          onKeyDown={(event: ReactKeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'Backspace') {
              event.preventDefault()
              const chars = current.padEnd(length, ' ').split('')
              chars[index] = ' '
              commit(chars.join('').trimEnd())
              focusAt(index > 0 ? index - 1 : 0)
            }
            if (event.key === 'ArrowLeft') focusAt(index - 1)
            if (event.key === 'ArrowRight') focusAt(index + 1)
          }}
          onPaste={(event) => {
            event.preventDefault()
            const text = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
            if (!text) return
            commit(text)
            focusAt(text.length)
          }}
        />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ 提及 */

export interface MentionOption {
  value: string
  label: string
  description?: string
}

export interface MentionsProps {
  value?: string
  defaultValue?: string
  onChange?: (text: string) => void
  options: MentionOption[]
  rows?: number
  placeholder?: string
  maxLength?: number
  disabled?: boolean
  ariaLabel?: string
}

/** 数据录入 · 提及：输入 @ 弹出候选，选中即插入「@姓名 」 */
export function Mentions({
  value,
  defaultValue = '',
  onChange,
  options,
  rows = 3,
  placeholder = '输入 @ 提及同事',
  maxLength,
  disabled = false,
  ariaLabel,
}: MentionsProps) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState(defaultValue)
  const current = isControlled ? value ?? '' : inner
  const [open, setOpen] = useState(false)
  const [keyword, setKeyword] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const areaRef = useRef<HTMLTextAreaElement>(null)

  const filtered = useMemo(() => {
    const text = keyword.toLowerCase()
    if (!text) return options
    return options.filter(
      (option) => option.label.toLowerCase().includes(text) || option.value.toLowerCase().includes(text),
    )
  }, [options, keyword])

  const update = (next: string) => {
    if (!isControlled) setInner(next)
    onChange?.(next)
  }

  // 光标前最后一个 @ 之后的部分就是检索词
  const syncTrigger = (text: string) => {
    const hit = /@([^\s@]*)$/.exec(text)
    setOpen(Boolean(hit))
    setKeyword(hit?.[1] ?? '')
    setActiveIndex(0)
  }

  const insert = (option: MentionOption) => {
    const text = current.replace(/@([^\s@]*)$/, `@${option.label} `)
    update(text)
    setOpen(false)
    areaRef.current?.focus()
  }

  return (
    <div className="ds-mentions">
      <textarea
        ref={areaRef}
        className="mdl-textarea ds-mentions-input"
        rows={rows}
        value={current}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        aria-label={ariaLabel ?? placeholder}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
          update(event.target.value)
          syncTrigger(event.target.value)
        }}
        onKeyDown={(event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
          if (!open) return
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            setActiveIndex((prev) => (prev + 1) % Math.max(filtered.length, 1))
          }
          if (event.key === 'ArrowUp') {
            event.preventDefault()
            setActiveIndex((prev) => (prev - 1 + filtered.length) % Math.max(filtered.length, 1))
          }
          if (event.key === 'Enter' && filtered[activeIndex]) {
            event.preventDefault()
            insert(filtered[activeIndex])
          }
          if (event.key === 'Escape') setOpen(false)
        }}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
      />
      {open && filtered.length > 0 && (
        <div className="ds-mentions-panel" role="listbox">
          {filtered.map((option, index) => (
            <button
              type="button"
              key={option.value}
              role="option"
              aria-selected={index === activeIndex}
              className={`ds-mentions-option${index === activeIndex ? ' is-active' : ''}`}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseDown={(event) => {
                event.preventDefault()
                insert(option)
              }}
            >
              <span className="ds-mentions-name">{option.label}</span>
              {option.description && <span className="ds-mentions-desc">{option.description}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------- 穿梭 */

export interface TransferItem {
  key: string
  label: string
  disabled?: boolean
}

/** 数据录入 · 穿梭框（数据量适中时替代多选下拉） */
export function Transfer({
  dataSource,
  value,
  defaultTargets,
  onChange,
  sourceTitle = '待选',
  targetTitle = '已选',
}: {
  dataSource: TransferItem[]
  value?: string[]
  defaultTargets?: string[]
  onChange?: (value: string[]) => void
  sourceTitle?: string
  targetTitle?: string
}) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState<string[]>(defaultTargets ?? [])
  const targets = isControlled ? value : inner
  const [checked, setChecked] = useState<string[]>([])

  const commit = (next: string[]) => {
    if (!isControlled) setInner(next)
    onChange?.(next)
    setChecked([])
  }

  const moveToTarget = () => commit([...targets, ...checked.filter((key) => !targets.includes(key))])
  const moveToSource = () => commit(targets.filter((key) => !checked.includes(key)))

  const toggleCheck = (key: string) =>
    setChecked((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]))

  const renderPanel = (title: string, items: TransferItem[]) => (
    <div className="ds-transfer-panel">
      <div className="ds-transfer-head">
        <span>{title}</span>
        <span>{items.length} 项</span>
      </div>
      <div className="ds-transfer-list">
        {items.length === 0 ? (
          <div className="ds-transfer-empty">暂无数据</div>
        ) : (
          items.map((item) => (
            <label
              key={item.key}
              className={`ds-transfer-item${checked.includes(item.key) ? ' is-checked' : ''}`}
            >
              <input
                type="checkbox"
                className="ds-checkbox"
                checked={checked.includes(item.key)}
                disabled={item.disabled}
                onChange={() => toggleCheck(item.key)}
              />
              <span>{item.label}</span>
            </label>
          ))
        )}
      </div>
    </div>
  )

  return (
    <div className="ds-transfer">
      {renderPanel(sourceTitle, dataSource.filter((item) => !targets.includes(item.key)))}
      <div className="ds-transfer-ops">
        <Button type="button" variant="tertiary" size="small" disabled={!checked.length} onClick={moveToTarget}>
          添加
        </Button>
        <Button type="button" variant="tertiary" size="small" disabled={!checked.length} onClick={moveToSource}>
          移除
        </Button>
      </div>
      {renderPanel(targetTitle, dataSource.filter((item) => targets.includes(item.key)))}
    </div>
  )
}

/* -------------------------------------------------------------------- 上传 */

export interface UploadFile {
  uid: string
  name: string
  size: number
  status: 'uploading' | 'done' | 'error'
  percent: number
  /** 原始文件：需要读取内容的场景（如导入 GeoJSON）用它，而不是再写一个裸 input */
  originFile?: File
}

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** 数据录入 · 上传；不接后端，只做选择、校验与列表管理 */
export function Upload({
  accept,
  multiple = false,
  maxSizeMB = 20,
  maxCount = 5,
  hint,
  value,
  defaultValue,
  onChange,
}: {
  accept?: string
  multiple?: boolean
  maxSizeMB?: number
  maxCount?: number
  hint?: string
  value?: UploadFile[]
  defaultValue?: UploadFile[]
  onChange?: (files: UploadFile[]) => void
}) {
  const isControlled = value !== undefined
  const [inner, setInner] = useState<UploadFile[]>(defaultValue ?? [])
  const files = isControlled ? value : inner
  const [over, setOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const commit = (next: UploadFile[]) => {
    if (!isControlled) setInner(next)
    onChange?.(next)
  }

  const addFiles = (list: FileList | null) => {
    if (!list) return
    const picked = Array.from(list).slice(0, Math.max(0, maxCount - files.length))
    const next = picked.map((file) => ({
      uid: `${file.name}-${file.size}-${Date.now()}`,
      name: file.name,
      size: file.size,
      status: file.size > maxSizeMB * 1024 * 1024 ? ('error' as const) : ('done' as const),
      percent: file.size > maxSizeMB * 1024 * 1024 ? 0 : 100,
      originFile: file,
    }))
    commit([...files, ...next])
  }

  return (
    <div className="ds-upload">
      <div
        className={`ds-upload-drop${over ? ' is-over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          addFiles(event.dataTransfer.files)
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => event.key === 'Enter' && inputRef.current?.click()}
      >
        <Icon name="upload" size={20} />
        <strong>点击或拖拽文件到此处上传</strong>
        <span>{hint ?? `支持 ${accept ?? '常见文档格式'}，单个不超过 ${maxSizeMB}MB，最多 ${maxCount} 个`}</span>
        <input
          ref={inputRef}
          type="file"
          className="ds-upload-input"
          accept={accept}
          multiple={multiple}
          onChange={(event) => {
            addFiles(event.target.files)
            event.target.value = ''
          }}
        />
      </div>
      {files.length > 0 && (
        <div className="ds-upload-list">
          {files.map((file) => (
            <div className={`ds-upload-item${file.status === 'error' ? ' is-error' : ''}`} key={file.uid}>
              <Icon name="file" size={14} />
              <span className="ds-upload-name">{file.name}</span>
              {file.status === 'uploading' ? (
                <Progress percent={file.percent} showText={false} />
              ) : (
                <span className="ds-upload-size">
                  {file.status === 'error' ? `超出 ${maxSizeMB}MB` : formatSize(file.size)}
                </span>
              )}
              <button
                type="button"
                className="ds-upload-remove"
                aria-label={`移除 ${file.name}`}
                onClick={() => commit(files.filter((item) => item.uid !== file.uid))}
              >
                <Icon name="x" size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------- 表单 */

/** 数据录入 · 表单容器；布局与 FormPage 的 .frm-grid 一致 */
export function Form({
  children,
  layout = 'vertical',
}: {
  children: ReactNode
  layout?: 'vertical' | 'horizontal'
}) {
  return <div className={`frm-grid is-${layout}`}>{children}</div>
}
/** 数据录入 · 表单校验规则；与 FormItem 的 rules 同一套口径 */
export interface FormRule {
  required?: boolean
  /** 最小长度（字符串） */
  min?: number
  /** 最大长度（字符串） */
  max?: number
  pattern?: RegExp
  /** 自定义校验，返回错误文案即不通过 */
  validator?: (value: string) => string | undefined
  message?: string
}

/** 单字段校验：返回第一条不通过的错误文案，全部通过返回 undefined */
export function validateField(value: string, rules: FormRule[]): string | undefined {
  const text = value ?? ''
  for (const rule of rules) {
    if (rule.required && !text.trim()) return rule.message ?? '此项为必填'
    if (!text) continue
    if (rule.min !== undefined && text.length < rule.min) return rule.message ?? `至少 ${rule.min} 个字符`
    if (rule.max !== undefined && text.length > rule.max) return rule.message ?? `最多 ${rule.max} 个字符`
    if (rule.pattern && !rule.pattern.test(text)) return rule.message ?? '格式不正确'
    if (rule.validator) {
      const custom = rule.validator(text)
      if (custom) return custom
    }
  }
  return undefined
}

/** 整表校验：返回 name → 错误文案 的映射，空对象表示全部通过 */
export function validateForm(
  values: Record<string, string>,
  schema: Record<string, FormRule[]>,
): Record<string, string> {
  const errors: Record<string, string> = {}
  Object.entries(schema).forEach(([name, rules]) => {
    const error = validateField(values[name] ?? '', rules)
    if (error) errors[name] = error
  })
  return errors
}

/** 数据录入 · 表单项；给了 rules 且传了 value 就自己算校验结果 */
export function FormItem({
  label,
  children,
  layout = 'vertical',
  required = false,
  hint,
  error,
  span = false,
  rules,
  value,
  touched = false,
}: {
  label: string
  children: ReactNode
  layout?: 'vertical' | 'horizontal'
  required?: boolean
  hint?: string
  error?: string
  span?: boolean
  /** 校验规则；给了就按 `value` 自己算错误，不用外层再传 error */
  rules?: FormRule[]
  /** 受控值；rules 生效需要它 */
  value?: string
  /** 只在用户碰过之后才报错，避免一进页面满屏红字 */
  touched?: boolean
}) {
  const ruleError = rules && rules.length && touched ? validateField(value ?? '', rules) : undefined
  const shownError = error ?? ruleError
  const isRequired = required || Boolean(rules?.some((rule) => rule.required))

  return (
    <div className={`frm-field is-${layout}${span ? ' is-span-2' : ''}`}>
      <span className="frm-label">
        {label}
        {/* 必填星号一律在文字右侧、间距 4px，与布局方向无关（由 .frm-req 的 margin-left 提供） */}
        {isRequired && <i className="frm-req">*</i>}
      </span>
      <div className="frm-control">{children}</div>
      {(shownError || hint) && (
        <span
          className={`inp-help${shownError ? ' is-error' : ''}`}
          style={layout === 'horizontal' ? { gridColumn: '2 / -1' } : undefined}
        >
          {shownError ?? hint}
        </span>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- 图标选择器 */

/** 按名称 / 中文名 / 关键词过滤图标；空关键词返回全量 */
function filterIconNames(names: string[], query: string): string[] {
  const q = query.trim().toLowerCase()
  if (!q) return names
  return names.filter((name) => {
    if (name.includes(q)) return true
    const meta = getIconMeta(name)
    if (!meta) return false
    return meta.zh.includes(q) || meta.keywords.some((word) => word.toLowerCase().includes(q))
  })
}

interface IconPickerPanelProps {
  anchorEl: HTMLElement
  names: string[]
  value: string
  columns: number
  ariaLabel: string
  onPick: (name: string) => void
  onClose: () => void
}

/** 宫格浮层：搜索 + 纯图标方格，hover 出中文名（title / aria-label） */
function IconPickerPanel({ anchorEl, names, value, columns, ariaLabel, onPick, onClose }: IconPickerPanelProps) {
  const { panelRef, position } = useFixedPanel(anchorEl, 'bottom-start', onClose)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(() => Math.max(0, names.indexOf(value)))
  const searchRef = useRef<HTMLInputElement>(null)

  const shown = useMemo(() => filterIconNames(names, query), [names, query])

  useEffect(() => {
    searchRef.current?.focus()
  }, [])

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (panelRef.current?.contains(target) || anchorEl.contains(target)) return
      onClose()
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [anchorEl, onClose, panelRef])

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault()
      onClose()
      anchorEl.focus()
      return
    }
    if (!shown.length) return
    const last = shown.length - 1
    const step = (delta: number) => {
      event.preventDefault()
      setActive((prev) => {
        const at = Math.min(Math.max(prev, 0), last)
        const next = at + delta
        if (next < 0) return 0
        if (next > last) return last
        return next
      })
    }
    if (event.key === 'ArrowRight') step(1)
    else if (event.key === 'ArrowLeft') step(-1)
    else if (event.key === 'ArrowDown') step(columns)
    else if (event.key === 'ArrowUp') step(-columns)
    else if (event.key === 'Home') step(-last - 1)
    else if (event.key === 'End') step(last + 1)
    else if (event.key === 'Enter') {
      event.preventDefault()
      const hit = shown[Math.min(Math.max(active, 0), last)]
      if (hit) onPick(hit)
    }
  }

  return createPortal(
    <div
      ref={panelRef}
      className="ds-iconpicker-panel"
      style={{ top: position.top, left: position.left }}
      role="dialog"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
    >
      <label className="ds-iconpicker-search">
        <Icon name="search" size={14} />
        <input
          ref={searchRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
          }}
          placeholder="搜索图标名或中文名"
          aria-label="搜索图标"
        />
      </label>
      {shown.length ? (
        <div className="ds-iconpicker-grid" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {shown.map((name, index) => {
            const meta = getIconMeta(name)
            const label = meta?.zh ?? name
            return (
              <button
                key={name}
                type="button"
                className={`ds-iconpicker-cell${name === value ? ' is-selected' : ''}${
                  index === active ? ' is-active' : ''
                }`}
                title={`${label} · ${name}`}
                aria-label={label}
                aria-pressed={name === value}
                onClick={() => onPick(name)}
                onMouseEnter={() => setActive(index)}
              >
                <Icon name={name} size={18} />
              </button>
            )
          })}
        </div>
      ) : (
        <p className="ds-iconpicker-empty">没有匹配的图标</p>
      )}
    </div>,
    document.body,
  )
}

export interface IconPickerProps {
  value: string
  onChange: (name: string) => void
  /** 候选图标名，一律取自 src/icons 图标库 */
  options: string[]
  ariaLabel?: string
  placeholder?: string
  disabled?: boolean
  /** 宫格列数，默认 8 */
  columns?: number
  className?: string
}

/** 数据录入 · 图标选择器；触发器只显示图标，展开是带搜索的宫格 */
export function IconPicker({
  value,
  onChange,
  options,
  ariaLabel = '选择图标',
  placeholder = '未选图标',
  disabled = false,
  columns = 8,
  className,
}: IconPickerProps) {
  const [open, setOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return
    if (!anchorEl && triggerRef.current) setAnchorEl(triggerRef.current)
  }, [open, anchorEl])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, close])

  return (
    <span className={`ds-iconpicker${className ? ` ${className}` : ''}`}>
      <button
        ref={triggerRef}
        type="button"
        className={`ds-iconpicker-trigger${open ? ' is-open' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
      >
        {value ? (
          <Icon name={value} size={18} />
        ) : (
          <span className="ds-iconpicker-placeholder">{placeholder}</span>
        )}
        <Icon name="chevron-down" size={14} className="ds-iconpicker-caret" />
      </button>
      {open && anchorEl && (
        <IconPickerPanel
          anchorEl={anchorEl}
          names={options}
          value={value}
          columns={columns}
          ariaLabel={ariaLabel}
          onPick={(name) => {
            onChange(name)
            close()
          }}
          onClose={close}
        />
      )}
    </span>
  )
}

/* ---------------------------------------------------------------- 颜色选择器 */

interface Rgb {
  r: number
  g: number
  b: number
}

interface Hsva {
  h: number
  s: number
  v: number
}

const HEX_PATTERN = /^([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const clampPercent = (value: number) => Math.min(100, Math.max(0, Math.round(value)))
const toHexPair = (value: number) =>
  Math.round(Math.min(255, Math.max(0, value)))
    .toString(16)
    .padStart(2, '0')

/** '#RGB' / '#RRGGBB' / '#RRGGBBAA' → RGB；非法或空串返回 null（空串代表「未选」，八位只取前六位） */
function parseHexColor(input: string): Rgb | null {
  const raw = (input || '').trim().replace(/^#/, '')
  if (!HEX_PATTERN.test(raw)) return null
  const full = raw.length === 3 ? raw.split('').map((char) => char + char).join('') : raw
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  }
}

/** 一律输出六位大写；透明度是独立字段，不拼进色值 */
function formatHexColor({ r, g, b }: Rgb) {
  return `#${toHexPair(r)}${toHexPair(g)}${toHexPair(b)}`.toUpperCase()
}

function rgbToHsva({ r, g, b }: Rgb): Hsva {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const delta = max - min
  let h = 0
  if (delta) {
    if (max === rn) h = ((gn - bn) / delta) % 6
    else if (max === gn) h = (bn - rn) / delta + 2
    else h = (rn - gn) / delta + 4
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s: max ? delta / max : 0, v: max }
}

function hsvaToRgb({ h, s, v }: Hsva): Rgb {
  const c = v * s
  const sector = h / 60
  const x = c * (1 - Math.abs((sector % 2) - 1))
  let r = 0
  let g = 0
  let b = 0
  if (sector < 1) [r, g] = [c, x]
  else if (sector < 2) [r, g] = [x, c]
  else if (sector < 3) [g, b] = [c, x]
  else if (sector < 4) [g, b] = [x, c]
  else if (sector < 5) [r, b] = [x, c]
  else [r, b] = [c, x]
  const m = v - c
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 }
}

/** 光谱渐变与画布色：色相条必须铺真实彩虹，无法用语义变量表达（见 DECISIONS D-104） */
const HUE_SPECTRUM =
  'linear-gradient(to bottom, #FF0000 0%, #FFFF00 17%, #00FF00 33%, #00FFFF 50%, #0000FF 67%, #FF00FF 83%, #FF0000 100%)'

interface ColorPickerPanelProps {
  anchorEl: HTMLElement
  value: string
  presets: string[]
  alpha: boolean
  alphaValue: number
  allowClear: boolean
  ariaLabel: string
  onChange: (value: string) => void
  onAlphaChange?: (percent: number) => void
  onClose: () => void
}

function ColorPickerPanel({
  anchorEl,
  value,
  presets,
  alpha,
  alphaValue,
  allowClear,
  ariaLabel,
  onChange,
  onAlphaChange,
  onClose,
}: ColorPickerPanelProps) {
  const { panelRef, position } = useFixedPanel(anchorEl, 'bottom-start', onClose)
  const areaRef = useRef<HTMLDivElement>(null)
  const parsed = parseHexColor(value)
  const [hsva, setHsva] = useState<Hsva>(() => (parsed ? rgbToHsva(parsed) : { h: 217, s: 0.86, v: 1 }))
  const [hexText, setHexText] = useState(() => formatHexColor(parsed ?? hsvaToRgb({ h: 217, s: 0.86, v: 1 })).slice(1))
  const [alphaPercent, setAlphaPercent] = useState(clampPercent(alphaValue))

  const rgb = hsvaToRgb(hsva)
  const opaque = formatHexColor(rgb)

  /** 外部改了值（表单回填、清空）时同步内部状态 */
  useEffect(() => {
    if (!parsed) return
    if (formatHexColor(parsed) === opaque) return
    setHsva(rgbToHsva(parsed))
    setHexText(formatHexColor(parsed).slice(1))
    // 只在外部值变化时对齐，拖拽产生的回写不再打断
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  useEffect(() => {
    setAlphaPercent(clampPercent(alphaValue))
  }, [alphaValue])

  /** 点面板外部收起：面板在 portal 里，锚点与面板自身都要放过 */
  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (panelRef.current?.contains(target) || anchorEl.contains(target)) return
      onClose()
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [anchorEl, onClose, panelRef])

  const commit = (next: Hsva) => {
    setHsva(next)
    const hex = formatHexColor(hsvaToRgb(next))
    setHexText(hex.slice(1))
    onChange(hex)
  }

  const commitAlpha = (percent: number) => {
    const next = clampPercent(percent)
    setAlphaPercent(next)
    onAlphaChange?.(next)
  }

  const commitHexText = (text: string) => {
    const input = parseHexColor(text)
    if (!input) {
      setHexText(opaque.slice(1))
      return
    }
    const next = rgbToHsva(input)
    setHsva(next)
    setHexText(formatHexColor(hsvaToRgb(next)).slice(1))
    onChange(formatHexColor(hsvaToRgb(next)))
  }

  const readArea = (event: { clientX: number; clientY: number }) => {
    const el = areaRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    commit({
      ...hsva,
      s: clamp01((event.clientX - rect.left) / rect.width),
      v: 1 - clamp01((event.clientY - rect.top) / rect.height),
    })
  }

  const readRatio = (el: HTMLElement, event: { clientX: number; clientY: number }, horizontal: boolean) => {
    const rect = el.getBoundingClientRect()
    const ratio = horizontal ? (event.clientX - rect.left) / rect.width : (event.clientY - rect.top) / rect.height
    return clamp01(ratio)
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      anchorEl.focus()
      return
    }
    const step = event.shiftKey ? 0.1 : 0.02
    if (event.key === 'ArrowLeft') commit({ ...hsva, s: clamp01(hsva.s - step) })
    else if (event.key === 'ArrowRight') commit({ ...hsva, s: clamp01(hsva.s + step) })
    else if (event.key === 'ArrowUp') commit({ ...hsva, v: clamp01(hsva.v + step) })
    else if (event.key === 'ArrowDown') commit({ ...hsva, v: clamp01(hsva.v - step) })
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onClose()
      anchorEl.focus()
    } else return
    event.preventDefault()
  }

  const onHueKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 2
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') commit({ ...hsva, h: (hsva.h - step + 360) % 360 })
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') commit({ ...hsva, h: (hsva.h + step) % 360 })
    else return
    event.preventDefault()
  }

  const onAlphaKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 2
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') commitAlpha(alphaPercent - step)
    else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') commitAlpha(alphaPercent + step)
    else return
    event.preventDefault()
  }

  return createPortal(
    <div
      ref={panelRef}
      className="ds-colorpicker-panel"
      style={{ top: position.top, left: position.left }}
      role="dialog"
      aria-label={ariaLabel}
    >
      <div className="ds-colorpicker-body">
        <div
          ref={areaRef}
          className="ds-colorpicker-area"
          style={{ background: `hsl(${hsva.h} 100% 50%)` }}
          tabIndex={0}
          role="group"
          aria-label="饱和度与明度，方向键微调"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            readArea(event)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) readArea(event)
          }}
          onKeyDown={onKeyDown}
        >
          <span className="ds-colorpicker-area-white" aria-hidden="true" />
          <span className="ds-colorpicker-area-black" aria-hidden="true" />
          <span
            className="ds-colorpicker-thumb"
            style={{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, background: opaque }}
            aria-hidden="true"
          />
        </div>
        <div
          className="ds-colorpicker-hue"
          style={{ background: HUE_SPECTRUM }}
          tabIndex={0}
          role="slider"
          aria-label="色相"
          aria-valuemin={0}
          aria-valuemax={360}
          aria-valuenow={Math.round(hsva.h)}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            commit({ ...hsva, h: readRatio(event.currentTarget, event, false) * 360 })
          }}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
            commit({ ...hsva, h: readRatio(event.currentTarget, event, false) * 360 })
          }}
          onKeyDown={onHueKeyDown}
        >
          <span
            className="ds-colorpicker-hue-thumb"
            style={{ top: `${(hsva.h / 360) * 100}%`, background: opaque }}
            aria-hidden="true"
          />
        </div>
      </div>

      {alpha && (
        <div
          className="ds-colorpicker-alpha"
          tabIndex={0}
          role="slider"
          aria-label="透明度"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={alphaPercent}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            commitAlpha(readRatio(event.currentTarget, event, true) * 100)
          }}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
            commitAlpha(readRatio(event.currentTarget, event, true) * 100)
          }}
          onKeyDown={onAlphaKeyDown}
        >
          <span
            className="ds-colorpicker-alpha-fill"
            style={{ background: `linear-gradient(to right, transparent, ${opaque})` }}
            aria-hidden="true"
          />
          <span
            className="ds-colorpicker-alpha-thumb"
            style={{ left: `${alphaPercent}%`, background: opaque }}
            aria-hidden="true"
          />
        </div>
      )}

      <div className="ds-colorpicker-foot">
        <label className="ds-colorpicker-hex">
          <span aria-hidden="true">#</span>
          <input
            value={hexText}
            aria-label="十六进制色值"
            spellCheck={false}
            onChange={(event) => setHexText(event.target.value.replace(/[^0-9a-f]/gi, '').slice(0, 6))}
            onBlur={(event) => commitHexText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                commitHexText((event.target as HTMLInputElement).value)
              }
            }}
          />
        </label>
        {alpha && (
          <label className="ds-colorpicker-percent">
            <input
              value={String(alphaPercent)}
              aria-label="透明度百分比"
              inputMode="numeric"
              onChange={(event) => {
                const digits = event.target.value.replace(/[^\d]/g, '').slice(0, 3)
                commitAlpha(digits === '' ? 0 : Number(digits))
              }}
            />
            <span aria-hidden="true">%</span>
          </label>
        )}
        {allowClear && (
          <button
            type="button"
            className="ds-colorpicker-clear"
            onClick={() => {
              onChange('')
              onClose()
              anchorEl.focus()
            }}
          >
            清除
          </button>
        )}
      </div>

      {presets.length > 0 && (
        <div className="ds-colorpicker-presets">
          {presets.map((preset) => {
            const input = parseHexColor(preset)
            const selected = input ? formatHexColor(input) === opaque : false
            return (
              <button
                key={preset}
                type="button"
                className={`ds-colorpicker-preset${selected ? ' is-selected' : ''}`}
                style={{ background: preset }}
                title={preset}
                aria-label={`使用 ${preset}`}
                aria-pressed={selected}
                onClick={() => {
                  if (input) commit(rgbToHsva(input))
                }}
              />
            )
          })}
        </div>
      )}
    </div>,
    document.body,
  )
}

export interface ColorPickerProps {
  /** 六位十六进制 `#RRGGBB`；空串表示未选。透明度是独立字段，不拼进色值 */
  value: string
  onChange: (value: string) => void
  /** 预设色板，一般传主题色阶或功能色，不要塞一屏随机色 */
  presets?: string[]
  /** 显示透明度条与百分比输入（透明度单独取值，不改色值） */
  alpha?: boolean
  /** 透明度百分比 0–100（受控），默认 100 */
  alphaValue?: number
  onAlphaChange?: (percent: number) => void
  /** 允许清空为未选 */
  allowClear?: boolean
  disabled?: boolean
  ariaLabel?: string
  placeholder?: string
  className?: string
}

/** 数据录入 · 颜色选择器：触发器显示色板与色值，展开是饱和面 + 色相条 + 透明度条 + 十六进制 + 预设 */
export function ColorPicker({
  value,
  onChange,
  presets = [],
  alpha = false,
  alphaValue = 100,
  onAlphaChange,
  allowClear = false,
  disabled = false,
  ariaLabel = '选择颜色',
  placeholder = '未选择',
  className,
}: ColorPickerProps) {
  const [open, setOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const parsed = parseHexColor(value)
  const hex = parsed ? formatHexColor(parsed) : ''
  const percent = clampPercent(alphaValue)
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (open && !anchorEl && triggerRef.current) setAnchorEl(triggerRef.current)
  }, [open, anchorEl])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, close])

  const label = hex ? (alpha && percent < 100 ? `${ariaLabel}，当前 ${hex}，透明度 ${percent}%` : `${ariaLabel}，当前 ${hex}`) : ariaLabel

  return (
    <span className={`ds-colorpicker${className ? ` ${className}` : ''}`}>
      <button
        ref={triggerRef}
        type="button"
        className={`ds-colorpicker-trigger${open ? ' is-open' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={`ds-colorpicker-swatch${parsed ? '' : ' is-empty'}`} aria-hidden="true">
          {parsed && (
            <span
              className="ds-colorpicker-swatch-fill"
              style={{ background: hex, opacity: percent / 100 }}
            />
          )}
        </span>
        <span className={`ds-colorpicker-value${parsed ? '' : ' is-placeholder'}`}>
          {parsed ? hex : placeholder}
          {parsed && alpha && percent < 100 && <span className="ds-colorpicker-value-alpha">{percent}%</span>}
        </span>
        <Icon name="chevron-down" size={14} className="ds-colorpicker-caret" />
      </button>
      {open && anchorEl && (
        <ColorPickerPanel
          anchorEl={anchorEl}
          value={value}
          presets={presets}
          alpha={alpha}
          alphaValue={percent}
          allowClear={allowClear}
          ariaLabel={ariaLabel}
          onChange={onChange}
          onAlphaChange={onAlphaChange}
          onClose={close}
        />
      )}
    </span>
  )
}
