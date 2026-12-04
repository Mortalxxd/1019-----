#!/usr/bin/env node
/**
 * 页面结构清点（IA inventory）
 *
 * 用途：还原 / 迁移一个已有界面之前，先把「原界面到底有哪些东西」机械地清出来，
 * 产出可对照、可校验的清单。解决的是「凭印象写页面 → 入口合并 / 整页漏做 / 按钮少一半」。
 *
 *   node scripts/page-inventory.mjs --src <原型或业务端目录> [--out <清单.json>] [--nav <导航文件>]
 *
 * 输出：
 *   <out>.json  给 `npm run skills:check-page -- --against` 用
 *   <out>.md    给人看（含范围声明表，✗ 必须写理由并拿到用户确认）
 *
 * 抽取的是**结构事实**（标题 / 页签 / 按钮文案 / 表格列数 / 分页 / 弹层 / 控件数 / 交互函数），
 * 不猜业务语义。外壳层（顶栏一级目录、侧栏分组）靠文件名启发式找，标注「候选」待确认。
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()

const args = { src: '', out: '', nav: [], quiet: false, route: '' }
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i]
  if (a === '--src') args.src = process.argv[++i]
  else if (a === '--out') args.out = process.argv[++i]
  else if (a === '--nav') args.nav.push(process.argv[++i])
  else if (a === '--route') args.route = process.argv[++i]
  else if (a === '--quiet') args.quiet = true
  else if (!a.startsWith('--') && !args.src) args.src = a
}
const navExtras = args.nav.filter(Boolean)

if (!args.src) {
  console.error('用法：node scripts/page-inventory.mjs --src <原型目录> [--out <清单.json>] [--nav <导航文件>]')
  process.exit(1)
}

const SRC = path.resolve(ROOT, args.src)
if (!fs.existsSync(SRC)) {
  console.error(`✗ 源目录不存在：${SRC}`)
  process.exit(1)
}
const OUT_JSON = path.resolve(ROOT, args.out || '.page-inventory/inventory.json')
const OUT_MD = OUT_JSON.replace(/\.json$/i, '.md')

/* `@/` 指向项目 src 根，不是 --src 给的那个子目录（给子目录时 @/ 解析会错位） */
function findSrcRoot(dir) {
  let cur = dir
  while (cur && path.dirname(cur) !== cur) {
    if (path.basename(cur) === 'src') return cur
    cur = path.dirname(cur)
  }
  return dir
}
const SRC_ROOT = findSrcRoot(SRC)

const read = (p) => fs.readFileSync(p, 'utf8')
const CJK = /[\u4e00-\u9fa5]/

const SKIP_DIR = /(^|[\\/])(node_modules|dist|\.git|\.pnpm|coverage|public)([\\/]|$)/i

function walk(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name)
    if (SKIP_DIR.test(full)) continue
    if (ent.isDirectory()) walk(full, acc)
    else if (/\.(vue|tsx?|jsx?)$/.test(ent.name)) acc.push(full)
  }
  return acc
}

/** 去标签 / 去插值 / 去实体，压成一行 */
function cleanText(s) {
  return String(s)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\{\{[\s\S]*?\}\}/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const labelOk = (s) => {
  const t = cleanText(s)
  return t.length >= 2 && t.length <= 16 && CJK.test(t)
}

function templateOf(source) {
  const m = source.match(/<template>([\s\S]*)<\/template>/)
  return m ? m[1] : source
}

/** 标题类元素：文案可能是静态的，也可能藏在 {{ cond ? x : '字面量' }} 里 */
function headingOf(tpl, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'g')
  const out = []
  for (const m of tpl.matchAll(re)) {
    const raw = m[1]
    const direct = cleanText(raw)
    if (direct) {
      out.push(direct)
      continue
    }
    // 动态标题：取插值里最后一串中文字面量（`a ? b : '标题'` 通常把默认值放最后）
    const lits = [...raw.matchAll(/'([^']*[\u4e00-\u9fa5][^']*)'/g)].map((x) => x[1].trim())
    if (lits.length) out.push(lits[lits.length - 1])
  }
  return out
}

