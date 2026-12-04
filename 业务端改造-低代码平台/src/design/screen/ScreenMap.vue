<script setup lang="ts">
/**
 * 区域地图（大屏，对应 React `screen/ScreenMap.tsx`）。
 *
 * 原型的地图不是图表库画出来的，而是自己用 SVG 描边界（`screen-renderer.js` 的
 * `<svg viewBox="0 0 650 300"><path :d="region.d">`）。这里照同一做法：拿到 GeoJSON 后
 * 自己投影、自己出 `<path>`，区域名仍按 `properties.name` 与数据维度对齐，
 * 有值按数值强弱上色、无值保持面板底色。
 *
 * 不写死坐标框：viewBox 固定 1000×400，SVG 由外层按 `preserveAspectRatio` 缩放，
 * 因此不需要测量容器尺寸，缩放画布时也不会出现「图表尺寸被写歪」的老问题。
 */
import { computed } from 'vue'
import { screenAxisTheme, screenNeutralFill } from './vchart'
import { screenThemeOf, type ScreenComponent } from '../data/screen/screenData'
import type { ScreenGeoFeature, ScreenGeoJson } from '../data/screen/screenGeo'

const props = defineProps<{
  component: ScreenComponent
  geo: ScreenGeoJson
  rows: Record<string, unknown>[]
  themeKey: string
  runtime?: boolean
}>()

const emit = defineEmits<{ pick: [row: Record<string, unknown>] }>()

const VIEW_W = 1000
const VIEW_H = 400
const PAD = 12

type Ring = number[][]
type Point = [number, number]

function polygonsOf(feature: ScreenGeoFeature): Ring[][] {
  const { type, coordinates } = feature.geometry
  return (type === 'Polygon' ? [coordinates as Ring[]] : (coordinates as Ring[][])) as Ring[][]
}

function area(ring: Ring) {
  let sum = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    sum += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]
  }
  return Math.abs(sum / 2)
}

/** 多边形质心（取面积最大的一环，够用来放标签） */
function centroid(polys: Ring[][]): Point {
  let best: Ring | null = null
  let bestArea = 0
  for (const rings of polys) {
    const outer = rings[0]
    if (!outer?.length) continue
    const nextArea = area(outer)
    if (nextArea > bestArea) {
      bestArea = nextArea
      best = outer
    }
  }
  if (!best) return [0, 0]
  let cx = 0
  let cy = 0
  let a = 0
  for (let i = 0, j = best.length - 1; i < best.length; j = i++) {
    const cross = best[j][0] * best[i][1] - best[i][0] * best[j][1]
    a += cross
    cx += (best[j][0] + best[i][0]) * cross
    cy += (best[j][1] + best[i][1]) * cross
  }
  if (!a) return [best[0][0], best[0][1]]
  return [cx / (3 * a), cy / (3 * a)]
}

/** 等距圆柱投影 + 按 cos(纬度) 修正横向拉伸，再把整体按比例装进 viewBox */
function makeProject(geo: ScreenGeoJson) {
  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  for (const feature of geo.features) {
    for (const rings of polygonsOf(feature)) {
      for (const ring of rings) {
        for (const point of ring) {
          if (point[0] < minLon) minLon = point[0]
          if (point[0] > maxLon) maxLon = point[0]
          if (point[1] < minLat) minLat = point[1]
          if (point[1] > maxLat) maxLat = point[1]
        }
      }
    }
  }
  if (!Number.isFinite(minLon) || !Number.isFinite(minLat)) return null
  const kx = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180)
  const spanX = Math.max(1e-9, (maxLon - minLon) * kx)
  const spanY = Math.max(1e-9, maxLat - minLat)
  const scale = Math.min((VIEW_W - PAD * 2) / spanX, (VIEW_H - PAD * 2) / spanY)
  const offsetX = (VIEW_W - spanX * scale) / 2
  const offsetY = (VIEW_H - spanY * scale) / 2
  return (lon: number, lat: number): Point => [offsetX + (lon - minLon) * kx * scale, offsetY + (maxLat - lat) * scale]
}

