#!/usr/bin/env node
/**
 * 把 .claude/skills 指到 .github/skills（Claude Code 只认前者，Copilot 认后者）。
 *
 * 为什么不复制：两份副本必然漂移。用目录联接（Windows）或符号链接（macOS/Linux）保持单一真源。
 * 该链接不进版本库（见 .gitignore），换机器后重跑一次即可。
 *
 * 用法：npm run skills:link
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const ROOT = process.cwd()
const LINK = path.join(ROOT, '.claude/skills')
const TARGET = path.join(ROOT, '.github/skills')

if (!fs.existsSync(TARGET)) {
  console.error('✗ 找不到 .github/skills，先在仓库根目录执行')
  process.exit(1)
}

function currentTarget() {
  try {
    return fs.realpathSync(LINK)
  } catch {
    return null
  }
}

if (fs.existsSync(LINK) || currentTarget()) {
  const real = currentTarget()
  if (real && path.resolve(real) === path.resolve(TARGET)) {
    console.log('✓ .claude/skills 已指向 .github/skills，无需重复创建')
    process.exit(0)
  }
  console.error(`✗ .claude/skills 已存在且不是指向 .github/skills 的链接（当前：${real ?? '真实目录'}）。`)
  console.error('  请先确认里面没有自己写的东西，手动删除后重跑。')
  process.exit(1)
}

fs.mkdirSync(path.dirname(LINK), { recursive: true })

if (process.platform === 'win32') {
  execFileSync('cmd', ['/c', 'mklink', '/J', LINK, TARGET], { stdio: 'inherit' })
} else {
  fs.symlinkSync(path.relative(path.dirname(LINK), TARGET), LINK, 'dir')
}

const ok = fs.existsSync(path.join(LINK, 'tb-ds-tokens/SKILL.md'))
console.log(ok ? '✓ .claude/skills → .github/skills' : '✗ 链接创建后仍读不到 SKILL.md，请手动检查')
if (!ok) process.exitCode = 1
