<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Radio from '@ds-vue/components/Radio.vue'
import RadioGroup from '@ds-vue/components/RadioGroup.vue'

const single = ref('yes')
const grouped = ref('all')
const horizontal = ref('month')

const OPTIONS = [
  { label: '全部数据', value: 'all' },
  { label: '本企业', value: 'own' },
  { label: '仅本人', value: 'self' },
  { label: '指定人员（暂不可选）', value: 'pick', disabled: true },
]
</script>

<template>
  <div class="page">
    <PageHeader title="单选框" description="多选一，选项少且需要一眼看全时用它代替下拉。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          单选适合 2–5 个互斥选项：选项全摆在明面上，点一下就切换，不用展开面板。
          选项超过 5 个改用选择器；需要「都不选」时给一个明确的「不启用」选项，不要靠取消勾选。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">单个、竖向成组、横向成组、含禁用项与裸控件。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">单个</span>
        <div class="btn-demo-row">
          <Radio label="是" :model-value="single === 'yes'" @change="single = 'yes'" />
          <Radio label="否" :model-value="single === 'no'" @change="single = 'no'" />
          <Radio label="不可选" :model-value="false" disabled />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">竖向成组 · 默认</span>
        <RadioGroup v-model="grouped" :options="OPTIONS" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">横向成组</span>
        <RadioGroup
          v-model="horizontal"
          direction="horizontal"
          :options="[{ label: '按日', value: 'day' }, { label: '按周', value: 'week' }, { label: '按月', value: 'month' }]"
        />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">表格内裸控件</span>
        <div class="btn-demo-row">
          <Radio :model-value="grouped === 'all'" aria-label="选择全部数据" @change="grouped = 'all'" />
          <span class="section-desc">不带文字，靠表头与列宽说明含义，无障碍名称必备。</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">表单里决定「数据范围」，是最常见的单选场景。</p>
      </div>
      <div class="demo-panel">
        <span class="frm-label">数据范围</span>
        <RadioGroup v-model="grouped" :options="OPTIONS" />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />单选组必须有默认值，不要出现「都没选中」的初始态。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />选项文案之间要能互相区分，不要只差一个字。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />禁用项保留显示并说明原因，直接删掉会让人以为漏了。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />横向排列时最多 4 个，超过就换行或改竖向。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />需要「多选一但可取消」时，单选不适用，改用开关或复选。</li>
      </ul>
    </section>
  </div>
</template>
