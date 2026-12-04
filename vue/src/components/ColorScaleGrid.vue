<script setup lang="ts">
import type { ColorStep } from '@ds-vue/data/colors'
import { readableTextColor } from '@ds-vue/data/colors'

/** 12 阶色板：一格一阶，按阶号与中文名并列展示 */
withDefaults(
  defineProps<{
    items: ColorStep[]
    /** 特殊阶（如第 9 阶品牌主色）的角标 */
    badgeStep?: number
    badgeText?: string
  }>(),
  {},
)
</script>

<template>
  <div class="scale-grid">
    <div v-for="item in items" :key="item.step" class="scale-item">
      <div class="scale-color" :style="{ background: item.hex, color: readableTextColor(item.hex) }">
        <div class="scale-color-top">
          <span class="scale-index mono">{{ String(item.step).padStart(2, '0') }}</span>
          <span v-if="item.step === badgeStep" class="scale-brand-badge">{{ badgeText }}</span>
        </div>
        <span class="scale-hex mono">{{ item.hex }}</span>
      </div>
      <div class="scale-info">
        <span class="scale-name">{{ item.name }}</span>
        <span class="scale-summary">{{ item.summary }}</span>
      </div>
    </div>
  </div>
</template>
