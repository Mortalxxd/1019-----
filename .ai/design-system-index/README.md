# 设计系统索引

> **这是快速入口，不是设计系统源文件的替代品。**
> 做「原型还原」类任务时先读本目录，避免每次重新扫描整个设计系统。

## 源文件位置（唯一真源）

| 内容 | 源文件 | 说明 |
| --- | --- | --- |
| 语义变量（颜色/字体/间距/圆角/阴影） | `src/styles/global.css` | `:root` 是唯一的 Token 定义处；`:root[data-theme='dark']` 为暗色覆盖 |
| 原始 12 阶色板 | `src/data/colors.ts` | 改色值只动这里 + global.css |
| Token 的结构化数据与中文说明 | `src/data/variables.ts` | 规范页用它渲染表格 |
| 组件类样式（唯一实现层） | `src/styles/pages.css` | 约 9826 行，`ds-` / `inp` / `sel` / `mdl` 等都在这里 |
| 页面骨架与顶栏侧栏 | `src/styles/global.css` | `.app-shell` / `.sidebar` / `.topbar` / `.page` / `.card` … |
| 公共组件（React） | `src/components/ds/` | 7 个分类文件 + `index.ts` 出口 |
| 图标唯一来源 | `src/icons/` | `<Icon name="…" />`，图元在 `tablerSource.tsx` |
| 规范页（可看真实用法） | `src/pages/` | 54 个页面文件，每页都含真实示例 |
| 路由表 | `src/App.tsx` | 59 条 `<Route>`（其中 `/components/*` 43 条） |
| 左侧目录 | `src/components/AppLayout.tsx` | 52 条目录项，新增规范页的唯一登记处 |

## 索引文件

| 文件 | 记录什么 | 什么时候读 |
| --- | --- | --- |
| `tokens.md` | 全部 Token 的**真实名称与值** | 写任何样式前 |
| `components.md` | 组件清单、源码位置、props、状态、限制 | 需要某个控件时 |
| `patterns.md` | 成熟页面骨架与组合模式 + 真实示例位置 | 搭页面结构时 |
| `manifest.md` | 源文件路径 / mtime / 覆盖率 / 待核实项 | 判断索引是否过期时 |

## 怎么用

1. **先 `tokens.md`**：确认要用的变量名存在，不猜、不自造。
2. **再 `components.md`**：找现成组件；有就复用，没有才考虑组合或新增（新增须走 `RULES.md`）。
3. **再 `patterns.md`**：按既有页面骨架搭结构，不重新发明布局。
4. **需要看到真实效果时**，精准打开 `patterns.md` 里标注的示例页文件。

## 需要回读源文件的情况

只有这几种：

- 索引里标了「待核实」的条目。
- 索引无法解释某个具体用法（例如某个状态的 class 名）。
- `manifest.md` 记录的 mtime 与源文件实际 mtime 不一致（说明设计系统改过）。

## 不要做的事

- 不要为了建索引而扫描无关项目文件。
- 不要把整个设计系统复制进索引。
- 不要根据文件名猜测组件能力，能力必须来自实际源码。
- 不要只读索引就动笔写业务代码——涉及具体状态样式时要回源文件确认。
