<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Calendar from '@ds-vue/components/Calendar.vue'

const picked = ref('2026-12-02')
const today = ref('')

/** 周末与已过去的日期不可排班：给出的是「不能选」而不是「选了再说」 */
function blocked(date: string) {
  const day = new Date(`${date}T00:00:00`).getDay()
  return day === 0 || day === 6 || date < '2026-12-01'
}
</script>

<template>
  <div class="page">
    <PageHeader title="日历" description="一个月摆开，点一天就选中。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          日历适合「要按某一天查或排」的场景：按日看班次、选一天做报表、挑排班日期。
          只看月份就够时用月份选择，需要区间时用日期区间，日历本身只解决「选一天」。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础选日、不可选日期与今天标记。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <div style="max-width: 320px">
          <Calendar v-model="picked" />
        </div>
        <span class="section-desc">已选：{{ picked }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">不可选</span>
        <div style="max-width: 320px">
          <Calendar v-model="today" :disabled-date="blocked" aria-label="排班日期" />
        </div>
        <span class="section-desc">周末与 12 月之前的日期置灰不可选：能选的才是有效的，比选完报错友好。</span>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">排班页：选一天，下面列表跟着换。</p>
      </div>
      <div class="demo-panel">
        <div style="display: flex; gap: 24px; flex-wrap: wrap; align-items: flex-start">
          <div style="width: 300px">
            <Calendar v-model="picked" :disabled-date="blocked" aria-label="排班日期" />
          </div>
          <div style="display: grid; gap: 8px">
            <span class="section-subtitle" style="margin: 0">{{ picked }} 的班次</span>
            <span class="section-desc" style="margin: 0">06:30 首班 · 18 站 · 准点</span>
            <span class="section-desc" style="margin: 0">12:00 午间 · 18 站 · 准点</span>
            <span class="section-desc" style="margin: 0">22:20 末班 · 18 站 · 待发车</span>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />周首日固定为周一，全站一致，不要这一处周一那一处周日。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />不可选的日期要提前置灰，别让用户点完才知道不行。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />「今天」和「已选」是两种标记，都要看得见且能区分。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />日期按「年-月-日」存成 2026-12-02 这样的完整写法，避免时区把今天算成昨天。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />需要跨月选「哪几天」时用日期区间，不要让人在日历里点两次。</li>
      </ul>
    </section>
  </div>
</template>
