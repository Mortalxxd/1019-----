const START_CLASS = 'is-scroll-start'
const END_CLASS = 'is-scroll-end'
const SCROLLABLE_CLASS = 'is-scrollable'
/** 亚像素滚动会带来 1px 内的误差，留一点容差 */
const EDGE_TOLERANCE = 1

/**
 * 根据横向滚动能力与位置给滚动容器打三个类：
 *
 * - `is-scrollable`：内容确实超出容器（能横向滚动）
 * - `is-scroll-start` / `is-scroll-end`：已经滚到两端，那一侧没有内容被固定列遮挡
 *
 * 固定列的投影默认隐藏（见 pages.css），只有「可滚动且不在该端」时才显示。
 * 之所以默认隐藏而不是默认显示：首帧渲染时本模块的 JS 还没执行，
 * 若 CSS 默认 opacity:1，每张表都会先闪一下投影再淡出（页面加载时的可见抖动）。
 */
export function syncScrollEdges(element: HTMLElement) {
  const max = element.scrollWidth - element.clientWidth
  const scrollable = max > EDGE_TOLERANCE
  const atStart = element.scrollLeft <= EDGE_TOLERANCE
  const atEnd = max <= EDGE_TOLERANCE || element.scrollLeft >= max - EDGE_TOLERANCE
  element.classList.toggle(SCROLLABLE_CLASS, scrollable)
  element.classList.toggle(START_CLASS, atStart)
  element.classList.toggle(END_CLASS, atEnd)
}

/** 监听滚动与尺寸变化，返回取消监听的函数 */
export function watchScrollEdges(element: HTMLElement) {
  syncScrollEdges(element)

  const onScroll = () => syncScrollEdges(element)
  element.addEventListener('scroll', onScroll, { passive: true })

  const observer = new ResizeObserver(() => syncScrollEdges(element))
  observer.observe(element)

  return () => {
    element.removeEventListener('scroll', onScroll)
    observer.disconnect()
  }
}
