<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import Rate from '@ds-vue/components/Rate.vue'

const score = ref(4)
const half = ref(3.5)
const readOnly = ref(5)
</script>

<template>
  <div class="page">
    <PageHeader title="评分" description="点星打分，也可只读展示已有分值。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          评分用在「主观好坏」的场合：司机服务态度、站点环境、应用易用度。
          星级越少越粗，5 星足够；能打半分时打开半星，但别指望它能表达「差一点点」的细微差别——那要写评语。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">整星、半星、只读与禁用。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">整星</span>
        <div class="btn-demo-row" style="align-items: center; gap: 16px">
          <Rate v-model="score" show-text aria-label="整星打分" />
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">半星</span>
        <div class="btn-demo-row" style="align-items: center; gap: 16px">
          <Rate v-model="half" allow-half show-text aria-label="半星打分" />
        </div>
        <span class="section-desc">点左右半区即可打出 x.5 分。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">只读与禁用</span>
        <div class="btn-demo-row" style="align-items: center; gap: 24px">
          <Rate :model-value="readOnly" read-only show-text aria-label="只读评分" />
          <Rate :model-value="2" disabled show-text aria-label="禁用评分" />
        </div>
        <span class="section-desc">左侧为「已评分只读」，右侧为「本条不可评分」。</span>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">乘车体验评价：星级 + 一句评语。</p>
      </div>
      <div class="demo-panel">
        <div style="display: grid; gap: 12px">
          <span class="section-desc" style="margin: 0">本次乘车体验</span>
          <Rate v-model="score" show-text aria-label="本次乘车体验" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />星级数量固定 5 个，不要为了「更精细」加到 10 个。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />只读展示已有分值时必须给数值，留空会被读成「未评分」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />必须有文字或读屏说明在打什么分，光几颗星没人知道评的是哪一项。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />提交后允许修改的分值要保留可点状态，别一键变只读。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />评分是主观项，不要拿它当「完成度」或「优先级」这类客观维度。</li>
      </ul>
    </section>
  </div>
</template>
