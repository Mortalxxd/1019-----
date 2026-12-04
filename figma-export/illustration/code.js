/**
 * 交通帮 · 状态插画（成功 / 失败）→ Figma 原生图层
 *
 * 和 `../plugin/`（大屏导入）同一套路：走 Figma 本地开发插件，不消耗 MCP 额度。
 * 区别是这里不生成文字，整套都是原生可编辑图形：
 *   Frame 状态-成功 / 状态-失败
 *   ├─ Ellipse   底-浅色圆 / 徽标 / 装饰-圆环 / 装饰-点
 *   ├─ Rectangle 纸张-白底 / 文档-主体 / 文字行-长 · 短 · 块
 *   ├─ Star      装饰-星-小 / 装饰-星-大
 *   └─ Vector    对勾（或 叉号-1 · 叉号-2）
 *
 * 几何取自参考图（239×168）逐像素量测，外框统一 240×168，两个状态并排 40 间距。
 * 改色只改下方 PALETTE，改形只改 SHAPES 的数字，代码逻辑不用动。
 *
 * 幂等：重复运行先删同名「状态-成功 / 状态-失败」，不会叠图层。
 */

/* ------------------------------------------------------------------ 配色 */

const PALETTE = {
  success: {
    bg: '#EEFCEF',
    doc: '#66D17A',
    badge: '#1FB546',
    deco: '#92E09D',
    paper: '#FFFFFF',
    line: '#FFFFFF',
  },
  failure: {
    bg: '#FEEBEC',
    doc: '#EF7576',
    badge: '#C72A2F',
    deco: '#F1A0A1',
    paper: '#FFFFFF',
    line: '#FFFFFF',
  },
}

/** 徽标里的符号：白描边、圆端，几何换成 X 时同一套笔触参数 */
const MARKS = {
  success: { name: '对勾', d: 'M146 131.8 L150.8 137 L161 125' },
  failure: { name: '叉号', d: 'M147.4 125.4 L159.6 137.6 M159.6 125.4 L147.4 137.6' },
}

const CANVAS = { width: 240, height: 168 }
const GAP = 40

/* ------------------------------------------------------------------ 工具 */

const hex = (value) => {
  const v = value.replace('#', '')
  return {
    r: parseInt(v.slice(0, 2), 16) / 255,
    g: parseInt(v.slice(2, 4), 16) / 255,
    b: parseInt(v.slice(4, 6), 16) / 255,
  }
}

const solid = (value) => ({ type: 'SOLID', color: hex(value), opacity: 1 })

function place(node, box) {
  node.resize(box.w, box.h)
  node.x = box.x
  node.y = box.y
  return node
}

/* ------------------------------------------------------------------ 图形 */

function ellipse(parent, name, box, fill) {
  const node = figma.createEllipse()
  node.name = name
  parent.appendChild(node)
  place(node, box)
  node.fills = fill ? [solid(fill)] : []
  return node
}

function rect(parent, name, box, fill, radius) {
  const node = figma.createRectangle()
  node.name = name
  parent.appendChild(node)
  place(node, box)
  node.fills = fill ? [solid(fill)] : []
  if (radius) node.cornerRadius = radius
  return node
}

function star(parent, name, center, radius, fill, innerRatio) {
  const node = figma.createStar()
  node.name = name
  parent.appendChild(node)
  node.pointCount = 4
  node.innerRadius = innerRatio
  node.resize(radius * 2, radius * 2)
  node.x = center[0] - radius
  node.y = center[1] - radius
  node.fills = [solid(fill)]
  node.strokes = []
  return node
}

/**
 * 白描边符号（对勾 / 叉号）用 SVG 路径导入：一条 path 就是最标准的画法，
 * 导入后把 Vector 从包装 Frame 里取出来挂到当前状态帧下，不留下嵌套壳子。
 */
