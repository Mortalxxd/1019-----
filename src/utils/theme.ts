export type ThemeName = 'light' | 'dark'

const STORAGE_KEY = 'tb-theme'

const listeners = new Set<(theme: ThemeName) => void>()
let currentTheme: ThemeName = 'light'

function readStored(): ThemeName {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function persist(theme: ThemeName) {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    /* file:// 或隐私模式下写入失败时忽略，仅本次会话生效 */
  }
}

/** 主题挂在根元素上，样式层只认 data-theme，不依赖 React 状态 */
function apply(theme: ThemeName) {
  document.documentElement.dataset.theme = theme
}

export function getTheme(): ThemeName {
  return currentTheme
}

export function subscribeTheme(listener: (theme: ThemeName) => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setTheme(theme: ThemeName) {
  if (theme === currentTheme) return
  currentTheme = theme
  apply(theme)
  persist(theme)
  listeners.forEach((listener) => listener(theme))
}

/** 启动时同步一次：把本地偏好写到根元素，并广播给已挂载的订阅者 */
export function initTheme() {
  const stored = readStored()
  currentTheme = stored
  apply(stored)
}
