import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * 为「挂载即播放展开动画」的浮层补上收起动画：
 * closing 为 true 时保持挂载并加上 is-closing 类，等动画播完（或兜底超时）再真正卸载。
 */
export function useClosingTransition(onClosed: () => void, duration = 320) {
  const [closing, setClosing] = useState(false)
  const onClosedRef = useRef(onClosed)

  useEffect(() => {
    onClosedRef.current = onClosed
  }, [onClosed])

  const startClosing = useCallback(() => setClosing(true), [])
  const cancelClosing = useCallback(() => setClosing(false), [])
  const endClosing = useCallback(() => {
    setClosing(false)
    onClosedRef.current()
  }, [])

  useEffect(() => {
    if (!closing) return
    const timer = window.setTimeout(endClosing, duration)
    return () => window.clearTimeout(timer)
  }, [closing, duration, endClosing])

  return { closing, startClosing, cancelClosing, endClosing }
}
