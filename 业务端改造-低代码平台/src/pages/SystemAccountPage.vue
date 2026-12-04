<script setup lang="ts">
/**
  * 系统管理（照业务端 views/center/pages/SystemAccount.vue）
  * 四个页签：人员 / 角色 / 部门 / 岗位，页签带数量；页头刷新；筛选区搜索 + 共 N 条；
  * 失败态是「错误提示 + 重试」，不是只弹 toast。
 */
import { computed, ref } from 'vue'
import { Alert, Button, DataTable, Empty, Input, Pagination, Skeleton, Tabs, Tag } from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import { accountDepts, accountPosts, accountRoles, accountUsers } from '../data/mock'
import type { AccountRow } from '../data/mock'

const PAGE_SIZES = [10, 20, 50]

const tab = ref('users')
const keyword = ref('')
const page = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const error = ref('')

const SOURCE: Record<string, AccountRow[]> = {
  users: accountUsers,
  roles: accountRoles,
  depts: accountDepts,
  posts: accountPosts,
}

const tabs = computed(() => [
  { key: 'users', label: `人员 ${accountUsers.length}` },
  { key: 'roles', label: `角色 ${accountRoles.length}` },
  { key: 'depts', label: `部门 ${accountDepts.length}` },
  { key: 'posts', label: `岗位 ${accountPosts.length}` },
])

const placeholder = computed(
  () =>
    ({
       users: '搜索账号或姓名',
       roles: '搜索角色或标识',
      depts: '搜索部门名称',
       posts: '搜索岗位或编码',
    })[tab.value] ?? '搜索',
)

const rows = computed(() => SOURCE[tab.value] ?? [])
const filtered = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return rows.value
  return rows.value.filter((r) => `${r.name} ${r.code} ${r.extra}`.toLowerCase().includes(q))
})
const total = computed(() => filtered.value.length)
const paged = computed(() =>
  filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value),
)
const rangeText = computed(() => {
  if (!total.value) return ''
  const start = (page.value - 1) * pageSize.value + 1
  return `${start}-${Math.min(page.value * pageSize.value, total.value)}`
})

const columns = computed<DataColumn[]>(() => {
  if (tab.value === 'users') {
    return [
      { key: 'name', title: '人员', width: 260 },
      { key: 'extra', title: '部门', width: 220 },
       { key: 'statusLabel', title: '状态', width: 110 },
    ]
  }
  if (tab.value === 'depts') {
    return [
      { key: 'name', title: '部门', width: 260 },
       { key: 'extra', title: '编码与上级', width: 240 },
       { key: 'statusLabel', title: '状态', width: 110 },
    ]
  }
  return [
    { key: 'name', title: tab.value === 'roles' ? '角色' : '岗位', width: 260 },
    { key: 'code', title: '标识', width: 200 },
    { key: 'extra', title: '说明', width: 200 },
     { key: 'statusLabel', title: '状态', width: 110 },
  ]
})

function switchTab(key: string) {
  tab.value = key
  keyword.value = ''
  page.value = 1
}

function onSearch() {
  page.value = 1
}

let retried = false
function reload() {
  loading.value = true
  error.value = ''
  window.setTimeout(() => {
    loading.value = false
     /* 首次刷新故意演示一次失败态，用来验「错误提示 + 重试」这条不是空壳 */
    if (!retried) {
      retried = true
       error.value = '统一身份接口暂时不可用，请稍后重试'
    }
  }, 320)
}
</script>

<template>
  <div class="page">
    <div class="ct-pagetop">
      <div>
        <h1 class="page-title">系统管理</h1>
         <p class="page-desc">账号、角色、部门与岗位（对接统一身份精简接口）。</p>
      </div>
      <div class="ct-pagetop-actions">
        <Button icon="refresh" :loading="loading" @click="reload">刷新</Button>
      </div>
    </div>

    <section class="card ct-card-panel">
      <div class="tabs-bar">
        <Tabs :items="tabs" :model-value="tab" aria-label="系统管理" @update:model-value="switchTab" />
      </div>
      <div class="ct-card-body ct-stack">
      <div class="ct-pagetop">
        <div class="ct-pagetop-actions">
          <Input v-model="keyword" :placeholder="placeholder" clearable class="ct-search" @update:model-value="onSearch" />
          <Button variant="primary" :loading="loading" @click="reload">搜索</Button>
          <Button @click="((keyword = ''), (page = 1))">重置</Button>
        </div>
         <span class="ct-panel-count">共 {{ total }} 个</span>
      </div>

      <div v-if="error">
        <Alert tone="danger" title="加载失败" :description="error" />
        <div class="ct-pagetop-actions ct-retry">
          <Button icon="refresh" @click="reload">重试</Button>
        </div>
      </div>

      <Skeleton v-else-if="loading && !paged.length" :lines="6" />

      <DataTable
        v-else-if="paged.length"
        :columns="columns"
        :rows="paged as unknown as Record<string, unknown>[]"
        :row-key="(row) => String(row.id)"
        :loading="loading"
        :pager="false"
      >
        <template #cell-name="{ row }">
          <strong>{{ (row as unknown as AccountRow).name }}</strong>
        </template>
        <template #cell-statusLabel="{ value }">
          <Tag :tone="value === '启用' ? 'green' : 'red'" variant="soft">{{ value }}</Tag>
        </template>
      </DataTable>

       <Empty v-else title="没有匹配的记录" description="换个关键词，或切换页签。" illustration="search" />

      <footer v-if="total" class="ct-pagefoot">
        <span>
           共 {{ total }} 个
          <span class="ct-pagefoot-range">{{ rangeText }}</span>
        </span>
        <Pagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="PAGE_SIZES"
          show-size-changer
          align-end
        />
      </footer>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ct-search {
  width: 280px;
}

.ct-retry {
  margin-top: var(--space-2);
}
</style>
