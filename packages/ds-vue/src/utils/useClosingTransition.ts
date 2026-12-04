import { onBeforeUnmount, ref } from 'vue'

/**
 * 为「挂载即播放展开动画」的浮层补上收起动画（Vue 版，与 React 的 useClosingTransition 同口径）：
 * closing 为 true 时保持挂载并加上 is-closing 类，等动画播完（或兜底超时）再真正卸载。
 */
export function useClosingTransition(onClosed: () => void, duration = 320) {
  const closing = ref(false)
  let timer: number | undefined

  const clear = () => {
    if (timer !== undefined) {
      window.clearTimeout(timer)
      timer = undefined
    }
  }

  const startClosing = () => {
    closing.value = true
    clear()
    timer = window.setTimeout(() => {
      closing.value = false
      onClosed()
    }, duration)
  }

  const cancelClosing = () => {
    clear()
    closing.value = false
  }

  const endClosing = () => {
    clear()
    closing.value = false
    onClosed()
  }

  onBeforeUnmount(clear)

  return { closing, startClosing, cancelClosing, endClosing }
}
