/**
 * 区域地图（大屏）。
 *
 * 原型的地图不是图表库画出来的，而是自己用 SVG 描边界（`screen-renderer.js` 的
 * `<svg viewBox="0 0 650 300"><path :d="region.d">`）。这里照同一做法：
 * 拿到 GeoJSON 后自己投影、自己出 `<path>`，区域名仍按 `properties.name` 与数据维度对齐，
 * 有值按数值强弱上色、无值保持面板底色。
 *
 * 不写死坐标框：viewBox 固定 1000×400，SVG 由外层按 `preserveAspectRatio` 缩放，
 * 因此不需要测量容器尺寸，缩放画布时也不会出现「图表尺寸被写歪」的老问题。
 */

import { useMemo } from 'react'
import { screenAxisTheme } from './vchart'
import { screenThemeOf, type ScreenComponent } from './screenData'
import type { ScreenGeoFeature, ScreenGeoJson } from './screenGeo'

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
  return (lon: number, lat: number): Point => [
    offsetX + (lon - minLon) * kx * scale,
    offsetY + (maxLat - lat) * scale,
  ]
}

function ringPath(ring: Ring, project: (lon: number, lat: number) => Point) {
  return ring
    .map((point, index) => {
      const [x, y] = project(point[0], point[1])
      return `${index ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join('') + 'Z'
}

interface ScreenMapProps {
  component: ScreenComponent
  geo: ScreenGeoJson
  rows: Record<string, unknown>[]
  themeKey: string
  runtime?: boolean
  onPick?: (row: Record<string, unknown>) => void
}

export default function ScreenMap({ component, geo, rows, themeKey, runtime = false, onPick }: ScreenMapProps) {
  const axis = screenAxisTheme(themeKey)
  const preset = screenThemeOf(themeKey)
  const colors = component.seriesColors.filter(Boolean).length ? component.seriesColors.filter(Boolean) : preset.palette
  /** 无数据区域的中性底色：浅色主题用深色低透明，深色主题用白色低透明 */
  const neutralFill = preset.key === 'lightgov' ? 'rgba(22,55,84,0.06)' : 'rgba(255,255,255,0.06)'

  const shapes = useMemo(() => {
    const project = makeProject(geo)
    if (!project) return []
    return geo.features.map((feature, index) => {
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
  }, [geo])

  /** 名称 → 行数据；区域名与 `properties.name` 对齐是原型约定的唯一匹配方式 */
  const byName = useMemo(() => {
    const map = new Map<string, Record<string, unknown>>()
    for (const row of rows) {
      const name = String(row[component.mapping.label] ?? row.name ?? '')
      if (name) map.set(name, row)
    }
    return map
  }, [rows, component.mapping.label])

  const maxValue = useMemo(() => {
    let max = 0
    byName.forEach((row) => {
      const value = Number(row[component.mapping.value] ?? row.value ?? 0)
      if (Number.isFinite(value) && value > max) max = value
    })
    return max || 1
  }, [byName, component.mapping.value])

  const valueOf = (row: Record<string, unknown> | undefined) =>
    row ? Number(row[component.mapping.value] ?? row.value ?? 0) || 0 : 0

  /**
   * 标签只给「放得下」的区域：五城区面积小、数值挤在一起，硬贴会糊成一团。
   * 按面积从大到小贪心摆放，和已放标签相交的跳过；区域名与值仍可从悬停 title 读到。
   */
  const labels = useMemo(() => {
    const placed: { x1: number; y1: number; x2: number; y2: number }[] = []
    const candidates = shapes
      .filter((shape) => byName.has(shape.name))
      .sort((a, b) => b.area - a.area)
    const out: { key: string; x: number; y: number; text: string }[] = []
    const labeled = new Set<string>()
    for (const shape of candidates) {
      if (labeled.has(shape.name)) continue
      const [x, y] = shape.project(shape.at[0], shape.at[1])
      const text = String(valueOf(byName.get(shape.name)))
      const halfW = Math.max(11, text.length * 4 + 3)
      const box = { x1: x - halfW, y1: y - 8, x2: x + halfW, y2: y + 8 }
      if (placed.some((item) => box.x1 < item.x2 && box.x2 > item.x1 && box.y1 < item.y2 && box.y2 > item.y1)) continue
      placed.push(box)
      labeled.add(shape.name)
      out.push({ key: shape.key, x, y, text })
    }
    return out
  }, [shapes, byName, component.mapping.value])

  return (
    <div className="sc-map" aria-label={component.title}>
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={component.title}>
        {shapes.map((shape) => {
          const row = byName.get(shape.name)
          const value = valueOf(row)
          const ratio = Math.max(0, Math.min(1, value / maxValue))
          // 有值：越接近最大值越靠前档色；没值：面板底色，避免把「无数据」画成「低值」
          const fill = !row
            ? neutralFill
            : ratio > 0.66
              ? colors[0]
              : ratio > 0.33
                ? colors[1] ?? colors[0]
                : `${colors[0]}66`
          return (
            <path
              key={shape.key}
              d={shape.d}
              fill={fill}
              fillRule="evenodd"
              stroke={axis.domain}
              strokeWidth={1}
              className={runtime && row ? 'sc-map-region is-clickable' : 'sc-map-region'}
              onClick={runtime && row ? () => onPick?.(row) : undefined}
            >
              <title>{row ? `${shape.name} ${value}` : shape.name}</title>
            </path>
          )
        })}
        {labels.map((label) => (
          <text
            key={`label-${label.key}`}
            x={label.x}
            y={label.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={axis.labelStrong}
            fontSize={11}
            className="sc-map-label"
          >
            {label.text}
          </text>
        ))}
      </svg>
    </div>
  )
}
