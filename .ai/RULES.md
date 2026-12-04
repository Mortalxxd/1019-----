# RULES.md — 红线与流程

## 开工前

1. 先读 `.ai/README.md`；按任务类型读对应 `.ai` 文档。
2. 先搜索现有能力（`src/components`、`src/styles/pages.css`、`src/icons`），**不重复创建已有能力**。
3. 涉及规范的改动（语义变量 / 公共组件类 / 图标 / 弹窗体系），先读对应规范页与 `.ai/DECISIONS.md`。
3.1 **还原类任务的原型只有一条路径**：数据底座 = `C:\Users\SSS\Desktop\一底座文件\jtb-master-产品设计-一底座 20261116下载\产品设计\一底座\数据底座原型`（登记在 `.ai/prototype-restoration/tasks.md` 项目 C）。
   - 桌面上的 `数据底座-原型与需求文档_v1.92\数据底座-原型_v1.92`（2026-10，admin/ai 那套 IA）是**旧版副本，禁止参照**。
   - 仓库内 `src/数据底座/`（中台规范站 `#/data` tab）**不是**这个原型，禁止当作界面或交互依据（用户 2026-11-24 明确）。
   - 低代码平台只作「独立站 + 单文件构建」的工程参照，不作界面依据。
3.2 **还原 / 迁移类任务必须先出清点表**：`npm run skills:inventory -- --src <原型目录>`，填满「本次交付」列（✗ 必写理由）并拿到用户确认后才动手；完成后 `skills:check-page --against` 必须 0 error。
   - 宿主外框（顶栏一级目录、侧栏分组、页头动作）算交付范围，不许以「是别人的框架」为由私自排除。
   - 形态（宫格 / 列表、整页详情 / 弹窗）属于交互，照抄原型，不照抄要单独说明并确认。

## 样式与变量红线

