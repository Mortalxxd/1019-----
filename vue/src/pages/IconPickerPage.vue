<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import IconPicker from '@ds-vue/components/IconPicker.vue'
import { PROJECT_ICONS } from '@ds-vue/icons/registry'

const iconNames = PROJECT_ICONS.map((item) => item.name)
const picked = ref('bus')
const menuIcon = ref('')
</script>

<template>
  <div class="page">
    <PageHeader title="图标选择器" description="从一个图标宫格里挑一个，选中即回填名字。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          图标选择器用在「让用户给某项自选图标」的配置里：菜单图标、标签图标、看板卡片图标。
          候选只有一套图标库，保证同一个系统里不会出现三套线条粗细。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">点击展开宫格、搜索中文名、清空重选。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">已选图标</span>
        <div class="btn-demo-row" style="align-items: center; gap: 12px">
          <IconPicker v-model="picked" :options="iconNames" />
          <span class="section-desc" style="margin: 0">当前：{{ picked }}</span>
        </div>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">未选</span>
        <IconPicker v-model="menuIcon" :options="iconNames" placeholder="未选图标" />
        <span class="section-desc">没选时显示占位文字，不显示一个随机图标。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">禁用</span>
        <IconPicker :model-value="'route'" :options="iconNames" disabled />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">菜单配置：给「运营管理」挑一个能看懂的图标。</p>
      </div>
      <div class="demo-panel">
        <div style="display: flex; align-items: center; gap: 12px">
          <span class="section-desc" style="margin: 0; width: 80px">菜单图标</span>
          <IconPicker v-model="picked" :options="iconNames" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />候选只来自既有图标库，不要允许上传自绘图标。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />宫格必须带搜索（中文名也要能搜），两百多个图标靠翻找太慢。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />每个格子要有中文名提示，光看图猜不出「这个旋风是清缓存」。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />选中的格子要有明显标识，别只靠悬停色。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />图标只是辅助，菜单文字不能省；只给图标的菜单迟早要被猜。</li>
      </ul>
    </section>
  </div>
</template>
