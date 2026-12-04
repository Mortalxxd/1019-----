<script setup lang="ts">
import { computed, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Transfer from '@ds-vue/components/Transfer.vue'
import type { TransferItem } from '@ds-vue/components/Transfer.vue'

const permissions: TransferItem[] = [
  { key: 'view', label: '查看班次' },
  { key: 'edit', label: '编辑班次' },
  { key: 'export', label: '导出报表' },
  { key: 'dispatch', label: '车辆调度' },
  { key: 'audit', label: '审批加班' },
  { key: 'remove', label: '删除记录' },
  { key: 'billing', label: '对账结算', disabled: true },
]

const granted = ref<string[]>(['view', 'edit'])
const empty = ref<string[]>([])
const grantedLabels = computed(() =>
  granted.value.map((key) => permissions.find((item) => item.key === key)?.label ?? key),
)
</script>

<template>
  <div class="page">
    <PageHeader title="穿梭框" description="左右两栏搬来搬去，一眼看清「给了什么、没给什么」。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          穿梭框适合「候选不多、但要看清分界」的多选：权限分配、可见栏目、参与人。
          左边是未选、右边是已选，勾选后一键搬过去。数量上百时它就不如多选下拉了。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">勾选搬运、空态与禁用项。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">权限分配</span>
        <Transfer v-model="granted" :data-source="permissions" source-title="可授权限" target-title="已授权限" />
        <span class="section-desc">已授权限：{{ grantedLabels.join('、') || '空' }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">空态</span>
        <Transfer v-model="empty" :data-source="permissions" source-title="可授权限" target-title="已授权限" />
        <span class="section-desc">右侧为空时给一句「暂无数据」，不要留一块空白。</span>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">角色配置：给「调度员」勾上能用的功能。</p>
      </div>
      <div class="demo-panel">
        <Transfer v-model="granted" :data-source="permissions" source-title="全部权限" target-title="调度员权限" />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />候选项控制在 15 条以内，再多请加搜索或多选下拉。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />两栏标题要说明「这是全量还是已选」，别都叫「列表」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />搬运前必须勾选；不勾也能搬会让人误以为变成全选。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不可授权的项要置灰并说明原因（缺依赖、需上级审批）。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />两栏高度对齐，一长一短看着像加载失败。</li>
      </ul>
    </section>
  </div>
</template>
