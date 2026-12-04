<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import ColorScaleGrid from '@/components/ColorScaleGrid.vue'
import ColorScaleTable from '@/components/ColorScaleTable.vue'
import Link from '@ds-vue/components/Link.vue'
import Icon from '@ds-vue/icons/Icon.vue'
import { neutralScale } from '@ds-vue/data/colors'

const ROLE_CARDS = [
  {
    title: '背景与容器',
    tokens: [neutralScale[0].hex, neutralScale[1].hex, neutralScale[2].hex],
    description: '页面、卡片与组件底色按层级递进，避免大面积使用高饱和颜色。',
  },
  {
    title: '边框与分隔',
    tokens: [neutralScale[4].hex, neutralScale[5].hex, neutralScale[6].hex, neutralScale[7].hex],
    description: '第 5–8 阶依次对应边框 1–4 级，编号越大分隔越强。',
  },
  {
    title: '文字层级',
    tokens: [neutralScale[11].hex, neutralScale[10].hex, neutralScale[8].hex],
    description: '主要文字、次要正文、占位文字形成三级阅读层级。',
  },
]
</script>

<template>
  <div class="page">
    <PageHeader title="中性色" description="承担背景、容器、边框与文字层级，用得最多的一组。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">12 阶色阶</h2>
        <p class="section-desc">
          1–5 阶用于背景，6–8 阶用于边框与禁用态，9–12 阶用于文字。编号越大，颜色越深。
        </p>
      </div>
      <ColorScaleGrid :items="neutralScale" :badge-step="12" badge-text="正文" />
      <p class="section-footnote">
        12 阶为主要文字色 {{ neutralScale[11].hex }}，11 阶为次要正文 {{ neutralScale[10].hex }}，9 阶为占位文字
        {{ neutralScale[8].hex }}。
      </p>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">界面角色</h2>
        <p class="section-desc">同一组色阶分别承担背景、边框和文字职责，不跨职责混用。</p>
      </div>
      <div class="color-role-grid">
        <div v-for="card in ROLE_CARDS" :key="card.title" class="color-role-card">
          <div class="color-role-bars" aria-hidden="true">
            <span v-for="hex in card.tokens" :key="hex" class="color-role-bar" :style="{ background: hex }" />
          </div>
          <h3 class="color-role-title">{{ card.title }}</h3>
          <p class="color-role-desc">{{ card.description }}</p>
          <div class="color-role-tokens">
            <span v-for="hex in card.tokens" :key="hex" class="mono color-role-token">{{ hex }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">色阶用途说明</h2>
        <p class="section-desc">语义表与上方色板共用同一份颜色数据，色值保持一致。</p>
      </div>
      <ColorScaleTable :items="neutralScale" />
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
        <p class="section-desc">中性色决定界面的基础质感，应保持稳定，不随单页需求临时调整。</p>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />中性色统一带轻微冷调，不要混入纯灰或暖灰，避免界面出现色温差异。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一页面内文字层级不超过三级，层级过多会削弱信息主次。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />正文与关键数据用 12 阶，说明文字用 11 阶，占位符用 9 阶。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />边框不要用 12 阶等深色，深色边框会抢占内容视觉权重。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />中性色背景上的功能色文字需单独验证对比度，不能直接套用色阶编号。</li>
      </ul>
      <div class="section-actions">
        <Link href="#/variables/color">
          查看颜色变量
          <Icon name="chevron-right" :size="13" />
        </Link>
      </div>
    </section>
  </div>
</template>
