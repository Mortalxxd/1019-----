#!/usr/bin/env node
/**
 * 把低代码平台大屏导出成可编辑的 Figma 交付物。
 *
 * 产物（都在本目录）：
 * - `区县交通安全监管大屏.svg`   直接拖进 Figma 即为可编辑矢量，分层命名，方便逐块改色
 * - `plugin/code.js` + `manifest.json`  Figma 本地插件：在目标画板内生成原生 Frame / Text / Rectangle / Ellipse / Vector，
 *   带设计变量（颜色 / 间距 / 圆角）与组件（面板卡、图例行、排名行、筛选器）
 *
 * 规格全部来自 `spec.mjs`，改坐标/色值/数据只改那一个文件，重新 `node figma-export/build-figma-export.mjs`。
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CANVAS, DATA, HEADER, MAP_VALUES, PANELS, TOKEN } from './spec.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = resolve(root, 'figma-export')

const P = TOKEN.palette
const nf = (n) => n.toLocaleString('zh-CN')

/* ------------------------------------------------------------------ 地图 */

/** 成都 GeoJSON → 屏幕坐标路径（同一份数据供插件复用）；同时给出内容区 bounds 供居中与右侧留白 */
function buildMapPaths(width, height) {
  const geo = JSON.parse(
    readFileSync(resolve(root, 'src/低代码平台界面/screen/geo/chengdu.json'), 'utf8'),
  )
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  const rings = []
  for (const feature of geo.features) {
    const g = feature.geometry
    const polys = g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map((poly) => poly[0])
    for (const ring of polys) {
      let area = 0
      for (let i = 0; i < ring.length; i += 1) {
        const [x, y] = ring[i]
        const [x2, y2] = ring[(i + 1) % ring.length]
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
        area += x * y2 - x2 * y
      }
      rings.push({ name: feature.properties.name, ring: polys[0], area: Math.abs(area / 2) })
    }
  }
  const pad = 8
  const scale = Math.min((width - pad * 2) / (maxX - minX), (height - pad * 2) / (maxY - minY))
  const ox = (width - (maxX - minX) * scale) / 2
  const oy = (height - (maxY - minY) * scale) / 2
  const project = ([x, y]) => [
    Number(((x - minX) * scale + ox).toFixed(1)),
    Number(((maxY - y) * scale + oy).toFixed(1)),
  ]
  const regions = rings.map(({ name, ring, area }) => {
    const points = ring.map(project)
    const xs = points.map((p) => p[0])
    const ys = points.map((p) => p[1])
    const bbox = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
    return {
      name,
      d: `M${points.map((p) => p.join(' ')).join('L')}Z`,
      cx: Number(((bbox.x0 + bbox.x1) / 2).toFixed(1)),
      cy: Number(((bbox.y0 + bbox.y1) / 2).toFixed(1)),
      area,
    }
  })
  const bounds = {
    x: Number(ox.toFixed(1)),
    y: Number(oy.toFixed(1)),
    w: Number(((maxX - minX) * scale).toFixed(1)),
    h: Number(((maxY - minY) * scale).toFixed(1)),
  }
  return { regions, bounds }
}

/** 区县按车辆数分 4 档上色 */
function mapFill(value) {
  const tiers = [
    { max: 15, color: '#1E3F63' },
    { max: 30, color: '#2F6E9E' },
    { max: 45, color: '#39A7BF' },
    { max: Infinity, color: '#45D2C6' },
  ]
  return (tiers.find((tier) => value <= tier.max) ?? tiers[tiers.length - 1]).color
}

/* ------------------------------------------------------------- 几何工具 */

const box = (x, y, w, h, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`

/** 环形扇区 path */
function annulus(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const rad = (deg) => ((deg - 90) * Math.PI) / 180
  const large = endDeg - startDeg > 180 ? 1 : 0
  const p = (r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))]
  const [x1, y1] = p(rOuter, startDeg)
  const [x2, y2] = p(rOuter, endDeg)
  const [x3, y3] = p(rInner, endDeg)
  const [x4, y4] = p(rInner, startDeg)
  return [
    `M${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    'Z',
  ].join(' ')
}
/** SVG 文本内容必须转义：地图图例里的 `< 15` 会直接把文档打断 */
function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/** 文本收集器：为插件生成「原生文本层」清单时开启，text() 只记录不输出 */
let RECORD = null

