import { createApp } from 'vue'
import type { App } from 'vue'
import NotificationViewport from './NotificationViewport.vue'
import { notificationState, pushNotification } from './notificationStore'
import type { NotificationOptions } from './notificationStore'

/**
 * 通知提醒（Vue 版，对应 React 版 ds/notification.tsx）
 *
 * 用法：
 *   notification.success({ title: '同步完成', description: '共导入 1,284 条', duration: 6000 })
 *   notification.open({ title: '有新工单', description: '待处理 3 件' })
 */
let hostApp: App | null = null

function ensureHost() {
  if (hostApp) return
  const container = document.createElement('div')
  container.setAttribute('data-ds-notification-host', '')
  document.body.appendChild(container)
  hostApp = createApp(NotificationViewport)
  hostApp.mount(container)
}

export const notification = {
  open(options: NotificationOptions) {
    ensureHost()
    return pushNotification(options)
  },
  success(options: Omit<NotificationOptions, 'type'>) {
    ensureHost()
    return pushNotification({ ...options, type: 'success' })
  },
  error(options: Omit<NotificationOptions, 'type'>) {
    ensureHost()
    return pushNotification({ ...options, type: 'error' })
  },
  warning(options: Omit<NotificationOptions, 'type'>) {
    ensureHost()
    return pushNotification({ ...options, type: 'warning' })
  },
  info(options: Omit<NotificationOptions, 'type'>) {
    ensureHost()
    return pushNotification({ ...options, type: 'info' })
  },
  destroy() {
    notificationState.items = []
  },
}

/** 组件内需要「卸载即清理」时用它，避免通知残留在下一屏 */
export function useNotificationCleanup() {
  return () => notification.destroy()
}

export type { NotificationItem, NotificationOptions, NotificationPlacement, NotificationType } from './notificationStore'