function buttonsOf(source) {
  const out = new Set()
  for (const re of [
    /<el-button\b[^>]*>([\s\S]*?)<\/el-button>/g,
    /<Button\b[^>]*>([\s\S]*?)<\/Button>/g,
    /<button\b[^>]*>([\s\S]*?)<\/button>/g,
  ]) {
    for (const m of source.matchAll(re)) {
      const t = cleanText(m[1])
      if (labelOk(t)) out.add(t)
    }
  }
  return [...out]
}

function tabsOf(source) {
  const out = new Set()
  // 页签数组：{ key: 'x', label: '…' }
  for (const m of source.matchAll(/\{\s*key:\s*'([\w-]+)'\s*,\s*label:\s*'([^']+)'/g)) {
    if (CJK.test(m[2])) out.add(cleanText(m[2]))
  }
  // 手写页签：@click="switchTab('x')">标签<
  for (const m of source.matchAll(
    /@click="switchTab\('([\w-]+)'\)"[^>]*>\s*([^<]*)/g,
  )) {
    const t = cleanText(m[2])
    if (labelOk(t)) out.add(t)
  }
  /* 业务端常见第三种写法：`const MANAGE_TABS = [{ id, name }, …]` + `<button v-for>` 渲染。
     形状千变（id/name、value/text…），所以按「变量名像 TABS 的数组」抓，取数组里所有中文字面量。 */
  for (const m of source.matchAll(/const\s+(\w*tabs?)\s*(?::[^=]+)?=\s*\[([\s\S]*?)\n\]/gi)) {
    for (const s of m[2].matchAll(/'([^']*[\u4e00-\u9fa5][^']*)'/g)) {
      const t = cleanText(s[1])
      if (t && t.length <= 16) out.add(t)
    }
  }
  /* 硬编码页签：`<button @click="tab = 'test'">部署测试</button>`（原型 ReleasePanel 就是这种，
     完全没有数组可抓）。只认「点击把某个状态变量赋成字符串字面量」的按钮。 */
  for (const m of source.matchAll(
    /<button\b[^>]*(?:@click|v-on:click)="[\w.$]+\s*=\s*'[^']+'"[^>]*>([\s\S]*?)<\/button>/g,
  )) {
    const t = cleanText(m[1].replace(/\{\{[\s\S]*?\}\}/g, ' '))
    if (labelOk(t)) out.add(t)
  }
  return [...out]
}

function tablesOf(source) {
  const tables = []
  // 注意 `<el-table\b` 会连 `<el-table-column` 一起匹配（- 是非单词字符，边界成立），必须排除
  const blocks = source.split(/<el-table(?![-\w])/)
  for (let i = 1; i < blocks.length; i++) {
    const body = blocks[i].split(/<\/el-table>/)[0]
    tables.push({ kind: 'el-table', columns: (body.match(/<el-table-column\b/g) || []).length })
  }
  // ds-vue：<DataTable :columns="…"> 只记个数，列数由模板无从得知（读 columns 数组长度）
  for (const m of source.matchAll(/<DataTable\b([^>]*)>/g)) {
    const attr = m[1]
    const inline = attr.match(/:columns="\[([\s\S]*?)\]"/)
    const ref = attr.match(/:columns="(\w+)"/)
    let columns = inline ? (inline[1].match(/\{/g) || []).length : 0
    if (!columns && ref) {
      const arr = source.match(new RegExp(`const\\s+${ref[1]}\\s*:\\s*DataColumn\\[\\]\\s*=\\s*\\[([\\s\\S]*?)\\n\\]`))
      if (arr) columns = (arr[1].match(/\{\s*key:/g) || []).length
    }
    tables.push({ kind: 'DataTable', columns })
  }
  /* 原生 <table>：业务端弹层里大量手写表格，漏了会把「有表格」判成「没表格」 */
  for (const m of source.matchAll(/<table\b([^>]*)>([\s\S]*?)<\/table>/g)) {
    const body = m[2]
    const columns = (body.match(/<th\b/g) || []).length
    tables.push({ kind: 'table', columns })
  }
  return tables
}

function paginationOf(source) {
  const dsPager = /<Pagination\b|:pager\b|pager=/.test(source)
  const elPager = /<el-pagination\b/.test(source)
  if (!dsPager && !elPager) return { has: false, pageSizes: [] }
  const sizes = source.match(/page[-_]?sizes"?\s*[:=]\s*"?\[([^\]]+)\]/i) || source.match(/pageSizeOptions\s*=\s*\[([^\]]+)\]/)
  const list = sizes ? sizes[1].split(',').map((x) => Number(x.trim())).filter(Boolean) : []
  return { has: true, pageSizes: list }
}

