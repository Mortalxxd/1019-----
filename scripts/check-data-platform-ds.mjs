#!/usr/bin/env node
/**
 * 数据底座平台「中台组件落地」自检。
 *
 * 拦截三类违反 AGENTS.md 红线第 5、6 条的写法：
 *   1. 裸表单控件：<textarea> / <select> / <input>（唯一例外：`type="hidden"`）
 *      —— 必须用 src/components/ds 导出的 Textarea / Select / Input / Checkbox / Radio / Switch。
 *   2. 自造等宽字体：font-family: var(--font-family-mono)（AGENTS 口径：等宽变量暂不应用，统一继承基础字体族）。
 *   3. 裸按钮 + 中台类名：<button className="ds-btn …">（应使用 <Button> 或 buttonClass()）。
 *
 * 用法：node scripts/check-data-platform-ds.mjs [--quiet]
 * 退出码：0 通过；1 有违规。
 */
import { fileURLToPath } from 'node:url'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const TARGET = join(ROOT, 'src', '数据底座平台界面')
const quiet = process.argv.includes('--quiet')

const rules = [
  {
    id: 'bare-form-control',
    test: (line) => /<(textarea|select)\b/.test(line) || /<input\b(?![^>]*type=["']hidden["'])/.test(line),
    message: '裸表单控件：改用 src/components/ds 的 Textarea / Select / Input（红线第 5 条）',
  },
  {
    id: 'mono-font',
    test: (line) => /font-family:\s*var\(--font-family-mono\)/.test(line),
    message: '等宽字体变量未启用：改为 font-family: inherit（字体统一 PingFang SC 字体族）',
  },
  {
    id: 'bare-button-ds-class',
    test: (line) => /<button\b[^>]*className="[^"]*\bds-btn\b/.test(line),
    message: '裸按钮 + 中台类名：改用 <Button>，不能是 button 的元素用 buttonClass()（红线第 5 条）',
  },
]

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (/\.(tsx|ts|css)$/.test(entry)) out.push(full)
  }
  return out
}

const offenders = []
for (const file of walk(TARGET)) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/)
  lines.forEach((line, i) => {
    if (line.trimStart().startsWith('*') || line.trimStart().startsWith('//')) return
    for (const rule of rules) {
      if (rule.test(line)) offenders.push({ file: relative(ROOT, file), line: i + 1, id: rule.id, message: rule.message, text: line.trim() })
    }
  })
}

if (offenders.length === 0) {
  if (!quiet) console.log('✓ 数据底座平台：表单控件 / 字体 / 按钮写法均符合中台规范')
  process.exit(0)
}

console.error(`✗ 数据底座平台发现 ${offenders.length} 处违规：`)
for (const item of offenders) {
  console.error(`  ${item.file}:${item.line}  [${item.id}]  ${item.message}`)
  console.error(`    ${item.text}`)
}
process.exit(1)
