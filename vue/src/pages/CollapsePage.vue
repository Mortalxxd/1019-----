<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Collapse from '@ds-vue/components/Collapse.vue'
import Tag from '@ds-vue/components/Tag.vue'
import Text from '@ds-vue/components/Text.vue'

const open = ref<string[]>(['rule'])
const accordion = ref<string[]>(['a'])
</script>

<template>
  <div class="page">
    <PageHeader title="折叠面板" description="把次要内容收起来，标题行说清里面是什么。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          折叠面板用于「默认不必读、需要时再看」的内容：高级设置、规则说明、历史记录。
          标题必须能独立看懂；面板展开不会让页面滚动到别处，收起时里面的控件也不能被 Tab 到。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">多开、手风琴、带计数、无外框、紧凑与禁用项。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">多开</span>
        <div style="width: 100%">
          <Collapse v-model="open" :items="[{ key: 'rule', title: '排班规则' }, { key: 'price', title: '票价规则' }]">
            <template #rule><Text tone="secondary">工作日 6:30–19:30 每 30 分钟一班，周末顺延 30 分钟。</Text></template>
            <template #price><Text tone="secondary">全程票价 58 元，中途站按里程递减。</Text></template>
          </Collapse>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">手风琴 · 同时只开一项</span>
        <div style="width: 100%">
          <Collapse
            v-model="accordion"
            accordion
            :items="[{ key: 'a', title: '基础信息' }, { key: 'b', title: '班次信息' }, { key: 'c', title: '审核记录' }]"
          >
            <template #a><Text tone="secondary">线路名称、起讫站与里程。</Text></template>
            <template #b><Text tone="secondary">发车时刻与票价。</Text></template>
            <template #c><Text tone="secondary">提交与审核的时间线。</Text></template>
          </Collapse>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带计数 · 无外框</span>
        <div style="width: 100%">
          <Collapse
            ghost
            :default-value="['adv']"
            :items="[{ key: 'adv', title: '高级设置', extra: '3 项' }, { key: 'log', title: '变更记录', extra: '12 条' }]"
          >
            <template #adv>
              <div class="btn-demo-row"><Tag tone="blue">自动派单</Tag><Tag tone="blue">夜间不排班</Tag><Tag tone="blue">超时提醒</Tag></div>
            </template>
            <template #log><Text tone="secondary">最近一次变更：2026-11-28 由林悦修改发车时刻。</Text></template>
          </Collapse>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">禁用项</span>
        <div style="width: 100%">
          <Collapse :items="[{ key: 'x', title: '接口配置（无权限）', disabled: true }]">
            <template #x><Text tone="secondary">无权限查看</Text></template>
          </Collapse>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">表单里的「高级设置」默认收起，避免一进页面就被十个字段压住。</p>
      </div>
      <div class="demo-panel">
        <Collapse :items="[{ key: 'more', title: '高级设置', extra: '4 项' }]" ghost compact>
          <template #more>
            <Text tone="secondary">提前发车提醒、超时补录、夜间排班、异常自动升级。</Text>
          </template>
        </Collapse>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />默认展开的那一项要是最常用的一项，其余收起。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />标题不要写成「点击展开」，直接写里面是什么。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />收起的面板里的控件不能被键盘聚焦，否则用户会迷失。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />需要同时对照两段内容时不要折叠，折叠＝默认不必读。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />手风琴只在内容互斥时用（同一时间只需看一段）。</li>
      </ul>
    </section>
  </div>
</template>
