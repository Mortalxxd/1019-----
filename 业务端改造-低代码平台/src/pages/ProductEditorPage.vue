<script setup lang="ts">
/**
 * 配置产品（照业务端 views/center/pages/ProductEditor.vue）
 *
 * 三个页签：应用装配 / 门户设计 / 使用租户。页头：返回产品管理 + 草稿标记 + 预览门户 + 保存草稿 + 提交审批。
 * 是整页，不是弹窗（原型就是整页）。
 */
import { computed, ref } from 'vue'
import { Button, DataTable, Empty, Form, FormItem, Input, Modal, Tabs, Tag, message } from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import { centerDb } from '../data/mock'
import type { CenterProduct, CenterProductNode } from '../data/mock'
import { go, route } from '../store'

const tabs = [
  { key: 'apps', label: '应用装配' },
  { key: 'menu', label: '门户设计' },
  { key: 'usage', label: '使用租户' },
]
const pane = ref('apps')

const product = computed<CenterProduct | undefined>(
  () => centerDb.drafts.find((p) => p.id === route.productId) ?? centerDb.drafts[0],
)

const dirty = ref(false)
const apps = ref(Object.entries(product.value?.apps ?? {}).map(([code, version]) => ({ code, version })))
const nodes = ref<CenterProductNode[]>([...(product.value?.nodes ?? [])])

const appColumns: DataColumn[] = [
  { key: 'code', title: '应用名称', width: 220 },
  { key: 'version', title: '固定版本', width: 160 },
  { key: 'entries', title: '已编排入口', width: 140, kind: 'number' },
  { key: 'actions', title: '操作', width: 120 },
]

const appRows = computed<AppRow[]>(() =>
  apps.value.map((a) => ({
    code: a.code,
    version: a.version,
    entries: nodes.value.filter((n) => n.appId === a.code).length,
  })),
)

 /** 表格行的具名类型：模板里 `row as unknown as AppRow`，不要写内联对象类型（模板表达式解析不了）。*/
type AppRow = { code: string; version: string; entries: number }

const nodeColumns: DataColumn[] = [
  { key: 'name', title: '入口名称' },
  { key: 'kind', title: '类型', width: 120 },
  { key: 'appId', title: '应用', width: 160 },
  { key: 'pageId', title: '页面', width: 160 },
  { key: 'actions', title: '操作', width: 100 },
]

const usageRows = computed(() =>
  centerDb.instances
    .filter((i) => i.productId === product.value?.id)
    .map((i) => {
      const tenant = centerDb.tenants.find((t) => t.id === i.tenantId)
      const release = (centerDb.history[i.productId] ?? []).find((r) => r.id === i.releaseId)
      return {
        tenantName: tenant?.name ?? i.tenantId,
        version: release?.version ?? i.releaseId,
         state: i.state === 'active' ? '运行中' : i.state === 'pending' ? '待激活' : '已停用',
      }
    }),
)

const usageColumns: DataColumn[] = [
  { key: 'tenantName', title: '租户', width: 220 },
   { key: 'version', title: '开通版本', width: 140 },
   { key: 'state', title: '实例状态', width: 140 },
]

/* 添加应用 */
const pickOpen = ref(false)
const pickCode = ref('')
function addApp() {
  if (!pickCode.value) return
  if (apps.value.some((a) => a.code === pickCode.value)) {
    message.warning('该应用已在装配清单里')
    return
  }
  apps.value = [...apps.value, { code: pickCode.value, version: 'v1.0.0' }]
  pickOpen.value = false
  pickCode.value = ''
  dirty.value = true
}

function removeApp(code: string) {
  apps.value = apps.value.filter((a) => a.code !== code)
  nodes.value = nodes.value.filter((n) => n.appId !== code)
  dirty.value = true
   message.success('已移除装配')
}

/* 添加菜单入口 */
const nodeOpen = ref(false)
const nodeForm = ref({ name: '', kind: 'app' as CenterProductNode['kind'], appId: '', pageId: '' })
function addNode() {
  nodeForm.value = { name: '', kind: 'app', appId: apps.value[0]?.code ?? '', pageId: '' }
  nodeOpen.value = true
}
function submitNode() {
  if (!nodeForm.value.name.trim()) {
     message.warning('请填写入口名称')
    return
  }
  nodes.value = [
    ...nodes.value,
    {
      id: `node-${nodes.value.length + 1}`,
      name: nodeForm.value.name.trim(),
      kind: nodeForm.value.kind,
      appId: nodeForm.value.appId,
      pageId: nodeForm.value.pageId,
    },
  ]
  nodeOpen.value = false
  dirty.value = true
}

function removeNode(id: string) {
  nodes.value = nodes.value.filter((n) => n.id !== id)
  dirty.value = true
}

function preview() {
   message.info(`预览门户：${product.value?.name ?? '未命名产品'}`)
}
function save() {
  dirty.value = false
   message.success('草稿已保存')
}
function submit() {
  if (!apps.value.length) {
     message.warning('至少装配一个应用才能提交审批')
    return
  }
  dirty.value = false
  message.success('已提交审批，可在统一待办查看进度')
}

