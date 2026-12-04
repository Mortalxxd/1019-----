import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../icons'

export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
  group?: string
}

interface SelectBaseProps {
  options: SelectOption[]
  placeholder?: string
  size?: 'sm' | 'default' | 'lg'
  disabled?: boolean
  error?: boolean
  helperText?: string
  /** 静态展示用：强制显示悬停 / 聚焦态，交互本身仍然可用 */
  visualState?: 'hover' | 'focus'
  ariaLabel?: string
  /** 面板顶部带检索框；给了 onSearch 就按远端检索处理 */
  showSearch?: boolean
  searchPlaceholder?: string
  onSearch?: (keyword: string) => void
  /** 远端检索中的加载态 */
  loading?: boolean
  notFoundContent?: string
}

/**
 * 单选与多选的 onChange 签名不同：单选直接给 string，多选给 string[]。
 * 用重载区分，避免每个调用点都写 `(value) => fn(String(value))`。
 */
export type SelectProps =
  | (SelectBaseProps & {
      multiple?: false
      value?: string
      defaultValue?: string
      onChange?: (value: string) => void
    })
  | (SelectBaseProps & {
      multiple: true
      value?: string[]
      defaultValue?: string[]
      onChange?: (value: string[]) => void
    })

interface PanelPosition {
  left: number
  width: number
  maxHeight: number
  top?: number
  bottom?: number
}

const PANEL_MAX_HEIGHT = 288
const PANEL_MIN_WIDTH = 160
const PANEL_GAP = 4
const VIEWPORT_MARGIN = 8

/** 选项被省略时悬停气泡的宽度上限；超出就折行，不横着顶出视口 */
const OPTION_TIP_MAX_WIDTH = 320

interface OptionTip {
  text: string
  top: number
  left: number
  placement: 'top' | 'bottom'
}

function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

