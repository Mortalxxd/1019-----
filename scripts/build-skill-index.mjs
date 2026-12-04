#!/usr/bin/env node
/**
 * 生成 Agent Skill 用的组件知识库（总索引 + 每个组件一份 api.md）。
 *
 * 全部数据从源码解析，不做命名推断：
 *   - 导出清单：packages/ds-vue/src/index.ts
 *   - API：各 SFC 的 <script setup>（defineProps / withDefaults / defineEmits / defineSlots / defineModel / defineExpose）
 *   - 分类与演示页：vue/src/pages/*.vue 里真实的 import（哪个页面用了哪个组件 → 该页的分类）
 *   - 组合关系：SFC 模板里引用到的其它中台组件
 *
 * 手工维护的「反模式」段用标记包住，重生成时原样保留：
 *   <!-- MANUAL:START -->  …  <!-- MANUAL:END -->
 *
 * 产物：.github/skills/tb-ds-components/references/tb-ds/v1/{index.md, components/*.md}
 */
import fs from 'node:fs'
import path from 'node:path'
import { fingerprint, fingerprintLine, SOURCE_GROUPS } from './lib/skill-fingerprint.mjs'

const ROOT = process.cwd()
const INDEX_TS = path.join(ROOT, 'packages/ds-vue/src/index.ts')
const COMP_DIR = path.join(ROOT, 'packages/ds-vue/src/components')
const ICON_DIR = path.join(ROOT, 'packages/ds-vue/src/icons')
const PAGES_DIR = path.join(ROOT, 'vue/src/pages')
const NAV_TS = path.join(ROOT, 'vue/src/data/nav.ts')
const REGISTRY_TS = path.join(ROOT, 'vue/src/pages/registry.ts')
const OUT_DIR = path.join(ROOT, '.github/skills/tb-ds-components/references/tb-ds/v1')

const read = (p) => fs.readFileSync(p, 'utf8')
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase()

/* ---------------- 1. 组件清单（从文件系统取全量，再标导出状态） ---------------- */
const indexSrc = read(INDEX_TS)
const barrel = new Map()
for (const m of indexSrc.matchAll(/export\s*\{\s*default\s+as\s+(\w+)\s*\}\s*from\s*'([^']+)'/g)) {
  barrel.set(path.basename(m[2], '.vue'), { name: m[1], from: m[2] })
}

const sfcFiles = [
  ...fs.readdirSync(COMP_DIR).filter((f) => f.endsWith('.vue')).map((f) => path.join(COMP_DIR, f)),
  path.join(ICON_DIR, 'Icon.vue'),
]

/* ---------------- 3（前置）. 页面 → 分类 / 演示页 ---------------- */
const nav = read(NAV_TS)
const navSections = []
{
  let group = ''
  let section = ''
  for (const line of nav.split('\n')) {
    const g = line.match(/^ {4}label:\s*'([^']+)',\s*$/)
    if (g) group = g[1]
    const s = line.match(/^ {8}label:\s*'([^']+)',\s*$/)
    if (s) section = s[1]
    const c = line.match(/label:\s*'([^']+)',\s*en:\s*'([^']+)',\s*path:\s*'([^']+)'/)
    if (c) navSections.push({ zh: c[1], en: c[2], path: c[3], group, section: section || group })
  }
}

const regMap = new Map()
for (const m of read(REGISTRY_TS).matchAll(/'([^']+)':\s*(\w+Page),/g)) regMap.set(m[2], m[1])

const pageFiles = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith('.vue'))
const componentPages = new Map() // componentFileBase -> [{file, path, section, group}]
for (const file of pageFiles) {
  const src = read(path.join(PAGES_DIR, file))
  const names = new Set()
  for (const m of src.matchAll(/import\s+(\w+)\s+from\s+'@ds-vue\/(?:components|icons)\/([\w]+)\.vue'/g)) names.add(m[2])
  for (const m of src.matchAll(/import\s*\{([^}]+)\}\s*from\s*'@ds-vue'/g)) {
    for (const part of m[1].split(',')) {
      const n = part.trim()
      if (/^[A-Z]\w*$/.test(n)) names.add(n)
    }
  }
  const pagePath =
    navSections.find((n) => (regMap.get(file.replace('.vue', '')) ?? '') === n.path) ??
    navSections.find((n) => `${n.en.replace(/\s+/g, '')}Page` === file.replace('.vue', ''))
  for (const name of names) {
    if (!componentPages.has(name)) componentPages.set(name, [])
    componentPages.get(name).push({
      file,
      path: pagePath?.path ?? null,
      section: pagePath?.section ?? null,
      group: pagePath?.group ?? null,
    })
  }
}

