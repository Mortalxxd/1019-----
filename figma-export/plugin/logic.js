/**
 * 交通帮 · 区县交通安全监管大屏 → Figma 原生图层
 *
 * 本文件是插件逻辑模板，`build-figma-export.mjs` 会把 SPEC（图层清单）拼在前面生成
 * `plugin/code.js`，再把 code.js 装进 Figma 桌面版本地插件运行。
 *
 * 交付形态：
 * - 颜色 / 间距 / 圆角变量（大屏 Token 变量集）+ 同名色板样式，改一处全屏跟着变
 * - 文本样式（大屏/标题、指标、面板标题、正文、说明、轴标签），字号字重统一
 * - 面板是 Frame（渐变底 + 描边 + 8 圆角），图表件是 import 进来的矢量，文字是原生 Text
 * - 幂等：重复运行先删同名大屏根节点，不会叠加重复图层
 */

const T = SPEC.token
const HEADER_H = 120

/* ------------------------------------------------------------------ 颜色 */

const hex = (value) => {
  const v = value.replace('#', '')
  return {
    r: parseInt(v.slice(0, 2), 16) / 255,
    g: parseInt(v.slice(2, 4), 16) / 255,
    b: parseInt(v.slice(4, 6), 16) / 255,
  }
}

const solid = (value, opacity) => ({ type: 'SOLID', color: hex(value), opacity: opacity === undefined ? 1 : opacity })

const gradient = (from, to, opacity) => ({
  type: 'GRADIENT_LINEAR',
  gradientTransform: [
    [0, 1, 0],
    [1, 0, 0],
  ],
  gradientStops: [
    { position: 0, color: Object.assign(hex(from), { a: 1 }) },
    { position: 1, color: Object.assign(hex(to), { a: opacity === undefined ? 1 : opacity }) },
  ],
})

/* ------------------------------------------------------------------ 变量 */

function ensureVariables() {
  const created = []
  if (!figma.variables || !figma.variables.createVariableCollection) return created
  let collection = null
  try {
    collection = figma.variables.createVariableCollection('大屏 Token')
    const modeId = collection.modes[0].modeId
    const colors = {
      'color/canvas-start': T.canvasFrom,
      'color/canvas-end': T.canvasTo,
      'color/panel-start': T.panelFrom,
      'color/panel-end': T.panelTo,
      'color/border': T.border,
      'color/accent': T.accent,
      'color/text-primary': T.textPrimary,
      'color/text-secondary': T.textSecondary,
      'color/text-muted': T.textMuted,
      'color/title-text': T.titleText,
    }
    Object.keys(colors).forEach((name) => {
      const variable = figma.variables.createVariable(name, collection, 'COLOR')
      variable.setValueForMode(modeId, Object.assign(hex(colors[name]), { a: 1 }))
      created.push(variable)
    })
    const numbers = {
      'space/pad-card': T.padCard,
      'space/head-height': T.headHeight,
      'radius/panel': T.panelRadius,
      'radius/small': T.radiusSm,
      'radius/medium': T.radiusMd,
      'radius/large': T.radiusLg,
    }
    Object.keys(numbers).forEach((name) => {
      const variable = figma.variables.createVariable(name, collection, 'FLOAT')
      variable.setValueForMode(modeId, numbers[name])
      created.push(variable)
    })
  } catch (error) {
    created.push(error)
  }
  return created
}

async function ensurePaintStyles() {
  const entries = {
    '大屏/画布': T.canvasFrom,
    '大屏/面板': T.panelFrom,
    '大屏/描边': T.border,
    '大屏/强调': T.accent,
    '大屏/文字-主': T.textPrimary,
    '大屏/文字-次': T.textSecondary,
    '大屏/文字-弱': T.textMuted,
    '大屏/标题文字': T.titleText,
  }
  const existing = {}
  const local = await figma.getLocalPaintStylesAsync()
  local.forEach((style) => {
    existing[style.name] = true
  })
  Object.keys(entries).forEach((name) => {
    if (existing[name]) return
    const style = figma.createPaintStyle()
    style.name = name
    style.paints = [solid(entries[name])]
  })
}

/* --------------------------------------------------------------- 字体集合 */

let FONT_FAMILIES = []
let FONT_AVAILABLE = {}

