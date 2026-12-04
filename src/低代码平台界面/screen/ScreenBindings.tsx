/**
 * 左栏③：数据。
 *
 * 原型这里的「新建数据绑定」接的是 SQLite 示例服务；本项目用本地种子，
 * 因此列表只做三件事：看到有哪些绑定、被几个组件引用、编辑或删除。
 */

import { SCREEN_ASSETS } from './screenAssets'
import type { ScreenBinding, ScreenDoc } from './screenData'

export default function ScreenBindings({
  doc,
  onOpen,
  onDelete,
}: {
  doc: ScreenDoc
  onOpen: (binding: ScreenBinding | null) => void
  onDelete: (binding: ScreenBinding) => void
}) {
  const usage = (id: string) =>
    doc.pages.flatMap((page) => page.components).filter((component) => component.bindingId === id).length

  return (
    <div className="sc-panel-body">
      <button type="button" className="sc-primary" onClick={() => onOpen(null)} data-testid="screen-binding-new">
        ＋ 新建数据绑定
      </button>
      {doc.bindings.length === 0 && <p className="sc-info">还没有绑定，图表与指标卡会显示「待绑定数据」。</p>}
      {doc.bindings.map((binding) => {
        const asset = SCREEN_ASSETS.find((item) => item.id === binding.sourceId)
        return (
          <div
            key={binding.id}
            className="sc-binding-item"
            role="button"
            tabIndex={0}
            onClick={() => onOpen(binding)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') onOpen(binding)
            }}
          >
            <b>{binding.name}</b>
            <small>
              {asset ? asset.kind === 'metric' ? '指标数据' : asset.kind === 'api' ? 'API' : '标准数据' : binding.kind}
              {' · '}
              {usage(binding.id)} 个组件
            </small>
            <small>{asset ? `${asset.grain} · 水位 ${asset.period}` : '来源已失效'}</small>
            <button
              type="button"
              className="sc-link-danger"
              onClick={(event) => {
                event.stopPropagation()
                onDelete(binding)
              }}
            >
              删除
            </button>
          </div>
        )
      })}
    </div>
  )
}
