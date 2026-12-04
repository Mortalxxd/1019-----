<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import SpecTable from '@/components/SpecTable.vue'
import TokenTable from '@/components/TokenTable.vue'
import {
  componentSizeTokens,
  layoutSizeTokens,
  lineHeightTokens,
  rowSizeTokens,
  sizeTokens,
} from '@ds-vue/data/variables'

const SAMPLE_ROWS = [
  { key: 'east', site: '绕城高速 · 东段', flow: '12,480', status: '正常', tone: 'green' as const },
  { key: 'north', site: '机场高速 · 北段', flow: '8,932', status: '缓行', tone: 'amber' as const },
]
</script>

<template>
  <div class="page">
    <PageHeader title="尺寸与间距" description="间距、控件高度与行高的档位，决定界面节奏。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">间距变量</h2>
        <p class="section-desc">
          间距以 4px 为基础递增，数值越大用于越外层的容器关系。「间距示意」按真实像素渲染两个色块之间的量距。
        </p>
      </div>
      <SpecTable
        :head="['变量名', '名称', '数值', '间距示意', '典型用途']"
        :cell-class="['mono td-strong', undefined, undefined, undefined, 'td-muted']"
        :rows="
          sizeTokens.map((item) => ({
            key: item.token,
            cells: [item.token, item.name, item.value, { kind: 'spacing', width: item.value }, item.usage],
          }))
        "
        :min-width="760"
      />
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">组件尺寸</h2>
        <p class="section-desc">组件高度按使用密度划分，同一表单内的控件高度必须一致。</p>
      </div>
      <div class="component-size-grid">
        <div v-for="item in componentSizeTokens" :key="item.token" class="component-size-card">
          <div class="component-size-visual" aria-hidden="true">
            <span class="component-size-box" :style="{ height: item.value }">{{ item.value }}</span>
          </div>
          <span class="mono component-size-token">{{ item.token }}</span>
          <span class="component-size-usage">{{ item.usage }}</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">表格行高</h2>
        <p class="section-desc">表格默认 48px 行高，列数多时切到 44px 紧凑档；同一页面内不得混用两档。</p>
      </div>
      <div class="component-size-grid">
        <div v-for="item in rowSizeTokens" :key="item.token" class="component-size-card">
          <div class="component-size-visual" aria-hidden="true">
            <span class="component-size-box" :style="{ height: item.value }">{{ item.value }}</span>
          </div>
          <span class="mono component-size-token">{{ item.token }}</span>
          <span class="component-size-usage">{{ item.usage }}</span>
        </div>
      </div>
      <div class="size-row-demo">
        <SpecTable
          :head="['站点', '今日车流', '状态']"
          :cell-class="[undefined, 'mono', undefined]"
          :rows="
            SAMPLE_ROWS.map((row) => ({
              key: row.key,
              cells: [row.site, row.flow, { kind: 'tag', text: row.status, tone: row.tone }],
            }))
          "
          :min-width="480"
        />
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">行高</h2>
        <p class="section-desc">
          正文用 22px 标准行高（14px 字号）；标题与长文用无单位倍数，跟随字号自动缩放。
        </p>
      </div>
      <TokenTable :items="lineHeightTokens" />
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">布局尺寸</h2>
        <p class="section-desc">布局尺寸固定下来后，规范页与业务页面的骨架保持一致。</p>
      </div>
      <TokenTable :items="layoutSizeTokens" />
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
        <p class="section-desc">尺寸规范的目的是减少随意取值，不是限制具体页面的信息密度。</p>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />间距统一使用 4 的倍数，不使用 5px、10px 等非规范值。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />卡片内边距优先使用 16px 或 24px，页面级留白使用 40px。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />组件高度与间距共用同一套数值，避免出现 30px、34px 等不规则尺寸。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />紧凑场景可整体降一级，但仍需保持 4 的倍数关系。</li>
      </ul>
    </section>
  </div>
</template>
