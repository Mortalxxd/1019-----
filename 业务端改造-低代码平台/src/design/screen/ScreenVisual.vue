<script setup lang="ts">
/**
 * 大屏组件内容：数据展示与表单控件的正文与标题栏（对应 React `screen/ScreenVisual.tsx`）。
 *
 * 分工：`ScreenCanvas` 负责摆放与选中，这里只管「框里面画什么」。
 * 7 类图表统一走 `ScreenChart`（中台 Chart），区域地图在 `ScreenChart` 里转给自绘 SVG 的
 * `ScreenMap`，表单控件走 `ScreenFieldVisual`，其余面板类组件用中台标记与语义变量。
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { Icon, Pagination, Select } from '@jiaotongbang/ds-vue'
import ScreenChart from './ScreenChart.vue'
import ScreenFieldVisual from './ScreenFieldVisual.vue'
import { SCREEN_DISTRICTS, screenAssetOf, screenDemoOf, screenRows, type ScreenFilters } from '../data/screen/screenAssets'
import {
  SCREEN_CHART_TYPES,
  isScreenFieldType,
  screenThemeOf,
  type ScreenBinding,
  type ScreenComponent,
} from '../data/screen/screenData'
import { bareBackdrop, dividerStyle, frameStyle, isBare, textStyle, titleBarStyle } from '../data/screen/screenStyle'

const props = defineProps<{
  component: ScreenComponent
  themeKey: string
  bindings: ScreenBinding[]
  filters?: ScreenFilters
  runtime?: boolean
}>()

const emit = defineEmits<{
  pick: [row: Record<string, unknown>]
  filterChange: [value: string]
}>()

const TABLE_PAGE_SIZE = 5

const now = ref(new Date().toLocaleString('zh-CN', { hour12: false }))
const page = ref(1)
let timer = 0

watch(
  () => props.component.type,
  (type) => {
    window.clearInterval(timer)
    if (type !== 'clock') return
    timer = window.setInterval(() => {
      now.value = new Date().toLocaleString('zh-CN', { hour12: false })
    }, 1000)
  },
  { immediate: true },
)

onBeforeUnmount(() => window.clearInterval(timer))

const preset = computed(() => screenThemeOf(props.themeKey))

/** bindingId 只是「命名绑定」的 id，取数要换成它的 sourceId */
const binding = computed(() => props.bindings.find((item) => item.id === props.component.bindingId))
const asset = computed(() => (binding.value?.sourceId ? screenAssetOf(binding.value.sourceId) : undefined))
/** 静态示例数据：绑定自己带记录数组 */
const staticRows = computed<Record<string, unknown>[] | undefined>(() =>
  binding.value?.kind === 'json' ? binding.value.rows : undefined,
)
/** 未绑定 → 用组件自带的示例数据渲染，标「示例数据」，只服务设计预览 */
const demo = computed(() => (!asset.value && !staticRows.value ? screenDemoOf(props.component.type) : undefined))

const fields = computed(() => {
  if (asset.value) return asset.value.fields
  if (staticRows.value?.length) {
    const first = staticRows.value[0]
    return Object.keys(first).map((key) => ({
      key,
      label: key,
      type: typeof first[key] === 'number' ? ('number' as const) : ('string' as const),
    }))
  }
  return demo.value?.fields ?? []
})

const unit = computed(() => props.component.unit || asset.value?.unit || demo.value?.unit || '')

const rows = computed<Record<string, unknown>[]>(() => {
  if (asset.value) return screenRows(asset.value.id, props.filters)
  if (staticRows.value) return staticRows.value
  return demo.value?.rows ?? []
})

function pick(row: Record<string, unknown>) {
  if (!props.runtime) return
  emit('pick', row)
}

function formatValue(value: unknown, precision = 0) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '—'
  return num.toLocaleString('zh-CN', { minimumFractionDigits: precision, maximumFractionDigits: precision })
}

const titleVisible = computed(() => props.component.titleVisible !== false)
const titlePosition = computed(() => props.component.titlePosition ?? 'inside')

const districtOptions = [
  { label: '全部获权区域', value: '' },
  ...SCREEN_DISTRICTS.map((name) => ({ label: name, value: name })),
]

