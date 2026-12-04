#!/usr/bin/env node
/**
 * 生成类名知识库：.github/skills/tb-ds-authoring/references/tb-ds/v1/classes.md
 *
 * 来源：
 *   - 样式：src/styles/pages.css（组件样式的唯一实现层）
 *   - 使用方：packages/ds-vue/src/components/*.vue 的 class 字符串
 *
 * 用途：改/加组件时确认「这个类名到底存不存在、被谁在用」，
 *       以及页面生成时避免手写 ds- 类冒充组件。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fingerprint, fingerprintLine, SOURCE_GROUPS } from './lib/skill-fingerprint.mjs'

const ROOT = process.cwd()
const PAGES_CSS = path.join(ROOT, 'src/styles/pages.css')
const COMP_DIR = path.join(ROOT, 'packages/ds-vue/src/components')
const OUT = path.join(ROOT, '.github/skills/tb-ds-authoring/references/tb-ds/v1/classes.md')

const css = fs.readFileSync(PAGES_CSS, 'utf8')

const OWNED = /^(ds|dsc|drw|mdl|frm|inp|msg|sel|tabs|pg|alert|tag|msk|pop|tip|toast|cal|spin|anchor|dp|dtp|trp)(-|$)/
const ROOTS = new Set(['tabs', 'tag', 'msg', 'sel', 'pg', 'alert', 'dsc', 'drw', 'mdl', 'inp', 'frm', 'toast', 'spin', 'chart', 'ds'])
const STATE = /^(is|has)-/

/* --- 样式侧：类名 → 出现次数 + 首个选择器 --- */
const declCount = new Map()
const firstSelector = new Map()
for (const m of css.matchAll(/([^{}]+)\{/g)) {
  const selector = m[1].trim().replace(/\s+/g, ' ')
  if (!selector || selector.startsWith('@') || selector.startsWith('/*')) continue
  for (const c of selector.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)) {
    const name = c[1]
    if (!(OWNED.test(name) || ROOTS.has(name) || STATE.test(name))) continue
    declCount.set(name, (declCount.get(name) ?? 0) + 1)
    if (!firstSelector.has(name)) firstSelector.set(name, selector.slice(0, 80))
  }
}

/* --- 使用侧：组件里出现的类名 → 哪些组件在用 --- */
const usedBy = new Map()
for (const file of fs.readdirSync(COMP_DIR).filter((f) => f.endsWith('.vue'))) {
  const src = fs.readFileSync(path.join(COMP_DIR, file), 'utf8')
  const comp = file.replace('.vue', '')
  for (const m of src.matchAll(/["'`]([\w\s:{}${}?.,\-\[\]=&|!]*?)["'`]/g)) {
    for (const token of m[1].split(/\s+/)) {
      const clean = token.replace(/\$\{[^}]*\}/g, '').trim()
      if (!clean) continue
      if (!(OWNED.test(clean) || ROOTS.has(clean) || STATE.test(clean))) continue
      if (!usedBy.has(clean)) usedBy.set(clean, new Set())
      usedBy.get(clean).add(comp)
    }
  }
}

const prefixOf = (name) => {
  const head = name.split('-')[0]
  return ROOTS.has(head) ? head : head
}

const groups = new Map()
for (const name of declCount.keys()) {
  const p = prefixOf(name)
  if (!groups.has(p)) groups.set(p, [])
  groups.get(p).push(name)
}

const componentUsed = [...usedBy.keys()].filter((n) => declCount.has(n)).sort()
const usedButNoStyle = [...usedBy.keys()].filter((n) => !declCount.has(n)).sort()
const styleButUnused = [...declCount.keys()].filter((n) => !usedBy.has(n)).sort()

const L = []
L.push('# 中台类名清单（`pages.css`）')
L.push('')
L.push('> **本文件由 `scripts/build-skill-classes.mjs` 生成，不要手改。**')
L.push('> 来源：`src/styles/pages.css`（唯一实现层）+ `packages/ds-vue/src/components/*.vue`（使用方）')
L.push(fingerprintLine(fingerprint(ROOT, SOURCE_GROUPS.classes(ROOT))))
L.push(
  `> 规模：样式里出现 **${declCount.size}** 个中台类名；组件实际在用 **${componentUsed.length}** 个；` +
    `样式有但组件没用 **${styleButUnused.length}** 个（多为页面骨架类）`,
)
L.push('')
L.push('## 0. 先说结论：类名不是 API')
L.push('')
L.push('1. **页面里优先用组件**：`<Button>` / `<Input>` / `<DataTable>` …，不要手写 `<button class="ds-btn">`。')
L.push('2. 类名清单的用途是：① 改组件时确认类是否存在；② 页面骨架类（`.page` / `.card` / `.section-head`）可以直接写在模板上。')
L.push('3. 状态一律 `is-*` / `has-*`，**不要**用内联 style 表达状态。')
L.push('4. 新组件必须先在这里有类，再写 SFC；顺序反了样式抽不出来（`npm run vue:check` 会报）。')
L.push('')
L.push('## 1. 按前缀分组')
L.push('')
L.push('| 前缀 | 类名数 | 代表 |')
L.push('| --- | --- | --- |')
for (const [prefix, list] of [...groups.entries()].sort((a, b) => b[1].length - a[1].length)) {
  L.push(`| \`${prefix}-\` | ${list.length} | ${list.slice(0, 3).map((n) => '`' + n + '`').join(' ')} |`)
}
L.push('')
L.push(`## 2. 组件在用的类名（${componentUsed.length}）`)
L.push('')
L.push('| 类名 | 用在哪些组件 | 样式出现次数 |')
L.push('| --- | --- | --- |')
for (const name of componentUsed) {
  L.push(`| \`${name}\` | ${[...usedBy.get(name)].map((c) => '`' + c + '`').join(' ')} | ${declCount.get(name)} |`)
}
L.push('')
if (usedButNoStyle.length) {
  L.push(`## 3. 组件在用但样式里没有（${usedButNoStyle.length}，多为纯布局占位，不报错）`)
  L.push('')
  L.push(usedButNoStyle.map((n) => '`' + n + '`').join('、'))
  L.push('')
}
L.push(`## 4. 样式有但组件没用（${styleButUnused.length}，页面骨架 / 旧版遗留，别在组件里新用）`)
L.push('')
for (const [prefix, list] of [...groups.entries()].sort((a, b) => b[1].length - a[1].length)) {
  const unused = list.filter((n) => !usedBy.has(n)).sort()
  if (!unused.length) continue
  L.push(`**${prefix}-**（${unused.length}）：${unused.map((n) => '`' + n + '`').join('、')}`)
  L.push('')
}
L.push('## 5. 改样式时的自检')
L.push('')
L.push('```bash')
L.push('npm run vue:css     # 从 pages.css 抽样式到 ds-vue.css')
L.push('npm run vue:check   # 组件用到的类名是否都有样式')
L.push('npx vue-tsc --noEmit')
L.push('```')
L.push('')

fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, L.join('\n'), 'utf8')
console.log(`✓ classes.md：样式类 ${declCount.size} / 组件在用 ${componentUsed.length} / 仅样式 ${styleButUnused.length}`)
