<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../icons/Icon.vue'

/** 导航 · 步骤条：数字节点表示进度，dot 形态只关心「走到哪」 */
export interface StepItem {
  title: string
  description?: string
  status?: 'wait' | 'process' | 'finish' | 'error'
}

const props = withDefaults(
  defineProps<{
    items: StepItem[]
    /** 当前进行中的步骤下标，0 起 */
    current?: number
    direction?: 'horizontal' | 'vertical'
    type?: 'default' | 'dot'
  }>(),
  { current: 0, direction: 'horizontal', type: 'default' },
)

const isDot = computed(() => props.type === 'dot')
const classes = computed(() =>
  ['ds-steps', props.direction === 'vertical' ? 'is-vertical' : '', isDot.value ? 'is-dot' : ''].filter(Boolean).join(' '),
)

function stateOf(item: StepItem, index: number) {
  const status = item.status ?? (index < props.current ? 'finish' : index === props.current ? 'process' : 'wait')
  if (status === 'finish') return 'is-finish'
  if (status === 'process') return 'is-active'
  if (status === 'error') return 'is-error'
  return ''
}
</script>

<template>
  <div :class="classes">
    <template v-for="(item, index) in items" :key="index">
      <div :class="['ds-step', stateOf(item, index)]" :aria-current="stateOf(item, index) === 'is-active' ? 'step' : undefined">
        <span class="ds-step-dot" aria-hidden="true">
          <template v-if="isDot" />
          <Icon v-else-if="stateOf(item, index) === 'is-error'" name="warning" :size="12" />
          <Icon v-else-if="stateOf(item, index) === 'is-finish'" name="check" :size="12" />
          <template v-else>{{ index + 1 }}</template>
        </span>
        <span>
          {{ item.title }}
          <span v-if="item.description" style="display: block; color: var(--color-text-3); font-weight: 400">
            {{ item.description }}
          </span>
        </span>
      </div>
      <span
        v-if="index < items.length - 1"
        :class="['ds-step-line', stateOf(item, index) === 'is-finish' ? 'is-finish' : '']"
        aria-hidden="true"
      />
    </template>
  </div>
</template>
