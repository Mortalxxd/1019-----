/**
 * 把 React 侧唯一图标源 src/icons/tablerSource.tsx 原样搬成 Vue 版可直接 import 的纯数据模块。
 * 该文件本身就是纯 TypeScript 数据（无 JSX），因此只做「改扩展名 + 换文件头」，不解释图形。
 *
 * 用法：node scripts/build-vue-icons.mjs
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SRC = path.join(ROOT, 'src/icons/tablerSource.tsx')
const OUT_DIR = path.join(ROOT, 'packages/ds-vue/src/icons')
const OUT = path.join(OUT_DIR, 'tablerSource.ts')

const source = fs.readFileSync(SRC, 'utf8').replace(/\r\n/g, '\n')
const body = source.replace(/^\/\/[^\n]*\n\/\/[^\n]*\n/, '')

const header = `// 由 scripts/build-vue-icons.mjs 自动生成，请勿手工修改。
// 唯一真相：src/icons/tablerSource.tsx（React 侧同源），改图标请改那边后重跑脚本。
// 数据源：@tabler/icons（MIT），中文名 / 分类 / 关键词见 scripts/tabler-icons.config.mjs。

`

fs.mkdirSync(OUT_DIR, { recursive: true })
fs.writeFileSync(OUT, header + body.trimStart(), 'utf8')

const count = (source.match(/^\s*"[a-z0-9-]+": \{/gm) || []).length
console.log(`已生成 ${path.relative(ROOT, OUT)}：${(fs.statSync(OUT).size / 1024).toFixed(0)} KB，图标 ${count} 个`)

/* 空态插图和图标同属「图形资源」：一并搬进组件库，让包自身可独立运行 */
const ASSET_DIRS = ['src/assets/empty', 'src/assets/result']
let copied = 0
for (const dir of ASSET_DIRS) {
  const from = path.join(ROOT, dir)
  if (!fs.existsSync(from)) continue
  const to = path.join(ROOT, 'packages/ds-vue', dir)
  fs.mkdirSync(to, { recursive: true })
  for (const file of fs.readdirSync(from)) {
    if (!file.endsWith('.svg')) continue
    fs.copyFileSync(path.join(from, file), path.join(to, file))
    copied += 1
  }
}
console.log(`已同步图形资源 ${copied} 个 → packages/ds-vue/src/assets`)