export default function Select({
  options,
  value,
  defaultValue,
  onChange,
  placeholder = '请选择',
  multiple = false,
  size = 'default',
  disabled = false,
  error = false,
  helperText,
  visualState,
  ariaLabel,
  showSearch = false,
  searchPlaceholder = '搜索',
  onSearch,
  loading = false,
  notFoundContent = '没有匹配的选项',
}: SelectProps) {
  const isControlled = value !== undefined
  const [innerValue, setInnerValue] = useState<string[]>(() => toArray(defaultValue))
  const current = isControlled ? toArray(value) : innerValue
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [keyword, setKeyword] = useState('')
  const [position, setPosition] = useState<PanelPosition | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const [optionTip, setOptionTip] = useState<OptionTip | null>(null)

  // 传了 onSearch 就是远端检索：候选由调用方过滤，不再本地二次过滤
  const visible = useMemo(() => {
    if (!showSearch || onSearch) return options
    const text = keyword.trim().toLowerCase()
    if (!text) return options
    return options.filter(
      (option) => option.label.toLowerCase().includes(text) || option.value.toLowerCase().includes(text),
    )
  }, [options, keyword, showSearch, onSearch])

  const enabledIndexes = useMemo(
    () =>
      visible.reduce<number[]>((acc, option, index) => {
        if (!option.disabled) acc.push(index)
        return acc
      }, []),
    [visible],
  )

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const width = Math.min(Math.max(rect.width, PANEL_MIN_WIDTH), window.innerWidth - VIEWPORT_MARGIN * 2)
    const spaceBelow = window.innerHeight - rect.bottom - PANEL_GAP - VIEWPORT_MARGIN
    const spaceAbove = rect.top - PANEL_GAP - VIEWPORT_MARGIN
    const openUp = spaceBelow < Math.min(PANEL_MAX_HEIGHT, 160) && spaceAbove > spaceBelow
    const maxHeight = Math.max(120, Math.min(PANEL_MAX_HEIGHT, openUp ? spaceAbove : spaceBelow))
    setPosition({
      left: Math.max(VIEWPORT_MARGIN, Math.min(rect.left, window.innerWidth - width - VIEWPORT_MARGIN)),
      width,
      maxHeight,
      top: openUp ? undefined : rect.bottom + PANEL_GAP,
      bottom: openUp ? window.innerHeight - rect.top + PANEL_GAP : undefined,
    })
  }, [])

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null)
      setOptionTip(null)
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
    // 面板跟着触发器重排时气泡的坐标就失效了，直接收掉，等下次悬停重新算
    const realign = () => {
      updatePosition()
      setOptionTip(null)
    }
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

  /**
   * 只有文字真被省略时才出气泡：没省略就没有信息增量，气泡只会挡视线。
   * 下拉面板自身是 overflow: auto（要能滚动），气泡必须挂到 body 上，否则会被面板裁掉。
   */
  const showOptionTip = (labelEl: HTMLElement, text: string) => {
    if (labelEl.scrollWidth <= labelEl.clientWidth) {
      setOptionTip(null)
      return
    }
    const row = labelEl.getBoundingClientRect()
    const openUp = row.top > 96
    setOptionTip({
      text,
      left: row.left,
      top: openUp ? row.top - 8 : row.bottom + 8,
      placement: openUp ? 'top' : 'bottom',
    })
  }

  /* 气泡宽度由内容决定，挂载后才知道真实宽度，这时再夹一次左右边界（直接改 style，不触发重渲染） */
  useLayoutEffect(() => {
    const el = tipRef.current
    if (!el || !optionTip) return
    const rect = el.getBoundingClientRect()
    const clamped = Math.max(VIEWPORT_MARGIN, Math.min(optionTip.left, window.innerWidth - rect.width - VIEWPORT_MARGIN))
    el.style.left = `${clamped}px`
  }, [optionTip])

  const commit = (next: string[]) => {
    if (!isControlled) setInnerValue(next)
    const emit = onChange as ((value: string | string[]) => void) | undefined
    emit?.(multiple ? next : next[0] ?? '')
  }

  const choose = (option: SelectOption) => {
    if (option.disabled) return
    if (multiple) {
      const next = current.includes(option.value)
        ? current.filter((item) => item !== option.value)
        : [...current, option.value]
      commit(next)
      return
    }
    commit([option.value])
    setOpen(false)
  }

  const openPanel = () => {
    if (disabled) return
    setOpen(true)
    if (showSearch) setKeyword('')
    const selectedIndex = visible.findIndex((option) => !option.disabled && current.includes(option.value))
    setActiveIndex(selectedIndex !== -1 ? selectedIndex : enabledIndexes[0] ?? -1)
  }

  const togglePanel = () => {
    if (disabled) return
    if (open) {
      setOpen(false)
      return
    }
    openPanel()
  }

  const moveActive = (direction: 1 | -1) => {
    if (!enabledIndexes.length) return
    const position = enabledIndexes.indexOf(activeIndex)
    const nextPosition =
      position === -1
        ? direction === 1
          ? 0
          : enabledIndexes.length - 1
        : (position + direction + enabledIndexes.length) % enabledIndexes.length
    setActiveIndex(enabledIndexes[nextPosition])
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        openPanel()
        return
      }
      moveActive(event.key === 'ArrowDown' ? 1 : -1)
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!open) {
        openPanel()
        return
      }
      const option = visible[activeIndex]
      if (option) choose(option)
      return
    }
    if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  const triggerClasses = ['sel']
  if (size === 'sm') triggerClasses.push('is-sm')
  if (size === 'lg') triggerClasses.push('is-lg')
  if (multiple) triggerClasses.push('is-multiple')
  if (disabled) triggerClasses.push('is-disabled')
  if (error) triggerClasses.push('is-error')
  if (open || visualState === 'focus') triggerClasses.push('is-focus')
  if (open) triggerClasses.push('is-open')
  if (visualState === 'hover') triggerClasses.push('is-hover')

  const selectedLabels = current.map((item) => options.find((option) => option.value === item)?.label ?? item)
  const singleLabel = selectedLabels[0] ?? ''

  return (
    <div className="sel-wrap" ref={wrapRef}>
      <div
        ref={triggerRef}
        className={triggerClasses.join(' ')}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        aria-disabled={disabled || undefined}
        onClick={togglePanel}
        onKeyDown={handleKeyDown}
      >
        {multiple && selectedLabels.length > 0 ? (
          <span className="sel-tags">
            {selectedLabels.map((label, index) => (
              <span className="sel-tag" key={current[index]}>
                {label}
                <button
                  type="button"
                  className="sel-tag-close"
                  aria-label={`移除${label}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    commit(current.filter((item) => item !== current[index]))
                  }}
                >
                  <Icon name="close" size={12} />
                </button>
              </span>
            ))}
          </span>
        ) : (
          <span className={singleLabel ? 'sel-value' : 'sel-placeholder'}>{singleLabel || placeholder}</span>
        )}
        <span className="sel-arrow" aria-hidden="true">
          <Icon name="chevronDown" size={14} />
        </span>
      </div>
      {helperText && <span className={`sel-help${error ? ' is-error' : ''}`}>{helperText}</span>}
      {open &&
        position &&
        createPortal(
          <div
            ref={panelRef}
            className="sel-dropdown is-floating"
            role="listbox"
            aria-multiselectable={multiple || undefined}
            aria-label={ariaLabel ? `${ariaLabel}选项` : undefined}
            style={{
              left: position.left,
              width: position.width,
              maxHeight: position.maxHeight,
              top: position.top,
              bottom: position.bottom,
            }}
          >
            {showSearch && (
              <div className="sel-search">
                <input
                  type="text"
                  value={keyword}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  onChange={(event) => {
                    setKeyword(event.target.value)
                    onSearch?.(event.target.value)
                    setActiveIndex(-1)
                  }}
                  onKeyDown={(event) => event.stopPropagation()}
                />
              </div>
            )}
            {loading ? (
              <div className="sel-state">加载中…</div>
            ) : visible.length === 0 ? (
              <div className="sel-state">{notFoundContent}</div>
            ) : null}
            {visible.map((option, index) => {
              const selected = current.includes(option.value)
              const showGroup = Boolean(option.group) && visible[index - 1]?.group !== option.group
              const optionClasses = ['sel-option']
              if (selected) optionClasses.push('is-selected')
              if (option.disabled) optionClasses.push('is-disabled')
              if (index === activeIndex && !option.disabled) optionClasses.push('is-hover')
              return (
                <Fragment key={option.value}>
                  {showGroup && index > 0 && <div className="sel-divider" />}
                  {showGroup && <div className="sel-group-title">{option.group}</div>}
                  <div
                    className={optionClasses.join(' ')}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={option.disabled || undefined}
                    onMouseEnter={(event) => {
                      if (!option.disabled) setActiveIndex(index)
                      const labelEl = event.currentTarget.querySelector<HTMLElement>('.sel-option-label')
                      if (labelEl) showOptionTip(labelEl, option.label)
                    }}
                    onMouseLeave={() => setOptionTip(null)}
                    onClick={() => choose(option)}
                  >
                    <span className="sel-option-label">{option.label}</span>
                    {selected && (
                      <span className="sel-option-check" aria-hidden="true">
                        <Icon name="check" size={14} />
                      </span>
                    )}
                  </div>
                </Fragment>
              )
            })}
          </div>,
          document.body,
        )}

      {optionTip &&
        createPortal(
          <div
            ref={tipRef}
            className={`sel-option-tip${optionTip.placement === 'bottom' ? ' is-bottom' : ''}`}
            style={{ top: optionTip.top, left: optionTip.left, maxWidth: OPTION_TIP_MAX_WIDTH }}
            role="tooltip"
          >
            {optionTip.text}
          </div>,
          document.body,
        )}
    </div>
  )
}
