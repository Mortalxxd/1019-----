<script setup lang="ts">
import { computed } from 'vue'
import StatusIcon from './StatusIcon.vue'
import Icon from '../icons/Icon.vue'
import { messageState, removeMessage } from './messageStore'
import type { MessageType } from './messageStore'

/** 全局提示容器：页面顶部居中、可多条，图标沿用全局提示的语义图标 */
const TYPE_TONE: Record<MessageType, 'primary' | 'success' | 'warning' | 'danger' | 'loading'> = {
  success: 'success',
  error: 'danger',
  warning: 'warning',
  info: 'primary',
  loading: 'loading',
}

const items = computed(() => messageState.items)
type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'loading'
const toneOf = (type: MessageType): Tone => TYPE_TONE[type]
const statusTone = (tone: Tone) => (tone === 'loading' ? 'primary' : tone)
</script>

<template>
  <Teleport to="body">
    <div v-if="items.length > 0" class="ds-message-region" role="status" aria-live="polite">
      <div v-for="item in items" :key="item.id" :class="['msg', `is-${toneOf(item.type)}`, 'ds-message']">
        <span class="msg-icon" aria-hidden="true">
          <span v-if="toneOf(item.type) === 'loading'" class="msg-spinner" />
          <StatusIcon v-else :tone="statusTone(toneOf(item.type))" />
        </span>
        <span class="msg-text">
          <template v-if="typeof item.content === 'string'">{{ item.content }}</template>
          <component :is="() => item.content" v-else />
        </span>
        <button v-if="item.closable" type="button" class="msg-close" aria-label="关闭提示" @click="removeMessage(item.id)">
          <Icon name="x" :size="14" :stroke-width="2.4" />
        </button>
      </div>
    </div>
  </Teleport>
</template>