const tableColumns = computed(() =>
  props.component.mapping.columns.length ? props.component.mapping.columns : fields.value.map((field) => field.key),
)
const tablePages = computed(() => Math.max(1, Math.ceil(rows.value.length / TABLE_PAGE_SIZE)))
const tablePage = computed(() => Math.min(page.value, tablePages.value))
const tableRows = computed(() =>
  rows.value.slice((tablePage.value - 1) * TABLE_PAGE_SIZE, tablePage.value * TABLE_PAGE_SIZE),
)

/** 指标卡：主值与动态比较样式 */
const metricRow = computed(() => rows.value[0] ?? {})
const metricValue = computed(() => metricRow.value[props.component.mapping.value] ?? metricRow.value.value)
const comparisonRaw = computed(() => {
  const cmp = props.component.comparison
  return cmp?.enabled && cmp.field ? metricRow.value[cmp.field] : undefined
})
const comparisonNum = computed(() => Number(comparisonRaw.value))
const comparisonColor = computed(() => {
  const cmp = props.component.comparison
  if (!Number.isFinite(comparisonNum.value)) return cmp?.zeroColor ?? preset.value.theme.sub
  if (comparisonNum.value > 0) return cmp?.positiveColor ?? preset.value.theme.primary
  if (comparisonNum.value < 0) return cmp?.negativeColor ?? preset.value.theme.text
  return cmp?.zeroColor ?? preset.value.theme.sub
})
const comparisonArrow = computed(() =>
  comparisonNum.value > 0 ? '↑' : comparisonNum.value < 0 ? '↓' : '→',
)

/** 进度条 */
const progressPercent = computed(() => {
  const raw = Number(metricRow.value[props.component.mapping.value] ?? metricRow.value.value ?? 0)
  return Math.max(0, Math.min(100, raw))
})

/** 排行榜 */
const rankingRows = computed(() => rows.value.slice(0, props.component.limit || 10))
const rankingMax = computed(() =>
  Math.max(...rankingRows.value.map((row) => Number(row[props.component.mapping.value] ?? row.value ?? 0)), 1),
)

function rowValue(row: Record<string, unknown>) {
  return Number(row[props.component.mapping.value] ?? row.value ?? 0)
}

function rowLabel(row: Record<string, unknown>, index: number) {
  return String(row[props.component.mapping.label] ?? row.name ?? index)
}

const backdrop = computed(() => bareBackdrop(props.component))
</script>