/* 演示页与组件名不一致的，显式给出归属（依据 vue/src/data/nav.ts 的 en 字段与页面主题）。
   null = 没有自己的页（内部件或纯组合件）。 */
const PAGE_ALIAS = {
  Text: '/components/typography',
  Title: '/components/typography',
  Paragraph: '/components/typography',
  DataTable: '/components/table',
  DataPager: '/components/table',
  StatCard: '/components/data-card',
  Spinner: '/components/loading',
  ButtonGroup: '/components/button',
  CheckboxGroup: '/components/checkbox',
  RadioGroup: '/components/radio',
  FormItem: '/components/form',
  Row: '/components/grid',
  Col: '/components/grid',
  Sider: '/components/layout',
  BackTop: '/components/affix',
  StatusIcon: null,
  TreeNodes: null,
  OverlayShell: null,
  MessageViewport: null,
  NotificationViewport: null,
}

const components = sfcFiles.map((abs) => {
  const base = path.basename(abs, '.vue')
  const isIcon = base === 'Icon'
  const exp = barrel.get(isIcon ? 'Icon' : base) ?? null
  const pages = componentPages.get(base) ?? []
  const aliasPath = Object.prototype.hasOwnProperty.call(PAGE_ALIAS, base) ? PAGE_ALIAS[base] : undefined
  const aliasPage = aliasPath ? pages.find((p) => p.path === aliasPath) : null
  /* 命中顺序：显式归属 → 自己的页（组件名即路由尾段）→ 任何有路由的页 → 任何页 */
  const own = aliasPage ?? pages.find((p) => p.path && p.path === `/components/${kebab(base)}`)
  const first = own ?? pages.find((p) => p.path) ?? pages[0] ?? null
  const exportState = exp ? 'barrel' : pages.length ? 'deep-only' : 'internal'
  return {
    name: exp?.name ?? base,
    file: path.relative(ROOT, abs).replace(/\\/g, '/'),
    dir: isIcon ? 'icons' : 'components',
    slug: kebab(exp?.name ?? base),
    exportState,
    pages,
    section: exportState === 'internal' ? '（内部件）' : first?.section || '（无独立页）',
    group: first?.group ?? '',
    demoPath: aliasPath && !aliasPage ? aliasPath : first?.path ?? null,
  }
})

const fnExports = [...indexSrc.matchAll(/export\s*\{\s*([\w\s,]+)\s*\}\s*from\s*'([^']+)'/g)]
  .filter((m) => !/default as/.test(m[1]))
  .flatMap((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean))
const typeExports = [...indexSrc.matchAll(/export\s+type\s*\{([^}]+)\}/g)].flatMap((m) =>
  m[1].split(',').map((s) => s.trim()).filter(Boolean),
)

/* ---------------- 2. SFC 解析 ---------------- */
/** 取某个顶层标签的内容：按嵌套深度配对，不能非贪婪截断
    （`<template v-if>` 这类嵌套很常见，非贪婪会在第一个 `</template>` 就断掉，
    导致其后的插槽 / 子组件整体漏解析——Alert 的 `#actions` 就是这么丢的） */
function block(src, tag) {
  const opener = new RegExp(`<${tag}(?=[\\s>])[^>]*>`, 'i')
  const first = opener.exec(src)
  if (!first) return ''
  const start = first.index + first[0].length
  const scanner = new RegExp(`<${tag}(?=[\\s>])[^>]*>|</${tag}>`, 'gi')
  scanner.lastIndex = start
  let depth = 1
  let m
  while ((m = scanner.exec(src))) {
    depth += m[0].startsWith('</') ? -1 : 1
    if (depth === 0) return src.slice(start, m.index)
  }
  return src.slice(start)
}

