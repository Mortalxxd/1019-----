/**
 * 生成 Vue 版中台组件库的样式入口：packages/ds-vue/styles/ds-vue.css
 *
 * 来源（唯一真相）：
 * - src/styles/global.css 的 `:root` 语义变量与 `:root[data-theme='dark']` 暗色映射
 * - src/styles/pages.css 中「只属于中台组件」的规则
 *
 * 判定：某条规则的每个类名都必须来自组件源码里出现过、且带组件前缀的类名集合
 * （ds- / mdl- / drw- / sel- / inp- / msg- / frm- …），或属于状态类 is-* / has-*。
 * 这样页面演示用的包装类（.demo-row / .page-xxx）与它们的覆盖规则会被自然排除。
 *
 * 用法：node scripts/build-vue-css.mjs [--report]
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const OUT_DIR = path.join(ROOT, 'packages/ds-vue/styles')
const OUT_FILE = path.join(OUT_DIR, 'ds-vue.css')

/** 组件源码里出现过的类名前缀（只有这些前缀算「组件自有样式」） */
const OWNED_PREFIXES = [
  'ds',
  'dsc',
  'drw',
  'mdl',
  'frm',
  'inp',
  'msg',
  'sel',
  'tabs',
  'pg',
  'alert',
  'tag',
  'msk',
  'pop',
  'tip',
  'toast',
  'toa',
  'cal',
  'spin',
  'anchor',
  'dp',
  /** 日期时间 / 时间 / 时间段三列面板（DateTimePicker、TimePicker、TimeRangePicker） */
  'dtp',
  'trp',
]

/** 组件根类（不带后缀的那一层，如 `.tabs` / `.tag` / `.sel`） */
const OWNED_ROOTS = [
  'tabs',
  'tag',
  'msg',
  'sel',
  'pg',
  'alert',
  'dsc',
  'drw',
  'mdl',
  'inp',
  'frm',
  'toast',
  'spin',
  'chart',
  'ds',
]

/** 状态类：任何 is-* / has-* 都随所属组件一起保留 */
const STATE_RE = /^(is|has)-[a-z0-9-]+$/
/** 组件类：前缀命中，或是组件根类 */
const OWNED_RE = new RegExp(`^(?:(?:${OWNED_PREFIXES.join('|')})-[a-z0-9-]+|${OWNED_ROOTS.join('|')})$`)

function readFile(p) {
  return fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n')
}

/** 按大括号配对，把样式表切成顶层块 */
function splitBlocks(css) {
  const blocks = []
  let depth = 0
  let start = 0
  let inComment = false
  for (let i = 0; i < css.length; i += 1) {
    const ch = css[i]
    const next = css[i + 1]
    if (inComment) {
      if (ch === '*' && next === '/') {
        inComment = false
        i += 1
      }
      continue
    }
    if (ch === '/' && next === '*') {
      inComment = true
      i += 1
      continue
    }
    if (ch === '{') depth += 1
    else if (ch === '}') {
      depth -= 1
      if (depth === 0) {
        blocks.push(css.slice(start, i + 1).trim())
        start = i + 1
      }
    }
  }
  const tail = css.slice(start).trim()
  if (tail) blocks.push(tail)
  return blocks
}

/** 取一条规则的选择器部分（@ 开头的返回 null）；注释会污染类名提取，先剥掉 */
function selectorOf(block) {
  const idx = block.indexOf('{')
  if (idx < 0) return null
  const head = block
    .slice(0, idx)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim()
  if (!head || head.startsWith('@')) return null
  return head
}

/** 从选择器里抽出所有类名 */
function classesOf(selector) {
  return [...selector.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1])
}

function isOwnedSelector(selector) {
  const classes = classesOf(selector)
  if (!classes.length) return false
  const owned = classes.filter((c) => OWNED_RE.test(c))
  if (!owned.length) return false
  return classes.every((c) => OWNED_RE.test(c) || STATE_RE.test(c))
}

function collectKeyframes(css) {
  const names = new Set()
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)/g)) names.add(m[1])
  return names
}

function extractFromPages(css, report) {
  const kept = []
  const dropped = []
  for (const block of splitBlocks(css)) {
    const selector = selectorOf(block)
    if (selector) {
      if (isOwnedSelector(selector)) kept.push(block)
      else if (/\.(ds|mdl|drw|sel|inp|msg|frm|dsc|tabs|pg|alert|tag|msk|pop|tip|toast|cal|spin)-/.test(selector))
        dropped.push(block)
      continue
    }
    const head = block.slice(0, block.indexOf('{')).trim()
    if (head.startsWith('@media') || head.startsWith('@supports')) {
      const inner = extractFromPages(block.slice(block.indexOf('{') + 1, block.lastIndexOf('}')), report)
      if (inner.length) kept.push(`${head} {\n${inner.join('\n\n')}\n}`)
      continue
    }
    if (head.startsWith('@keyframes')) kept.push(block)
  }
  if (report) report.dropped.push(...dropped)
  return kept
}

