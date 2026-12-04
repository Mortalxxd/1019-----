<script setup lang="ts">
/**
  * 产品管理（照业务端 views/center/pages/ProductList.vue）
 *
  * 三个页签都是宫格，不是表格：产品配置 / 已发布版本 / 用户须知。
  * 点产品 → 配置产品页（product-edit）；点版本 → 预览；点须知 → 看内容。
  * 主按钮随页签变：产品配置 / 已发布版本 = 新建产品，用户须知 = 发用户须知。
 */
import { computed, ref } from 'vue'
import { Button, Empty, Form, FormItem, Icon, Input, Modal, Pagination, Tabs, Textarea, message } from '@jiaotongbang/ds-vue'
import { centerDb } from '../data/mock'
import type { CenterNotice, CenterProduct, CenterRelease } from '../data/mock'
import { toneSequence, toneStyleOf } from '../data/tones'
import { tileIconOf } from '../data/tileIcons'
import type { ToneName } from '../data/tones'
import { go } from '../store'

const PAGE_SIZES = [12, 24, 48, 96]

const tabs = [
  { key: 'products', label: '产品配置' },
   { key: 'sales', label: '已发布版本' },
  { key: 'notices', label: '用户须知' },
]
const tab = ref('products')
const keyword = ref('')
const page = ref(1)
const pageSize = ref(24)

const products = ref<CenterProduct[]>(centerDb.drafts)
const notices = ref<CenterNotice[]>(centerDb.notices)
const releases = computed<CenterRelease[]>(() =>
  Object.values(centerDb.history).flat(),
)
const productName = (id: string) => products.value.find((p) => p.id === id)?.name ?? id

const placeholder = computed(() =>
   tab.value === 'sales' ? '搜索已发布产品' : tab.value === 'notices' ? '搜索须知标题' : '搜索产品名称',
)

const current = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (tab.value === 'products') {
    return products.value.filter((p) => !q || `${p.name} ${p.sub}`.toLowerCase().includes(q))
  }
  if (tab.value === 'sales') {
    return releases.value.filter((r) => !q || productName(r.productId).toLowerCase().includes(q))
  }
  return notices.value.filter((n) => !q || n.title.toLowerCase().includes(q))
})

const total = computed(() => current.value.length)
const paged = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return current.value.slice(start, start + pageSize.value)
})
const rangeText = computed(() => {
  if (!total.value) return ''
  const start = (page.value - 1) * pageSize.value + 1
  return `${start}-${Math.min(page.value * pageSize.value, total.value)}`
})

/** 当前页磁贴的取色：按名称种子取，相邻不同色 */
const pageTones = computed<ToneName[]>(() => {
  const seeds = (paged.value as Array<CenterProduct | CenterRelease | CenterNotice>).map((row, i) => {
    if (tab.value === 'products') return (row as CenterProduct).id || (row as CenterProduct).name
    if (tab.value === 'sales') return (row as CenterRelease).id
    return (row as CenterNotice).id || `notice-${i}`
  })
  return toneSequence(seeds)
})

function productIcon(p: CenterProduct) {
  // 只看产品名：说明里的「运输企业…」会把语义带偏成卡车
  return tileIconOf(p.name, p.id)
}

function releaseIcon(r: CenterRelease) {
  return tileIconOf(productName(r.productId), r.id)
}

function noticeIcon(n: CenterNotice) {
  return tileIconOf(`${n.title} 须知`, n.id)
}

/** 图标挂在行上：模板写 `:name="p.tileIcon"`（点号访问）才过得了图标校验 */
const productRows = computed(() => (paged.value as CenterProduct[]).map((p) => ({ ...p, tileIcon: productIcon(p) })))
const releaseRows = computed(() => (paged.value as CenterRelease[]).map((r) => ({ ...r, tileIcon: releaseIcon(r) })))
const noticeRows = computed(() => (paged.value as CenterNotice[]).map((n) => ({ ...n, tileIcon: noticeIcon(n) })))

