import { reactive } from 'vue'
import type { VNode } from 'vue'

/** 全局提示的状态仓库（与 React 版 message.tsx 的模块级 store 同一口径） */
export type MessageType = 'success' | 'error' | 'warning' | 'info' | 'loading'

export interface MessageOptions {
  type?: MessageType
  /** 毫秒；0 或 loading 类型表示不自动关闭。默认 3000 */
  duration?: number
  /** 同 key 的新消息会替换旧消息（常用于 loading → success 的原地切换） */
  key?: string
  closable?: boolean
}

export interface MessageItem {
  id: string
  type: MessageType
  content: string | VNode
  duration: number
  closable: boolean
  key?: string
}

export const MAX_COUNT = 5
export const DEFAULT_DURATION = 3000

export const messageState = reactive<{ items: MessageItem[] }>({ items: [] })

let seed = 0
const timers = new Map<string, number>()

function clearTimer(id: string) {
  const timer = timers.get(id)
  if (timer !== undefined) {
    window.clearTimeout(timer)
    timers.delete(id)
  }
}

export function removeMessage(id: string) {
  clearTimer(id)
  messageState.items = messageState.items.filter((item) => item.id !== id)
}

function schedule(item: MessageItem) {
  if (item.duration <= 0) return
  const timer = window.setTimeout(() => removeMessage(item.id), item.duration)
  timers.set(item.id, timer)
}

export function pushMessage(config: MessageOptions & { content: string | VNode }): string {
  const type = config.type ?? 'info'
  const duration = type === 'loading' ? 0 : (config.duration ?? DEFAULT_DURATION)
  const next: MessageItem = {
    id: config.key ? `k-${config.key}` : `m-${++seed}`,
    type,
    content: config.content,
    duration,
    closable: config.closable ?? true,
    key: config.key,
  }

  if (config.key) {
    const index = messageState.items.findIndex((item) => item.key === config.key)
    if (index >= 0) {
      const keptId = messageState.items[index].id
      clearTimer(keptId)
      messageState.items = messageState.items.map((item, i) => (i === index ? { ...next, id: keptId } : item))
      const replaced = messageState.items.find((item) => item.id === keptId)
      if (replaced) schedule(replaced)
      return keptId
    }
  }

  messageState.items = [...messageState.items, next].slice(-MAX_COUNT)
  schedule(next)
  return next.id
}
