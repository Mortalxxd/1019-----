/**
 * 图标图形来源的唯一定义：先读 src/icons/custom（自绘），取不到再回落 @tabler/icons。
 *
 * build-tabler-icons.mjs（生成 src/icons/tablerSource.tsx）与 build-icon-picker.mjs
 * （生成 中台图标选择器.html）必须共用这一份，否则两边会漏掉同一批图标。
 */
import { readFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const iconsDir = resolve(root, 'node_modules/@tabler/icons/icons')

export const outlineDir = resolve(iconsDir, 'outline')
export const filledDir = resolve(iconsDir, 'filled')
/** 本项目自绘图标目录，实心版命名为 `<name>-filled.svg` */
export const customDir = resolve(root, 'src/icons/custom')

/** 读取 SVG 并只保留绘制节点，去掉外层 svg 与透明背景路径 */
export function readInner(dir, name) {
  const file = resolve(dir, `${name}.svg`)
  if (!existsSync(file)) return null
  return readFileSync(file, 'utf8')
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/<path\s+stroke="none"\s+d="M0 0h24v24H0z"\s+fill="none"\s*\/>/g, '')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

/**
 * 自绘图标：剥壳后只删掉会污染全局的 `class` / `id`。
 * 自绘文件必须是 24 视框、节点不带描边属性（描边由 <Icon> 统一施加）。
 */
export function readCustom(name, { warn = console.warn } = {}) {
  const raw = readInner(customDir, name)
  if (!raw) return null
  const node = raw.replace(/\s(class|id)="[^"]*"/g, '').trim()
  if (/stroke(-width|-linecap|-linejoin)?="/.test(node)) {
    warn(`自绘图标 ${name} 的节点上带描边属性，会与中台描边冲突，请删掉`)
  }
  if (/fill="#|fill="rgb|style="/.test(node)) {
    warn(`自绘图标 ${name} 里出现写死色值，第二色请用 fill="var(--icon-accent)"`)
  }
  return node
}

/** 本地自绘优先，取不到再回落 @tabler/icons；返回 { node, custom } 或 null */
export function readIcon(name, variant, options) {
  const custom = variant === 'filled' ? readCustom(`${name}-filled`, options) : readCustom(name, options)
  if (custom) return { node: custom, custom: true }
  const node = readInner(variant === 'filled' ? filledDir : outlineDir, name)
  return node ? { node, custom: false } : null
}
