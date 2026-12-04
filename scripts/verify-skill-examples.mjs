#!/usr/bin/env node
/**
 * 校验 tb-ds-pages 的示例页面（examples/*.vue）。
 *
 * 不做完整类型检查，只做「能否编译 + 有没有写错 API」的确定性检查：
 *  1 能被 @vue/compiler-sfc 解析（模板语法正确）
 *  2 用到的组件都在 barrel 导出里
 *  3 每个属性都必须是该组件真实存在的 prop（或全局属性）
 *  4 class 里的类名必须在 pages.css / global.css 里有样式（或在本文件 <style> 里自己定义）
 *  5 不允许出现色值字面量与 px 字号（样式里）
 *  6 根节点必须是 .page
 *  7 从 @jiaotongbang/ds-vue 的具名导入必须是真实导出
 *
 * 用法：node scripts/verify-skill-examples.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const ROOT = process.cwd()
const DEFAULT_EXAMPLES = path.join(ROOT, '.github/skills/tb-ds-pages/examples')
const KB_COMPONENTS = path.join(ROOT, '.github/skills/tb-ds-components/references/tb-ds/v1/components')

/* 支持 --dir <目录>（可重复）或位置参数，默认查 skill 自带示例。
   例：node scripts/verify-skill-examples.mjs --dir vue/src/examples */
const argDirs = []
let againstPath = ''
let againstRoute = ''
const shellPaths = []
const extraCss = []
for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i]
  if (arg === '--dir' && process.argv[i + 1]) {
    argDirs.push(process.argv[++i])
  } else if (arg === '--against' && process.argv[i + 1]) {
    againstPath = process.argv[++i]
  } else if (arg === '--route' && process.argv[i + 1]) {
    againstRoute = process.argv[++i]
  } else if (arg === '--shell' && process.argv[i + 1]) {
    shellPaths.push(process.argv[++i])
  } else if (arg === '--css' && process.argv[i + 1]) {
    extraCss.push(process.argv[++i])
  } else if (!arg.startsWith('--')) {
    argDirs.push(arg)
  }
}
const TARGET_DIRS = (argDirs.length ? argDirs : [DEFAULT_EXAMPLES]).map((d) => path.resolve(ROOT, d))

const requireFromVue = createRequire(path.join(ROOT, 'vue/package.json'))
const sfc = requireFromVue('@vue/compiler-sfc')

const read = (p) => fs.readFileSync(p, 'utf8')
const problems = []
const warnings = []
const fail = (file, msg) => problems.push(`${file}: ${msg}`)
const warn = (file, msg) => warnings.push(`${file}: ${msg}`)

/* ---------- 事实 ---------- */
const indexTs = read(path.join(ROOT, 'packages/ds-vue/src/index.ts'))
const barrel = new Set([...indexTs.matchAll(/export\s*\{\s*default\s+as\s+(\w+)\s*\}/g)].map((m) => m[1]))
const exportedFns = new Set(
  [...indexTs.matchAll(/export\s*\{\s*([\w\s,]+)\s*\}\s*from/g)]
    .filter((m) => !/default as/.test(m[1]))
    .flatMap((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean)),
)
const exportedTypes = new Set(
  [...indexTs.matchAll(/export\s+type\s*\{([^}]+)\}/g)].flatMap((m) => m[1].split(',').map((s) => s.trim()).filter(Boolean)),
)
const extraCssText = extraCss
  .map((p) => {
    const f = path.resolve(ROOT, p)
    if (!fs.existsSync(f)) {
      console.warn(`⚠ --css 文件不存在：${p}`)
      return ''
    }
    return read(f)
  })
  .join('\n')
const css =
  read(path.join(ROOT, 'src/styles/pages.css')) +
  read(path.join(ROOT, 'src/styles/global.css')) +
  /* 交付件自己的骨架样式表（--css 声明）。lc- / st- / dp- / sc- / ct- 这类平台前缀
     类只在该平台自己的样式表里，不读它就会把正确的骨架类判成「不存在的类」。 */
  extraCssText
const classNames = new Set([...css.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1]))

/* 骨架样式表里的 reset：**要么整段不写，要么写全**。
   reset 由 packages/ds-vue/styles/ds-vue.css 提供（源文件 global.css 的 @reset 段），
   骨架 CSS 自己抄就会漏条 —— 这个仓库已经漏过两次：
     · 漏 box-sizing → 提示条 62px、表格行 65px、四周 8px 白边
     · 漏 button,input,select,textarea { font-family: inherit } → 磁贴文字变 Arial 13.33px
   所以这里不再要求「必须有」，而是要求「有了就必须齐」。 */