function switchTab(key: string) {
  tab.value = key
  keyword.value = ''
  page.value = 1
}

function onSearch() {
  page.value = 1
}

function reset() {
  keyword.value = ''
  page.value = 1
}

/* 新建产品 */
const createOpen = ref(false)
 const form = ref({ name: '', sub: '', edition: '标准版' })
const errors = ref<{ name?: string; sub?: string }>({})
function openCreate() {
   form.value = { name: '', sub: '', edition: '标准版' }
  errors.value = {}
  createOpen.value = true
}
function submitCreate() {
  errors.value = {}
   if (!form.value.name.trim()) errors.value.name = '请填写产品名称'
  if (!form.value.sub.trim()) errors.value.sub = '请填写一句话说明'
  if (Object.keys(errors.value).length) return
  products.value = [
    ...products.value,
    {
      id: `prod-${products.value.length + 1}`,
      name: form.value.name.trim(),
      sub: form.value.sub.trim(),
      kind: 'saas',
      edition: form.value.edition,
      apps: {},
      nodes: [],
      roles: [],
      updatedAt: '2026-12-03 15:00',
    },
  ]
  createOpen.value = false
   message.success('已保存产品草稿')
}

 /* 发用户须知 */
const noticeOpen = ref(false)
const noticeForm = ref({ title: '', body: '' })
const noticeErrors = ref<{ title?: string; body?: string }>({})
function openNotice() {
  noticeForm.value = { title: '', body: '' }
  noticeErrors.value = {}
  noticeOpen.value = true
}
function submitNotice() {
  noticeErrors.value = {}
   if (!noticeForm.value.title.trim()) noticeErrors.value.title = '请填写须知标题'
   if (!noticeForm.value.body.trim()) noticeErrors.value.body = '请填写须知内容'
  if (Object.keys(noticeErrors.value).length) return
  notices.value = [
    {
      id: `notice-${notices.value.length + 1}`,
      productId: products.value[0]?.id ?? '',
      title: noticeForm.value.title.trim(),
      body: noticeForm.value.body.trim(),
       channel: '站内信',
      sentAt: '2026-12-03 15:00',
       status: '已发送',
    },
    ...notices.value,
  ]
  noticeOpen.value = false
   message.success('用户须知已发布')
}

 /* 看须知 */
const viewNotice = ref<CenterNotice | null>(null)

function openProduct(p: CenterProduct) {
  go('product-edit', { productId: p.id })
}

function previewRelease(r: CenterRelease) {
   message.info(`预览门户：${productName(r.productId)} ${r.version}`)
}
</script>

