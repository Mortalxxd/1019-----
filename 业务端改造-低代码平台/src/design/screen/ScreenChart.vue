<script setup lang="ts">
/**
 * 大屏图表的唯一出口（对应 React `screen/ScreenChart.tsx`）。
 *
 * 组件侧只传入「配置 + 行数据 + 主题」，这里负责：
 * - 把 `mapping`（标签字段 / 数值字段 / 堆叠系列）翻译成中台 `Chart` 的数据；
 * - 用大屏主题的 12 色板覆盖图表色板，深色 / 浅色画布都读得清；
 * - 区域地图例外：原型是自绘 SVG，这里同样交给 `ScreenMap`，边界来自组件的
 *   `geojson`（上传）或 `geoBoundary`（内置行政区），见 `screenGeo.ts`。
 */
import { computed } from 'vue'
import { Chart, Icon } from '@jiaotongbang/ds-vue'
import type { ChartDatum, ChartType } from '@jiaotongbang/ds-vue'
import ScreenMap from './ScreenMap.vue'
import { screenChartTheme } from './vchart'
import { screenGeoOf, type ScreenGeoJson } from '../data/screen/screenGeo'
import { screenThemeOf, type ScreenComponent } from '../data/screen/screenData'

const props = defineProps<{
  component: ScreenComponent
  rows: Record<string, unknown>[]
  themeKey: string
  /** 预览态才响应点击；设计器里点击留给选中 */
  runtime?: boolean
}>()

const emit = defineEmits<{ pick: [row: Record<string, unknown>] }>()

/** 组件当前生效的边界：上传优先，其次内置行政区，都没有则为空（走示意图） */
const boundary = computed<ScreenGeoJson | null>(() => {
  if (props.component.geojson) return props.component.geojson
  return screenGeoOf(props.component.geoBoundary)?.geojson ?? null
})

const isEmptyMap = computed(() => props.component.type === 'map' && !boundary.value)

function toNumber(value: unknown) {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

function toText(value: unknown) {
  return value === null || value === undefined ? '—' : String(value)
}

/** 图表 datum：只保留「标签 / 数值 / 系列」三列，避免把整行数据塞进去 */
const data = computed<ChartDatum[]>(() => {
  const { label, value, series } = props.component.mapping
  return props.rows.map((row) => ({
    label: toText(row[label] ?? row.name ?? row.label),
    value: toNumber(row[value] ?? row.value),
    series: series ? toText(row[series]) : undefined,
  }))
})

/** 点选回填：按标签回查原始行，保住整行数据 */
const rowByLabel = computed(() => {
  const { label } = props.component.mapping
  const map = new Map<string, Record<string, unknown>>()
  for (const row of props.rows) map.set(toText(row[label] ?? row.name ?? row.label), row)
  return map
})

const chartType = computed<ChartType>(() => {
  switch (props.component.type) {
    case 'line':
      return 'line'
    case 'area':
      return 'area'
    case 'stacked':
      return 'stacked'
    case 'pie':
      return 'pie'
    case 'donut':
      return 'donut'
    case 'scatter':
      return 'scatter'
    default:
      return 'bar'
  }
})

const preset = computed(() => screenThemeOf(props.themeKey))
const palette = computed(() =>
  props.component.seriesColors.filter(Boolean).length ? props.component.seriesColors.filter(Boolean) : preset.value.palette,
)
const legend = computed(() =>
  ['bar', 'line', 'area', 'scatter', 'stacked', 'pie', 'donut'].includes(props.component.type),
)
const showLabel = computed(() => ['pie', 'donut', 'bar'].includes(props.component.type))
/** 高度用设计像素：外层画布整体 CSS 缩放，图表内部尺寸保持稳定 */
const height = computed(() => {
  const head = props.component.titleVisible === false ? 0 : props.component.titleHeight || 32
  return Math.max(60, props.component.h - head)
})

function onPick(datum: ChartDatum) {
  if (!props.runtime) return
  const row = rowByLabel.value.get(datum.label)
  if (row) emit('pick', row)
}

function onPickRegion(row: Record<string, unknown>) {
  emit('pick', row)
}
</script>

<template>
  <div v-if="isEmptyMap" class="sc-chart sc-chart-map-empty">
    <Icon name="map-pin" :size="22" />
    <span>区域示意 · 请上传真实获权 GeoJSON 边界</span>
  </div>

  <ScreenMap
    v-else-if="component.type === 'map' && boundary"
    :component="component"
    :geo="boundary"
    :rows="rows"
    :theme-key="themeKey"
    :runtime="runtime"
    @pick="onPickRegion"
  />

  <div v-else class="sc-chart">
    <Chart
      :type="chartType"
      :data="data"
      :theme="screenChartTheme(themeKey)"
      :height="height"
      :palette="palette"
      :legend="legend"
      :label="showLabel"
      :unit="component.unit"
      :aria-label="component.title"
      @pick="onPick"
    />
  </div>
</template>

<style scoped>
.sc-chart {
  position: absolute;
  inset: 0;
}

/* 区域地图没有边界时只给示意图占位（原型同此：区域示意 · 请上传真实获权 GeoJSON 边界） */
.sc-chart-map-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
  text-align: center;
}
</style>
