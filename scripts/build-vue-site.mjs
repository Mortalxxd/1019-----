/**
 * 把 vue/ 演示站构建成单文件 HTML：vue-组件库/index.html
 *
 * 与 scripts/build-single-file.mjs 同一套做法：先 vite build 出 dist，再把 CSS / JS 全部内联，
 * 最后守卫生成物里没有外链脚本或跨 chunk 的相对导入（file:// 打开会白屏）。
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const siteDir = resolve(root, 'vue')
const distDir = resolve(siteDir, 'dist')
const distIndex = resolve(distDir, 'index.html')

console.log('① 类型检查 + 构建（vue/）')
/* 直接用 node 跑包内的 bin：本机 pnpm 的 node_modules/.bin/*.cmd 指向已不存在的 .pnpm 路径，
   npx 会 MODULE_NOT_FOUND。包本身在 vue/node_modules 下是好的。 */
const binOf = (rel) => resolve(siteDir, 'node_modules', rel)
const runPkg = (rel, args, fallback) => {
  if (existsSync(binOf(rel))) {
    execFileSync(process.execPath, [binOf(rel), ...args], { cwd: siteDir, stdio: 'inherit' })
  } else {
    execFileSync(fallback, args, { cwd: siteDir, stdio: 'inherit', shell: true })
  }
}
runPkg('vue-tsc/bin/vue-tsc.js', ['--noEmit'], 'npx')
runPkg('vite/bin/vite.js', ['build', '--base=./'], 'npx')

const readAsset = (url) => readFileSync(resolve(distDir, url.replace(/^\.?\//, '')), 'utf8')

console.log('② 内联资源')
let html = readFileSync(distIndex, 'utf8')
html = html.replace(/<link[^>]+rel="modulepreload"[^>]*>\s*/g, '')
html = html.replace(/<link[^>]+rel="stylesheet"[^>]*>/g, (tag) => {
  const href = tag.match(/href="([^"]+)"/)?.[1]
  if (!href) return tag
  const css = readAsset(href)
  return `<style>\n${css.replace(/<\/style/gi, '<\\/style')}\n</style>`
})
html = html.replace(/<script[^>]*src="([^"]+)"[^>]*><\/script>/g, (_tag, src) => {
  const js = readAsset(src)
  return `<script type="module">\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`
})

if (/<script[^>]+src=/.test(html) || /from"\.\/[^"]+\.js"/.test(html)) {
  throw new Error('单文件仍含外部脚本引用，请确认 vite 构建未拆出共享 chunk')
}
/* 动态 import 会拆出独立 chunk，file:// 下取不到 —— 页面登记表必须用静态导入 */
if (/import\(["']\.\/[^"']+\.js["']\)/.test(html)) {
  throw new Error('单文件里仍有动态 import 的 chunk 引用，请把页面改成静态导入')
}

const outputDir = resolve(root, 'vue-组件库')
mkdirSync(outputDir, { recursive: true })
const output = resolve(outputDir, 'index.html')
writeFileSync(output, html, 'utf8')

console.log(`③ 单文件已生成：${output}（${(html.length / 1024).toFixed(0)} KB）`)
