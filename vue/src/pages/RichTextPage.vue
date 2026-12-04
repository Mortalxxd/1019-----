<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import RichText from '@ds-vue/components/RichText.vue'

const draft = ref(
  '<h2>11 月运营简报</h2><p>本月共发送班次 <strong>38,940</strong> 班，准点率 <strong>96.4%</strong>，较上月提升 1.2 个百分点。</p><ul><li>加密早高峰班次 126 班</li><li>新开线路 2 条：南站—保税区、大学城—高铁站</li><li>完成机务检修 214 台次</li></ul><blockquote>下周需重点跟进：春运加班车申报截止 12 月 20 日。</blockquote>',
)
const notice = ref('<p>请各车队于 <strong>每周五 17:00 前</strong> 提交下周排班建议。</p>')
const readonly = ref(
  '<h3>已归档公告</h3><p>2026 年第三季度安全行车培训已完成，参训覆盖率 <strong>100%</strong>。</p>',
)
</script>

<template>
  <div class="page">
    <PageHeader title="富文本" description="带工具栏的正文编辑区，写公告、简报与处理说明。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          富文本用于「要排版、但不是整页文档」的内容：公告正文、周报简报、工单处理说明。
          工具栏只留常用的十来项——标题、强调、列表、引用、对齐、链接，够写清楚一句话就行。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">完整工具栏、聚焦态、只读态与字数统计。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">完整工具栏</span>
        <RichText v-model="draft" aria-label="运营简报" />
        <span class="section-desc">选中文字后点工具栏按钮生效；「H1 / H2 / H3」管段落级别，其余管行内样式。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">只读</span>
        <RichText :model-value="readonly" read-only :min-height="120" aria-label="已归档公告" />
        <span class="section-desc">已发布的公告不允许再改，工具栏整体禁用，正文仍可选中与复制。</span>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">发通知：标题、正文、要点列表，底部实时显示字数。</p>
      </div>
      <div class="demo-panel">
        <div style="display: grid; gap: 12px">
          <span class="section-desc" style="margin: 0">公告正文</span>
          <RichText v-model="notice" :min-height="160" aria-label="公告正文" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />工具栏只放业务真用得上的命令，堆二十个按钮没人会去点。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />能选字号就会选出一页里五种字号，标题只给三个层级即可。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />粘贴外部内容要先净化，否则会把别处的字体、行高一起带进来。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />正文区域最少高度固定，内容增减时页面不要跟着上下跳。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />只读与可编辑的差别要在视觉上看得出来，别让人对着点不动的工具栏发呆。</li>
      </ul>
    </section>
  </div>
</template>
