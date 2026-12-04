# Agent Skills（交通帮中台 Vue）

本目录存放可供 AI 编程工具加载的 Agent Skills。

**当前状态：P1（生成式知识库）+ P2（4 个 SKILL.md + 校验器）+ P3（7 类页面可编译样例 + 验收清单）已完成。**
`.github/skills` 是唯一真源；`.claude/skills` 是指向它的目录联接（`npm run skills:link`，不入版本库）。

## 四个 Skill

| Skill | 用途 | 正文 |
| --- | --- | --- |
| `tb-ds-tokens` | 变量怎么用（234 亮 / 119 暗） | `tb-ds-tokens/SKILL.md` |
| `tb-ds-components` | 83 个组件的选型与 API（含 EP 兜底 + Avue / vxe-table 边界） | `tb-ds-components/SKILL.md` |
| `tb-ds-pages` | 7 类后台页面的骨架与四态 | `tb-ds-pages/SKILL.md` |
| `tb-ds-authoring` | 组件库自身怎么改 | `tb-ds-authoring/SKILL.md` |

四个 skill 都只覆盖 **Vue 侧**（`@jiaotongbang/ds-vue`）。React 侧（规范站 / 低代码平台 / 数据底座，`src/`）走
`src/components/ds` + `.ai/design-system-index/`，不要加载这四个。

## 命令

```bash
npm run skills             # build + verify（改完组件/样式必跑）
npm run skills:build       # 重新生成知识库（幂等，不写时间戳）
npm run skills:verify      # 8 条静态断言
npm run skills:examples    # 7 个示例静态检查 + 真实 vue-tsc
npm run skills:check-page -- --dir <页面目录>   # 校验自己写的（或刚改完的）页面
npm run skills:audit -- --dir <存量目录>        # 存量页面分级审计（A/B/C，不判通过失败）
npm run skills:link        # 建 .claude/skills 联接（换机器后跑一次）
```

## 怎么接入

### 已核实可用（本仓库已就绪）

**VS Code + GitHub Copilot** —— 读 `.github/skills/<name>/SKILL.md`，无需任何配置。

- 2026-12-03 实证：会话的可用 skill 列表里已出现 `tb-ds-tokens` / `tb-ds-components` / `tb-ds-pages` / `tb-ds-authoring`，
  说明 frontmatter 被正确解析、目录位置正确。
- 个人级（跨仓库）想用，把目录拷到 `~/.copilot/skills/`。

**Claude Code** —— 读 `.claude/skills/<name>/SKILL.md`。

- 本仓库用 Windows 目录联接把 `.claude/skills` 指向 `.github/skills`（`npm run skills:link`），避免两份漂移。
- `.claude/` 不进版本库：仓库 `core.symlinks=false` 时 git 会把联接当真实目录复制成两份。
- **未实测**：本机没装 Claude Code，联接已建但没有「在 Claude Code 里问题命中」的日志。

### 未核实 —— 不要对外承诺

Cursor、OpenAI Codex、Gemini CLI 等**未取到官方 skills 发现目录的文档**，本仓库不写它们的配置。
其中 Cursor 已知只认 `.cursor/rules/*.mdc`（要有 frontmatter，纯 `.md` 会被忽略），属于「规则」不是「skill」。

对这类工具的现实做法：根 `AGENTS.md` 已有一节列出四个 skill 的路径与使用时机，支持读 `AGENTS.md` 的工具会被引导过去自己读 `SKILL.md`。
`AGENTS.md` 不属于 Agent Skills 规范，它只是桥。

### 让目标项目真能用上组件库

Skill 只教「怎么写」，不会替目标项目装包。目标项目仍需：

1. 依赖里声明 `@jiaotongbang/ds-vue`（本仓库是源码直出，业务端怎么装取决于它自己的 registry 配置）。
2. 引一次 `@jiaotongbang/ds-vue/styles`，且**排在自己的样式之前**。
3. `RichText` 用到时，`@tiptap/*` 是 peer 依赖，需业务端自行安装（D-132）。

这三条**没有在真实业务端验证过**（拿不到业务端仓库）。

## 目录与生成方式

```
.github/skills/
├── tb-ds-tokens/references/tb-ds/v1/          tokens.md + tokens.json
├── tb-ds-components/references/tb-ds/v1/      index.md + types.md + forbidden.md + anti-patterns.md + icons.md + components/*.md（87 份）
├── tb-ds-pages/references/tb-ds/v1/           patterns.md
├── tb-ds-pages/references/                    acceptance.md（手写的《页面验收清单》）
├── tb-ds-pages/examples/                      01-list … 07-wizard（7 个可编译页面）
└── tb-ds-authoring/references/tb-ds/v1/       classes.md
```

`references/tb-ds/v1/` 下全部产物由 `npm run skills:build` 从源码生成，**不要手改**：

| 产物 | 生成器 | 真源 |
| --- | --- | --- |
| `tokens.md` / `tokens.json` | `scripts/build-skill-tokens.mjs` | `src/styles/global.css` 的 `:root` 与 `:root[data-theme='dark']` |
| `index.md` / `components/*.md` / `types.md` | `scripts/build-skill-index.mjs` | `packages/ds-vue/src/index.ts` + 各 SFC（含 `interface` / `type` 字段表） + `vue/src/pages/*.vue` |
| `icons.md` | `scripts/build-skill-icons.mjs` | `packages/ds-vue/src/icons/tablerSource.ts` |
| `classes.md` | `scripts/build-skill-classes.mjs` | `src/styles/pages.css` + 组件里的 class 字符串 |
| `patterns.md` | `scripts/build-skill-patterns.mjs` | `vue/src/pages/*.vue` + `registry.ts` |

## 唯一可以手写的地方

每个 `components/<name>.md` 的 `## 反模式` 段，用标记包住，重生成时原样保留：

```
<!-- MANUAL:START -->
…手写内容…
<!-- MANUAL:END -->
```

标记之外的一切都会被下次 `skills:build` 覆盖。

`forbidden.md` 是**手写**的禁用清单（内部件 / 已废弃 / 不是本库的东西），格式固定为每行 `- `组件名` — 原因`；两个校验脚本都读它，命中即报错。

`anti-patterns.md` 也是**手写**的：按组件分组的 ❌/✅ 对照。`components/*.md` 末尾的反模式段只给一句指路，组件专属内容写在 `MANUAL:START/END` 之间（重生成保留）。

## 过期怎么发现

生成的产物头部带「源码指纹：sha1:xxxx」一行，JSON 里是 `sourceHash`。`verify-skill` 第 8 条断言拿它跟当前源码重算的指纹比，
不一致就报错——所以「改了组件忘了跑 `skills:build`」会被直接拦住，不用靠人记。

指纹不用 mtime：`git checkout` / 复制 / 解压都会改 mtime，但不会改内容。

## 为什么每个 skill 自带一份 references

Skill 要能被单独拷到别的仓库用。共享一份外部知识库会让相对路径跨出 skill 目录（标准建议引用「一层深」），
所以每个 skill 只生成自己需要的那部分，同一份数据用同一个脚本产出，不做手工复制。

## 不在这里做的事

- **不做「只给 CSS 的复用包」这条路**。根目录曾有一份 `中台规范-Vue复用包/`（2026-11 旧方案），
  因 token 截断与内容过期已于 2026-12-02 整目录删除（D-133），本知识库从未引用它。
