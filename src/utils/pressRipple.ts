const PRESS_CLASS = 'is-pressing'
/** 与 CSS 中 ds-press-ring 动画时长保持一致 */
const PRESS_DURATION = 420

let bound = false

/**
 * 复选框 / 单选框的聚焦是「按下瞬间」的一次性动效：
 * 按下时临时加上 is-pressing 让光晕扩散并淡出，动画结束后立刻移除，
 * 不保留常驻的聚焦描边，避免点击后一直带着一圈外发光。
 */
export function initPressRipple() {
  if (bound) return
  bound = true

  document.addEventListener(
    'pointerdown',
    (event) => {
      const element = event.target as HTMLElement | null
      const direct = element?.closest<HTMLInputElement>('.ds-checkbox, .ds-radio')
      // 点击文字时事件目标是 label，需要回查 label 内的控件
      const label = direct ? null : element?.closest<HTMLLabelElement>('label')
      const control = direct ?? label?.querySelector<HTMLInputElement>('.ds-checkbox, .ds-radio') ?? null
      if (!control || control.disabled) return

      // 连续点击时先复位再重新播放，保证每次按下都有一圈新的光晕
      control.classList.remove(PRESS_CLASS)
      void control.offsetWidth
      control.classList.add(PRESS_CLASS)
      window.setTimeout(() => control.classList.remove(PRESS_CLASS), PRESS_DURATION)
    },
    { passive: true },
  )
}