/** 去掉 JS/TS 注释（保留行数，方便定位） */
function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .split(/\r?\n/)
    .map((line) => (line.trimStart().startsWith('//') ? '' : line))
    .join('\n')
}

function collectTypeBodies(script) {
  const map = new Map()
  for (const m of script.matchAll(/(?:export\s+)?interface\s+(\w+)[^{]*\{([\s\S]*?)\n\}/g)) map.set(m[1], m[2])
  for (const m of script.matchAll(/(?:export\s+)?type\s+(\w+)\s*=\s*\{([\s\S]*?)\n\}/g)) map.set(m[1], m[2])
  return map
}

/** 收集 `export type X = 'a' | 'b'` 这类联合类型（含跨行写法），用于把 props 里的别名展开成可选值 */
function collectUnionTypes(script) {
  const map = new Map()
  const lines = script.split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^\s*(?:export\s+)?type\s+(\w+)\s*=\s*(.*)$/)
    if (!m) continue
    let acc = m[2].trim()
    let j = i + 1
    while (j < lines.length && /^\s*\|/.test(lines[j])) {
      acc += ' ' + lines[j].trim()
      j++
    }
    const flat = acc.replace(/\s+/g, ' ').trim()
    if (flat && !flat.startsWith('{') && !flat.startsWith('(')) map.set(m[1], flat)
  }
  return map
}

/** 收集 `const X = { a: … }` 的键，用于展开 `keyof typeof X` */
function collectObjectKeys(script) {
  const map = new Map()
  for (const m of script.matchAll(/(?:const|let)\s+(\w+)\s*=\s*\{([\s\S]*?)\n\}/g)) {
    const keys = [...m[2].matchAll(/^\s{2,}(\w+)\s*:/gm)].map((x) => `'${x[1]}'`)
    if (keys.length) map.set(m[1], keys.join(' | '))
  }
  return map
}

function parsePropBody(body, defaults) {
  const out = []
  const normalized = body.includes('\n') ? body : body.replace(/[{}]/g, '').split(';').join('\n')
  for (const line of normalized.split('\n')) {
    const m = line.match(/^\s*(\w+)(\?)?\s*:\s*(.+?)\s*$/)
    /* 属性行允许是函数类型（rowKey?: (row) => string）；只排除方法签名与关键字 */
    if (!m || /^\s*\w+\(/.test(line)) continue
    const key = m[1]
    if (['if', 'for', 'return', 'const', 'let', 'function', 'else'].includes(key)) continue
    const def = defaults ? defaults.match(new RegExp(`(?:^|[\\s{,])${key}\\s*:\\s*([^,\\n]+)`)) : null
    const dv = def ? def[1].replace(/[}\s]+$/, '').trim() : null
    out.push({
      name: key,
      required: !m[2],
      type: m[3].replace(/[;,]?$/, '').replace(/\s+/g, ' '),
      default: dv || null,
    })
  }
  return out
}

/* 跨文件类型别名（如 ButtonVariant 在 buttonClass.ts 里），作为 prop 类型展开的兜底 */
const GLOBAL_UNIONS = new Map()
for (const file of fs.readdirSync(path.join(ROOT, 'packages/ds-vue/src/components')).filter((f) => f.endsWith('.ts'))) {
  const text = fs.readFileSync(path.join(ROOT, 'packages/ds-vue/src/components', file), 'utf8')
  for (const [key, value] of collectUnionTypes(text)) if (!GLOBAL_UNIONS.has(key)) GLOBAL_UNIONS.set(key, value)
}

