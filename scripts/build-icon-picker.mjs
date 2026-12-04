/**
 * 生成「中台图标选择器」单文件 HTML。
 *
 * 数据源与 <Icon name="..." /> 完全一致：
 * - 图标清单：scripts/tabler-icons.config.mjs（LIBRARY / ALIASES / CATEGORIES）
 * - 图形：node_modules/@tabler/icons（MIT）的 outline / filled SVG
 * - 颜色 / 字号 / 圆角 / 阴影：src/styles/global.css 的 :root 与暗色段原样注入
 *
 * 用法：npm run icons:picker
 * 产物：根目录 中台图标选择器.html（双击即可用，不需要 dev server）
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LIBRARY, ALIASES, CATEGORIES } from './tabler-icons.config.mjs'
import { outlineDir, readIcon } from './icon-source.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const output = resolve(root, '中台图标选择器.html')

if (!existsSync(outlineDir)) {
  console.error('找不到 @tabler/icons，请先 npm install')
  process.exit(1)
}

/** 图形读取与 build-tabler-icons.mjs 共用 scripts/icon-source.mjs（本地自绘优先） */
const readGraphic = (name, variant) => readIcon(name, variant, { warn: () => {} })?.node ?? null

const aliasesByTarget = new Map()
for (const [from, to] of Object.entries(ALIASES)) {
  // 历史 camelCase 名与 Tabler 原名相同的，属于恒等映射，不必写进导出数据
  if (from === to) continue
  if (!aliasesByTarget.has(to)) aliasesByTarget.set(to, [])
  aliasesByTarget.get(to).push(from)
}

const icons = []
const missing = []
for (const [name, zh, cat, keywords] of LIBRARY) {
  const outline = readGraphic(name, 'outline')
  if (!outline) {
    missing.push(name)
    continue
  }
  icons.push({
    n: name,
    z: zh,
    c: cat,
    k: keywords ? keywords.split(/\s+/).filter(Boolean) : [],
    a: aliasesByTarget.get(name) ?? [],
    o: outline,
    f: readGraphic(name, 'filled'),
  })
}
if (missing.length) {
  console.error(`以下图标在 @tabler/icons 中不存在（${missing.length}）：\n${missing.join('\n')}`)
  process.exit(1)
}

