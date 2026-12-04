import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import Icon from '../../icons'
import StatusIcon from '../StatusIcon'

/**
 * 通知提醒：Notification
 *
 * 与 Message 的分工（见 .ai/DECISIONS.md D-111）：
 * - Message：一行短句，屏幕顶部居中，看完即走（「已保存」）。
 * - Notification：标题 + 正文 + 可选操作按钮，停在角落不挡主流程（「任务跑完了，去看报告」）。
 *
 * 用法（无需 Provider，直接调用）：
 *   notification.success({ title: '同步完成', description: '共导入 1,284 条', duration: 6000 })
 *   notification.open({ title: '有新工单', description: '待处理 3 件', action: <Button>去处理</Button> })
 */

export type NotificationType = 'success' | 'error' | 'warning' | 'info'
export type NotificationPlacement = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'

export interface NotificationOptions {
  title: ReactNode
  description?: ReactNode
  type?: NotificationType
  /** 毫秒，0 表示不自动关闭；默认 4500 */
  duration?: number
  placement?: NotificationPlacement
  /** 右下角操作区，通常放一个文字按钮 */
  action?: ReactNode
  closable?: boolean
  /** 同 key 的新通知替换旧通知 */
  key?: string
}

interface NotificationItem extends NotificationOptions {
  id: string
}

const MAX_COUNT = 4
const DEFAULT_DURATION = 4500

let seed = 0
let items: NotificationItem[] = []
const listeners = new Set<(next: NotificationItem[]) => void>()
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

function schedule(item: NotificationItem) {
  const duration = item.duration ?? DEFAULT_DURATION
  if (duration <= 0) return
  clearTimer(item.id)
  timers.set(
    item.id,
    window.setTimeout(() => remove(item.id), duration),
  )
}

function push(options: NotificationOptions) {
  const next: NotificationItem = { ...options, id: `n-${++seed}` }

  if (next.key) {
    const index = items.findIndex((item) => item.key === next.key)
    if (index >= 0) {
      items = items.map((item, i) => (i === index ? { ...next, id: item.id } : item))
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

/* ------------------------------------------------------------------- 容器 */

/**
 * 语义图标与全局提示共用同一个 StatusIcon：同一个「成功」在两种提示里必须是同一个图形，
 * 否则用户会以为它们代表两种不同的状态（见 .ai/DECISIONS.md D-115）。
 */
const TYPE_TONE: Record<NotificationType, 'primary' | 'success' | 'warning' | 'danger'> = {
  success: 'success',
  error: 'danger',
  warning: 'warning',
  info: 'primary',
}

function NotificationViewport() {
  const [list, setList] = useState<NotificationItem[]>(items)

  useEffect(() => {
    const listener = (next: NotificationItem[]) => setList(next)
    listeners.add(listener)
    setList(items)
    return () => {
      listeners.delete(listener)
    }
  }, [])

  if (!list.length) return null

  const groups: NotificationPlacement[] = ['top-right', 'bottom-right', 'top-left', 'bottom-left']

  return createPortal(
    <>
      {groups.map((placement) => {
        const bucket = list.filter((item) => (item.placement ?? 'top-right') === placement)
        if (!bucket.length) return null
        return (
          <div
            className={`ds-notification-region is-${placement}`}
            key={placement}
            role="status"
            aria-live="polite"
          >
            {bucket.map((item) => {
              const tone = TYPE_TONE[item.type ?? 'info']
              return (
                <div className={`ds-notification is-${tone}`} key={item.id} role="alert">
                  <span className="ds-notification-icon" aria-hidden="true">
                    <StatusIcon tone={tone} />
                  </span>
                  <div className="ds-notification-body">
                    <div className="ds-notification-title">{item.title}</div>
                    {item.description && <div className="ds-notification-desc">{item.description}</div>}
                    {item.action && <div className="ds-notification-action">{item.action}</div>}
                  </div>
                  {item.closable !== false && (
                    <button
                      type="button"
                      className="ds-notification-close"
                      aria-label="关闭通知"
                      onClick={() => remove(item.id)}
                    >
                      <Icon name="x" size={12} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )
      })}
    </>,
    document.body,
  )
}

let hostRoot: Root | null = null

function ensureHost() {
  if (hostRoot) return
  const container = document.createElement('div')
  container.setAttribute('data-ds-notification-host', '')
  document.body.appendChild(container)
  hostRoot = createRoot(container)
  hostRoot.render(<NotificationViewport />)
}

export const notification = {
  open(options: NotificationOptions) {
    ensureHost()
    return push(options)
  },
  success(options: Omit<NotificationOptions, 'type'>) {
    ensureHost()
    return push({ ...options, type: 'success' })
  },
  error(options: Omit<NotificationOptions, 'type'>) {
    ensureHost()
    return push({ ...options, type: 'error' })
  },
  warning(options: Omit<NotificationOptions, 'type'>) {
    ensureHost()
    return push({ ...options, type: 'warning' })
  },
  info(options: Omit<NotificationOptions, 'type'>) {
    ensureHost()
    return push({ ...options, type: 'info' })
  },
  close(id: string) {
    remove(id)
  },
  destroy() {
    items = []
    timers.forEach((timer) => window.clearTimeout(timer))
    timers.clear()
    emit()
  },
}

export function useNotificationCleanup() {
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      notification.destroy()
    }
  }, [])
}