<template>
  <div v-if="isBare(component.type)" class="sc-cmp sc-cmp-bare" :class="{ 'has-backdrop': backdrop }" :style="backdrop ?? undefined">
    <div v-if="component.type === 'text'" class="sc-cmp-text" :style="textStyle(component)" @click="pick({})">
      {{ component.text || component.title }}
    </div>
    <div v-else-if="component.type === 'clock'" class="sc-cmp-clock" :style="textStyle(component)">{{ now }}</div>
    <div v-else-if="component.type === 'image'" class="sc-cmp-image-box">
      <img
        v-if="component.bgImage"
        class="sc-cmp-image"
        :src="component.bgImage"
        :alt="component.title"
        :style="{
          objectFit: component.bgFit === 'stretch' ? 'fill' : component.bgFit === 'repeat' ? 'cover' : component.bgFit,
        }"
      />
      <div v-else class="sc-cmp-empty">
        <Icon name="photo" :size="18" />
        <span>选择图片素材</span>
      </div>
    </div>
  </div>

  <div v-else class="sc-cmp" :style="frameStyle(component, themeKey)">
    <div v-if="titlePosition === 'above' && titleVisible" class="sc-cmp-above-head" :style="{ color: preset.theme.sub }">
      {{ component.title }}
    </div>
    <div
      v-if="titleVisible && titlePosition !== 'above'"
      class="sc-cmp-head"
      :style="titleBarStyle(component)"
      @click="component.interaction.action === 'page' && pick({})"
    >
      {{ component.title }}
    </div>
    <div v-if="titleVisible && component.divider !== false && titlePosition !== 'above'" class="sc-cmp-divider" :style="dividerStyle(component)" />

    <div class="sc-cmp-body">
      <ScreenFieldVisual v-if="isScreenFieldType(component.type)" :component="component" :theme-key="themeKey" />

      <button v-else-if="component.type === 'button'" type="button" class="sc-cmp-button" @click="pick({})">
        {{ component.title }}
      </button>

      <div v-else-if="component.type === 'filter'" class="sc-cmp-filter">
        <Select
          :aria-label="`${component.title}筛选`"
          :model-value="filters?.district ?? ''"
          :options="districtOptions"
          @update:model-value="(value) => runtime && emit('filterChange', String(value))"
        />
        <small>筛选仅在获权范围内生效</small>
      </div>

      <div v-else-if="component.type === 'panel'" class="sc-cmp-panel" />

      <div v-else-if="component.type === 'metric'" class="sc-cmp-metric" @click="pick(metricRow)">
        <div class="sc-cmp-metric-main">
          <strong
            :style="{
              color:
                component.comparison?.enabled && component.comparison?.placement === 'value'
                  ? comparisonColor
                  : component.color,
            }"
          >
            {{ formatValue(metricValue, component.precision) }}
          </strong>
          <span :style="{ fontSize: `${component.unitFontSize || 20}px` }">{{ unit }}</span>
        </div>
        <small
          v-if="component.comparison?.enabled && component.comparison?.placement === 'secondary' && Number.isFinite(comparisonNum)"
          class="sc-cmp-compare"
          :style="{ color: comparisonColor }"
        >
          {{ component.comparison.label }}{{ component.comparison.showArrow ? comparisonArrow : '' }}{{ formatValue(comparisonNum, component.comparison.precision) }}{{ component.comparison.unit }}
        </small>
      </div>

      <div v-else-if="component.type === 'progress'" class="sc-cmp-progress">
        <div class="sc-cmp-progress-value">
          {{ formatValue(progressPercent, component.precision) }}
          <small>{{ unit || '%' }}</small>
        </div>
        <div class="sc-cmp-progress-track">
          <div class="sc-cmp-progress-fill" :style="{ width: `${progressPercent}%`, background: component.color }" />
        </div>
        <small class="sc-cmp-note">{{ component.title }}</small>
      </div>

      <ol v-else-if="component.type === 'ranking'" class="sc-cmp-ranking">
        <li v-for="(row, index) in rankingRows" :key="rowLabel(row, index)" @click="pick(row)">
          <b>{{ index + 1 }}</b>
          <span class="sc-cmp-ranking-label">{{ rowLabel(row, index) }}</span>
          <i :style="{ width: `${(rowValue(row) / rankingMax) * 100}%`, background: component.color }" />
          <em>{{ formatValue(rowValue(row), component.precision) }}</em>
        </li>
      </ol>

      <div v-else-if="component.type === 'table'" class="sc-cmp-table">
        <div class="sc-cmp-table-scroll">
          <table>
            <thead>
              <tr>
                <th v-for="key in tableColumns" :key="key">
                  {{ fields.find((field) => field.key === key)?.label ?? key }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in tableRows" :key="index" @click="pick(row)">
                <td v-for="key in tableColumns" :key="key">{{ String(row[key] ?? '—') }}</td>
              </tr>
              <tr v-if="!tableRows.length">
                <td :colspan="tableColumns.length || 1">当前范围暂无数据</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="sc-cmp-pager">
          <span>{{ rows.length }} 条获权结果 · 第 {{ tablePage }} / {{ tablePages }} 页</span>
          <Pagination
            :page="tablePage"
            :page-size="TABLE_PAGE_SIZE"
            :total="rows.length"
            small
            @update:page="(next: number) => (page = next)"
          />
        </div>
      </div>

      <template v-else-if="SCREEN_CHART_TYPES.includes(component.type)">
        <div v-if="!rows.length" class="sc-cmp-empty">当前范围暂无数据</div>
        <div v-else class="sc-cmp-chart">
          <ScreenChart
            :component="component"
            :rows="rows"
            :theme-key="themeKey"
            :runtime="runtime"
            @pick="(row) => pick(row)"
          />
        </div>
      </template>

      <div v-else class="sc-cmp-empty">未知组件</div>
    </div>

    <span v-if="demo && !runtime" class="sc-demo-badge">示例数据</span>
  </div>
</template>

<style scoped>
.sc-cmp {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sc-cmp-bare {
  background: transparent;
}

/* 裸内容只有在显式配了背景图时才铺底（大屏顶部标题底板） */
.sc-cmp-bare.has-backdrop {
  overflow: visible;
}

.sc-cmp-head {
  flex: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sc-cmp-divider {
  flex: none;
}

.sc-cmp-above-head {
  flex: none;
  padding: 0 0 var(--space-1);
  font-size: var(--font-size-caption);
}

.sc-cmp-body {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sc-cmp-text,
.sc-cmp-clock {
  flex: 1 1 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-2);
  white-space: pre-wrap;
  text-align: center;
}

.sc-cmp-panel {
  flex: 1 1 auto;
  margin: var(--space-1);
  border: 1px solid currentColor;
  border-radius: var(--radius-md);
  opacity: 0.5;
}

.sc-cmp-image-box {
  width: 100%;
  height: 100%;
}

.sc-cmp-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.sc-cmp-empty {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.sc-cmp-button {
  width: 100%;
  height: 100%;
  border: 1px solid currentColor;
  border-radius: var(--radius-md);
  background: transparent;
  color: inherit;
  font-size: inherit;
  cursor: pointer;
}

.sc-cmp-filter {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-2);
}

.sc-cmp-filter small {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.sc-cmp-metric {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  padding: var(--space-2);
}

.sc-cmp-metric-main {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: var(--space-1);
}

.sc-cmp-metric strong {
  font-size: var(--font-size-display-1);
  font-weight: var(--font-weight-bold);
  line-height: var(--line-height-tight);
}

.sc-cmp-metric span {
  font-size: var(--font-size-caption);
  opacity: 0.75;
}

.sc-cmp-compare {
  display: inline-flex;
  align-items: baseline;
  gap: var(--space-1);
  font-size: var(--font-size-caption);
}

.sc-cmp-progress {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3);
}

.sc-cmp-progress-value {
  font-size: var(--font-size-title-3);
  font-weight: var(--font-weight-bold);
}

.sc-cmp-progress-value small {
  margin-left: var(--space-1);
  font-size: var(--font-size-caption);
  opacity: 0.75;
}

.sc-cmp-progress-track {
  height: 8px;
  border-radius: var(--radius-sm);
  background: var(--color-fill-3);
  overflow: hidden;
}

.sc-cmp-progress-fill {
  height: 100%;
  border-radius: var(--radius-sm);
}

.sc-cmp-note {
  color: var(--color-text-3);
  font-size: var(--font-size-caption);
}

.sc-cmp-ranking {
  margin: 0;
  padding: var(--space-2);
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  overflow: auto;
}

.sc-cmp-ranking li {
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr) 2fr auto;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--font-size-caption);
  cursor: pointer;
}

.sc-cmp-ranking b {
  color: var(--color-primary-text);
}

.sc-cmp-ranking-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sc-cmp-ranking i {
  height: 6px;
  border-radius: var(--radius-sm);
  opacity: 0.7;
}

.sc-cmp-ranking em {
  font-style: normal;
  font-variant-numeric: tabular-nums;
}

.sc-cmp-table {
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1 1 auto;
}

.sc-cmp-table-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}

.sc-cmp-table table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--font-size-caption);
}

.sc-cmp-table th,
.sc-cmp-table td {
  padding: var(--space-1) var(--space-2);
  border-bottom: 1px solid var(--color-border-translucent-soft);
  text-align: left;
  white-space: nowrap;
}

.sc-cmp-table th {
  position: sticky;
  top: 0;
  background: inherit;
  font-weight: var(--font-weight-semibold);
  opacity: 0.8;
}

.sc-cmp-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-2);
  font-size: var(--font-size-caption);
}

.sc-cmp-chart {
  flex: 1 1 auto;
  min-height: 0;
  position: relative;
}

/* 示例数据角标：只出现在设计态未绑定的数据组件上 */
.sc-demo-badge {
  position: absolute;
  right: 6px;
  bottom: 6px;
  z-index: 2;
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--color-on-solid-border);
  border-radius: var(--radius-sm);
  background: var(--color-on-solid-fill);
  color: var(--color-on-solid-text-strong);
  font-size: var(--font-size-caption);
  line-height: var(--line-height-tight);
  pointer-events: none;
}
</style>