const CONTROL_RE = {
  input: /<el-input\b|<Input\b/g,
  select: /<el-select\b|<Select\b/g,
  date: /<el-date-picker\b|<DatePicker\b|<DateRangePicker\b|<TimePicker\b/g,
  switch: /<el-switch\b|<Switch\b/g,
  checkbox: /<el-checkbox\b|<Checkbox\b/g,
  radio: /<el-radio\b|<Radio\b/g,
  upload: /<el-upload\b|<Upload\b/g,
}

function analyze(source, file) {
  const tpl = templateOf(source)
  const h1 = headingOf(tpl, 'h1')
  const h2 = headingOf(tpl, 'h2')
  const overlays = {
    dialog: (source.match(/<el-dialog\b|<Modal\b/g) || []).length,
    drawer: (source.match(/<el-drawer\b|<Drawer\b/g) || []).length,
    popover: (source.match(/<el-popover\b|<Popover\b|<Dropdown\b/g) || []).length,
  }
  const controls = {}
  for (const [k, re] of Object.entries(CONTROL_RE)) {
    const n = (tpl.match(re) || []).length
    if (n) controls[k] = n
  }
  const fns = [...source.matchAll(/(?:^|\n)\s*(?:async\s+)?function\s+(\w+)/g)].map((m) => m[1])
  /* 重复渲染块：宫格 / 列表 / 卡片组。原型里「我的 / 全员」这类分区只能从这里看出来 */
  const repeats = []
  for (const m of tpl.matchAll(/<(\w[\w-]*)([^>]*\bv-for\b[^>]*)>/g)) {
    const cls = (m[2].match(/class="([^"]*)"/) || [])[1] || ''
    const kind = /grid/i.test(cls) ? 'grid' : /list|catalog|feed/i.test(cls) ? 'list' : 'repeat'
    repeats.push({ kind, class: cls.split(/\s+/)[0] || '' })
  }
  /* 宫格容器常常写在父级（子项才带 v-for），单独数一遍 */
  const gridContainers = (tpl.match(/class="[^"]*\b(grid|cards|-grid\b)[^"]*"/g) || []).length
  const listContainers = (tpl.match(/class="[^"]*\b(list|feed|timeline)[^"]*"/g) || []).length
  return {
    file: path.relative(SRC, file).replace(/\\/g, '/'),
    isShell: /(shell|layout|nav|routes?|header|menu)/i.test(path.basename(file)),
    inPagesDir: /[\\/]pages[\\/]/i.test(file),
    title: h1[0] || path.basename(file, '.vue'),
    sections: h2,
    tabs: tabsOf(source),
    buttons: buttonsOf(source),
    /* 表格列数要读 script 里的 columns 数组，只给模板拿不到列数 */
    tables: tablesOf(source),
    steps: (tpl.match(/<Steps\b|<el-steps\b/g) || []).length,
    repeats,
    layouts: { gridContainers, listContainers },
    pagination: paginationOf(source),
    overlays,
    controls,
    functions: fns,
    states: {
      loading: /v-loading|:loading|<Skeleton|<Spinner/.test(source),
      empty: /empty-text|#empty|<Empty/.test(source),
      error: /error|Alert/.test(source),
      forbidden: /403|无权限|Forbidden/.test(source),
    },
    hasDetail: /detail|Detail/.test(source),
  }
}

/* ---------- 路由映射：把「一个路由 = 一页」和「同一文件挂多个路由」都抽出来 ----------
   业务端把 routes 写在 `views/<模块>/routes.ts`：父级 `path` + children 里
   `component: () => import(...)` + `meta.title`。同一文件被多条路由引用是常态
   （应用管理 / 应用设计共用 AppCatalog.vue），只看文件会把两个入口算成一页。 */
function resolveModulePath(spec, fromFile) {
  if (spec.startsWith('@/')) return path.resolve(SRC_ROOT, spec.slice(2))
  if (spec.startsWith('.')) return path.resolve(path.dirname(fromFile), spec)
  return path.resolve(SRC, spec)
}

