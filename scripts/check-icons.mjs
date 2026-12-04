import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, extname } from 'node:path'
import { LIBRARY, ALIASES } from './tabler-icons.config.mjs'

let errors = 0

const library = new Set(LIBRARY.map((item) => item[0]))
const resolve = (name) => library.has(name) || (ALIASES[name] && library.has(ALIASES[name]))

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const stat = statSync(full)
    if (stat.isDirectory()) walk(full, out)
    else if (['.tsx', '.ts'].includes(extname(full))) out.push(full)
  }
  return out
}

const files = walk('src')
const missing = new Map()
const dynamic = new Set()

for (const file of files) {
  const source = readFileSync(file, 'utf8')
  const tagPattern = /<(?:Icon|PreviewIcon)\b((?:[^<>]|\{[^{}]*\})*?)\/?>/gs
  for (const match of source.matchAll(tagPattern)) {
    const attrs = match[1]
    const literal = attrs.match(/\bname\s*=\s*(?:"([^"]*)"|\{\s*['"]([^'"]+)['"]\s*\})/)
    if (literal) {
      const name = literal[1] ?? literal[2]
      if (name && !name.includes('${') && !resolve(name)) {
        if (!missing.has(name)) missing.set(name, new Set())
        missing.get(name).add(file)
      }
      continue
    }
    const expr = attrs.match(/\bname\s*=\s*\{([^}]+)\}/)
    if (expr) dynamic.add(`${file}: ${expr[1].trim()}`)
  }

  // 数据对象里作为图标名使用的字符串：icon: 'xxx' / icon: "xxx"
  for (const match of source.matchAll(/\bicon\s*:\s*['"]([A-Za-z0-9_]+)['"]/g)) {
    const name = match[1]
    if (!resolve(name)) {
      if (!missing.has(name)) missing.set(name, new Set())
      missing.get(name).add(file)
    }
  }
}

console.log(`图标库 ${library.size} 个，别名 ${Object.keys(ALIASES).length} 个`)
if (missing.size) {
  console.log('未解析的图标名：')
  for (const [name, where] of missing) console.log(`  ${name}  <-  ${[...where].join(', ')}`)
} else {
  console.log('所有静态引用的图标名均可解析')
}
console.log('动态传入的名称（需人工确认取值）：')
for (const item of dynamic) console.log('  ' + item)

/* ---------- 双色图标契约（--icon-accent） ----------
   第二色只认语义变量：图标节点里出现写死色值就算违规；变量没定义则双色会静默变黑。 */
const globalCss = readFileSync('src/styles/global.css', 'utf8')
const iconSource = readFileSync('src/icons/tablerSource.tsx', 'utf8')

if (!/--icon-accent\s*:/.test(globalCss)) {
  console.log('❌ global.css 未定义 --icon-accent，双色图标的第二色会退化成黑色')
  errors += 1
}

const hardcodedFills = [...iconSource.matchAll(/fill=\\?"(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\))"/g)]
if (hardcodedFills.length) {
  console.log(`❌ 图标节点里有 ${hardcodedFills.length} 处写死色值，第二色请用 fill="var(--icon-accent)"`)
  for (const item of hardcodedFills.slice(0, 5)) console.log('  ' + item[0])
  errors += 1
}

const accentIcons = new Set([...iconSource.matchAll(/"([a-z0-9-]+)": \{ zh:[^\n]*?var\(--icon-accent\)/g)].map((m) => m[1]))
if (accentIcons.size) console.log(`双色图标 ${accentIcons.size} 个：${[...accentIcons].join('、')}`)

/* 自绘目录：24 视框 + 节点不带描边属性 */
const customDir = 'src/icons/custom'
if (existsSync(customDir)) {
  const files = readdirSync(customDir).filter((name) => name.endsWith('.svg'))
  for (const name of files) {
    const svg = readFileSync(join(customDir, name), 'utf8')
    if (!/viewBox="0 0 24 24"/.test(svg)) {
      console.log(`❌ ${name} 不是 24 视框（viewBox 必须 0 0 24 24）`)
      errors += 1
    }
    const body = svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1)
    if (/stroke(-width|-linecap|-linejoin)?="/.test(body)) {
      console.log(`❌ ${name} 的绘制节点上带描边属性，描边由 <Icon> 统一施加`)
      errors += 1
    }
  }
  console.log(`自绘图标 ${files.length} 个（${customDir}）`)
}

if (errors) {
  console.log(`图标契约校验未通过：${errors} 项`)
  process.exit(1)
}
console.log('图标契约校验通过（描边口径、双色变量、自绘文件）')
