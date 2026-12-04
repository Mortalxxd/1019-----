#!/usr/bin/env node
/**
 * Skill 静态校验（不需要 LLM、不需要跑业务端）。
 *
 * 断言（见 KNOWN_CHECKS）：
 *  1 代码块里的组件名必须真实导出（barrel / 类型 / 函数）
 *  2 提到的 ds-* 类名必须在 pages.css 里有样式
 *  3 提到的 --变量 必须在 global.css 里有定义
 *  4 <Icon name="x"> 的名字必须在图标注册表（含别名）
 *  5 references / examples 相对引用必须真实存在
 *  6 frontmatter 合规（name 与目录同名、≤64、小写连字符、description ≤1024）
 *  7 每个 SKILL.md < 500 行
 *  8 知识库「源码指纹」与当前源码一致（防止教过期 API）
 *  9 组件库 ds-vue.css 自带完整 reset
 * 10 同组控件盒高单点定义（--pg-box）
 * 11 页签面板口径写全（visibility:hidden / `panels >` 限定 / 二级页签同口径）
 * 12 弹层表单与宽度口径写全（竖排标签 / minmax(280px,1fr) / 宽度照原型）
 *
 * 用法：node scripts/verify-skill.mjs [--root <repoRoot>]
 */
import fs from 'node:fs'
import path from 'node:path'
import { fingerprint, SOURCE_GROUPS, KB_SOURCES, FINGERPRINT_RE } from './lib/skill-fingerprint.mjs'

const ROOT = path.resolve(process.argv.includes('--root') ? process.argv[process.argv.indexOf('--root') + 1] : process.cwd())
const SKILLS_DIR = path.join(ROOT, '.github/skills')
const read = (p) => fs.readFileSync(p, 'utf8')
const problems = []
const fail = (check, msg) => problems.push(`[${check}] ${msg}`)

/* ---------- 事实集合 ---------- */
const indexTs = read(path.join(ROOT, 'packages/ds-vue/src/index.ts'))
const components = new Set()
for (const m of indexTs.matchAll(/export\s*\{\s*default\s+as\s+(\w+)\s*\}/g)) components.add(m[1])
const typeNames = new Set(
  [...indexTs.matchAll(/export\s+type\s*\{([^}]+)\}/g)].flatMap((m) =>
    m[1].split(',').map((s) => s.trim()).filter(Boolean),
  ),
)
const fnNames = new Set(
  [...indexTs.matchAll(/export\s*\{\s*([\w\s,]+)\s*\}\s*from/g)]
    .filter((m) => !/default as/.test(m[1]))
    .flatMap((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean)),
)
const allowedIdents = new Set([...components, ...typeNames, ...fnNames])

const pagesCss = read(path.join(ROOT, 'src/styles/pages.css')) + read(path.join(ROOT, 'src/styles/global.css'))
const classNames = new Set([...pagesCss.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1]))

