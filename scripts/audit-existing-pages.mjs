#!/usr/bin/env node
/**
 * 存量页面审计（不判 pass/fail，输出「改成中台要动多少」的分级清单）。
 *
 * 与 verify-skill-examples.mjs 的区别：
 *   verify  = 验「新写的页面合不合规」，任何不合规都是错误（default-deny）。
 *   audit   = 盘「已经存在的页面有多乱」，绝大多数页面一开始都不合规，
 *             所以要把问题分成「必须改 / 建议改 / 不用管」，并给出工作量指标。
 *
 * 输出：
 *   - 每页：组件构成（中台 / Element Plus / Avue / vxe / Vant / 原生）+ A/B 两级问题
 *   - 汇总：各库占比、A 类总数、按 A 类多少排序的改造顺序建议
 *
 * 用法：
 *   node scripts/audit-existing-pages.mjs --dir <存量页面目录> [--md <输出文件>]
 *   例：node scripts/audit-existing-pages.mjs --dir ../../form-engine-ui/src/views --md audit.md
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const ROOT = process.cwd()

const args = process.argv.slice(2)
const dirs = []
let mdOut = null
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dir' && args[i + 1]) dirs.push(args[++i])
  else if (args[i] === '--md' && args[i + 1]) mdOut = args[++i]
  else if (!args[i].startsWith('--')) dirs.push(args[i])
}
if (!dirs.length) {
  console.error('用法：node scripts/audit-existing-pages.mjs --dir <存量页面目录> [--md <输出文件>]')
  process.exit(2)
}

const requireFromVue = createRequire(path.join(ROOT, 'vue/package.json'))
const sfc = requireFromVue('@vue/compiler-sfc')

const read = (p) => fs.readFileSync(p, 'utf8')

/* ---------- 事实集合 ---------- */
const indexTs = read(path.join(ROOT, 'packages/ds-vue/src/index.ts'))
const dsComponents = new Set([...indexTs.matchAll(/export\s*\{\s*default\s+as\s+(\w+)\s*\}/g)].map((m) => m[1]))
const cssText = read(path.join(ROOT, 'src/styles/pages.css')) + read(path.join(ROOT, 'src/styles/global.css'))
const dsClasses = new Set([...cssText.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1]))
const dsIcons = new Set(
  [...read(path.join(ROOT, 'packages/ds-vue/src/icons/tablerSource.ts')).matchAll(/^\s*"([\w-]+)":/gm)].map((m) => m[1]),
)

/* 中台变量全集（知识库 tokens.json）：用来判断 var(--x) 是不是自己编的 */
const tokenNames = new Set(
  JSON.parse(read(path.join(ROOT, '.github/skills/tb-ds-tokens/references/tb-ds/v1/tokens.json'))).groups.flatMap((g) =>
    g.items.map((i) => i.token),
  ),
)
/* 长得像中台变量的前缀：这类写错名一定是笔误/编造，判 A；其余自定义变量判 C */
const DS_VAR_RE = /^--(color|radius|space|shadow|font|size|mask|chart|layer|line-height|duration|ease|z)-/

/* 禁用组件清单（与 verify-skill-examples 共用同一份文件，口径不分叉） */
const FORBIDDEN = new Map()
{
  const file = path.join(ROOT, '.github/skills/tb-ds-components/references/tb-ds/v1/forbidden.md')
  if (fs.existsSync(file)) {
    for (const m of read(file).matchAll(/^-\s+`(\w+)`\s*[—-]\s*(.+)$/gm)) FORBIDDEN.set(m[1], m[2].trim().slice(0, 60))
  }
}

/* 第三方 UI 库前缀 → 库名。只收本仓库确认存在的，不猜别的。 */
const LIBS = [
  { re: /^el-/, name: 'Element Plus' },
  { re: /^avue-/, name: 'Avue' },
  { re: /^vxe-/, name: 'vxe-table' },
  { re: /^van-/, name: 'Vant' },
]
const NATIVE_CONTROLS = new Set(['button', 'input', 'select', 'textarea'])

/* UnoCSS / Tailwind 原子类的形态：func-only、带 -数字、带 : 变体。用来区分「原子类」与「页面自有类」 */
const ATOMIC_RE = /^(-?[a-z]+(-[a-z0-9]+)*(:\S+)?|[a-z]+-\[.+\])$/

