<script setup lang="ts">
import { computed, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Tree from '@ds-vue/components/Tree.vue'
import { findTreeNode, type TreeNodeData } from '@ds-vue/components/treeData'

const current = ref('line-2')
const currentLabel = computed(() => findTreeNode(lines, current.value)?.label ?? '未选')

const lines: TreeNodeData[] = [
  {
    key: 'line-1',
    label: '1 路 · 火车站—大学城',
    icon: 'route',
    children: [
      { key: 'line-1-a', label: '上行 · 06:00—22:00', extra: '18 站' },
      { key: 'line-1-b', label: '下行 · 06:20—22:20', extra: '18 站' },
    ],
  },
  {
    key: 'line-2',
    label: '2 路 · 南站—工业园',
    icon: 'route',
    children: [
      { key: 'line-2-a', label: '上行 · 05:50—21:30', extra: '24 站' },
      { key: 'line-2-b', label: '下行 · 06:10—21:50', extra: '24 站' },
      { key: 'line-2-c', label: '区间车 · 07:00—19:00', extra: '9 站', disabled: true },
    ],
  },
  { key: 'line-3', label: '3 路 · 环城线', icon: 'route' },
]

const grouped: TreeNodeData[] = [
  {
    key: 'g-ops',
    label: '运营',
    group: true,
    children: [
      { key: 'g-ops-1', label: '班次管理', icon: 'calendar-event' },
      { key: 'g-ops-2', label: '车辆调度', icon: 'bus' },
      { key: 'g-ops-3', label: '驾驶员工时', icon: 'clock' },
    ],
  },
  {
    key: 'g-safe',
    label: '安全',
    group: true,
    children: [
      { key: 'g-safe-1', label: '隐患排查', icon: 'alert-triangle' },
      { key: 'g-safe-2', label: '事故档案', icon: 'file-shield' },
    ],
  },
]

const checked = ref<string[]>(['line-1-a'])
</script>

<template>
  <div class="page">
    <PageHeader title="树" description="多层级结构，一层层展开看，也能勾选一堆一起处理。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          树用来表达「有上下级关系」的数据：线路下有方向，方向下有站点，目录下有页面。
          层级越深越难扫读，所以超过三层就该考虑改成分栏或搜索；分组头只做归类，不能点选。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">层级展开、选中、勾选、分组头与禁用项。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">层级与选中</span>
        <Tree :data="lines" :selected="current" @select="current = $event" />
        <span class="section-desc">当前选中：{{ currentLabel }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">勾选</span>
        <Tree :data="lines" checkable :default-expand-all="true" :default-checked-keys="checked" @check="checked = $event" />
        <span class="section-desc">已勾选 {{ checked.length }} 项；勾父级不会自动带上子级，取舍交给业务规则。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">分组头</span>
        <Tree :data="grouped" default-expand-all />
        <span class="section-desc">分组头没有展开箭头、点了也不选中，只负责归类。</span>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">线路树 + 底部统计：一眼看出这棵树管了多大一片。</p>
      </div>
      <div class="demo-panel">
        <Tree :data="lines" default-expand-all>
          <template #footer>3 条线路 · 76 个班次 · 覆盖 41 个站点</template>
        </Tree>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />层级控制在三层以内；再深用「搜索 + 面包屑」代替。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />默认展开到「能看出有哪些分支」即可，全展开会让长树一眼看不到头。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />勾选语义要写清：勾父级是「含全部子级」还是「只选父级」，两种都行，但必须唯一。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />行内操作悬停才出现，不要常驻一排图标把标签挤窄。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />禁用项要说明原因（缺权限、已归档），只置灰等于让人反复尝试。</li>
      </ul>
    </section>
  </div>
</template>
