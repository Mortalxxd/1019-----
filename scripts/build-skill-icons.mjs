#!/usr/bin/env node
/**
 * 生成图标知识库：.github/skills/tb-ds-components/references/tb-ds/v1/icons.md
 *
 * 来源：packages/ds-vue/src/icons/tablerSource.ts（由 icons:build 生成，唯一真源在 React 侧
 *       src/icons/tablerSource.tsx + scripts/tabler-icons.config.mjs）
 */
import fs from 'node:fs'
import path from 'node:path'
import { fingerprint, fingerprintLine, SOURCE_GROUPS } from './lib/skill-fingerprint.mjs'

const ROOT = process.cwd()
const SRC = path.join(ROOT, 'packages/ds-vue/src/icons/tablerSource.ts')
const OUT = path.join(ROOT, '.github/skills/tb-ds-components/references/tb-ds/v1/icons.md')

const text = fs.readFileSync(SRC, 'utf8')

const categories = [...text.matchAll(/\{\s*id:\s*"([\w-]+)",\s*label:\s*"([^"]+)",\s*description:\s*"([^"]*)"/g)].map(
  (m) => ({ id: m[1], label: m[2], description: m[3] }),
)

const icons = []
for (const m of text.matchAll(/^\s*"([\w-]+)":\s*\{([^\n]*)$/gm)) {
  const body = m[2]
  const zh = body.match(/zh:\s*"([^"]*)"/)?.[1] ?? ''
  const cat = body.match(/cat:\s*"([^"]*)"/)?.[1] ?? ''
  const kw = body.match(/kw:\s*\[([^\]]*)\]/)?.[1] ?? ''
  const filled = /filled:\s*"/.test(body)
  icons.push({ name: m[1], zh, cat, kw: kw.replace(/"/g, ''), filled })
}

const aliases = []
for (const m of text.matchAll(/^\s*"([\w-]+)":\s*"([\w-]+)",\s*$/gm)) aliases.push({ alias: m[1], target: m[2] })

const byCat = new Map()
for (const icon of icons) {
  if (!byCat.has(icon.cat)) byCat.set(icon.cat, [])
  byCat.get(icon.cat).push(icon)
}

const L = []
L.push('# 图标清单（`<Icon>`）')
L.push('')
L.push('> **本文件由 `scripts/build-skill-icons.mjs` 生成，不要手改。**')
L.push('> 来源：`packages/ds-vue/src/icons/tablerSource.ts`')
L.push(fingerprintLine(fingerprint(ROOT, SOURCE_GROUPS.icons(ROOT))))
L.push(
  `> 规模：**${icons.length}** 个图标 / **${aliases.length}** 个别名 / **${byCat.size}** 个分类 / ${
    icons.filter((i) => i.filled).length
  } 个有实心变体`,
)
L.push('')
L.push('## 0. 用法')
L.push('')
L.push('```vue')
L.push('<Icon name="plus" />')
L.push('<Icon name="chevron-down" :size="14" />')
L.push('<Icon name="check" variant="filled" accent="color-primary-solid" />')
L.push('```')
L.push('')
L.push('- `name` 必须是下面清单里的名字（或别名）。**不要**写 lucide / heroicons 的名字，本库没有。')
L.push('- `size` 默认 16；图标尺寸只用 12 / 14 / 16 / 20，与相邻文字字号成对出现。')
L.push('- `variant` 只对「有实心变体」的图标有效（清单里带 ✅ 的），其余传 `filled` 不报错但无变化。')
L.push('- `accent` 是**第二色**，取语义变量名（如 `color-primary-solid`）或完整 `var(--x)`；默认是 currentColor 38% 透明。')
L.push('- 纯图标按钮必须配 `ariaLabel`（Button 的 `shape="circle"` 场景）。')
L.push('')
L.push('## 1. 分类总览')
L.push('')
L.push('| 分类 | 数量 | 说明 |')
L.push('| --- | --- | --- |')
for (const cat of categories) {
  L.push(`| ${cat.label}（\`${cat.id}\`） | ${byCat.get(cat.id)?.length ?? 0} | ${cat.description} |`)
}
L.push('')
L.push('## 2. 全部图标')
L.push('')
for (const cat of categories) {
  const list = byCat.get(cat.id) ?? []
  if (!list.length) continue
  L.push(`### ${cat.label}（${list.length}）`)
  L.push('')
  L.push('| name | 中文名 | 检索关键词 | 实心 |')
  L.push('| --- | --- | --- | --- |')
  for (const icon of list.sort((a, b) => a.name.localeCompare(b.name))) {
    L.push(`| \`${icon.name}\` | ${icon.zh} | ${icon.kw} | ${icon.filled ? '✅' : '—'} |`)
  }
  L.push('')
}
L.push('## 3. 历史别名（可以照写）')
L.push('')
L.push('| 别名 | 实际图标 |')
L.push('| --- | --- |')
for (const a of aliases.sort((x, y) => x.alias.localeCompare(y.alias))) {
  L.push(`| \`${a.alias}\` | \`${a.target}\` |`)
}
L.push('')
L.push('## 4. 常见坑')
L.push('')
L.push('1. 名字写错不会报错，只会渲染成空——写完自己 grep 一遍名字是否在清单里。')
L.push('2. 不要手写 `<svg>`，也不要引别的图标库；缺图标就去 `scripts/tabler-icons.config.mjs` 补，再跑 `npm run icons:build && npm run vue:icons`。')
L.push('3. 图标颜色跟随 `currentColor`，不要给图标单独写 `color`。')
L.push('')

fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, L.join('\n'), 'utf8')
console.log(`✓ icons.md：${icons.length} 图标 / ${aliases.length} 别名 / ${byCat.size} 分类`)
