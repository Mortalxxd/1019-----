<script setup lang="ts">
/**
 * 样例 1 · 数据列表页
 * 覆盖：搜索 + 状态筛选 + 表格单元格插槽 + 三态（空/加载/错误）+ 分页回调
 */
import { computed, ref } from 'vue'
import { Alert, Button, DataTable, Empty, Input, Select, Skeleton, Tag, message } from '@jiaotongbang/ds-vue'
import type { DataColumn, SelectOption } from '@jiaotongbang/ds-vue'

interface RouteRow {
  id: string
  name: string
  status: '启用' | '停运' | '待审核'
  updatedAt: string
}

// TODO 替换为接口请求
const allRows = ref<RouteRow[]>([
  { id: 'JT-1001', name: '杭州东 — 宁波南', status: '启用', updatedAt: '2026-12-01 09:20' },
  { id: 'JT-1002', name: '杭州东 — 温州南', status: '停运', updatedAt: '2026-11-30 18:02' },
  { id: 'JT-1003', name: '宁波 — 台州', status: '待审核', updatedAt: '2026-11-29 14:45' },
])

const loading = ref(false)
const error = ref('')
const keyword = ref('')
const status = ref('')

const statusOptions: SelectOption[] = [
  { label: '全部状态', value: '' },
  { label: '启用', value: '启用' },
  { label: '停运', value: '停运' },
  { label: '待审核', value: '待审核' },
]

const STATUS_TONE: Record<RouteRow['status'], 'green' | 'red' | 'amber'> = {
  启用: 'green',
  停运: 'red',
  待审核: 'amber',
}

const columns: DataColumn[] = [
  { key: 'id', title: '线路编号', width: 130 },
  { key: 'name', title: '线路名称' },
  { key: 'status', title: '状态', width: 110 },
  { key: 'updatedAt', title: '更新时间', width: 170, kind: 'stat' },
]

const rows = computed(() =>
  allRows.value.filter(
    (row) => (!keyword.value || row.name.includes(keyword.value)) && (!status.value || row.status === status.value),
  ),
)

function reset() {
  keyword.value = ''
  status.value = ''
}

async function reload() {
  loading.value = true
  error.value = ''
  try {
    // TODO 替换为真实请求
    await new Promise((resolve) => setTimeout(resolve, 320))
  } catch (e) {
    error.value = e instanceof Error ? e.message : '加载失败'
  } finally {
    loading.value = false
  }
}

function onPageChange(page: number) {
  message.info(`切到第 ${page} 页（数据源需按页请求）`)
}
</script>

<template>
  <div class="page">
    <div>
      <h1 class="page-title">线路管理</h1>
      <p class="page-desc">维护线路基本信息与启用状态，支持按名称与状态筛选。</p>
      <div class="page-header-extra">
        <Button variant="primary" icon="plus">新建线路</Button>
      </div>
    </div>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">筛选</h2>
        <p class="section-desc">按线路名称与状态过滤，条件可组合。</p>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center">
        <Input v-model="keyword" placeholder="搜索线路名称" clearable />
        <Select v-model="status" :options="statusOptions" aria-label="状态筛选" />
        <Button variant="primary" @click="reload">查询</Button>
        <Button @click="reset">重置</Button>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">线路列表</h2>
        <p class="section-desc">共 {{ rows.length }} 条，单页 10 条。</p>
      </div>

      <Alert v-if="error" tone="danger" title="列表加载失败" :description="error" show-icon />

      <Skeleton v-else-if="loading && !rows.length" :lines="6" />

      <DataTable
        v-else
        :columns="columns"
        :rows="rows"
        :row-key="(row) => String(row.id)"
        :loading="loading"
        @update:page="onPageChange"
      >
        <template #cell-status="{ value }">
          <Tag :tone="STATUS_TONE[value as RouteRow['status']]">{{ value }}</Tag>
        </template>
        <template #empty>
          <Empty
            size="sm"
            title="还没有线路"
            description="换个筛选条件，或新建一条线路。"
            illustration="search"
          />
        </template>
      </DataTable>
    </section>
  </div>
</template>
