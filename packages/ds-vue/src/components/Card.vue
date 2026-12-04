<script setup lang="ts">
import { computed, useSlots } from 'vue'

/** 数据展示 · 卡片：标题栏 + 正文 + 底部操作区，页面里不再手拼卡片头 */
const props = withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    /** 标题栏下画一条分割线 */
    divided?: boolean
    /** 去掉正文上下内边距：内容自己是表格 / 列表时用 */
    flush?: boolean
    /** 关掉描边，只留背景与圆角 */
    borderless?: boolean
  }>(),
  { divided: false, flush: false, borderless: false },
)

const slots = useSlots()
const classes = computed(() =>
  ['card', 'ds-card', props.divided ? 'is-divided' : '', props.borderless ? 'is-borderless' : '']
    .filter(Boolean)
    .join(' '),
)
</script>

<template>
  <section :class="classes">
    <div v-if="title || subtitle || slots.extra" class="ds-card-head">
      <div class="ds-card-heading">
        <h3 v-if="title" class="ds-card-title">{{ title }}</h3>
        <p v-if="subtitle" class="ds-card-subtitle">{{ subtitle }}</p>
      </div>
      <div v-if="slots.extra" class="ds-card-extra"><slot name="extra" /></div>
    </div>
    <div :class="['ds-card-body', flush ? 'is-flush' : '']"><slot /></div>
    <div v-if="slots.footer" class="ds-card-foot"><slot name="footer" /></div>
  </section>
</template>