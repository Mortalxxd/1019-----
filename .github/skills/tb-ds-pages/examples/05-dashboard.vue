<script setup lang="ts">
/**
 * 样例 5 · 统计看板
 * 覆盖：Row/Col 栅格 + StatCard 指标卡 + Chart 趋势/构成 + 空数据态 + 时间范围切换 loading
 */
import { ref } from 'vue'
import { Button, Chart, Col, Empty, Row, Skeleton, StatCard } from '@jiaotongbang/ds-vue'
import type { ChartDatum } from '@jiaotongbang/ds-vue'

const loading = ref(false)
const range = ref<'day' | 'week' | 'month'>('week')

// TODO 替换为接口请求
const trend: ChartDatum[] = [
  { label: '12-01', value: 1280 },
  { label: '12-02', value: 1460 },
  { label: '12-03', value: 1390 },
  { label: '12-04', value: 1720 },
  { label: '12-05', value: 2010 },
  { label: '12-06', value: 1880 },
  { label: '12-07', value: 2140 },
]

const composition: ChartDatum[] = [
  { label: '城际客运', value: 46 },
  { label: '市内公交', value: 28 },
  { label: '包车', value: 16 },
  { label: '其他', value: 10 },
]

const emptyTrend = ref<ChartDatum[]>([])

async function switchRange(next: 'day' | 'week' | 'month') {
  range.value = next
  loading.value = true
  try {
    // TODO 替换为真实请求
    await new Promise((resolve) => setTimeout(resolve, 320))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page">
    <div>
      <h1 class="page-title">运营看板</h1>
      <p class="page-desc">先指标、再趋势、最后构成；一屏不超过三种图形。</p>
      <div class="page-header-extra" style="display: flex; gap: var(--space-2)">
        <Button :variant="range === 'day' ? 'primary' : 'secondary'" @click="switchRange('day')">今日</Button>
        <Button :variant="range === 'week' ? 'primary' : 'secondary'" @click="switchRange('week')">近 7 天</Button>
        <Button :variant="range === 'month' ? 'primary' : 'secondary'" @click="switchRange('month')">近 30 天</Button>
      </div>
    </div>

    <Row :gutter="16">
      <Col :span="6"><StatCard label="客运量" value="12,140" unit="人次" icon="users" tone="primary" /></Col>
      <Col :span="6"><StatCard label="发车班次" value="1,286" unit="班" icon="route" tone="success" /></Col>
      <Col :span="6"><StatCard label="准点率" value="97.3" unit="%" icon="clock" tone="warning" /></Col>
      <Col :span="6"><StatCard label="异常工单" value="6" unit="单" icon="alert-triangle" tone="danger" /></Col>
    </Row>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">客运量趋势</h2>
        <p class="section-desc">看趋势用折线，七天为一个观察窗口。</p>
      </div>
      <Skeleton v-if="loading" :lines="6" />
      <Chart v-else type="line" :data="trend" :height="260" unit="人次" smooth aria-label="客运量趋势" />
    </section>

    <Row :gutter="16">
      <Col :span="14">
        <section class="card">
          <div class="section-head">
            <h2 class="section-title">业务构成</h2>
            <p class="section-desc">分类不超过 6 个，用环形图看占比。</p>
          </div>
          <Skeleton v-if="loading" :lines="5" />
          <Chart v-else type="donut" :data="composition" :height="240" aria-label="业务构成" />
        </section>
      </Col>
      <Col :span="10">
        <section class="card">
          <div class="section-head">
            <h2 class="section-title">异常工单</h2>
            <p class="section-desc">没有数据时给空态，不画只有坐标轴的图。</p>
          </div>
          <Chart v-if="emptyTrend.length" type="bar" :data="emptyTrend" :height="240" aria-label="异常工单" />
          <Empty v-else size="sm" title="近 7 天没有异常工单" description="保持这个状态就好。" />
        </section>
      </Col>
    </Row>
  </div>
</template>