const text = (x, y, content, opts = {}) => {
  const {
    size = TOKEN.font.body,
    weight = 400,
    fill = TOKEN.textPrimary,
    anchor = 'start',
    opacity = 1,
    letterSpacing = 0,
  } = opts
  if (RECORD) {
    RECORD.push({ x, y, content, size, weight, fill, anchor, opacity, letterSpacing })
    return ''
  }
  const attrs = [
    `x="${x}"`,
    `y="${y}"`,
    `font-size="${size}"`,
    `font-weight="${weight}"`,
    `fill="${fill}"`,
    `text-anchor="${anchor}"`,
    opacity !== 1 ? `opacity="${opacity}"` : '',
    letterSpacing ? `letter-spacing="${letterSpacing}"` : '',
  ]
    .filter(Boolean)
    .join(' ')
  return `<text ${attrs}>${escapeXml(content)}</text>`
}

/** 只出 SVG 标记、不进「原生文本」清单：用于嵌在 <g transform> 里的文本（坐标是组内局部值，插件无法直接放置） */
function rawText(x, y, content, opts) {
  const saved = RECORD
  RECORD = null
  const out = text(x, y, content, opts)
  RECORD = saved
  return out
}

/* --------------------------------------------------------------- 组件块 */

/** 面板外壳：底 + 标题（左侧强调竖条）+ 分割线，返回 { svg, content } */
function panelShell(panel) {
  const { x, y, w, h } = panel.box
  const accentX = x + TOKEN.padCard
  const accentY = y + (TOKEN.headHeight - 14) / 2
  const svg = [
    box(x, y, w, h, `rx="${TOKEN.panelRadius}" fill="url(#panelGrad)" stroke="${TOKEN.border}" stroke-opacity="${TOKEN.borderOpacity}"`),
    `<rect x="${accentX}" y="${accentY}" width="3" height="14" rx="1.5" fill="${TOKEN.accent}"/>`,
    text(accentX + 11, y + TOKEN.headHeight / 2 + 5, panel.title, {
      size: TOKEN.font.title,
      weight: 600,
      fill: TOKEN.accent,
    }),
    `<line x1="${x + TOKEN.padCard}" y1="${y + TOKEN.headHeight}" x2="${x + w - TOKEN.padCard}" y2="${y + TOKEN.headHeight}" stroke="${TOKEN.border}" stroke-opacity="0.22"/>`,
  ].join('')
  const content = {
    x: x + TOKEN.padCard,
    y: y + TOKEN.headHeight + 12,
    w: w - TOKEN.padCard * 2,
    h: h - TOKEN.headHeight - 12 - TOKEN.padCard,
  }
  return { svg, content }
}

/** 图例行：label 靠左、数值右对齐到 rightX，避免长数值把文字挤在一起 */
function legendRow(x, rightX, y, color, label, value, unit) {
  return [
    `<rect x="${x}" y="${y - 8}" width="8" height="8" rx="2" fill="${color}"/>`,
    text(x + 14, y, label, { size: TOKEN.font.caption, fill: TOKEN.textSecondary }),
    text(rightX, y, `${nf(value)}${unit ?? ''}`, {
      size: TOKEN.font.caption,
      weight: 600,
      fill: TOKEN.textPrimary,
      anchor: 'end',
    }),
  ].join('')
}

