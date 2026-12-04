import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { createPortal } from 'react-dom'
import CloseIcon from '../CloseIcon'
import StatusIcon from '../StatusIcon'

/**
 * 全局提示：Message
 *
 * 口径（与 Toast 分工）：
 * - Message：页面顶部居中、可多条、可手动关闭、5 种类型（success / error / warning / info / loading）。
 * - Toast：沿用既有 `useToast`（底部、单条、轻提示），本文件不改动其行为。
 *
 * 用法（无需 Provider，直接调用）：
 *   import { message } from '../components/ds'
 *   message.success('已保存')
 *   message.loading('正在提交…', { key: 'submit' })
 *   message.success('提交成功', { key: 'submit' })   // 同 key 会原地替换
 *   message.destroy()
 */

export type MessageType = 'success' | 'error' | 'warning' | 'info' | 'loading'

export interface MessageOptions {
  type?: MessageType
  /** 毫秒；0 或 loading 类型表示不自动关闭。默认 3000 */
  duration?: number
  /** 同 key 的新消息会替换旧消息（常用于 loading → success 的原地切换） */
  key?: string
  closable?: boolean
}

interface MessageItem {
  id: string
  type: MessageType
  content: ReactNode
  duration: number
  closable: boolean
  key?: string
}

const MAX_COUNT = 5
const DEFAULT_DURATION = 3000

let seed = 0
let items: MessageItem[] = []
const listeners = new Set<(next: MessageItem[]) => void>()
const timers = new Map<string, number>()

function emit() {
  const snapshot = items
  listeners.forEach((listener) => listener(snapshot))
}

function clearTimer(id: string) {
  const timer = timers.get(id)
  if (timer !== undefined) {
    window.clearTimeout(timer)
    timers.delete(id)
  }
}

function remove(id: string) {
  clearTimer(id)
  items = items.filter((item) => item.id !== id)
  emit()
}

function schedule(item: MessageItem) {
  if (item.duration <= 0) return
  const timer = window.setTimeout(() => remove(item.id), item.duration)
  timers.set(item.id, timer)
}

function push(config: MessageOptions & { content: ReactNode }) {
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
    const index = items.findIndex((item) => item.key === config.key)
    if (index >= 0) {
      clearTimer(items[index].id)
      items = items.map((item, i) => (i === index ? { ...next, id: items[index].id } : item))
      emit()
      schedule(items[index])
      return items[index].id
    }
  }

  items = [...items, next].slice(-MAX_COUNT)
  emit()
  schedule(next)
  return next.id
}

/* ------------------------------------------------------------------ 容器 */

const TYPE_TONE: Record<MessageType, 'primary' | 'success' | 'warning' | 'danger' | 'loading'> = {
  success: 'success',
  error: 'danger',
  warning: 'warning',
  info: 'primary',
  loading: 'loading',
}

function MessageViewport() {
  const [list, setList] = useState<MessageItem[]>(items)

  useEffect(() => {
    const listener = (next: MessageItem[]) => setList(next)
    listeners.add(listener)
    setList(items)
    return () => {
      listeners.delete(listener)
    }
  }, [])

  if (list.length === 0) return null

  return createPortal(
    <div className="ds-message-region" role="status" aria-live="polite">
      {list.map((item) => {
        const tone = TYPE_TONE[item.type]
        return (
          <div className={`msg is-${tone} ds-message`} key={item.id}>
            <span className="msg-icon" aria-hidden="true">
              {tone === 'loading' ? <span className="msg-spinner" /> : <StatusIcon tone={tone} />}
            </span>
            <span className="msg-text">{item.content}</span>
            {item.closable && (
              <button type="button" className="msg-close" aria-label="关闭提示" onClick={() => remove(item.id)}>
                <CloseIcon />
              </button>
            )}
          </div>
        )
      })}
    </div>,
    document.body,
  )
}

let hostRoot: Root | null = null

function ensureHost() {
  if (hostRoot) return
  const container = document.createElement('div')
  container.setAttribute('data-ds-message-host', '')
  document.body.appendChild(container)
  hostRoot = createRoot(container)
  hostRoot.render(<MessageViewport />)
}

export const message = {
  open(config: MessageOptions & { content: ReactNode }) {
    ensureHost()
    return push(config)
  },
  success(content: ReactNode, options: MessageOptions = {}) {
    ensureHost()
    return push({ ...options, content, type: 'success' })
  },
  error(content: ReactNode, options: MessageOptions = {}) {
    ensureHost()
    return push({ ...options, content, type: 'error' })
  },
  warning(content: ReactNode, options: MessageOptions = {}) {
    ensureHost()
    return push({ ...options, content, type: 'warning' })
  },
  info(content: ReactNode, options: MessageOptions = {}) {
    ensureHost()
    return push({ ...options, content, type: 'info' })
  },
  loading(content: ReactNode, options: MessageOptions = {}) {
    ensureHost()
    return push({ ...options, content, type: 'loading', duration: 0 })
  },
  destroy(id?: string) {
    if (id) {
      remove(id)
      return
    }
    items.forEach((item) => clearTimer(item.id))
    items = []
    emit()
  },
}

/** 组件内需要「卸载即清理」时用它，避免提示残留在下一屏 */
export function useMessageCleanup() {
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      message.destroy()
    }
  }, [])
}
