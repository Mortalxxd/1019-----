<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import InputTag from '@ds-vue/components/InputTag.vue'

const labels = ref<string[]>(['早高峰', '跨区'])
const tags = ref<string[]>(['早晚高峰', '学生专线', '夜班'])
</script>

<template>
  <div class="page">
    <PageHeader title="标签输入" description="一次填多个短词，回车成词、退格删词。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          标签输入用于「同一个字段要填好几个短值」的场景：线路标签、适用人群、检索关键词。
          每个词独立成块，能单独删，比在一行里用逗号分隔更清楚谁是谁。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">基础录入、上限与禁用。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础</span>
        <InputTag v-model="labels" placeholder="输入标签后回车" />
        <span class="section-desc">已填 {{ labels.length }} 个：{{ labels.join('、') || '空' }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">上限</span>
        <InputTag v-model="tags" :max-count="5" placeholder="最多 5 个" />
        <span class="section-desc">到上限后输入框提示「最多 5 个」，不再接受新词。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">状态</span>
        <div class="btn-demo-row" style="align-items: center; gap: 12px; flex-wrap: wrap">
          <InputTag :default-value="['只读']" disabled />
          <InputTag :default-value="['格式不对']" error />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">线路标签：给一条班次打上多个属性，便于后续筛选。</p>
      </div>
      <div class="demo-panel">
        <div style="display: grid; gap: 8px; max-width: 420px">
          <span class="section-desc" style="margin: 0">适用标签</span>
          <InputTag v-model="tags" :max-count="5" placeholder="输入标签后回车" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />词要短（两到六个字），长句请改用多行文本。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />重复词自动忽略，避免同一标签出现两次。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />数量要有上限，十几个标签会把输入区撑成两行以上。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />如果词表是固定的，请改用多选下拉或树选择，别让人自由发挥。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />每个标签都要有可见的删除按钮，只支持退格删会漏掉鼠标用户。</li>
      </ul>
    </section>
  </div>
</template>