const back = () => go('products')
const toTenants = () => go('tenants')
</script>

<template>
  <div class="page">
    <div class="ct-pagetop">
      <div>
        <Button variant="text" icon="arrow-left" @click="back">返回产品管理</Button>
        <h1 class="page-title">{{ product?.name ?? '配置产品' }}</h1>
        <p class="page-desc">{{ product?.sub || '配置应用装配、门户菜单与使用租户' }}</p>
      </div>
      <div class="ct-pagetop-actions">
         <Tag :tone="dirty ? 'amber' : 'green'" variant="soft">{{ dirty ? '有未保存修改' : '草稿' }}</Tag>
        <Button @click="preview">预览门户</Button>
         <Button :disabled="!dirty" @click="save">保存草稿</Button>
        <Button variant="primary" @click="submit">提交审批</Button>
      </div>
    </div>

    <section class="card ct-card-panel">
      <div class="tabs-bar">
        <Tabs :items="tabs" :model-value="pane" aria-label="配置产品" @update:model-value="(v: string) => (pane = v)" />
      </div>
      <div class="ct-card-body ct-stack">
      <template v-if="pane === 'apps'">
        <div class="ct-pagetop">
          <div>
             <h2 class="ct-panel-title">已装配应用</h2>
             <p class="page-desc">选择低代码已发布应用作为固定版本，门户菜单可引用其页面。</p>
          </div>
          <Button variant="primary" icon="plus" @click="pickOpen = true">添加应用</Button>
        </div>
        <DataTable
          v-if="appRows.length"
          :columns="appColumns"
          :rows="appRows"
          :row-key="(row) => String(row.code)"
          :pager="false"
        >
          <template #cell-code="{ value }">
            <strong>{{ value }}</strong>
          </template>
          <template #cell-actions="{ row }">
            <Button variant="text" tone="danger" @click="removeApp((row as unknown as AppRow).code)">
              移除
            </Button>
          </template>
        </DataTable>
         <Empty v-else title="还没有装配应用" description="点「添加应用」选一个已发布应用。" />
      </template>

      <template v-else-if="pane === 'menu'">
        <div class="ct-pagetop">
          <h2 class="ct-panel-title">门户菜单入口</h2>
          <Button variant="primary" icon="plus" @click="addNode">添加菜单入口</Button>
        </div>
        <DataTable
          v-if="nodes.length"
          :columns="nodeColumns"
          :rows="nodes as unknown as Record<string, unknown>[]"
          :row-key="(row) => String(row.id)"
          :pager="false"
        >
          <template #cell-actions="{ row }">
            <Button variant="text" tone="danger" @click="removeNode((row as unknown as CenterProductNode).id)">
              移除
            </Button>
          </template>
        </DataTable>
         <Empty v-else title="还没有菜单入口" description="点「添加菜单入口」建一个。" />
        <p class="page-desc">
           门户运行态由应用的 portal.menuItems 驱动；此处维护产品级入口清单，打开时进入对应应用门户。
        </p>
      </template>

      <template v-else>
        <div class="ct-pagetop">
          <h2 class="ct-panel-title">使用租户</h2>
        </div>
        <DataTable
          v-if="usageRows.length"
          :columns="usageColumns"
          :rows="usageRows"
          :row-key="(row) => String(row.tenantName)"
          :pager="false"
        >
          <template #cell-state="{ value }">
             <Tag :tone="value === '运行中' ? 'green' : value === '待激活' ? 'amber' : 'red'" variant="soft">{{ value }}</Tag>
          </template>
        </DataTable>
         <Empty v-else title="还没有租户开通" description="该产品尚未被任何租户开通。" />

        <div>
          <Button icon="building" @click="toTenants">查看租户</Button>
        </div>
      </template>
      </div>
    </section>

    <Modal v-model:open="pickOpen" title="添加应用" size="sm">
      <div class="ct-pagetop-actions">
        <Button
          v-for="code in ['qa-demo', 'fleet', 'driver', 'safety', 'classes', 'portal']"
          :key="code"
          :variant="pickCode === code ? 'primary' : 'secondary'"
          @click="pickCode = code"
        >
          {{ code }}
        </Button>
      </div>
      <template #footer>
        <Button @click="pickOpen = false">取消</Button>
        <Button variant="primary" :disabled="!pickCode" @click="addApp">添加</Button>
      </template>
    </Modal>

    <Modal v-model:open="nodeOpen" title="添加菜单入口" size="sm">
      <Form layout="vertical" :columns="1">
        <FormItem label="入口名称" required>
          <Input v-model="nodeForm.name" placeholder="例如：安全总览" />
        </FormItem>
        <FormItem label="应用">
          <Input v-model="nodeForm.appId" placeholder="应用 code" />
        </FormItem>
        <FormItem label="页面">
          <Input v-model="nodeForm.pageId" placeholder="页面 id" />
        </FormItem>
      </Form>
      <template #footer>
        <Button @click="nodeOpen = false">取消</Button>
        <Button variant="primary" @click="submitNode">添加</Button>
      </template>
    </Modal>
  </div>
</template>

<style scoped></style>
