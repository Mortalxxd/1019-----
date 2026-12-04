<script setup lang="ts">
/**
  * 租户管理（照业务端 views/center/pages/TenantManage.vue）
 *
  * 三个页签：全部租户 / 待处理 / 开通申请。
  * 详情是**整页切换**（标题变成租户名 + 「全部租户 / 账号体系 / 开通产品」），不是弹窗。
 */
import { computed, ref } from 'vue'
import {
  Button,
  DataTable,
  Descriptions,
  Empty,
  Form,
  FormItem,
  Input,
  Modal,
  Pagination,
  Tabs,
  Tag,
  message,
} from '@jiaotongbang/ds-vue'
import type { DataColumn, DescriptionItem } from '@jiaotongbang/ds-vue'
import { centerDb } from '../data/mock'
import type { CenterTenant, CenterTenantApply } from '../data/mock'

const PAGE_SIZES = [10, 20, 50]

const tabs = ref([
  { key: 'all', label: '全部租户' },
   { key: 'pending', label: '待处理' },
   { key: 'apply', label: '开通申请' },
])
const tab = ref('all')
const keyword = ref('')
const page = ref(1)
const pageSize = ref(10)

const tenants = ref<CenterTenant[]>([...centerDb.tenants])
const applies = ref<CenterTenantApply[]>([...centerDb.tenantApplies])

const pendingOf = (id: string) => centerDb.instances.some((i) => i.tenantId === id && i.state === 'pending')

const productsOf = (tenantId: string) =>
  centerDb.instances
    .filter((i) => i.tenantId === tenantId)
    .map((i) => centerDb.drafts.find((p) => p.id === i.productId)?.name ?? i.productId)
     .join('、') || '—'

const filteredTenants = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  const base = tab.value === 'pending' ? tenants.value.filter((t) => pendingOf(t.id)) : tenants.value
  if (!q) return base
  return base.filter((t) => `${t.name} ${t.id} ${t.industry}`.toLowerCase().includes(q))
})

const filteredApplies = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return applies.value
  return applies.value.filter((a) => `${a.name} ${a.product} ${a.sales}`.toLowerCase().includes(q))
})

const total = computed(() => (tab.value === 'apply' ? filteredApplies.value.length : filteredTenants.value.length))
const pagedTenants = computed(() =>
  filteredTenants.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value),
)
const pagedApplies = computed(() =>
  filteredApplies.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value),
)
const rangeText = computed(() => {
  if (!total.value) return ''
  const start = (page.value - 1) * pageSize.value + 1
  return `${start}-${Math.min(page.value * pageSize.value, total.value)}`
})

tabs.value = [
  { key: 'all', label: '全部租户' },
   { key: 'pending', label: '待处理' },
   { key: 'apply', label: '开通申请' },
]

function switchTab(key: string) {
  tab.value = key
  page.value = 1
  keyword.value = ''
}

function onSearch() {
  page.value = 1
}

function reset() {
  keyword.value = ''
  page.value = 1
}

 /* ---------- 详情：整页切换 ---------- */
const detail = ref<CenterTenant | null>(null)

const detailItems = computed<DescriptionItem[]>(() => {
  const d = detail.value
  if (!d) return []
  return [
    { label: '类型', value: d.kind === 'platform' ? '平台租户' : '客户租户' },
     { label: '行业', value: d.industry || '—' },
     { label: '数据范围', value: d.scope || '待设置' },
     { label: '联系人', value: `${d.contact || '—'} ${d.phone}` },
    { label: '账号配额', value: `${d.quota} 个` },
    { label: '创建时间', value: d.createdAt },
  ]
})

const detailInstances = computed<InstanceRow[]>(() =>
  centerDb.instances
    .filter((i) => i.tenantId === detail.value?.id)
    .map((i) => ({
      product: centerDb.drafts.find((p) => p.id === i.productId)?.name ?? i.productId,
       voucher: i.voucher ?? '无开通依据',
       state: i.state === 'active' ? '已开通' : i.state === 'pending' ? '待处理' : '已停用',
       contractEnd: i.contractEnd ?? '—',
    })),
)

 /** 表格行的具名类型：模板里 `row as unknown as XxxRow`，不要写内联对象类型（模板表达式解析不了）。*/
