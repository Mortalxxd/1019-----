import { reactive } from 'vue'
import type { VNode } from 'vue'

/**
 * 通知提醒的状态仓库（对应 React 版 notification.tsx 的模块级 store）。
 * 与 Message 的分工（D-111）：Message 一行短句居中即走；Notification 标题 + 正文 + 操作，停在角落。
 */
export type NotificationType = 'success' | 'error' | 'warning' | 'info'
export type NotificationPlacement = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'

export interface NotificationOptions {
  title: string | VNode
  description?: string | VNode
  type?: NotificationType
  /** 毫秒，0 表示不自动关闭；默认 4500 */
  duration?: number
  placement?: NotificationPlacement
  /** 右下角操作区，通常放一个文字按钮 */
  action?: VNode
  closable?: boolean
  /** 同 key 的新通知替换旧通知 */
  key?: string
}

export interface NotificationItem extends NotificationOptions {
  id: string
}

export const MAX_COUNT = 4
export const DEFAULT_DURATION = 4500

export const notificationState = reactive<{ items: NotificationItem[] }>({ items: [] })

let seed = 0
const timers = new Map<string, number>()

function clearTimer(id: string) {
  const timer = timers.get(id)
  if (timer !== undefined) {
    window.clearTimeout(timer)
    timers.delete(id)
  }
}

export function removeNotification(id: string) {
  clearTimer(id)
  notificationState.items = notificationState.items.filter((item) => item.id !== id)
}

function schedule(item: NotificationItem) {
  const duration = item.duration ?? DEFAULT_DURATION
  if (duration <= 0) return
  clearTimer(item.id)
  timers.set(
    item.id,
    window.setTimeout(() => removeNotification(item.id), duration),
  )
}

export function pushNotification(options: NotificationOptions): string {
  const next: NotificationItem = { ...options, id: `n-${++seed}` }

  if (next.key) {
    const index = notificationState.items.findIndex((item) => item.key === next.key)
    if (index >= 0) {
      const keptId = notificationState.items[index].id
      notificationState.items = notificationState.items.map((item, i) =>
        i === index ? { ...next, id: keptId } : item,
      )
      const replaced = notificationState.items.find((item) => item.id === keptId)
      if (replaced) schedule(replaced)
      return keptId
    }
  }

  notificationState.items = [...notificationState.items, next].slice(-MAX_COUNT)
  schedule(next)
  return next.id
}
