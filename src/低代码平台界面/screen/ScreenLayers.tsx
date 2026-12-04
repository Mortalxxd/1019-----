/**
 * 左栏②：页面大纲。
 *
 * 口径取自原型 `.component-outline`：只有组件名称，一处一个可点项，
 * 点击即选中该组件。锁定 / 隐藏 / 上下移动这类操作原型里没有，这里也不提供。
 * 顺序按 z 从高到低，与画布叠放一致。
 */

import { SCREEN_REGISTRY, type ScreenPage } from './screenData'

/** 显示名取组件库登记名称，不把类型标识暴露到界面 */
function typeLabel(type: string) {
  return SCREEN_REGISTRY.find((item) => item.type === type)?.name ?? '组件'
}

export default function ScreenLayers({
  page,
  selection,
  onSelect,
}: {
  page: ScreenPage
  selection: string[]
  onSelect: (ids: string[]) => void
}) {
  const layers = [...page.components].sort((a, b) => b.z - a.z)

  if (!layers.length) {
    return (
      <div className="sc-outline-list">
        <p className="sc-info">当前页还没有组件，先从「组件库」里添加。</p>
      </div>
    )
  }

  return (
    <nav className="sc-outline-list" aria-label="页面组件大纲">
      {layers.map((component) => (
        <button
          key={component.id}
          type="button"
          className={selection.includes(component.id) ? 'is-active' : ''}
          onClick={() => onSelect([component.id])}
          aria-label={`${component.title}（${typeLabel(component.type)}）`}
          data-testid={`outline-${component.id}`}
        >
          {component.title}
        </button>
      ))}
    </nav>
  )
}
