/** 浮层定位与跟随（Dropdown / 下拉面板共用一套；与 React 版 ds/floating.ts 同口径） */
export type FloatingPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'

export interface ClipRect {
  left: number
  top: number
  right: number
  bottom: number
}

export interface PanelPosition {
  top: number
  left: number
}

const PANEL_GAP = 4
const VIEWPORT_PAD = 8

export function getClipRect(el: HTMLElement): ClipRect {
  let left = 0
  let top = 0
  let right = window.innerWidth
  let bottom = window.innerHeight
  let parent = el.parentElement
  while (parent) {
    const style = getComputedStyle(parent)
    if (style.overflowX !== 'visible' || style.overflowY !== 'visible') {
      const rect = parent.getBoundingClientRect()
      left = Math.max(left, rect.left)
      top = Math.max(top, rect.top)
      right = Math.min(right, rect.right)
      bottom = Math.min(bottom, rect.bottom)
    }
    const escapesAncestor = style.position === 'fixed' || style.transform !== 'none' || style.filter !== 'none'
    if (escapesAncestor) break
    parent = parent.parentElement
  }
  return { left, top, right, bottom }
}

/** 算出面板坐标；触发器已被裁掉时返回 null（调用方应关闭面板） */
export function computePanelPosition(
  panel: HTMLElement,
  anchorEl: HTMLElement,
  placement: FloatingPlacement,
): PanelPosition | null {
  const anchor = anchorEl.getBoundingClientRect()
  const clip = getClipRect(anchorEl)

  if (anchor.bottom <= clip.top || anchor.top >= clip.bottom || anchor.right <= clip.left || anchor.left >= clip.right) {
    return null
  }

  const width = panel.offsetWidth
  const height = panel.offsetHeight
  const wantAbove = placement.startsWith('top')
  const wantEnd = placement.endsWith('end')

  const spaceBelow = clip.bottom - anchor.bottom
  const spaceAbove = anchor.top - clip.top

  const roomy = Math.max(spaceBelow, spaceAbove) >= height + PANEL_GAP + VIEWPORT_PAD
  const bounds = roomy ? clip : { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }

  let placeAbove = wantAbove
  if (wantAbove) {
    if (spaceAbove < height + PANEL_GAP) placeAbove = spaceAbove > spaceBelow
  } else if (spaceBelow < height + PANEL_GAP) {
    placeAbove = spaceAbove > spaceBelow
  }

  const top = placeAbove
    ? Math.max(bounds.top + VIEWPORT_PAD, anchor.top - height - PANEL_GAP)
    : Math.min(anchor.bottom + PANEL_GAP, bounds.bottom - height - VIEWPORT_PAD)
  const rawLeft = wantEnd ? anchor.right - width : anchor.left
  const left = Math.min(Math.max(bounds.left + VIEWPORT_PAD, rawLeft), bounds.right - width - VIEWPORT_PAD)
  return { top, left }
}
