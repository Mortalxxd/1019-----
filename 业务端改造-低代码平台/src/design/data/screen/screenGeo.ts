/**
 * 区域地图的行政边界。
 *
 * 原型里地图边界不内置，而是由用户在「获权行政边界 GeoJSON」上传（`screen-studio.js` 的 `uploadGeo`）：
 * 上传值挂在组件 `c.geojson` 上，渲染时按 `properties.name` 与数据的维度字段对齐；
 * 没上传时只画示意图并提示「请上传真实获权 GeoJSON 边界」。
 *
 * 本项目没有后端也没有素材上传服务，因此额外内置一份成都市边界（DataV 行政区划，已抽稀到 2783 个点），
 * 让「成都地图」开箱可用；上传通道仍按原型规则保留，自定义边界优先于内置边界。
 */

import chengduGeoJson from './geo/chengdu.json'

export interface ScreenGeoFeature {
  type: 'Feature'
  properties: { name: string }
  geometry: {
    type: 'Polygon' | 'MultiPolygon'
    coordinates: number[][][] | number[][][][]
  }
}

export interface ScreenGeoJson {
  type: 'FeatureCollection'
  features: ScreenGeoFeature[]
}

export interface ScreenGeoPreset {
  id: string
  label: string
  geojson: ScreenGeoJson
}

export const SCREEN_GEO_PRESETS: ScreenGeoPreset[] = [
  { id: 'chengdu', label: '成都市', geojson: chengduGeoJson as ScreenGeoJson },
]

export function screenGeoOf(id: string | undefined | null): ScreenGeoPreset | undefined {
  if (!id) return undefined
  return SCREEN_GEO_PRESETS.find((item) => item.id === id)
}

/** 内置边界的区域名；数据维度取值必须与之一致，地图才会上色（飞地会拆成多个 Feature，按名称去重） */
export const CHENGDU_DISTRICTS: string[] = [
  ...new Set((chengduGeoJson as ScreenGeoJson).features.map((item) => item.properties.name)),
]

/** 上传边界的大小与形状限制（照抄原型 uploadGeo） */
export const SCREEN_GEO_MAX_BYTES = 1024 * 1024
export const SCREEN_GEO_MAX_FEATURES = 200
export const SCREEN_GEO_MAX_POINTS = 30000

/** 校验并解析上传的 GeoJSON；失败时返回原型原句的错误 */
export function parseScreenGeo(text: string, size?: number): { geojson?: ScreenGeoJson; error?: string } {
  if (size !== undefined && size > SCREEN_GEO_MAX_BYTES) return { error: '边界文件上限1MB' }
  let value: unknown
  try {
    // 用户用记事本/Excel 导出的 JSON 常带 BOM，JSON.parse 会直接报错
    value = JSON.parse(text.replace(/^\uFEFF/, ''))
  } catch {
    return { error: '需要不超过200个区域的GeoJSON FeatureCollection' }
  }
  const geo = value as ScreenGeoJson
  if (geo?.type !== 'FeatureCollection' || !Array.isArray(geo.features) || geo.features.length > SCREEN_GEO_MAX_FEATURES) {
    return { error: '需要不超过200个区域的GeoJSON FeatureCollection' }
  }
  if (geo.features.some((item) => !['Polygon', 'MultiPolygon'].includes(item?.geometry?.type))) {
    return { error: '仅支持Polygon或MultiPolygon行政边界' }
  }
  let points = 0
  for (const item of geo.features) {
    const rings = item.geometry.type === 'Polygon' ? [item.geometry.coordinates as number[][][]] : (item.geometry.coordinates as number[][][][])
    for (const poly of rings) {
      for (const ring of poly) {
        points += ring.length
        if (ring.some((point) => !Array.isArray(point) || point.length < 2 || !Number.isFinite(point[0]) || !Number.isFinite(point[1]))) {
          return { error: '坐标无效或超过30000点' }
        }
      }
    }
  }
  if (!points || points > SCREEN_GEO_MAX_POINTS) return { error: '坐标无效或超过30000点' }
  return { geojson: geo }
}
