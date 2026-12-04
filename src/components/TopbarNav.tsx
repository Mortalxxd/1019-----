import { Link, useLocation } from 'react-router-dom'
import { getSectionPath, sectionOf, type SectionKey } from '../utils/sectionMemory'

const ITEMS: Array<{ label: string; section: SectionKey }> = [
  { label: '中台规范', section: 'spec' },
  { label: '低代码平台', section: 'lowcode' },
  { label: '数据底座', section: 'data' },
]

/** 只含两个平台：给「旧版后台留档」用（留档里没有规范站） */
export const PLATFORM_ITEMS = ITEMS.filter((item) => item.section !== 'spec')

/**
 * 仅供 `src/低代码平台` / `src/数据底座` 两个示范应用（旧版后台）内部使用。
 * 规范站顶栏不渲染本组件 —— 规范站与两个平台是彼此独立的交付物。
 */
export default function TopbarNav({
  items = ITEMS,
}: {
  items?: Array<{ label: string; section: SectionKey }>
}) {
  const { pathname } = useLocation()
  const section = sectionOf(pathname)

  return (
    <nav className="topbar-nav" aria-label="一级目录">
      {items.map((item) => {
        const active = item.section === section
        return (
          <Link
            key={item.section}
            to={getSectionPath(item.section)}
            className={`topbar-nav-item${active ? ' is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

