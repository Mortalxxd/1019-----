#!/usr/bin/env node
/**
 * 生成 Agent Skill 用的 Token 知识库。
 *
 * 唯一真源：src/styles/global.css 的 `:root` 与 `:root[data-theme='dark']`
 * 说明来源：src/data/variables.ts 的 SEMANTIC_STEP_MAP / tagTones / 字面 token 条目
 *
 * 与已删除的 `scripts/export-design-system.mjs` 的差别：那个脚本按**行号**截取 `global.css`（TOKEN_RANGE=[1,429]），
 * 源文件一变长就把暗色块切断，于是产物坏掉也无人察觉。这里按**块**解析，不会因行号漂移出错。
 *
 * 产物：
 *   .github/skills/tb-ds-tokens/references/tb-ds/v1/tokens.md
 *   .github/skills/tb-ds-tokens/references/tb-ds/v1/tokens.json
 */
import fs from 'node:fs'
import path from 'node:path'
import { fingerprint, fingerprintLine, SOURCE_GROUPS } from './lib/skill-fingerprint.mjs'

const ROOT = process.cwd()
const GLOBAL_CSS = path.join(ROOT, 'src/styles/global.css')
const VARIABLES_TS = path.join(ROOT, 'src/data/variables.ts')
const OUT_DIR = path.join(ROOT, '.github/skills/tb-ds-tokens/references/tb-ds/v1')

const css = fs.readFileSync(GLOBAL_CSS, 'utf8')
const varsTs = fs.readFileSync(VARIABLES_TS, 'utf8')

/** 从 css 里按选择器取出块内容，用大括号配平（不依赖行号） */
function readBlock(source, selectorRe) {
  const m = selectorRe.exec(source)
  if (!m) return null
  const open = source.indexOf('{', m.index + m[0].length - 1)
  let depth = 0
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth++
    else if (source[i] === '}') {
      depth--
      if (depth === 0) return { body: source.slice(open + 1, i), start: m.index, end: i }
    }
  }
  return null
}