function extractTokenBlock(css, head) {
  const idx = css.indexOf(head)
  if (idx < 0) throw new Error(`未找到 ${head}`)
  const open = css.indexOf('{', idx)
  let depth = 0
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1
    else if (css[i] === '}') {
      depth -= 1
      if (depth === 0) return css.slice(idx, i + 1)
    }
  }
  throw new Error(`${head} 括号未闭合`)
}

const report = { dropped: [] }
const globalCss = readFile(path.join(ROOT, 'src/styles/global.css'))
const pagesCss = readFile(path.join(ROOT, 'src/styles/pages.css'))

/**
 * 页面骨架类：业务端只引 `@jiaotongbang/ds-vue/styles` 时也必须拿到。
 * 这几个类定义在 global.css 的「通用页面元素」段，前缀判定（组件前缀）抓不到它们，
 * 早先只留在演示站的 site.css 里，导致按 skill 生成的页面在业务端完全没有骨架样式。
 */
const SKELETON_CLASSES = new Set([
  'page',
  'page-title',
  'page-desc',
  'page-header-extra',
  'card',
  'section-head',
  'section-title',
  'section-desc',
  'section-footnote',
  /* 表格单元格的两行文字：副行是骨架级用法，业务端只引 ds-vue.css 也要有 */
  'ds-table-sub',
  /* 卡片头 / 弹窗头的页签条：自带通栏分割线并关掉页签下边框（防 2px 双线） */
  'tabs-bar',
  /* 纵向块容器：模块间距的唯一合法来源（AGENTS 红线 3 的配套原语） */
  'stack',
  'stack-tight',
  'stack-loose',
  /* 应用图标磁贴：渐变圆角方块 + 白图形（应用 / 产品 / 门户图标唯一画法） */
  'app-icon',
])
const SKELETON_KEYFRAMES = new Set(['page-in'])

function extractSkeleton(css) {  const kept = []
  for (const block of splitBlocks(css)) {
    const selector = selectorOf(block)
    if (selector) {
      const classes = classesOf(selector)
      if (classes.length && classes.every((c) => SKELETON_CLASSES.has(c) || STATE_RE.test(c))) kept.push(block)
      continue
    }
    const head = block.slice(0, block.indexOf('{')).trim()
    if (head.startsWith('@media') || head.startsWith('@supports')) {
      const inner = extractSkeleton(block.slice(block.indexOf('{') + 1, block.lastIndexOf('}')))
      if (inner.length) kept.push(`${head} {\n${inner.join('\n\n')}\n}`)
      continue
    }
    const km = /^@keyframes\s+([\w-]+)/.exec(head)
    if (km && SKELETON_KEYFRAMES.has(km[1])) kept.push(block)
  }
  return kept
}

const skeletonBlocks = extractSkeleton(globalCss)

const tokenBlocks = [extractTokenBlock(globalCss, ':root {'), extractTokenBlock(globalCss, ":root[data-theme='dark'] {")]

/**
 * 基础 reset（box-sizing / body 排版 / 表单控件字体继承 / 焦点环）。
 * 必须随组件库一起发布：单引 `@jiaotongbang/ds-vue/styles` 的业务端拿不到演示站的 global.css，
 * 缺这几条会出现「四周 8px 白边」「提示条高 62px」「表格行 65px」「按钮文字变 Arial」。
 * 源文件用 @reset:start / @reset:end 标记，改这里改 global.css 即可。
 */
function extractResetBlock(css) {
  const start = css.indexOf('/* @reset:start')
  const endMark = '/* @reset:end */'
  const end = css.indexOf(endMark)
  if (start < 0 || end < 0 || end < start) throw new Error('global.css 未找到 @reset:start / @reset:end 标记')
  return css.slice(css.indexOf('*/', start) + 2, end).trim()
}

const resetBlock = extractResetBlock(globalCss)
const usedKeyframes = new Set()
const pageBlocks = extractFromPages(pagesCss, report)
for (const block of pageBlocks) {
  for (const m of block.matchAll(/animation(?:-name)?:\s*([\w-]+)/g)) usedKeyframes.add(m[1])
}

const allKeyframes = collectKeyframes(pagesCss)
const neededKeyframes = [...usedKeyframes].filter((n) => allKeyframes.has(n))
const keyframeBlocks = [...allKeyframes]
  .filter((n) => neededKeyframes.includes(n))
  .map((n) => extractTokenBlock(pagesCss, `@keyframes ${n} {`))

