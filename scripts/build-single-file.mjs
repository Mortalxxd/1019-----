import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const distDir = resolve(root, 'dist')
const distIndex = resolve(distDir, 'index.html')

const readAsset = (url) => {
  const relative = url.replace(/^\.?\//, '')
  return readFileSync(resolve(distDir, relative), 'utf8')
}

let html = readFileSync(distIndex, 'utf8')

// 删除 modulepreload，避免 file:// 下请求额外资源
html = html.replace(/<link[^>]+rel="modulepreload"[^>]*>\s*/g, '')

// 内联样式
html = html.replace(/<link[^>]+rel="stylesheet"[^>]*>/g, (tag) => {
  const href = tag.match(/href="([^"]+)"/)?.[1]
  if (!href) return tag
  const css = readAsset(href)
  return `<style>\n${css.replace(/<\/style/gi, '<\\/style')}\n</style>`
})

// 内联脚本
html = html.replace(/<script[^>]*src="([^"]+)"[^>]*><\/script>/g, (_tag, src) => {
  const js = readAsset(src)
  return `<script type="module">\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`
})

// 守卫：产物里若还留着外链脚本或跨 chunk 的相对导入，file:// 打开必然白屏
if (/<script[^>]+src=/.test(html) || /from"\.\/[^"]+\.js"/.test(html)) {
  throw new Error('单文件仍含外部脚本引用，请确认 vite 构建未拆出共享 chunk')
}

const output = resolve(root, '交通帮中台设计规范.html')
writeFileSync(output, html, 'utf8')

// 发布目录只允许放这一份单文件，与产物保持同一版本，避免发布到旧副本
const deployDir = resolve(root, '.deploy_spec')
mkdirSync(deployDir, { recursive: true })
writeFileSync(resolve(deployDir, 'index.html'), html, 'utf8')

console.log(`单文件已生成：${output}`)
console.log(`发布入口已同步：${resolve(deployDir, 'index.html')}`)
