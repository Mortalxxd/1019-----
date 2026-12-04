/** 主题：挂在根元素的 data-theme 上，样式层只认这个属性（与 React 版 utils/theme.ts 同口径） */
export type ThemeName = 'light' | 'dark'

const STORAGE_KEY = 'tb-theme'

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

export function getTheme(): ThemeName {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function setTheme(theme: ThemeName) {
  document.documentElement.dataset.theme = theme
  persist(theme)
}

/** 启动时同步一次：把本地偏好写到根元素 */
export function initTheme() {
  const stored = readStored()
  document.documentElement.dataset.theme = stored
  return stored
}
