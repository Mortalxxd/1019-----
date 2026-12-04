<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import InputNumber from '@ds-vue/components/InputNumber.vue'

const seats = ref<number | null>(4)
const percent = ref<number | null>(30)
const days = ref<number | null>(7)
const empty = ref<number | null>(null)
const share = ref<number | null>(12)
const load = ref<number | null>(45)
</script>

<template>
  <div class="page">
    <PageHeader title="数字输入框" description="只收数字的输入框，带步进按钮与上下限。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          数字输入框用在「要填入一个确定数值」的地方：座位数、折扣比例、保留天数。
          输入框本身可直接键入，右侧步进按钮做小幅增减；离开输入框时按上下限与小数位收口，不会留下「12.3456 个」。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础用法、上下限、小数步进与两种尺寸。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <div class="btn-demo-row" style="align-items: center; gap: 16px">
          <InputNumber v-model="seats" :min="1" :max="99" aria-label="座位数" />
          <span class="section-desc">当前 {{ seats ?? '空' }}</span>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带单位</span>
        <div class="btn-demo-row" style="align-items: center; gap: 16px">
          <InputNumber v-model="days" :min="1" :max="365" suffix="天" aria-label="保留天数" />
          <InputNumber v-model="share" :min="0" :max="100" suffix="%" aria-label="占比" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">小数步进</span>
        <div class="btn-demo-row" style="align-items: center; gap: 16px">
          <InputNumber v-model="percent" :min="0" :max="100" :step="0.5" suffix="%" aria-label="折扣比例" />
          <span class="section-desc">每次增减 0.5，保留一位小数。</span>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">尺寸与状态</span>
        <div class="btn-demo-row" style="align-items: center; gap: 16px">
          <InputNumber v-model="seats" size="sm" :min="0" aria-label="小尺寸" />
          <InputNumber v-model="seats" disabled :min="0" aria-label="禁用" />
          <InputNumber v-model="empty" placeholder="未填写" :min="0" aria-label="空值" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">发车计划：车型座位数与加班车数量并排填写。</p>
      </div>
      <div class="demo-panel">
        <div class="btn-demo-row" style="align-items: center; gap: 24px; flex-wrap: wrap">
          <span class="section-desc" style="margin: 0">核载座位</span>
          <InputNumber v-model="load" :min="1" :max="60" suffix="座" aria-label="核载座位" />
          <span class="section-desc" style="margin: 0">加班车</span>
          <InputNumber v-model="days" :min="0" :max="20" suffix="辆" aria-label="加班车数量" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />能算出来的值不要让人填（如按座位数推算的票价），避免两处不一致。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />上下限要贴合业务：写「核载 1–60 座」，超出范围时输入框会自动回落到边界并给出提示。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />小数位只在真需要时开（如 0.5 折），否则整数更不容易填错。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />单位写在输入框右侧，不要写进占位文字。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />必填而未填时留空并提示，不要预填 0——0 是合法值，会被当成填过。</li>
      </ul>
    </section>
  </div>
</template>
