<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import TokenTable from '@/components/TokenTable.vue'
import { borderWidthTokens, radiusTokens } from '@ds-vue/data/variables'
</script>

<template>
  <div class="page">
    <PageHeader title="边框与圆角" description="边框宽度与圆角共同决定容器层级，两者需配合。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">边框宽度</h2>
        <p class="section-desc">边框越粗表示状态越强，常规内容只使用 1px。</p>
      </div>
      <div class="border-preview-grid">
        <div v-for="item in borderWidthTokens" :key="item.token" class="border-preview-card">
          <div
            class="border-preview-box"
            :style="{ borderWidth: item.value, borderStyle: 'solid', borderColor: 'var(--color-primary-solid)' }"
            aria-hidden="true"
          />
          <span class="mono border-token">{{ item.token }}</span>
          <span class="border-meta">
            <span class="mono border-value">{{ item.value }}</span>
            <span class="border-usage">{{ item.usage }}</span>
          </span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">圆角变量</h2>
        <p class="section-desc">层级越高、面积越大的容器使用越大的圆角，保证视觉递进关系。</p>
      </div>
      <div class="radius-preview-grid">
        <div v-for="item in radiusTokens" :key="item.token" class="radius-preview-card">
          <div class="radius-preview-shape" :style="{ borderRadius: item.value }" aria-hidden="true" />
          <span class="mono radius-token">{{ item.token }}</span>
          <span class="mono radius-value">{{ item.value }}</span>
        </div>
      </div>
      <TokenTable :items="radiusTokens" />
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
        <p class="section-desc">边框与圆角的取值必须来自统一变量，不在页面中直接书写数值。</p>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />容器默认使用 1px 边框，2px 仅用于选中态与重点区域。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />圆角随容器层级递增：控件 4px、菜单 6px、卡片与弹窗 8px。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />表格单元格内部不额外增加圆角，圆角只作用于最外层容器。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />圆形（50%）只用于头像、状态点与圆形图标。</li>
      </ul>
    </section>
  </div>
</template>
