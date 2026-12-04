<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import { shadowTokens } from '@ds-vue/data/variables'
</script>

<template>
  <div class="page">
    <PageHeader title="阴影变量" description="用三层阴影区分卡片、下拉与弹窗的层级。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">阴影变量</h2>
        <p class="section-desc">阴影值从轻到重依次对应悬浮、浮层与高层级容器。把鼠标移到色块上可看单层悬停阴影。</p>
      </div>
      <div class="shadow-grid">
        <div v-for="item in shadowTokens" :key="item.token" class="shadow-card">
          <div class="shadow-stage" aria-hidden="true">
            <span class="shadow-box" :style="{ boxShadow: item.value }" />
          </div>
          <div class="shadow-info">
            <span class="mono shadow-token">{{ item.token }}</span>
            <span class="mono shadow-value">{{ item.value }}</span>
            <span class="shadow-usage">{{ item.usage }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
        <p class="section-desc">阴影是层级信号，不应作为装饰手段反复堆叠。</p>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />阴影用于表达浮层高度，静态卡片优先使用边框区分层级。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一页面内不建议同时出现三种以上阴影，避免层级混乱。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />卡片悬停只增加一级阴影，不叠加位移与缩放等多种效果。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />阴影颜色保持低透明度中性色，不使用品牌色大面积投影。</li>
      </ul>
    </section>
  </div>
</template>