function routeIndex(files) {
  const byFile = new Map()
  const all = []
  for (const f of files) {
    const base = path.basename(f)
    const inRouterDir = /[\\/]router[\\/]/i.test(f)
    if (!inRouterDir && !/routes?[\w.-]*\.ts$/i.test(base)) continue
    const src = read(f)
    for (const m of src.matchAll(/component:\s*(?:\(\)\s*=>\s*)?import\(\s*['"]([^'"]+)['"]\s*\)/g)) {
      const before = src.slice(0, m.index)
      const paths = [...before.matchAll(/(?:^|\s)path:\s*'([^']*)'/g)].map((x) => x[1])
      const after = src.slice(m.index, m.index + 500)
      const title = (after.match(/title:\s*'([^']*)'/) || [])[1] || ''
      const parent = paths.length >= 2 ? paths[paths.length - 2] : ''
      const child = paths.length >= 1 ? paths[paths.length - 1] : ''
      const full = ((parent.replace(/\/+$/, '') + '/' + child).replace(/\/{2,}/g, '/').replace(/\/$/, '') || '/') || '/'
      const abs = resolveModulePath(m[1], f)
      const entry = { path: full, title, router: path.relative(SRC, f).replace(/\\/g, '/') }
      if (!byFile.has(abs)) byFile.set(abs, [])
      byFile.get(abs).push(entry)
      all.push({ ...entry, file: path.relative(SRC, abs).replace(/\\/g, '/') })
    }
  }
  for (const list of byFile.values()) list.sort((a, b) => a.path.localeCompare(b.path))
  const seen = new Set()
  const deduped = all.filter((r) => {
    const k = `${r.path}|${r.file}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
  return { byFile, all: deduped }
}

/** 本地组件引用图：谁 import 了谁（用来分清「页面」和「页面里的弹层」） */
function importGraph(files) {
  const importedBy = new Map()
  for (const f of files) {
    if (!/\.(vue|tsx?)$/.test(f)) continue
    const src = read(f)
    for (const m of src.matchAll(/from\s*['"](\.{1,2}\/[^'"]+|@\/[^'"]+)\.vue['"]/g)) {
      const abs = resolveModulePath(m[1] + '.vue', f)
      if (!importedBy.has(abs)) importedBy.set(abs, new Set())
      importedBy.get(abs).add(f)
    }
  }
  return importedBy
}

/* 弹层类组件：文件名像弹窗 / 抽屉，且被别的页面 import 过 */
const OVERLAY_NAME_RE = /(Dialog|Drawer|Modal|Popover|Panel|Sheet)/i

/** 共享常量里的页签 / 枚举：业务端常把 `MANAGE_TABS` 放在 `constants.ts`，
    组件只 `import { MANAGE_TABS }`，光扫组件文件会得到「0 个页签」。 */
function constantsIndex(files) {
  const pool = new Map()
  for (const f of files) {
    if (!/\.ts$/.test(f) || /\.d\.ts$/.test(f)) continue
    const src = read(f)
    for (const m of src.matchAll(/export\s+const\s+(\w*tabs?)\s*(?::[^=]+)?=\s*\[([\s\S]*?)\n\]/gi)) {
      const labels = [...m[2].matchAll(/'([^']*[\u4e00-\u9fa5][^']*)'/g)]
        .map((x) => cleanText(x[1]))
        .filter((t) => t && t.length <= 16)
      if (labels.length > 1) pool.set(m[1], labels)
    }
  }
  return pool
}

/** 把组件 `import` 进来的 TABS 常量并进 tabs */
function mergeImportedTabs(page, abs, pool) {
  if (!pool.size) return
  const src = read(abs)
  const names = [...src.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]+['"]/g)]
    .flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+as\s+/).pop()))
    .filter((n) => /TABS?$/i.test(n))
  const extra = names.flatMap((n) => pool.get(n) || [])
  if (extra.length) page.tabs = [...new Set([...page.tabs, ...extra])]
}

/** 外壳层候选：文件名像 shell / layout / nav / routes / header，或文件里有 nav 数组；--nav 给的强制算 */function shellCandidates(files, forced = []) {
  const picked = new Set(forced)
  for (const f of files) {
    const base = path.basename(f)
    if (!/(shell|layout|nav|routes?|header|menu)/i.test(base)) continue
    if (/\.(d\.ts)$/.test(base)) continue
    picked.add(f)
  }
  return [...picked]
}

function shellOf(files, forced = []) {
  const candidates = shellCandidates(files, forced)
  const titles = new Set()
  const routes = new Set()
  const navGroups = []
  for (const f of candidates) {
    const src = read(f)
    const rel = path.relative(SRC, f).replace(/\\/g, '/')
    /* 导航结构：items: [...] 之前最近的 title 是分组名，方括号内每个 title 是子项。
       直接扫 title 字面量会把子项误判成分组，所以按 items 定位。 */
    for (const m of src.matchAll(/items:\s*\[/g)) {
      const before = src.slice(Math.max(0, m.index - 400), m.index)
      const gt = [...before.matchAll(/title:\s*'([^']{2,16})'/g)].pop()
      const start = m.index + m[0].length - 1
      let depth = 0
      let end = start
      for (let i = start; i < src.length; i++) {
        if (src[i] === '[') depth++
        else if (src[i] === ']') {
          depth--
          if (depth === 0) {
            end = i
            break
          }
        }
      }
      const body = src.slice(start, end)
      const groupTitle = gt && CJK.test(gt[1]) ? gt[1] : ''
      const items = [...body.matchAll(/title:\s*'([^']{2,16})'/g)].map((x) => x[1]).filter((t) => CJK.test(t))
      if (groupTitle || items.length) navGroups.push({ file: rel, group: groupTitle, items })
    }
    for (const m of src.matchAll(/(?:title|label):\s*'([^']{2,16})'/g)) {
      if (CJK.test(m[1])) titles.add(m[1])
    }
    for (const m of src.matchAll(/path:\s*[`'"]([^`'"]+)[`'"]/g)) {
      const norm = m[1].replace(/\$\{[^}]*\}/g, '')
      routes.add(norm.startsWith('/') ? norm : '/' + norm.replace(/^\/+/, ''))
    }
    for (const m of src.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)) {
      const t = cleanText(m[1])
      if (labelOk(t)) titles.add(t)
    }
  }
  return {
    candidates: candidates.map((f) => path.relative(SRC, f).replace(/\\/g, '/')),
    navGroups,
    titles: [...titles],
    routes: [...routes].filter((r) => r !== '/').sort(),
  }
}

