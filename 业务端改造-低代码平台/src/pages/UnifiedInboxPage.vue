<script setup lang="ts">
/**
  * 统一待办（照业务端 views/center/pages/UnifiedInbox.vue）
  * 四个页签：待我处理 / 我发起的 / 我已处理 / 我参与的。
  * 列：类型 / 标题 / 说明 / 状态 / 操作（动作按钮 + 打开）。
 */
import { computed, ref } from 'vue'
import { Button, DataTable, Empty, Tabs, Tag, message } from '@jiaotongbang/ds-vue'
import type { DataColumn } from '@jiaotongbang/ds-vue'
import { inboxDone, inboxJoin, inboxPending, inboxSent } from '../data/mock'
import type { InboxRow } from '../data/mock'
import { go } from '../store'

const tabs = [
  { key: 'pending', label: '待我处理' },
  { key: 'sent', label: '我发起的' },
  { key: 'done', label: '我已处理' },
  { key: 'join', label: '我参与的' },
]
const tab = ref('pending')

const SOURCE: Record<string, InboxRow[]> = {
  pending: inboxPending,
  sent: inboxSent,
  done: inboxDone,
  join: inboxJoin,
}

const rows = computed(() => SOURCE[tab.value] ?? [])

const columns: DataColumn[] = [
  { key: 'type', title: '类型', width: 130 },
  { key: 'title', title: '标题', width: 240 },
  { key: 'sub', title: '说明', width: 260 },
   { key: 'state', title: '状态', width: 120 },
  { key: 'actions', title: '操作', width: 170 },
]

function act(row: InboxRow) {
  if (row.type === '产品审批') {
    go('product-edit')
    return
  }
   if (row.type === '租户开通') {
    go('tenants')
    return
  }
  if (row.type === '项目交付') {
    go('projects')
    return
  }
  message.success(`已处理：${row.title}`)
}

function openPath(row: InboxRow) {
   message.info(`打开「${row.title}」${row.path ? `（${row.path}）` : ''}`)
}
</script>

<template>
  <div class="page">
    <div class="ct-pagetop">
      <div>
        <h1 class="page-title">统一待办</h1>
         <p class="page-desc">聚合产品审批、租户开通与流程待办。</p>
      </div>
    </div>

    <section class="card ct-card-panel">
      <div class="tabs-bar">
        <Tabs :items="tabs" :model-value="tab" aria-label="统一待办" @update:model-value="(v: string) => (tab = v)" />
      </div>
      <div class="ct-card-body ct-stack">
      <DataTable
        v-if="rows.length"
        :columns="columns"
        :rows="rows as unknown as Record<string, unknown>[]"
        :row-key="(row) => String(row.id)"
        :pager="false"
      >
        <template #cell-title="{ row }">
          <strong>{{ (row as unknown as InboxRow).title }}</strong>
        </template>
        <template #cell-state="{ value }">
           <Tag :tone="String(value).includes('通过') ? 'green' : String(value) === '进行中' ? 'blue' : 'amber'" variant="soft">
            {{ value }}
          </Tag>
        </template>
        <template #cell-actions="{ row }">
          <Button
            v-if="(row as unknown as InboxRow).act"
            variant="text"
            @click="act(row as unknown as InboxRow)"
          >
            {{ (row as unknown as InboxRow).action }}
          </Button>
          <Button
            v-if="(row as unknown as InboxRow).path"
            variant="text"
            @click="openPath(row as unknown as InboxRow)"
          >
            打开
          </Button>
        </template>
      </DataTable>

       <Empty v-else title="当前分组暂无待办" description="切换其它分组看看。" />
      </div>
    </section>
  </div>
</template>

<style scoped></style>
