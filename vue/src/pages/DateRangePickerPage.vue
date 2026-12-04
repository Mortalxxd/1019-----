<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import DateRangePicker from '@ds-vue/components/DateRangePicker.vue'
import type { DateRange, DateRangePreset } from '@ds-vue/components/DateRangePicker.vue'
import { addDays, todayISO } from '@ds-vue/components/dateShared'

const range = ref<DateRange | null>({ start: '2026-11-01', end: '2026-11-30' })
const empty = ref<DateRange | null>(null)

const presets: DateRangePreset[] = [
  { label: '近 7 天', start: () => addDays(todayISO(), -6), end: () => todayISO() },
  { label: '近 30 天', start: () => addDays(todayISO(), -29), end: () => todayISO() },
  { label: '本月', start: () => `${todayISO().slice(0, 7)}-01`, end: () => todayISO() },
]
</script>

<template>
  <div class="page">
    <PageHeader title="日期区间" description="点起点、再点终点，中间连成一段。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          日期区间用于「一段时间」：报表统计范围、有效期起止、查询过去一周。
          两个日期是同一个字段的两端，所以放在一个控件里选，而不是并排两个日期框。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">两次点选、快捷区间与确认后落值。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <div style="max-width: 320px">
          <DateRangePicker v-model="range" aria-label="统计区间" />
        </div>
        <span class="section-desc">当前：{{ range?.start }} → {{ range?.end }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">快捷区间</span>
        <div style="max-width: 320px">
          <DateRangePicker v-model="empty" :presets="presets" placeholder="选择统计区间" />
        </div>
        <span class="section-desc">快捷项只填草稿，仍要点「确定」才落值——避免误触就改了查询条件。</span>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">运营报表：默认最近 30 天，可往前翻月。</p>
      </div>
      <div class="demo-panel">
        <div style="display: flex; gap: 24px; align-items: flex-start; flex-wrap: wrap">
          <div style="width: 320px">
            <DateRangePicker v-model="range" :presets="presets" />
          </div>
          <div style="display: grid; gap: 8px">
            <span class="section-subtitle" style="margin: 0">统计区间</span>
            <span class="section-desc" style="margin: 0">{{ range?.start }} 至 {{ range?.end }}</span>
            <span class="section-desc" style="margin: 0">区间长度按自然日计算，两端都包含。</span>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />区间两端是否都包含必须在文案里说清（本组件含首尾两天）。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />先点终点会自动把顺序摆正，不要报「开始不能晚于结束」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />区间未选完时「确定」置灰，并提示还差哪一端。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />超过一年的区间在日历里翻页很痛苦，这时该给两个文本框 + 快捷项。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />缓存里存的是具体日期，快捷项请在打开面板时再求值。</li>
      </ul>
    </section>
  </div>
</template>
