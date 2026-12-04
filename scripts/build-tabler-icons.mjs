import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LIBRARY, ALIASES, CATEGORIES } from './tabler-icons.config.mjs'
import { readIcon } from './icon-source.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const missing = []
const entries = []
const seen = new Set()

for (const [name, zh, cat, keywords] of LIBRARY) {
  if (seen.has(name)) {
    console.warn(`重复条目：${name}`)
    continue
  }
  seen.add(name)
  const outlineDef = readIcon(name, 'outline')
  if (!outlineDef) {
    missing.push(name)
    continue
  }
  const filledDef = readIcon(name, 'filled')
  entries.push({
    name,
    zh,
    cat,
    kw: keywords ? keywords.split(/\s+/).filter(Boolean) : [],
    outline: outlineDef.node,
    filled: filledDef?.node,
    custom: outlineDef.custom || Boolean(filledDef?.custom),
  })
}

const categoryIds = new Set(CATEGORIES.map((item) => item.id))
for (const entry of entries) {
  if (!categoryIds.has(entry.cat)) console.warn(`未知分类：${entry.name} -> ${entry.cat}`)
}

const aliasTargets = new Map()
for (const [from, to] of Object.entries(ALIASES)) {
  if (!readIcon(to, 'outline')) {
    missing.push(`${to}（来自别名 ${from}）`)
    continue
  }
  aliasTargets.set(from, to)
}

// 别名指向的图标必须同时出现在图标库里，否则它无法在图标页被检索到
const libraryNames = new Set(entries.map((entry) => entry.name))
const unreachable = [...new Set(aliasTargets.values())].filter((name) => !libraryNames.has(name))
if (unreachable.length) {
  console.error(`以下别名目标未收录进图标库（${unreachable.length}）：`)
  console.error(unreachable.join('\n'))
  process.exit(1)
}

if (missing.length) {
  console.error(`以下图标在 @tabler/icons 中不存在（${missing.length}）：`)
  console.error(missing.join('\n'))
  process.exit(1)
}

const lines = []
lines.push('// 由 scripts/build-tabler-icons.mjs 自动生成，请勿手工修改。')
lines.push('// 数据源：@tabler/icons（MIT），通过 scripts/tabler-icons.config.mjs 选择与命名。')
lines.push('')
lines.push('export interface TablerIconDef {')
lines.push('  /** 中文标准名 */')
lines.push('  zh: string')
lines.push('  /** 分类 id */')
lines.push('  cat: string')
lines.push('  /** 检索关键词 */')
lines.push('  kw: string[]')
lines.push('  /** 线性图标绘制节点 */')
lines.push('  outline: string')
lines.push('  /** 实心图标绘制节点，上游与本地均未提供时为空 */')
lines.push('  filled?: string')
lines.push('  /** 来自 src/icons/custom 的自绘图标 */')
lines.push('  custom?: true')
lines.push('}')
lines.push('')
lines.push('export const TABLER_ICONS: Record<string, TablerIconDef> = {')
for (const entry of entries) {
  const parts = [`zh: ${JSON.stringify(entry.zh)}`, `cat: ${JSON.stringify(entry.cat)}`]
  if (entry.kw.length) parts.push(`kw: ${JSON.stringify(entry.kw)}`)
  else parts.push('kw: []')
  parts.push(`outline: ${JSON.stringify(entry.outline)}`)
  if (entry.filled) parts.push(`filled: ${JSON.stringify(entry.filled)}`)
  if (entry.custom) parts.push('custom: true')
  lines.push(`  ${JSON.stringify(entry.name)}: { ${parts.join(', ')} },`)
}
lines.push('}')
lines.push('')
lines.push('/** 历史 camelCase 名称到 Tabler 名称的兼容映射 */')
lines.push('export const ICON_ALIASES: Record<string, string> = {')
for (const [from, to] of aliasTargets) {
  lines.push(`  ${JSON.stringify(from)}: ${JSON.stringify(to)},`)
}
lines.push('}')
lines.push('')
lines.push('/** 分类定义，与图标库和图标页展示保持一致 */')
lines.push('export interface IconCategoryMeta {')
lines.push('  id: string')
lines.push('  label: string')
lines.push('  description: string')
lines.push('}')
lines.push('')
lines.push('export const ICON_CATEGORIES: IconCategoryMeta[] = [')
for (const category of CATEGORIES) {
  lines.push(
    `  { id: ${JSON.stringify(category.id)}, label: ${JSON.stringify(category.label)}, description: ${JSON.stringify(category.description)} },`,
  )
}
lines.push(']')
lines.push('')

const output = resolve(root, 'src/icons/tablerSource.tsx')
writeFileSync(output, lines.join('\n'), 'utf8')

const filledCount = entries.filter((entry) => entry.filled).length
console.log(`已生成 ${output}`)
console.log(`图标 ${entries.length} 个（含实心变体 ${filledCount} 个），别名 ${aliasTargets.size} 个`)
