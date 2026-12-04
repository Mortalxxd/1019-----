<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Select from '@ds-vue/components/Select.vue'
import Button from '@ds-vue/components/Button.vue'
import FormItem from '@ds-vue/components/FormItem.vue'

const single = ref('hz')
const searchable = ref('')
const multi = ref<string[]>(['hz'])
const city = ref('')

const cities = [
  { label: '杭州', value: 'hz' },
  { label: '宁波', value: 'nb' },
  { label: '温州', value: 'wz' },
  { label: '绍兴', value: 'sx' },
  { label: '嘉兴', value: 'jx', disabled: true },
]

const lines = [
  { label: '杭州东 — 宁波南', value: 'l1', group: '城际' },
  { label: '杭州东 — 温州南', value: 'l2', group: '城际' },
  { label: '杭州东 — 台州', value: 'l3', group: '城际' },
  { label: '宁波 — 舟山', value: 'l4', group: '市域' },
  { label: '义乌 — 金华', value: 'l5', group: '市域' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="选择器" description="从固定选项里选一个或几个，选项多时带检索。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          选项固定、数量有限时用选择器；选项需要边输边找时开检索；需要多选时切换为多选形态，
          已选项以标签形式回显，可逐个移除。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">单选、可检索、多选、分组、禁用与状态对照。</p>
      </div>
      <div class="demo-grid-2">
        <FormItem label="单选"><Select v-model="single" :options="cities" aria-label="所属城市" /></FormItem>
        <FormItem label="可检索" hint="按名称或编码搜索">
          <Select v-model="searchable" :options="lines" show-search show-search-placeholder="搜索线路" aria-label="线路" />
        </FormItem>
        <FormItem label="多选"><Select v-model="multi" :options="cities" multiple aria-label="覆盖城市" /></FormItem>
        <FormItem label="分组">
          <Select :options="lines" default-value="l1" aria-label="分组线路" />
        </FormItem>
        <FormItem label="禁用"><Select :options="cities" model-value="hz" disabled aria-label="禁用示例" /></FormItem>
        <FormItem label="错误" hint="请选择一个城市"><Select :options="cities" placeholder="请选择" error aria-label="错误示例" /></FormItem>
        <FormItem label="悬停态"><Select :options="cities" model-value="nb" visual-state="hover" aria-label="悬停示例" /></FormItem>
        <FormItem label="聚焦态"><Select :options="cities" model-value="wz" visual-state="focus" aria-label="聚焦示例" /></FormItem>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">筛选栏里三个选择器并排，宽度一致；换城市后结果区立即更新。</p>
      </div>
      <div class="btn-demo-row">
        <Select v-model="city" :options="cities" placeholder="所属城市" aria-label="筛选城市" />
        <Select :options="lines" placeholder="线路" aria-label="筛选线路" />
        <Select :options="[{ label: '全部状态', value: 'all' }, { label: '运行中', value: 'on' }, { label: '已停用', value: 'off' }]" model-value="all" aria-label="筛选状态" />
        <Button variant="tertiary" icon="refresh">重置</Button>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />选项超过 8 条就开检索，不要让人在长列表里翻找。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />选项文案要能独立看懂，不要依赖上下文省略主语。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />多选默认不限制数量；需要限制时在选项下方写明上限。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />禁用选项仍要出现在列表里，让人知道「有这一项但现在不可选」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />选项为空时给出说明（暂无匹配），不要只留一个空面板。</li>
      </ul>
    </section>
  </div>
</template>