const files = walk(SRC)
/* --nav 指向的路由 / 常量文件也算外壳证据（顶栏一级目录常常写在 router 或 constants 里） */
for (const extra of navExtras) {
  const p = path.resolve(ROOT, extra)
  if (!fs.existsSync(p)) {
    console.warn(`⚠ --nav 路径不存在，跳过：${extra}`)
    continue
  }
  if (fs.statSync(p).isDirectory()) files.push(...walk(p))
  else files.push(p)
}
/* 去重：--src 已经覆盖的目录再被 --nav 指一次，会把同一条路由算两遍 */
const uniqueFiles = [...new Set(files)]
const vueFiles = uniqueFiles.filter((f) => f.endsWith('.vue') && f.startsWith(SRC))
const analyzed = vueFiles.map((f) => analyze(read(f), f))
const routes = routeIndex(uniqueFiles)
const importedBy = importGraph(vueFiles)
const constPool = constantsIndex(uniqueFiles)
for (const p of analyzed) mergeImportedTabs(p, path.join(SRC, p.file), constPool)

/* 分类：页面 / 弹层（被页面 import 的 Dialog·Drawer）/ 组件（其余被引用的）
   业务端的 `views/workspace` 下有 51 个"看着像页面"的 .vue，其实大半是页面里的弹层与面板；
   全算成页面会让清点表失真，也会让人误判工作量。 */
