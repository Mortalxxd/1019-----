import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getScrollTop, saveScrollTop, saveSectionPath } from '../utils/sectionMemory'

/**
 * 挂在路由内部：进入页面时恢复该路径记录的滚动位置，滚动时持续记录。
 * 只作用于可滚动的 .main 容器，不影响弹窗内部滚动。
 */
export default function SectionMemory() {
  const { pathname } = useLocation()

  useEffect(() => {
    const main = document.querySelector<HTMLElement>('.main')
    if (!main) return

    saveSectionPath(pathname)

    const saved = getScrollTop(pathname)
    const timers: number[] = []
    let frame = 0

    // 首次渲染时内容高度可能还没撑开，分几帧重试，避免恢复被夹到 0
    const restore = (attempt: number) => {
      if (saved <= 0) return
      main.scrollTop = saved
      if (Math.abs(main.scrollTop - saved) > 2 && attempt < 4) {
        timers.push(window.setTimeout(() => restore(attempt + 1), 120))
      }
    }

    frame = window.requestAnimationFrame(() => {
      frame = 0
      restore(0)
    })

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        saveScrollTop(pathname, main.scrollTop)
      })
    }

    main.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      timers.forEach((timer) => window.clearTimeout(timer))
      // 节点已卸载时 scrollTop 会归零，用 isConnected 防止把正常位置覆盖成 0
      if (main.isConnected) saveScrollTop(pathname, main.scrollTop)
      main.removeEventListener('scroll', onScroll)
    }
  }, [pathname])

  return null
}
