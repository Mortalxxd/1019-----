<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Tabs from '@ds-vue/components/Tabs.vue'

const line = ref('overview')
const card = ref('a')
const segment = ref('month')
const icons = ref('list')
const disabled = ref('one')

const LINE_ITEMS = [
  { key: 'overview', label: '概览' },
  { key: 'detail', label: '明细', badge: 5 },
  { key: 'log', label: '变更记录' },
  { key: 'setting', label: '设置' },
]

const CARD_ITEMS = [
  { key: 'a', label: '待处理', badge: 12 },
  { key: 'b', label: '已处理' },
  { key: 'c', label: '我发起的' },
]

const SEGMENT_ITEMS = [
  { key: 'day', label: '按日' },
  { key: 'week', label: '按周' },
  { key: 'month', label: '按月' },
]

const ICON_ITEMS = [
  { key: 'list', icon: 'list', ariaLabel: '列表视图' },
  { key: 'grid', icon: 'grid-dots', ariaLabel: '宫格视图' },
  { key: 'chart', icon: 'chart-bar', ariaLabel: '图表视图' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="页签" description="在同一块区域里切换视图，一次只显示一组内容。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          页签用于「同一对象的不同视角」（概览 / 明细 / 记录），不用于放置互不相关的模块。
          选中态由下划线与主题色文字共同表达，切换时下划线滑到新位置。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">下划线页签、卡片页签、胶囊分段与纯图标页签。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">下划线 · 默认</span>
        <Tabs v-model="line" :items="LINE_ITEMS" aria-label="下划线页签" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">卡片式</span>
        <Tabs v-model="card" variant="card" :items="CARD_ITEMS" aria-label="卡片页签" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">胶囊分段</span>
        <Tabs v-model="segment" variant="segment" :items="SEGMENT_ITEMS" aria-label="分段页签" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">纯图标</span>
        <Tabs v-model="icons" :items="ICON_ITEMS" aria-label="图标页签" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">含禁用项</span>
        <Tabs
          v-model="disabled"
          :items="[
            { key: 'one', label: '可切换' },
            { key: 'two', label: '禁用项', disabled: true },
            { key: 'three', label: '可切换' },
          ]"
          aria-label="禁用页签"
        />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">页签只画页签条，内容区由页面自己给；这样内容高度变化不会牵动页签条。</p>
      </div>
      <Tabs v-model="line" :items="LINE_ITEMS" aria-label="页面级页签" />
      <div class="demo-panel">
        <p v-if="line === 'overview'" class="section-desc">概览：本线路近 30 天运行概况。</p>
        <p v-else-if="line === 'detail'" class="section-desc">明细：逐班次的发车与到站记录。</p>
        <p v-else-if="line === 'log'" class="section-desc">变更记录：谁在什么时候改了哪些字段。</p>
        <p v-else class="section-desc">设置：班次规则与提醒方式。</p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />页签数量控制在 2–7 个；超过就改用左侧目录或筛选。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />文案用名词短语（概览、明细），不要写「点击查看」这类动作语。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />徽标只承载数量或提醒，不放状态色的大面积色块。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />切换页签不应丢失已填内容：面板要常驻而不是销毁重建。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />纯图标页签必须给无障碍名称，否则读屏只知道有三个按钮。</li>
      </ul>
    </section>
  </div>
</template>
