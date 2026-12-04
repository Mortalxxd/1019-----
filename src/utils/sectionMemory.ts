/**
 * 一级目录（中台规范 / 低代码平台 / 数据底座）切换时的位置记忆。
 * 记住每个目录最后停留的路径，以及该路径下主内容区的滚动位置。
 */

export type SectionKey = 'spec' | 'lowcode' | 'data'

const SECTION_KEYS: SectionKey[] = ['spec', 'lowcode', 'data']
const DEFAULT_PATH: Record<SectionKey, string> = {
  spec: '/',
  lowcode: '/lowcode',
  data: '/data',
}

const PATH_KEY = 'jtb-nav-section-path'
const SCROLL_KEY = 'jtb-nav-scroll-map'

export function sectionOf(pathname: string): SectionKey {
  if (pathname.startsWith('/lowcode')) return 'lowcode'
  if (pathname.startsWith('/data')) return 'data'
  return 'spec'
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* 存储不可用时静默降级，不影响导航 */
  }
}

export function getSectionPath(section: SectionKey): string {
  const map = readJson<Partial<Record<SectionKey, string>>>(PATH_KEY, {})
  const path = map[section]
  if (!path) return DEFAULT_PATH[section]
  return sectionOf(path) === section ? path : DEFAULT_PATH[section]
}

export function saveSectionPath(pathname: string) {
  const section = sectionOf(pathname)
  const map = readJson<Partial<Record<SectionKey, string>>>(PATH_KEY, {})
  if (map[section] === pathname) return
  map[section] = pathname
  writeJson(PATH_KEY, map)
}

export function getScrollTop(pathname: string): number {
  const map = readJson<Record<string, number>>(SCROLL_KEY, {})
  return typeof map[pathname] === 'number' ? map[pathname] : 0
}

export function saveScrollTop(pathname: string, top: number) {
  const map = readJson<Record<string, number>>(SCROLL_KEY, {})
  if (map[pathname] === top) return
  map[pathname] = top
  writeJson(SCROLL_KEY, map)
}

export const SECTION_ORDER = SECTION_KEYS