/** 取某个已知图标的绘制节点，用于工具界面自用的小图标 */
const byName = new Map(icons.map((icon) => [icon.n, icon]))
function glyph(name, size, extra = '') {
  const icon = byName.get(name)
  if (!icon) return ''
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${icon.o}</svg>`
}

/** 从 global.css 里原样取出某个选择器的声明块，保证颜色/字号/圆角/阴影与规范同步 */
const globalCss = readFileSync(resolve(root, 'src/styles/global.css'), 'utf8')
function declarationBlock(selector) {
  const start = globalCss.indexOf(selector)
  if (start < 0) throw new Error(`global.css 中找不到 ${selector}`)
  const open = globalCss.indexOf('{', start)
  let depth = 0
  for (let i = open; i < globalCss.length; i += 1) {
    if (globalCss[i] === '{') depth += 1
    else if (globalCss[i] === '}') {
      depth -= 1
      if (depth === 0) return globalCss.slice(open + 1, i).trim()
    }
  }
  throw new Error(`global.css 中 ${selector} 的括号不匹配`)
}

const tokens = [
  ':root {',
  declarationBlock(':root {'),
  '}',
  '',
  ":root[data-theme='dark'] {",
  declarationBlock(":root[data-theme='dark']"),
  '}',
  '',
].join('\n')

const pickerCss = readFileSync(resolve(root, 'scripts/icon-picker/picker.css'), 'utf8')
const pickerJs = readFileSync(resolve(root, 'scripts/icon-picker/picker.js'), 'utf8')

const json = (value) => JSON.stringify(value).replace(/</g, '\\u003c')

const builtAt = new Date()
const time = `${builtAt.getFullYear()}-${String(builtAt.getMonth() + 1).padStart(2, '0')}-${String(
  builtAt.getDate(),
).padStart(2, '0')} ${String(builtAt.getHours()).padStart(2, '0')}:${String(builtAt.getMinutes()).padStart(2, '0')}`

const sizes = [16, 20, 24, 32, 40]
  .map(
    (size) =>
      `<button type="button" data-size="${size}" aria-pressed="${size === 24}">${size}</button>`,
  )
  .join('')

const html = `<!doctype html>
<html lang="zh-CN" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>交通帮中台 · 图标选择器</title>
<style>
${tokens}${pickerCss}
</style>
</head>
<body>
<div class="pk-shell">
  <header class="pk-top">
    <span class="pk-logo">${glyph('layout-grid', 22)}交通帮中台</span>
    <span class="pk-top-sep"></span>
    <span class="pk-top-title">图标选择器</span>
    <span class="pk-top-meta" id="meta"></span>
    <button type="button" class="pk-top-btn" id="theme">${glyph('palette', 14)}切换主题</button>
  </header>

  <div class="pk-toolbar">
    <div class="pk-row">
      <label class="pk-search">
        ${glyph('search', 16)}
        <input id="search" type="search" autocomplete="off" placeholder="搜索中文名 / 英文名 / 关键词">
      </label>
      <span class="pk-field">变体
        <span class="pk-segment">
          <button type="button" data-variant="outline" aria-pressed="true">线性</button>
          <button type="button" data-variant="filled" aria-pressed="false">实心</button>
        </span>
      </span>
      <span class="pk-field">尺寸
        <span class="pk-segment">${sizes}</span>
      </span>
      <button type="button" class="pk-switch" id="picked-only" aria-pressed="false">只看已选</button>
    </div>
    <div class="pk-row pk-row-chips">
      <div class="pk-chips" id="chips"></div>
      <span class="pk-count" id="count"></span>
    </div>
  </div>

  <div class="pk-scroll">
    <div class="pk-grid" id="grid"></div>
    <div class="pk-empty" id="empty" hidden>
      ${glyph('search', 40)}
      <span>没有匹配的图标，换个关键词或清空筛选条件。</span>
    </div>
  </div>

  <div class="pk-dock">
    <div class="pk-dock-head">
      <strong>已选</strong>
      <span id="picked-count">0 / ${icons.length}</span>
    </div>
    <div class="pk-picked" id="picked"></div>
    <div class="pk-actions">
      <button type="button" class="pk-btn" id="copy-names" data-needs-pick>${glyph('copy', 14)}复制名称</button>
      <button type="button" class="pk-btn" id="copy-component" data-needs-pick>${glyph('copy', 14)}复制组件</button>
      <button type="button" class="pk-btn" id="copy-svg" data-needs-pick>${glyph('copy', 14)}复制 SVG</button>
      <button type="button" class="pk-btn" id="copy-json" data-needs-pick>${glyph('copy', 14)}复制 JSON</button>
      <button type="button" class="pk-btn is-primary" id="export-json" data-needs-pick>${glyph('download', 14)}导出 JSON</button>
      <button type="button" class="pk-btn is-ghost" id="clear" data-needs-pick>${glyph('trash', 14)}清空</button>
    </div>
  </div>
</div>

<div class="pk-toast" id="toast" role="status" aria-live="polite"></div>

<script>
var ICON_DATA = ${json(icons)};
var ICON_CATEGORIES = ${json(CATEGORIES)};
var BUILD_META = ${json({ time })};
${pickerJs}
</script>
</body>
</html>
`

writeFileSync(output, html, 'utf8')

const filledCount = icons.filter((icon) => icon.f).length
console.log(`已生成 ${output}`)
console.log(`图标 ${icons.length} 个（含实心变体 ${filledCount} 个），分类 ${CATEGORIES.length} 个，别名 ${Object.keys(ALIASES).length} 个`)
console.log(`文件大小 ${(readFileSync(output).length / 1024).toFixed(1)} KB`)