function weightToStyles(weight) {
  if (weight >= 700) return ['Bold', 'Semibold', 'SemiBold', 'Medium', 'Regular']
  if (weight >= 600) return ['Semibold', 'SemiBold', 'Bold', 'Medium', 'Regular']
  if (weight >= 500) return ['Medium', 'Regular']
  return ['Regular', 'Medium']
}

function fontFor(weight) {
  const styles = weightToStyles(weight)
  for (let f = 0; f < FONT_FAMILIES.length; f += 1) {
    for (let s = 0; s < styles.length; s += 1) {
      const key = FONT_FAMILIES[f] + '|' + styles[s]
      if (FONT_AVAILABLE[key]) return { family: FONT_FAMILIES[f], style: styles[s] }
    }
  }
  return { family: FONT_FAMILIES[0], style: 'Regular' }
}

async function prepareFonts() {
  const list = await figma.listAvailableFontsAsync()
  const families = []
  list.forEach((item) => {
    const family = item.fontName.family
    if (families.indexOf(family) === -1) families.push(family)
    FONT_AVAILABLE[family + '|' + item.fontName.style] = true
  })
  const preferred = ['PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Inter']
  FONT_FAMILIES = preferred.filter((name) => families.indexOf(name) !== -1)
  if (!FONT_FAMILIES.length) FONT_FAMILIES = [families[0]]
  const weights = [400, 500, 600, 700]
  const loaded = {}
  for (let i = 0; i < weights.length; i += 1) {
    const font = fontFor(weights[i])
    const key = font.family + '|' + font.style
    if (!loaded[key]) {
      await figma.loadFontAsync(font)
      loaded[key] = true
    }
  }
}

/* --------------------------------------------------------------- 文本样式 */

const TEXT_STYLES = [
  { name: '大屏/大标题', size: T.font.display },
  { name: '大屏/指标数值', size: T.font.metric },
  { name: '大屏/面板标题', size: T.font.title },
  { name: '大屏/正文', size: T.font.body },
  { name: '大屏/说明', size: T.font.caption },
  { name: '大屏/轴标签', size: T.font.axis },
]

const textStyles = {}

async function ensureTextStyles() {
  const existing = {}
  const local = await figma.getLocalTextStylesAsync()
  local.forEach((style) => {
    existing[style.name] = style
  })
  for (const entry of TEXT_STYLES) {
    let style = existing[entry.name]
    if (!style) {
      style = figma.createTextStyle()
      style.name = entry.name
    }
    style.fontName = fontFor(entry.size >= T.font.metric ? 700 : 400)
    style.fontSize = entry.size
    style.lineHeight = { value: Math.round(entry.size * 1.4 * 10) / 10, unit: 'PIXELS' }
    textStyles[entry.size] = style
  }
}

async function makeText(parent, item, offsetX, offsetY) {
  const node = figma.createText()
  node.fontName = fontFor(item.weight)
  node.characters = item.content
  node.textAutoResize = 'WIDTH_AND_HEIGHT'
  node.fontSize = item.size
  node.lineHeight = { value: Math.round(item.size * 1.4 * 10) / 10, unit: 'PIXELS' }
  if (item.letterSpacing) node.letterSpacing = { value: item.letterSpacing, unit: 'PIXELS' }
  node.fills = [solid(item.fill)]
  node.opacity = item.opacity === undefined ? 1 : item.opacity
  /* dynamic-page 模式下已发布样式只能用异步 setter */
  if (textStyles[item.size] && item.weight < 500) await node.setTextStyleIdAsync(textStyles[item.size].id)
  const width = node.width
  let x = item.x
  if (item.anchor === 'middle') x -= width / 2
  else if (item.anchor === 'end') x -= width
  node.x = x + offsetX
  /* SPEC 里的 y 是基线，Figma 文本 box 以顶部定位：行高 1.4em 时基线约在 0.98em 处 */
  node.y = item.y - item.size * 0.98 + offsetY
  parent.appendChild(node)
  node.name = item.content
  return node
}

function importShapes(parent, svg, x, y) {
  const group = figma.createNodeFromSvg(svg)
  group.name = '图形'
  parent.appendChild(group)
  group.x = x
  group.y = y
  return group
}

/* ------------------------------------------------------------------ 骨架 */

