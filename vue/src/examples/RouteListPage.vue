<script setup lang="ts">
/**
 * 线路管理 · 列表页示例（Vue 3 + @jiaotongbang/ds-vue）
 *
 * 覆盖：搜索 + 状态/区域筛选 + 表格 + 状态标签 + 空态，
 * 并补齐加载（骨架 / 表格遮罩）与错误（Alert + 重试）两态。
 */
import { computed, onMounted, ref } from 'vue'
import { Alert, Button, DataTable, Empty, Input, Select, Skeleton, Space, Tag } from '@jiaotongbang/ds-vue'
import type { DataColumn, SelectOption } from '@jiaotongbang/ds-vue'

type RouteStatus = '运营中' | '停运' | '待审核'

interface RouteRow {
  id: string
  name: string
  region: string
  mileage: number
  status: RouteStatus
  updatedAt: string
}

// TODO 替换为接口请求
const ALL_ROUTES: RouteRow[] = [
  { id: 'JT-1001', name: '杭州东 — 宁波南', region: '杭州市', mileage: 152, status: '运营中', updatedAt: '2026-12-01 09:20' },
  { id: 'JT-1002', name: '杭州东 — 温州南', region: '杭州市', mileage: 328, status: '运营中', updatedAt: '2026-12-01 08:05' },
  { id: 'JT-1003', name: '宁波 — 台州', region: '宁波市', mileage: 186, status: '运营中', updatedAt: '2026-11-30 18:02' },
  { id: 'JT-1004', name: '杭州 — 湖州', region: '杭州市', mileage: 78, status: '停运', updatedAt: '2026-11-30 15:30' },
  { id: 'JT-1005', name: '绍兴 — 诸暨', region: '绍兴市', mileage: 62, status: '待审核', updatedAt: '2026-11-29 14:45' },
  { id: 'JT-1006', name: '温州南 — 瑞安', region: '温州市', mileage: 34, status: '运营中', updatedAt: '2026-11-29 10:12' },
  { id: 'JT-1007', name: '台州 — 温岭', region: '台州市', mileage: 41, status: '运营中', updatedAt: '2026-11-28 17:40' },
  { id: 'JT-1008', name: '余杭 — 临平', region: '杭州市', mileage: 26, status: '停运', updatedAt: '2026-11-28 09:15' },
  { id: 'JT-1009', name: '宁波 — 慈溪', region: '宁波市', mileage: 58, status: '运营中', updatedAt: '2026-11-27 16:22' },
  { id: 'JT-1010', name: '杭州西 — 富阳', region: '杭州市', mileage: 39, status: '待审核', updatedAt: '2026-11-27 11:08' },
  { id: 'JT-1011', name: '萧山机场 — 绍兴', region: '杭州市', mileage: 47, status: '运营中', updatedAt: '2026-11-26 20:31' },
  { id: 'JT-1012', name: '嘉兴 — 桐乡', region: '嘉兴市', mileage: 33, status: '运营中', updatedAt: '2026-11-26 08:50' },
]

const rows = ref<RouteRow[]>(ALL_ROUTES)
const loading = ref(false)
const error = ref('')

/** 输入中的条件；点「查询」或回车后才写入 applied，避免边输入边抖动 */
const keyword = ref('')
const statusFilter = ref('')
const regionFilter = ref('')
const applied = ref({ keyword: '', status: '', region: '' })

const statusOptions: SelectOption[] = [
  { label: '全部状态', value: '' },
  { label: '运营中', value: '运营中' },
  { label: '停运', value: '停运' },
  { label: '待审核', value: '待审核' },
]

const regionOptions = computed<SelectOption[]>(() => [
  { label: '全部区域', value: '' },
  ...[...new Set(ALL_ROUTES.map((row) => row.region))].map((region) => ({ label: region, value: region })),
])

const STATUS_TONE: Record<RouteStatus, 'green' | 'red' | 'amber'> = {
  运营中: 'green',
  停运: 'red',
  待审核: 'amber',
}

