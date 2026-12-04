<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import Skeleton from '@ds-vue/components/Skeleton.vue'
</script>

<template>
  <div class="page">
    <PageHeader title="骨架屏" description="内容还没到，先把版式占住，避免加载完页面跳动。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          骨架屏用来占住「已知结构」的位置：列表、卡片、详情。结构不确定或区域很小时用转圈更诚实；
          同一块内容前后要用同一种加载表达，不要一半骨架一半转圈。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">标题、三行、不同行数与带头像的形态。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">基础 · 标题 + 三行</span>
        <Skeleton />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">不带标题 · 五行</span>
        <Skeleton :title="false" :lines="5" />
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带头像 · 用户信息</span>
        <Skeleton avatar :lines="2" />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">列表加载时按条数铺骨架，条数与真实数据接近，加载完不会跳变。</p>
      </div>
      <div class="demo-panel" style="display: flex; flex-direction: column; gap: 20px">
        <Skeleton v-for="index in 3" :key="index" avatar :lines="1" :title="false" />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />骨架的块数与真实内容一致，差太多加载完会明显跳动。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />首屏之外不要用骨架，用户没看到的位置直接渲染即可。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />加载失败要换成错误提示，不能让骨架一直闪。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />骨架对读屏无意义，需要同时给出「正在加载」的状态。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />动画幅度要小、速度要慢，避免整屏闪动引起不适。</li>
      </ul>
    </section>
  </div>
</template>