function drawMetric(box4) {
  const { x, y, w, h } = box4
  const d = DATA.metricVehicle
  return [
    text(x, y + 50, nf(d.value), { size: TOKEN.font.metric, weight: 700, fill: TOKEN.textPrimary, letterSpacing: 1 }),
    text(x + nf(d.value).length * 24 + 6, y + 50, d.unit, { size: TOKEN.font.metricUnit, fill: TOKEN.textSecondary }),
    box(x, y + h - 30, w, 2, `fill="${TOKEN.border}" fill-opacity="0.25"`),
    `<rect x="${x}" y="${y + h - 30}" width="${(w * 0.72).toFixed(1)}" height="2" fill="${TOKEN.accent}"/>`,
    text(x, y + h - 8, d.note, { size: TOKEN.font.caption, fill: TOKEN.textMuted }),
  ].join('')
}

function drawDonut(box4, rows, unit) {
  const { x, y, w, h } = box4
  const total = rows.reduce((sum, row) => sum + row.value, 0)
  const compact = h < 140
  const rOuter = compact ? 40 : 60
  const rInner = rOuter * 0.64
  const cx = x + rOuter + 4
  const cy = y + h / 2
  let angle = 0
  const arcs = rows
    .map((row, index) => {
      const sweep = (row.value / total) * 360
      const path = annulus(cx, cy, rOuter, rInner, angle, angle + Math.max(sweep - 1.4, 0.6))
      angle += sweep
      return `<path d="${path}" fill="${P[index % P.length]}"/>`
    })
    .join('')
  const legendX = cx + rOuter + 20
  const legendRight = x + w
  const rowGap = compact ? 19 : 22
  const legendTop = y + h / 2 - ((rows.length - 1) * rowGap) / 2 + 4
  const legend = rows
    .map((row, index) =>
      legendRow(legendX, legendRight, legendTop + index * rowGap, P[index % P.length], row.name, row.value, unit),
    )
    .join('')
  return [
    arcs,
    text(cx, cy + 1, nf(total), { size: compact ? 17 : 21, weight: 700, fill: TOKEN.textPrimary, anchor: 'middle' }),
    text(cx, cy + 17, unit, { size: TOKEN.font.axis, fill: TOKEN.textSecondary, anchor: 'middle' }),
    legend,
  ].join('')
}

function drawFilter(box4) {
  const { x, y, w, h } = box4
  const fieldH = 36
  return [
    box(x, y, w, fieldH, `rx="6" fill="#0B2542" stroke="${TOKEN.border}" stroke-opacity="0.5"`),
    text(x + 12, y + fieldH / 2 + 5, DATA.filter.value, { size: TOKEN.font.body, fill: TOKEN.textPrimary }),
    `<path d="M${x + w - 24} ${y + 15} L${x + w - 18} ${y + 21} L${x + w - 12} ${y + 15}" fill="none" stroke="${TOKEN.textSecondary}" stroke-width="1.6" stroke-linecap="round"/>`,
    text(x, y + fieldH + 26, '数据范围', { size: TOKEN.font.caption, fill: TOKEN.textSecondary }),
    text(x, y + fieldH + 48, '仅显示当前账号获授权的区县', { size: TOKEN.font.caption, fill: TOKEN.textMuted }),
  ].join('')
}

function drawStackedBar(box4) {
  const { x, y, w, h } = box4
  const { dates, vehicle, staff } = DATA.hazardTrend
  const axisH = 20
  const chartH = h - axisH - 8
  const baseY = y + chartH
  const max = Math.max(...dates.map((_, i) => vehicle[i] + staff[i]))
  const slot = w / dates.length
  const barW = Math.min(20, slot * 0.5)
  const bars = dates
    .map((label, index) => {
      const vh = (vehicle[index] / max) * chartH
      const sh = (staff[index] / max) * chartH
      const bx = x + slot * index + (slot - barW) / 2
      const cx = x + slot * index + slot / 2
      return [
        `<rect x="${bx.toFixed(1)}" y="${(baseY - vh - sh).toFixed(1)}" width="${barW}" height="${vh.toFixed(1)}" rx="2" fill="${P[0]}" fill-opacity="0.92"/>`,
        `<rect x="${bx.toFixed(1)}" y="${(baseY - sh).toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" rx="2" fill="${P[1]}"/>`,
        text(cx, baseY + 14, label, { size: TOKEN.font.axis, fill: TOKEN.textMuted, anchor: 'middle' }),
      ].join('')
    })
    .join('')
  const grid = [0, 0.5, 1]
    .map((ratio) => {
      const gy = baseY - chartH * ratio
      return `<line x1="${x}" y1="${gy.toFixed(1)}" x2="${x + w}" y2="${gy.toFixed(1)}" stroke="${TOKEN.border}" stroke-opacity="0.14"/>`
    })
    .join('')
  const legend = [
    ['车辆', P[0]],
    ['人员', P[1]],
  ]
    .map(([label, color], index) => {
      const lx = x + w - 96 + index * 52
      return [
        box(lx, y + 4, 8, 8, `rx="2" fill="${color}"`),
        text(lx + 14, y + 12, label, { size: TOKEN.font.caption, fill: TOKEN.textSecondary }),
      ].join('')
    })
    .join('')
  return [grid, bars, legend].join('')
}