<template>
  <div class="page">
    <div class="ct-pagetop">
      <div>
        <h1 class="page-title">产品管理</h1>
         <p class="page-desc">将已发布应用与外部系统组织成客户使用的产品门户。</p>
      </div>
      <div class="ct-pagetop-actions">
         <Button v-if="tab === 'notices'" variant="primary" icon="plus" @click="openNotice">发用户须知</Button>
        <Button v-else variant="primary" icon="plus" @click="openCreate">新建产品</Button>
      </div>
    </div>

    <section class="card ct-card-panel">
      <div class="tabs-bar">
        <Tabs :items="tabs" :model-value="tab" aria-label="产品管理" @update:model-value="switchTab" />
      </div>
      <div class="ct-card-body ct-stack">
        <div class="ct-pagetop">
          <div class="ct-pagetop-actions">
            <Input v-model="keyword" :placeholder="placeholder" clearable class="ct-search" @update:model-value="onSearch" />
            <Button variant="primary" @click="onSearch">查询</Button>
            <Button @click="reset">重置</Button>
          </div>
           <span class="ct-panel-count">共 {{ total }} 个</span>
        </div>

      <div v-if="total" class="ct-tiles">
        <template v-if="tab === 'products'">
          <button
            v-for="(p, i) in productRows"
            :key="p.id"
            type="button"
            class="ct-tile"
            :title="`${p.name} · ${p.edition}`"
            @click="openProduct(p)"
          >
            <span class="ct-tile-icon" :style="toneStyleOf(pageTones[i])" aria-hidden="true">
              <Icon :name="p.tileIcon" :size="24" />
            </span>
            <span class="ct-tile-name">
              <span class="ct-tile-label">{{ p.name }}</span>
              <small>{{ p.edition }}</small>
            </span>
          </button>
        </template>

        <template v-else-if="tab === 'sales'">
          <button
            v-for="(r, i) in releaseRows"
            :key="r.id"
            type="button"
            class="ct-tile"
            :title="`${productName(r.productId)} ${r.version}`"
            @click="previewRelease(r)"
          >
            <span class="ct-tile-icon" :style="toneStyleOf(pageTones[i])" aria-hidden="true">
              <Icon :name="r.tileIcon" :size="24" />
            </span>
            <span class="ct-tile-name">
              <span class="ct-tile-label">{{ productName(r.productId) }}</span>
              <small>{{ r.version }}</small>
            </span>
          </button>
        </template>

        <template v-else>
          <button
            v-for="(n, i) in noticeRows"
            :key="n.id"
            type="button"
            class="ct-tile"
            :title="n.title"
            @click="viewNotice = n"
          >
            <span class="ct-tile-icon" :style="toneStyleOf(pageTones[i])" aria-hidden="true">
              <Icon :name="n.tileIcon" :size="24" />
            </span>
            <span class="ct-tile-name">
              <span class="ct-tile-label">{{ n.title }}</span>
              <small>{{ n.status }}</small>
            </span>
          </button>
        </template>
      </div>

       <Empty v-else title="没有匹配的内容" description="换个关键词，或切换页签。" illustration="search" />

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

    <Modal v-model:open="createOpen" title="新建产品" size="md">
      <Form layout="vertical" :columns="1">
        <FormItem label="产品名称" required :error="errors.name">
          <Input v-model="form.name" placeholder="例如：企业安全工作台" />
        </FormItem>
        <FormItem label="一句话说明" required :error="errors.sub">
           <Input v-model="form.sub" placeholder="会显示在产品磁贴上" />
        </FormItem>
         <FormItem label="版本档">
           <Input v-model="form.edition" placeholder="标准版 / 专业版" />
        </FormItem>
      </Form>
      <template #footer>
        <Button @click="createOpen = false">取消</Button>
         <Button variant="primary" @click="submitCreate">保存草稿</Button>
      </template>
    </Modal>

     <Modal v-model:open="noticeOpen" title="发用户须知" size="md">
      <Form layout="vertical" :columns="1">
        <FormItem label="标题" required :error="noticeErrors.title">
          <Input v-model="noticeForm.title" placeholder="例如：服务时间调整通知" />
        </FormItem>
        <FormItem label="内容" required :error="noticeErrors.body">
          <Textarea v-model="noticeForm.body" :rows="4" placeholder="填写须知正文" />
        </FormItem>
      </Form>
      <template #footer>
        <Button @click="noticeOpen = false">取消</Button>
        <Button variant="primary" @click="submitNotice">发布</Button>
      </template>
    </Modal>

    <Modal :open="!!viewNotice" :title="viewNotice?.title ?? '用户须知'" size="md" @update:open="viewNotice = null">
      <p class="page-desc">{{ viewNotice?.body }}</p>
      <p class="page-desc">{{ viewNotice?.channel }} · {{ viewNotice?.sentAt }}</p>
      <template #footer>
         <Button variant="primary" @click="viewNotice = null">知道了</Button>
      </template>
    </Modal>
  </div>
</template>

<style scoped>
.ct-search {
  width: 280px;
}
</style>