const lightBlock = readBlock(css, /(^|\n):root\s*\{/)
const darkBlock = readBlock(css, /(^|\n):root\[data-theme=['"]dark['"]\]\s*\{/)
if (!lightBlock) {
  console.error('✗ 没在 global.css 里找到 :root 块')
  process.exit(1)
}

const DECL = /^\s*(--[\w-]+)\s*:\s*([^;]+);/gm
function decls(body) {
  const out = []
  let m
  DECL.lastIndex = 0
  while ((m = DECL.exec(body))) out.push({ token: m[1], value: m[2].trim() })
  return out
}
const light = decls(lightBlock.body)
const dark = darkBlock ? decls(darkBlock.body) : []
const darkMap = new Map(dark.map((item) => [item.token, item.value]))

/* ---------------- 说明映射 ---------------- */
const desc = new Map() // token -> { name, usage }
const put = (token, name, usage) => desc.set(token, { name, usage })

for (const m of varsTs.matchAll(/\{\s*step:\s*\d+,\s*suffix:\s*'([^']+)',\s*name:\s*'([^']+)',\s*usage:\s*'([^']+)'\s*\}/g)) {
  const [, suffix, name, usage] = m
  for (const family of ['primary', 'success', 'warning', 'danger']) {
    const label = { primary: '品牌色', success: '成功色', warning: '警告色', danger: '危险色' }[family]
    put(`--color-${family}-${suffix}`, `${label} · ${name}`, usage)
  }
}

const PART_LABEL = { bg: '浅底', border: '描边', solid: '实色底', text: '文字' }
const TAG_PARTS = ['bg', 'border', 'solid', 'text']
for (const m of varsTs.matchAll(
  /\{\s*key:\s*'([\w-]+)',\s*name:\s*'([^']+)',\s*status:\s*'([^']+)',\s*usage:\s*'([^']+)'\s*\}/g,
)) {
  const [, key, name, status, usage] = m
  for (const part of TAG_PARTS) {
    put(`--color-tag-${key}-${part}`, `标签 ${name}色 · ${PART_LABEL[part]}`, `${status}｜${usage}`)
  }
}

for (const m of varsTs.matchAll(
  /\{\s*token:\s*'--([\w-]+)',\s*name:\s*'([^']+)',\s*value:\s*'[^']*',\s*usage:\s*'([^']*)'\s*\}/g,
)) {
  put(`--${m[1]}`, m[2], m[3])
}

/* ---------------- 分组 ---------------- */
function sectionOf(token) {
  const body = token.replace(/^--/, '')
  const seg = body.split('-')
  if (body.startsWith('color-tag-')) return '标签色板'
  if (['color-primary-', 'color-success-', 'color-warning-', 'color-danger-'].some((p) => body.startsWith(p))) return '语义色族'
  if (body.startsWith('color-chart') || body.startsWith('chart-')) return '图表'
  if (body.startsWith('color-')) return '中性与其他颜色'
  if (['space', 'size', 'radius'].includes(seg[0])) return '间距 / 尺寸 / 圆角'
  if (seg[0] === 'font') return '字体'
  if (['shadow', 'z'].includes(seg[0])) return '阴影与层级'
  if (['duration', 'ease'].includes(seg[0])) return '动效'
  if (['app', 'sidebar', 'topbar', 'content', 'breakpoint'].includes(seg[0])) return '布局'
  return '其它'
}

const SECTION_ORDER = [
  '语义色族',
  '标签色板',
  '中性与其他颜色',
  '图表',
  '间距 / 尺寸 / 圆角',
  '字体',
  '阴影与层级',
  '动效',
  '布局',
  '其它',
]

const groups = new Map(SECTION_ORDER.map((s) => [s, []]))
for (const item of light) {
  const d = desc.get(item.token) ?? { name: '', usage: '' }
  const section = sectionOf(item.token)
  groups.get(section).push({
    token: item.token,
    value: item.value,
    name: d.name,
    usage: d.usage,
    dark: darkMap.get(item.token) ?? null,
  })
}

/* ---------------- 输出 ---------------- */
const sourceHash = fingerprint(ROOT, SOURCE_GROUPS.tokens(ROOT))

const lines = []
lines.push('# 设计变量（Token）知识库')
lines.push('')
lines.push('> **本文件由 `scripts/build-skill-tokens.mjs` 生成，不要手改。**')
lines.push(`> 唯一真源：\`src/styles/global.css\`；由 \`npm run skills:build\` 生成，改动请改源码后重跑`)
lines.push(fingerprintLine(sourceHash))
lines.push(`> 规模：亮色 **${light.length}** 个变量 / 暗色覆盖 **${dark.length}** 条`)
lines.push('')
lines.push('## 0. 用法硬规则')
lines.push('')
lines.push('1. 颜色、字号、行高、间距、圆角、阴影、层级、动效**只能**取本表里的 `--*` 变量。')
lines.push('2. 禁止 `#RRGGBB` / `rgb()` / `hsl()` 字面值；禁止 `font-size: 13px` 这类字号硬编码（全站最小 14px）。')
lines.push('3. 圆角只用 `--radius-sm/md/lg/xl`（4 / 6 / 8 / 12），不要写 5px、10px。')
lines.push('4. 改色值只动 `src/data/colors.ts` + `global.css`，不要在页面里就地覆盖。')
lines.push('5. 变量名不在表里 → 说明你记错了，回 `global.css` 查，**不许自造**。')
lines.push('')
lines.push('> 说明列留 `—` 的，按变量名的构词读：`-bg` 浅底、`-bg-hover` 悬停底、`-border` 描边、`-solid` 实色底、`-text` 文字色、`-text-strong` 强调文字。')
lines.push('')

lines.push('## 1. 分组索引')
lines.push('')
lines.push('| 分组 | 变量数 | 代表变量 |')
lines.push('| --- | --- | --- |')
for (const section of SECTION_ORDER) {
  const items = groups.get(section)
  if (!items.length) continue
  lines.push(`| ${section} | ${items.length} | ${items.slice(0, 3).map((i) => '`' + i.token + '`').join(' ')} |`)
}
lines.push('')

let n = 2
for (const section of SECTION_ORDER) {
  const items = groups.get(section)
  if (!items.length) continue
  lines.push(`## ${n}. ${section}（${items.length}）`)
  lines.push('')
  lines.push('| 变量 | 值 | 名称 | 用途 | 暗色值 |')
  lines.push('| --- | --- | --- | --- | --- |')
  for (const item of items) {
    lines.push(
      `| \`${item.token}\` | \`${item.value}\` | ${item.name || '—'} | ${item.usage || '—'} | ${
        item.dark ? '`' + item.dark + '`' : '—'
      } |`,
    )
  }
  lines.push('')
  n++
}

lines.push('## 暗色规则')
lines.push('')
lines.push('- 切换方式：`<html data-theme="dark">`（不是 body），一处生效。')
lines.push(`- 暗色只覆盖 **${dark.length}** 条，其余沿用亮色定义。`)
lines.push('- 暗色不改色板：浅底类改为彩色透明叠加，实色底（`-solid`）保持不动以保证白字对比度。')
lines.push('- 写页面时**不要**为暗色单独写一套颜色，只允许用同一批变量。')
lines.push('')

const responsive = []
for (const m of css.matchAll(/@media\s*\(max-width:\s*([\d.]+px)\)\s*\{/g)) {
  const open = css.indexOf('{', m.index)
  let depth = 0
  let end = -1
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++
    else if (css[i] === '}') {
      depth--
      if (depth === 0) {
        end = i
        break
      }
    }
  }
  const body = end > 0 ? css.slice(open + 1, end) : ''
  if (!/:root\s*\{/.test(body)) continue
  const rootBody = readBlock(body, /(^|\n)\s*:root\s*\{/)
  if (!rootBody) continue
  for (const item of decls(rootBody.body)) {
    responsive.push({ media: m[1], token: item.token, value: item.value })
  }
}

lines.push('## 响应式覆盖（在 @media 内改的变量）')
lines.push('')
if (responsive.length) {
  lines.push('| 断点 | 变量 | 覆盖值 |')
  lines.push('| --- | --- | --- |')
  for (const item of responsive) lines.push(`| \`@media (max-width: ${item.media})\` | \`${item.token}\` | \`${item.value}\` |`)
} else {
  lines.push('（无）')
}
lines.push('')
const allDeclCount = [...css.matchAll(/^\s*--[\w-]+\s*:/gm)].length
const scopeOnly = allDeclCount - light.length - dark.length
lines.push(
  `> 另有 ${scopeOnly} 条变量声明不在上面两个主题块里：图表暗色面板（\`.is-chart-dark-surface\`）与内容区局部默认值（\`.content-inner\`），属于**组件/区块作用域**，不是全局主题变量，页面里不要直接引用。`,
)
lines.push('')

fs.mkdirSync(OUT_DIR, { recursive: true })
fs.writeFileSync(path.join(OUT_DIR, 'tokens.md'), lines.join('\n'), 'utf8')

fs.writeFileSync(
  path.join(OUT_DIR, 'tokens.json'),
  JSON.stringify(
    {
      generatedFrom: 'src/styles/global.css',
      sourceHash,
      stats: { light: light.length, dark: dark.length },
      groups: SECTION_ORDER.map((section) => ({
        section,
        items: groups.get(section).map((i) => ({
          token: i.token,
          value: i.value,
          name: i.name,
          usage: i.usage,
          dark: i.dark,
        })),
      })).filter((g) => g.items.length),
    },
    null,
    2,
  ),
  'utf8',
)

const missing = [...groups.values()].flat().filter((i) => !i.name).length
console.log(`✓ tokens.md / tokens.json：亮 ${light.length} / 暗 ${dark.length}，说明缺失 ${missing} 条（用命名词根自解释）`)
