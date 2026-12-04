<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import TokenTable from '@/components/TokenTable.vue'
import { fontFamilyTokens, fontSizeTokens, fontWeightTokens } from '@ds-vue/data/variables'
</script>

<template>
  <div class="page">
    <PageHeader title="字体变量" description="字体族、字号与字重的统一口径，保证文字层级一致。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">字体家族</h2>
        <p class="section-desc">
          界面统一使用基础字体族，不引入其他字体；等宽字体暂不应用，所有文字均使用基础字体族。
        </p>
      </div>
      <TokenTable :items="fontFamilyTokens" />
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">字号变量</h2>
        <p class="section-desc">
          字号按用途划分为辅助、正文、标题与展示四个层级，全站最小字号为 14px；14px 只保留「辅助文字」与「正文」两个变量，同值不再按用途拆成多个；弹窗标题单独使用 17px 一档，介于标题 1 与标题 2 之间。
        </p>
      </div>
      <div class="type-list">
        <div v-for="item in fontSizeTokens" :key="item.token" class="type-row">
          <span class="type-sample" :style="{ fontSize: item.value }">交通帮中台</span>
          <span class="type-meta">
            <span class="mono type-token">{{ item.token }}</span>
            <span class="type-usage">{{ item.usage }}</span>
          </span>
          <span class="mono type-value">{{ item.value }}</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">字重变量</h2>
        <p class="section-desc">字重用于强调信息层级，同一页面内不建议同时使用三种以上字重。</p>
      </div>
      <div class="weight-list">
        <div v-for="item in fontWeightTokens" :key="item.token" class="weight-row">
          <span class="weight-sample" :style="{ fontWeight: Number(item.value) }">交通帮中台 Design System</span>
          <span class="weight-meta">
            <span class="mono weight-token">{{ item.token }}</span>
            <span class="weight-usage">{{ item.usage }}</span>
          </span>
          <span class="mono weight-value">{{ item.value }}</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
        <p class="section-desc">字体规范决定界面的阅读节奏，应在所有后台页面中保持一致。</p>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />全站最小字号为 14px，辅助文字与正文同字号；信息拥挤时优先减少内容，而不是缩小字号。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />小尺寸组件只压缩高度、内边距与间距，字号仍为 14px。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />标题与正文的字号差建议不超过两级，避免层级跳跃过大。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />最大字号仅用于数据看板与关键指标，不用于常规后台页面。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />需要纵向对齐的数值列预留等宽字体，当前版本暂不应用。</li>
      </ul>
    </section>
  </div>
</template>