4. **禁止写死颜色**：页面、低代码平台与数据底座不得出现 `#RRGGBB`、`rgb()`、`hsl()`；只允许 `var(--color-*)`。
5. **禁止写死字号 / 圆角 / 阴影**：只用 `var(--font-size-*)` / `var(--radius-*)` / `var(--shadow-*)`；全站最小字号 14px。
6. **禁止在页面里就地覆盖 token 值**；改色改尺寸只动 `src/data/colors.ts` + `src/styles/global.css`。
7. **禁止另建第二套皮肤**：低代码平台与数据底座只能复用 `pages.css` 的中台类名；只有平台独有骨架（画布、流程节点、组件库、平台布局、数据编排视图）才新增前缀样式（`lc-` / `st-` / `sc-` / `db-` / `dp-`），且放在对应模块的 `styles/` 下。`dp-` = `src/数据底座平台界面/`（独立站，2026-11-24 登记）。
8. **图标禁止手写 SVG**：一律 `<Icon name="…" size={n} />`。新增图形只改 `scripts/tabler-icons.config.mjs`（`LIBRARY` 里加 `[Tabler 名, 中文名, 分类, 关键词]`）再跑 `npm run icons:build`；**不要**手改 `src/icons/tablerSource.tsx`。图形口径是 24 视框、2px 描边、`currentColor`（渲染后实际描边 = `size / 12`，见 `.ai/design-system-index/components.md` 图标一节）。设计稿专属插图放 `assets/`，不进图标库。
8.0 **文本符号不得充当图标**：`?`、`×`、`+`、`−`、`✕` 这类字符靠「行盒 + 基线」定位，字形墨水框在容器里**天然偏离几何中心**（实测 14px 的 `×` 在 18px 圆里偏下 1.5px，且宽 9 高 7 不是正方形），比奇数尺寸更容易造成「看着歪」。圆形 / 方角图标按钮一律 `<Icon>` + `display: inline-grid; place-items: center`，尺寸取偶数避免半像素发虚；描边按「视觉描边 = `strokeWidth × size / 24`」换算（例：12px 图标配 `strokeWidth={2.8}` → 1.4px）。
8.05 **强调文字只能用主题 9 阶**：按钮外的「选中态」「悬停态」「当前项」「链接」「强调数字」这类蓝色文字与图标，亮色下一律 `--color-primary-solid`（第 9 阶 = #1966FF）。**禁止**在这些地方随手用 `--color-primary-text`（10 阶）、`--color-primary-border-hover`（8 阶）或 `--color-brand-active` —— 用户已多次指出「同一屏里两种蓝」。暗色主题下 9 阶在深底上过暗，用平台级变量做一次回落（`--st-accent-text` / `--sc-accent-text`：亮色 9 阶、`[data-theme='dark']` 取 `--color-primary-text`），不要在每个选择器里各写一遍 `var()`。变量定义在 `:root` 上而不是 `.st-shell` 上：弹窗走 `createPortal` 落在 `.st-shell` 外，挂在壳上会解析不到。带浅蓝底（`--color-primary-*-subtle`）的色块内文字沿用 `--color-primary-text` 保证对比（与 `.tag-light` 同口径），不算例外之外的自由发挥。
8.1 **双色图标只允许两种写法**：① **挖空**（同一 path 用 `fill-rule="evenodd"` 或反向子路径扣出孔）——单色，优先级最高；② **挖空 + 第二色填回**：孔的位置再画一层 `fill="var(--icon-accent)"`，得到真正的双色。**禁止**把半透明第二色直接叠在实心上（同色合成看不见，见 D-113），**禁止**在图标节点里写死 `#RRGGBB` / `rgb()`（`icons:check` 会报错），也**禁止**用 `--icon-accent` 之外的变量名做第二色。双色图形只放 `src/icons/custom/`（实心版命名 `<name>-filled.svg`），且必须 24 视框、绘制节点不带 `stroke` / `class` / `style`。
9. 富文本编辑器（Plate）内部的 Tailwind 原子类只允许出现在 `src/plate` 与 `src/ui`，不得外溢到规范页、低代码平台与数据底座。
9.1 **字体只有一个字体族**：全站文字必须落到 `var(--font-family-base)`（`'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif`）。**禁止**再用 `var(--font-family-mono)`（等宽变量保留但暂不启用，见 `global.css` 注释），编号 / SQL / 代码块一律 `font-family: inherit`（D-094）。
9.2 **禁止裸表单控件**：`<textarea>` / `<select>` / `<input>` / `<input type="checkbox|radio">` 一律用 `src/components/ds` 的 `Textarea` / `Select` / `Input` / `Checkbox` / `Radio`；裸标签 + `.inp` / `.mdl-textarea` / `.sel` 类名同属违规（红线第 5 条）。**落地前必须跑 `npm run ds:check`**（扫描 `src/数据底座平台界面`，命中即退出码 1）。
9.3 **reset 只允许有一个来源**：`box-sizing` / `body` 排版 / 表单控件 `font-family: inherit` / `:focus-visible` 这四类基础 reset 由 `src/styles/global.css` 的 `@reset:start … @reset:end` 段提供，并由 `npm run vue:css` 原样收录进 `packages/ds-vue/styles/ds-vue.css`。**页面与平台骨架 CSS 里不得再手抄一遍**（抄了必漏条：漏 `box-sizing` → 提示条 62px、表格行 65px、四周 8px 白边；漏 `button,input,select,textarea { font-family: inherit }` → 原生 `<button>` 里的文字变 `Arial 13.33px`，body 设了字体族也管不到），`verify-skill` 第 9 条断言与 `skills:check-page` 的「抄一半」检查会拦。

## 交互与结构红线