type InstanceRow = { product: string; voucher: string; state: string; contractEnd: string }
type TenantRow = { id: string; name: string; kindLabel: string; products: string; stateLabel: string }

const instanceColumns: DataColumn[] = [
  { key: 'product', title: '产品', width: 240 },
   { key: 'state', title: '状态', width: 120 },
  { key: 'contractEnd', title: '合同截止', width: 160 },
]

const tenantColumns: DataColumn[] = [
  { key: 'name', title: '租户', width: 260 },
  { key: 'kindLabel', title: '类型 / 行业', width: 160 },
  { key: 'products', title: '订购产品' },
   { key: 'stateLabel', title: '状态', width: 110 },
  { key: 'actions', title: '操作', width: 110 },
]

const applyColumns: DataColumn[] = [
  { key: 'name', title: '租户申请', width: 240 },
  { key: 'product', title: '产品', width: 200 },
   { key: 'state', title: '状态', width: 150 },
  { key: 'actions', title: '操作', width: 130 },
]

const tenantRows = computed<TenantRow[]>(() =>
  pagedTenants.value.map((t) => ({
    id: t.id,
    name: t.name,
     kindLabel: `${t.kind === 'platform' ? '平台' : '客户'} · ${t.industry || '—'}`,
    products: productsOf(t.id),
     stateLabel: t.disabled ? '停用' : pendingOf(t.id) ? '待处理' : '正常',
  })),
)

function openDetail(id: string) {
  detail.value = tenants.value.find((t) => t.id === id) ?? null
}

function closeDetail() {
  detail.value = null
}

/* ---------- 新建租户 ---------- */
const createOpen = ref(false)
const createForm = ref({ name: '', industry: '', scope: '', contact: '', phone: '', quota: '50' })
const createErrors = ref<Record<string, string>>({})
function openCreate() {
  createForm.value = { name: '', industry: '', scope: '', contact: '', phone: '', quota: '50' }
  createErrors.value = {}
  createOpen.value = true
}
function submitCreate() {
  const e: Record<string, string> = {}
   if (!createForm.value.name.trim()) e.name = '请填写租户名称'
  if (!createForm.value.contact.trim()) e.contact = '请填写联系人'
  createErrors.value = e
  if (Object.keys(e).length) return
  tenants.value = [
    ...tenants.value,
    {
      id: `T-${String(tenants.value.length + 1).padStart(6, '0')}`,
      name: createForm.value.name.trim(),
      type: 'enterprise',
      kind: 'customer',
      industry: createForm.value.industry.trim() || '道路运输',
       scope: createForm.value.scope.trim() || '本单位',
      quota: Number(createForm.value.quota) || 0,
      contact: createForm.value.contact.trim(),
       phone: createForm.value.phone.trim() || '—',
      disabled: false,
      createdAt: '2026-12-03 15:00',
    },
  ]
  createOpen.value = false
   message.success('租户已创建')
}

 /* ---------- 提交开通申请 ---------- */
const applyOpen = ref(false)
const applyForm = ref({ name: '', product: '', sales: '' })
const applyErrors = ref<Record<string, string>>({})
function openApply() {
  applyForm.value = { name: '', product: '', sales: '' }
  applyErrors.value = {}
  applyOpen.value = true
}
function submitApply() {
  const e: Record<string, string> = {}
   if (!applyForm.value.name.trim()) e.name = '请填写租户名称'
  if (!applyForm.value.product.trim()) e.product = '请选择产品'
  applyErrors.value = e
  if (Object.keys(e).length) return
  applies.value = [
    {
      id: `AP-${String(applies.value.length + 1).padStart(4, '0')}`,
      name: applyForm.value.name.trim(),
      product: applyForm.value.product.trim(),
       sales: applyForm.value.sales.trim() || '—',
       service: '王客服',
       state: '待客服提交',
      at: '2026-12-03 15:00',
    },
    ...applies.value,
  ]
  applyOpen.value = false
  message.success('开通申请已提交')
}

