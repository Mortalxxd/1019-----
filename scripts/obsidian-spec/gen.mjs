import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/* 生成脚本默认写回本仓库解析出的路径与固定 Obsidian 库；也可用环境变量覆盖：
   JTB_PROJECT=项目根目录  JTB_VAULT=Obsidian 中台设计规范目录（Windows 路径用 / 分隔） */
export const PROJECT = (process.env.JTB_PROJECT ?? fileURLToPath(new URL('../..', import.meta.url))).replace(/\\/g, '/').replace(/\/$/, '')
export const VAULT = process.env.JTB_VAULT ?? 'D:/BaiduSyncdisk/OSD_0826/XD/中台设计规范'

/* ---------- CSS 解析 ---------- */
const cache = new Map()

export function parseCss(file) {
  if (cache.has(file)) return cache.get(file)
  const raw = fs.readFileSync(path.join(PROJECT, file), 'utf8')
  const css = raw.replace(/\/\*[\s\S]*?\*\//g, '')
  const rules = []
  let depth = 0
  let i = 0
  let start = 0
  let sel = ''
  while (i < css.length) {
    const ch = css[i]
    if (depth === 0) {
      if (ch === '{') {
        sel = css.slice(start, i).trim()
        depth = 1
      } else if (ch === '}') {
        start = i + 1
      }
    } else if (ch === '{') depth++
    else if (ch === '}') {
      depth--
      if (depth === 0) {
        const open = css.indexOf('{', start)
        rules.push({ sel, body: css.slice(open + 1, i).trim() })
        start = i + 1
      }
    }
    i++
  }
  cache.set(file, rules)
  return rules
}

/* ---------- 按选择器挑选规则 ---------- */
export function pickCss(entries) {
  const chunks = []
  for (const entry of entries) {
    const include = [].concat(entry.include).map((r) => (r instanceof RegExp ? r : new RegExp(r)))
    const exclude = [].concat(entry.exclude || []).map((r) => (r instanceof RegExp ? r : new RegExp(r)))
    for (const rule of parseCss(entry.file)) {
      const sels = rule.sel.split(',').map((s) => s.trim())
      const hit = sels.some((s) => include.some((re) => re.test(s)))
      if (!hit) continue
      if (exclude.length && sels.every((s) => exclude.some((re) => re.test(s)))) continue
      chunks.push({ file: entry.file, sel: rule.sel, body: rule.body })
    }
  }
  return chunks
}

export function cssFence(chunks) {
  if (!chunks.length) return ''
  const groups = new Map()
  for (const c of chunks) {
    if (!groups.has(c.file)) groups.set(c.file, [])
    groups.get(c.file).push(c)
  }
  const parts = []
  for (const [file, list] of groups) {
    const body = list
      .map((c) => `${c.sel} {\n${c.body.split('\n').map((l) => (l.trim() ? `  ${l.trim()}` : l)).join('\n')}\n}`)
      .join('\n\n')
    parts.push(`/* ===== 来源：${file} ===== */\n${body}`)
  }
  return ['```css', parts.join('\n\n'), '```'].join('\n')
}

/* ---------- Token 表格 ---------- */
export function tokenTable(prefixes) {
  const rules = parseCss('src/styles/global.css')
  const root = rules.find((r) => r.sel === ':root')
  const dark = rules.find((r) => r.sel === ":root[data-theme='dark']")
  const read = (rule) => {
    const out = []
    for (const line of rule.body.split('\n')) {
      const m = line.match(/^\s*(--[\w-]+)\s*:\s*(.+?);\s*$/)
      if (m) out.push([m[1], m[2]])
    }
    return out
  }
  const light = read(root)
  const darkMap = new Map(read(dark))
  const rows = light.filter(([name]) => prefixes.some((p) => name.startsWith(p)))
  const table = ['| 变量 | 浅色值 | 暗色值 |', '| --- | --- | --- |']
  for (const [name, value] of rows) {
    const dv = darkMap.get(name) || '（未覆盖，沿用浅色值）'
    table.push(`| \`${name}\` | \`${value}\` | \`${dv.replace(/\|/g, '\\|')}\` |`)
  }
  return table.join('\n')
}

/* ---------- 类名速查 ---------- */
export function classList(entries) {
  const names = new Set()
  for (const entry of entries) {
    const include = [].concat(entry.include).map((r) => (r instanceof RegExp ? r : new RegExp(r)))
    const exclude = [].concat(entry.exclude || []).map((r) => (r instanceof RegExp ? r : new RegExp(r)))
    for (const rule of parseCss(entry.file)) {
      for (const s of rule.sel.split(',')) {
        const t = s.trim()
        if (exclude.some((re) => re.test(t))) continue
        if (!include.some((re) => re.test(t))) continue
        for (const cls of t.match(/\.[a-zA-Z][\w-]*/g) || []) names.add(cls)
      }
    }
  }
  return [...names].sort()
}

/* ---------- 生成单篇笔记 ---------- */
export function writeNote(spec) {
  const chunks = spec.css ? pickCss(spec.css) : []
  const classes = spec.css ? classList(spec.css) : []
  const fm = [
    '---',
    `title: ${spec.title}`,
    `aliases: [${(spec.aliases || []).join(', ')}]`,
    `tags: [${(spec.tags || []).join(', ')}]`,
    `source: ${spec.source || ''}`,
    `route: ${spec.route || ''}`,
    '---',
    '',
  ].join('\n')

  const body = []
  body.push(`# ${spec.title}`)
  if (spec.en) body.push(`> **${spec.en}**　${spec.summary || ''}`)
  else if (spec.summary) body.push(`> ${spec.summary}`)

  if (spec.callout) body.push('', spec.callout)

  if (spec.structure) {
    body.push('', '## 一、结构（可直接拷贝）', '', '```html', spec.structure.trim(), '```')
  }
  if (spec.tsx) {
    body.push('', `## ${spec.structure ? '二' : '一'}、React 用法`, '', '```tsx', spec.tsx.trim(), '```')
  }
  if (spec.props?.length) {
    body.push('', '### Props', '', '| 属性 | 类型 | 默认 | 说明 |', '| --- | --- | --- | --- |')
    for (const p of spec.props) body.push(`| ${p.join(' | ')} |`)
  }
  if (spec.variants?.length) {
    body.push('', '## 规格与可选值', '')
    for (const v of spec.variants) body.push(`- ${v}`)
  }
  if (spec.rules?.length) {
    body.push('', '## 使用规则', '')
    for (const r of spec.rules) body.push(`- ${r}`)
  }
  if (spec.tokens?.length) {
    body.push('', '## 相关变量', '', tokenTable(spec.tokens))
  }
  if (classes.length) {
    body.push('', '## 类名速查', '', '```text', classes.join('  '), '```')
  }
  if (chunks.length) {
    body.push('', '## CSS 源码（1:1 引用请整段拷贝）', '', cssFence(chunks))
  }
  if (spec.extra) body.push('', spec.extra)

  body.push('', '---', `返回索引：[[00-中台设计规范总览]]`)

  const outPath = path.join(VAULT, `${spec.file}.md`)
  fs.writeFileSync(outPath, fm + body.join('\n') + '\n', 'utf8')
  return { file: outPath, cssRules: chunks.length, bytes: Buffer.byteLength(fm + body.join('\n')) }
}

export function rawBlock(file, ranges) {
  const lines = fs.readFileSync(path.join(PROJECT, file), 'utf8').split('\n')
  return ranges.map(([a, b]) => lines.slice(a - 1, b).join('\n')).join('\n\n')
}

/* ---------- 图标目录：解析 src/icons/tablerSource.tsx（icons:build 生成） ---------- */
export function iconCatalog() {
  const src = fs.readFileSync(path.join(PROJECT, 'src/icons/tablerSource.tsx'), 'utf8')
  const labels = {}
  const order = []
  for (const m of src.matchAll(/\{ id: ("[^"]*"), label: ("[^"]*"), description: ("[^"]*") \}/g)) {
    const id = JSON.parse(m[1])
    labels[id] = JSON.parse(m[2])
    order.push(id)
  }
  const entriesStart = src.indexOf('export const TABLER_ICONS')
  const entriesEnd = src.indexOf('export const ICON_ALIASES')
  const body = src.slice(entriesStart, entriesEnd)
  const groups = new Map()
  for (const m of body.matchAll(/^ {2}"([a-z0-9-]+)": \{ zh: "[^"]*", cat: "([^"]*)"/gm)) {
    if (!groups.has(m[2])) groups.set(m[2], [])
    groups.get(m[2]).push(m[1])
  }
  const out = []
  let total = 0
  for (const id of order) {
    const names = groups.get(id)
    if (!names?.length) continue
    total += names.length
    out.push(`### ${labels[id]}（${names.length}）`, '', names.map((n) => `\`${n}\``).join('、 '))
  }
  out.unshift(
    `> 共 **${total}** 个图标；名单由 \`src/icons/tablerSource.tsx\` 的 \`TABLER_ICONS\` 按 \`ICON_CATEGORIES\` 分组解析生成（源头是 \`scripts/tabler-icons.config.mjs\`）。`,
  )
  return out.join('\n\n')
}