10. **二级界面用居中弹窗**，不新增页面级子路由；尺寸走 `.lc-dialog.is-sm/md/lg/xl/2xl` 档位（`2xl` = 95vw × 95vh）。
11. **页面内的二级切换用中台「胶囊分段」** `.tabs.is-segment`（2–5 项、文案短），不用下划线页签或自造按钮组；分段内容常驻叠放，保证切换不改变页面高度（D-012）。**页签一律用 `<Tabs>`**：横排用默认 line、卡片用 `variant="card"`、左侧竖排目录用 `vertical`；禁止 `<Button className="tabs-item">` 这类「套了页签类名的按钮」冒充页签（键盘、指示条、选中语义全都不在组件里）。
11.1 **两个设计器的属性面板同宽 360px、胶囊同款**：表单设计（`.st-prop-*`）与大屏设计（`.sc-*`）的右栏默认 **360px**，都可拖 290–520；顶部胶囊统一为「整体在同一栏内水平居中 + 四字按五字宽」，实现用 `inline-grid` + `grid-auto-columns: 1fr` + `width: fit-content`（**不要**用 `flex: 1 1 auto` —— 在 fit-content 容器里它分不到空间，两档仍各按内容宽；也**不要**铺满整栏）。拖拽上限必须按可用宽度夹取（`工作区宽 - 左栏 - 画布最小宽`），否则窄窗口下右栏会被弹窗 `overflow:hidden` 裁掉且看不出来（D-128）。
12. **表格一律用 `DataTable`**，不自写 `<table>`：单元格内容默认 `nowrap`，超出单行省略；复合单元格（标题 + 说明）用 `.ds-cell-stack` 让每行各自省略；有操作列时末列自动固定右侧并带投影（`stickyLast` 默认 `auto`），首列默认固定左侧；投影由 `src/utils/scrollEdges.ts` 的 `watchScrollEdges` 驱动（D-010、D-066）。字段权限矩阵等「矩阵控件」不算数据表格，可保留自绘表。
13. **弹窗底部操作放 `footer`、弹窗内页签放 `subHeader`**：两者都是 `flex: none`，不随内容滚动；禁止把按钮条塞进 `.mdl-body` 的滚动区（滚动后会飘到内容中间），也禁止让页签跟着内容滚上去（D-066）。
13.1 **表单必填星号一律在标签文字右侧、间距 4px**：`.frm-req` / `.mdl-label-required` / `.lc-required` 三个类都必须 `margin-left: 4px` + `font-style: normal`，且 markup 里星号写在 `{label}` 之后。`<i>` 默认斜体，漏掉 `font-style: normal` 会把星号斜切；左右结构与上下结构不允许再分叉成「左 / 右两种位置」（D-070）。
13.2 **多页签弹窗高度必须锁定**：页签面板全部常驻挂载、在同一网格单元叠放（面板区 `display:grid`，面板 `grid-area:1/1`），非活动面板 `visibility:hidden` 隐藏但保留占位，弹窗高度恒等于「最高页签」，切页签不跳动。`max-height: min(calc(100vh - 96px), 85vh)`，超出由面板各自滚动（`overflow-y:auto` + `scrollbar-gutter:stable`），标题栏 / 页签栏 / 底栏固定。禁止 `display:none`、条件渲染、`key={activeTab}`、`opacity:0` 冒充隐藏，也禁止用 JS 逐面板测量写死高度（增删行会失准）。单页签弹窗、确认弹窗、画布 / 编辑器类整屏弹窗不适用（D-073）。

   - **面板外的包一层容器必须可收缩**：`.mdl-body > *` 的 `min-height` 默认是 `auto`，会在内容变高时把弹窗撑破，随后被 `overflow:hidden` 裁掉且滚不动（踩过：模型设计「字段集合」面板 835px 内容挤在 525px 内容区，表格底部与删除列都够不到）。规范写法是 `.mdl:has(.st-tab-panels) > .mdl-body > * { min-height: 0; min-width: 0 }`，让高度由外层决定、滚动交给 `.st-tab-panel`。
   - **弹窗内表格必须与面板同宽**：`.ds-table` 自带 `min-width: 760px`，弹窗内容区常见 755px，会横向溢出把末列（操作 / 删除）推出可视范围。弹窗内表格要么 `min-width: 0`，要么按比例设列宽（`table-layout: fixed` + `th:nth-child(n) { width: … }`），不允许出现「内容比弹窗宽、又滚不到」的状态。
14. 低代码平台与数据底座内容区留白固定 **上下 32px / 左右 40px**，不套用规范文档页的 1280 宽留白（D-006）。
15. 不擅自改变导航层级：一级目录为「中台规范 / 低代码平台 / 数据底座」（D-007）。
16. 数据底座不自建弹窗 / 卡片：复用 `src/低代码平台/ui.tsx` 共享件，并引入其 `lowcode.css`（D-016）。
17. **筛选区「查询 / 重置」是固定组合**：查询 = `<Button variant="primary">`，重置（或「清除筛选」）= `<Button>`（默认三级、中性描边）；两者**只放文字、不带图标**。重置写成 `variant="text"` 会被误读为链接，加图标会让两个按钮宽度不等、抢走查询的视觉重量。仅当这一行是「查询 + 重置成对出现」的筛选动作区才适用；实时筛选只有重置、或查询与「新建」并列的紧凑工具条不套用（D-138）。

## 修改约束

19.0 **批量改源码禁止用 PowerShell 管道**：不要用 `Get-Content -Raw` + `Set-Content -Encoding UTF8` 做批量替换——PS 5.1 按系统 ANSI（GBK）解码，UTF-8 中文会变乱码、部分字符直接丢失（2026-12-03 一次事故：5 个 .vue / 130 行 / 188 处字符丢失，见 D-170）。批量改动用 Node（显式 `utf8`）或 `edit` 工具；动手前确认目标文件已纳入 git。