function ringPath(ring: Ring, project: (lon: number, lat: number) => Point) {
  return (
    ring
      .map((point, index) => {
        const [x, y] = project(point[0], point[1])
        return `${index ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join('') + 'Z'
  )
}

const axis = computed(() => screenAxisTheme(props.themeKey))
const preset = computed(() => screenThemeOf(props.themeKey))
const colors = computed(() =>
  props.component.seriesColors.filter(Boolean).length
    ? props.component.seriesColors.filter(Boolean)
    : preset.value.palette,
)
/** 无数据区域的中性底色（取自画布主题，见 vchart.ts） */
const neutralFill = computed(() => screenNeutralFill(props.themeKey))

const shapes = computed(() => {
  const project = makeProject(props.geo)
  if (!project) return []
  return props.geo.features.map((feature, index) => {
    const polys = polygonsOf(feature)
    return {
      key: `${feature.properties?.name ?? 'region'}-${index}`,
      name: feature.properties?.name ?? '',
      d: polys.map((rings) => rings.map((ring) => ringPath(ring, project)).join('')).join(''),
      at: centroid(polys),
      area: polys.reduce((sum, rings) => sum + (rings[0] ? area(rings[0]) : 0), 0),
      project,
    }
  })
})

/** 名称 → 行数据；区域名与 `properties.name` 对齐是原型约定的唯一匹配方式 */
const byName = computed(() => {
  const map = new Map<string, Record<string, unknown>>()
  for (const row of props.rows) {
    const name = String(row[props.component.mapping.label] ?? row.name ?? '')
    if (name) map.set(name, row)
  }
  return map
})

const maxValue = computed(() => {
  let max = 0
  byName.value.forEach((row) => {
    const value = Number(row[props.component.mapping.value] ?? row.value ?? 0)
    if (Number.isFinite(value) && value > max) max = value
  })
  return max || 1
})

function valueOf(row: Record<string, unknown> | undefined) {
  return row ? Number(row[props.component.mapping.value] ?? row.value ?? 0) || 0 : 0
}

/**
 * 标签只给「放得下」的区域：五城区面积小、数值挤在一起，硬贴会糊成一团。
 * 按面积从大到小贪心摆放，和已放标签相交的跳过；区域名与值仍可从悬停 title 读到。
 */
const labels = computed(() => {
  const placed: { x1: number; y1: number; x2: number; y2: number }[] = []
  const candidates = shapes.value.filter((shape) => byName.value.has(shape.name)).sort((a, b) => b.area - a.area)
  const out: { key: string; x: number; y: number; text: string }[] = []
  const labeled = new Set<string>()
  for (const shape of candidates) {
    if (labeled.has(shape.name)) continue
    const [x, y] = shape.project(shape.at[0], shape.at[1])
    const text = String(valueOf(byName.value.get(shape.name)))
    const halfW = Math.max(11, text.length * 4 + 3)
    const box = { x1: x - halfW, y1: y - 8, x2: x + halfW, y2: y + 8 }
    if (placed.some((item) => box.x1 < item.x2 && box.x2 > item.x1 && box.y1 < item.y2 && box.y2 > item.y1)) continue
    placed.push(box)
    labeled.add(shape.name)
    out.push({ key: shape.key, x, y, text })
  }
  return out
})

function fillOf(name: string) {
  const row = byName.value.get(name)
  if (!row) return neutralFill.value
  const ratio = Math.max(0, Math.min(1, valueOf(row) / maxValue.value))
  // 有值：越接近最大值越靠前档色；没值：面板底色，避免把「无数据」画成「低值」
  return ratio > 0.66 ? colors.value[0] : ratio > 0.33 ? (colors.value[1] ?? colors.value[0]) : `${colors.value[0]}66`
}

function pickRegion(name: string) {
  const row = byName.value.get(name)
  if (props.runtime && row) emit('pick', row)
}
</script>

<template>
  <div class="sc-map" :aria-label="component.title">
    <svg :viewBox="`0 0 ${VIEW_W} ${VIEW_H}`" preserveAspectRatio="xMidYMid meet" role="img" :aria-label="component.title">
      <path
        v-for="shape in shapes"
        :key="shape.key"
        :d="shape.d"
        :fill="fillOf(shape.name)"
        fill-rule="evenodd"
        :stroke="axis.domain"
        :stroke-width="1"
        :class="runtime && byName.has(shape.name) ? 'sc-map-region is-clickable' : 'sc-map-region'"
        @click="pickRegion(shape.name)"
      >
        <title>{{ byName.has(shape.name) ? `${shape.name} ${valueOf(byName.get(shape.name))}` : shape.name }}</title>
      </path>
      <text
        v-for="label in labels"
        :key="`label-${label.key}`"
        :x="label.x"
        :y="label.y"
        text-anchor="middle"
        dominant-baseline="middle"
        :fill="axis.labelStrong"
        class="sc-map-label"
      >
        {{ label.text }}
      </text>
    </svg>
  </div>
</template>

<style scoped>
.sc-map {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sc-map svg {
  display: block;
  width: 100%;
  height: 100%;
}

.sc-map-region {
  transition: fill-opacity var(--duration-fast) var(--ease-standard);
}

.sc-map-region.is-clickable {
  cursor: pointer;
}

.sc-map-region.is-clickable:hover {
  fill-opacity: 0.82;
}

.sc-map-label {
  font-size: var(--font-size-caption);
  pointer-events: none;
  user-select: none;
}
</style>
