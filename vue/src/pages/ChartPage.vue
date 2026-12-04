<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Chart from '@ds-vue/components/Chart.vue'
import type { ChartType } from '@ds-vue/charts/spec'

/** 图表总览：九种图形共用同一个组件，只换图形类型与数据 */
const single = [
  { label: '一月', value: 320 },
  { label: '二月', value: 410 },
  { label: '三月', value: 380 },
  { label: '四月', value: 520 },
  { label: '五月', value: 460 },
  { label: '六月', value: 580 },
]

const grouped = [
  { label: '一月', value: 320, series: '城际' },
  { label: '二月', value: 410, series: '城际' },
  { label: '三月', value: 380, series: '城际' },
  { label: '一月', value: 260, series: '市域' },
  { label: '二月', value: 300, series: '市域' },
  { label: '三月', value: 340, series: '市域' },
]

const pie = [
  { label: '城际客运', value: 42 },
  { label: '市域公交', value: 28 },
  { label: '货运物流', value: 18 },
  { label: '其他', value: 12 },
]

const scatter = [
  { label: '杭州', value: 86 },
  { label: '宁波', value: 72 },
  { label: '温州', value: 64 },
  { label: '绍兴', value: 48 },
  { label: '嘉兴', value: 41 },
]

const CHARTS: { type: ChartType; title: string; desc: string; data: typeof single; props?: Record<string, unknown> }[] = [
  { type: 'bar', title: '柱形图', desc: '比较同一指标在不同分类上的高低。', data: single },
  { type: 'bar', title: '横向柱形图', desc: '分类名称较长、需要横排时用。', data: scatter, props: { horizontal: true } },
  { type: 'line', title: '折线图', desc: '看一段时间内的趋势变化。', data: single, props: { smooth: true } },
  { type: 'area', title: '面积图', desc: '趋势之外还要看累计量。', data: single },
  { type: 'stacked', title: '堆叠柱形图', desc: '看总量，也看构成比例。', data: grouped },
  { type: 'pie', title: '饼图', desc: '表达占比，分类不超过 6 个。', data: pie },
  { type: 'donut', title: '环形图', desc: '中间留白可放合计或单位。', data: pie },
  { type: 'scatter', title: '散点图', desc: '看两个指标之间的分布关系。', data: scatter },
  { type: 'gauge', title: '仪表盘', desc: '单指标完成度，上限 100。', data: [{ label: '完成率', value: 76 }], props: { max: 100 } },
  { type: 'radar', title: '雷达图', desc: '多维度能力对照。', data: [{ label: '安全', value: 86 }, { label: '准时', value: 92 }, { label: '服务', value: 78 }, { label: '合规', value: 88 }] },
]

const theme = ref<'light' | 'dark'>('light')
</script>

<template>
  <div class="page">
    <PageHeader title="图表" description="九种图形共用一个组件，颜色与轴都按主题取，不各写一套。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          图表只回答一个问题：比高低、看趋势，还是看占比。选错图形比画得难看更糟。
          颜色取主题色与功能色的同一套色板，暗色图表与大屏同源，不做第二套配色。
        </p>
      </div>
      <div class="btn-demo-row">
        <span class="btn-state-label">图表主题</span>
        <button type="button" class="ds-btn ds-btn-tertiary" :class="theme === 'light' ? 'is-active' : ''" @click="theme = 'light'">亮色</button>
        <button type="button" class="ds-btn ds-btn-tertiary" :class="theme === 'dark' ? 'is-active' : ''" @click="theme = 'dark'">暗色</button>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">九种图形与各自最合适的用法。</p>
      </div>
      <div class="chart-grid">
        <div v-for="chart in CHARTS" :key="chart.title" class="chart-cell">
          <h3 class="section-subtitle">{{ chart.title }}</h3>
          <p class="section-desc">{{ chart.desc }}</p>
          <Chart :type="chart.type" :data="chart.data" :theme="theme" :height="220" v-bind="chart.props" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">一个看板里最多三种图形：趋势一张、构成一张、排行一张。</p>
      </div>
      <div class="chart-grid">
        <div class="chart-cell"><h3 class="section-subtitle">近半年客运量</h3><Chart type="line" :data="single" :theme="theme" :height="200" smooth /></div>
        <div class="chart-cell"><h3 class="section-subtitle">业务构成</h3><Chart type="donut" :data="pie" :theme="theme" :height="200" /></div>
        <div class="chart-cell"><h3 class="section-subtitle">城市运力排行</h3><Chart type="bar" :data="scatter" :theme="theme" :height="200" horizontal /></div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />分类超过 8 个就不要用饼图，改用条形图排序展示。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />柱宽固定，不随容器拉伸；并排柱之间留出可见间隙。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一张图里系列不超过 4 个，再多就拆成多张。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />单位写在标题或轴标签上，不要只写在图例里。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />数据为空时显示空状态，不要画一张只有坐标轴的图。</li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.chart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-top: 8px;
}

.chart-cell {
  padding: 16px;
  border-radius: var(--radius-lg);
  background: var(--color-bg-2);
}

@media (max-width: 1100px) {
  .chart-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