function mark(parent, spec) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    CANVAS.width +
    '" height="' +
    CANVAS.height +
    '" viewBox="0 0 ' +
    CANVAS.width +
    ' ' +
    CANVAS.height +
    '">' +
    '<path d="' +
    spec.d +
    '" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>'
  const wrap = figma.createNodeFromSvg(svg)
  const vectors = wrap.findAll((node) => node.type === 'VECTOR')
  const placed = []
  vectors.forEach((vector, index) => {
    const x = vector.x
    const y = vector.y
    parent.appendChild(vector)
    vector.x = x
    vector.y = y
    vector.name = vectors.length > 1 ? spec.name + '-' + (index + 1) : spec.name
    placed.push(vector)
  })
  if (!placed.length) {
    wrap.name = spec.name
    parent.appendChild(wrap)
    wrap.x = 0
    wrap.y = 0
    return [wrap]
  }
  /* 包装 Frame 可能从未挂到页面上，remove 前先判断 */
  if (wrap.parent) wrap.remove()
  return placed
}

/* ------------------------------------------------------------------ 单个状态 */

function buildState(host, key, title, x) {
  const P = PALETTE[key]
  const frame = figma.createFrame()
  frame.name = '状态-' + title
  frame.resize(CANVAS.width, CANVAS.height)
  frame.x = x
  frame.y = 0
  frame.fills = []
  frame.strokes = []
  frame.clipsContent = false
  host.appendChild(frame)

  /* 由下往上叠：底色 → 纸张 → 文档 → 文字行 → 徽标 → 符号 → 点缀 */
  ellipse(frame, '底-浅色圆', { x: 75.5, y: 44, w: 98, h: 98 }, P.bg)
  rect(frame, '纸张-白底', { x: 96.5, y: 67, w: 54, h: 52 }, P.paper, 6)
  rect(frame, '文档-主体', { x: 93, y: 76, w: 61, h: 64 }, P.doc, 6)
  rect(frame, '文字行-长', { x: 104, y: 88, w: 35, h: 4.5 }, P.line, 2.25)
  rect(frame, '文字行-短', { x: 104, y: 100.5, w: 21, h: 4.5 }, P.line, 2.25)
  rect(frame, '文字行-块', { x: 104, y: 114, w: 7, h: 6.5 }, P.line, 3.25)

  ellipse(frame, '徽标-' + title, { x: 136.5, y: 114.5, w: 34, h: 34 }, P.badge)
  mark(frame, MARKS[key])

  const ring = ellipse(frame, '装饰-圆环', { x: 98.9, y: 52.4, w: 7.2, h: 7.2 }, null)
  ring.strokes = [solid(P.deco)]
  ring.strokeWeight = 1.8

  star(frame, '装饰-星-小', [150, 60.5], 4.5, P.deco, 0.3)
  star(frame, '装饰-星-大', [74, 73], 6.5, P.deco, 0.3)
  ellipse(frame, '装饰-点', { x: 165.2, y: 90.2, w: 3.6, h: 3.6 }, P.deco)

  return frame
}

/* ------------------------------------------------------------------ 入口 */

const NAMES = ['状态-成功', '状态-失败']

/** 选中容器（Frame / Section）时放进去，否则落在当前页面根上 */
function resolveHost() {
  const sel = figma.currentPage.selection
  if (sel.length !== 1) return figma.currentPage
  const node = sel[0]
  if (node.type !== 'FRAME' && node.type !== 'SECTION') return figma.currentPage
  /* 选中的就是上一次生成的插画时，别往里套 */
  if (NAMES.indexOf(node.name) !== -1) {
    const parent = node.parent
    return parent && (parent.type === 'FRAME' || parent.type === 'SECTION' || parent.type === 'PAGE')
      ? parent
      : figma.currentPage
  }
  return node
}

/** 幂等清理：删掉页面上所有同名状态帧（只删最外层） */
function removeStale() {
  const stale = figma.currentPage.findAll(
    (node) => node.type === 'FRAME' && NAMES.indexOf(node.name) !== -1,
  )
  stale
    .filter((node) => !(node.parent && node.parent.type === 'FRAME' && NAMES.indexOf(node.parent.name) !== -1))
    .forEach((node) => node.remove())
}

function main() {
  const host = resolveHost()
  removeStale()

  const success = buildState(host, 'success', '成功', 0)
  const failure = buildState(host, 'failure', '失败', CANVAS.width + GAP)

  figma.currentPage.selection = [success, failure]
  figma.viewport.scrollAndZoomIntoView([success, failure])
  figma.notify('状态插画已生成：成功 / 失败各 12 个可编辑图层')
  figma.closePlugin()
}

try {
  main()
} catch (error) {
  figma.notify('生成失败：' + error.message, { error: true, timeout: 10000 })
  console.error(error)
  figma.closePlugin()
}