const OVERLAYS = []
const COMPONENTS = []
const pages = []
for (const p of analyzed) {
  const abs = path.join(SRC, p.file)
  const parents = [...(importedBy.get(abs) || [])]
  const isChild = parents.length > 0
  const isOverlay = isChild && OVERLAY_NAME_RE.test(path.basename(p.file, '.vue'))
  const inPagesDir = /[\\/]pages[\\/]/i.test(abs)
  const inComponentsDir = /[\\/]components?[\\/]/i.test(abs)
  const looksPage = p.inPagesDir || p.title || p.tables.length || p.buttons.length
  const routesOfFile = routes.byFile.get(abs) || []
  /* 标题：路由 meta.title 优先。同一文件的 <h1> 常是动态的（`isDesign ? '应用管理' : …`），
     而路由标题是稳定且唯一的——`AppDesigner.vue` 的 h1 也是「应用管理」，
     不换会让清点表出现两条同名页面，`--against` 互相错配。 */
  const h1 = p.title
  const title = routesOfFile[0]?.title || h1
  const base = { ...p, h1, title, routes: routesOfFile, importedBy: parents.map((x) => path.relative(SRC, x).replace(/\\/g, '/')) }
  if (p.isShell) {
    COMPONENTS.push({ ...base, type: 'shell' })
  } else if (isOverlay) {
    OVERLAYS.push({ ...base, type: 'overlay' })
  } else if (inComponentsDir || (isChild && !inPagesDir && !routesOfFile.length)) {
    COMPONENTS.push({ ...base, type: 'component' })
  } else if (looksPage) {
    pages.push({ ...base, type: 'page' })
  } else {
    COMPONENTS.push({ ...base, type: 'component' })
  }
}

/* 弹层挂回它所属的页面（页面 → 弹层清单），这样「一个页面里有 8 个弹层」才看得见。
   弹层里再套弹层 / 面板（如 `ReleaseOperationsDialog` → `ReleasePanel`）算二级：
   页签与表格常常在二级那个文件里，不追下去就会看到「4 个页签的弹窗显示 0 个页签」。 */
for (const page of pages) {
  page.dialogs = OVERLAYS.filter((o) => o.importedBy.includes(page.file)).map((o) => ({
    file: o.file,
    title: o.title,
    tabs: o.tabs,
    buttons: o.buttons,
    tables: o.tables,
    steps: o.steps,
    controls: o.controls,
    overlays: o.overlays,
    functions: o.functions,
    nested: OVERLAYS.filter((n) => n !== o && n.importedBy.includes(o.file)).map((n) => ({
      file: n.file,
      title: n.title,
      tabs: n.tabs,
      tables: n.tables,
      buttons: n.buttons,
    })),
  }))
}

/* --route：只看某个路由（`/workspace` 前缀匹配）。用于「按路由收窄一次改造范围」 */
const filteredPages = args.route
  ? pages.filter((p) => p.routes.some((r) => r.path.startsWith(args.route) || r.path === args.route))
  : pages

const shell = shellOf(files, navExtras.map((p) => path.resolve(ROOT, p)).filter((p) => fs.existsSync(p) && fs.statSync(p).isFile()))

const inventory = {
  src: path.relative(ROOT, SRC).replace(/\\/g, '/'),
  generatedAt: new Date().toISOString(),
  counts: {
    vueFiles: vueFiles.length,
    pages: filteredPages.length,
    overlays: OVERLAYS.length,
    components: COMPONENTS.length,
    shellCandidates: shell.candidates.length,
    routes: routes.all.length,
  },
  routes: routes.all,
  shell,
  pages: filteredPages,
  overlays: OVERLAYS,
}

fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true })
fs.writeFileSync(OUT_JSON, JSON.stringify(inventory, null, 2) + '\n', 'utf8')