19.1 **`lowcodeplatforms/` 是只读业务端，禁止修改任何一行**（2026-12-04 立）。它是从 `gitlab.staq360.com/ai/lowcodeplatforms.git` 克隆来跑本地联调 / 试 skill 的参考实现，随时可能整目录删除。

- 允许：读代码、跑服务、`git pull` 取最新。
- 禁止：改源码、改配置、改样式；也不要把它当成改动对象——用户说「业务端改造」「改造版」「低代码平台界面」时，指的是本仓库的 [业务端改造-低代码平台/](../业务端改造-低代码平台)，单文件产物 `业务端改造-低代码平台/低代码平台-改造版.html`。
- 若为跑通本机环境确实要打补丁（例如 Windows 下 Sass 不认 `C:/` 绝对路径），必须先说明，且只需 `git status` 能一眼看出；收尾前 `git checkout --` 还原。
- 判断目标的三秒法则：要改的文件若在 `lowcodeplatforms/` 下 → 停手，去找 `业务端改造-低代码平台/src/` 下的同名页面。


17. 不随意改动架构与目录；新增目录 / 页面必须同步 `.ai/ARCHITECTURE.md` 与 `README.md`。
18. 不擅自新增依赖；新增必须在 `.ai/DECISIONS.md` 记录原因与影响。
19. 涉及语义变量、公共组件类、路由、弹窗体系、数据结构、低代码平台 / 数据底座交互的改动，先说明影响范围，必要时等待确认。
20. 遵循项目既有实现与风格，不因「更优雅」而重写稳定代码。
21. 规范改动后**必须**重跑 `npm run spec:obsidian`，保持 Obsidian 知识库与实现一致。

## 交付节奏（2026-11-20 起）

> 用户要求：先给 dev 地址验收，同意后再统一编译；过程中不再反复 build。

22. **过程中不编译**：改动做完后给 `http://localhost:5173/#/...` 深链，**不跑** `build:file` / `build:studio`，不产出单文件。
23. **验收靠用户拍板**：同时发 `ask_user` 验收卡片（`同意` / `有问题`）。只有用户点「同意」才进收尾编译；「能打开」「写完了」都不算通过。
24. **收尾只编改动涉及的产物**：规范站 → `build:file`；低代码平台 → `build:studio`；两边都动才两个都跑。汇报带文件时间戳。
25. **例外（不算编译）**：`tsc --noEmit`、`icons:build` / `icons:picker` / `icons:check` 这类数据生成与校验脚本，过程中可以跑。
26. **验收通过后动一行 = 重新验收 + 重新编译**；收尾构建失败不算通过，修到通过为止，视觉有变则重新走第 22 条。
27. **dev 与单文件不同 origin**：`localStorage` 不共享，验收针对代码行为；给地址时说明复位方式。
27.1 **浏览器只占一个标签**：首次 `openBrowserPage` 之后换地址（dev → 单文件 → 另一个深链）一律 `navigatePage` 复用同一 `pageId`，禁止再开新页、禁止 `forceNew: true`；验收结束主动关闭本轮页面。理由：反复开页会让右侧内置浏览器堆出一串历史标签、白占内存。

## 完成后

28. `npx tsc --noEmit` 与 `npm run build` 必须真实通过；**验收通过后**再按第 24 条跑 `build:file` / `build:studio` 分发产物。
29. UI 改动要用浏览器实际打开、点过关键交互再算完成；不能只看代码。
30. 更新 `.ai/TASK.md`（状态）与 `.ai/WORKLOG.md`（做了什么 / 踩的坑 / 遗留）。
31. 重要取舍写入 `.ai/DECISIONS.md`。
31.1 **Skill 只装规范规则**：`.github/skills/*` 写「换一个项目也成立」的设计与实现约束（token / 控件 / 页面骨架 / 组件改造）；**项目、环境、本机、某次操作的经验不写进 Skill**，分别放 `.ai/PROJECT.md`（常驻事实）、`.ai/WORKLOG.md`（流水与踩坑）、`.ai/DECISIONS.md`（取舍）。判断标准：这条经验换个项目还成立吗？

## 诚实原则

32. 验证必须真实执行；**不得声称已测试 / 已验证 / 构建成功**，除非实际运行过。
33. 无法验证时必须写明「未实际验证」及原因。
34. 不编造接口、不隐藏问题、不通过绕过约束让任务「看起来完成」。