const tokensJson = JSON.parse(read(path.join(SKILLS_DIR, 'tb-ds-tokens/references/tb-ds/v1/tokens.json')))
const tokenNames = new Set(tokensJson.groups.flatMap((g) => g.items.map((i) => i.token)))
const iconSrc = read(path.join(ROOT, 'packages/ds-vue/src/icons/tablerSource.ts'))
const iconNames = new Set([
  ...[...iconSrc.matchAll(/^\s*"([\w-]+)":\s*\{[^\n]*zh:/gm)].map((m) => m[1]),
  ...[...iconSrc.matchAll(/^\s*"([\w-]+)":\s*"([\w-]+)",\s*$/gm)].map((m) => m[1]),
])

/* ---------- 逐个 skill 检查 ---------- */
const skillDirs = fs.readdirSync(SKILLS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
if (!skillDirs.length) fail('6', '.github/skills 下没有任何 skill 目录')

const KNOWN_CHECKS = {
  1: '组件名',
  2: '类名',
  3: '变量',
  4: '图标',
  5: '引用路径',
  6: 'frontmatter',
  7: '行数',
  8: '源码指纹',
  9: '组件库 reset',
  10: '同组控件盒高',
  11: '页签面板口径',
  12: '弹层表单口径',
  13: '外壳与目录页口径',
  14: '浮层 open 绑定',
  15: '块间距口径',
  16: '应用图标磁贴',
  17: '外壳滚动归属',
  18: '图标与文本对齐',
  19: '浮层选项口径',
  20: '满屏弹层/页签单线/占位居中',
}

for (const dir of skillDirs) {
  const skillFile = path.join(SKILLS_DIR, dir, 'SKILL.md')
  if (!fs.existsSync(skillFile)) {
    fail('6', `${dir}/SKILL.md 不存在`)
    continue
  }
  const text = read(skillFile)
  const lines = text.split('\n')

  /* 6 frontmatter */
  const fmMatch = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text)
  if (!fmMatch) {
    fail('6', `${dir}/SKILL.md 缺少 YAML frontmatter`)
  } else {
    const fm = fmMatch[1]
    const name = /^name:\s*(.+)$/m.exec(fm)?.[1]?.trim()
    const description = /^description:\s*(.+)$/m.exec(fm)?.[1]?.trim()
    if (!name) fail('6', `${dir}: frontmatter 缺 name`)
    else {
      if (name !== dir) fail('6', `${dir}: name「${name}」必须与目录名一致`)
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) fail('6', `${dir}: name 只能小写字母/数字/单连字符`)
      if (name.length > 64) fail('6', `${dir}: name 超过 64 字符`)
    }
    if (!description) fail('6', `${dir}: frontmatter 缺 description`)
    else if (description.length > 1024) fail('6', `${dir}: description 超过 1024 字符（${description.length}）`)
  }

  /* 7 行数 */
  if (lines.length >= 500) fail('7', `${dir}/SKILL.md 有 ${lines.length} 行（必须 < 500）`)

  /* 1 代码块里的组件名 + import 名单（记录语言，后面 bash/sh 块里的 --flag 不算 CSS 变量） */
  const fences = [...text.matchAll(/```([\w]*)\r?\n([\s\S]*?)```/g)].map((m) => ({ lang: m[1], code: m[2] }))
  const codeTexts = fences.map((f) => f.code)
  for (const code of codeTexts) {
    for (const m of code.matchAll(/<([A-Z][\w]*)/g)) {
      if (!allowedIdents.has(m[1])) fail('1', `${dir}: 代码里用了未导出的组件 <${m[1]}>`)
    }
    for (const m of code.matchAll(/import\s*\{([^}]+)\}\s*from\s*'@jiaotongbang\/ds-vue'/g)) {
      for (const part of m[1].split(',')) {
        const n = part.trim().split(/\s+as\s+/)[0].trim()
        if (n && !allowedIdents.has(n)) fail('1', `${dir}: import 里出现未导出成员 ${n}`)
      }
    }
  }

  /* 2 类名（正文只认 .ds-* 写法；代码块只认静态 class="..."，跳过 :class 动态绑定） */
  for (const line of lines) {
    if (line.includes('no-verify')) continue
    for (const m of line.matchAll(/\.(ds-[a-z0-9-]+)/g)) {
      if (!classNames.has(m[1])) fail('2', `${dir}: 类名 .${m[1]} 在 pages.css 里没有样式`)
    }
  }
  for (const { code } of fences) {
    for (const line of code.split('\n')) {
      if (line.includes('no-verify')) continue
      for (const m of line.matchAll(/(?<![:\w])class="([^"]+)"/g)) {
        for (const cls of m[1].split(/\s+/).filter(Boolean)) {
          if (cls.includes('{') || cls.includes('$')) continue
          if (!classNames.has(cls)) fail('2', `${dir}: 代码里用了不存在的类 .${cls}`)
        }
      }
    }
  }

  /* 3 变量真实：只认 CSS 语境里的 `var(--x)` 与 `--x:` 声明。
     以前是「扫所有 --token」，于是 `--dir` / `--against` 这类 CLI 参数要靠在 isCommandLine 里
     打补丁才不误报——补丁一漏就红。按 CSS 语境判，两类东西天然分开。 */
  for (const line of lines) {
    if (line.includes('no-verify')) continue
    for (const m of line.matchAll(/var\(\s*(--[a-z0-9][\w-]*)/g)) {
      if (!tokenNames.has(m[1])) fail('3', `${dir}: 变量 ${m[1]} 在 global.css 里没有定义`)
    }
    const decl = line.match(/(?:^|[;{\s])(--[a-z0-9][\w-]*)\s*:/)
    if (decl && !tokenNames.has(decl[1]) && !decl[1].startsWith('--ds-')) {
      fail('3', `${dir}: 变量 ${decl[1]} 在 global.css 里没有定义`)
    }
  }

  /* 4 图标（只校验 ASCII 名字；`…` 这类占位跳过） */
  for (const m of text.matchAll(/<Icon[^>]*\bname="([a-z0-9-]+)"/g)) {
    if (!iconNames.has(m[1])) fail('4', `${dir}: 图标 ${m[1]} 不在注册表里`)
  }

  /* 5 相对引用（含 <> 占位符的路径跳过；SKILL.md 所在目录为基准） */
  for (const m of text.matchAll(/`(references\/[^`\s]+|examples\/[^`\s]+)`/g)) {
    const rel = m[1].replace(/\/$/, '')
    if (rel.includes('<') || rel.includes('>')) continue
    const abs = path.join(SKILLS_DIR, dir, rel)
    if (!fs.existsSync(abs)) fail('5', `${dir}: 引用的路径不存在 ${rel}`)
  }
}

/* ---------- 8 源码指纹 ---------- */
for (const [rel, group] of Object.entries(KB_SOURCES)) {
  const abs = path.join(SKILLS_DIR, rel)
  if (!fs.existsSync(abs)) {
    fail('5', `知识库文件缺失 ${rel}`)
    continue
  }
  const content = read(abs)
  const actual = fingerprint(ROOT, SOURCE_GROUPS[group](ROOT))
  const recorded = rel.endsWith('.json')
    ? JSON.parse(content).sourceHash
    : FINGERPRINT_RE.exec(content)?.[1]
  if (!recorded) fail('8', `${rel}: 找不到「源码指纹」行，无法判断新鲜度`)
  else if (recorded !== actual) fail('8', `${rel}: 指纹 ${recorded} ≠ 当前源码 ${actual}（知识库过期，重跑 npm run skills:build）`)
}

/* ---------- 9 组件库样式必须自带 reset（业务端只引 ds-vue.css 也要拿到） ----------
   reset 源文件是 global.css 的 @reset 段，由 scripts/build-vue-css.mjs 原样收录进 ds-vue.css。
   少一条就会出现一类「改组件治不了」的 bug：漏 box-sizing 高度多算 padding、
   漏表单控件 font-family: inherit 则原生 <button> 里的文字变 Arial 13.33px。 */
const dsVueCssPath = path.join(ROOT, 'packages/ds-vue/styles/ds-vue.css')
if (!fs.existsSync(dsVueCssPath)) {
  fail('9', 'packages/ds-vue/styles/ds-vue.css 不存在（跑 npm run vue:css）')
} else {
  const dsVueCss = read(dsVueCssPath)
  const REQUIRED_RESET = [
    [/@reset:end|box-sizing\s*:\s*border-box/, 'box-sizing: border-box'],
    [/body[^{]*\{[^}]*font-family\s*:\s*var\(--font-family-base\)/, 'body { font-family: var(--font-family-base) }'],
    [/button[^{]*\{[^}]*font-family\s*:\s*inherit/, 'button, input, select, textarea { font-family: inherit }'],
  ]
  for (const [re, label] of REQUIRED_RESET) {
    if (!re.test(dsVueCss)) fail('9', `ds-vue.css 缺少 reset 中的「${label}」（业务端只引这个文件，缺了就退回浏览器默认样式）`)
  }
}

/* ---------- 10 同组控件的盒高必须单点定义（防「一行一大一小」） ----------
   Pagination 的页码 / 箭头 / 省略号 / 每页条数选择器 / 跳页输入是同一组小方盒，
   高度只能由一个变量（--pg-box）下发；写死 px 就会出现 small 档只压了页码、
   每页条数还是 28px 的一行两高。 */
const pgCss = read(path.join(ROOT, 'src/styles/pages.css'))
const PG_BOX_PARTS = [
  [/\.pg\s*\{[^}]*--pg-box\s*:/, '.pg 定义 --pg-box'],
  [/\.pg\.is-sm\s*\{[^}]*--pg-box\s*:/, '.pg.is-sm 覆盖 --pg-box'],
  [/\.pg-size\s+\.sel\s*\{[^}]*height\s*:\s*var\(--pg-box\)/, '.pg-size .sel 用 var(--pg-box)'],
  [/\.pg-jump-input\s*\{[^}]*height\s*:\s*var\(--pg-box\)/, '.pg-jump-input 用 var(--pg-box)'],
  [/\.pg-item,\s*\.pg-arrow,\s*\.pg-jump\s*\{[^}]*height\s*:\s*var\(--pg-box\)/, '.pg-item/.pg-arrow/.pg-jump 用 var(--pg-box)'],
]
for (const [re, label] of PG_BOX_PARTS) {
  if (!re.test(pgCss)) fail('10', `pages.css 分页器：${label} 缺失（盒高分散后尺寸档一定会漏，见 tb-ds-pages §7-15）`)
}

/* ---------- 11 页签面板口径必须完整（防规则被后续编辑抹掉） ----------
   只写「面板常驻」不够：不写 `>` 限定会把普通容器一起隐藏，不写二级页签同口径会漏掉
   弹窗里的分段页签。这三条缺一条，返工时就会按半条规则实现。 */
const pagesSkill = read(path.join(SKILLS_DIR, 'tb-ds-pages/SKILL.md'))
const TAB_PANEL_PARTS = [
  [/visibility\s*:\s*hidden/, '非活动面板用 visibility: hidden'],
  [/\.xx-tab-panels\s*>\s*\.xx-tab-panel|panels\s*>\s*\.\w*-panel/, '叠放规则限定父级（`panels > panel`）'],
  [/二级页签/, '二级页签同口径'],
]
for (const [re, label] of TAB_PANEL_PARTS) {
  if (!re.test(pagesSkill)) fail('11', `tb-ds-pages §6 缺少「${label}」——页签面板这四条是最容易只实现一半的地方`)
}

/* ---------- 12 弹层表单 / 弹层宽度口径必须写全 ----------
   标签做成固定宽度左列 → 长标签换行、控件被挤到 200px；
   宽度按档位拍脑袋 → Drawer 560 放不下 4 列表格，末列（状态/操作）被切。 */
const FORM_OVERLAY_PARTS = [
  [/minmax\(280px,\s*1fr\)/, '手写表单栅格 minmax(280px, 1fr)'],
  [/标签压在控件上方|layout: vertical/, '标签压在控件上方（竖排）'],
  [/弹层宽度照原型/, '弹层宽度照原型'],
]
for (const [re, label] of FORM_OVERLAY_PARTS) {
  if (!re.test(pagesSkill)) fail('12', `tb-ds-pages §3.1 缺少「${label}」`)
}

/* ---------- 13 外壳与目录页口径必须写全 ----------
   「顶栏一级目录 + 左栏同名分组」重复一遍、一级目录被硬切成半截字、KPI 掉成 3+1、
   空态只写一种 —— 这四类都不是编译能发现的。 */
const SHELL_DECK_PARTS = [
  [/模块侧栏/, '模块侧栏 vs 全局菜单的裁决'],
  [/右缘\s*32px\s*渐隐|折进「更多」/, '一级目录溢出时的处理（渐隐 / 更多）'],
  [/minmax\(160px,\s*1fr\)/, 'KPI 一行排满的栅格'],
  [/首个空/, '空态双分支（首个空 / 筛选空）'],
]
for (const [re, label] of SHELL_DECK_PARTS) {
  if (!re.test(pagesSkill)) fail('13', `tb-ds-pages 缺少「${label}」口径`)
}

/* ---------- 14 浮层组件的 open 绑定方式必须一致 ----------
   Drawer 早期只有 `open` prop + `close` 事件，父级写 `v-model:open` 关不掉——
   这是「照 Modal 的写法写 Drawer 就一定踩」的组件级缺陷，靠人记不住，只能断言。 */
const OVERLAY_OPEN = ['Modal', 'Drawer', 'AppDrawer']
for (const name of OVERLAY_OPEN) {
  const file = path.join(ROOT, `packages/ds-vue/src/components/${name}.vue`)
  if (!fs.existsSync(file)) continue
  const src = read(file)
  if (!/defineModel<boolean>\(\s*'open'/.test(src)) {
    fail('14', `${name}.vue 没把 open 做成 \`defineModel<boolean>('open'…)\`：父级写 v-model:open 会关不掉（Modal / Drawer 必须同口径）`)
  }
}

/* ---------- 15 块间距口径必须写全（含可执行的验收脚本） ----------
   「模块之间贴死 0px」已复发多次：容器没 gap、靠子元素 margin 顶，reset 一清就 0。
   只在正文写一句没用 —— ① 必须点名 `.stack` 三档；② 必须写明「多列布局的每一列自己也要 stack」
   （grid 的 gap 管不到列内，这正是最近一次事故的形态）；③ acceptance.md 必须留一段能直接跑的
   测量脚本，否则验收只能靠肉眼扫一屏。 */
if (!pagesSkill.includes('### 0.6')) fail('15', 'tb-ds-pages 缺少 §0.6「块间距只认父级 gap」小节')
const SPACING_PARTS = [
  [/\.stack-tight/, '`.stack-tight` 三档骨架类'],
  [/管不到列内部|每一列也要/, '「多列布局的每一列自己也要 stack」'],
  [/禁止三种拼法|不要给子组件传/, '禁止用 margin 拼间距'],
]
for (const [re, label] of SPACING_PARTS) {
  if (!re.test(pagesSkill)) fail('15', `tb-ds-pages §0.6 缺少「${label}」`)
}
const acceptanceMd = path.join(SKILLS_DIR, 'tb-ds-pages/references/acceptance.md')
if (fs.existsSync(acceptanceMd)) {
  const acc = read(acceptanceMd)
  if (!/间距体检/.test(acc)) fail('15', 'references/acceptance.md 缺少「间距体检」验收项')
  if (!/console\.table/.test(acc)) fail('15', 'references/acceptance.md 的间距体检缺可执行脚本（应能粘进 Console 直接跑）')
}

/* ---------- 16 应用图标磁贴口径必须写全 ----------
   图标风格是设计稿定死的：渐变圆角方块 + 白图形。旧口径（`-bg` 浅底 + `-text` 同色图标）
   写在 tokens skill 里，AI 就会照抄成标签画法，一页里出现两种图标风格。 */
const tokensSkill = read(path.join(SKILLS_DIR, 'tb-ds-tokens/SKILL.md'))
const ICON_TILE_PARTS = [
  [/--app-tile-/, '`--app-tile-{tone}` 渐变变量'],
  [/\.app-icon/, '`.app-icon` 骨架类'],
  [/180deg|上浅下深/, '渐变方向（上浅下深，180deg）'],
]
for (const [re, label] of ICON_TILE_PARTS) {
  if (!re.test(tokensSkill)) fail('16', `tb-ds-tokens 缺少「${label}」——应用图标磁贴口径就断在这`)
}
if (!/\.app-icon/.test(pagesSkill)) fail('16', 'tb-ds-pages 没提 `.app-icon`（卡片图腾会退回浅底彩图标）')

const acceptanceMdRest = path.join(SKILLS_DIR, 'tb-ds-pages/references/acceptance.md')
if (fs.existsSync(acceptanceMdRest)) {
  const acc = read(acceptanceMdRest)
  if (!/外壳滚动归属/.test(acc)) fail('17', 'references/acceptance.md 缺少「外壳滚动归属与滚动条稳定」验收项')
  if (!/scrollbar-gutter:\s*stable/.test(acc)) fail('17', 'acceptance.md 必须写明内容区 `scrollbar-gutter: stable`（否则开关弹窗宽度抖）')
  if (!/min-height:\s*100vh/.test(acc)) fail('17', 'acceptance.md 必须点出 `min-height: 100vh` 这个错法（写成它就会整页滚）')
}
const shellScrollParts = [
  [/100dvh/, '外壳 `height: 100dvh`'],
  [/min-height:\s*0/, '中间层 `min-height: 0`'],
  [/scrollbar-gutter:\s*stable/, '内容区 `scrollbar-gutter: stable`'],
]
for (const [re, label] of shellScrollParts) {
  if (!re.test(pagesSkill)) fail('17', `tb-ds-pages §0.3 缺少「${label}」——外壳滚动归属写不全，顶栏侧栏就会跟着滚`)
}

const iconAlignParts = [
  [/--alert-line/, '图标盒高引用 `--alert-line`'],
  [/align-items:\s*center/, '单行形态 `align-items: center`'],
]
for (const [re, label] of iconAlignParts) {
  if (!re.test(read(path.join(ROOT, 'src/styles/pages.css')))) fail('18', `pages.css 缺少「${label}」——图标与文本会退回顶对齐`)
}

/* ---------- 19 浮层选项的文字色与悬停底必须与 Dropdown 一致 ----------
   Select 曾用 text-2 + fill-1：选项整列发灰、白底弹窗上几乎看不出鼠标在哪。
   Dropdown 早就是 text-1 + fill-2，两个浮层口径必须同源，否则同一页两种观感。
   选中项例外：它的选中底色已经是反馈，悬停不得再加深，否则同一列出现两种蓝。 */
const pagesCssForSelect = read(path.join(ROOT, 'src/styles/pages.css'))
const selOptionBlock = /\.sel-option\s*\{[^}]*\}/.exec(pagesCssForSelect)?.[0] ?? ''
if (!/color:\s*var\(--color-text-1\)/.test(selOptionBlock)) {
  fail('19', '`.sel-option` 的文字色必须是 `--color-text-1`（用 text-2 会让整列选项发灰）')
}
const selHoverBlock = /\.sel-option:hover[\s\S]{0,200}?\}/.exec(pagesCssForSelect)?.[0] ?? ''
if (!/background:\s*var\(--color-fill-2\)/.test(selHoverBlock)) {
  fail('19', '`.sel-option` 悬停底必须是 `--color-fill-2`（fill-1 在白底弹窗上看不出来）')
}
const selSelectedHoverBlock = /\.sel-option\.is-selected:hover[\s\S]{0,200}?\}/.exec(pagesCssForSelect)?.[0] ?? ''
if (/--color-primary-bg-hover/.test(selSelectedHoverBlock)) {
  fail('19', '`.sel-option.is-selected` 悬停不得加深底色（会变成第二种蓝，看着像又选了一行）')
}

/* ---------- 20 满屏弹层必须留边 + 占位文字居中 + 页签单线：三条规则要留在 skill 里 ----------
   用户明确否掉「纯满屏不留空隙」的弹层；另两条是同一批验收里抓到的真实错位。
   页面级写法由 verify-skill-examples 拦，这里守住「规则本身不被删」。 */
const pagesSkillDoc = read(path.join(ROOT, '.github/skills/tb-ds-pages/SKILL.md'))
const acceptDoc = read(path.join(ROOT, '.github/skills/tb-ds-pages/references/acceptance.md'))
const componentsSkillDoc = read(path.join(ROOT, '.github/skills/tb-ds-components/SKILL.md'))
if (!/calc\(100vw - 120px\)/.test(pagesSkillDoc)) {
  fail('20', '`tb-ds-pages` §6 必须写明满屏弹层留边口径（宽 `calc(100vw - 120px)`、高 `calc(100vh - 90px)`）')
}
if (!/13\.1 满屏弹层必须留边/.test(acceptDoc)) {
  fail('20', '`acceptance.md` 缺 §13.1「满屏弹层必须留边」验收脚本')
}
if (!/13\.2 页签条只能有一条线/.test(acceptDoc)) {
  fail('20', '`acceptance.md` 缺 §13.2「页签条只能有一条线」验收脚本')
}
if (!/:deep\(\.tabs\)/.test(componentsSkillDoc) || !/display: flex; align-items: center/.test(componentsSkillDoc)) {
  fail('20', '`tb-ds-components` §5 反模式必须同时写「自造页签容器要关 .tabs 线」与「模拟输入框用 flex 居中」')
}
if (!/--z-modal/.test(componentsSkillDoc) || !/14\.1 量层级/.test(acceptDoc)) {
  fail('20', '层级口径必须留在 skill 里：`tb-ds-components` §5 要写 `--z-modal` 层级表，`acceptance.md` 要有 §14「大弹窗里再开弹窗」')
}

/* ---------- 输出 ---------- */
if (problems.length) {
  console.error(`✗ verify-skill 发现 ${problems.length} 个问题：`)
  const grouped = new Map()
  for (const p of problems) {
    const key = p.slice(1, 2)
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key).push(p)
  }
  for (const [key, list] of [...grouped.entries()].sort()) {
    console.error(`\n  — ${key} ${KNOWN_CHECKS[key] ?? ''}（${list.length}）`)
    for (const p of list.slice(0, 40)) console.error(`    ${p}`)
    if (list.length > 40) console.error(`    … 还有 ${list.length - 40} 条`)
  }
  process.exitCode = 1
} else {
  console.log(
    `✓ verify-skill ${Object.keys(KNOWN_CHECKS).length} 条断言全通过：${skillDirs.length} 个 skill / ${components.size} 组件 / ${classNames.size} 类名（含页面骨架）/ ${tokenNames.size} 变量 / ${iconNames.size} 图标名（含别名）`,
  )
}
