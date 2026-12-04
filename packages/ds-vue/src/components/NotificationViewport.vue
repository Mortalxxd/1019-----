<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../icons/Icon.vue'
import StatusIcon from './StatusIcon.vue'
import { notificationState, removeNotification } from './notificationStore'
import type { NotificationPlacement, NotificationType } from './notificationStore'

/**
 * 通知提醒容器。语义图标与全局提示共用同一个 StatusIcon：
 * 同一个「成功」在两种提示里必须是同一个图形（D-115）。
 */
const TYPE_TONE: Record<NotificationType, 'primary' | 'success' | 'warning' | 'danger'> = {
  success: 'success',
  error: 'danger',
  warning: 'warning',
  info: 'primary',
}

const GROUPS: NotificationPlacement[] = ['top-right', 'bottom-right', 'top-left', 'bottom-left']

const bucketOf = (placement: NotificationPlacement) =>
  notificationState.items.filter((item) => (item.placement ?? 'top-right') === placement)

const hasAny = computed(() => notificationState.items.length > 0)
const toneOf = (type: NotificationType | undefined) => TYPE_TONE[type ?? 'info']
</script>

<template>
  <Teleport to="body">
    <template v-if="hasAny">
      <div
        v-for="placement in GROUPS"
        v-show="bucketOf(placement).length > 0"
        :key="placement"
        :class="['ds-notification-region', `is-${placement}`]"
        role="status"
        aria-live="polite"
      >
        <div
          v-for="item in bucketOf(placement)"
          :key="item.id"
          :class="['ds-notification', `is-${toneOf(item.type)}`]"
          role="alert"
        >
          <span class="ds-notification-icon" aria-hidden="true"><StatusIcon :tone="toneOf(item.type)" /></span>
          <div class="ds-notification-body">
            <div class="ds-notification-title">
              <template v-if="typeof item.title === 'string'">{{ item.title }}</template>
              <component :is="() => item.title" v-else />
            </div>
            <div v-if="item.description" class="ds-notification-desc">
              <template v-if="typeof item.description === 'string'">{{ item.description }}</template>
              <component :is="() => item.description" v-else />
            </div>
            <div v-if="item.action" class="ds-notification-action">
              <component :is="() => item.action" />
            </div>
          </div>
          <button
            v-if="item.closable !== false"
            type="button"
            class="ds-notification-close"
            aria-label="关闭通知"
            @click="removeNotification(item.id)"
          >
            <Icon name="x" :size="12" />
          </button>
        </div>
      </div>
    </template>
  </Teleport>
</template>
