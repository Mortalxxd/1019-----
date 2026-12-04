/**
 * 左栏：组件库 / 页面大纲。
 *
 * 口径取自原型「页面设计 → 大屏设计」左栏（`pages.js` 的 `.component-palette`）：
 * 顶部两个分段页签 → 组件库标题（含类目数）→ 四个分组 → 底部三行提示；
 * 卡片两列、图标在上、淡底，点击与拖入都能添加。「页面大纲」接管原图层能力。
 */

import { useState } from 'react'
import { Tabs } from '../../components/ds'
import Icon from '../../低代码平台/icons'
import ScreenLayers from './ScreenLayers'
import {
  SCREEN_GROUPS,
  SCREEN_PALETTE_ITEMS,
  SCREEN_DRAG_MIME,
  type ScreenComponentType,
  type ScreenPage,
} from './screenData'

interface ScreenPaletteProps {
  page: ScreenPage
  selection: string[]
  onAdd: (type: ScreenComponentType) => void
  onSelect: (ids: string[]) => void
}

export default function ScreenPalette({ page, selection, onAdd, onSelect }: ScreenPaletteProps) {
  const [tab, setTab] = useState<'components' | 'outline'>('components')

  return (
    <div className="sc-palette-panel">
      <div className="sc-outline-tabs">
        <Tabs
          ariaLabel="左栏面板"
          size="sm"
          value={tab}
          onChange={(key) => setTab(key as 'components' | 'outline')}
          items={[
            { key: 'components', label: '组件库' },
            { key: 'outline', label: '页面大纲' },
          ]}
        />
      </div>

      {tab === 'components' ? (
        <div className="sc-palette-scroll">
          <div className="sc-palette-title">
            组件库 <span>{SCREEN_PALETTE_ITEMS.length} 类组件</span>
          </div>
          {SCREEN_GROUPS.map((group) => {
            const items = SCREEN_PALETTE_ITEMS.filter((item) => item.group === group)
            if (!items.length) return null
            return (
              <section className="sc-palette-group" key={group}>
                <h4>{group}</h4>
                <div className="sc-palette">
                  {items.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      className="sc-palette-item"
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = 'copy'
                        event.dataTransfer.setData(SCREEN_DRAG_MIME, item.type)
                        event.dataTransfer.setData('text/plain', item.type)
                      }}
                      onClick={() => onAdd(item.type)}
                      data-testid={`screen-add-${item.type}`}
                    >
                      <Icon className="sc-palette-icon" name={item.icon} size={17} />
                      <span>{item.name}</span>
                    </button>
                  ))}
                </div>
              </section>
            )
          })}
          <p className="sc-palette-note">
            点击或拖入组件
            <br />
            自定义操作使用“按钮”
            <br />
            流程办理按钮由系统提供
          </p>
        </div>
      ) : (
        <ScreenLayers page={page} selection={selection} onSelect={onSelect} />
      )}
    </div>
  )
}
