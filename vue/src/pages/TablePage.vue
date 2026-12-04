<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import DataTable from '@ds-vue/components/DataTable.vue'
import Tag from '@ds-vue/components/Tag.vue'
import Button from '@ds-vue/components/Button.vue'
import type { DataColumn } from '@ds-vue/components/DataTable.vue'

const columns: DataColumn[] = [
  { key: 'code', title: '线路编号', width: 132 },
  { key: 'name', title: '线路名称' },
  { key: 'city', title: '所属城市', width: 120 },
  { key: 'trips', title: '日均班次', kind: 'stat', width: 108 },
  { key: 'status', title: '状态', width: 116 },
  { key: 'actions', title: '操作', width: 132 },
]

const rows = [
  { code: 'JT-1001', name: '杭州东 — 宁波南', city: '杭州', trips: 12, status: '运行中' },
  { code: 'JT-1002', name: '杭州东 — 温州南', city: '杭州', trips: 8, status: '运行中' },
  { code: 'JT-1003', name: '宁波 — 台州', city: '宁波', trips: 5, status: '已停用' },
  { code: 'JT-1004', name: '义乌 — 金华', city: '金华', trips: 9, status: '运行中' },
]

const denseColumns: DataColumn[] = [
  { key: 'field', title: '字段', width: 160 },
  { key: 'meaning', title: '含义' },
  { key: 'rule', title: '规则' },
]

const denseRows = [
  { field: '线路编号', meaning: '业务侧对外可见的唯一编号', rule: '前缀 JT- 加四位流水，不可修改' },
  { field: '日均班次', meaning: '最近 30 天日均发车次数', rule: '整数，0 表示未排班' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="表格" description="成批展示结构化数据，行内操作与翻页成套出现。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          表格用于「同一批对象、同一组字段」的对照查看。列宽按字段类型分配：编号与数字固定宽度、
          文本列自适应、操作列固定在最右；首列与操作列在横向滚动时保持可见。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">完整列、状态标签、行内操作与翻页器。</p>
      </div>
      <DataTable :columns="columns" :rows="rows" :row-key="(row) => String(row.code)" :page-size="3">
        <template #cell-status="{ row }">
          <Tag :tone="row.status === '运行中' ? 'green' : 'red'" variant="light" dot>{{ row.status }}</Tag>
        </template>
        <template #cell-actions>
          <span class="ds-cell-actions">
            <Button variant="text" size="small">查看</Button>
            <Button variant="text" size="small">编辑</Button>
            <Button variant="text" size="small" tone="danger">停用</Button>
          </span>
        </template>
      </DataTable>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">说明性表格（不需要翻页、列少、文案长）与业务列表共用同一套外观。</p>
      </div>
      <DataTable :columns="denseColumns" :rows="denseRows" :row-key="(row) => String(row.field)" :pager="false" />
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />金额、数量这类要按位对齐的列右对齐；班次、版本号这类短数字居中；文本左对齐。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />行内操作按优先级从弱到强排列，删除放在最后并加结果色。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />空表要给出空状态说明，不要只留一条表头。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />翻页器常显「共 N 条」，即使只有一页也保留，方便核对筛选结果。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />列数超过 8 列或需要横向滚动时，首列与操作列固定，其余列可滚动。</li>
      </ul>
    </section>
  </div>
</template>
