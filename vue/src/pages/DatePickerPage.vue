<script setup lang="ts">
import { computed, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import DatePicker from '@ds-vue/components/DatePicker.vue'
import { addDays, todayISO } from '@ds-vue/components/dateShared'

const day = ref('2026-12-02')
const blank = ref('')
const future = ref('')

const presets = [
  { label: '今天', value: () => todayISO() },
  { label: '昨天', value: () => addDays(todayISO(), -1) },
  { label: '近 7 天', value: () => addDays(todayISO(), -6) },
]

const today = todayISO()
const noFuture = computed(() => (iso: string) => iso > today)
</script>

<template>
  <div class="page">
    <PageHeader title="日期选择" description="点一天就回填，快捷日期放在面板边上。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          日期选择处理「一个确定的日期」：查询某天的班次、设某天生效、填某个到期日。
          只要年月不要日时用月份选择，需要跨几天时用日期区间——日历本身只管一天。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础选日、快捷日期与不可选日期。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <div style="max-width: 260px">
          <DatePicker v-model="day" aria-label="查询日期" />
        </div>
        <span class="section-desc">当前：{{ day || '未选' }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">快捷日期</span>
        <div style="max-width: 380px">
          <DatePicker v-model="blank" :presets="presets" placeholder="选择日期" />
        </div>
        <span class="section-desc">「今天 / 近 7 天」用函数求值，不会写成打开页面那天。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">不可选未来</span>
        <div style="max-width: 260px">
          <DatePicker v-model="future" :disabled-date="noFuture" placeholder="只能选今天及以前" />
        </div>
        <span class="section-desc">不能选的日期提前置灰，比选完报错友好。</span>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">排班生效日：选一天，右侧显示当天要发的班次数。</p>
      </div>
      <div class="demo-panel">
        <div style="display: flex; gap: 24px; align-items: flex-start; flex-wrap: wrap">
          <div style="width: 260px">
            <DatePicker v-model="day" :presets="presets" placeholder="选择生效日期" />
          </div>
          <div style="display: grid; gap: 8px">
            <span class="section-subtitle" style="margin: 0">{{ day || '未选日期' }}</span>
            <span class="section-desc" style="margin: 0">该日已排班次：128 班（含加班车 6 班）</span>
            <span class="section-desc" style="margin: 0">首班 05:50 · 末班 22:20</span>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />日期统一写成 2026-12-02 这样的完整日期，避免时区把「今天」算成昨天。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />周首日固定周一，全站一致。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />「今天」「已选」两种标记都要能看见，且彼此可区分。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />快捷项写相对日期（今天 / 近 7 天），不要写死具体某天。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />允许清空就要在面板里给「清除」，别指望用户自己删输入框。</li>
      </ul>
    </section>
  </div>
</template>
