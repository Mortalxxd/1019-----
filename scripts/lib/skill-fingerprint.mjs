/**
 * Skill 知识库的「源码指纹」：生成器与校验器共用同一套算法。
 *
 * 目的：让 `verify-skill.mjs` 能确定「这份知识库是不是从当前源码生成的」——
 * 比 mtime 可靠（git checkout / 复制文件都会改 mtime，但内容不变）。
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const listFiles = (root, dir, filter) =>
  fs
    .readdirSync(path.join(root, dir))
    .filter(filter)
    .sort()
    .map((f) => `${dir}/${f}`)

/** 计算一组文件的指纹（同样的文件 + 同样的顺序 = 同样的结果） */
export function fingerprint(ROOT, files) {
  const hash = crypto.createHash('sha1')
  for (const rel of files) {
    const abs = path.join(ROOT, rel)
    if (!fs.existsSync(abs)) throw new Error(`指纹输入不存在：${rel}`)
    hash.update(rel)
    hash.update(fs.readFileSync(abs))
  }
  return hash.digest('hex').slice(0, 12)
}

/** 每份知识库的输入文件组（生成器与校验器都从这里取，避免各写一套） */
export const SOURCE_GROUPS = {
  tokens: (ROOT) => ['src/styles/global.css'],
  index: (ROOT) => [
    'packages/ds-vue/src/index.ts',
    ...listFiles(ROOT, 'packages/ds-vue/src/components', (f) => f.endsWith('.vue')),
    'packages/ds-vue/src/icons/Icon.vue',
    'vue/src/data/nav.ts',
    'vue/src/pages/registry.ts',
  ],
  icons: (ROOT) => ['packages/ds-vue/src/icons/tablerSource.ts'],
  classes: (ROOT) => [
    'src/styles/pages.css',
    ...listFiles(ROOT, 'packages/ds-vue/src/components', (f) => f.endsWith('.vue')),
  ],
  patterns: (ROOT) => [
    ...listFiles(ROOT, 'vue/src/pages', (f) => f.endsWith('.vue')),
    'vue/src/pages/registry.ts',
  ],
}

/** 知识库文件 → 它对应的输入组 */
export const KB_SOURCES = {
  'tb-ds-tokens/references/tb-ds/v1/tokens.md': 'tokens',
  'tb-ds-tokens/references/tb-ds/v1/tokens.json': 'tokens',
  'tb-ds-components/references/tb-ds/v1/index.md': 'index',
  'tb-ds-components/references/tb-ds/v1/icons.md': 'icons',
  'tb-ds-authoring/references/tb-ds/v1/classes.md': 'classes',
  'tb-ds-pages/references/tb-ds/v1/patterns.md': 'patterns',
}

export const fingerprintLine = (hex) => `> 源码指纹：\`sha1:${hex}\``
export const FINGERPRINT_RE = /源码指纹：`sha1:([0-9a-f]{12})`/
