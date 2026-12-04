import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = resolve(root, '低代码平台界面')
const stageDir = resolve(root, '.studio-dist')

// 暂存目录由 vite 的 emptyOutDir 每次重建，无需手动清理（已加入 .gitignore）

await build({
  configFile: resolve(root, 'vite.config.ts'),
  logLevel: 'warn',
  build: {
    outDir: stageDir,
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: resolve(root, 'studio.html'),
      output: { inlineDynamicImports: true },
    },
  },
})

const readAsset = (url) => readFileSync(resolve(stageDir, url.replace(/^\.?\//, '')), 'utf8')

let html = readFileSync(resolve(stageDir, 'studio.html'), 'utf8')

html = html.replace(/<link[^>]+rel="modulepreload"[^>]*>\s*/g, '')

html = html.replace(/<link[^>]+rel="stylesheet"[^>]*>/g, (tag) => {
  const href = tag.match(/href="([^"]+)"/)?.[1]
  if (!href) return tag
  const css = readAsset(href)
  return `<style>\n${css.replace(/<\/style/gi, '<\\/style')}\n</style>`
})

const inlineScript = (src) => {
  const code = readAsset(src).replace(/<\/script/gi, '<\\/script')
  return `<script type="module">\n${code}\n</script>`
}

html = html.replace(/<script([^>]*)><\/script>/g, (tag, attrs) => {
  const src = attrs.match(/src="([^"]+)"/)?.[1]
  return src ? inlineScript(src) : tag
})

if (/<script[^>]+src=/.test(html)) {
  throw new Error('仍有未内联的脚本，单文件产物不可用')
}

mkdirSync(outDir, { recursive: true })
writeFileSync(resolve(outDir, 'index.html'), html, 'utf8')


console.log(`低代码平台单文件已生成：${resolve(outDir, 'index.html')}（${Math.round(html.length / 1024)} KB）`)