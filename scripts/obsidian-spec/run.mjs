import { specsA } from './specs-a.mjs'
import { specsB } from './specs-b.mjs'
import { specsC } from './specs-c.mjs'
import { VAULT, writeNote } from './gen.mjs'
import fs from 'node:fs'
import path from 'node:path'

fs.mkdirSync(VAULT, { recursive: true })

const all = [...specsA, ...specsB, ...specsC]
/* 只重写指定笔记：node scripts/obsidian-spec/run.mjs --only "21-图标 Icon" */
const onlyIndex = process.argv.indexOf('--only')
const only = onlyIndex > -1 ? process.argv[onlyIndex + 1] : null
const selected = only ? all.filter((spec) => spec.file === only || spec.file.startsWith(only)) : all
if (only && !selected.length) {
  console.error(`未找到匹配 --only 的笔记：${only}`)
  process.exit(1)
}

const results = []
for (const spec of selected) {
  try {
    results.push({ ...writeNote(spec), id: spec.file })
  } catch (error) {
    results.push({ id: spec.file, error: String(error) })
  }
}

for (const r of results) {
  if (r.error) console.log('FAIL', r.id, r.error)
  else console.log(`OK  ${r.id.padEnd(38)} css=${String(r.cssRules).padStart(3)} bytes=${r.bytes}`)
}
console.log('total', results.length)