function drawRanking(box4) {
  const { x, y, w, h } = box4
  const rows = DATA.enterprises
  const max = Math.max(...rows.map((row) => row.vehicles))
  const rowH = Math.min(38, h / rows.length)
  return rows
    .map((row, index) => {
      const ry = y + index * rowH
      const barW = (row.vehicles / max) * (w - 60)
      return [
        text(x, ry + 18, String(index + 1), { size: TOKEN.font.caption, weight: 700, fill: index < 3 ? TOKEN.accent : TOKEN.textMuted }),
        text(x + 20, ry + 18, row.name, { size: TOKEN.font.body, fill: TOKEN.textPrimary }),
        text(x + w, ry + 18, nf(row.vehicles), { size: TOKEN.font.body, weight: 600, fill: TOKEN.textPrimary, anchor: 'end' }),
        box(x + 20, ry + 24, w - 60, 3, `rx="1.5" fill="${TOKEN.border}" fill-opacity="0.18"`),
        `<rect x="${x + 20}" y="${ry + 24}" width="${barW.toFixed(1)}" height="3" rx="1.5" fill="${index < 3 ? TOKEN.accent : P[0]}" fill-opacity="${index < 3 ? 0.95 : 0.7}"/>`,
      ].join('')
    })
    .join('')
}

const MAP_LEGEND = [
  { label: '< 15', color: '#1E3F63' },
  { label: '15–30', color: '#2F6E9E' },
  { label: '30–45', color: '#39A7BF' },
  { label: '> 45', color: '#45D2C6' },
]

const MAP_RAIL_W = 232
const MAP_RAIL_GAP = 24
const MAP_LEGEND_H = 22

function drawMap(box4, map) {
  const { x, y, w, h } = box4
  const { regions } = map
  const mapAreaH = h - MAP_LEGEND_H
  /* path 已按地图区尺寸居中，这里只需整体平移到内容区左上角 */
  const tx = x
  const ty = y
  const shapes = regions
    .map((region) => {
      const value = MAP_VALUES[region.name] ?? 0
      return `<path d="${region.d}" fill="${mapFill(value)}" stroke="#0A2138" stroke-width="0.8" stroke-opacity="0.85"/>`
    })
    .join('')
  /* 只标面积较大的区县，并与已放标签保持间距，避免中心城区叠成一团 */
  const candidates = [...regions]
    .filter((region, index, arr) => arr.findIndex((item) => item.name === region.name) === index)
    .sort((a, b) => b.area - a.area)
  const placed = []
  const labels = []
  for (const region of candidates) {
    if (placed.length >= 9) break
    if (placed.some((p) => Math.abs(p.cx - region.cx) < 46 && Math.abs(p.cy - region.cy) < 24)) continue
    placed.push(region)
    /* 标签在地图组内，坐标是组内局部值，若要原生文本会跑偏，这里固定走矢量 */
    labels.push(
      rawText(region.cx, region.cy + 3, region.name, {
        size: 10,
        weight: 600,
        fill: '#F2FAFF',
        anchor: 'middle',
        opacity: 0.92,
      }),
    )
  }
  const legend = MAP_LEGEND.map((item, index) => {
    const lx = x + index * 76
    return [
      box(lx, y + h - 10, 10, 10, `rx="2" fill="${item.color}"`),
      text(lx + 15, y + h - 1, item.label, { size: 10, fill: TOKEN.textMuted }),
    ].join('')
  }).join('')
  return [
    box(x + w - MAP_RAIL_W - MAP_RAIL_GAP, y + 4, 1, h - 8, `fill="${TOKEN.border}" fill-opacity="0.2"`),
    `<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)})">${shapes}${labels.join('')}</g>`,
    legend,
    drawCountyRail({ x: x + w - MAP_RAIL_W, y, w: MAP_RAIL_W, h: mapAreaH }, regions),
  ].join('')
}

