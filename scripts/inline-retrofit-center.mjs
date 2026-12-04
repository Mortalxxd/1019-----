/**
 * 把「业务端改造-低代码平台/dist」内联成单文件 HTML。
 *
 * 只做内联，不跑 vue-tsc / vite —— 那两步由 package.json 的 `build:retrofit-lc` 用 cmd 链串起来：
 * 这台机器上「node 再 spawn node」会偶发 0xC0000409 静默退出，而 cmd 串行跑三条独立命令是稳的。
 */
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const siteDir = resolve(root, '业务端改造-低代码平台')
const distDir = resolve(siteDir, 'dist')
const distIndex = resolve(distDir, 'index.html')
const outFile = resolve(siteDir, '低代码平台-改造版.html')
const previewFile = resolve(siteDir, 'preview.html')

if (!existsSync(distIndex)) {
  console.error(`没有找到 ${distIndex}，请先跑 vite build。`)
  process.exit(1)
}

const readAsset = (url) => readFileSync(resolve(distDir, url.replace(/^\.?\//, '')), 'utf8')

let html = readFileSync(distIndex, 'utf8')
html = html.replace(/<link[^>]+rel="modulepreload"[^>]*>\s*/g, '')
html = html.replace(/<link[^>]+rel="stylesheet"[^>]*>/g, (tag) => {
  const href = tag.match(/href="([^"]+)"/)?.[1]
  if (!href) return tag
  return `<style>\n${readAsset(href).replace(/<\/style/gi, '<\\/style')}\n</style>`
})
html = html.replace(/<script[^>]*src="([^"]+)"[^>]*><\/script>/g, (_tag, src) => {
  return `<script type="module">\n${readAsset(src).replace(/<\/script/gi, '<\\/script')}\n</script>`
})

if (/<script[^>]+src=/.test(html)) throw new Error('单文件仍含外部脚本引用')
if (/import\(["']\.\/[^"']+\.js["']\)/.test(html)) throw new Error('单文件里仍有动态 import 的 chunk，请改成静态导入')

writeFileSync(outFile, html, 'utf8')
copyFileSync(outFile, previewFile)

console.log(`✓ 单文件已生成：${outFile}（${(html.length / 1024).toFixed(0)} KB）`)
console.log(`✓ 预览副本：${previewFile}`)
