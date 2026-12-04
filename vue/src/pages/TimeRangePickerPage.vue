<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import TimeRangePicker from '@ds-vue/components/TimeRangePicker.vue'
import type { TimeRange } from '@ds-vue/components/TimeRangePicker.vue'

const peak = ref<TimeRange | null>({ start: '07:00', end: '09:00' })
const empty = ref<TimeRange | null>(null)

const custom = [
  { label: '早高峰', start: '07:00', end: '09:00' },
  { label: '晚高峰', start: '17:00', end: '19:00' },
  { label: '夜间', start: '22:00', end: '23:30' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="时间段" description="开始 / 结束两列点选，附常用时段。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          时间段用于「一天内的一段」：早晚高峰、限行时段、营业时间。
          它和日期区间的区别是不带日期，所以只能表达「每天都这样」的规则。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">两列点选、快捷时段与确认落值。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <div style="max-width: 260px">
          <TimeRangePicker v-model="peak" aria-label="高峰时段" />
        </div>
        <span class="section-desc">当前：{{ peak?.start }} - {{ peak?.end }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">自定义快捷时段</span>
        <div style="max-width: 260px">
          <TimeRangePicker v-model="empty" :presets="custom" placeholder="选择时段" />
        </div>
        <span class="section-desc">默认给「全天 / 上午 / 下午 / 夜间」，需要别的口径就传自己的。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">30 分钟档位</span>
        <div style="max-width: 260px">
          <TimeRangePicker v-model="peak" :step="30" aria-label="档位时段" />
        </div>
        <span class="section-desc">档位越粗越好选；需要精确到 5 分钟时把档位调细即可。</span>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">限行规则：工作日 07:00–09:00 与 17:00–19:00 两段。</p>
      </div>
      <div class="demo-panel">
        <div style="display: flex; gap: 24px; align-items: center; flex-wrap: wrap">
          <div style="display: grid; gap: 8px">
            <span class="section-desc" style="margin: 0">早高峰</span>
            <TimeRangePicker v-model="peak" :presets="custom" aria-label="早高峰" />
          </div>
          <div style="display: grid; gap: 8px">
            <span class="section-desc" style="margin: 0">晚高峰</span>
            <TimeRangePicker v-model="empty" :presets="custom" aria-label="晚高峰" />
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />两端都是闭区间，是否含端点要在文案里说清。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />开始晚于结束时自动互相推一格，不要让人看到反向区间。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />跨零点的时段（22:00–02:00）要另设「次日」标记，否则会被算成 0 长度。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />常用档位做成快捷项，比让每个人滚两列快得多。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />要连日期一起限定时用「日期 + 时间段」两个字段，别硬塞进一个控件。</li>
      </ul>
    </section>
  </div>
</template>
