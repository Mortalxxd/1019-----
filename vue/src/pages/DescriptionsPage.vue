<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Descriptions from '@ds-vue/components/Descriptions.vue'
import Tag from '@ds-vue/components/Tag.vue'
import type { DescriptionItem } from '@ds-vue/components/Descriptions.vue'

const BASIC: DescriptionItem[] = [
  { label: '线路编号', value: 'JT-1001' },
  { label: '线路名称', value: '杭州东 — 宁波南' },
  { label: '所属企业', value: '杭州长途运输有限公司' },
  { label: '里程', value: '156 公里' },
]

const SINGLE: DescriptionItem[] = [
  { label: '线路编号', value: 'JT-1001' },
  { label: '途经站点', value: '杭州东、绍兴北、余姚北、宁波南', block: true },
  { label: '备注', value: '节假日按高峰班次运行，遇恶劣天气停运。', block: true },
]

const THREE: DescriptionItem[] = [
  { label: '日均班次', value: '12 班' },
  { label: '日均客流', value: '860 人次' },
  { label: '准点率', value: '96.4%' },
  { label: '投诉率', value: '0.02%' },
  { label: '平均票价', value: '¥ 58' },
  { label: '运营车辆', value: '6 辆' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="描述列表" description="只读的「标签 + 值」成对呈现，详情页的主力排版。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          描述列表用于「看」而不是「改」：标签统一次要色、值用正文色，按列对齐。
          长文本独占一行，不要为了凑齐列数把一段话挤进半列。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">两列、一列、三列与长文本独占整行。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">两列 · 默认</span>
        <Descriptions :items="BASIC" :columns="2" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">三列 · 指标类</span>
        <Descriptions :items="THREE" :columns="3" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">长文本独占整行</span>
        <Descriptions :items="SINGLE" :columns="1" />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">侧边抽屉里的线路详情：状态用标签、其余用描述列表。</p>
      </div>
      <div class="demo-panel">
        <Descriptions
          :items="[
            { label: '状态', value: '运行中' },
            { label: '线路编号', value: 'JT-1001' },
            { label: '所属企业', value: '杭州长途运输有限公司' },
            { label: '里程', value: '156 公里' },
          ]"
          :columns="2"
        />
        <div style="margin-top: 12px"><Tag tone="green" dot>运行中</Tag></div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />标签文案短、含义唯一（「里程」而不是「线路总里程（公里）」）。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />值为空时统一写「—」，不要留空白或写「无数据」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一页的列数保持一致，不要上两列下三列。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />数值带单位时单位跟随值，不要放进标签里。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />需要编辑的字段不要用描述列表，那是表单的活。</li>
      </ul>
    </section>
  </div>
</template>