if (extraCss.length) {
  /* 先剥掉注释：骨架 CSS 里常有「别抄 reset，抄漏会少 box-sizing」这类说明文字，
     不剥就会把注释当成真的 reset 片段，报出「抄了 reset 但缺三条」的假问题 */
  const cssNoComments = extraCss.map((p) => {
    const f = path.resolve(ROOT, p)
    return fs.existsSync(f) ? read(f).replace(/\/\*[\s\S]*?\*\//g, '') : ''
  }).join('\n')
  const RESET_PARTS = [
    { re: /box-sizing\s*:\s*border-box/, label: 'box-sizing: border-box' },
    /* 选择器必须“贴行首”，否则 `body` 会匹配到任意一段文字（如 `.is-body { margin: 0 }`），
       把好样式表误判成抄了一半的 reset */
    { re: /^\s*\*?\s*,?\s*(?:html\s*,\s*)?body\s*(?:,[^{]*)?\{[^}]*margin\s*:\s*0/m, label: 'body { margin: 0 }' },
    { re: /^\s*(?:html\s*,\s*)?body\s*(?:,[^{]*)?\{[^}]*font-family\s*:\s*var\(--font-family-base\)/m, label: 'body { font-family: var(--font-family-base) }' },
    { re: /^\s*button\s*,[^{]*\{[^}]*font-family\s*:\s*inherit/m, label: 'button, input, select, textarea { font-family: inherit }' },
  ]
  const has = RESET_PARTS.filter((part) => part.re.test(cssNoComments))
  /* 出现任意一条即视为「这个骨架 CSS 在手抄 reset」，那就必须抄全 */
  if (has.length > 0 && has.length < RESET_PARTS.length) {
    const missing = RESET_PARTS.filter((part) => !part.re.test(cssNoComments)).map((part) => part.label)
    problems.push(
      `骨架样式：手抄了 reset 但少了 ${missing.join('、')}。reset 已由 ds-vue.css 提供，请整段删掉（抄一半比不抄更难查）`,
    )
  }
}

/* 如果项目 CSS 里仍自己定义了「页签容器 + 下边框」，必须配套关掉 .tabs 的下边框 */
if (extraCss.length) {
  const containerRules = [...extraCssText.matchAll(/\.([\w-]*(?:tabs|subhead|card-head)[\w-]*)\s*\{([^}]*)\}/g)]
    .filter((m) => /border-bottom\s*:\s*1px/.test(m[2]))
    .map((m) => m[1])
    .filter((cls) => cls !== 'tabs' && cls !== 'tabs-bar')
  for (const cls of new Set(containerRules)) {
    const off = new RegExp(`\\.${cls}\\s+\\.tabs\\s*\\{[^}]*border-bottom\\s*:\\s*0`)
    if (!off.test(css)) {
      problems.push(`骨架样式：\`.${cls}\` 画了下边框，但没有配套 \`.${cls} .tabs { border-bottom: 0 }\`（会与页签自带下边框叠成 2px 双线）`)
    }
  }
}

/* 页签面板：常驻挂载 + 同格叠放，四条机器规则（弹窗 / 抽屉 / 二级页签同口径）
   背景：条件渲染会让面板销毁重建 —— 表单值、表格分页、滚动位置全丢，弹窗高度还会塌回当前页签。 */
if (extraCss.length) {
  const noComments = extraCssText.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const m of noComments.matchAll(/\.([\w-]*tab-panel[\w-]*)\s*(?::not\([^)]*\))?\s*\{([^}]*)\}/g)) {
    const [, cls, body] = m
    if (/display\s*:\s*none/.test(body)) {
      problems.push(
        `骨架样式：\`.${cls}\` 用 \`display: none\` 隐藏非活动面板 —— 面板会脱离布局，高度塌成当前页签的高度。改用 \`visibility: hidden\``,
      )
    }
    if (/opacity\s*:\s*0\s*(?:;|})/.test(body)) {
      problems.push(
        `骨架样式：\`.${cls}\` 用 \`opacity: 0\` 隐藏非活动面板 —— 它仍可点、仍能被 Tab 聚焦，隐藏面板会抢键盘焦点。改用 \`visibility: hidden\``,
      )
    }
  }
  /* 叠放规则必须限定在面板容器下：直接写在 xx-panel 上，会把「只是拿它当普通容器」的弹层内容一起隐藏 */
  for (const m of noComments.matchAll(/([^{}]*)\{([^}]*visibility\s*:\s*hidden[^}]*)\}/g)) {
    const selector = m[1].replace(/\s+/g, ' ').trim()
    if (!/tab-panel|panel/.test(selector)) continue
    if (!/>/.test(selector)) {
      warnings.push(
        `骨架样式：隐藏规则「${selector}」没限定父级（缺 \`>\`）—— 弹层里把同类名当普通容器用的块会被一起隐藏。改成 \`.xx-panels > .xx-panel:not(.is-active)\``,
      )
    }
  }
}

/* 边框族与填充族不许互借（2026-12-04 收口，见 DECISIONS D-178）
   背景：浅色主题下 `fill-2`(#eff0f3) 曾被当成「最淡的分割线」用了 65 处，
   `border-*` 也被当浅底用了 33 处，于是「这条线该用哪个 token」没人说得清。
   现在：线只许 border-1..4（+ border-translucent-*），填充只许 fill-1..4（+ bg-*）。 */
