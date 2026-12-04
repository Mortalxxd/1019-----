<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import TreeSelect from '@ds-vue/components/TreeSelect.vue'
import type { TreeNodeData } from '@ds-vue/components/treeData'

const station = ref('s-2-1')
const office = ref('')
const disabled = ref('s-1')

const stations: TreeNodeData[] = [
  {
    key: 's-1',
    label: '火车站枢纽',
    icon: 'building-station',
    children: [
      { key: 's-1-1', label: '北广场站台' },
      { key: 's-1-2', label: '南广场站台' },
    ],
  },
  {
    key: 's-2',
    label: '大学城片区',
    icon: 'building-station',
    children: [
      { key: 's-2-1', label: '东门站' },
      { key: 's-2-2', label: '图书馆站' },
      { key: 's-2-3', label: '体育馆站', disabled: true },
    ],
  },
  {
    key: 's-3',
    label: '工业园片区',
    icon: 'building-station',
    children: [{ key: 's-3-1', label: '一号门站' }],
  },
]
</script>

<template>
  <div class="page">
    <PageHeader title="树选择" description="下拉里是一棵树，选中后只回填一个节点。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          树选择用于「候选值本身有层级」的单个字段：选定站点、归到某个目录、挂到某条线路。
          和级联选择的区别是它允许选中间层（片区也能选），而级联必须一路选到叶子。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">带检索、可清空与禁用。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <TreeSelect v-model="station" :tree-data="stations" placeholder="选择站点" clearable />
        <span class="section-desc">当前值：{{ station || '未选' }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">检索</span>
        <TreeSelect v-model="office" :tree-data="stations" placeholder="搜索站点或片区" clearable />
        <span class="section-desc">输入关键词只留命中枝，父链仍保留，层级不会塌。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">禁用</span>
        <TreeSelect v-model="disabled" :tree-data="stations" disabled />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">排班表单：把班次挂到某个站点的某个区域。</p>
      </div>
      <div class="demo-panel">
        <div style="display: grid; gap: 8px; max-width: 320px">
          <span class="section-desc" style="margin: 0">归属站点</span>
          <TreeSelect v-model="station" :tree-data="stations" placeholder="选择站点" clearable />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />只要一个值就够时用树选择，多选用树 + 勾选或穿梭框。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />可选项超过两屏必须带检索，否则用户只能一层层翻。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />允许选中间层就要在字段名里说清（「归属片区」），别让人猜。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />回填要显示完整路径或至少唯一名称，只显示「东门站」会在同名时歧义。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />禁用节点要给出原因，置灰但不解释等于没做。</li>
      </ul>
    </section>
  </div>
</template>
