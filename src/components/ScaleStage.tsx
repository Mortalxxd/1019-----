import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

interface ScaleStageProps {
  /** 设计稿宽度，内部内容按这个宽度排版 */
  designWidth: number
  /** 设计稿高度，用于按比例换算容器高度 */
  designHeight: number
  /** 最大缩放比，避免大屏上放得过大 */
  maxScale?: number
  /** 可用高度上限（px）：缩放后的高度不超过这个值，用于浮层里同时受宽高约束 */
  maxHeight?: number
  /** 外部直接给定的缩放比：传入后不再自行测量（浮层等宽度可预先算出的场景） */
  fixedScale?: number
  className?: string
  children: ReactNode
}

/**
 * 等比缩放舞台：按容器实测宽度算出缩放比，用 transform: scale 缩放固定尺寸的设计稿。
 * 用 transform 而不是 zoom，是因为 transform 不参与布局、不会反向影响容器宽度，
 * 避免「缩放改变内容宽度 → 容器重新测量 → 缩放再变化」的抖动。
 *
 * 首帧测量可能早于左侧「本页目录」落位（目录占位会让正文列变窄），
 * 因此除 ResizeObserver 外还补了下一帧、字体就绪与一次延时兜底重测。
 */
export default function ScaleStage({
  designWidth,
  designHeight,
  maxScale = 0.85,
  maxHeight,
  className,
  children,
}: ScaleStageProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(maxScale)
  /** 布局稳定前先隐藏内容，避免用户看到缩放比被纠正的跳变 */
  const [ready, setReady] = useState(false)

  useLayoutEffect(() => {
    const element = stageRef.current
    if (!element) return

    let frame = 0
    let timer = 0

    const update = () => {
      const width = element.clientWidth
      if (!width) return
      const byWidth = width / designWidth
      const byHeight = maxHeight ? maxHeight / designHeight : Number.POSITIVE_INFINITY
      const next = Math.min(maxScale, byWidth, byHeight)
      const rounded = Math.floor(next * 10000) / 10000
      setScale((current) => (Math.abs(current - rounded) < 0.0001 ? current : rounded))
    }

    const schedule = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(update)
    }

    update()
    schedule()
    // 首帧测量可能早于左侧「本页目录」落位；再用短轮询兜底校正，
    // 避免个别环境下 ResizeObserver 不回调时缩放比停留在旧值
    timer = window.setTimeout(() => {
      update()
      setReady(true)
    }, 260)

    let ticks = 0
    const poll = window.setInterval(() => {
      update()
      ticks += 1
      if (ticks >= 8) window.clearInterval(poll)
    }, 120)

    const observer = new ResizeObserver(update)
    observer.observe(element)
    window.addEventListener('resize', schedule)

    let cancelled = false
    document.fonts?.ready.then(() => {
      if (!cancelled) update()
    })

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      window.clearInterval(poll)
      observer.disconnect()
      window.removeEventListener('resize', schedule)
    }
  }, [designWidth, designHeight, maxScale, maxHeight])

  return (
    <div
      className={`scale-stage${className ? ` ${className}` : ''}`}
      ref={stageRef}
      style={{ height: Math.round(designHeight * scale) }}
    >
      <div
        className="scale-stage-inner"
        style={{ width: designWidth, transform: `scale(${scale})`, opacity: ready ? 1 : 0 }}
      >
        {children}
      </div>
    </div>
  )
}
