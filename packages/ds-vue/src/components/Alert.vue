<script setup lang="ts">
import { computed, ref, useSlots } from 'vue'
import StatusIcon from './StatusIcon.vue'
import Icon from '../icons/Icon.vue'

/** 反馈 · 页面内提示：一条留在页面里的说明，比全局提示更「需要读完」 */
const props = withDefaults(
  defineProps<{
    tone?: 'primary' | 'success' | 'warning' | 'danger'
    title: string
    description?: string
    closable?: boolean
    showIcon?: boolean
  }>(),
  { tone: 'primary', closable: false, showIcon: true },
)

const emit = defineEmits<{ close: [] }>()
const slots = useSlots()
const closed = ref(false)

const classes = computed(() => `alert is-${props.tone}`)
const hasBody = computed(() => Boolean(props.description) || Boolean(slots.default))

function close() {
  closed.value = true
  emit('close')
}
</script>

<template>
  <div v-if="!closed" :class="classes" role="alert">
    <span v-if="showIcon" class="alert-icon"><StatusIcon :tone="tone" /></span>
    <div class="alert-body">
      <p class="alert-title">{{ title }}</p>
      <p v-if="hasBody" class="alert-desc">
        <template v-if="description">{{ description }}</template>
        <slot v-else />
      </p>
    </div>
    <div v-if="slots.actions" class="alert-actions"><slot name="actions" /></div>
    <button v-if="closable" type="button" class="alert-close" aria-label="关闭提示" @click="close">
      <Icon name="x" :size="16" :stroke-width="2.4" />
    </button>
  </div>
</template>