const columns: DataColumn[] = [
  { key: 'id', title: '线路编号', width: 110, ellipsis: false },
  { key: 'name', title: '线路名称', width: 180, ellipsis: false },
  { key: 'region', title: '所属区域', width: 96 },
  { key: 'mileage', title: '里程（km）', width: 104, kind: 'number' },
  { key: 'status', title: '状态', width: 96, align: 'center' },
  { key: 'updatedAt', title: '更新时间', width: 156, kind: 'stat' },
]

const filtered = computed(() => {
  const kw = applied.value.keyword.trim()
  return rows.value.filter((row) => {
    const hitKeyword = !kw || row.id.includes(kw) || row.name.includes(kw)
    const hitStatus = !applied.value.status || row.status === applied.value.status
    const hitRegion = !applied.value.region || row.region === applied.value.region
    return hitKeyword && hitStatus && hitRegion
  })
})

const summary = computed(() => {
  const count = (status: RouteStatus) => filtered.value.filter((row) => row.status === status).length
  return { running: count('运营中'), stopped: count('停运'), pending: count('待审核') }
})

async function reload() {
  loading.value = true
  error.value = ''
  try {
    // TODO 替换为真实请求；这里用定时器模拟一次列表加载
    await new Promise((resolve) => setTimeout(resolve, 320))
  } catch (e) {
    error.value = e instanceof Error ? e.message : '网络异常，请稍后重试'
  } finally {
    loading.value = false
  }
}

function search() {
  applied.value = { keyword: keyword.value, status: statusFilter.value, region: regionFilter.value }
  void reload()
}

function reset() {
  keyword.value = ''
  statusFilter.value = ''
  regionFilter.value = ''
  applied.value = { keyword: '', status: '', region: '' }
  void reload()
}

onMounted(() => {
  void reload()
})
</script>

<template>
  <div class="page">
    <div>
      <h1 class="page-title">线路管理</h1>
      <p class="page-desc">维护客运线路的基础信息与运营状态，支持按线路编号、名称、状态与所属区域组合筛选。</p>
    </div>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">筛选</h2>
        <p class="section-desc">关键词匹配线路编号与线路名称，多个条件之间为「同时满足」。</p>
      </div>
      <Space wrap size="md" align="center">
        <Input
          v-model="keyword"
          placeholder="搜索线路编号或名称"
          prefix-icon="search"
          clearable
          aria-label="搜索线路"
          style="width: 240px"
          @keydown.enter="search"
        />
        <Select v-model="statusFilter" :options="statusOptions" aria-label="按运营状态筛选" style="width: 160px" />
        <Select v-model="regionFilter" :options="regionOptions" aria-label="按所属区域筛选" style="width: 160px" />
        <Button variant="primary" @click="search">查询</Button>
        <Button @click="reset">重置</Button>
      </Space>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">线路列表</h2>
        <p class="section-desc">
          <template v-if="filtered.length">
            共 {{ filtered.length }} 条 · 运营中 {{ summary.running }} · 停运 {{ summary.stopped }} · 待审核
            {{ summary.pending }}
          </template>
          <template v-else>当前筛选下没有线路。</template>
        </p>
      </div>

      <Alert v-if="error" tone="danger" title="线路列表加载失败" :description="error">
        <template #actions>
          <Button size="small" @click="reload">重试</Button>
        </template>
      </Alert>

      <Skeleton v-else-if="loading && !filtered.length" :lines="6" />

      <DataTable
        v-else
        :columns="columns"
        :rows="filtered"
        :row-key="(row) => String(row.id)"
        :loading="loading"
        keep-header
      >
        <template #cell-status="{ value }">
          <Tag :tone="STATUS_TONE[value as RouteStatus]" dot>{{ value }}</Tag>
        </template>
        <template #empty>
          <Empty
            size="sm"
            illustration="search"
            title="没有符合条件的线路"
            description="换个关键词，或放宽状态与区域筛选。"
          >
            <template #extra>
              <Button size="small" @click="reset">清空筛选</Button>
            </template>
          </Empty>
        </template>
      </DataTable>
    </section>
  </div>
</template>
