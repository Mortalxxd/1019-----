#!/usr/bin/env node
/**
 * 校验「组件源码用到的类名」与「抽出来的 ds-vue.css」是否对得上。
 *
 * 判定思路：只有当某个类名在 **原始 pages.css 里确实有样式**、却没进 ds-vue.css 时才算漏。
 * （很多类名在 React 版里本来就没有样式规则，属于布局占位，不该报错。）
 *
 * 用法：node scripts/check-vue-css.mjs
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const OUT_CSS = path.join(ROOT, 'packages/ds-vue/styles/ds-vue.css')
const SOURCE_CSS = path.join(ROOT, 'src/styles/pages.css')
/* React 侧组件源码 + Vue 包里的 SFC 都要扫：Vue 独有的类（如 .ds-rte-*）只有后者能发现 */
const SRC_DIRS = [path.join(ROOT, 'src/components/ds'), path.join(ROOT, 'src/components'), path.join(ROOT, 'packages/ds-vue/src/components')]

const outCss = fs.readFileSync(OUT_CSS, 'utf8')
const sourceCss = fs.readFileSync(SOURCE_CSS, 'utf8')

const classesIn = (css) => new Set([...css.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1]))
const inOut = classesIn(outCss)
const inSource = classesIn(sourceCss)

const OWNED = /^(ds|dsc|drw|mdl|frm|inp|msg|sel|tabs|pg|alert|tag|msk|pop|tip|toast|cal|spin|anchor|dp|dtp|trp)-[a-z0-9-]+$/
const ROOTS = new Set([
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
])
const STATE = /^(is|has)-[a-z0-9-]+$/

const used = new Set()
for (const dir of SRC_DIRS) {
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.tsx') && !file.endsWith('.vue')) continue
    const text = fs.readFileSync(path.join(dir, file), 'utf8')
    for (const m of text.matchAll(/["'`]([\w\s${}?-]*)["'`]/g)) {
      for (const token of m[1].split(/\s+/)) {
        const clean = token.replace(/\$\{[^}]*\}/g, '').trim()
        if (!clean) continue
        if (!(OWNED.test(clean) || ROOTS.has(clean) || STATE.test(clean))) continue
        used.add(clean)
      }
    }
  }
}

const missing = [...used].filter((name) => inSource.has(name) && !inOut.has(name)).sort()

if (missing.length === 0) {
  console.log(`✓ 组件用到的 ${used.size} 个中台类名，有样式的都已在 ds-vue.css 内`)
} else {
  console.log(`✗ 有 ${missing.length} 个类名在 pages.css 里有样式、却没抽进 ds-vue.css：`)
  for (const name of missing) console.log('  ' + name)
  process.exitCode = 1
}