const header = `/* ------------------------------------------------------------------
 * 交通帮中台组件 · Vue 版样式入口（自动生成，勿手改）
 * 生成脚本：scripts/build-vue-css.mjs
 * 来源：src/styles/global.css（语义变量）+ src/styles/pages.css（组件规则）
 * 改规范请改上面两个源文件后执行：npm run vue:css
 * ------------------------------------------------------------------ */
`

const out =
  [
    header,
    '/* ---------- 基础 reset（来源 src/styles/global.css 的 @reset 段；业务端不要重复写） ---------- */',
    resetBlock,
    ...tokenBlocks,
    '/* ---------- 页面骨架（来源 src/styles/global.css「通用页面元素」段；业务端只引本文件即可用） ---------- */',
    ...skeletonBlocks,
    ...keyframeBlocks,
    ...pageBlocks,
  ].join('\n\n') + '\n'
fs.mkdirSync(OUT_DIR, { recursive: true })
/* charts.css 是图表组件的骨架（.chart / .chart-host / .chart-empty），整份跟上，保证 Vue 侧尺寸口径一致 */
const chartsCss = readFile(path.join(ROOT, 'src/styles/charts.css'))
fs.writeFileSync(OUT_FILE, `${out}\n/* ---------- 图表骨架（来源 src/styles/charts.css） ---------- */\n${chartsCss}\n`, 'utf8')
const rel = path.relative(ROOT, OUT_FILE)
console.log(`已生成 ${rel}：${(out.length / 1024).toFixed(1)} KB`)
console.log(`保留组件规则块：${pageBlocks.length}，关键帧：${keyframeBlocks.length}`)

if (process.argv.includes('--report')) {
  console.log(`\n被排除、但选择器里带组件前缀的规则（${report.dropped.length}）——通常是有页面包装类的覆盖规则，确认不需要即可：`)
  for (const block of report.dropped.slice(0, 120)) console.log('  ' + block.split('{')[0].trim())
}

/* ------------------------------------------------------------------
 * 演示站样式：让 Vue 版规范页拿到与 React 站同一套「页面级」样式。
 * 拆成两份，职责不重叠：
 *   vue/src/styles/site.css   ← global.css 的外壳与页面通用件（顶栏 / 侧栏 / 内容区 / 页头 / 锚点…）
 *   vue/src/styles/pages.css  ← pages.css 里「不属于组件」的部分（页面演示块、文档表格、布局样例…）
 * 组件样式只在 ds-vue.css 里出现一次，演示站不重复定义。
 * ------------------------------------------------------------------ */
function extractNonOwned(css) {
  const kept = []
  for (const block of splitBlocks(css)) {
    const selector = selectorOf(block)
    if (selector) {
      if (!isOwnedSelector(selector)) kept.push(block)
      continue
    }
    const head = block.slice(0, block.indexOf('{')).trim()
    if (head.startsWith('@media') || head.startsWith('@supports')) {
      const inner = extractNonOwned(block.slice(block.indexOf('{') + 1, block.lastIndexOf('}')), false)
      if (inner.length) kept.push(`${head} {\n${inner.join('\n\n')}\n}`)
      continue
    }
    if (head.startsWith('@keyframes')) kept.push(block)
  }
  return kept
}

const DEMO_DIR = path.join(ROOT, 'vue/src/styles')
fs.mkdirSync(DEMO_DIR, { recursive: true })

const demoPages = [DEMO_DIR, extractNonOwned(pagesCss)]
const demoPageCss =
  `/* 自动生成，勿手改：node scripts/build-vue-css.mjs\n * 来源：src/styles/pages.css 的「非组件」部分（页面演示块 / 文档表格 / 布局样例）。\n */\n\n` +
  demoPages[1].join('\n\n') +
  '\n'
fs.writeFileSync(path.join(DEMO_DIR, 'pages.css'), demoPageCss, 'utf8')
console.log(`已生成 vue/src/styles/pages.css：${(demoPageCss.length / 1024).toFixed(1)} KB，规则块 ${demoPages[1].length}`)

/** global.css 的 token 段之后就是外壳与通用页面样式；演示站直接接手这一段 */
const shellStart = globalCss.indexOf('/* ================= 页面内的「暗色图表预览底」')
const shellCss =
  `/* 自动生成，勿手改：node scripts/build-vue-css.mjs\n * 来源：src/styles/global.css 中语义变量之后的外壳 / 页面通用样式。\n */\n\n` +
  globalCss.slice(shellStart)
fs.writeFileSync(path.join(DEMO_DIR, 'site.css'), shellCss, 'utf8')
console.log(`已生成 vue/src/styles/site.css：${(shellCss.length / 1024).toFixed(1)} KB`)
