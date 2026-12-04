<script setup lang="ts">
import Icon from '../icons/Icon.vue'

/**
 * 数据展示 · 指标卡；结构沿用数据卡片 .dsc，不另立卡片视觉。
 * 趋势徽标只在给了 trend 时出现，避免每张卡都堆装饰。
 */
withDefaults(
  defineProps<{
    label: string
    value: string | number
    unit?: string
    icon?: string
    tone?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral'
    hint?: string
    trend?: { direction: 'up' | 'down'; text: string }
  }>(),
  { tone: 'neutral' },
)
</script>

<template>
  <article class="dsc">
    <div v-if="icon" class="dsc-head">
      <span class="dsc-label">{{ label }}</span>
      <span :class="['dsc-icon', `is-${tone}`]">
        <Icon :name="icon" :size="16" />
      </span>
    </div>
    <span v-else class="dsc-label">{{ label }}</span>
    <span class="dsc-value">
      {{ value }}
      <small v-if="unit" class="dsc-sub">{{ ` ${unit}` }}</small>
    </span>
    <div v-if="trend" class="dsc-meta">
      <span :class="['dsc-badge', trend.direction === 'up' ? 'is-up' : 'is-down']">
        <Icon :name="trend.direction === 'up' ? 'arrow-up' : 'arrow-down'" :size="12" /> {{ trend.text }}
      </span>
      <span v-if="hint" class="dsc-sub">{{ hint }}</span>
    </div>
    <span v-else-if="hint" class="dsc-sub">{{ hint }}</span>
  </article>
</template>
