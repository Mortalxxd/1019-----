/**
 * 颜色字段：中台颜色选择器的薄封装。
 *
 * 历史：中台此前没有取色器，这里只好用「色块 + 主题色板 + 手填十六进制」凑合
 * （原生 input[type=color] 会绕开规范）。2026-11-25 中台补了 ColorPicker（D-104），
 * 这里改为直接复用，只为保住右栏 `.sc-field` 的「标签 + 控件」栅格。
 *
 * 预设色板走当前大屏主题的 palette，不另外维护一份。
 */

import { ColorPicker } from '../../components/ds'

export default function ScreenColorField({
  label,
  value,
  palette,
  onChange,
}: {
  label: string
  value: string
  palette: string[]
  onChange: (value: string) => void
}) {
  return (
    <div className="sc-field">
      <span>{label}</span>
      <ColorPicker ariaLabel={label} value={value} presets={palette} onChange={onChange} allowClear />
    </div>
  )
}

