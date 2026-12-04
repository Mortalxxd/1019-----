<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import TimePicker from '@ds-vue/components/TimePicker.vue'

const depart = ref('06:30')
const precise = ref('')
const second = ref('')
</script>

<template>
  <div class="page">
    <PageHeader title="时间选择" description="时 / 分两列点选，确定后才落值。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          时间选择只处理「一天内的某个时刻」：发车时刻、班次开始时间、巡检打卡点。
          它不涉及日期；要连日期一起选时用日期时间。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">时分、分钟档位、含秒与可清空。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <div style="max-width: 220px">
          <TimePicker v-model="depart" aria-label="发车时刻" />
        </div>
        <span class="section-desc">当前：{{ depart || '未选' }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">分钟档位</span>
        <div style="max-width: 220px">
          <TimePicker v-model="precise" :minute-step="15" placeholder="每 15 分钟一档" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">含秒</span>
        <div style="max-width: 220px">
          <TimePicker v-model="second" show-seconds placeholder="精确到秒" aria-label="打卡时刻" />
        </div>
        <span class="section-desc">值随之带上秒（06:30:00）；只有真需要秒时才打开。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">可清空与禁用</span>
        <div class="btn-demo-row" style="align-items: center; gap: 12px; flex-wrap: wrap">
          <TimePicker v-model="precise" clearable placeholder="可清空" />
          <TimePicker :default-value="'08:00'" disabled />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">班次时刻：首班与末班各填一个时间。</p>
      </div>
      <div class="demo-panel">
        <div style="display: flex; gap: 24px; align-items: center; flex-wrap: wrap">
          <div style="display: grid; gap: 8px">
            <span class="section-desc" style="margin: 0">首班</span>
            <TimePicker v-model="depart" aria-label="首班时刻" />
          </div>
          <div style="display: grid; gap: 8px">
            <span class="section-desc" style="margin: 0">末班</span>
            <TimePicker v-model="precise" :default-value="'22:20'" aria-label="末班时刻" />
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />时间统一写成 06:30（要秒时写 06:30:00），不要用 12 小时制加 AM / PM。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />点选只改草稿，「确定」才落值——滚一列就提交一次没法撤销。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />档位按业务定，发车 5 分钟一档够用，秒级只给打卡这类场景。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />跨零点的班次（22:00 到 02:00）要用时间段并写明「次日」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />打开面板把已选档位滚进视野，别让人自己找。</li>
      </ul>
    </section>
  </div>
</template>