const collectFiles = (dir) => {
  const out = []
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name.startsWith('.')) continue
      const p = path.join(d, e.name)
      if (e.isDirectory()) walk(p)
      else if (e.name.endsWith('.vue')) out.push(p)
    }
  }
  walk(dir)
  return out.sort()
}

const HEX_RE = /#[0-9a-fA-F]{3,8}\b/
const RGB_RE = /\brgba?\([^)]*\)/i
const HSL_RE = /\bhsla?\([^)]*\)/i
const PX_FONT_RE = /font-size:\s*(?!var\()\s*[\d.]+px/

const splitClasses = (s) =>
  s
    .split(/\s+/)
    .filter((c) => c && !c.includes('{') && !c.includes('$'))
    /* 只认合法的 CSS 类名 token：动态 :class 表达式、模板字符串残片会混进来，过滤掉而不是当类名报 */
    .filter((c) => /^-?[a-zA-Z_][\w-]*$/.test(c))

/** 分析一个 .vue 页面 */
function auditFile(file) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/')
  const source = read(file)
  const { descriptor, errors } = sfc.parse(source, { filename: file })

  const res = {
    file: rel,
    parseErrors: errors.map((e) => e.message),
    counts: { ds: 0, native: 0, libs: {}, other: 0 },
    dsUsed: [],
    libUsed: {},
    A: [],
    B: [],
    C: [],
  }

  const tpl = descriptor.template?.content ?? ''
  const styleBlocks = [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])
  const styleText = styleBlocks.join('\n')

  /* 页面自己定义的类（含 scss 嵌套） → 判 C 类，不算问题 */
  const localClasses = new Set([...styleText.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1]))

  /* ---- 组件构成 ---- */
  for (const m of tpl.matchAll(/<([a-zA-Z][\w-]*)/g)) {
    const tag = m[1]
    if (tag === 'template' || tag === 'slot' || tag === 'component' || tag === 'transition') continue
    const lib = LIBS.find((l) => l.re.test(tag))
    if (lib) {
      res.counts.libs[lib.name] = (res.counts.libs[lib.name] ?? 0) + 1
      res.libUsed[lib.name] = [...new Set([...(res.libUsed[lib.name] ?? []), tag])]
      continue
    }
    if (NATIVE_CONTROLS.has(tag)) {
      res.counts.native++
      continue
    }
    if (/^[A-Z]/.test(tag)) {
      if (dsComponents.has(tag)) {
        res.counts.ds++
        res.dsUsed = [...new Set([...res.dsUsed, tag])]
      } else {
        res.counts.other++
      }
    }
  }

  /* ---- A 类：不改就一定和规范冲突 ---- */
  /* 模板里任何属性值出现色值（style / :style / :header-cell-style / color= … 都算）。
     写成一条口径比逐个属性名列举可靠：属性名是无穷的，色值字面量不是。 */
  const tplAttrHex = new Set()
  for (const m of tpl.matchAll(/([:@\w[\]-]+)="([^"]*)"/g)) {
    const [, attr, v] = m
    if (!HEX_RE.test(v) && !RGB_RE.test(v) && !HSL_RE.test(v)) continue
    const key = `${attr}=${v}`
    if (tplAttrHex.has(key)) continue
    tplAttrHex.add(key)
    res.A.push(`模板属性 ${attr} 里有色值字面量：${v.slice(0, 70)}`)
  }
  for (const m of tpl.matchAll(/(?<![\w:])style="([^"]*)"/g)) {
    if (PX_FONT_RE.test(m[1])) res.A.push(`内联样式里写死字号：${m[1].slice(0, 70)}`)
  }
  for (const blk of styleBlocks) {
    for (const line of blk.split(/\r?\n/)) {
      if (HEX_RE.test(line) || RGB_RE.test(line) || HSL_RE.test(line)) res.A.push(`<style> 里有色值字面量：${line.trim().slice(0, 70)}`)
      if (PX_FONT_RE.test(line)) res.A.push(`<style> 里写死字号：${line.trim().slice(0, 70)}`)
    }
  }
  /* 裸标签 + 中台类名冒充组件 */
  for (const m of tpl.matchAll(/<(button|input|select|textarea)\b[^>]*class="([^"]*)"/g)) {
    const bad = splitClasses(m[2]).filter((c) => c.startsWith('ds-'))
    if (bad.length) res.A.push(`<${m[1]}> 用中台类名冒充组件：${bad.join(' ')}`)
  }
  /* ---- 禁用组件 ---- */
  for (const m of tpl.matchAll(/<([A-Z]\w*)/g)) {
    if (FORBIDDEN.has(m[1])) res.A.push(`用了禁用组件 <${m[1]}>：${FORBIDDEN.get(m[1])}`)
  }

  /* ---- 变量存在性：var(--x) 要么是真变量，要么本文件自己定义 ---- */
  const localVars = new Set([...source.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map((m) => m[1]))
  const seenVar = new Set()
  for (const m of source.matchAll(/var\(\s*(--[\w-]+)/g)) {
    const name = m[1]
    if (tokenNames.has(name) || localVars.has(name) || seenVar.has(name)) continue
    seenVar.add(name)
    if (DS_VAR_RE.test(name)) res.A.push(`用了不存在的中台变量 ${name}（tokens.md 里没有，多半是拼错或自造）`)
    else res.C.push(`自定义变量 ${name}（不是中台变量，你自己项目里定义的，确认后忽略）`)
  }

  /* 图标不走注册表 */
  for (const m of tpl.matchAll(/\sname="([\w-]+)"/g)) {
    if (/^(el-)?icon/i.test(m[0]) && !dsIcons.has(m[1])) {
      /* 交给 B 类：名字可能存在别的图标库里，不能断言非法 */
      res.B.push(`图标名「${m[1]}」不在中台注册表`)
    }
  }
  if (!/^\s*<div\s+class="page/m.test(tpl)) res.B.push('根节点不是 <div class="page">（改成中台骨架）')

  /* ---- B 类：建议改 ---- */
  const libTotal = Object.values(res.counts.libs).reduce((a, b) => a + b, 0)
  if (libTotal && res.counts.ds === 0) res.B.push(`整页 0 个中台组件，全用第三方（${Object.keys(res.counts.libs).join(' / ')}）`)
  else if (libTotal > res.counts.ds) res.B.push(`第三方组件 ${libTotal} 个 > 中台组件 ${res.counts.ds} 个`)
  if (res.counts.native) res.B.push(`原生表单控件 ${res.counts.native} 个（应为 Input / Select / Textarea）`)

  const hasLoading = /Skeleton|<Spinner|v-loading|:loading|loading\s*=\s*ref\(true\)/.test(source)
  const hasEmpty = /\bEmpty\b|el-empty|暂无数据|暂无/.test(source)
  const hasError = /\bAlert\b|error|catch\s*\(/.test(source)
  const missing = []
  if (!hasLoading) missing.push('加载态')
  if (!hasEmpty) missing.push('空态')
  if (!hasError) missing.push('错误态')
  if (missing.length) res.B.push(`四态缺：${missing.join(' / ')}`)

  /* 固定 px 宽度（可接受但要收敛，记一条提示型 B） */
  const fixedWidths = [...source.matchAll(/(?:style="[^"]*)?\bwidth:\s*(\d{3,4})px/g)].map((m) => m[1])
  if (fixedWidths.length >= 3) res.B.push(`固定 px 宽度 ${fixedWidths.length} 处（建议收敛到栅格或类）`)

  /* ---- C 类：不用管（记下来是为了让你知道「这些不是问题」） ---- */
  const usedClasses = new Set()
  for (const m of tpl.matchAll(/(?<![:\w])class="([^"]*)"/g)) for (const c of splitClasses(m[1])) usedClasses.add(c)
  const seenC = new Set()
  const pushC = (msg) => {
    if (seenC.has(msg)) return
    seenC.add(msg)
    res.C.push(msg)
  }
  for (const c of usedClasses) {
    if (dsClasses.has(c)) continue
    if (localClasses.has(c)) { pushC(`页面自有类 .${c}（本文件 <style> 里定义）`); continue }
    if (ATOMIC_RE.test(c) && !c.startsWith('ds-')) { pushC(`原子类 .${c}（UnoCSS/Tailwind）`); continue }
    pushC(`类 .${c} 来源不明（不在中台样式表、也不在本文件 <style> 里 —— 多半是你自己项目全局 scss 或别的 UI 库的类，人工确认后忽略）`)
  }

  return res
}

/* ---------- 跑 ---------- */
const files = dirs.flatMap((d) => {
  const abs = path.resolve(ROOT, d)
  if (!fs.existsSync(abs)) {
    console.error(`目录不存在：${d}`)
    process.exit(2)
  }
  const st = fs.statSync(abs)
  return st.isDirectory() ? collectFiles(abs) : [abs]
})
if (!files.length) {
  console.error('没有找到 .vue 文件')
  process.exit(2)
}

const results = files.map(auditFile)
const sum = { ds: 0, native: 0, other: 0, libs: {} }
for (const r of results) {
  sum.ds += r.counts.ds
  sum.native += r.counts.native
  sum.other += r.counts.other
  for (const [k, v] of Object.entries(r.counts.libs)) sum.libs[k] = (sum.libs[k] ?? 0) + v
}
const libTotal = Object.values(sum.libs).reduce((a, b) => a + b, 0)
const compTotal = sum.ds + libTotal + sum.native

const lines = []
const p = (s = '') => lines.push(s)

p('# 存量页面审计')
p()
p(`目录：${dirs.join(' , ')}　　页面数：**${results.length}**`)
p()
p('## 一、组件构成（改造工作量的直接指标）')
p()
p('| 来源 | 实例数 | 占比 |')
p('| --- | ---: | ---: |')
const pct = (n) => (compTotal ? ((n / compTotal) * 100).toFixed(1) : '0.0') + '%'
p(`| 中台 \`@jiaotongbang/ds-vue\` | ${sum.ds} | ${pct(sum.ds)} |`)
for (const [k, v] of Object.entries(sum.libs).sort((a, b) => b[1] - a[1])) p(`| ${k} | ${v} | ${pct(v)} |`)
p(`| 原生表单控件 | ${sum.native} | ${pct(sum.native)} |`)
p()
p('## 二、A 类：与规范直接冲突，必须改')
p()
const totalA = results.reduce((a, r) => a + r.A.length, 0)
p(`共 **${totalA}** 处，分布在 **${results.filter((r) => r.A.length).length}** 个页面。`)
p()
if (!totalA) p('（无）')
else
  for (const r of results.filter((r) => r.A.length)) {
    p(`- \`${r.file}\`（${r.A.length} 处）`)
    for (const a of r.A.slice(0, 6)) p(`  - ${a}`)
    if (r.A.length > 6) p(`  - …另 ${r.A.length - 6} 处`)
  }
p()
p('## 三、B 类：建议改（影响观感与完整性，不影响编译）')
p()
const totalB = results.reduce((a, r) => a + r.B.length, 0)
p(`共 **${totalB}** 处。`)
p()
for (const r of results.filter((r) => r.B.length)) {
  p(`- \`${r.file}\``)
  for (const b of r.B) p(`  - ${b}`)
}
p()
p('## 四、C 类：不用管（列出来是为了让你知道「这些不是问题」）')
p()
const totalC = results.reduce((a, r) => a + r.C.length, 0)
p(`共 **${totalC}** 条，其中绝大部分是 UnoCSS 原子类与页面自有类。这里只列「来源不明」的：`)
p()
const unknownC = results.flatMap((r) => r.C.filter((c) => c.includes('来源不明')).map((c) => `- \`${r.file}\`：${c}`))
p(unknownC.length ? unknownC.slice(0, 40).join('\n') : '（无）')
if (unknownC.length > 40) p(`- …另 ${unknownC.length - 40} 条`)
p()
p('## 五、改造顺序建议（A 类多的先动，因为它们最容易被下游卡住）')
p()
const ranked = [...results]
  .map((r) => ({ ...r, score: r.A.length * 3 + r.B.length }))
  .sort((a, b) => b.score - a.score)
  .slice(0, 10)
p('| 顺序 | 页面 | A 类 | B 类 | 中台组件 | 第三方组件 |')
p('| ---: | --- | ---: | ---: | ---: | ---: |')
ranked.forEach((r, i) => {
  const lib = Object.values(r.counts.libs).reduce((a, b) => a + b, 0)
  p(`| ${i + 1} | \`${r.file}\` | ${r.A.length} | ${r.B.length} | ${r.counts.ds} | ${lib} |`)
})

const report = lines.join('\n')
if (mdOut) {
  fs.writeFileSync(path.resolve(ROOT, mdOut), report, 'utf8')
  console.log(`✓ 审计报告已写入 ${mdOut}`)
} else {
  console.log(report)
}

console.log()
console.log(
  `汇总：${results.length} 页 / 中台组件 ${sum.ds}（${pct(sum.ds)}）/ 第三方 ${
    libTotal ? Object.entries(sum.libs).map(([k, v]) => `${k} ${v}`).join('、') : '0'
  } / 原生 ${sum.native}；A 类 ${totalA} 处、B 类 ${totalB} 处。`,
)
console.log('注意：这是**审计报告**，不是通过/失败判定。存量项目第一轮本来就不会全绿。')
