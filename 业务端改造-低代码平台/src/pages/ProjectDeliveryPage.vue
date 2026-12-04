<script setup lang="ts">
/**
 * 项目交付（照业务端 views/center/pages/ProjectDelivery.vue）
 * 列：项目 / 租户 / 产品 / 现场地址 / 操作（配置地址）。分页带页大小。
 */
import { computed, ref } from 'vue'
import { Button, DataTable, Empty, Form, FormItem, Input, Modal, Pagination, Tag, message } from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import { centerDb } from '../data/mock'
import type { CenterProject } from '../data/mock'

const PAGE_SIZES = [10, 20, 50]

const keyword = ref('')
const page = ref(1)
const pageSize = ref(10)

const projects = ref<CenterProject[]>([...centerDb.projects])

const tenantName = (id: string) => centerDb.tenants.find((t) => t.id === id)?.name ?? id
const productName = (id: string) => centerDb.drafts.find((p) => p.id === id)?.name ?? id

const filtered = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return projects.value
  return projects.value.filter((p) =>
    `${p.name} ${p.contractRef} ${tenantName(p.tenantId)}`.toLowerCase().includes(q),
  )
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

const columns: DataColumn[] = [
  { key: 'name', title: '项目', width: 260 },
  { key: 'tenant', title: '租户', width: 180 },
  { key: 'product', title: '产品', width: 180 },
  { key: 'address', title: '现场地址' },
  { key: 'actions', title: '操作', width: 120 },
]

/** 表格行：具名类型，模板里用 `row as unknown as ProjectRow`，不要写内联对象类型（模板表达式解析不了） */
type ProjectRow = {
  id: string
  name: string
  contractRef: string
  tenant: string
  product: string
  address: string
  hasAddress: boolean
}

const rows = computed<ProjectRow[]>(() =>
  paged.value.map((p) => ({
    id: p.id,
    name: p.name,
    contractRef: p.contractRef,
    tenant: tenantName(p.tenantId),
    product: productName(p.productId),
    address: p.overrides?.entry ?? '',
    hasAddress: Boolean(p.overrides?.entry),
  })),
)

function onSearch() {
  page.value = 1
}

function reset() {
  keyword.value = ''
  page.value = 1
}

/* 登记项目 */
const createOpen = ref(false)
const form = ref({ name: '', contractRef: '', tenantId: '', productId: '', entry: '' })
const errors = ref<Record<string, string>>({})
function openCreate() {
  form.value = { name: '', contractRef: '', tenantId: '', productId: '', entry: '' }
  errors.value = {}
  createOpen.value = true
}
function submit() {
  const e: Record<string, string> = {}
  if (!form.value.name.trim()) e.name = '请填写项目名称'
  if (!form.value.tenantId.trim()) e.tenantId = '请填写租户编号'
  errors.value = e
  if (Object.keys(e).length) return
  projects.value = [
    ...projects.value,
    {
      id: `PJ-${String(projects.value.length + 1).padStart(4, '0')}`,
      name: form.value.name.trim(),
      contractRef: form.value.contractRef.trim() || '—',
      tenantId: form.value.tenantId.trim(),
      productId: form.value.productId.trim() || (centerDb.drafts[0]?.id ?? ''),
      releaseId: '',
      overrides: form.value.entry.trim() ? { entry: form.value.entry.trim() } : {},
    },
  ]
  createOpen.value = false
  message.success('项目已登记')
}

/* 配置地址 */
const addressOpen = ref(false)
const addressTarget = ref<CenterProject | null>(null)
const addressValue = ref('')
function editAddress(id: string) {
  const p = projects.value.find((x) => x.id === id)
  if (!p) return
  addressTarget.value = p
  addressValue.value = p.overrides?.entry ?? ''
  addressOpen.value = true
}
function saveAddress() {
  if (!addressTarget.value) return
  const target = addressTarget.value
  projects.value = projects.value.map((p) =>
    p.id === target.id
      ? { ...p, overrides: addressValue.value.trim() ? { ...p.overrides, entry: addressValue.value.trim() } : {} }
      : p,
  )
  addressOpen.value = false
  message.success('现场地址已保存')
}
</script>

<template>
  <div class="page">
    <div class="ct-pagetop">
      <div>
        <h1 class="page-title">项目交付</h1>
        <p class="page-desc">私有化交付项目的合同、固定版本与现场地址配置。</p>
      </div>
      <div class="ct-pagetop-actions">
        <Button variant="primary" icon="plus" @click="openCreate">登记项目</Button>
      </div>
    </div>

    <section class="card ct-stack">
      <div class="ct-pagetop">
        <div class="ct-pagetop-actions">
          <Input
            v-model="keyword"
            placeholder="搜索项目名称、合同或租户"
            clearable
            class="ct-search"
            @update:model-value="onSearch"
          />
          <Button variant="primary" @click="onSearch">查询</Button>
          <Button @click="reset">重置</Button>
        </div>
        <span class="ct-panel-count">共 {{ total }} 个项目</span>
      </div>

      <DataTable
        v-if="rows.length"
        :columns="columns"
        :rows="rows"
        :row-key="(row) => String(row.id)"
        :pager="false"
      >
        <template #cell-name="{ row }">
          <strong>{{ (row as unknown as ProjectRow).name }}</strong>
          <div class="ds-table-sub">{{ (row as unknown as ProjectRow).contractRef }}</div>
        </template>
        <template #cell-address="{ row }">
          <Tag v-if="!(row as unknown as ProjectRow).hasAddress" tone="blue" variant="outline">未配置</Tag>
          <span v-else class="ct-ellipsis">{{ (row as unknown as ProjectRow).address }}</span>
        </template>
        <template #cell-actions="{ row }">
          <Button variant="text" @click="editAddress(String((row as unknown as ProjectRow).id))">配置地址</Button>
        </template>
      </DataTable>

      <Empty v-else title="没有匹配的项目" description="换个关键词，或清空筛选。" illustration="search" />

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
    </section>

    <Modal v-model:open="createOpen" title="登记项目" size="md">
      <Form layout="vertical" :columns="1">
        <FormItem label="项目名称" required :error="errors.name">
          <Input v-model="form.name" placeholder="例如：台州交通门户上线" />
        </FormItem>
        <FormItem label="合同编号">
          <Input v-model="form.contractRef" placeholder="例如：HT-2026-018" />
        </FormItem>
        <FormItem label="租户编号" required :error="errors.tenantId">
          <Input v-model="form.tenantId" placeholder="例如：T-000007" />
        </FormItem>
        <FormItem label="产品编号">
          <Input v-model="form.productId" placeholder="例如：prod-workplace" />
        </FormItem>
        <FormItem label="现场地址">
          <Input v-model="form.entry" placeholder="例如：https://jtb.tz.example.com" />
        </FormItem>
      </Form>
      <template #footer>
        <Button @click="createOpen = false">取消</Button>
        <Button variant="primary" @click="submit">登记</Button>
      </template>
    </Modal>

    <Modal v-model:open="addressOpen" title="配置地址" size="sm">
      <Form layout="vertical" :columns="1">
        <FormItem label="现场地址" hint="留空表示不覆盖，使用平台默认入口">
          <Input v-model="addressValue" placeholder="https://" />
        </FormItem>
      </Form>
      <template #footer>
        <Button @click="addressOpen = false">取消</Button>
        <Button variant="primary" @click="saveAddress">保存</Button>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.ct-search {
  width: 300px;
}

.ct-ellipsis {
  display: inline-block;
  max-width: 260px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}
</style>