function borderFillMessages(line) {
  const out = []
  if (/(^|[;{\s])border[\w-]*\s*:[^;]*var\(--color-fill-[1-4]\)/.test(line)) {
    out.push(`线用了填充色 ——「${line.trim().slice(0, 70)}」。线请用 border-1..4（最淡是 border-1）`)
  }
  if (/(^|[;{\s])background[\w-]*\s*:[^;]*var\(--color-border-[1-4]\)/.test(line)) {
    out.push(`填充用了边框色 ——「${line.trim().slice(0, 70)}」。底请用 fill-1..4（最接近的是 fill-4）`)
  }
  /* 别名回潮：删掉的两个别名不许多出来 */
  for (const gone of ['--color-border-light', '--color-border']) {
    if (new RegExp(`var\\(${gone}\\)`).test(line)) {
      out.push(`又出现了已删除的别名 ${gone}（线用 border-1、常规描边用 border-2）`)
    }
  }
  return out
}
if (extraCss.length) {
  const noComments = extraCssText.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const line of noComments.split(/\n/)) {
    for (const msg of borderFillMessages(line)) problems.push(`骨架样式：${msg}`)
  }
}

/* 图标注册表：icon="x" 里的名字必须真实存在 */
const iconSrc = read(path.join(ROOT, 'packages/ds-vue/src/icons/tablerSource.ts'))
const iconNames = new Set([
  ...[...iconSrc.matchAll(/^\s*"([\w-]+)":\s*\{[^\n]*zh:/gm)].map((m) => m[1]),
  ...[...iconSrc.matchAll(/^\s*"([\w-]+)":\s*"([\w-]+)",\s*$/gm)].map((m) => m[1]),
])

/* 变量白名单：来自知识库 tokens.json（= global.css 的 :root 与暗色块）。
   页面里 var(--x) 引用必须命中它，或命中页面自己 <style> 里定义的 --x。
   否则「禁止自造 Token」这条红线没有任何机器兜底。 */
const tokensJson = JSON.parse(read(path.join(ROOT, '.github/skills/tb-ds-tokens/references/tb-ds/v1/tokens.json')))
const tokenNames = new Set(tokensJson.groups.flatMap((g) => g.items.map((i) => i.token)))
/* 白名单外的合法来源：--ds-* 是使用方自己给组件传的自定义属性，不管 */
const isForeignVarAllowed = (name) => name.startsWith('--ds-')

/* 禁用组件清单（forbidden.md 的「- `Name` — 原因」行） */
const FORBIDDEN = new Map()
{
  const file = path.join(ROOT, '.github/skills/tb-ds-components/references/tb-ds/v1/forbidden.md')
  if (fs.existsSync(file)) {
    for (const m of read(file).matchAll(/^-\s+`(\w+)`\s*[—-]\s*(.+)$/gm)) FORBIDDEN.set(m[1], m[2].trim().slice(0, 60))
  }
}

/** 从知识库 api.md 取某组件的 prop 名集合（`v-model: foo` 里的 foo 也是 prop） */
function propsOf(component) {
  const kebab = component.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase()
  const file = path.join(KB_COMPONENTS, `${kebab}.md`)
  if (!fs.existsSync(file)) return null
  const text = read(file)
  const section = text.split('## Props')[1]?.split('## v-model')[0] ?? ''
  const props = new Set([...section.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]))
  /* v-model:open 等价于 open 这个 prop，漏了它会把正确的 v-model 用法判成编造 prop */
  const vmodel = text.split('## v-model')[1]?.split('##')[0] ?? ''
  for (const m of vmodel.matchAll(/`([\w:-]+)`/g)) {
    const raw = m[1]
    if (!raw.includes(':')) continue
    const name = raw.split(':')[1]
    if (name) props.add(name)
  }
  return props
}

/** 从知识库 api.md 取某组件真实存在的具名插槽 */
function slotsOf(component) {
  const kebab = component.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase()
  const file = path.join(KB_COMPONENTS, `${kebab}.md`)
  if (!fs.existsSync(file)) return null
  const text = read(file)
  const section = text.split('## Slots')[1]?.split('## Expose')[0] ?? ''
  const names = new Set()
  for (const m of section.matchAll(/`#([\w-]+)`/g)) names.add(m[1])
  if (section.includes('默认插槽')) names.add('default')
  return names
}

/** 取某个组件标签「子节点里」声明的具名插槽（`<template #footer>` 这类）。
    只算「最近的自定义组件祖先就是它」的那种：`<Modal><Empty><template #extra>` 里的
    `#extra` 属于 Empty，不属于 Modal —— 早先按「整段子串里出现 <template #x>」统计，
    会把内层组件的插槽算到外层头上，报出「Modal 没有插槽 #extra」这种假问题。 */
function slotRefsInChildren(tpl, comp) {
  const out = []
  const tagRe = /<(\/?)([A-Za-z][\w-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/gs
  const stack = []
  for (const m of tpl.matchAll(tagRe)) {
    const [, closing, name, attrs, selfClose] = m
    if (closing) {
      const at = stack.map((s) => s.name).lastIndexOf(name)
      if (at >= 0) stack.length = at
      continue
    }
    if (name === 'template') {
      const slot = attrs.match(/(?:^|\s)#([\w-]+)/)
      if (slot) {
        const owner = [...stack].reverse().find((s) => /^[A-Z]/.test(s.name))
        if (owner?.name === comp) out.push(slot[1])
      }
    }
    if (!selfClose && !/^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i.test(name)) {
      stack.push({ name })
    }
  }
  return out
}

/** 取若干组件标签的「内容体」（配对深度扫描，支持自闭合 / 同名嵌套）。
    用来回答「这个表格 / 这排手写表单行到底在不在弹层里」——只按文件级关键字判断会把
    页面上正常使用的 DataTable 也算进弹层的账上，警告一多就没人看了。 */
function componentBodies(tpl, comp) {
  const out = []
  const openRe = new RegExp(`<${comp}\\b((?:[^>"']|"[^"]*"|'[^']*')*?)(/?)>`, 'g')
  for (const m of tpl.matchAll(openRe)) {
    if (m[2] === '/') continue
    const bodyStart = m.index + m[0].length
    const scanRe = new RegExp(`<(/?)${comp}\\b`, 'g')
    scanRe.lastIndex = bodyStart
    let depth = 1
    let end = tpl.length
    let t
    while ((t = scanRe.exec(tpl))) {
      if (t[1] === '/') {
        depth--
        if (depth === 0) {
          end = t.index
          break
        }
      } else depth++
    }
    out.push({ attrs: m[1], body: tpl.slice(bodyStart, end) })
  }
  return out
}

const GLOBAL_ATTRS = new Set([
  'key',
  'ref',
  'ref_for',
  'class',
  'style',
  'id',
  'role',
  'slot',
  'is',
  'tabindex',
  'title',
])
const DIRECTIVE_RE = /^(v-if|v-else|v-else-if|v-for|v-show|v-once|v-pre|v-cloak|v-html|v-text|v-slot|v-bind|v-on)/

const targets = []
for (const dir of TARGET_DIRS) {
  if (!fs.existsSync(dir)) {
    console.error(`✗ 路径不存在：${path.relative(ROOT, dir) || dir}`)
    process.exit(1)
  }
  /* 允许 --dir 直接指一个 .vue 文件（之前会把文件当目录 readdir，直接抛异常） */
  if (fs.statSync(dir).isFile()) {
    if (!dir.endsWith('.vue')) {
      console.error(`✗ 不是 .vue 文件：${path.relative(ROOT, dir)}`)
      process.exit(1)
    }
    targets.push({
      dir: path.dirname(dir),
      file: path.basename(dir),
      label: path.relative(ROOT, dir).replace(/\\/g, '/'),
      abs: dir,
    })
    continue
  }
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.vue'))) {
    targets.push({ dir, file: f, label: path.relative(ROOT, path.join(dir, f)).replace(/\\/g, '/'), abs: path.join(dir, f) })
  }
}
if (!targets.length) {
  console.error('✗ 目标目录下没有 .vue 文件')
  process.exit(1)
}

for (const { file, label, abs } of targets) {
  const source = read(abs)

  /* 1 解析 + 编译模板 */
  const { descriptor, errors } = sfc.parse(source, { filename: file })
  for (const e of errors) fail(label, `SFC 解析失败：${e.message}`)
  if (descriptor.template) {
    const compiled = sfc.compileTemplate({
      source: descriptor.template.content,
      filename: file,
      id: file,
    })
    for (const e of compiled.errors ?? []) fail(label, `模板编译失败：${typeof e === 'string' ? e : e.message}`)
  }

  const script = descriptor.scriptSetup?.content ?? descriptor.script?.content ?? ''

  /* 7 具名导入真实性 */
  for (const m of script.matchAll(/import\s*\{([^}]+)\}\s*from\s*'@jiaotongbang\/ds-vue'/g)) {
    for (const raw of m[1].split(',')) {
      const name = raw.trim().split(/\s+as\s+/)[0].trim()
      if (!name) continue
      if (!barrel.has(name) && !exportedFns.has(name) && !exportedTypes.has(name)) {
        fail(label, `import 了未导出的成员 ${name}`)
      }
    }
  }

  /* 6 根节点 .page —— 只对「页面」要求；外壳 / 布局件（App.vue、*Shell.vue）不是页面 */
  const tpl = descriptor.template?.content ?? ''
  const isPageFile = /[\\/]pages[\\/]/i.test(abs) || /Page\.vue$/i.test(abs)
  if (isPageFile && !/^\s*<div\s+:?class="page(\s[^"]*)?"/m.test(tpl) && !/^\s*<div\s+:class="\['page'/m.test(tpl)) {
    fail(label, '根节点必须是 <div class="page">')
  }

  /* 6b 图标名不许动态绑定：图标库是封闭集合，`:name="expr"` 里的名字校验不到，
     拼错就静默渲染成 fallback「?」（占位页那个问号就是这么来的）。
     例外：数据驱动（`:name="app.icon"`）没法写字面量——此时要求该文件所在项目里
     有一个字面量图标池（`const APP_ICONS = ['rocket', ...]`），由本文件的「脚本字面量」那条兜底校验。 */
  for (const m of tpl.matchAll(/<Icon\b[^>]*:name="([^"]*)"/g)) {
    const expr = m[1].trim()
    if (/^[\w$]+(\.[\w$]+)*$/.test(expr) && expr.includes('.')) {
      warn(label, `<Icon :name="${expr}"> 是数据驱动的，图标名要靠字面量图标池校验（拼错只会渲染成 ? ）`)
      continue
    }
    fail(label, '<Icon> 的 name 必须写字面量（`:name="expr"` 校验不到，拼错只会渲染成 ? ）')
  }

  /* 6b2 页签条不能自己造容器：卡片头 / 弹窗头的页签用中台 `.tabs-bar`
     （它自带通栏分割线，并把 .tabs 的下边框关掉）。自己写一个 xx-card-tabs 再加 border-bottom，
     就会和 .tabs 自带的 1px 叠成 2px 双线（深浅两种灰），看起来是「页签下面压了一条灰线」。 */
  for (const m of tpl.matchAll(/class="([^"]*\b[\w-]*(?:card-tabs|tabs-head|tabs-strip)\b[^"]*)"/g)) {
    fail(label, `页签条容器用了自造类「${m[1].split(/\s+/)[0]}」，请换成中台 \`.tabs-bar\`（自带通栏分割线并关掉页签下边框）`)
  }

  /* 6b2b 自造页签容器画了自己的下边框，就必须关掉 `.tabs` 的线。
     只关一边的后果：页签区深、右侧浅，用户看到的是「页签下面多出来一条灰线」。 */
  const styleText = (descriptor.styles ?? []).map((s) => s.content).join('\n')
  if (/<Tabs\b/.test(tpl) && /border-bottom:\s*1px solid/.test(styleText) && !/\btabs-bar\b/.test(tpl)) {
    if (!/:deep\(\.tabs\)[^{]*\{[^}]*border-bottom:\s*0/.test(styleText)) {
      fail(label, '容器自己画了页签条下边框，必须同时补 `.xx :deep(.tabs) { border-bottom: 0 }`——否则两条 1px 叠成「页签区深、右侧浅」的怪线')
    }
  }

  /* 6b2c 自造全屏弹层必须留边：`role="dialog"` 的自造层铺满视口是明确否掉的形态
     （原平台最终口径：宽 calc(100vw - 120px)、高 calc(100vh - 90px)、圆角 xl、二级阴影 + 遮罩）。 */
  if (/role="dialog"/.test(tpl) && !/calc\(100vw\s*-/.test(styleText) && !/width:\s*min\(/.test(styleText)) {
    fail(label, '自造全屏弹层必须留边（宽 `calc(100vw - 120px)`、高 `calc(100vh - 90px)`），不许 `inset: 0` 铺满')
  }

  /* 6b2d 图标位不许用字符冒充：`＋ 新增` / `‹ 返回` / `→` / `▾` 这类符号既不吃 token 尺寸、
     换字体就变形、读屏还会念成「加号」。一律走 Icon 或 Button 的 icon 属性。 */
  for (const m of tpl.matchAll(/<Button\b[^>]*>([^<]*)<\/Button>/g)) {
    const text = m[1].trim()
    if (text && /[‹›←→▾▸＋+★☆]/.test(text)) {
      fail(label, `<Button> 的文字里出现符号「${text}」：图标请用 icon="…"（或 <Icon>），不要手打箭头/加号`)
    }
  }
  for (const m of tpl.matchAll(/\{\s*key:\s*'[^']*',\s*label:\s*'([^']*)'/g)) {
    if (/^[\s‹›←→〈〉/<>▾▸＋+\-—·]+$/.test(m[1])) {
      fail(label, `页签 label「${m[1]}」是符号：图标页签写 { key, icon: '…', ariaLabel: '…' }，不要拿字符当图标`)
    }
  }
  /* 6b2f 自造 fixed 浮层必须用层级 token：手写 1300/1400 会盖住中台 Modal(1010)，
     表现为「工作区里点按钮什么都没出现，其实弹窗开着、被压在下面」。
     局部层叠（30 / 2 这类非 fixed 的小数字）不在此列。 */
  for (const blk of styleText.match(/\{[^}]*position:\s*fixed[^}]*\}/g) ?? []) {
    const z = /z-index:\s*(\d+)\s*;/.exec(blk)?.[1]
    if (z && Number(z) >= 100) {
      fail(label, `fixed 浮层写了 z-index: ${z}：必须用 var(--z-mask) / var(--z-modal) 这类 token，否则会盖住中台 Modal / Drawer`)
    }
  }
  /* 6b2e 一个按钮只能有一个图标：既给 icon 属性、文字里又手打箭头 = 并排两个箭头 */
  for (const m of tpl.matchAll(/<Button\b[^>]*\sicon="[^"]*"[^>]*>([^<]*)<\/Button>/g)) {
    if (/[‹›←→▾▸]/.test(m[1])) {
      fail(label, '按钮同时有 icon 属性和文字里的箭头符号——一个按钮只留一个图标')
    }
  }

  /* 6b3 尺寸档默认 normal：`small` / `size="small"` 会让同一屏出现两套高度
     （分页器 24 vs 卡片按钮 32），用户明确要求过「没有单独指定小尺寸的，都用正常尺寸」。
     这里只提示不报错——偶尔确实需要，但每次都得是有意识的决定。 */
  const smallHits = [
    ...tpl.matchAll(/\ssmall(?=[\s/>])/g),
    ...tpl.matchAll(/\ssize="small"/g),
  ]
  if (smallHits.length) {
    warn(label, `用了 ${smallHits.length} 处小尺寸档（\`small\` / \`size="small"\`）——默认应 normal，除非用户明确要求某处最小`)
  }

  /* 6c `.page-desc` 是页级描述，只许用在 <p> 上。
     拿它当表格副行（<div class="page-desc">）会带上 8px 上边距，副行顶上多一截。 */
  for (const m of tpl.matchAll(/<(div|span)[^>]*class="[^"]*\bpage-desc\b/g)) {
    fail(label, `.page-desc 只用于页级 <p> 描述；表格里的第二行文字请用 .ds-table-sub（不带外边距）`)
  }

  /* 6d 不许用空格/&nbsp; 调间距：label 尾部空格、或模板里塞 &nbsp; 都会和组件的 4px 外边距叠加 */
  if (/&nbsp;|&#160;/.test(tpl)) {
    fail(label, '模板里出现 &nbsp;：不要用空格调间距，用 gap / margin')
  }
  for (const m of tpl.matchAll(/\blabel="([^"]*)"/g)) {
    if (/\s$/.test(m[1])) fail(label, `label「${m[1]}」尾部有空格：星号间距由 CSS 决定，不要用空格凑`)
  }

  /* 6e 弹窗里的表单：窄弹窗必须单列（否则一行两个字段、每个 200px 出头）。
     文件里既有 Modal 又有 Form 时，要求每个 Form 显式声明 :columns。 */
  if (/<Modal\b/.test(tpl) && /<Form\b/.test(tpl)) {
    for (const m of tpl.matchAll(/<Form\b[^>]*>/g)) {
      if (!/:columns=/.test(m[0])) {
        warn(label, '弹窗里的 <Form> 建议显式写 :columns（窄弹窗用 1），否则默认两列会挤')
      }
    }
  }

  /* 6f 页签面板不许条件渲染（硬规则，弹窗 / 抽屉 / 二级页签同口径）
     `<Tabs>` + `v-if="tab === 'a'"` 链看着最省事，实际把面板整个销毁重建：
       · 表单填了一半，切过去再切回来空了；表格分页回到第 1 页；面板滚动位置丢失
       · 弹窗高度塌回当前页签，切页签整窗跳动
     正确写法：面板全部常驻，外面 `.xx-tab-panels`（grid），每个面板 `grid-area: 1/1`，
     非活动加 `visibility: hidden`（仍占位撑高度、但不可见不可聚焦）。 */
  if (/<Tabs\b/.test(tpl)) {
    const tabModels = [...tpl.matchAll(/<Tabs\b[^>]*?\sv-model(?::modelValue)?="([\w$]+)"/g)].map((m) => m[1])
    const usesModel = (cond) =>
      tabModels.some((name) => new RegExp(`(^|[^\\w$])${name}([^\\w$]|$)`).test(cond))
    /* ① 面板元素自己带 v-if：常驻容器有了也没用，照样销毁重建 */
    for (const m of tpl.matchAll(/<[a-z][\w-]*\b((?:[^>"']|"[^"]*"|'[^']*')*?)>/g)) {
      const attrs = m[1]
      const cls = attrs.match(/class="([^"]*)"/)?.[1] ?? ''
      /* 只认「类名以 panel / panels 结尾」的才算面板容器：
         `xx-panel-foot` / `xx-panel-head` / `xx-panel-count` 是面板内部块，不是面板 */
      const isPanelEl = cls.split(/\s+/).some((c) => /panels?$/.test(c))
      if (!isPanelEl) continue
      const cond = attrs.match(/v-(?:else-)?if="([^"]*)"/)?.[1]
      if (cond && usesModel(cond)) {
        fail(
          label,
          `页签面板元素上写了 \`v-if="${cond.slice(0, 40)}"\`：面板容器有了也白搭，照样销毁重建。改成 \`:class="{ 'is-active': … }"\`（§6）`,
        )
      }
    }
    /* ② 整份文件压根没走「常驻面板 + is-active」→ 老写法（v-if 链），直接拦。
       前缀各家不同（`.ct-ws-panels` / `.st-tab-panels` / `.lc-mg-panels`），所以只认
       「有 panels 容器类 + 有 is-active 切换」，不绑死某个类名。 */
    const usesPanelPattern = /panels?\b/.test(tpl) && /is-active/.test(tpl)
    if (!usesPanelPattern) {
      for (const m of tpl.matchAll(/v-(?:else-)?if="([^"]*)"/g)) {
        if (!usesModel(m[1])) continue
        fail(
          label,
          `页签面板用了条件渲染 \`v-if="${m[1].slice(0, 40)}"\`：面板被销毁重建，表单值 / 分页 / 滚动位置全丢，弹窗高度还会塌。改成常驻挂载 + \`.xx-tab-panels > .xx-tab-panel.is-active\`（§6）`,
        )
        break
      }
      for (const m of tpl.matchAll(/:key="([^"]*)"/g)) {
        if (!usesModel(m[1])) continue
        fail(label, `页签面板上写了 \`:key="${m[1]}"\`：换 key 会重建面板，同「面板不许条件渲染」（§6）`)
        break
      }
    }
  }

  /* 6g 弹层里的表单：字段请用 <Form> + <FormItem>（自带竖排标签 + 2 列栅格）。
     手写 `<label><span>标签</span><Input/></label>` 行时，标签是个固定宽度的左列：
     标签一长就换行、控件被挤到 200px 出头，看起来就是「右侧一大片空白」。 */
  const overlayBodies = [
    ...componentBodies(tpl, 'Modal').map((b) => ({ comp: 'Modal', ...b })),
    ...componentBodies(tpl, 'Drawer').map((b) => ({ comp: 'Drawer', ...b })),
  ]
  if (overlayBodies.length) {
    const handRolled = overlayBodies.flatMap((b) =>
      [...b.body.matchAll(/<label\b[^>]*>\s*<span\b[^>]*>[^<]{2,14}<\/span>/g)],
    )
    if (handRolled.length >= 2 && !/<FormItem\b/.test(tpl)) {
      warn(
        label,
        `弹层里有 ${handRolled.length} 处手写「标签 + 控件」行：优先用 <Form> + <FormItem>（竖排标签、2 列栅格）。手写时标签必须是上方块，不能做成固定宽度的左列（§3.1）`,
      )
    }
  }

  /* 6h 抽屉 / 弹窗宽度照原型；里面放了表格就别用 560
     原型给的是 `size="920px"`，照组件档位写 `lg`(560) 会让 ≥5 列表格横向滚动、末列（状态/操作）被切掉。 */
  for (const { comp, attrs, body } of overlayBodies) {
    if (!/<DataTable\b/.test(body)) continue
    const width = attrs.match(/\b(?::width|size|width)="([^"]*)"/)?.[1]?.trim() ?? ''
    if (/^\d+$/.test(width) && Number(width) >= 720) continue
    if (width === 'xl') continue
    warn(
      label,
      `<${comp}> 里放了 <DataTable>，宽度却是「${width || '未写（走默认档）'}」：560/420 放不下 4 列以上的表格（会横向滚动、末列被切）。宽度照原型写数字；原型没写就按「列数 × 140 + 操作列」反推（§3.1）`,
    )
  }

  /* 2 / 3 组件与属性 */
  /* 页面自己 import 的本地组件（`../components/apps/XxxDialog.vue`）不在组件库 barrel 里，
     它们不是「未导出的组件」。只有既不在 barrel、也没在本地 import 的 PascalCase 标签才算错。 */
  const localComps = new Set(
    [...((descriptor.scriptSetup?.content ?? '') + (descriptor.script?.content ?? '')).matchAll(
      /import\s+(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*['"]\.\.?\/[^'"]*\.vue['"]/g,
    )].flatMap((m) => [
      ...(m[1] ? [m[1]] : []),
      ...(m[2] ? m[2].split(',').map((s) => s.trim().split(/\s+as\s+/).pop()).filter(Boolean) : []),
    ]),
  )
  const tagRe = /<([A-Z]\w*)((?:[^>"']|"[^"]*"|'[^']*')*?)\/?>/gs
  for (const m of tpl.matchAll(tagRe)) {
    const comp = m[1]
    if (!barrel.has(comp)) {
      if (!localComps.has(comp)) fail(label, `用了未导出的组件 <${comp}>`)
      continue
    }
    /* 用了但没 import：模板里会渲染成未知元素（页面上什么都不出），而所有校验都过得去。
       只查 barrel 里有的名字，所以不会误伤全局注册件。 */
    const importLines = (descriptor.scriptSetup?.content ?? '') + (descriptor.script?.content ?? '')
    if (!new RegExp(`\\b${comp}\\b`).test(importLines)) {
      fail(label, `<${comp}> 没有 import（模板里会渲染成未知元素，页面上什么都看不到）`)
    }
    const props = propsOf(comp)
    if (!props) {
      fail(label, `知识库缺少 ${comp} 的 api.md，无法校验属性`)
      continue
    }
    const attrsBare = m[2].replace(/"[^"]*"|'[^']*'/g, '""')
    const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
    /* 插槽名：<template #xxx> 必须在该组件真实插槽里（DataTable 的 #cell-<key> 是动态的，单独放行）。
       子标签里的 <template #x> 也算——以前只看组件标签自身的属性，
       于是「往 Alert 里塞 #footer」这种会被静默丢弃却检查不出来。 */
    const slotNames = [
      ...[...attrsBare.matchAll(/(^|\s)#([\w-]+)/g)].map((sm) => sm[2]),
      ...slotRefsInChildren(tpl, comp),
    ]
    for (const slot of slotNames) {
      if (slot.startsWith('cell-')) continue
      const slots = slotsOf(comp)
      if (slots && !slots.has(slot)) fail(label, `<${comp}> 没有插槽「#${slot}」（真实：${[...slots].join(' / ') || '无'}）`)
    }
    for (const a of attrsBare.matchAll(/(^|\s)([:@#][\w:.-]+|v-[\w:.-]+|[A-Za-z_][\w-]*)(?==|\s|$)/g)) {
      let name = a[2]
      if (name.startsWith('#')) continue
      if (name.startsWith('@')) continue
      if (name.startsWith('v-')) {
        if (DIRECTIVE_RE.test(name)) {
          if (name.startsWith('v-model')) {
            const target = name.includes(':') ? camel(name.split(':')[1]) : 'modelValue'
            if (!props.has(target)) fail(label, `<${comp}> 的 ${name} 绑定了不存在的 prop「${target}」`)
          }
          continue
        }
        continue
      }
      if (name.startsWith(':')) name = name.slice(1)
      if (name.startsWith('.')) continue
      name = camel(name)
      if (GLOBAL_ATTRS.has(name)) continue
      if (name.startsWith('aria') || name.startsWith('data')) continue
      if (!props.has(name)) fail(label, `<${comp}> 没有 prop「${name}」`)
    }
  }

  /* 6 筛选区固定样式：查询 = primary，重置 = 默认灰描边，两者都不带图标（见 SKILL §3） */
  for (const [label2, attrs] of [...tpl.matchAll(/<Button\b([^>]*)>\s*查询\s*<\/Button>/g)].map((m) => ['查询', m[1]])) {
    if (!/variant="primary"/.test(attrs)) fail(label, `筛选区「${label2}」必须是 variant="primary"`)
    if (/\sicon="/.test(attrs)) fail(label, `筛选区「${label2}」不要带图标`)
  }
  for (const [label2, attrs] of [...tpl.matchAll(/<Button\b([^>]*)>\s*重置\s*<\/Button>/g)].map((m) => ['重置', m[1]])) {
    if (/variant="(text|primary)"/.test(attrs)) fail(label, `筛选区「${label2}」必须是默认灰描边按钮（不写 variant）`)
    if (/\sicon="/.test(attrs)) fail(label, `筛选区「${label2}」不要带图标`)
  }

  /* 4 类名：中台样式表里有的算对；页面自己 <style> 里定义的布局类也算对 */
  const localClasses = new Set(
    [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].flatMap((m) =>
      [...m[1].matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((c) => c[1]),
    ),
  )
  for (const m of tpl.matchAll(/(?<![:\w])class="([^"]+)"/g)) {
    for (const cls of m[1].split(/\s+/).filter(Boolean)) {
      if (cls.includes('{') || cls.includes('$')) continue
      if (!classNames.has(cls) && !localClasses.has(cls)) fail(label, `类名 .${cls} 在样式表里不存在`)
    }
  }
  for (const m of tpl.matchAll(/\sicon="([^"]+)"/g)) {
    if (!iconNames.has(m[1])) fail(label, `图标名「${m[1]}」不在注册表里`)
  }
  /* 脚本里赋给 *icon 的字符串字面量也查一遍（如 logoIcon: 'route'） */
  for (const m of script.matchAll(/(\w*[Ii]con)\s*=\s*ref\(\s*'([\w-]+)'|(\w*[Ii]con)\s*:\s*'([\w-]+)'/g)) {
    const name = m[2] ?? m[4]
    if (name && !iconNames.has(name)) fail(label, `图标名「${name}」不在注册表里`)
  }
  /* IconPicker 的 :options 字面量数组 */
  for (const m of tpl.matchAll(/<IconPicker[^>]*:options="\[([^\]]+)\]"/g)) {
    for (const s of m[1].matchAll(/'([\w-]+)'/g)) {
      if (!iconNames.has(s[1])) fail(label, `IconPicker 选项「${s[1]}」不在图标注册表里`)
    }
  }
  for (const m of tpl.matchAll(/style="([^"]*)"/g)) {
    if (/#[0-9a-fA-F]{3,8}\b/.test(m[1])) fail(label, `style 里出现色值字面量：${m[1].slice(0, 60)}`)
    if (/font-size:\s*\d+px/.test(m[1])) fail(label, `style 里出现 px 字号：${m[1].slice(0, 60)}`)
  }
  for (const m of source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    if (/#[0-9a-fA-F]{3,8}\b/.test(m[1])) fail(label, '<style> 里出现色值字面量')
    if (/font-size:\s*\d+px/.test(m[1])) fail(label, '<style> 里出现 px 字号')
  }

  /* 10 第三方 UI 库：不判失败（§4 允许按裁决表回退），但要提示，避免整页悄悄换成 Element Plus */
  const thirdParty = [...new Set([...tpl.matchAll(/<(el|avue|vxe|van)-([a-z0-9-]+)/g)].map((m) => `${m[1]}-${m[2]}`))]
  if (thirdParty.length) {
    warn(label, `用了第三方组件 ${thirdParty.join(' ')} —— 按 tb-ds-components §4 裁决表确认是「回退」而不是「整页替换」，并写注释说明原因`)
  }
  /* 11 禁用清单（forbidden.md）：内部件/已废弃组件 */
  for (const m of tpl.matchAll(/<([A-Z]\w*)/g)) {
    if (FORBIDDEN.has(m[1])) fail(label, `用了禁用组件 <${m[1]}>（见 forbidden.md：${FORBIDDEN.get(m[1])}）`)
  }

  /* 8 变量存在性：模板与 <style> 里的 var(--x) 必须是真变量，或本文件自己定义的 */
  const localVars = new Set(
    [...source.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map((m) => m[1]),
  )
  for (const line of source.split(/\r?\n/)) {
    if (line.includes('no-verify')) continue
    for (const m of line.matchAll(/var\(\s*(--[\w-]+)/g)) {
      const name = m[1]
      if (tokenNames.has(name) || localVars.has(name) || isForeignVarAllowed(name)) continue
      fail(label, `用了不存在的变量 ${name}（tokens.md 里没有，本文件也没定义）`)
    }
  }

  /* 8b 边框族与填充族不许互借（同骨架样式那条，落到每个页面文件） */
  const sourceNoComments = source.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const line of sourceNoComments.split(/\r?\n/)) {
    if (line.includes('no-verify')) continue
    for (const msg of borderFillMessages(line)) fail(label, msg)
  }

  /* 9 档位白名单：圆角 / 间距 / 阴影 / 字体族 / 字号不许写死带单位的值，必须走 var()。
     只扫样式上下文（style 属性 + <style> 块），窗口宽度这类布局值不在其列。 */
  const styleBlocks = [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1])
  const styleContexts = [
    ...[...tpl.matchAll(/(?:^|\s)(?::?style)="([^"]*)"/g)].map((m) => m[1]),
    ...styleBlocks,
  ]
  const VALUE_RULES = [
    { re: /border-radius\s*:\s*([^;}"'\n]+)/g, label: '圆角' },
    { re: /(?:^|[;{\s])(?:padding|margin|gap|row-gap|column-gap)\s*:\s*([^;}"'\n]+)/g, label: '间距' },
    { re: /box-shadow\s*:\s*([^;}"'\n]+)/g, label: '阴影' },
    /* 字体族没有「合理的字面值」这回事：一写就是绕过规范 */
    { re: /font-family\s*:\s*([^;}"'\n]+)/g, label: '字体族', strict: true },
    { re: /line-height\s*:\s*([^;}"'\n]+)/g, label: '行高' },
  ]
  for (const ctx of styleContexts) {
    for (const rule of VALUE_RULES) {
      for (const m of ctx.matchAll(rule.re)) {
        const v = m[1].trim()
        if (!v || v.includes('var(--') || v.includes('no-verify')) continue
        /* 允许：0 / 百分比 / 关键字 */
        const isKeyword = /^(0|inherit|initial|unset|auto|none)$/.test(v) || /%/.test(v) && !/\d(px|rem|em)\b/.test(v)
        if (isKeyword && !rule.strict) continue
        if (rule.strict || /(\d+(\.\d+)?)(px|rem|em)\b/.test(v)) {
          fail(label, `${rule.label}写死了值「${v.slice(0, 40)}」，应改用 var(--*)`)
        }
      }
    }
  }
}

/* ---------- 结构对齐（--against）：按清点表核对「有没有」，不管「好不好看」 ----------
   清点表由 `npm run skills:inventory` 生成。缺页 / 少按钮 / 少页签 / 少表格 / 少分页
   一律算失败——这是「功能被静默做丢」唯一能自动发现的地方。
   查不出的是形态（宫格 vs 列表、整页 vs 弹窗），那部分靠人眼，别指望这里。 */
if (againstPath) {
  const invFile = path.resolve(ROOT, againstPath)
  if (!fs.existsSync(invFile)) {
    fail('结构对齐', `清点表不存在：${againstPath}`)
  } else {
    const inv = JSON.parse(read(invFile))
    const targetFiles = targets.map((t) => ({ label: t.label, text: read(t.abs) }))
    for (const s of shellPaths) {
      const p = path.resolve(ROOT, s)
      if (fs.existsSync(p)) targetFiles.push({ label: path.relative(ROOT, p).replace(/\\/g, '/'), text: read(p) })
      else fail('结构对齐', `--shell 文件不存在：${s}`)
    }
    const allText = targetFiles.map((t) => t.text).join('\n')

    const titleOf = (text) => {
      /* 一页可能有多个 <h1> 分支（列表 / 整页详情），逐个试，取第一个能定出中文文案的 */
      for (const m of text.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)) {
        const direct = m[1]
          .replace(/<[^>]*>/g, ' ')
          .replace(/\{\{[\s\S]*?\}\}/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
        if (direct) return direct
        const lits = [...m[1].matchAll(/'([^']*[\u4e00-\u9fa5][^']*)'/g)]
        if (lits.length) return lits[lits.length - 1][1].trim()
      }
      return ''
    }

    for (const g of inv.shell?.navGroups || []) {
      if (g.group && !allText.includes(g.group)) fail('结构对齐', `外壳缺分组「${g.group}」`)
      for (const it of g.items || []) {
        if (!allText.includes(it)) fail('结构对齐', `外壳缺导航项「${it}」（分组 ${g.group}）`)
      }
    }

    for (const p of inv.pages || []) {
      /* --route：只核对某个路由下的页面（一次改一个一级目录时用，避免把别条路由的按钮算成缺口） */
      if (againstRoute) {
        const routes = (p.routes || []).map((r) => (typeof r === 'string' ? r : r.path))
        if (routes.length && !routes.some((r) => r.startsWith(againstRoute))) continue
      }
      /* 原型标题是 {{ xxx }} 这类动态值时清点不出固定文案，无法按标题配对，
         退化成提示而不是报错——但不能当它不存在 */
      if (!/[\u4e00-\u9fa5]/.test(String(p.title || ''))) {
        warn('结构对齐', `清点表条目 ${p.file} 无固定中文标题，无法自动核对是否交付，需人工确认`)
        continue
      }
      /* 同一文件服务多条路由（如 AppCatalog.vue 同时是应用管理与应用设计）时，
         清点表的按钮是两条路由的**并集**，逐条比对必然一片红。此时降级为提示，
         让人按路由自己核 —— 报错只留给「这条路由真的没交付」。 */
      const multiRoute = (p.routes || []).length > 1
      const soft = (label, msg) => (multiRoute ? warn(label, `${msg}（该原型文件挂多条路由，需按路由人工核）`) : fail(label, msg))
      const hit = targetFiles.find((t) => titleOf(t.text) === p.title)
      if (!hit) {
        fail('结构对齐', `缺页「${p.title}」（原型 ${p.file}）`)
        continue
      }
      for (const b of p.buttons || []) {
        if (!hit.text.includes(b)) soft(hit.label, `结构对齐：缺按钮/控件「${b}」（原型有）`)
      }
      for (const t of p.tabs || []) {
        if (!hit.text.includes(t)) soft(hit.label, `结构对齐：缺页签「${t}」`)
      }
      if (p.tables?.length) {
        const n = (hit.text.match(/<DataTable\b|<table\b|<el-table(?![-\w])/g) || []).length
        if (n < p.tables.length) soft(hit.label, `结构对齐：表格 ${n} 个，原型 ${p.tables.length} 个`)
      }
      if (p.pagination?.has && !/<Pagination\b|pager|el-pagination/.test(hit.text)) {
        soft(hit.label, '结构对齐：原型有分页，这边没有')
      }
      if ((p.layouts?.gridContainers || 0) > 0) {
        /* 宫格容器常常写在共享骨架样式表（--css）里，所以查「页面 + 骨架 css」的并集 */
        const palette = hit.text + '\n' + css
        const hasGrid =
          /grid-template-columns|display:\s*grid/.test(palette) ||
          /grid/i.test(hit.text.match(/class="[^"]*grid[^"]*"/)?.[0] || '')
        if (!hasGrid) soft(hit.label, `结构对齐：原型是宫格（${p.layouts.gridContainers} 个容器），这边没有宫格布局`)
      }
    }
  }
}

/* 数据文件里的图标名也要校验。
   模板里 `:name="app.icon"` 是数据驱动的，写不了字面量；图标名实际存在 mock/数据文件里
   （`icon: 'layout-grid'`、`const APP_ICONS = ['users', ...]`）。这些字面量以前完全没人校验，
   `apps` / `robot` / `file-pencil` 三个不存在的名字就是这样一路混到页面上的（渲染成 ? ）。
   规则：形如图标名（小写短横线，不含 / : . 与非 ASCII）的 icon 字面量必须在注册表里。 */
if (argDirs.length) {
  const ICON_LITERAL_RE = /icon\s*[:=]\s*['"]([^'"]+)['"]/g
  const seen = new Set()
  for (const dirArg of argDirs) {
    const abs = path.resolve(ROOT, dirArg)
    const projectSrc = path.resolve(abs, '..')
    const stack = [projectSrc]
    while (stack.length) {
      const cur = stack.pop()
      let entries = []
      try {
        entries = fs.readdirSync(cur, { withFileTypes: true })
      } catch {
        continue
      }
      for (const entry of entries) {
        const full = path.join(cur, entry.name)
        if (entry.isDirectory()) {
          if (entry.name !== 'node_modules' && entry.name !== 'dist') stack.push(full)
          continue
        }
        if (!/\.(ts|vue)$/.test(entry.name) || seen.has(full)) continue
        seen.add(full)
        const source = fs.readFileSync(full, 'utf8')
        for (const m of source.matchAll(ICON_LITERAL_RE)) {
          const name = m[1].trim()
          if (!/^[a-z][a-z0-9-]*$/.test(name)) continue
          if (!iconNames.has(name)) {
            fail(
              path.relative(ROOT, full).replace(/\\/g, '/'),
              `图标名「${name}」不在注册表里（数据里的 icon 字面量也要对，否则卡片图腾渲染成 ? ）`,
            )
          }
        }
      }
    }
  }
}

if (problems.length) {
  console.error(`✗ 示例校验发现 ${problems.length} 个问题：`)
  for (const p of problems) console.error('  ' + p)
  process.exitCode = 1
} else {
  console.log(`✓ ${targets.length} 个示例页面通过：组件真实 / 属性真实 / 类名存在 / 无硬编码色值 / 变量真实 / 档位合规 / 根为 .page`)
}
if (warnings.length) {
  console.log(`\n⚠ ${warnings.length} 条提示（不影响退出码）：`)
  for (const w of warnings) console.log('  ' + w)
}
