<script setup lang="ts">
/**
 * 样例 4 · 详情页
 * 覆盖：Descriptions 分节 + 状态标签 + Timeline 流转 + Tabs 分节 + 加载骨架 + 缺失值「—」
 */
import { computed, ref } from 'vue'
import { Button, Descriptions, Skeleton, Tabs, Tag, Timeline } from '@jiaotongbang/ds-vue'
import type { DescriptionItem, TabItem, TimelineItemData } from '@jiaotongbang/ds-vue'

const loading = ref(false)
const activeTab = ref('basic')

interface RouteDetail {
  id: string
  name: string
  status: '启用' | '停运'
  company: string
  startStation: string
  endStation: string
  distanceKm: number | null
  remark: string
  updatedAt: string
}

// TODO 替换为接口请求
const detail = ref<RouteDetail>({
  id: 'JT-1001',
  name: '杭州东 — 宁波南',
  status: '启用',
  company: '交通帮客运分公司',
  startStation: '杭州东站',
  endStation: '宁波南站',
  distanceKm: null,
  remark: '',
  updatedAt: '2026-12-01 09:20',
})

const dash = (value: string | number | null | undefined) =>
  value === null || value === undefined || value === '' ? '—' : String(value)

const basicItems = computed<DescriptionItem[]>(() => [
  { label: '线路编号', value: dash(detail.value.id) },
  { label: '线路名称', value: dash(detail.value.name) },
  { label: '所属公司', value: dash(detail.value.company) },
  { label: '起点站', value: dash(detail.value.startStation) },
  { label: '终点站', value: dash(detail.value.endStation) },
  { label: '里程（km）', value: dash(detail.value.distanceKm) },
  { label: '备注', value: dash(detail.value.remark), block: true },
  { label: '更新时间', value: dash(detail.value.updatedAt) },
])

const flowItems: TimelineItemData[] = [
  { key: 'submit', title: '提交申请', description: '调度提交线路开通申请', time: '2026-11-20 10:12', tone: 'neutral' },
  { key: 'audit', title: '运务审核', description: '核对站点与里程', time: '2026-11-21 09:05', tone: 'primary' },
  { key: 'online', title: '上线售票', time: '—', tone: 'neutral' },
]

const tabs: TabItem[] = [
  { key: 'basic', label: '基本信息' },
  { key: 'flow', label: '开通流转' },
]

async function reload() {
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
      <h1 class="page-title">线路详情</h1>
      <p class="page-desc">读接口 → 分节展示；缺字段统一显示「—」，不留空白。</p>
      <div class="page-header-extra">
        <Button @click="reload">刷新</Button>
      </div>
    </div>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">概览</h2>
        <p class="section-desc">名称 + 当前状态 + 更新时间。</p>
      </div>
      <Skeleton v-if="loading" :lines="3" />
      <div v-else style="display: flex; align-items: center; gap: var(--space-3)">
        <span style="font-size: var(--font-size-title-3); font-weight: var(--font-weight-semibold)">
          {{ detail.name }}
        </span>
        <Tag :tone="detail.status === '启用' ? 'green' : 'red'">{{ detail.status }}</Tag>
        <span style="color: var(--color-text-3); font-size: var(--font-size-caption)">
          更新于 {{ detail.updatedAt }}
        </span>
      </div>
    </section>

    <section class="card">
      <Tabs v-model="activeTab" :items="tabs" />

      <!-- 面板常驻 + 同格叠放：切页签不销毁重建，高度取最高面板（非活动面板 visibility: hidden） -->
      <div class="demo-tab-panels">
        <div class="demo-tab-panel" :class="{ 'is-active': activeTab === 'basic' }">
          <Skeleton v-if="loading" :lines="6" />
          <Descriptions v-else :items="basicItems" :columns="2" />
        </div>

        <div class="demo-tab-panel" :class="{ 'is-active': activeTab !== 'basic' }">
          <Skeleton v-if="loading" :lines="4" />
          <Timeline v-else :items="flowItems" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* 面板区高度取最高页签；超视口由面板自己滚。不能用 display: none */
.demo-tab-panels {
  display: grid;
  margin-top: var(--space-4);
  min-height: 0;
}

.demo-tab-panel {
  grid-area: 1 / 1;
  min-width: 0;
  overflow-y: auto;
  scrollbar-gutter: stable;
}

.demo-tab-panel:not(.is-active) {
  visibility: hidden; /* 不可见、不可聚焦，但仍占位撑高度 */
}
</style>
