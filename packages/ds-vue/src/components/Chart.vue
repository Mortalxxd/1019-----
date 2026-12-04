<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import VChart from '@visactor/vchart'
import Empty from './Empty.vue'
import { buildChartSpec } from '../charts/spec'
import type { BuildSpecOptions, ChartDatum, ChartType } from '../charts/spec'
import { CHART_HEIGHTS } from '../charts/token'
import type { ChartThemeName } from '../charts/token'
import { chartThemeName, ensureChartThemes } from '../charts/theme'

/**
 * 图表组件：中台图表模块的唯一出口（对应 React 版 charts/Chart.tsx + ChartHost.tsx）。
 *
 * 尺寸交给 VChart 的 autoFit：spec 里不写死 width/height，否则图例不会被算进布局、
 * 会和坐标轴文字叠在同一行。容器尺寸变化后 resize，卸载时 release。
 */
const props = withDefaults(
  defineProps<{
    type: ChartType
    data: ChartDatum[]
    /** 亮色 / 暗色令牌，默认亮色 */
    theme?: ChartThemeName
    /** 画布高度，默认 280 */
    height?: number
    /** 覆盖内置色板：大屏换主题时把自己的 12 色传进来 */
    palette?: string[]
    legend?: boolean
    /** 数值标签；饼图 / 环形默认开，其余默认关 */
    label?: boolean
    /** 折线 / 面积平滑 */
    smooth?: boolean
    /** 柱形横向 */
    horizontal?: boolean
    /** 仪表盘上限，默认 100 */
    max?: number
    /** 数值单位，如 %、辆、次 */
    unit?: string
    emptyText?: string
    ariaLabel?: string
  }>(),
  { theme: 'light', height: CHART_HEIGHTS.md, emptyText: '暂无数据' },
)

const emit = defineEmits<{ pick: [datum: ChartDatum] }>()

const hostRef = ref<HTMLDivElement | null>(null)
let chart: VChart | null = null
let observer: ResizeObserver | null = null
let lastWidth = 0

function buildOptions(): BuildSpecOptions {
  return {
    type: props.type,
    data: props.data,
    theme: props.theme,
    width: 480,
    height: props.height,
    palette: props.palette,
    legend: props.legend,
    label: props.label,
    smooth: props.smooth,
    horizontal: props.horizontal,
    max: props.max,
    unit: props.unit,
  }
}

function destroy() {
  observer?.disconnect()
  observer = null
  try {
    chart?.release()
  } catch {
    /* 实例已释放时忽略 */
  }
  chart = null
}

function render() {
  destroy()
  const host = hostRef.value
  if (!host || !props.data.length) return

  ensureChartThemes()
  const width = host.clientWidth || 480
  /**
   * spec 本身不写死宽高（图例要能参与布局，见 charts/spec.ts 的注释），
   * 但 VChart 的 autoFit 在挂载这一刻偶尔拿不到容器尺寸（画布按默认 500 高画出来），
   * 因此这里把容器的实测尺寸直接写进 spec，尺寸变化由下面的 ResizeObserver 跟进。
   */
  const spec = buildChartSpec(buildOptions()) as Record<string, unknown>
  spec.width = width
  spec.height = props.height
  chart = new VChart(spec as never, {
    dom: host,
    autoFit: false,
    theme: chartThemeName(props.theme),
  })
  chart.renderSync()

  try {
    chart.on('pointerdown', ((params: { datum?: { label?: string } }) => {
      const label = params?.datum?.label
      if (label === undefined) return
      const hit = props.data.find((item) => item.label === label)
      if (hit) emit('pick', hit)
    }) as never)
  } catch {
    /* 事件注册失败不影响渲染 */
  }

  lastWidth = host.clientWidth
  observer = new ResizeObserver(() => {
    const width = host.clientWidth
    if (!width || width === lastWidth) return
    lastWidth = width
    try {
      chart?.resize(width, props.height)
    } catch {
      /* 尺寸未变化或实例已释放时忽略 */
    }
  })
  observer.observe(host)
}

onMounted(render)
onBeforeUnmount(destroy)
watch(
  () => [props.type, props.data, props.theme, props.height, props.palette, props.legend, props.label, props.smooth, props.horizontal, props.max, props.unit],
  render,
  { deep: true },
)
</script>

<template>
  <div v-if="!data.length" class="chart chart-empty" :style="{ height: `${height}px` }">
    <Empty :description="emptyText" />
  </div>
  <div v-else class="chart" :style="{ height: `${height}px` }">
    <div ref="hostRef" class="chart-host" role="img" :aria-label="ariaLabel" />
  </div>
</template>
