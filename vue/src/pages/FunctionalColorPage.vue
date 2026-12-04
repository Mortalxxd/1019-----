<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import ColorScaleGrid from '@/components/ColorScaleGrid.vue'
import SpecTable from '@/components/SpecTable.vue'
import { functionalColors } from '@ds-vue/data/colors'

const KEY_STEPS = [3, 6, 9, 10, 11]
const CHART_TOKENS = ['--chart-1', '--chart-2', '--chart-3', '--chart-4', '--chart-5', '--chart-6', '--chart-7', '--chart-8']
const CHART_BARS = [62, 88, 46, 74, 38, 56, 30, 20]

const STATUS_DEMOS = [
  { key: 'success', label: '成功', text: '线路数据已同步完成。', tag: '已完成' },
  { key: 'warning', label: '警告', text: '3 条线路的运营资质将在 7 天后到期。', tag: '临期提醒' },
  { key: 'danger', label: '危险', text: '车辆调度失败，请检查司机排班信息。', tag: '调度失败' },
]
</script>

<template>
  <div class="page">
    <PageHeader title="功能色" description="成功、警告、危险三色，用来表达状态与风险。" />

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">功能色总览</h2>
        <p class="section-desc">三种功能色各自独立成 12 阶体系，第 9 阶为基准色，语义与使用场景互不替代。</p>
      </div>
      <div class="functional-overview">
        <div
          v-for="item in functionalColors"
          :key="item.key"
          :class="['functional-overview-card', `is-${item.key}`]"
        >
          <span class="functional-overview-bar" :style="{ background: item.hex }" />
          <div class="functional-overview-body">
            <div class="functional-overview-head">
              <h3 class="functional-overview-name">{{ item.name }}</h3>
              <span class="mono functional-overview-hex">{{ item.hex }}</span>
            </div>
            <p class="functional-overview-usage">{{ item.usage }}</p>
            <p class="functional-overview-desc">{{ item.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div
        v-for="(item, index) in functionalColors"
        :key="item.key"
        :class="index > 0 ? 'functional-scale-divider' : undefined"
      >
        <div class="functional-scale">
          <div class="functional-scale-head">
            <span class="functional-dot" :style="{ background: item.hex }" aria-hidden="true" />
            <div>
              <h2 class="section-title">{{ item.name }} 12 阶</h2>
              <p class="section-desc">
                基准色 <span class="mono">{{ item.hex }}</span> 位于第 9 阶，用于{{ item.usage }}。
              </p>
            </div>
          </div>
          <ColorScaleGrid :items="item.scale" :badge-step="9" :badge-text="item.name" />
          <SpecTable
            :head="['关键色阶', '颜色值', '用途']"
            :cell-class="['mono td-step', undefined, undefined]"
            :rows="
              item.scale
                .filter((step) => KEY_STEPS.includes(step.step))
                .map((step) => ({
                  key: String(step.step),
                  cells: [
                    { kind: 'step', text: String(step.step).padStart(2, '0'), hex: step.hex },
                    { kind: 'hex', hex: step.hex },
                    step.usage,
                  ],
                }))
            "
            :min-width="560"
          />
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">状态展示</h2>
        <p class="section-desc">浅色背景搭配 11 阶文字，是功能色在提示条与标签中的常见组合。</p>
      </div>
      <div class="status-demo-grid">
        <div
          v-for="demo in STATUS_DEMOS"
          :key="demo.key"
          :class="['status-demo', `is-${demo.key}`]"
        >
          <span class="status-demo-label">{{ demo.label }}</span>
          <div class="status-demo-alert">
            <span
              class="status-demo-dot"
              :style="{ background: functionalColors.find((item) => item.key === demo.key)?.hex }"
              aria-hidden="true"
            />
            {{ demo.text }}
          </div>
          <div class="status-demo-tags">
            <span
              class="status-tag"
              :style="{
                background: functionalColors.find((item) => item.key === demo.key)?.scale[2].hex,
                color: functionalColors.find((item) => item.key === demo.key)?.scale[10].hex,
              }"
            >
              {{ demo.tag }}
            </span>
            <span
              class="status-tag status-tag-solid"
              :style="{ background: functionalColors.find((item) => item.key === demo.key)?.hex }"
            >
              {{ demo.label }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">图表色阶</h2>
        <p class="section-desc">
          多序列图表最多使用 8 个颜色，依次取用图表色阶 1 至 8。色值全部来自既有标签实色，暗色主题下自动重映射，不需要另配一套。
        </p>
      </div>
      <div class="chart-swatches">
        <div v-for="token in CHART_TOKENS" :key="token" class="chart-swatch">
          <span class="chart-swatch-block" :style="{ background: `var(${token})` }" aria-hidden="true" />
          <span class="mono chart-swatch-name">{{ token }}</span>
        </div>
      </div>
      <div class="demo-stack chart-demo">
        <div class="chart-bars" aria-hidden="true">
          <span
            v-for="(height, index) in CHART_BARS"
            :key="height"
            class="chart-bar"
            :style="{ height: `${height}%`, background: `var(--chart-${index + 1})` }"
          />
        </div>
        <p class="demo-note">
          序列顺序固定：主指标取第 1 个色，超过 8 个类目时把长尾合并为「其他」，用第 8 个色。
        </p>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">注意事项</h2>
        <p class="section-desc">功能色传达的是状态判断，误用会直接影响用户对结果的判断。</p>
      </div>
      <ul class="note-list">
        <li class="note-item"><span class="note-dot" aria-hidden="true" />功能色只表达状态，不承担品牌强调，主要操作仍用品牌主题色。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />同一页面内不要同时出现多种高饱和功能色，避免状态信号互相干扰。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />成功、警告、危险必须配合图标或文字说明，不能只依赖颜色区分。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />浅色状态背景用 3 阶，图标与文字用 11 阶，确保信息可读。</li>
        <li class="note-item"><span class="note-dot" aria-hidden="true" />危险色仅用于错误与高风险操作，不要用于普通删除入口的默认状态。</li>
      </ul>
    </section>
  </div>
</template>
