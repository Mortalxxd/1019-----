#!/usr/bin/env node
/**
 * 存量页面「机械可判」的自动修复（默认 dry-run，加 --write 才落盘）。
 *
 * 只改样式值，不改结构、不改类名、不改事件、不碰业务逻辑。能自动修的只有四类：
 *   1 圆角 px      → 最近的 --radius-sm/md/lg/xl（4/6/8/12）
 *   2 间距 px      → 最近的 --space-1..8（4/8/12/16/20/24/32/40）
 *   3 字号 px      → 最近的 --font-size-*（<14 一律 caption，全站最小 14px）
 *   4 颜色字面值   → 值**精确命中**某个 token 才替换；对不上就不动，只报告
 *
 * 明确不做的：box-shadow（含颜色与偏移，映射需要判断）、结构替换（裸 <button> → <Button>）、
 * 自造变量（不知道该改成什么）。这些只进「需人工」清单。
 *
 * 用法：
 *   node scripts/fix-page-styles.mjs --dir <目录或文件>            # 预演
 *   node scripts/fix-page-styles.mjs --dir <目录或文件> --write    # 落盘
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const args = process.argv.slice(2)
const dirs = []
let write = false
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dir' && args[i + 1]) dirs.push(args[++i])
  else if (args[i] === '--write') write = true
  else if (!args[i].startsWith('--')) dirs.push(args[i])
}
if (!dirs.length) {
  console.error('用法：node scripts/fix-page-styles.mjs --dir <目录或文件> [--write]')
  process.exit(2)
}

const tokens = JSON.parse(
  fs.readFileSync(path.join(ROOT, '.github/skills/tb-ds-tokens/references/tb-ds/v1/tokens.json'), 'utf8'),
).groups.flatMap((g) => g.items)

const valueOf = (prefix) =>
  tokens
    .filter((t) => t.token.startsWith(prefix) && /^\d+(\.\d+)?px$/.test(t.value))
    .map((t) => ({ token: t.token, px: parseFloat(t.value) }))
    .sort((a, b) => a.px - b.px)

const RADIUS = valueOf('--radius-')
const SPACE = valueOf('--space-')
/* 字号：caption 与 body 都是 14px，按最小字号口径 <14 → caption；
   dialog-title(17px) 只接受精确命中，否则 18px 会被四舍五入成「弹窗标题」档，语义错 */
const FONT = valueOf('--font-size-').filter((f) => f.token !== '--font-size-dialog-title')

/* 最近的档位；等距时取较大的那一档（18px 在 16/20 之间时更像标题而不是正文） */
const nearest = (list, px) =>
  list.reduce((best, cur) => (Math.abs(cur.px - px) <= Math.abs(best.px - px) ? cur : best), list[0])

const normalizeHex = (h) => {
  let s = h.trim().toLowerCase()
  if (!s.startsWith('#')) return null
  s = s.slice(1)
  if (s.length === 3) s = s.split('').map((c) => c + c).join('')
  if (s.length !== 6) return null
  return '#' + s
}
const rgbToHex = (r, g, b) =>
  '#' + [r, g, b].map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('')

/* 颜色精确匹配表（只收纯色 token；不含 rgba 与 var() 引用） */
const COLOR_MAP = new Map()
for (const t of tokens) {
  const hex = normalizeHex(t.value)
  if (hex && !COLOR_MAP.has(hex)) COLOR_MAP.set(hex, t.token)
}

const collectFiles = (p) => {
  if (!fs.existsSync(p)) return []
  if (fs.statSync(p).isFile()) return p.endsWith('.vue') ? [p] : []
  const out = []
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name.startsWith('.')) continue
      const f = path.join(d, e.name)
      if (e.isDirectory()) walk(f)
      else if (e.name.endsWith('.vue')) out.push(f)
    }
  }
  walk(p)
  return out.sort()
}

const files = dirs.flatMap((d) => collectFiles(path.resolve(ROOT, d)))
if (!files.length) {
  console.error('没有找到 .vue 文件')
  process.exit(2)
}

const PX = (n) => (Number.isInteger(n) ? String(n) : String(n))
let totalChanged = 0
let totalManual = 0
const report = []

