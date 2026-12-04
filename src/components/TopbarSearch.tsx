import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Input } from './ds'
import Icon from '../icons'

/** 一条可搜索的目录项：path 就是路由，group / section 用来在结果里显示层级 */
export interface SearchItem {
  path: string
  label: string
  en: string
  /** 一级分组名，例如「组件」「设计变量」 */
  group: string
  /** 二级分组名，例如「数据展示」「导航」 */
  section?: string
}

interface Match {
  item: SearchItem
  score: number
}

const MAX_RESULTS = 8

/** 空白分隔的多个词必须全部命中：输入「图表 table」不该只匹配其一 */
function splitTerms(query: string): string[] {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean)
}

function scoreItem(item: SearchItem, terms: string[]): number | null {
  const label = item.label.toLowerCase()
  const en = item.en.toLowerCase()
  const path = item.path.toLowerCase()
  const extra = `${item.group} ${item.section ?? ''}`.toLowerCase()

  let score = 0
  for (const term of terms) {
    if (label.startsWith(term)) score += 100
    else if (label.includes(term)) score += 60
    else if (en.startsWith(term)) score += 40
    else if (en.includes(term)) score += 30
    else if (path.includes(term)) score += 20
    else if (extra.includes(term)) score += 10
    else return null
  }
  /* 中文名完全一致的最优先，其次是名字更短的（更贴合「就是这个」） */
  if (label === terms.join('')) score += 200
  return score - label.length
}

/** 只在命中的那段文字上标色：整条结果都变色等于没标 */
function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>
  const lower = text.toLowerCase()
  let start = -1
  let length = 0
  for (const term of terms) {
    const index = lower.indexOf(term)
    if (index >= 0 && (start < 0 || index < start)) {
      start = index
      length = term.length
    }
  }
  if (start < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, start)}
      <mark className="topbar-search-mark">{text.slice(start, start + length)}</mark>
      {text.slice(start + length)}
    </>
  )
}

export default function TopbarSearch({ items }: { items: SearchItem[] }) {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const terms = useMemo(() => splitTerms(query), [query])

  const results = useMemo<Match[]>(() => {
    if (!terms.length) return []
    return items
      .map((item) => ({ item, score: scoreItem(item, terms) }))
      .filter((match): match is Match => match.score !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_RESULTS)
  }, [items, terms])

  /* 结果集变了，高亮回到第一条，否则回车可能选中上一轮的位置 */
  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const showPanel = open && terms.length > 0

  const close = (restoreFocus = false) => {
    setOpen(false)
    if (restoreFocus) inputRef.current?.focus()
  }

  const go = (item: SearchItem) => {
    navigate(item.path)
    setQuery('')
    setOpen(false)
    inputRef.current?.blur()
  }

  /* 全局快捷键：Ctrl / ⌘ + K 聚焦搜索；在输入框里按「/」不抢，交给用户打字 */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'
      if (!isShortcut) return
      event.preventDefault()
      inputRef.current?.focus()
      inputRef.current?.select()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  /* 点面板外部收起：用 pointerdown，避免 input 失焦先关掉面板导致点不到结果 */
  useEffect(() => {
    if (!showPanel) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [showPanel])

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      if (query) setQuery('')
      else close()
      return
    }
    if (!results.length) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((previous) => (previous + 1) % results.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((previous) => (previous - 1 + results.length) % results.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const target = results[activeIndex] ?? results[0]
      if (target) go(target.item)
    }
  }

  return (
    <div className="topbar-search" ref={rootRef}>
      <Input
        inputRef={inputRef}
        value={query}
        onChange={(next) => {
          setQuery(next)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        prefixIcon="search"
        placeholder="搜索组件或页面（Ctrl K）"
        ariaLabel="搜索设计规范页面"
        clearable
      />

      {showPanel && (
        <div className="topbar-search-panel" role="listbox" aria-label="搜索结果">
          {results.length ? (
            <>
              <ul className="topbar-search-list">
                {results.map((match, index) => (
                  <li key={match.item.path}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={index === activeIndex}
                      className={`topbar-search-item${index === activeIndex ? ' is-active' : ''}`}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => go(match.item)}
                    >
                      <span className="topbar-search-item-main">
                        <span className="topbar-search-item-label">
                          <Highlight text={match.item.label} terms={terms} />
                        </span>
                        <span className="topbar-search-item-en">{match.item.en}</span>
                      </span>
                      <span className="topbar-search-item-path">
                        <Icon name="chevron-right" size={12} />
                        {match.item.section ?? match.item.group}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="topbar-search-foot">
                <span>↑ ↓ 选择　Enter 打开　Esc 清空</span>
                <span>共 {results.length} 条</span>
              </div>
            </>
          ) : (
            <div className="topbar-search-empty">
              <Icon name="search" size={16} />
              <span>
                没有匹配「{query.trim()}」的页面
                <em>换个中文名、英文名或路径试试，例如「表格 / table / grid」</em>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