/* ---------- markdown：给人过目 + 范围声明 ---------- */
const md = []
md.push(`# 页面清点表 · ${inventory.src}`)
md.push('')
md.push(`> 由 \`npm run skills:inventory\` 生成于 ${inventory.generatedAt}。**这是一份待确认清单，不是结论。**`)
md.push('> 每一行的「本次交付」列必须由人（或向用户确认后）填写；写 ✗ 的要在「理由」里说明，不得默认省略。')
md.push('')
md.push('## 0. 数量对账（最先核这几个数）')
md.push('')
md.push('| 项 | 数量 | 本次交付 | 说明 |')
md.push('| --- | --- | --- | --- |')
md.push(`| 源 .vue 文件 | ${inventory.counts.vueFiles} | | 含非页面组件 |`)
md.push(`| 识别出的页面 | ${inventory.counts.pages} | | 有标题 / 表格 / 按钮、且不是谁的子组件 |`)
md.push(`| 弹层组件 | ${inventory.counts.overlays} | | 名字像 Dialog/Drawer 且被页面 import —— **这些也要还原，别漏** |`)
md.push(`| 普通子组件 | ${inventory.counts.components} | | 页面内拆出的块，通常随页面一起还原 |`)
md.push(`| 路由数 | ${inventory.counts.routes} | | 从 routes.ts 的 \`component: () => import()\` 抽 |`)
md.push(`| 外壳候选文件 | ${inventory.counts.shellCandidates} | | shell / layout / nav / routes |`)
md.push('')
if (routes.all.length) {
  md.push('> **一个文件挂多条路由是常态**（例：应用管理 / 应用设计共用同一页，靠参数分支）。')
  md.push('> 这种要按「路由 = 入口」逐个还原，不能算成一页。')
  md.push('')
}
md.push('## 1. 外壳层（顶栏一级目录 / 侧栏分组 / 待办等）')
md.push('')
md.push(`候选文件：${shell.candidates.length ? shell.candidates.map((c) => '`' + c + '`').join('、') : '（没找到）'}`)
md.push('')
if (shell.navGroups.length) {
  md.push('| 分组 | 子项 | 出处 | 本次交付 | 理由 |')
  md.push('| --- | --- | --- | --- | --- |')
  for (const g of shell.navGroups) md.push(`| ${g.group || '（无分组）'} | ${g.items.join(' / ') || '—'} | ${g.file} | | |`)
  md.push('')
}
if (shell.titles.length) {
  md.push(`识别到的外壳文案（共 ${shell.titles.length} 条，含分组 / 导航项 / 按钮）：`)
  md.push('')
  md.push(shell.titles.map((t) => '`' + t + '`').join('、'))
  md.push('')
}
if (shell.routes.length) {
  md.push(`路由：${shell.routes.map((r) => '`' + r + '`').join('、')}`)
  md.push('')
}
md.push('## 2. 页面层')
md.push('')
md.push('| 页面 | 路由 | 标题 | 页签 | 按钮数 | 表格 | 宫格/列表 | 分页 | 弹层 | 交互函数数 | 本次交付 |')
md.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for (const p of filteredPages) {
  const t = p.tables.map((x) => `${x.kind === 'el-table' ? '表' : 'DataTable'}${x.columns ? '(' + x.columns + '列)' : ''}`).join(' ') || '—'
  const ov = p.overlays.dialog + p.overlays.drawer + p.overlays.popover
  const gl = [p.layouts.gridContainers ? '宫格' + p.layouts.gridContainers : '', p.layouts.listContainers ? '列表' + p.layouts.listContainers : ''].filter(Boolean).join(' ') || '—'
  const rt = p.routes.map((r) => '`' + r.path + '`').join('<br>') || '—'
  const dl = p.dialogs.length ? `${p.dialogs.length} 个（见 2.1）` : '—'
  md.push(`| ${p.file} | ${rt} | ${p.title || '—'} | ${p.tabs.join(' / ') || '—'} | ${p.buttons.length} | ${t} | ${gl} | ${p.pagination.has ? '有' + (p.pagination.pageSizes.length ? '(' + p.pagination.pageSizes.join('/') + ')' : '') : '—'} | ${dl} | ${p.functions.length} | |`)
}
md.push('')
md.push('## 2.1 弹层清单（独立组件，逐个都要还原）')
md.push('')
if (filteredPages.some((p) => p.dialogs.length)) {
  md.push('| 所属页面 | 弹层文件 | 标题 | 页签 | 步骤 | 表格 | 按钮 | 二级组件 | 本次交付 |')
  md.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
  for (const p of filteredPages) {
    for (const d of p.dialogs) {
      const t = d.tables.map((x) => `${x.columns ? x.columns + '列' : '表'}`).join(' ') || '—'
      const nt = d.nested
        .map((n) => `↳ ${n.file.split('/').pop()}${n.tabs.length ? '（' + n.tabs.join('/') + '）' : ''}`)
        .join('<br>')
      md.push(
        `| ${p.title || p.file} | ${d.file} | ${d.title || '—'} | ${d.tabs.join(' / ') || '—'} | ${d.steps || '—'} | ${t} | ${d.buttons.join('/') || '—'} | ${nt || '—'} | |`,
      )
    }
  }
} else {
  md.push('（没扫到独立弹层组件；如果原型里弹窗写在页面内联，见下面区域明细的「弹层」行）')
}
md.push('')
md.push('## 3. 区域层（逐页明细，还原时逐条打勾）')
for (const p of filteredPages) {
  md.push('')
  md.push(`### ${p.title || p.file}`)
  md.push('')
  md.push(`- 文件：\`${p.file}\``)
  if (p.routes.length) md.push(`- 路由：${p.routes.map((r) => '`' + r.path + '`' + (r.title ? '（' + r.title + '）' : '')).join('、')}`)
  if (p.sections.length) md.push(`- 分区标题：${p.sections.join(' / ')}`)
  if (p.tabs.length) md.push(`- 页签：${p.tabs.join(' / ')}`)
  if (p.buttons.length) md.push(`- 按钮：${p.buttons.map((b) => '`' + b + '`').join('、')}`)
  if (p.tables.length) md.push(`- 表格：${p.tables.map((t) => `${t.columns} 列`).join(' + ')}`)
  if (p.pagination.has) md.push(`- 分页：${p.pagination.pageSizes.length ? '页大小 ' + p.pagination.pageSizes.join('/') : '有'}`)
  const ov = p.overlays
  if (ov.dialog || ov.drawer || ov.popover) md.push(`- 内联弹层：弹窗 ${ov.dialog} / 抽屉 ${ov.drawer} / 浮层 ${ov.popover}`)
  if (p.dialogs.length) {
    md.push(`- 独立弹层 ${p.dialogs.length} 个：`)
    for (const d of p.dialogs) {
      const bits = [
        d.tabs.length ? '页签 ' + d.tabs.join('/') : '',
        d.steps ? '步骤 ' + d.steps : '',
        d.tables.length ? '表格 ' + d.tables.map((t) => t.columns + '列').join('+') : '',
        d.buttons.length ? '按钮 ' + d.buttons.join('/') : '',
      ].filter(Boolean)
      md.push(`  - \`${d.file}\` ${d.title || ''}${bits.length ? ' — ' + bits.join('；') : ''}`)
    }
  }
  if (Object.keys(p.controls).length) md.push(`- 表单控件：${Object.entries(p.controls).map(([k, v]) => k + '×' + v).join('、')}`)
  const st = Object.entries(p.states).filter(([, v]) => v).map(([k]) => k)
  md.push(`- 状态：${st.length ? st.join(' / ') : '（源里没有，需自行补四态）'}`)
  if (p.functions.length) md.push(`- 交互函数：${p.functions.map((f) => '`' + f + '`').join('、')}`)
}
md.push('')
md.push('## 4. 下一步')
md.push('')
md.push('1. 先把「本次交付」列填满（含外壳层），✗ 的写理由，**交用户确认后才动手**。')
md.push('2. 还原后用 `npm run skills:check-page -- --dir <交付目录> --against ' + path.relative(ROOT, OUT_JSON).replace(/\\/g, '/') + '` 做结构对齐校验。')
md.push('3. 校验只查「有没有」，形态（宫格 vs 列表、整页 vs 弹窗）仍需人眼对照。')
md.push('')

fs.writeFileSync(OUT_MD, md.join('\n'), 'utf8')

if (!args.quiet) {
  console.log(
    `✓ 清点完成：${inventory.counts.pages} 个页面 / ${inventory.counts.overlays} 个弹层组件 / ${inventory.counts.components} 个普通子组件 / ${inventory.counts.routes} 条路由 / ${inventory.counts.shellCandidates} 个外壳候选`,
  )
  if (args.route) console.log(`  已按 --route ${args.route} 收窄`)
  console.log(`  ${path.relative(ROOT, OUT_JSON).replace(/\\/g, '/')}`)
  console.log(`  ${path.relative(ROOT, OUT_MD).replace(/\\/g, '/')}`)
  console.log('  下一步：填「本次交付」列 → 交用户确认 → 再动手')
}
