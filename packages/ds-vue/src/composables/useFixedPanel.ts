import { onBeforeUnmount, ref, watch, nextTick, type Ref } from 'vue'
import { computePanelPosition, type FloatingPlacement, type PanelPosition } from './floating'

/**
 * 固定定位浮层：面板挂到 body 上，随滚动 / 缩放重算坐标。
 * 与 React 版 ds/floating.ts 的 useFixedPanel 同口径：触发器被裁掉时自动收起，
 * 滚动监听走捕获阶段（嵌套滚动容器也能同步到）。
 */
export function useFixedPanel(
  open: Ref<boolean>,
  anchor: Ref<HTMLElement | null>,
  placement: FloatingPlacement,
  onDismiss: () => void,
) {
  const panelRef = ref<HTMLDivElement | null>(null)
  const position = ref<PanelPosition>({ top: 0, left: 0 })

  function place() {
    const panel = panelRef.value
    const anchorEl = anchor.value
    if (!panel || !anchorEl) return
    const next = computePanelPosition(panel, anchorEl, placement)
    if (!next) {
      onDismiss()
      return
    }
    if (next.top !== position.value.top || next.left !== position.value.left) position.value = next
  }

  const onMove = () => place()

  function bind(next: boolean) {
    window.removeEventListener('scroll', onMove, true)
    window.removeEventListener('resize', onMove)
    if (!next) return
    window.addEventListener('scroll', onMove, true)
    window.addEventListener('resize', onMove)
  }

  watch(
    open,
    async (next) => {
      bind(next)
      if (!next) return
      await nextTick()
      place()
    },
    { flush: 'post' },
  )

  onBeforeUnmount(() => bind(false))

  return { panelRef, position, place }
}
