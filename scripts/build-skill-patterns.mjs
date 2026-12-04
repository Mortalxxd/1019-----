#!/usr/bin/env node
/**
 * 生成页面模式知识库：.github/skills/tb-ds-pages/references/tb-ds/v1/patterns.md
 *
 * 来源：vue/src/pages/*.vue（真实页面）+ vue/src/pages/registry.ts（路径登记）
 * 统计每个页面实际用到哪些中台组件、用了多少 .card / .demo-block，据此给出「7 类后台页面」的真实映射，
 * 而不是凭想象写。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fingerprint, fingerprintLine, SOURCE_GROUPS } from './lib/skill-fingerprint.mjs'

const ROOT = process.cwd()
const PAGES_DIR = path.join(ROOT, 'vue/src/pages')
const REGISTRY_TS = path.join(ROOT, 'vue/src/pages/registry.ts')
const OUT = path.join(ROOT, '.github/skills/tb-ds-pages/references/tb-ds/v1/patterns.md')

const registry = fs.readFileSync(REGISTRY_TS, 'utf8')
const pagePath = new Map()
for (const m of registry.matchAll(/'([^']+)':\s*(\w+Page),/g)) pagePath.set(m[2], m[1])

const pages = []
for (const file of fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith('.vue'))) {
  const src = fs.readFileSync(path.join(PAGES_DIR, file), 'utf8')
  const name = file.replace('.vue', '')
  const comps = new Set()
  for (const m of src.matchAll(/import\s+(\w+)\s+from\s+'@ds-vue\/(?:components|icons)\/([\w]+)\.vue'/g)) comps.add(m[2])
  for (const m of src.matchAll(/import\s*\{([^}]+)\}\s*from\s*'@ds-vue'/g)) {
    for (const part of m[1].split(',')) {
      const n = part.trim()
      if (/^[A-Z]\w*$/.test(n)) comps.add(n)
    }
  }
  const count = (re) => (src.match(re) ?? []).length
  pages.push({
    name,
    file,
    route: pagePath.get(name) ?? null,
    comps: [...comps].sort(),
    cards: count(/class="card"/g),
    demoBlocks: count(/class="demo-block"/g),
    demoPanels: count(/class="demo-panel"/g),
    hasTable: /<DataTable/.test(src),
    hasForm: /<Form\b/.test(src),
    hasModalOrDrawer: /<(Modal|Drawer)\b/.test(src),
  })
}

const ROLES = [
  { role: '数据列表页', page: 'TablePage', why: '表格 + 分页 + 空态/加载态的真实组合' },
  { role: '查询筛选页', page: 'InputPage', why: '表单控件成组出现 + 校验错误态' },
  { role: '新增编辑表单', page: 'FormPage', why: 'Form/FormItem + 校验 + 底部操作条' },
  { role: '详情页', page: 'DescriptionsPage', why: '描述列表 + 分节卡片' },
  { role: '统计看板', page: 'ChartPage', why: 'Chart 九图形 + Statistic/StatCard + 栅格' },
  { role: '配置管理页', page: 'MenuPage', why: '左侧菜单/树 + 右侧配置项' },
  { role: '多步骤业务页', page: 'StepsPage', why: '步骤条 + 分步内容 + 底部操作' },
]

const L = []
L.push('# 页面模式（真实页面反推）')
L.push('')
L.push('> **本文件由 `scripts/build-skill-patterns.mjs` 生成，不要手改。**')
L.push('> 来源：`vue/src/pages/*.vue` + `vue/src/pages/registry.ts`')
L.push(fingerprintLine(fingerprint(ROOT, SOURCE_GROUPS.patterns(ROOT))))
L.push(`> 规模：**${pages.length}** 个页面，其中登记路由 **${pages.filter((p) => p.route).length}** 个`)
L.push('')
L.push('## 0. 标准页面骨架')
L.push('')
L.push('```vue')
L.push('<template>')
L.push('  <div class="page">')
L.push('    <div>')
L.push('      <h1 class="page-title">页面标题</h1>')
L.push('      <p class="page-desc">一句话说清这一页解决什么问题</p>')
L.push('      <div class="page-header-extra"><Button variant="primary">新建</Button></div>')
L.push('    </div>')
L.push('')
L.push('    <section class="card">')
L.push('      <div class="section-head">')
L.push('        <h2 class="section-title">区块标题</h2>')
L.push('        <p class="section-desc">这一组内容是什么、为什么需要</p>')
L.push('      </div>')
L.push('      <!-- 筛选区 / 列表 / 表单 -->')
L.push('    </section>')
L.push('  </div>')
L.push('</template>')
L.push('```')
L.push('')
L.push('- `.page` / `.page-title` / `.page-desc` / `.page-header-extra` / `.card` / `.section-head` / `.section-title` / `.section-desc` / `.section-footnote` 都在 `pages.css` / `global.css` 里，直接用。')
L.push('- 页头**不要**找 `PageHeader` 组件：它只存在于演示站（`vue/src/components/PageHeader.vue`），不在 `@jiaotongbang/ds-vue` 包里。')
L.push('- **不要**自己写 `<div style="padding: 24px">` 代替 `.card`。')
L.push('')
L.push('## 1. 七类页面 → 真实样例页 → 实际用到的组件')
L.push('')
L.push('| 页面类型 | 样例页（源码） | 路由 | 该页实际用到的中台组件 |')
L.push('| --- | --- | --- | --- |')
for (const role of ROLES) {
  const page = pages.find((p) => p.name === role.page)
  if (!page) {
    L.push(`| ${role.role} | —（未找到 ${role.page}.vue） | — | — |`)
    continue
  }
  L.push(
    `| ${role.role} | \`vue/src/pages/${page.file}\` | ${page.route ? '`' + page.route + '`' : '—'} | ${
      page.comps.map((c) => '`' + c + '`').join(' ') || '—'
    } |`,
  )
}
L.push('')
L.push('> 说明：这张表只描述「样例页现在怎么写的」，不代表唯一写法。新增页面时可以沿用，但组件选型仍要按 `index.md` 的缺口表判断。')
L.push('')
L.push('## 2. 组件在页面里的出现频次（Top 30）')
L.push('')
const freq = new Map()
for (const page of pages) for (const c of page.comps) freq.set(c, (freq.get(c) ?? 0) + 1)
L.push('| 组件 | 出现在几个页面 |')
L.push('| --- | --- |')
for (const [comp, n] of [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30)) {
  L.push(`| \`${comp}\` | ${n} |`)
}
L.push('')
L.push('## 3. 页面结构密度（用来判断「一页几张卡」）')
L.push('')
L.push('| 页面 | 路由 | .card | .demo-block | .demo-panel |')
L.push('| --- | --- | --- | --- | --- |')
for (const page of pages.filter((p) => p.route).sort((a, b) => b.cards - a.cards).slice(0, 20)) {
  L.push(`| \`${page.name}\` | \`${page.route}\` | ${page.cards} | ${page.demoBlocks} | ${page.demoPanels} |`)
}
L.push('')
L.push('## 4. 生成页面时的硬规则')
L.push('')
L.push('1. 根节点 `.page`，内容分块 `.card`，每块开头 `.section-head`。')
L.push('2. 颜色/间距/字号/圆角/阴影只用 `--*` 变量（见 `tokens.md`）。')
L.push('3. 通用控件用组件，不用裸标签 + 类名（见 `index.md` 与 `classes.md`）。')
L.push('4. 四态必填：空（`Empty`）、加载（`Skeleton`/`Spinner`）、错误（`Alert`）、无权限（`Result`）。')
L.push('5. 数据用本地 mock：`const rows = ref([...])` + `// TODO 替换为接口`，不要凭空生成 `api/`、`store/`。')
L.push('6. 弹窗内有页签 → 必须 grid 叠放 + `visibility: hidden`（`AGENTS.md` H1–H6），禁 `display:none`。')
L.push('')
L.push('## 5. 自检（生成完先自己过一遍）')
L.push('')
L.push('```bash')
L.push("# 不该出现的东西")
L.push("grep -nE '#[0-9a-fA-F]{6}|rgb\\(|font-size:[[:space:]]*[0-9]+px' <生成的页面>")
L.push("grep -n 'class=\"ds-btn' <生成的页面>      # 裸标签冒充组件")
L.push('grep -nE \'Icon name=\"[^\"]+\"\' <生成的页面>   # 逐个对照 icons.md')
L.push('```')
L.push('')

fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, L.join('\n'), 'utf8')
console.log(`✓ patterns.md：${pages.length} 页 / 登记路由 ${pages.filter((p) => p.route).length} / 组件频次 Top1=${[...freq.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]}`)
