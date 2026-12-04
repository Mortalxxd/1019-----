import { createApp } from 'vue'
import type { App, VNode } from 'vue'
import MessageViewport from './MessageViewport.vue'
import { messageState, pushMessage, removeMessage } from './messageStore'
import type { MessageItem, MessageOptions, MessageType } from './messageStore'

/**
 * 全局提示（Vue 版，对应 React 版 ds/message.tsx）
 *
 * 用法：
 *   import { message } from '@jiaotongbang/ds-vue'
 *   message.success('已保存')
 *   message.loading('正在提交…', { key: 'submit' })
 *   message.success('提交成功', { key: 'submit' })   // 同 key 原地替换
 *   message.destroy()
 */
let hostApp: App | null = null

function ensureHost() {
  if (hostApp) return
  const container = document.createElement('div')
  container.setAttribute('data-ds-message-host', '')
  document.body.appendChild(container)
  hostApp = createApp(MessageViewport)
  hostApp.mount(container)
}

export const message = {
  open(config: MessageOptions & { content: string | VNode }) {
    ensureHost()
    return pushMessage(config)
  },
  success(content: string | VNode, options: MessageOptions = {}) {
    ensureHost()
    return pushMessage({ ...options, content, type: 'success' as MessageType })
  },
  error(content: string | VNode, options: MessageOptions = {}) {
    ensureHost()
    return pushMessage({ ...options, content, type: 'error' as MessageType })
  },
  warning(content: string | VNode, options: MessageOptions = {}) {
    ensureHost()
    return pushMessage({ ...options, content, type: 'warning' as MessageType })
  },
  info(content: string | VNode, options: MessageOptions = {}) {
    ensureHost()
    return pushMessage({ ...options, content, type: 'info' as MessageType })
  },
  loading(content: string | VNode, options: MessageOptions = {}) {
    ensureHost()
    return pushMessage({ ...options, content, type: 'loading' as MessageType, duration: 0 })
  },
  destroy(id?: string) {
    if (id) {
      removeMessage(id)
      return
    }
    messageState.items = []
  },
}

/** 组件内需要「卸载即清理」时用它，避免提示残留在下一屏 */
export function useMessageCleanup() {
  return () => message.destroy()
}

export type { MessageItem, MessageOptions, MessageType }