for (const file of files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/')
  const src = fs.readFileSync(file, 'utf8')
  const lines = src.split(/\r?\n/)
  const changes = []
  const manual = []

  const fixLine = (line, lineNo) => {
    if (line.includes('no-verify')) return line
    let out = line

    /* 1 圆角 */
    out = out.replace(/(border-radius\s*:\s*)([^;}"'\n]+)/g, (m, head, val) => {
      const v = val.trim()
      if (v.includes('var(') || /%/.test(v)) return m
      const nums = [...v.matchAll(/(-?\d+(?:\.\d+)?)px/g)].map((x) => parseFloat(x[1]))
      if (!nums.length) return m
      /* 只处理单值圆角；四角分别给值的留给人工 */
      if (nums.length !== 1) {
        manual.push(`L${lineNo} 圆角四角不同值：${v}`)
        return m
      }
      const t = nearest(RADIUS, nums[0])
      changes.push({ line: lineNo, from: `border-radius: ${v}`, to: `border-radius: var(${t.token})` })
      return `${head}var(${t.token})`
    })

    /* 2 间距（padding / margin / gap，多值逐项映射，0 保留） */
    out = out.replace(/((?:padding|margin|gap|row-gap|column-gap)\s*:\s*)([^;}"'\n]+)/g, (m, head, val) => {
      const v = val.trim()
      if (v.includes('var(') || /%/.test(v) || /auto/.test(v)) return m
      const parts = v.split(/\s+/)
      const mapped = []
      for (const p of parts) {
        if (p === '0') {
          mapped.push('0')
          continue
        }
        const n = /^(-?\d+(?:\.\d+)?)px$/.exec(p)
        if (!n) {
          manual.push(`L${lineNo} 间距里有非 px 值：${v}`)
          return m
        }
        const px = parseFloat(n[1])
        const max = SPACE[SPACE.length - 1].px
        if (px > max) {
          manual.push(`L${lineNo} 间距 ${px}px 超出最大档 ${max}px：${v}`)
          return m
        }
        mapped.push(`var(${nearest(SPACE, px).token})`)
      }
      changes.push({ line: lineNo, from: `${head.replace(/:\s*$/, '')}: ${v}`, to: `${head.replace(/:\s*$/, '')}: ${mapped.join(' ')}` })
      return `${head}${mapped.join(' ')}`
    })

    /* 3 字号 */
    out = out.replace(/(font-size\s*:\s*)([^;}"'\n]+)/g, (m, head, val) => {
      const v = val.trim()
      if (v.includes('var(')) return m
      const n = /^(\d+(?:\.\d+)?)px$/.exec(v)
      if (!n) {
        manual.push(`L${lineNo} 字号不是 px：${v}`)
        return m
      }
      const px = parseFloat(n[1])
      const token = px < 14 ? '--font-size-caption' : nearest(FONT.filter((f) => f.px >= 14), px).token
      changes.push({ line: lineNo, from: `font-size: ${v}`, to: `font-size: var(${token})` })
      return `${head}var(${token})`
    })

    /* 4 颜色：只替换精确命中 token 的 */
    out = out.replace(/(#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\))/g, (m) => {
      let hex = null
      if (m.startsWith('#')) hex = normalizeHex(m)
      else {
        const parts = m.replace(/rgba?\(|\)/g, '').split(',').map((x) => parseFloat(x))
        if (parts.length >= 3) hex = rgbToHex(parts[0], parts[1], parts[2])
      }
      if (!hex) return m
      const token = COLOR_MAP.get(hex)
      if (!token) {
        /* 阴影里的颜色由下面的 box-shadow 项统一报，避免同一条重复两遍 */
        if (!/box-shadow/.test(line)) manual.push(`L${lineNo} 颜色 ${m} 没有完全一致的 token，需人工选最近的语义色`)
        return m
      }
      changes.push({ line: lineNo, from: m, to: `var(${token})` })
      return `var(${token})`
    })

    return out
  }

  const nextLines = lines.map((l, i) => fixLine(l, i + 1))

  /* box-shadow 单独提出来：能认就报，不动手 */
  lines.forEach((l, i) => {
    if (!/box-shadow\s*:/.test(l) || l.includes('var(')) return
    manual.push(`L${i + 1} 阴影需人工：${l.trim().slice(0, 60)} → 建议换成 --shadow-xs/sm/hover 之一`)
  })

  if (changes.length) {
    report.push({ rel, changes, manual })
    totalChanged += changes.length
    totalManual += manual.length
    if (write) fs.writeFileSync(file, nextLines.join(src.includes('\r\n') ? '\r\n' : '\n'), 'utf8')
  } else if (manual.length) {
    report.push({ rel, changes: [], manual })
    totalManual += manual.length
  }
}

if (!report.length) {
  console.log('✓ 没有可机械修复的项，也没有需要人工的项')
  process.exit(0)
}

for (const r of report) {
  console.log(`\n${r.rel}`)
  for (const c of r.changes) console.log(`  L${c.line}  ${c.from}  →  ${c.to}`)
  if (r.manual.length) {
    console.log('  需人工：')
    for (const m of r.manual) console.log(`    ${m}`)
  }
}

console.log(
  `\n${write ? '已写入' : '预演'}：${totalChanged} 处可机械修复${write ? '' : '（加 --write 落盘）'}，${totalManual} 处需人工。`,
)
if (!write && totalChanged) console.log('提示：落盘后请重跑 `npm run skills:check-page -- --dir <同一路径>` 确认。')