function parseApi(src) {
  const rawScript = block(src, 'script')
  /* 先剥注释再解析：注释里写 `defineModel` / `v-model:open` 这类字样会被下面的正则当成代码抓走
     （实测踩过：一句解释性注释让 Modal 的 v-model 多出一个 `close`）。 */
  const script = stripComments(rawScript)
  const tpl = block(src, 'template')
  const types = collectTypeBodies(script)
  const resolve = (arg) => {
    const t = arg.trim()
    if (/^[A-Za-z_]\w*$/.test(t) && types.has(t)) return types.get(t)
    return t
  }

  let props = []
  const withDefaults = script.match(/withDefaults\(\s*defineProps<([\s\S]*?)>\s*\(\s*\)\s*,\s*(\{[\s\S]*?\})\s*,?\s*\)/)
  if (withDefaults) props = parsePropBody(resolve(withDefaults[1]), withDefaults[2])
  else {
    const generic = script.match(/defineProps<([\s\S]*?)>\s*\(\s*\)/)
    if (generic) props = parsePropBody(resolve(generic[1]), null)
    else {
      const obj = script.match(/defineProps\(\s*\{([\s\S]*?)\}\s*\)/)
      if (obj) props = parsePropBody(obj[1], null)
    }
  }
  props = props.filter((p) => p.name !== 'emit' && p.name !== 'props')

  /* 把 props 里的类型别名展开成真实可选值（TagTone → 'orange' | …；keyof typeof X → X 的键） */
  const unions = collectUnionTypes(script)
  const objectKeys = collectObjectKeys(script)
  const expand = (type, depth = 0) => {
    if (depth > 2) return type
    const bare = type.trim()
    const keyofMatch = bare.match(/^keyof\s+typeof\s+(\w+)$/)
    if (keyofMatch && objectKeys.has(keyofMatch[1])) return objectKeys.get(keyofMatch[1])
    if (/^[A-Za-z_]\w*$/.test(bare)) {
      const local = unions.get(bare) ?? GLOBAL_UNIONS.get(bare)
      if (local) return expand(local, depth + 1)
    }
    return bare
  }
  props = props.map((p) => ({ ...p, type: expand(p.type).replace(/^\|\s*/, '') }))

  const emits = (() => {
    const m = script.match(/defineEmits(?:<([\s\S]*?)>)?\(\s*(\[[\s\S]*?\])?\s*\)/)
    if (!m) return []
    const inner = m[1] || ''
    const arrayForm = m[2] || ''
    const names = new Set()
    /* 对象式：{ close: []; 'after-close': []; confirm: [] }
       只认「行首」或「{ / ; 之后」的 key，避免把元组里的参数名（[key: string, item: MenuItem]）当成事件 */
    for (const x of inner.matchAll(/^\s*['"]([\w:*-]+)['"]\s*[?:]?\s*:/gm)) names.add(x[1])
    for (const x of inner.matchAll(/^\s*([A-Za-z_]\w*)\s*[?:]?\s*:/gm)) names.add(x[1])
    for (const x of inner.matchAll(/[;{]\s*['"]([\w:*-]+)['"]\s*[?:]?\s*:/g)) names.add(x[1])
    for (const x of inner.matchAll(/[;{]\s*([A-Za-z_]\w*)\s*[?:]?\s*:/g)) names.add(x[1])
    /* 数组式：defineEmits(['a', 'b']) */
    for (const x of arrayForm.matchAll(/['"]([\w:*-]+)['"]/g)) names.add(x[1])
    return [...names]
  })()

  const slots = (() => {
    const named = [...tpl.matchAll(/<slot[^>]*name="([\w-]+)"/g)].map((x) => x[1])
    const typed = script.match(/defineSlots<([\s\S]*?)>\s*\(\s*\)/)
    const fromTypes = typed ? [...typed[1].matchAll(/(\w+)\s*[?]?\s*:/g)].map((x) => x[1]) : []
    const hasDefault = /<slot(?!\s[^>]*name=)[^>]*>/.test(tpl) || /<slot\s*\/>/.test(tpl)
    const set = new Set([...named, ...fromTypes])
    const list = [...set].filter((s) => s !== '()')
    if (hasDefault) list.unshift('default')
    return list
  })()

  const models = [...new Set([...script.matchAll(/defineModel[^(]*\(\s*['"]?(\w*)['"]?/g)].map((m) => m[1] || 'modelValue'))]
  const expose = (() => {
    const m = script.match(/defineExpose\(\s*\{([\s\S]*?)\}\s*\)/)
    return m ? [...m[1].matchAll(/(\w+)\s*[,:]/g)].map((x) => x[1]) : []
  })()
  const uses = [...new Set([...tpl.matchAll(/<([A-Z][\w]*)/g)].map((x) => x[1]))].filter(
    (n) => !['Teleport', 'Transition', 'Fragment', 'KeepAlive'].includes(n),
  )
  return { props, emits, slots, models, expose, uses, lines: src.split('\n').length }
}

const apiBySlug = new Map()
for (const c of components) {
  if (!fs.existsSync(path.join(ROOT, c.file))) {
    apiBySlug.set(c.slug, { props: [], emits: [], slots: [], models: [], expose: [], uses: [], lines: 0, missing: true })
    continue
  }
  apiBySlug.set(c.slug, parseApi(read(path.join(ROOT, c.file))))
}

/* ---------------- 4. 输出 ---------------- */
const indexHash = fingerprint(ROOT, SOURCE_GROUPS.index(ROOT))

const bySection = new Map()
const rows = []
for (const c of components) {
  const row = { ...c, api: apiBySlug.get(c.slug) }
  rows.push(row)
  if (row.exportState !== 'barrel') continue
  const key = row.section
  if (!bySection.has(key)) bySection.set(key, [])
  bySection.get(key).push(row)
}

const barrelRows = rows.filter((r) => r.exportState === 'barrel')
const deepOnlyRows = rows.filter((r) => r.exportState === 'deep-only')
const internalRows = rows.filter((r) => r.exportState === 'internal')

const SECTION_ORDER = ['通用', '布局', '数据展示', '数据输入', '导航', '反馈', '图表', '（无独立页）']
const totalProps = barrelRows.reduce((n, r) => n + r.api.props.length, 0)
const totalEmits = barrelRows.filter((r) => r.api.emits.length).length
const totalModels = barrelRows.filter((r) => r.api.models.length).length

const idx = []
idx.push('# 组件总索引（@jiaotongbang/ds-vue）')
idx.push('')
idx.push('> **本文件由 `scripts/build-skill-index.mjs` 生成，不要手改。**')
idx.push(`> 来源：\`packages/ds-vue/src/index.ts\` + 87 个 SFC + \`vue/src/data/nav.ts\` + \`vue/src/pages/registry.ts\`；由 \`npm run skills:build\` 生成`)
idx.push(fingerprintLine(indexHash))
idx.push(`> 规模：**${barrelRows.length}** 个组件从 barrel 导出（另有 ${deepOnlyRows.length} 个仅深路径可用、${internalRows.length} 个内部件）/ **${totalProps}** 个 props / **${totalEmits}** 个组件有 emits / **${totalModels}** 个组件有 v-model`)
idx.push('')
idx.push('## 0. 导入方式')
idx.push('')
idx.push('```ts')
idx.push("import { Button, DataTable, Input, Select } from '@jiaotongbang/ds-vue'")
idx.push("import type { DataColumn, SelectOption } from '@jiaotongbang/ds-vue'")
idx.push('// 样式在应用入口引一次：import \'@jiaotongbang/ds-vue/styles\'')
idx.push('```')
idx.push('')
idx.push('## 1. 通用约定（写代码前必读）')
idx.push('')
idx.push('1. **受控走 `v-model`**，不要传 `value` + `@change`。')
idx.push('2. **表格单元格用作用域插槽**：`#cell-<key>="{ row, index, value }"`，没有 `render` 函数。')
idx.push('3. **没有 `defineExpose`**：不要写 `ref.value.xxx()`，交互只能通过 props / v-model / emits。')
idx.push('4. 浮层类组件（Select / Dropdown / Tooltip / Popover / Date 系 / IconPicker / ColorPicker / AutoComplete / Image / Modal / Drawer）会 teleport 到 body，父级 `overflow: hidden` 裁不到它，但**父级 scoped 样式也管不到它**。')
idx.push('5. 图标只用 `<Icon name="…" />`，名字必须在图标注册表内（见 `icons.md`）。')
idx.push('')
idx.push('## 2. 分类总表')
idx.push('')
for (const section of SECTION_ORDER) {
  const list = bySection.get(section)
  if (!list?.length) continue
  idx.push(`### ${section}（${list.length}）`)
  idx.push('')
  idx.push('| 组件 | props | emits | v-model | 演示页 | 详情 |')
  idx.push('| --- | --- | --- | --- | --- | --- |')
  for (const r of list.sort((a, b) => a.name.localeCompare(b.name))) {
    idx.push(
      `| \`${r.name}\` | ${r.api.props.length} | ${r.api.emits.length ? r.api.emits.join(' ') : '—'} | ${
        r.api.models.length ? r.api.models.join(' ') : '—'
      } | ${r.demoPath ? '`' + r.demoPath + '`' : '—'} | [api](${r.slug}.md) |`,
    )
  }
  idx.push('')
}
idx.push('## 3. 有 SFC 但**没有**从 barrel 导出（用深路径才能引）')
idx.push('')
if (deepOnlyRows.length) {
  idx.push('| 组件 | 深路径导入 | 演示页 | 说明 |')
  idx.push('| --- | --- | --- | --- |')
  for (const r of deepOnlyRows) {
    idx.push(
      `| \`${r.name}\` | \`import ${r.name} from '@jiaotongbang/ds-vue/components/${path.basename(r.file, '.vue')}.vue'\` | ${
        r.demoPath ? '`' + r.demoPath + '`' : '—'
      } | barrel 未导出，\`import { ${r.name} }\` 会失败 |`,
    )
  }
} else {
  idx.push('（无）')
}
idx.push('')
idx.push('## 4. 内部件（组件之间借用，**页面不要直接用**）')
idx.push('')
if (internalRows.length) {
  idx.push('| 组件 | 源码 | 被谁用 |')
  idx.push('| --- | --- | --- |')
  for (const r of internalRows) {
    const usedBy = rows.filter((o) => o.api.uses.includes(r.name)).map((o) => '`' + o.name + '`')
    idx.push(`| \`${r.name}\` | \`${r.file}\` | ${usedBy.join(' ') || '—'} |`)
  }
} else {
  idx.push('（无）')
}
idx.push('')
idx.push('## 5. 函数与常量导出')
idx.push('')
idx.push('| 名称 | 用途提示 |')
idx.push('| --- | --- |')
const FN_HINT = {
  message: '全局轻提示，零配置（首次调用自动挂 host app）',
  notification: '通知提醒，带标题与操作',
  buttonClass: '给不能是 <button> 的元素复用按钮类名',
  validateForm: '表单整体校验（Form 没有实例方法 validate）',
  validateField: '单字段校验',
  initTabsIndicator: '必须在应用入口调用一次，否则 Tabs 指示条不动',
  chartPalette: '图表亮色主题色板',
  chartPaletteDark: '图表暗色主题色板',
  syncScrollEdges: '同步滚动边缘阴影',
  watchScrollEdges: '监听滚动边缘',
}
for (const fn of [...new Set(fnExports)]) idx.push(`| \`${fn}\` | ${FN_HINT[fn] ?? '—'} |`)
idx.push('')
idx.push('## 6. 类型导出')
idx.push('')
idx.push([...new Set(typeExports)].map((t) => '`' + t + '`').join('、'))
idx.push('')
idx.push('> 字段结构见 `types.md`（每个 interface / type 的字段名、类型、是否可选、说明）。写组件属性时先查那张表，不要靠猜。')
idx.push('')

fs.mkdirSync(path.join(OUT_DIR, 'components'), { recursive: true })
fs.writeFileSync(path.join(OUT_DIR, 'index.md'), idx.join('\n'), 'utf8')

/* ---- 类型字段总表 types.md ----
 * 起因：`BreadcrumbItem` / `DropdownItem` 这些类型以前只出现在「类型导出」名单里，
 * 没有字段结构，AI 只能猜（实测猜成 { label, to }，真实是 { label, href, clickable }，静默失效且 tsc 不报）。
 */
function stripJsDoc(line) {
  return line
    .replace(/^\s*\/\*\*\s?/, '')
    .replace(/\s*\*\/\s*$/, '')
    .replace(/^\s*\*\s?/, '')
    .trim()
}

function parseTypeMembers(body) {
  const out = []
  let doc = ''
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trimEnd()
    if (!line.trim()) {
      doc = ''
      continue
    }
    const docLine = /^\s*(\/\*\*|\*)/.test(line)
    if (docLine) {
      const text = stripJsDoc(line)
      if (text) doc = doc ? `${doc} ${text}` : text
      continue
    }
    const m = /^\s*(?:readonly\s+)?(\w+)(\?)?\s*:\s*(.+?)\s*;?\s*$/.exec(line)
    if (!m) {
      doc = ''
      continue
    }
    out.push({
      name: m[1],
      optional: Boolean(m[2]),
      type: m[3].replace(/[;,]\s*$/, '').replace(/\s+/g, ' '),
      doc: doc.replace(/\s+/g, ' ').trim(),
    })
    doc = ''
  }
  return out
}

const typeRegistry = new Map()
const typeSourceFiles = [
  ...fs.readdirSync(path.join(ROOT, 'packages/ds-vue/src/components')).map((f) => path.join(ROOT, 'packages/ds-vue/src/components', f)),
  path.join(ROOT, 'packages/ds-vue/src/index.ts'),
]
for (const file of typeSourceFiles) {
  if (!/\.(vue|ts)$/.test(file) || !fs.existsSync(file)) continue
  const text = fs.readFileSync(file, 'utf8')
  const src = file.endsWith('.vue') ? block(text, 'script') || text : text
  for (const [name, body] of collectTypeBodies(src)) {
    if (!typeRegistry.has(name)) typeRegistry.set(name, { file: path.relative(ROOT, file).replace(/\\/g, '/'), members: parseTypeMembers(body) })
  }
}
/* 联合类型也列出来（ButtonVariant 这类可选值是写代码时最常查的） */
function typeAliasesOf(text) {
  const map = new Map()
  const lines = text.split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^\s*(?:export\s+)?type\s+(\w+)\s*=\s*(.*)$/)
    if (!m) continue
    let acc = m[2].trim()
    let j = i + 1
    while (j < lines.length && /^\s*\|/.test(lines[j])) {
      acc += ' ' + lines[j].trim()
      j++
    }
    const flat = acc.replace(/\s+/g, ' ').trim()
    if (flat && !flat.startsWith('{') && !flat.startsWith('(') && !map.has(m[1])) map.set(m[1], flat)
  }
  return map
}
const unionRegistry = new Map()
for (const file of typeSourceFiles) {
  if (!/\.(vue|ts)$/.test(file) || !fs.existsSync(file)) continue
  const text = fs.readFileSync(file, 'utf8')
  const src = file.endsWith('.vue') ? block(text, 'script') || text : text
  for (const [name, value] of typeAliasesOf(src)) if (!unionRegistry.has(name)) unionRegistry.set(name, value)
}

const T = []
T.push('# 类型字段表（@jiaotongbang/ds-vue）')
T.push('')
T.push('> **本文件由 `scripts/build-skill-index.mjs` 生成，不要手改。**')
T.push(`> 来源：\`packages/ds-vue/src\`；由 \`npm run skills:build\` 生成`)
T.push('')
T.push('写组件属性（`columns` / `items` / `options` / `rules` …）前先查这张表。**没有的字段就是没有**，别猜。')
T.push('')
T.push(`## 1. 对象类型（${typeRegistry.size} 个）`)
T.push('')
for (const [name, { file, members }] of [...typeRegistry].sort((a, b) => a[0].localeCompare(b[0]))) {
  T.push(`### ${name}`)
  T.push('')
  T.push(`源码：\`${file}\``)
  T.push('')
  if (!members.length) {
    T.push('（未解析出字段，请查源码）')
    T.push('')
    continue
  }
  T.push('| 字段 | 必填 | 类型 | 说明 |')
  T.push('| --- | --- | --- | --- |')
  for (const m of members) T.push(`| \`${m.name}\` | ${m.optional ? '—' : '是'} | \`${m.type.replace(/\|/g, '\\|')}\` | ${m.doc || '—'} |`)
  T.push('')
}
T.push(`## 2. 联合类型（${unionRegistry.size} 个，可直接当可选值用）`)
T.push('')
T.push('| 类型 | 取值 |')
T.push('| --- | --- |')
for (const [name, value] of [...unionRegistry].sort((a, b) => a[0].localeCompare(b[0]))) T.push(`| \`${name}\` | ${value.replace(/\|/g, '\\|')} |`)
T.push('')
fs.writeFileSync(path.join(OUT_DIR, 'types.md'), T.join('\n'), 'utf8')

/* ---- 单组件 api.md ---- */
function manualSection(existing) {
  if (!existing) return null
  const m = /<!-- MANUAL:START -->([\s\S]*?)<!-- MANUAL:END -->/.exec(existing)
  if (!m) return null
  const body = m[1].trim()
  /* 早期占位（「（待补：…」）与 write 时被当成换行的畸形残片都算空，否则占位会一直传下去 */
  if (!body || /待补/.test(body)) return null
  return body
}

let written = 0
for (const r of rows) {
  const outFile = path.join(OUT_DIR, 'components', `${r.slug}.md`)
  const existing = fs.existsSync(outFile) ? read(outFile) : ''
  const manual = manualSection(existing)
  const L = []
  L.push(`# ${r.name}`)
  L.push('')
  if (r.exportState === 'barrel') {
    L.push(`- 导入：\`import { ${r.name} } from '@jiaotongbang/ds-vue'\``)
  } else if (r.exportState === 'deep-only') {
    L.push(`- 导入：\`import ${r.name} from '@jiaotongbang/ds-vue/components/${path.basename(r.file, '.vue')}.vue'\``)
    L.push(`- ⚠️ **barrel 未导出**：\`import { ${r.name} } from '@jiaotongbang/ds-vue'\` 会失败`)
  } else {
    L.push(`- ⚠️ **内部件**：不对外导出，只由其它组件引用，页面里不要直接用`)
  }
  L.push(`- 源码：\`${r.file}\`（${r.api.lines} 行）`)
  L.push(`- 分类：${r.section}${r.group && r.group !== '组件' && r.group !== r.section ? `（${r.group}）` : ''}`)
  L.push(`- 演示页：${r.demoPath ? '`' + r.demoPath + '`' : r.pages.length ? `仅在 ${r.pages.map((p) => '`' + p.path + '`').join('、')} 中出现` : '**没有任何演示页**'}`)
  L.push('')
  L.push('## Props')
  L.push('')
  if (r.api.props.length) {
    L.push('| 名 | 必填 | 类型 | 默认值 |')
    L.push('| --- | --- | --- | --- |')
    for (const p of r.api.props) {
      L.push(`| \`${p.name}\` | ${p.required ? '是' : '—'} | \`${p.type}\` | ${p.default ? '`' + p.default + '`' : '—'} |`)
    }
  } else {
    L.push('（无 props，只靠插槽）')
  }
  L.push('')
  L.push('## v-model')
  L.push('')
  L.push(r.api.models.length ? r.api.models.map((m) => `\`v-model${m === 'modelValue' ? '' : ':' + m}\``).join('、') : '（无）')
  L.push('')
  L.push('## Emits')
  L.push('')
  L.push(r.api.emits.length ? r.api.emits.map((e) => '`' + e + '`').join('、') : '（无）')
  L.push('')
  L.push('## Slots')
  L.push('')
  L.push(r.api.slots.length ? r.api.slots.map((s) => '`' + (s === 'default' ? '默认插槽' : '#' + s) + '`').join('、') : '（无具名插槽）')
  L.push('')
  L.push('## Expose')
  L.push('')
  L.push(r.api.expose.length ? r.api.expose.map((e) => '`' + e + '`').join('、') : '**无**（本库所有组件都不暴露 ref 方法）')
  L.push('')
  if (r.api.uses.length) {
    L.push('## 内部组合')
    L.push('')
    L.push('模板里用到的其它中台组件：' + r.api.uses.map((u) => '`' + u + '`').join('、'))
    L.push('')
  }
  L.push('## 反模式')
  L.push('')
  L.push('<!-- MANUAL:START -->')
  L.push(
    manual?.trim()
      ? manual.trim()
      : `通用陷阱（不要用 ref 方法、浮层会被 teleport、写死颜色字号会被校验拦）见 [anti-patterns.md](../anti-patterns.md) 里本组件那一组；本组件专属的误用对照写在这两行标记之间。`,
  )
  L.push('<!-- MANUAL:END -->')
  L.push('')
  fs.writeFileSync(outFile, L.join('\n'), 'utf8')
  written++
}

const noPage = rows.filter((r) => r.pages.length === 0).map((r) => r.name)
const allProps = rows.reduce((n, r) => n + r.api.props.length, 0)
console.log(
  `✓ index.md + ${written} 个 api.md：barrel 导出 ${barrelRows.length} 个（${totalProps} props）/ 全部 ${rows.length} 个 SFC（${allProps} props）`,
)
console.log(`  无任何演示页：${noPage.length ? noPage.join(', ') : '无'}`)
