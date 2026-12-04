#!/usr/bin/env node
/**
 * 把 React 版规范站的目录结构（src/components/AppLayout.tsx 的 NAV_GROUPS）原样搬给 Vue 演示站，
 * 保证两套站点的左侧目录完全一致，不用手工抄一遍。
 *
 * 用法：node scripts/build-vue-nav.mjs
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SRC = path.join(ROOT, 'src/components/AppLayout.tsx')
const OUT = path.join(ROOT, 'vue/src/data/nav.ts')

const source = fs.readFileSync(SRC, 'utf8').replace(/\r\n/g, '\n')
const start = source.indexOf('const NAV_GROUPS: NavGroup[] = [')
if (start < 0) throw new Error('未找到 NAV_GROUPS')

const arrayStart = source.indexOf('= [', start) + 2
if (arrayStart < 2) throw new Error('未找到 NAV_GROUPS 的数组起始')

let depth = 0
let end = -1
for (let i = arrayStart; i < source.length; i += 1) {
  if (source[i] === '[') depth += 1
  else if (source[i] === ']') {
    depth -= 1
    if (depth === 0) {
      end = i + 1
      break
    }
  }
}
if (end < 0) throw new Error('NAV_GROUPS 数组未闭合')

const literal = source.slice(arrayStart, end)

const out = `// 由 scripts/build-vue-nav.mjs 自动生成，请勿手工修改。
// 唯一真相：src/components/AppLayout.tsx 的 NAV_GROUPS（React 版规范站目录）。

export interface NavChild {
  label: string
  /** 对应英文名，与中文名之间用一个空格分隔 */
  en: string
  path: string
}

export interface NavSubGroup {
  key: string
  label: string
  children: NavChild[]
}

export interface NavGroup {
  key: string
  label: string
  children?: NavChild[]
  subGroups?: NavSubGroup[]
}

export const NAV_GROUPS: NavGroup[] = ${literal}

/** 摊平成一维：目录里出现的每一项都能被路由与搜索找到 */
export const NAV_FLAT: Array<NavChild & { group: string; section?: string }> = [
  { label: '首页', en: 'Home', path: '/', group: '概览' },
  ...NAV_GROUPS.flatMap((group) =>
    group.children
      ? group.children.map((child) => ({ ...child, group: group.label }))
      : (group.subGroups ?? []).flatMap((subGroup) =>
          subGroup.children.map((child) => ({ ...child, group: group.label, section: subGroup.label })),
        ),
  ),
]
`

fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, out, 'utf8')

const count = (literal.match(/path: '/g) || []).length
console.log(`已生成 ${path.relative(ROOT, OUT)}：${count} 个页面目录项`)
