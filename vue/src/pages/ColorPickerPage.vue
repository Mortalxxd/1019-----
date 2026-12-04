<script setup lang="ts">
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import ColorPicker from '@ds-vue/components/ColorPicker.vue'

const primary = ref('#1966FF')
const alphaColor = ref('#22C55E')
const alphaValue = ref(80)
const empty = ref('')

const presets = ['#1966FF', '#22C55E', '#FFB020', '#F04438', '#7C3AED', '#0EA5E9', '#475569']
</script>

<template>
  <div class="page">
    <PageHeader title="颜色选择器" description="取一个颜色，顺便把色值和透明度一起说清。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">说明</h2>
        <p class="section-desc">
          颜色选择器用在「主题色、标签色、地图区域色」这类需要自由配色的字段。
          预设色板优先：绝大多数人只需要在几个已批准的颜色里挑，自由取色是少数情况。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">效果展示</h2>
        <p class="section-desc">预设色板、透明度与清空。</p>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">预设色板</span>
        <ColorPicker v-model="primary" :presets="presets" />
        <span class="section-desc">当前：{{ primary }}</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">带透明度</span>
        <ColorPicker
          v-model="alphaColor"
          v-model:alpha-value="alphaValue"
          :presets="presets"
          alpha
          show-clear
        />
        <span class="section-desc">色值 {{ alphaColor }}，透明度 {{ alphaValue }}%；两者分开存，不拼成一个八位色值。</span>
      </div>
      <div class="demo-block">
        <span class="btn-state-label">可清空</span>
        <ColorPicker v-model="empty" :presets="presets" allow-clear placeholder="未设置" />
        <span class="section-desc">清空后是「未设置」，不是透明的白色。</span>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">案例</h2>
        <p class="section-desc">线路配色：给每条线路定一个主色，地图与列表共用。</p>
      </div>
      <div class="demo-panel">
        <div style="display: grid; gap: 12px; max-width: 360px">
          <span class="section-desc" style="margin: 0">1 路线路色</span>
          <ColorPicker v-model="primary" :presets="presets" />
          <span class="section-desc" style="margin: 0">2 路线路色</span>
          <ColorPicker v-model="alphaColor" :presets="presets" />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />先给预设色板，自由取色放后面；一上来就是取色盘会让人不知道选什么。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />色值统一六位大写十六进制，透明度独立取值，不写八位混在一起。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />背景色上的文字色要跟着算对比度，别让人选完变成看不清。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />「未设置」和「透明」是两件事，清空后不要悄悄落成白色。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一系统里语义色（成功 / 危险）不允许被自由改色，只放开装饰性配色。</li>
      </ul>
    </section>
  </div>
</template>