/** 地图右侧「区县企业数 TOP5」：填补地图 right 留白，同时给出可读的数值口径 */
function drawCountyRail(box4, regions) {
  const { x, y, w, h } = box4
  const unique = []
  for (const region of regions) {
    if (!unique.some((item) => item.name === region.name)) unique.push(region)
  }
  const rows = unique
    .map((region) => ({ name: region.name, value: MAP_VALUES[region.name] ?? 0 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
  const max = rows[0]?.value || 1
  const head = [
    box(x, y + 6, 3, 12, `rx="1.5" fill="${TOKEN.accent}"`),
    text(x + 11, y + 17, '区县企业数 TOP5', { size: TOKEN.font.body, weight: 600, fill: TOKEN.textPrimary }),
  ].join('')
  const rowH = Math.min(46, (h - 40) / rows.length)
  const body = rows
    .map((row, index) => {
      const ry = y + 44 + index * rowH
      const barW = Math.max(4, (row.value / max) * (w - 8))
      return [
        text(x, ry, `${index + 1}`, { size: TOKEN.font.axis, weight: 700, fill: index === 0 ? TOKEN.accent : TOKEN.textMuted }),
        text(x + 16, ry, row.name, { size: TOKEN.font.body, fill: TOKEN.textSecondary }),
        text(x + w, ry, `${nf(row.value)} 家`, { size: TOKEN.font.body, weight: 600, fill: TOKEN.textPrimary, anchor: 'end' }),
        box(x, ry + 8, w, 4, `rx="2" fill="${TOKEN.border}" fill-opacity="0.16"`),
        `<rect x="${x}" y="${ry + 8}" width="${barW.toFixed(1)}" height="4" rx="2" fill="${index === 0 ? TOKEN.accent : P[0]}" fill-opacity="${index === 0 ? 1 : 0.62}"/>`,
      ].join('')
    })
    .join('')
  return head + body
}

function drawLine(box4) {
  const { x, y, w, h } = box4
  const { dates, values } = DATA.online
  const axisH = 20
  const gutterL = 34
  const chartH = h - axisH - 14
  const chartW = w - gutterL
  const min = 90
  const max = 100
  const stepX = chartW / (values.length - 1)
  const points = values.map((value, index) => [
    x + gutterL + stepX * index,
    y + chartH - ((value - min) / (max - min)) * chartH,
  ])
  const line = `M${points.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}`
  const area = `${line}L${(x + w).toFixed(1)} ${y + chartH}L${(x + gutterL).toFixed(1)} ${y + chartH}Z`
  const grid = [0, 0.25, 0.5, 0.75, 1]
    .map((ratio) => {
      const gy = y + chartH - chartH * ratio
      const label = (min + (max - min) * ratio).toFixed(0)
      return [
        `<line x1="${x + gutterL}" y1="${gy.toFixed(1)}" x2="${x + w}" y2="${gy.toFixed(1)}" stroke="${TOKEN.border}" stroke-opacity="0.14"/>`,
        text(x + gutterL - 8, gy + 3, `${label}%`, { size: TOKEN.font.axis, fill: TOKEN.textMuted, anchor: 'end' }),
      ].join('')
    })
    .join('')
  const dots = points
    .map(
      (p, index) =>
        `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="${TOKEN.accent}" stroke="#07182D" stroke-width="1.5"/>` +
        text(p[0], y + chartH + 16, dates[index], { size: TOKEN.font.axis, fill: TOKEN.textMuted, anchor: 'middle' }),
    )
    .join('')
  const last = points[points.length - 1]
  const lastValue = text(last[0] - 4, last[1] - 12, `${values[values.length - 1]}%`, {
    size: TOKEN.font.caption,
    weight: 600,
    fill: TOKEN.accent,
    anchor: 'end',
  })
  return [grid, `<path d="${area}" fill="url(#areaGrad)"/>`, `<path d="${line}" fill="none" stroke="${TOKEN.accent}" stroke-width="2" stroke-linejoin="round"/>`, dots, lastValue].join('')
}

function drawColumn(box4) {
  const { x, y, w, h } = box4
  const rows = DATA.maintenance
  const labelH = 26
  const topGap = 18
  const chartH = h - labelH
  /** 柱高上限再让出 topGap，保证最高一根的数值标签不会顶出内容区 */
  const barMaxH = chartH - topGap
  const max = Math.max(...rows.map((row) => row.value))
  const slot = w / rows.length
  const barW = Math.min(44, slot * 0.46)
  return rows
    .map((row, index) => {
      const bh = Math.max(2, (row.value / max) * barMaxH)
      const bx = x + slot * index + (slot - barW) / 2
      const cx = x + slot * index + slot / 2
      return [
        `<rect x="${bx.toFixed(1)}" y="${(y + chartH - bh).toFixed(1)}" width="${barW}" height="${bh.toFixed(1)}" rx="3" fill="${P[index % P.length]}" fill-opacity="0.9"/>`,
        text(cx, y + chartH - bh - 8, nf(row.value), { size: TOKEN.font.caption, weight: 600, fill: TOKEN.textPrimary, anchor: 'middle' }),
        text(cx, y + chartH + 16, row.name, { size: TOKEN.font.axis, fill: TOKEN.textMuted, anchor: 'middle' }),
      ].join('')
    })
    .join('')
}

function drawBarH(box4) {
  const { x, y, w, h } = box4
  const rows = DATA.training
  const rowH = h / rows.length
  const max = Math.max(...rows.map((row) => row.value))
  return rows
    .map((row, index) => {
      const ry = y + index * rowH
      const trackW = w - 70
      const barW = Math.max(6, (row.value / max) * trackW)
      return [
        text(x, ry + 14, row.name, { size: TOKEN.font.body, fill: TOKEN.textSecondary }),
        text(x + w, ry + 14, nf(row.value), { size: TOKEN.font.body, weight: 600, fill: TOKEN.textPrimary, anchor: 'end' }),
        box(x, ry + 24, trackW, 8, `rx="4" fill="${TOKEN.border}" fill-opacity="0.16"`),
        `<rect x="${x}" y="${ry + 24}" width="${barW.toFixed(1)}" height="8" rx="4" fill="${P[index % P.length]}"/>`,
      ].join('')
    })
    .join('')
}

/* ------------------------------------------------------------ 顶部标题栏 */

function headerMarkup() {
  const { plate, wingLeft, wingRight, section, clock, title } = HEADER
  /** 梯形底板：上沿较宽、下沿内收，贴近参考稿的板块形状 */
  const inset = 34
  const platePath = [
    `M${plate.x + inset} ${plate.y}`,
    `L${plate.x + plate.w - inset} ${plate.y}`,
    `L${plate.x + plate.w} ${plate.y + plate.h}`,
    `L${plate.x} ${plate.y + plate.h}`,
    'Z',
  ].join(' ')
  /* 左右延伸条向底板内侧多让 28px 并画在底板下层，接缝被底板盖住，不会露出缺口 */
  const tuck = 28
  const wing = (b, mirror) => {
    const x = mirror ? b.x - tuck : b.x
    return `<rect x="${x}" y="${b.y}" width="${b.w + tuck}" height="${b.h}" fill="url(#${mirror ? 'wingRightGrad' : 'wingLeftGrad'})"/>`
  }
  return [
    wing(wingLeft, false),
    wing(wingRight, true),
    `<path d="${platePath}" fill="url(#plateGrad)" stroke="#9FE6E8" stroke-opacity="0.55"/>`,
    text(plate.x + plate.w / 2, plate.y + plate.h / 2 + 18, title, {
      size: TOKEN.font.display,
      weight: 700,
      fill: TOKEN.titleText,
      anchor: 'middle',
      letterSpacing: 2,
    }),
    text(section.x, section.y + section.h / 2 + 8, section.text, {
      size: 22,
      weight: 600,
      fill: TOKEN.textPrimary,
    }),
    text(clock.x + clock.w, clock.y + 18, clock.time, {
      size: 20,
      weight: 600,
      fill: TOKEN.accent,
      anchor: 'end',
    }),
    text(clock.x + clock.w, clock.y + 40, clock.date, {
      size: TOKEN.font.caption,
      fill: TOKEN.textSecondary,
      anchor: 'end',
    }),
  ].join('')
}

/* ------------------------------------------------------------------ 装配 */

/** 面板正文（图表件）——SVG 与插件共用同一套绘制，保证两种交付物视觉一致 */
function drawPanelBody(panel, content, mapPaths) {
  switch (panel.kind) {
    case 'metric':
      return drawMetric(content)
    case 'donut':
      return drawDonut(content, DATA[panel.data], panel.unit)
    case 'filter':
      return drawFilter(content)
    case 'stackedBar':
      return drawStackedBar(content)
    case 'ranking':
      return drawRanking(content)
    case 'map':
      return drawMap(content, mapPaths)
    case 'line':
      return drawLine(content)
    case 'column':
      return drawColumn(content)
    case 'barH':
      return drawBarH(content)
    default:
      return ''
  }
}

const MAP_PANEL = PANELS.find((panel) => panel.kind === 'map')
const MAP_CONTENT_W = MAP_PANEL.box.w - TOKEN.padCard * 2
const MAP_CONTENT_H = MAP_PANEL.box.h - TOKEN.headHeight - 12 - TOKEN.padCard
/** 地图区 = 内容区减去右侧榜单栏与底部图例，path 直接按这个尺寸生成，避免二次居中 */
const MAP_LAYOUT = [MAP_CONTENT_W - MAP_RAIL_W - MAP_RAIL_GAP, MAP_CONTENT_H - MAP_LEGEND_H]
const panelName = (panel, index) => `${String(index + 1).padStart(2, '0')} ${panel.title}`

/** 渐变定义：整幅 SVG 与每块「图表件」单独导出时共用 */
const DEFS = `<defs>
    <linearGradient id="canvasGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${TOKEN.canvasFrom}"/>
      <stop offset="1" stop-color="${TOKEN.canvasTo}"/>
    </linearGradient>
    <linearGradient id="panelGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${TOKEN.panelFrom}"/>
      <stop offset="1" stop-color="${TOKEN.panelTo}"/>
    </linearGradient>
    <linearGradient id="plateGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${TOKEN.titlePlateFrom}"/>
      <stop offset="1" stop-color="${TOKEN.titlePlateTo}" stop-opacity="0.72"/>
    </linearGradient>
    <linearGradient id="wingLeftGrad" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stop-color="${TOKEN.titlePlateFrom}" stop-opacity="0.92"/>
      <stop offset="0.45" stop-color="${TOKEN.titlePlateTo}" stop-opacity="0.34"/>
      <stop offset="1" stop-color="${TOKEN.titlePlateTo}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="wingRightGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${TOKEN.titlePlateFrom}" stop-opacity="0.92"/>
      <stop offset="0.45" stop-color="${TOKEN.titlePlateTo}" stop-opacity="0.34"/>
      <stop offset="1" stop-color="${TOKEN.titlePlateTo}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${TOKEN.accent}" stop-opacity="0.34"/>
      <stop offset="1" stop-color="${TOKEN.accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>`

function buildSvg() {
  const mapPaths = buildMapPaths(MAP_LAYOUT[0], MAP_LAYOUT[1])
  const groups = PANELS.map((panel, index) => {
    const { svg, content } = panelShell(panel)
    const body = drawPanelBody(panel, content, mapPaths)
    return `<g id="${panelName(panel, index)}">${svg}${body}</g>`
  }).join('\n  ')

  return `<svg width="${CANVAS.width}" height="${CANVAS.height}" viewBox="0 0 ${CANVAS.width} ${CANVAS.height}" xmlns="http://www.w3.org/2000/svg" font-family="${TOKEN.fontStack}">
  ${DEFS}
  <g id="00 背景">
    <rect width="${CANVAS.width}" height="${CANVAS.height}" fill="url(#canvasGrad)"/>
  </g>
  <g id="01 顶部标题栏">
    ${headerMarkup()}
  </g>
  ${groups}
</svg>
`
}

/* ------------------------------------------------- Figma 插件用的图层清单 */

/** 在「只记录文本」模式下运行绘制函数，拿到形状标记 + 原生文本清单 */
function record(render) {
  RECORD = []
  const shapes = render()
  const texts = RECORD
  RECORD = null
  return { shapes, texts }
}

/** 把内容区的绝对坐标图形，转成以内容区左上角为原点的独立 SVG（插件 createNodeFromSvg 用） */
function localSvg(shapes, content) {
  const { x, y, w, h } = content
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${TOKEN.fontStack}">${DEFS}<g transform="translate(${-x} ${-y})">${shapes}</g></svg>`
}

function buildSpec() {
  const mapPaths = buildMapPaths(MAP_LAYOUT[0], MAP_LAYOUT[1])

  const header = record(() => headerMarkup())
  const headerBox = { x: 0, y: 0, w: CANVAS.width, h: 120 }

  const panels = PANELS.map((panel, index) => {
    const { content } = panelShell(panel)
    const { shapes, texts } = record(() => drawPanelBody(panel, content, mapPaths))
    return {
      id: panel.id,
      name: panelName(panel, index),
      title: panel.title,
      box: panel.box,
      content,
      shapes: localSvg(shapes, content),
      texts: texts.map((item) => ({
        ...item,
        x: Number((item.x - content.x).toFixed(1)),
        y: Number((item.y - content.y).toFixed(1)),
      })),
    }
  })

  return {
    canvas: CANVAS,
    token: TOKEN,
    header: {
      box: headerBox,
      shapes: localSvg(header.shapes, { x: 0, y: 0, w: CANVAS.width, h: 120 }),
      texts: header.texts,
    },
    panels,
  }
}

/* ------------------------------------------------------------------ 输出 */

const svg = buildSvg()
writeFileSync(resolve(outDir, '区县交通安全监管大屏.svg'), svg, 'utf8')
console.log(`SVG 已生成：figma-export/区县交通安全监管大屏.svg（${Math.round(svg.length / 1024)} KB）`)

const spec = buildSpec()
mkdirSync(resolve(outDir, 'dist'), { recursive: true })
writeFileSync(resolve(outDir, 'dist/screen-spec.json'), JSON.stringify(spec, null, 1), 'utf8')
console.log(`图层清单已生成：figma-export/dist/screen-spec.json（${spec.panels.length} 块面板）`)

const logicPath = resolve(outDir, 'plugin/logic.js')
const logic = readFileSync(logicPath, 'utf8')
const code = `/* 由 figma-export/build-figma-export.mjs 生成，请勿手改；改规格去 spec.mjs，改逻辑去 plugin/logic.js */\nconst SPEC = ${JSON.stringify(spec)};\n${logic}`
writeFileSync(resolve(outDir, 'plugin/code.js'), code, 'utf8')
console.log(`插件已生成：figma-export/plugin/code.js（${Math.round(code.length / 1024)} KB）`)

export { buildMapPaths }