function approveApply(row: CenterTenantApply) {
  applies.value = applies.value.map((a) => (a.id === row.id ? { ...a, state: '已通过' } : a))
  message.success('已审批通过')
}

function materializeApply(row: CenterTenantApply) {
  applies.value = applies.value.filter((a) => a.id !== row.id)
   message.success(`已为「${row.name}」创建租户`)
}

function orderProduct() {
  message.info('开通产品：选择产品与版本后生效')
}

 const toAccount = () => message.info('账号体系在「平台工具 / 系统管理」中维护')
</script>

<template>
  <div class="page">
    <!-- 详情：整页切换，不是弹窗 -->
    <template v-if="detail">
      <div class="ct-pagetop">
        <div>
          <h1 class="page-title">{{ detail.name }}</h1>
           <p class="page-desc">{{ detail.id }} · 查看已开通产品与实例状态</p>
        </div>
        <div class="ct-pagetop-actions">
           <Button icon="arrow-left" @click="closeDetail">‹ 全部租户</Button>
          <Button @click="toAccount">账号体系</Button>
           <Button variant="primary" icon="plus" @click="orderProduct">开通产品</Button>
        </div>
      </div>

      <section class="card">
        <Descriptions :items="detailItems" :columns="2" />
      </section>

      <section class="card">
        <div class="ct-panel-head">
          <h2 class="ct-panel-title">产品实例</h2>
        </div>
        <DataTable
          v-if="detailInstances.length"
          :columns="instanceColumns"
          :rows="detailInstances"
          :row-key="(row) => String(row.product)"
          :pager="false"
        >
          <template #cell-product="{ row }">
            <strong>{{ (row as unknown as InstanceRow).product }}</strong>
            <div class="ds-table-sub">{{ (row as unknown as InstanceRow).voucher }}</div>
          </template>
          <template #cell-state="{ value }">
             <Tag :tone="value === '已开通' ? 'green' : value === '待处理' ? 'amber' : 'red'" variant="soft">{{ value }}</Tag>
          </template>
        </DataTable>
         <Empty v-else title="暂无产品实例" description="点「开通产品」为该租户开通一个产品。" />
      </section>
    </template>

    <template v-else>
      <div class="ct-pagetop">
        <div>
          <h1 class="page-title">租户管理</h1>
           <p class="page-desc">按客户查看已开通的产品、固定版本和实例状态。</p>
        </div>
        <div class="ct-pagetop-actions">
           <Button @click="openApply">提交开通申请</Button>
          <Button variant="primary" icon="plus" @click="openCreate">新建租户</Button>
        </div>
      </div>

    <section class="card ct-card-panel">
      <div class="tabs-bar">
        <Tabs :items="tabs" :model-value="tab" aria-label="租户管理" @update:model-value="switchTab" />
      </div>
      <div class="ct-card-body ct-stack">
        <div class="ct-pagetop">
          <div class="ct-pagetop-actions">
            <Input
              v-model="keyword"
               :placeholder="tab === 'apply' ? '搜索申请租户或产品' : '搜索租户名称或编码'"
              clearable
              class="ct-search"
              @update:model-value="onSearch"
            />
            <Button variant="primary" @click="onSearch">查询</Button>
            <Button @click="reset">重置</Button>
          </div>
           <span class="ct-panel-count">共 {{ total }} {{ tab === 'apply' ? '条' : '个' }}</span>
        </div>

        <DataTable
          v-if="tab === 'apply' && pagedApplies.length"
          :columns="applyColumns"
          :rows="pagedApplies as unknown as Record<string, unknown>[]"
          :row-key="(row) => String(row.id)"
          :pager="false"
        >
          <template #cell-name="{ row }">
            <strong>{{ (row as unknown as CenterTenantApply).name }}</strong>
             <div class="ds-table-sub">销售 {{ (row as unknown as CenterTenantApply).sales || '—' }}</div>
          </template>
          <template #cell-state="{ value }">
             <Tag :tone="value === '已通过' ? 'green' : value === '已驳回' ? 'red' : 'amber'" variant="soft">{{ value }}</Tag>
          </template>
          <template #cell-actions="{ row }">
            <Button
              v-if="(row as unknown as CenterTenantApply).state === '待老板审批'"
              variant="text"
              @click="approveApply(row as unknown as CenterTenantApply)"
            >
              审批通过
            </Button>
            <Button
              v-if="(row as unknown as CenterTenantApply).state === '已通过'"
              variant="text"
              @click="materializeApply(row as unknown as CenterTenantApply)"
            >
              创建租户
            </Button>
          </template>
        </DataTable>

        <DataTable
          v-else-if="tab !== 'apply' && tenantRows.length"
          :columns="tenantColumns"
          :rows="tenantRows"
          :row-key="(row) => String(row.id)"
          :pager="false"
        >
          <template #cell-name="{ row }">
            <strong>{{ (row as unknown as TenantRow).name }}</strong>
            <div class="ds-table-sub">{{ (row as unknown as TenantRow).id }}</div>
          </template>
          <template #cell-stateLabel="{ value }">
             <Tag :tone="value === '正常' ? 'green' : value === '待处理' ? 'amber' : 'red'" variant="soft">{{ value }}</Tag>
          </template>
          <template #cell-products="{ value }">
            <span class="ct-ellipsis">{{ value }}</span>
          </template>
          <template #cell-actions="{ row }">
            <Button variant="text" @click="openDetail(String((row as unknown as TenantRow).id))">查看租户</Button>
          </template>
        </DataTable>

        <Empty
          v-else
         
           :title="tab === 'apply' ? '没有匹配的开通申请' : '没有匹配的租户'"
           description="换个关键词，或切换页签。"
          illustration="search"
        />

        <footer v-if="total" class="ct-pagefoot">
          <span>
            共 {{ total }} {{ tab === 'apply' ? '条' : '个' }}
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
    </template>

    <Modal v-model:open="createOpen" title="新建租户" size="md">
      <Form layout="vertical" :columns="1">
        <FormItem label="租户名称" required :error="createErrors.name">
           <Input v-model="createForm.name" placeholder="例如：城东运输有限公司" />
        </FormItem>
        <FormItem label="行业">
           <Input v-model="createForm.industry" placeholder="例如：道路运输" />
        </FormItem>
        <FormItem label="数据范围">
           <Input v-model="createForm.scope" placeholder="例如：本单位及下属单位" />
        </FormItem>
         <FormItem label="联系人" required :error="createErrors.contact">
          <Input v-model="createForm.contact" placeholder="姓名" />
        </FormItem>
        <FormItem label="联系电话">
           <Input v-model="createForm.phone" placeholder="手机或座机" />
        </FormItem>
        <FormItem label="账号配额">
           <Input v-model="createForm.quota" placeholder="例如：50" />
        </FormItem>
      </Form>
      <template #footer>
        <Button @click="createOpen = false">取消</Button>
        <Button variant="primary" @click="submitCreate">创建租户</Button>
      </template>
    </Modal>

     <Modal v-model:open="applyOpen" title="提交开通申请" size="md">
      <Form layout="vertical" :columns="1">
        <FormItem label="租户名称" required :error="applyErrors.name">
          <Input v-model="applyForm.name" placeholder="客户名称" />
        </FormItem>
        <FormItem label="申请产品" required :error="applyErrors.product">
          <Input v-model="applyForm.product" placeholder="例如：企业安全工作台" />
        </FormItem>
        <FormItem label="销售负责人">
          <Input v-model="applyForm.sales" placeholder="姓名" />
        </FormItem>
      </Form>
      <template #footer>
        <Button @click="applyOpen = false">取消</Button>
        <Button variant="primary" @click="submitApply">提交</Button>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.ct-search {
  width: 280px;
}

.ct-ellipsis {
  display: inline-block;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}
</style>
