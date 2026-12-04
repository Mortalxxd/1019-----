<script setup lang="ts">
import { computed, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import DateTimePicker from '@ds-vue/components/DateTimePicker.vue'

const dispatch = ref('2026-12-02 06:30')
const close = ref('')
const today = new Date()

const noPast = computed(() => (iso: string) => {
  const pad = (n: number) => String(n).padStart(2, '0')
  const key = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
  return iso < key
})
</script>

<template>
  <div class="page">
    <PageHeader title="日期时间" description="左边点日期、右边点时分，一次选完。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          日期时间用于「具体到几点几分的那一刻」：发车时间、保养预约、消息定时发送。
          日和时本来是一个值的两半，分开两个控件填会经常出现「改了日期忘了改时间」。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">日期 + 时分、分钟档位与不可选过去。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <div style="max-width: 260px">
          <DateTimePicker v-model="dispatch" aria-label="发车时间" />
        </div>
        <span class="section-desc">当前：{{ dispatch || '未选' }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">分钟档位</span>
        <div style="max-width: 260px">
          <DateTimePicker v-model="close" :minute-step="15" placeholder="每 15 分钟一档" />
        </div>
        <span class="section-desc">排班大多按整刻钟走，档位粗一点少滚动。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">不可选过去</span>
        <div style="max-width: 260px">
          <DateTimePicker :default-value="''" :disabled-date="noPast" placeholder="只能选今天及以后" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">保养预约：选到分钟，右侧给出「还有多久到期」。</p>
      </div>
      <div class="demo-panel">
        <div style="display: flex; gap: 24px; align-items: flex-start; flex-wrap: wrap">
          <div style="width: 260px">
            <DateTimePicker v-model="dispatch" :minute-step="15" :disabled-date="noPast" aria-label="保养预约" />
          </div>
          <div style="display: grid; gap: 8px">
            <span class="section-subtitle" style="margin: 0">预约时间</span>
            <span class="section-desc" style="margin: 0">{{ dispatch || '未选' }}</span>
            <span class="section-desc" style="margin: 0">提前 2 小时可免费改约。</span>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />值统一写成 2026-12-02 06:30 这样的一条；秒与时区不混进来。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />打开面板时把时分列滚到已选档位，否则永远停在 00:00。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />分钟档位按业务定：发车 5 分钟、预约 15 分钟，档位太细反而难选。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />点日期只换日、保留已选时分，不要重置成 00:00。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />需要「此刻」时给一个快捷项，让人少点两列。</li>
      </ul>
    </section>
  </div>
</template>
