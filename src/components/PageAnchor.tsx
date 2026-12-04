import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Icon from '../icons'

interface AnchorItem {
  id: string
  text: string
}

const STORAGE_KEY = 'jtb-page-anchor-collapsed'
/** 内容区顶部留白 + 少量容差，用于滚动定位与高亮判定 */
const SCROLL_OFFSET = 40

/** 页面滚动发生在内容区容器上，顶部导航不参与滚动 */
function getScrollContainer(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.main')
}

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export default function PageAnchor() {
  const { pathname } = useLocation()
  const [items, setItems] = useState<AnchorItem[]>([])
  const [activeId, setActiveId] = useState('')
  const [collapsed, setCollapsed] = useState(readCollapsed)
  /** 程序化滚动期间锁住滚动高亮，避免平滑滚动过程中高亮被中途段落抢走 */
  const jumpingRef = useRef(false)
  /** 跳转令牌：连续点击时只让最后一次跳转解锁 */
  const jumpTokenRef = useRef(0)

  // 扫描当前页面的二级标题并补上锚点 id，路由切换后重新收集
  useEffect(() => {
    const page = document.querySelector('.page')
    if (!page) {
      setItems([])
      return
    }
    const headings = Array.from(page.querySelectorAll<HTMLElement>('h2.section-title'))
    const next = headings.map((heading, index) => {
      const id = heading.id || `section-${index + 1}`
      heading.id = id
      return { id, text: heading.textContent?.trim() ?? '' }
    })
    setItems(next)
    setActiveId(next[0]?.id ?? '')
  }, [pathname])

  useEffect(() => {
    if (items.length === 0) return

    let frame = 0
    const update = () => {
      frame = 0
      if (jumpingRef.current) return
      let current = items[0].id
      for (const item of items) {
        const element = document.getElementById(item.id)
        if (element && element.getBoundingClientRect().top <= SCROLL_OFFSET) {
          current = item.id
        }
      }
      setActiveId(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    const container = getScrollContainer()
    const target: HTMLElement | Window = container ?? window
    target.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      target.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [items])

  const toggle = useCallback(() => {
    setCollapsed((previous) => {
      const next = !previous
      try {
        localStorage.setItem(STORAGE_KEY, next ? '1' : '0')
      } catch {
        // 隐私模式下忽略存储失败
      }
      return next
    })
  }, [])

  const handleJump = (id: string) => {
    const element = document.getElementById(id)
    if (!element) return
    const token = jumpTokenRef.current + 1
    jumpTokenRef.current = token
    jumpingRef.current = true
    setActiveId(id)

    // 平滑滚动结束后再交还给滚动高亮，途中不修正，避免高亮来回跳
    const container = getScrollContainer()
    const scrollTarget: HTMLElement | Window = container ?? window
    const release = () => {
      if (jumpTokenRef.current !== token) return
      scrollTarget.removeEventListener('scrollend', release)
      jumpingRef.current = false
      setActiveId(id)
    }
    scrollTarget.addEventListener('scrollend', release)
    window.setTimeout(release, 1500)

    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // 只有一个标题时目录没有意义，直接不渲染，把宽度让给正文
  if (items.length < 2) return null

  return (
    <aside className={`page-anchor${collapsed ? ' is-collapsed' : ''}`}>
      <div className="page-anchor-head">
        {!collapsed && <span className="page-anchor-title">本页目录</span>}
        <button
          type="button"
          className="page-anchor-toggle"
          onClick={toggle}
          aria-label={collapsed ? '展开本页目录' : '收起本页目录'}
          aria-expanded={!collapsed}
          title={collapsed ? '展开本页目录' : '收起本页目录'}
        >
          <Icon name={collapsed ? 'chevronRight' : 'chevronLeft'} size={16} />
        </button>
      </div>
      {!collapsed && (
        <nav className="page-anchor-list" aria-label="本页目录">
          {items.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`page-anchor-item${item.id === activeId ? ' is-active' : ''}`}
              onClick={() => handleJump(item.id)}
            >
              {item.text}
            </button>
          ))}
        </nav>
      )}
    </aside>
  )
}
