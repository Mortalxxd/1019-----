import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

/**
 * 自绘浮层的定位与跟随（Dropdown / IconPicker 共用一套）。
 *
 * 三条硬规则（见 .ai/DECISIONS.md D-063 / D-066）：
 * 1. 只持有锚点「元素引用」，坐标每次现读矩形 —— 存 DOMRect 快照的话滚动后会停在原地。
 * 2. 摆放夹在「视口 ∩ 所有裁剪祖先」里 —— 应用外壳滚动在内容区，上边界就是顶栏下沿，
 *    面板因此不会盖住顶栏；顶栏内的触发器没有滚动祖先，clip 退化为视口，行为不变。
 * 3. 锚点被裁掉就收起 —— 触发器已经看不见时面板不能继续飘着。
 */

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
    // 固定定位（或带 transform/filter 等）的祖先已经是「新的视口」：
    // 再往上的容器不会再裁它，继续求交集只会把可见区算小（低代码平台的弹窗层就踩过这个坑）。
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

  if (
    anchor.bottom <= clip.top ||
    anchor.top >= clip.bottom ||
    anchor.right <= clip.left ||
    anchor.left >= clip.right
  ) {
    return null
  }

  const width = panel.offsetWidth
  const height = panel.offsetHeight
  const wantAbove = placement.startsWith('top')
  const wantEnd = placement.endsWith('end')

  const spaceBelow = clip.bottom - anchor.bottom
  const spaceAbove = anchor.top - clip.top

  // 滚动区里放得下就夹在滚动区里；放不下才退回整个视口，宁可溢出也不判死
  const roomy = Math.max(spaceBelow, spaceAbove) >= height + PANEL_GAP + VIEWPORT_PAD
  const bounds = roomy ? clip : { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }

  // 期望方向放不下时翻到另一侧；两侧都不够就贴边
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

/**
 * 固定定位浮层：返回挂面板用的 ref 与坐标。
 * 滚动 / 缩放同步重算（不走 rAF：后台标签页里 rAF 会被饿死，面板会停在旧坐标）。
 */
export function useFixedPanel(
  anchorEl: HTMLElement | null,
  placement: FloatingPlacement,
  onDismiss: () => void,
) {
  const panelRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<PanelPosition>({ top: 0, left: 0 })

  const place = useCallback(() => {
    const panel = panelRef.current
    if (!panel || !anchorEl) return
    const next = computePanelPosition(panel, anchorEl, placement)
    if (!next) {
      onDismiss()
      return
    }
    setPosition((prev) => (prev.top === next.top && prev.left === next.left ? prev : next))
  }, [anchorEl, placement, onDismiss])

  useLayoutEffect(() => {
    place()
  }, [place])

  useEffect(() => {
    const onMove = () => place()
    window.addEventListener('scroll', onMove, true)
    window.addEventListener('resize', onMove)
    return () => {
      window.removeEventListener('scroll', onMove, true)
      window.removeEventListener('resize', onMove)
    }
  }, [place])

  return { panelRef, position }
}