function panelFrame(parent, panel) {
  const frame = figma.createFrame()
  frame.name = panel.name
  frame.resize(panel.box.w, panel.box.h)
  frame.x = panel.box.x
  frame.y = panel.box.y
  frame.cornerRadius = T.panelRadius
  frame.fills = [gradient(T.panelFrom, T.panelTo)]
  frame.strokes = [solid(T.border, T.borderOpacity)]
  frame.strokeWeight = 1
  frame.clipsContent = false
  parent.appendChild(frame)
  return frame
}

function panelHead(frame, panel) {
  const accent = figma.createRectangle()
  accent.name = '强调条'
  accent.resize(3, 14)
  accent.x = T.padCard
  accent.y = (T.headHeight - 14) / 2
  accent.cornerRadius = 1.5
  accent.fills = [solid(T.accent)]
  frame.appendChild(accent)

  const label = figma.createText()
  label.fontName = fontFor(600)
  label.characters = panel.title
  label.textAutoResize = 'WIDTH_AND_HEIGHT'
  label.fontSize = T.font.title
  label.fills = [solid(T.accent)]
  label.x = T.padCard + 11
  label.y = T.headHeight / 2 - T.font.title * 0.5
  label.name = '面板标题'
  frame.appendChild(label)

  const divider = figma.createRectangle()
  divider.name = '分割线'
  divider.resize(panel.box.w - T.padCard * 2, 1)
  divider.x = T.padCard
  divider.y = T.headHeight
  divider.fills = [solid(T.border, 0.22)]
  frame.appendChild(divider)
}

async function buildBoard(root) {
  root.fills = [gradient(T.canvasFrom, T.canvasTo)]
  root.clipsContent = true

  const header = figma.createFrame()
  header.name = '00 顶部标题栏'
  header.resize(SPEC.canvas.width, HEADER_H)
  header.x = 0
  header.y = 0
  header.fills = []
  header.clipsContent = false
  root.appendChild(header)
  importShapes(header, SPEC.header.shapes, 0, 0)
  for (const item of SPEC.header.texts) await makeText(header, item, 0, 0)

  for (const panel of SPEC.panels) {
    const frame = panelFrame(root, panel)
    panelHead(frame, panel)
    importShapes(frame, panel.shapes, panel.content.x - panel.box.x, panel.content.y - panel.box.y)
    for (const item of panel.texts) {
      await makeText(frame, item, panel.content.x - panel.box.x, panel.content.y - panel.box.y)
    }
  }
}

/* ------------------------------------------------------------------ 入口 */

const BOARD_NAME = '区县交通安全监管大屏'

/** 选出真正要承载大屏的宿主：选中大屏或其子孙时，向上找到大屏的父级，避免层层嵌套 */
function resolveHost() {
  const sel = figma.currentPage.selection
  if (sel.length !== 1) return null
  const node = sel[0]
  if (node.type !== 'FRAME' && node.type !== 'SECTION') return null
  let current = node
  for (let depth = 0; depth < 20 && current && current.name === BOARD_NAME; depth += 1) {
    current = current.parent
  }
  return current && (current.type === 'FRAME' || current.type === 'SECTION' || current.type === 'PAGE')
    ? current
    : null
}

/** 幂等清理：删掉页面上所有同名大屏（只删最外层，避免重复 remove） */
function removeStaleBoards() {
  const stale = figma.currentPage.findAll((node) => node.type === 'FRAME' && node.name === BOARD_NAME)
  stale
    .filter((node) => !(node.parent && node.parent.type === 'FRAME' && node.parent.name === BOARD_NAME))
    .forEach((node) => node.remove())
}

async function main() {
  await prepareFonts()
  await ensurePaintStyles()
  await ensureTextStyles()
  const variables = ensureVariables()

  const host = resolveHost() || figma.currentPage
  removeStaleBoards()

  const board = figma.createFrame()
  board.name = BOARD_NAME
  board.resize(SPEC.canvas.width, SPEC.canvas.height)
  board.x = 0
  board.y = 0
  host.appendChild(board)
  await buildBoard(board)

  figma.currentPage.selection = [board]
  figma.viewport.scrollAndZoomIntoView([board])
  const variableNote = variables.length ? `，变量 ${variables.length} 个` : ''
  figma.notify(`大屏已生成：${SPEC.panels.length} 块面板${variableNote}`)
  figma.closePlugin()
}

main().catch((error) => {
  figma.notify('生成失败：' + error.message, { error: true, timeout: 10000 })
  console.error(error)
  figma.closePlugin()
})
