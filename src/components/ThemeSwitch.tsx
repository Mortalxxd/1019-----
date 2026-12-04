import { useSyncExternalStore } from 'react'
import Icon from '../icons'
import { getTheme, setTheme, subscribeTheme, type ThemeName } from '../utils/theme'

const OPTIONS: { value: ThemeName; label: string }[] = [
  { value: 'light', label: '亮色' },
  { value: 'dark', label: '暗色' },
]

export default function ThemeSwitch() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, getTheme)

  return (
    <div className="theme-switch" role="group" aria-label="主题切换">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`theme-switch-item${theme === option.value ? ' is-active' : ''}`}
          aria-pressed={theme === option.value}
          onClick={() => setTheme(option.value)}
        >
          <Icon name={option.value === 'dark' ? 'moon' : 'sun'} size={14} />
          <span className="theme-switch-label">{option.label}</span>
        </button>
      ))}
    </div>
  )
}
