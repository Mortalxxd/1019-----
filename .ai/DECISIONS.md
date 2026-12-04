# DECISIONS.md — 关键决策（ADR 风格）

> 记录影响规范、架构、依赖与数据的决定及原因。新决定追加到末尾，不改写历史。

## D-001 规范即唯一变量来源（colors → variables → :root）

- **决定：** 颜色只维护 `src/data/colors.ts`（5 套 12 阶）与 `src/data/variables.ts`（语义 token），最终落成 `global.css` 的 `:root` CSS 变量；页面与下游平台只消费变量。
- **原因：** 一处改色全站生效，下游平台无需逐页修改；避免「这里 #1966FF、那里 #1965ff」的漂移。
- **影响：** 页面里出现 HEX / `rgb()` 即视为 bug；暗色主题通过 `:root[data-theme='dark']` 接管，不写第二套类名。

## D-002 单文件产物（build:file）

- **决定：** 除常规 `dist/` 外，构建额外内联 CSS/JS 生成根目录 `交通帮中台设计规范.html`，并同步 `.deploy_spec/index.html`。
- **原因：** 规范需要发给设计/外部同学直接双击打开；`vite.config.ts` 用 `assetsInlineLimit: 512KB` 保证图片内联后 `file://` 也不丢资源。
- **影响：** 单文件约 9–10 MB；发布只能用 `.deploy_spec/`（根目录 `index.html` 是开发模板，静态托管会白屏）。

## D-003 图标单一来源 + 低代码转发

- **决定：** 全部图标集中在 `src/icons/index.tsx`（16×16 视框、`stroke-width: 1.5`、`currentColor`、未知名称回退 `grid`）；低代码平台通过 `src/低代码平台/icons.tsx` 转发。
- **原因：** 避免同一图形散落多份；改节点即全站同步。评估过 tabler-icons（MIT、6200+），但当前以项目自有图形 + 需要时按 16 视框入库为准，不引入第二套图标库。
- **影响：** 设计稿专属素材（如市场 banner 插图与 3 个标签图标）放 `src/低代码平台/assets/banner/`，**不登记**到图标库。

## D-004 低代码平台不维护独立皮肤

- **决定：** 低代码平台复用 `pages.css` 的中台类名（`ds-btn` / `inp` / `sel` / `tag` / `ds-table` / `mdl` / `drw` / `tabs` / `pg`），只在 `src/低代码平台/styles/` 写骨架、间距与组合方式。
- **原因：** 用户要求「中台组件或颜色规范变了，低代码平台对应组件要同步变」，复用类名是唯一能自动同步的做法。
- **影响：** 平台样式文件里只允许出现变量引用；新增 `lc-` 类必须限定在平台独有骨架上。

## D-005 二级界面全部改用居中弹窗 + 草稿机制

- **决定：** 移除低代码平台的页面级子路由，应用设计、页面设计、进入应用、管理详情全部用居中弹窗；`2xl` 档 = 95vw × 95vh（应用编辑 / 页面编辑），其余按 `sm/md/lg/xl` 分级限宽。设计弹窗打开即复制应用为**草稿**，关闭时提示「继续编辑 / 放弃修改 / 保存并关闭」。
- **原因：** 原型是多层工作区，在 Web 里改成弹窗后层级更清晰；草稿机制保证误关不丢改动、已发布版本不被半成品污染。
- **影响：** 所有弹窗共用 `ui.tsx` 的 `Dialog` / `Modal`；后续新增二级界面沿用弹窗，不新增路由。

## D-006 低代码平台内容区留白另立标准

- **决定：** 低代码平台内容区 **上下 32px / 左右 40px**，内容宽度跟随框架自适应；不套用规范文档页「1280 居中 + 1200 内容」的留白。
- **原因：** 规范站是阅读型长文，需要窄栏；低代码平台是操作型后台，需要横向铺满。
- **影响：** `lowcode.css` 里平台容器单独控制 padding，不要从 `pages.css` 的 `.page` 继承。

## D-007 一级目录只有两个

- **决定：** 顶栏一级目录「中台规范 / 低代码平台」；低代码平台内部侧栏为「应用管理 / 应用设计 / 应用市场」；取消中台规范侧栏里的「低代码平台」重复入口。
- **原因：** 低代码平台是独立产品面，不应混在规范目录里。
- **影响：** `AppLayout.tsx` 的 `NAV_GROUPS` 与 `TopbarNav` 共同决定导航，新增一级目录要两处同步。

## D-008 Obsidian 知识库作为规范的 1:1 引用出口

- **决定：** 用脚本把规范的 CSS 与结构**现采现写**成 29 篇 Obsidian 笔记（`scripts/obsidian-spec/` → `npm run spec:obsidian`），每篇含结构、规格、使用规则、类名速查与 CSS 源码原文。
- **原因：** 下游平台要「1:1 引用」而不是「参考着画」；手工维护第二份文档必然与实现脱节。
- **影响：** 规范改动后必须重跑脚本；冲突时以仓库代码为准。

## D-009 应用设计弹窗的框架规则

- **决定：** 弹窗标题栏去掉底部分割线；页签行紧贴标题栏（`padding: 0`，body `padding-top: 0`）；页签底线用中性色阶 4（`--color-fill-3`）；图标 + 文字页签右侧内边距 3px。
- **原因：** 标题栏与页签之间的双线 + 间距让内容区显得零碎；统一后层级更干净。
- **影响：** 选择器需 `.tabs.lc-drawer-design-tabs`（`pages.css` 的 `.tabs` 会覆盖同权选择器）。

## D-010 表格：内容不换行 + 首列/操作列固定

- **决定：** 低代码弹窗内表格 `td { white-space: nowrap }`；首列 `.is-fixed-left`、操作列 `.is-fixed-right`（中台规范既有方案：sticky + 自带背景 + 侧向投影），并用 `src/utils/scrollEdges.ts` 的 `watchScrollEdges` 在滚动到两端时隐藏投影。
- **原因：** 企业名称折行很难看；横向滚动时操作列必须始终可点。
- **影响：** 说明性长文案（如权限边界矩阵）单独用 `.lc-mg-matrix` 放开换行。中台固定列依赖 `.ds-table-wrap` 作为滚动容器。

## D-011 管理弹窗高度固定为「最高页签」

- **决定：** 6 个页签内容全部常驻挂载（非当前页签 `visibility: hidden`），在 `.lc-mg-panels` 网格单元里叠放；弹窗高度取内容最多页签的高度，超出视口可用高度时由该页签面板自身滚动（`.lc-mg-panel { overflow-y: auto }` + `flex: none` 防压缩 + `scrollbar-gutter: stable` 保持宽度稳定）。
- **原因：** 切换页签时弹窗高度变化会让内容跳动、影响阅读。
- **影响：** 新增页签自动参与高度计算；不要给面板加固定高度。

## D-012 页面内二级切换统一用「胶囊分段」

- **决定：** 同一页面内的二级 tab 统一用中台规范既有组件 `.tabs.is-segment`（2–5 项、文案短），不再用下划线页签或自造按钮组；分段内容同样常驻叠放（`.lc-mg-subtabs` / `.lc-mg-subpanel`）。
- **原因：** 用户要求作为长期标准；胶囊分段能明确「同一层级视图切换」。
- **影响：** 首个落地为「应用管理 → 权限绑定」的三段（企业角色绑定 / 应用管理员 / 权限边界），动作按钮上提到页面头右侧。应用发布（部署测试 / 正式发布 / 环境与访问地址）与进入应用管理端（业务数据 / 流程实例）目前仍按原型用下划线页签，若要统一需先与用户确认。

## D-013 API 管理采用原型三栏结构

- **决定：** API 管理按原型还原为「能力类型 → 能力分组 → 能力列表」三栏，含类型切换重置、分组内联新增、多选删除、状态启停、行内编辑/调试/更多（复制、使用情况、Mock 预览、启停、删除）、导入与 Mock 校验、被引用时禁止停用与删除、服务编排的「编排步骤」。
- **原因：** 三栏是原型的核心信息架构，改成单栏会丢失「按类型/分组组织能力」的心智模型。
- **影响：** 表格用 `table-layout: fixed` + 固定列宽，窄屏隐藏「修改时间」列，保证 1024 宽度无横向滚动；样式在 `styles/api-tab.css`。

## D-014 应用设置采用「左侧子导航 + 右侧分区」

- **决定：** 原型的三栏（模块 → 子导航 → 内容）在弹窗内折叠为两栏（176px 子导航 + 内容），7 个分区：基本信息、国际化、组件、角色、数据字典、权限、危险操作。
- **原因：** 设计弹窗本身已全屏，再嵌三栏会把内容挤到不可用；角色/字典/权限保留原型规则（组件停用守卫、字典标识唯一、管理员不可收紧权限）。
- **影响：** 表单区限宽 760px，避免 95vw 下输入框拉成整行超宽；样式在 `styles/settings-tab.css`。

## D-015 富文本编辑器用 Plate，Tailwind 只进编辑器

- **决定：** 「数据输入 › 富文本」用 Plate（Slate 系）实现，界面基础件放 `src/ui/`，样式走 `src/styles/editor.css` 的 `@theme` 映射到中台 token；Tailwind 只引入 `theme` + `utilities`，不引 preflight。
- **原因：** 自研富文本成本高；不引 preflight 可避免污染全站既有样式。
- **影响：** Tailwind 原子类不得出现在 `src/pages`、`src/低代码平台` 与 `src/数据底座` 中。

## D-016 数据底座复用低代码平台的共享组件层

- **决定：** 数据底座不再自建弹窗 / 卡片 / 空态 / 开关 / 状态标签，直接复用 `src/低代码平台/ui.tsx`（`Modal` / `Dialog` / `SectionCard` / `EmptyState` / `Labelled` / `ReadField` / `Switch` / `StatusTag`），并在 `DataBaseApp.tsx` 引入 `低代码平台/styles/lowcode.css`；图标走 `低代码平台/icons.tsx` 转发。新增 `src/数据底座/ui.tsx` 只做平台特有的指标卡 / 工具栏 / 状态色映射（`DataStatusTag`）。
- **原因：** 弹窗与卡片必须在两个平台表现一致；一旦规范调整弹窗框架，两处同步改动成本为零。
- **影响：** 改 `lowcode.css` 的弹窗框架会同时影响数据底座；`StatusTag` 的 `STATUS_TONE` 不含数据底座状态，故另建 `DataStatusTag` 兜底（已连通/已发布/已启用/成功/通过 → 绿；待测试/待发布/部分成功 → 琥珀；失败类 → 红；其余走中性）。

## D-017 数据底座分 3 批交付、骨架优先、沿用原型种子

- **决定：** ① 分 3 批：工作台 / 数据源 / 集成 → 标准数据集 / 语义与指标 / 数据开放服务 → 数据级联 / 数据接入 / 数据质量；② 骨架优先：列表 + 详情 + 关键操作可点通，复杂向导（接入向导、级联链路图等）先简化；③ 种子数据直接沿用原型（解析 `data-seed.js` + 运行时 `localStorage` 合并）；④ 弹窗统一居中，不用原型右侧抽屉；⑤ 只还原原型左侧 9 项，导航外的 `10-县企交换` / `12-标准数据查询` 不做。
- **原因：** 用户逐项确认；先跑通信息架构能及早暴露规范缺口（如指标卡、双栏详情、编排视图在中台规范中没有既有组件）。
- **影响：** 未交付模块保留占位页并列出原型待还原范围，避免「看不出还差什么」。所有二级界面遵守中台弹窗框架（无副标题、标题栏无分割线、页签贴标题栏、底线 `--color-fill-3`、高度取最高页签）。

## D-018 数据底座种子以 `data-seed.js` 为准，不以原型运行时状态为准

- **决定：** 第 2 批（数据集 / 本体 / 指标 / API）的种子取原型 `_assets/data-seed.js` 的 05 / 07 / 08 段；样例行另从原型运行态 `localStorage` 的 `catalog` 导出补齐。凡是两者冲突（原型运行时会迁移把「已发布」改成「草稿」），以 `data-seed.js` 为准。
- **原因：** 已交付的数据工作台统计（数据集 8/已发布 6、数据表 11/已发布 8、指标 4/已发布 3）来自种子口径；若跟随运行态，同一应用内会出现「工作台说已发布、数据集列表说草稿」的自相矛盾。
- **影响：** 重新生成 `seedCatalog.ts` 时不要改走运行态 `catalog.json` 的 `groups[].st` / `tables[].st`；只合并 `tables[].data` 作为预览样本。

## D-019 数据集状态机四态与结构保护

- **决定：** 数据集状态为 `草稿 / 已发布 / 已停用`，出口只有「发布、撤回发布、停用、恢复为草稿」四条；发布时把成员表状态一起同步并追加发布记录（版本号 +1）。已发布 / 已停用状态下禁止改结构（成员表的「编辑」会被拦截并提示先撤回发布）。有「待补」字段时禁止发布。
- **原因：** 与原型 2026-10-16 的拍板一致：砍掉「派生兼容版本」，结构变更只能「撤回」或「复制」，避免同一个数据集出现两条并行定义。
- **影响：** 复制数据集只复制定义（新数据集 / 表 / 字段 ID），不复制数据、批次、发布版本、授权与下游绑定；副本一律草稿态。

## D-020 数据开放服务行内操作只留 4 个

- **决定：** `/data/services` 列表行内保留「详情 / 数据授权 / 编辑 / 发布·停用」，把「IP 白名单 / OpenAPI / 删除」收进「API 详情」弹窗底部。
- **原因：** 原型 7 个行内操作铺开后操作列宽约 330px，在 1440 视口下会把内容列挤到只剩 3 列可见（虽然符合「nowrap + 固定列 + 横滚」规范，但可读性差）。
- **影响：** 功能一个没少，只是分层：列表负责检索与常用动作，详情负责该对象的全部动作。

## D-023 表单设计组件库按原型 14 + 8 对齐，末尾追加 3 个布局类组件

- **决定：** `COMPONENT_LIBRARY` 改为原型 `form-controls.js` 的清单与顺序：页面操作（按钮）+ 基础组件 14（单行文本 / 多行文本 / 数值 / 单选 / 复选 / 下拉单选 / 下拉复选 / 人员 / 部门 / 日期 / 日期区间 / 图片 / 附件 / 评分）+ 高级组件 8（布局 / 列表 / 级联选择 / 定位 / 手写签名 / 富文本 / 电子签章 / 地址），再追加分组标题 / 分割线 / 说明文字，共 26 类；`FieldKind`、`FIELD_META`、画布预览、弹窗预览与运行态表单同步替换。
- **原因：** 之前那一版是自拟的通用 B 端表单组件集（数字 / 下拉选择 / 开关 / 子表单 / 数据表格 / 关联记录 / 公式 / 流水号 / 分栏布局），虽然数量也是 22，但成分与原型只重合 12 个、缺 10 个、多 10 个，违反「1:1 还原原型信息架构」的红线，且让「组件库」失去与原型对账的意义。
- **影响：** 被移除的 kind（`switch` / `subform` / `table` / `relation` / `formula` / `serial` / `columns` / `rich` / `cascader`）不能再出现在页面字段里；改名对应 `rich → richtext`、`cascader → cascade`。原型里「按钮」不是字段而是页面操作，故点它走 `addPageButton()` 追加到页面底部按钮区，不进入字段与模型。容器类组件（布局 / 列表 / 手写签名 / 电子签章）默认整行且不参与必填校验。

## D-021 数据底座三批全部交付，质量检测采用「规则扣分」确定性算法

- **决定：** 第 3 批（数据级联 / 数据接入 / 数据质量）按原型 `09` / `11` / `04` 还原，种子仍取 `data-seed.js`；质量页初始全部「未评估」（与工作台口径一致），用户点「重新检测」才计算：**表得分 = 100 − 各规则扣分之和**，维度分按维度汇总扣分与权重，无规则的维度标「未评估 / 不适用」，评估结果同时写入工作台质量卡与检测历史。
- **原因：** 该算法能 1:1 复现原型种子的分数（车辆 92 / 企业 78 / 人员 64），避免出现「页面算出来和原型不一样」；先未评估再按需计算，也比伪造分数更诚实。
- **影响：** 新增规则默认 `hit = 未执行`、状态「待执行」，只有检测后才有「通过 / 扣分」；达标线（绿 / 黄）可配置并即时影响达标率。

## D-022 表格行内文字操作的宽度约束

- **决定：** 数据底座的表格行内文字操作统一用 `.ds-btn ds-btn-text db-link`，并由 `.content.db-content .ds-table .db-link { padding: 0 }` 覆盖掉 `.ds-btn` 的左右 16px 内边距；单表行内操作控制在 4 个以内，其余动作收进该行的详情 / 配置弹窗（接入通道的「测试 / 删除」、开放服务的「IP 白名单 / OpenAPI / 删除」）。
- **原因：** `.ds-btn` 的 16px 内边距在表格里会被放大 4–6 倍，接入通道表 6 个操作时固定列宽 352px，1024 视口下直接把「认证 / 状态」整列盖住。
- **影响：** 1024 宽下接入通道表 4 列正好铺满（659px）不再横滚；1440 下开放服务表 986px 也回到内容宽内。新增表格若要 5 个以上行内操作，先考虑分层而不是继续加宽固定列。

## D-024 设计器右侧属性面板：名称只出现一次 + 二级内容改用胶囊分段

- **决定：** 页面设计弹窗（表单设计 / 流程设计）的右侧面板统一成一套骨架：头部一行「类型（图标 + 中文类型名）」+ 一行名称输入框（`lc-prop-name`），不再另设标题行或「节点名称」字段；面板内二级切换统一用中台既有胶囊分段 `.tabs.is-segment`（流程节点：节点设置 / 字段权限 / 高级设置；字段属性：属性 / 高级）；流程面板挂 `is-tabbed`，由面板自身 `max-height` 约束、正文 `flex: 1 1 auto` + `min-height: 0` 滚动。
- **原因：** 旧实现里 `lc-prop-head.is-stacked` 同时渲染「▸ 执行节点」类型行、`<h3>执行节点</h3>` 标题和下方「节点名称」输入框，而节点默认名恰好等于类型名，三处重名（截图已指出）；所有配置项平铺在一列长滚动里，字段权限夹在中间，与原型 `flow-config.js` 的「名称 → 页签 → 分区」结构不符。
- **影响：** 节点名称从「字段」变成面板标题（就地编辑，`maxLength=60`）；字段权限从横排设置项移入独立页签，仅人工节点（审批 / 执行 / 抄送 / 抄送副本）出现，切到其它类型自动回落「节点设置」；节点说明与删除节点收进「高级设置」，节点标识以只读行展示。被删除的样式 `.lc-prop-tabs` / `.lc-prop-key` 不可再用。
- **补充（2026-11-09）：** 按反馈把名称输入框改回「中台输入框规范」——恢复「节点名称」字段标题 + .lc-input 带 1px 描边的输入框（不再用无边框就地编辑），类型行字号整体 +4px（calc(var(--font-size-body) + 4px)，图标 size={18}，不新增字号 token），胶囊分段按钮文字水平垂直居中（.tabs.is-segment .tabs-item 加 justify-content: center + line-height: 1），画布「添加节点」菜单改 width: max-content 并让副描述单行，长文案不再折行。

## D-025 表格四项缺陷：列对齐、字段遮挡、表头配色、固定列投影闪烁

四个现象同属一套表格体系，一次性按根因修，且**全部落在 `DataTable` + 共享 CSS**，不在页面里打补丁。

**1. 表头与数字列不对齐（数据工作台「资产概况」「最近质量检测」）**
- 根因：省略容器 `.db-cell-ellipsis` 是 `display: block` + `max-width`。block 从单元格**左侧**起算，右对齐列的文字停在「内容区左边 + max-width」处，与表头右对齐位置差一整段留白（实测「总数」表头右边缘 705、数据文字右边缘 657，差 36px）。
- 修复：改 `display: inline-block` + `vertical-align: middle`，让省略块跟随单元格 `text-align`，左/中/右三种对齐都与表头一致。

**2. 字段列文字互相遮挡、右侧大片空白（数据源管理「表结构」）**
- 根因：`.db-structure .db-fields { white-space: normal }` 特异性 (0,2,0) 输给 `.content.db-content .ds-table td { white-space: nowrap }` (0,3,1)，字段清单被拉成一行并溢出到「字段数」列；溢出内容同时把滚动宽度撑到 1989px（表格实际只需 821px），右侧就是那片空白。
- 修复：规则提升为 `.content.db-content .ds-table td.db-fields`（并加 `overflow-wrap: break-word`）；该表与「连接信息」表**改用 `DataTable`**（原来是手写 `<table>`，正是它们逃过了统一修复）。

**3. 「操作」列表头是白色、其余是灰色（数据集成）**
- 根因：`data.css` 的 `.content.db-content .ds-table .is-fixed-right { background: var(--color-bg-2) }` 特异性 (0,3,1) 高于 `.ds-table th.is-fixed-right { background: var(--color-bg-4) }` (0,2,1)，把表头从灰 `#eff0f3` 顶成近白 `#fcfcfd`。
- 修复：删掉这条整列覆盖，固定列背景统一由 `pages.css` 负责（td 白底 / th 灰底）。

**4. 加载时操作列投影闪一下（所有含固定列的表格）**
- 根因：投影伪元素默认 `opacity: 1`，靠 `watchScrollEdges` 事后加 `is-scroll-start/end` 才隐藏——首帧 JS 未执行，投影先显示再淡出。
- 修复：CSS 默认 `opacity: 0`；`syncScrollEdges` 新增 `is-scrollable` 类，只有「可滚动且未到该端」才显示。一处修改同时覆盖数据底座全部表格、规范页 `#/components/table` 与低代码平台 `ManageDrawer`。

**5. 顺带修正 `DataColumn.className` 的语义错位**
- 原实现只把 `column.className` 加到 `<th>`，而全部 38 处用法都是给数据用的修饰（`ds-table-muted` / `ds-table-strong` / `ds-table-num` / `db-fields`），结果表头被染成深浅不一、数据列该有的样式一个没生效。改为只作用于 `<td>`，表头统一走 `.ds-table th`。
- **影响：** 表头字重/颜色全部归一；`ds-table-muted` 等从此在数据行可见。新增列时 `className` 按「数据单元格样式」理解。


## D-025 语义与指标的关系图：自研 SVG 画布，不引入图形库

- **决定：** 「语义图谱 › 本体关系图」与「数据图谱」共用自研 SVG 画布 [`src/数据底座/pages/SemanticGraph.tsx`](../src/数据底座/pages/SemanticGraph.tsx)：主题域 / 分层自动分块布局、节点拖动（指针 + 方向键）、画布平移与滚轮缩放（45%–180%）、适应画布 / 重置布局、选中即高亮邻接、悬停连线展开完整口径、搜索定位、按主题域着色的图例。中台规范没有图谱组件（只有表格、卡片、弹窗、抽屉），因此交互参照成熟后台的图谱惯例（Figma 式画布手势：拖拽平移、滚轮缩放、fit/reset 工具组），视觉全部回到中台语义变量与 14px 字号底线，不新增依赖。
- **原因：** 原实现里「本体关系图」其实是对象卡网格 + 关系清单，数据图谱只是按分层罗列的字段清单——两者都没有图，和原型 `07` 的关系图形态以及「数据图谱关系图也要能交互」的要求都不符。引入 G6 / X6 / ReactFlow 会带进一套与中台无关的样式体系与 ~200KB 依赖，而这里节点数只有 6–11 个，手写 SVG + 指针事件足够，且能直接吃 `--color-tag-*` 语义色（亮暗主题自动适配）。
- **影响：**
  - 数据图谱的连线是**推导**出来的，不是新造数据：①本体关系投影（对象已绑定物理表时，把 `a → b` 映射成 `tbl_a → tbl_b`）；②同名键推导（源表非主键字段名命中目标表主键名）。两类边的核验状态如实标注（`待核验` / `待确认`），绝不当成「已核验」。
  - 表关系图只读展示，不提供「新增表字段关系」表单（原型 `data-graph161.js` 里有），因为本项目的数据模型尚无表级关系实体；需要时再补 `tableRelations` 切片，不要在图里就地造数据。
  - 节点布局与拖拽位置只存在组件 state，刷新回到默认分层布局；原型把 `semanticGraphLayout` 落盘的持久化暂未做（要动 `context` 存储结构，收益低）。
  - `SEED_DATASET_TABLES` 被 `padDemoRows` 补到 12 条用于演示分页，会产生同 `tbl` 的克隆表；图谱节点与筛选 chip 都按 `tbl` 去重，否则 SVG `key` 重复、图例计数虚高。

## D-026 语义与指标三个列表页的编辑态与 `objectId` 解耦

- **决定：** 新增 `editingId` 切片承载「指标 / 术语 / 查询模型」的编辑目标，`objectId` 只表示「语义图谱当前选中的业务对象」。
- **原因：** 原实现三者复用 `objectId`（`setObjectId(term.id)` / `setObjectId(combo.id)`），导致「编辑一条术语」会顺带把右侧属性面板切到一个不存在的对象上（`selectedObject` 回落成第一个对象），编辑保存也依赖这个副作用。这是真实缺陷而不是风格问题。
- **影响：** 三个列表的编辑/保存改读 `editingId`；新增 `ComboDraft.order`（关联顺序），多表查询模型列表补「关联顺序 / 引用数」两列并在新建/编辑弹窗可配置。

## D-027 数据工作台插画与指标卡图标：Figma 专属素材，按中台基础指标卡结构落位

- **决定：** 工作台内容区右上角放 Figma「安驾融合平台」`2875:4321` 的等距数据平台插画（`src/assets/data-workbench/workbench-hero.png`），用 `position: absolute` + 左侧渐变遮罩淡出，指标卡与页头浮在其上（`z-index: 1`），卡片背景不透明，自然会遮住插画下半部分；6 张卡改用中台「数据卡片 › 基础指标卡」结构（`.dsc` + `.dsc-head` + `.dsc-value` + `.dsc-sub`），右上角 32px 图标取 Figma `2870:4319` 的六枚 48px 图标（`icon-source / integration / quality / dataset / metric / service.svg`），去掉原来的 `is-hover` 蓝色描边。
- **原因：** 原来每张卡都挂 `.dsc.is-hover`（规范里那是「悬停/强调」态），6 张一起亮蓝边既不是规范里的默认态，也让整行失去主次；规范的基础指标卡本来就是「标签 + 右上角语义图标 + 数值」，图标正好由 Figma 提供了成套配色（蓝/绿/紫/橙/粉），比自选 `src/icons` 更贴合设计稿。
- **影响：**
  - 这两组素材属于**插画类专属素材**（与低代码平台应用市场 banner 同性质），只放 `src/assets/`，**不登记 `src/icons` 图标库**；图标 SVG 导出时带有 Figma 画板的灰底与偏移白底矩形，已剥离，只保留 40px 圆形底 + 字形路径。
  - 插画原图是**白色背景不透明**，直接用会在暗色主题下露出白块；已按「白色→透明」公式（`alpha = 255 − min(r,g,b)`，并反预乘还原颜色）转成带 alpha 的 PNG，两套主题共用一个文件，暗色下再降到 55% 不透明度。
  - 卡片 hover 只留 `border-color: primary-border-hover` + `shadow-sm`，不再出现蓝色填充/描边；数值仍是唯一视觉重心（20px 半粗）。
  - `.db-columns` 由 `align-items: start` 改为 `stretch`：工作台的「待处理事项 / 资产概况」「最近质量检测 / 最近任务运行」左右等高，以内容多的一侧为准（实测 302 / 302、314 / 314）。

## D-028 数据底座页头去掉面包屑；工作台标题 18px、空态插画化

- **决定：** ①`DataPageHead` 删除「数据底座」灰色面包屑（连同 `.db-breadcrumb` 样式），页头只剩 h1 + 可选描述；②工作台四个区块标题用 18px（`calc(var(--font-size-body) + 4px)`，仅 `.db-workbench` 作用域）；③共享 `EmptyState` 增加 `illustration` 入参，`DataEmpty` 统一传 Figma `2872:2983` 的矢量收件箱插画（80×80），工作台内空态去掉灰底与虚线外框、随卡片剩余高度铺满，标题与说明间距 2px；④指标卡边框统一 `--color-border-1`，右上角图标 32 → 40px。
- **原因：** 面包屑「数据底座」与左侧目录标题、顶部一级目录完全重复，纯噪音；四个区块标题 20px 在密集工作台里压过正文层级，18px 更接近中台标题层级；空态的灰底 + 虚线框在已经等高的卡片里显得像「表格没加载」，改成设计稿的矢量插画后留白更干净。
- **影响：** 面包屑是全局改动，所有 `/data/*` 页面的 `DataPageHead` 都不再有它；空态插图是全局共享的（`DataEmpty` 在数据底座各页都会用新插图），但「去灰底 + 去虚线框」只在 `.db-workbench` 生效，其它页仍是原有虚线盒子；18px 标题同样只作用于工作台，其它页面保持 20px，若以后要全站统一需另立决策。

## D-029 工作台插画按设计稿定位；卡片内边距 20px、标题下边距 12px

- **决定：** `.db-workbench-hero` 采用设计稿给定参数 `top: -16px; right: 100px; width: min(40%, 1180px)`（保留左侧渐变遮罩与暗色 55% 不透明度）；工作台内 `.lc-card` 内边距 20px、`.lc-card-head` 下边距 12px（全局仍是 24px / 20px），空态标题与说明间距 4px。
- **原因：** 之前为了让卡片压住插画，把插画拉到 88% 宽并贴右边（`right: -40px`），视觉上占满页头、和标题抢注意力；设计稿给的是右上角一块更克制的装饰（40% 宽、距右边 100px）。卡片内边距与标题下边距同步收紧，是因为工作台是四宫格信息密度更高的页面，24px 内边距显得散。
- **影响：** 插画在当前 1024 视口下渲染为 474×113（`bottom: 161`），与卡片行（`top: 168`）不再重叠，只作为页头装饰；若后续想让卡片压住插画，应改 `top` / `width` 而不是改卡片层叠。工作台是唯一改动内边距的页面，其它数据页的 `.lc-card` 保持 24px。
- **修正：** `.db-stat` 的边框色此前写成 `.db-stat { border-color: … }`，与 `.dsc { border-color: var(--color-border-light) }` 同权重且 pages.css 后加载，实际没生效；改为 `.dsc.db-stat`（0,2,0）后实测为 `--color-border-1`（#e0e1e6）。

## D-030 指标卡数值 24px、标签与数值之间不留间距；空态插画 64×64

- **决定：** `.dsc.db-stat` 取消 `.dsc` 的 `gap: 8px`（标签行与数值贴齐，实测间距 0），数值改用 `--font-size-title-3`（24px），数值与说明之间用 `margin-top: 8px` 维持原间距；空态插画按设计稿整图替换为 Figma `2872:2983` 的最新导出（80×80 画板、页面内渲染 64×64），全局 `.lc-empty-illustration img` 与工作台作用域同步改成 64px。
- **原因：** 40px 图标参与首行后，`.dsc` 的 8px 列间距在标签和数值之间会叠出一段视觉空档；数值 20px 在六宫格里偏小，24px 是 `--font-size-title-3` 语义 token 上最接近的档位（不新增字号）。
- **影响：** 指标卡高度从 155 降到 147；数值变成卡片里唯一的视觉重心。空态插画每次都以 Figma 导出为准（只剥掉画板灰底与偏移白底两个矩形），若设计稿更新直接重下覆盖即可。

## D-031 空态插画直接使用 Figma 当前画板（64×64）的导出，不做二次拼装

- **决定：** `empty-state.svg` 一律取 Figma 节点 `2872:2983` **当前画板**的 SVG 导出，原样落库，只删掉导出链路附带的两条背景矩形（画板灰底 `<rect width="64" height="64" fill="#7E7E7E"/>` 与偏移白底 `<rect ... fill="white"/>`），其余图层、滤镜、渐变、坐标一字不改；页面内按画板尺寸 1:1 渲染（当前 64×64，全局 `.lc-empty-illustration img` 同步）。
- **原因：** 设计稿的画板本身从 80×80 改成了 64×64，之前那份 80 板导出（`filter0_di` 里带 `feOffset dy=1 + blur 1.5 + 16% 蓝阴影`）已经是过期资产，再怎么改都是在旧图上打补丁；直接换成新画板导出后，外投影自然消失（新导出只有 `filter0_i / filter1_i` 两个内阴影滤镜），视觉与 Figma 节点截图一致。
- **影响：** 后续设计稿再调整，只需重新导出该节点覆盖 `src/assets/data-workbench/empty-state.svg`（只删两条背景矩形），**不要手工拼装子图层、不要沿用旧画板尺寸**；渲染尺寸与画板尺寸保持一致。

## D-033 图标详情弹窗继承网格的形态与尺寸

- **决定：** `IconPage` 的 `openIcon` 在打开弹窗时把网格当前的 `variant` / `size` 同步给 `previewVariant` / `previewSize`（网格为实心但该图标无实心变体时回落线性）；弹窗尺寸档位改为网格档位的超集 `[...GRID_SIZES, 48, 96]`，即 `16 / 20 / 24 / 32 / 48 / 96`。
- **原因：** 两处档位原本互不相干（网格 `16/20/24/32`、弹窗 `24/48/96`），且弹窗只在「原值是实心且图标无实心变体」时才纠正形态，导致网格切到实心后点开大图仍是线性、网格选 20 而弹窗高亮 96 的错位。这套「网格是筛选视图、弹窗是放大视图」的关系要求两者默认对齐、档位有公共基准。
- **影响：** 点开大图即所见即所得，需要更大倍数再看 48 / 96；弹窗内改形态 / 尺寸只影响弹窗本身（复制 SVG 用的也是弹窗内的值），关闭后再打开会重新跟随网格。

## D-036 页签指示条改为真·横向滑动（量测驱动，零改动同步所有消费方）

- **决定：** 指示条从「每个 `.tabs-item::after` 各自淡入」升级为**容器级单条滑块**：`src/utils/tabsIndicator.ts` 量测选中项的 `x / y / w / h` 写进容器的 `--tabs-indicator-*`，`pages.css` 的 `.tabs::before` 只做 `transform: translateX()`（260ms `cubic-bezier(.4,0,.2,1)`）+ `width` 过渡，因此**下划线、卡片式、胶囊分段三种变体的高亮块都是横向滑过去的**，可关闭页签（每项自带描边）`display: none` 不参与。
- **触发时机（缺一不可）：** `MutationObserver`（class / style / hidden / aria-selected + childList，rAF 批量）→ 切换与显隐；`IntersectionObserver` → 弹窗打开、`display:none` 展开这类「无子节点变更」的可见性变化；320ms 定时器 → 后台标签页 rAF 被暂停时的兜底；`verifyLater`（150 / 600ms 各一次）→ 弹窗首帧宽度未稳定时纠正。
- **配套改动：** ①`.tabs { isolation: isolate }` 让负层级元素不外溢；②卡片式的灰底改由 `.tabs-item::before { z-index: -1 }` 承担（画在滑块之下，滑块经过时才看得见滑动），滑块本体画白卡 + 边框；③胶囊分段的白色胶囊也交给滑块，激活项不再自带底色/阴影；④首次出现与**换行**（`--tabs-indicator-y` 变化）时打 `is-indicator-jump` 只淡入、不横穿两行。
- **原因：** 淡入型指示条在视觉上是「旧的高亮消失、新的出现」，与飞书 / Arco 的连续感差一档；真滑动必须知道相邻页签的几何位置，纯 CSS 做不到（`:has()` + `translate` 无法表达任意目标），所以量测 + CSS 变量是最轻的方案 —— 不新增 DOM、不改任何业务 JSX。
- **影响：** 全站 `.tabs` 自动获得滑动（已实测中台 6 处、低代码抽屉 6 签、数据底座胶囊 5 签，最终位置与选中项误差 < 0.1px）；`prefers-reduced-motion` 下退化为瞬切。**新增页签变体时不要再给 `.tabs-item::after` 画高亮**，统一走容器 `::before`。

## D-035 页签切换补过渡动效：指示条常驻挂载 + 分段同频过渡

- **决定：** 在 `pages.css` 的 `.tabs` 组件层加动效，五种变体统一生效：①`.tabs-item::after` 从「只在 `.is-active` 里生成」改为**常驻挂载**，非激活态 `opacity: 0 / scaleX(0.3)`，激活态 `opacity: 1 / scaleX(1)`，过渡 `opacity 180ms ease` + `transform 220ms cubic-bezier(.4,0,.2,1)`（下划线「展开并淡入」，对齐飞书 / Arco 的下划线生长手感）；②`.tabs-item` 过渡扩到 `color / background-color / border-color / box-shadow` 各 180ms（卡片式底色描边、胶囊分段白胶囊落位、可关闭页签描边、文字色统一）；③`.tabs-badge` 底色与文字色 180ms；④`.tab-panel` 增加 `tab-panel-in`（200ms 淡入 + 4px 上浮），调用方用 `key={activeTab}` 让面板重挂载即可重放；⑤`prefers-reduced-motion: reduce` 下全部退化为瞬切。
- **原因：** 原先 `::after` 只在激活项上生成，元素凭空出现 / 消失，CSS 无从过渡；分段与卡片变体则完全没有过渡，切换生硬。参考成熟后台（飞书、Arco、Ant Design）的做法：指示条常驻、只改透明度与缩放；分段靠底色 + 阴影位移感。
- **影响：** 五变体的 DOM 结构完全不变，只加样式，**低代码平台与数据底座零改动即同步获得动效**（已实测：低代码抽屉 6 个页签 40px 高、指示条 2px；数据底座胶囊 `::after` 为 `display:none` 不出现多余下划线）。页签样式演示的 line / card / segment 三行改成自带选中态的 `VariantTabs`，能真正点出切换动效；每行说明补上时长口径。新增变体时不要给 `.tabs-item::after` 写 `content` 到 `.is-active` 里，否则动效失效。

## D-034 图标页界面文案只说「中台通用图标」，不标注第三方来源

- **决定：** 删除图标页底部整块「使用方式」（基础用法 / 实心变体 / 尺寸规范 + 来源脚注）模块；页头描述、概览徽标改为「交通帮中台通用图标」的口径（徽标：`图标方案 / 中台通用图标`）；原「尺寸规范」中仍属规范内容的尺寸口径并入概览摘要一句（正文 14–16px、工具栏 16–18px、空状态与强调入口 20–24px）。窄屏（≤760px）下概览徽标不再拉伸到整行，保持自身宽度左对齐。
- **原因：** 规范站是面向内外部设计/研发的规范出口，界面上堆开发向的 JSX 示例与第三方来源既不属规范内容，也会让读者误以为图标依赖外部库；但 MIT 的署名义务不能丢，因此来源信息只保留在 `src/icons/index.tsx` 注释与 README，不进页面。
- **影响：** 图标页从 3 个区块变为 2 个（概览 + 图标库工作台）；尺寸口径仍有唯一出处（概览摘要）。后续新增图标相关说明时继续遵守「界面不写第三方来源」。

## D-037 后台风格缩略图整体左对齐：根因是承托层是 `<button>`；顺带清掉 ⌘K 与两处插画

- **决定：** ①`.admin-style-frame` 显式 `text-align: left`；②「安全培训数据台」侧栏搜索框的 `⌘K` 徽标（`.ap-kbd`）与样式删除；③分组标题用 `.ap-side .ap-side-label` 承载 `padding: 20px 8px 6px`；④「培训管理控制台」（`wbc-canvas`）删掉 hero 右侧城市插画与侧栏底部立体插画（连同 `.wbc-hero-art` / `.wbc-side-art` 样式）。
- **原因：** 缩略图的可点击承托层是 `<button class="admin-style-frame">`，浏览器 UA 样式给按钮 `text-align: center`，整张 1440 画布（`.scale-stage-inner` → `*-canvas`）全部继承它 → 缩略图里所有未显式对齐的文字都居中；**放大查看浮层用的是 `div`**，所以那边一直是对的（「常规展示居中、放大后正常」的根因）。上一轮只在五个侧栏上打补丁，属于治标。间距为 0 是另一层：画布重置 `.ap-canvas p { margin: 0; padding: 0 }`（0,1,1）压过 `.ap-side-label`（0,1,0）的 `padding`，标题既没有上间距也没有左缩进。
- **影响：** 五套风格的所有文字对齐与放大视图一致（`.ap-plan-*`、`.tp-app-label`、`.wb-top-badge`、`.wbc-menu-badge` 这类自带 `text-align: center` 的元素不受影响）；侧栏上的单点补丁与 `.tp-brand` 的旧 workaround 一并撤掉，对齐只有一个源头；搜索框到首个分组标题间距 0 → 20px（1440 稿）。**把任意缩略画布包进 `<button>` 都会带来同样的继承问题**，要么改 `div`，要么像这里一样显式声明 `text-align`。

## D-032 指标卡首行（标签 + 图标）行高 28px

- **决定：** `.db-stat-icon` 的负外边距由 `-6px -2px -2px 0` 改为 `-6px -2px -6px 0`，把「标签 + 右上角图标」这一行的实际占高从 32px 压到 28px（图标视觉尺寸仍为 40×40），标签与数值间距继续保持 0。
- **原因：** 首行过高会把数值整体往下推，标签与数值之间出现一段与 `gap: 0` 矛盾的视觉空档；只收行高不改图标尺寸，能保住 D-027 定下的图标口径。
- **影响：** 指标卡总高 147 → 143.19；`.dsc-sub`（说明）位置随之上移 4px，卡片更紧凑。扩展指标卡（业务域指标）同样受益，无需另调。

## D-038 组件上收：`src/components/ds` 组件库（按 Arco 分类）+ 只有 CSS 的控件补 React 封装

- **决定：** 新建 `src/components/ds/` 作为中台公共组件层，文件按 Arco 的组件分类切分并统一从 `index.ts` 导出：`general`（Link）、`layout`（Divider / Space）、`data`（DataTable / DataPager / DataColumn）、`display`（Tag / Badge / Avatar / Descriptions / Skeleton / Progress / Tooltip / Popover / Tree / StatCard）、`entry`（Input / Textarea / Radio / RadioGroup / Checkbox / CheckboxGroup / Switch / Cascader / Transfer / Upload / Form / FormItem）、`feedback`（Alert / Result / Popconfirm）、`navigation`（Breadcrumb / Steps / Tabs / Pagination）。样式统一追加在 `styles/pages.css` 末尾的「组件库」段，只用 `ds-` 前缀与语义变量。
- **原因：** 中台此前大量控件「只有 CSS 类名、没有 React 组件」——`Tag`、单选 / 复选、`Switch`、`Divider`、`Tabs`、`Pagination`、`Alert`、`Input`、`Descriptions`、指标卡与数据表格都被各自页面手写标记复刻，同一控件在不同页面会漂移；而原型里高频出现的 `Tree / Upload / Steps / Tooltip / Popover / Progress / Skeleton / Avatar / Badge / Cascader / Transfer / Result / Breadcrumb` 在中台完全没有实现。
- **上收口径：** 不新建视觉，只做封装。`Switch` 从 `低代码平台/styles/lowcode.css` 的 `.lc-switch` 迁到 `pages.css` 的 `.ds-switch`（数值一字不改），`低代码平台/ui.tsx` 只保留 `export { Switch } from '../components/ds'`；`DataTable` 从 `数据底座/ui.tsx` 抽到 `ds/data.tsx` 并把容器类从 `db-table-wrap / db-cell-ellipsis / db-pager` 改为 `ds-*`，`数据底座/ui.tsx` 同样只做再导出，27 处调用点零改动。既有导入路径全部保持可用。
- **不做：** 间距 / 尺寸 Token 化、品牌色与 Arco 度量并轨、抽屉与弹窗取舍等「设计决策类」缺口不在本轮范围；流程画布、大屏编辑器、页面画布、Excel 导入、模型编辑、查询构建器属于产品模块而非组件，不进组件库。

## D-039 新组件按 Arco 分类拆进既有目录，撤销「组件总览」聚合页

- **决定：** 曾短暂建过 `/components/library` 聚合页（六段分区、一页展示全部新组件），**现已删除**。改为按归属拆到左侧目录的既有分组：通用加「链接」，数据展示加徽标 / 头像 / 描述列表 / 进度条 / 骨架屏 / 气泡提示 / 弹出面板 / 树，数据输入加开关 / 级联选择 / 穿梭框 / 上传，导航加页签 / 面包屑 / 步骤条，反馈加气泡确认 / 结果页。每个组件一页，结构统一为「形态与状态 → 业务场景 → 与其他控件的分工 → 使用注意事项」。
- **原因：** 聚合页把 18 个组件塞在一页里，既不符合「中台一个组件一页」的既有组织方式，也让「按组件查规范」变成「先翻总览再找」。拆开后每个目录的分组也补齐了中台原本的缺口（页签此前没有独立页，只在菜单页里附带演示）。
- **影响：** `App.tsx` 加 18 条路由、`AppLayout` 的 `NAV_GROUPS` 在四个分组内各加若干条；`LibraryPage.tsx` 删除。页签页直接复用 `utils/tabsIndicator` 的量测滑块，切换时同样是横向滑动。

## D-040 新组件一律复用既有类名家族，不为「新组件」另造一套视觉

- **决定：** 上收过程中凡是中台已有视觉的，组件一律渲染既有类名，新增 CSS 只补缺口。具体：`Divider` → `.ds-divider` + `is-with-text / is-left / is-right / is-dashed`（原先自造的 `.has-text`、`.is-inset` 已删）；`StatCard` → 数据卡片的 `.dsc / dsc-head / dsc-label / dsc-value / dsc-sub / dsc-meta / dsc-icon / dsc-badge`（自造的 `.ds-stat*` 已删）；`Skeleton` → `.dsc-skeleton` 家族（自造的 `.ds-skeleton*` 已删，只补 `.dsc-skeleton-row` 与 `.is-circle`）；`Form / FormItem` → `.frm-grid / frm-field / frm-label / frm-control / frm-req`（自造的 `.ds-form*` 已删）；`Textarea` → `.mdl-textarea`（自造的 `.ds-textarea` 已删，只补 `:disabled` 与 `.is-error`）；字段说明统一用 `.inp-help`（新增 `.frm-field > .inp-help` 取辅助文字色）。
- **原因：** 第一版组件层按「新组件配新前缀」造了 `.ds-stat*`、`.ds-form*`、`.ds-skeleton*`、`.ds-textarea` 等平行实现，等于给同一个视觉维护两套 CSS——中台改一次变量，两套里的另一套会悄悄脱节，违反「不重复造已有能力」。
- **影响：** 删除约 260 行重复 CSS。判定标准固定为：**先搜既有类名家族，能复用就复用，只有确实没有的形态才新增 `ds-` 类**；新增类必须挂在既有家族内部（如 `.dsc-skeleton-line.is-circle`），不再平行开一套。组件页的 demo 只用既有脚手架（`.demo-grid / .demo-block / .demo-label / .demo-stage / .demo-panel / .note-list`），只为图标承托块、可点文字块、截断文本补了三个 `.demo-*` 辅助类。
## D-041 组件库第二轮：统一演示底色、修正浮层定位、补齐收起行为

- **决定：** ①头像填充改 `--color-primary-solid`（主题色第 9 阶）+ `--color-white` 文字；②骨架屏列表里的头像同口径；③组件演示区不再用灰底 `.demo-panel`，新页统一用 `.demo-stack`（无底色、无圆角、无内边距），模块落在白底或 `.demo-block` 白卡上；④气泡提示与弹出面板加 `width: fit-content`；箭头由「旋转 45° 的方块」改为 `border` 三角形；⑤`Cascader / Popover / Popconfirm` 补点击空白关闭与 Esc 关闭；⑥输入框、选择器的「控件 → 提示文字」间距统一 2px；⑦上传区悬停/拖入时描边与文案取第 9 阶、底色回白；⑧设置项行改用 `.set-list / .set-row`。
- **根因（浮层偏移）：** `.ds-tip`、`.ds-popover`、`.ds-space`、`.ds-badge-wrap` 都是 `display: inline-flex`，放进 `.demo-block`（列向 flex）后作为 flex 子项被 `align-items: stretch` **拉满整行**，于是 `left: 50%` 算的是整行的一半，气泡就跑到几十上百像素之外。加 `width: fit-content` 后三者恢复成触发器自身宽度，`translate(-50%)` 才真正居中。这不是定位算法的问题，是父级布局把元素撑开了。
- **根因（菱形超出）：** 旧箭头是 8×8 方块 `rotate(45deg)`，旋转后包围盒 11.3px，压进气泡内又被 `overflow` 裁掉一半，看起来就是一个歪菱形。改成 `border-top: 5px solid` 的等腰三角形（宽 10、高 5），底边与气泡底边正好相接，下方变体只翻转 `border` 方向。
- **根因（设置项行）：** 之前用 `Space` + `.demo-label-row` 拼这一行，`.ds-space` 的 `display/align-items` 与 `.demo-label-row` 的 `justify-content: space-between` 互相打架，行高被压塌、开关各自贴着文字块顶部。改为专用 `.set-row`（`align-items: center` + 上下 14px 内边距 + 底部分隔线），三行开关稳定在同一垂直中线上。
- **影响：** 组件页视觉不再与灰底打架；浮层位置误差从几十像素回到 0；级联/面板/气泡确认可点外关闭，符合「一屏只留一个浮层」的口径。既有 `.demo-panel` 保持不变，20 个老页面零改动。
## D-042 组件库第三轮：树能力补齐、浮层宽度与换行、级联页场景拆分

- **决定：** ①`Tree` 增 `checkable` / `checkedKeys` / `onCheck` 与 `onAdd` / `onEdit`，行内操作**悬停或键盘聚焦时才出现**，出现时隐藏该行计数让位；②气泡提示取消 `nowrap`，改 `width: max-content; max-width: 240px` 自动换行；③弹出面板宽度 `max-content` 夹在 200–360px（原 180–320）；④上传文件行的删除按钮改 `inline-flex` 居中，悬停底色取 `--color-danger-bg-subtle`、图标取 `--color-danger-solid`；⑤骨架屏「列表骨架」改用 `.dsc-skeleton-row`（原来是 `Space` + `flex:1`，被 `width: fit-content` 压成 0 宽所以看不到灰条）；⑥级联选择页拆成「基础用法 · 怎么选」与「放进表单 · 怎么和别的字段一起用」两个不同场景；⑦树的「选中结果」不再显示原始 key（`nb`），改为回显中文路径 + 层级 + 条数。
- **原因：** ①树在真实业务里既要点选也要批量勾选，还要就地新增/编辑，缺这三样就只能回到「点节点跳页面」的老路；②③只在 `left/transform` 上改不动「气泡跑偏/面板太窄」的观感，根因是宽度被内容或 `nowrap` 固定；④20px 按钮里放 12px 图标，靠默认基线对齐必然偏左；⑤`width: fit-content` 是上一轮修浮层偏移引入的，`Space` 里的 `flex: 1` 子项因此失去参照；⑥两个示例都在展示同一个控件，读者看不出「单独用」和「在表单里用」的区别；⑦`nb`、`zj` 这类 key 是给程序用的，摆在规范页里对读者没有信息量，还容易被当成「拼音缩写是规范」。
- **影响：** 树页从 4 段扩到 6 段（三层结构 / 行内操作 / 复选框树 / 节点状态 / 空数据 / 注意事项），数据由两层扩到三层；气泡最多两行、面板最宽 360px，超出的内容该走抽屉；删除按钮的悬停反馈与「删除」语义一致，不再用中性灰。
## D-043 演示容器分两档：`.demo-panel`（灰底画布）与 `.demo-stack`（无底色）

- **决定：** 组件页的演示容器按「会不会压掉组件自身的浅色」分两档：需要一块canvases衬底的仍可用 `.demo-panel`（灰底 + 圆角 + 20px 内边距），表格、进度条、气泡、弹出面板、树这类自身带白底或浅底的内容一律用 `.demo-stack`（`display:flex; gap:20px`，**无底色、无圆角、无内边距**），让它们直接落在白色 `.card` 上。本轮把表格页最后 12 处 `.demo-panel` 全部换掉，至此**所有组件页的灰底画布归零**（18 个新组件页 + 表格页）。
- **原因：** 灰底本意是"画布"，但凡内容自身有底色（表格白底、面板白底、骨架灰条），灰底就会变成第三层底色，既降低对比度又让"模块边界"多出一条并不存在的分隔。用户在多轮反馈里反复指出「灰色背景影响内容展示」，根因是同一处。
- **影响：** `.demo-panel` 仅保留给"需要一块衬底的独立形态展示"（如老的按钮状态矩阵），新写组件页不再使用；判定标准写进 ARCHITECTURE.md，避免下次又有人顺手加灰底。
## D-044 尺寸 Token 扩展：`--space-*` / `--size-*` / `--chart-*`

- **决定：** 在 `global.css` 的 `:root` 补齐三组token：①间距八档 `--space-1…8`（4/8/12/16/20/24/32/40，替换原 `size-1…10`）；②控件高度 `--size-control-mini/-sm/-/lg`（24/28/32/40）、图标 `--size-icon-sm/-/lg`（14/16/20）、行高 `--size-row/-compact/-line`（48/44/22）；③图表色阶 `--chart-1…8`（全部由既有标签实色组合，不引入新色值，暗色自动重映射）。
- **原因：** 迁移决策 A1/A4 要求把散落 px 收进 Token；原型实测 2205 处硬编码色值、间距多为 5/7/9/18px 的随手值，没有统一口径就无法做到“规范更新时业务自动跟随”。
- **影响：** `src/data/variables.ts` 的 `sizeTokens` 改名并补 `rowSizeTokens`/`chartTokens`；`SizeVariablesPage` 新增“行高”段（含 48px 表格实例）；`FunctionalColorPage` 新增“图表色阶”段（8 色块 + 柱状示例）；`.ds-table td` 改用 `--size-row`，`tr.is-compact` 由 40px 改为 `--size-row-compact`（44px），与决策 B4 对齐。

## D-045 低代码平台独立交付：`studio.html` 入口 + `低代码平台界面/` 单文件产物

- **决定：** 把低代码平台做成可双击运行的独立交付物，而不是塞进规范站里。新增 `studio.html` 作为第二个 Vite 入口，`src/studio/main.tsx` 用 `HashRouter` 只挂 `/lowcode/*`，`LowCodeApp` 增加 `standalone` 开关：开启时顶栏不再渲染一级目录 `TopbarNav`，改为显示当前模块名，Logo 也不再链回规范站。`npm run build:studio` 走独立构建（单入口、`inlineDynamicImports`、`cssCodeSplit: false`），再由 `scripts/build-studio.mjs` 内联成 `低代码平台界面/index.html`。
- **原因：** 用户要求“针对原型 1:1 输出新的 HTML 文件到 `低代码平台界面`”，同时“后台主框架仍用中台的黑色顶栏与 LOGO”。单文件产物保证 `file://` 双击即用，不依赖 localhost；独立入口保证规范站与平台互不干扰（规范站的单文件构建仍然只内联 `index.html`）。
- **影响：** `vite.config.ts` 变成双入口，`optimizeDeps.entries` 同步；`build:studio` 是新增脚本，`build`/`build:file` 行为不变。平台内的弹窗、页签、表格直接复用中台组件类与变量：实测按钮 32px / 16px 内边距 / 圆角 4px，`ds-table` 行高 48px（紧凑档 44px），弹窗左右留白相等（居中），暗色下背景 `#121317` 且无一处硬编码白底。平台样式本次只做 Token 化：11px 全部提到 12px、2/3px 圆角并入 `--radius-sm`，非档位间距（5/6/7/9/10/14/17/18/26/28px）按就近档位收敛，剩余 1/2/3px 属光学微调保留为字面量。
## D-046 低代码平台重建：以原型 10 个入口为唯一结构依据（v1 作废）

- **背景：** 上一版 `src/低代码平台/` 是自行设计的 3 入口（应用管理 / 应用设计 / 应用市场）+ 7 弹窗页签，与原型结构不一致；「应用市场」原型里并不存在。
- **决定：** 新建 `src/低代码平台界面/`，严格按原型 10 个入口重建，收敛为单 HTML 入口内的路由：`/apps`（01-应用管理）、`/design/pages|models|flows|config|release`（02~06）、`/runtime`（08-企业应用）、`/screen`（大屏展示）、`/portal`（应用门户预览）。外壳保留中台黑顶栏与中台 LOGO，其余布局按原型 `.platform-shell`：左侧 workspace 切换 + 应用工作空间导航 + 使用帮助 + 账号切换，主区为面包屑 + 页面标题 + 指标卡 + 应用区 + 页脚。
- **做法：** 不再靠目录名推测。用 `node` 起本地静态服务（`http://127.0.0.1:8901`）跑起原型，直接从渲染后的 DOM 抽取每页的结构、文案、字段与筛选项，作为还原依据。
- **影响：** `studio.html` 已指向 v2（`src/studio/main.tsx` → `src/低代码平台界面/StudioApp.tsx`）；产物从 1.85MB 降到 552KB（v2 只含已还原页面）。v1 仍被规范站 `#/lowcode` 引用，暂不删除，待 v2 覆盖全部入口后再统一。
## D-047 原型还原改为「规则 + 索引 + 逐页清单」机制

- **决定：** 把「按原型还原界面」固化为强制流程，写进 `AGENTS.md` 的独立章节；同时建两处长期资产：设计系统索引 `.ai/design-system-index/`（Token/组件/模式/新鲜度）与逐页任务清单 `.ai/prototype-restoration/tasks.md`。
- **原因：** 前几轮还原反复出现同一类偏差——自造「应用市场」入口、把 5 个并列入口合并成页签、02 页丢第三栏、字段抄错 4/9、把占位页当完成。根因不是能力问题，而是**每次都在临场判断，既没有可复用的依据，也没有验收卡点**：既不查设计系统（改成扫全量或凭记忆），也不做页面清单，更没有「用户确认才进入下一页」的强制停点。
- **关键约束：**
  - 原型是内容与交互的唯一依据，设计系统是视觉的唯一依据，AI 只有实现权；**设计决策只管浮层形态，不构成改信息架构的授权**。
  - 单页面逐步：清单 → 逐页深入 → 逐页交付 → **用户确认才进下一页**。
  - 「已实现」≠「已验收」，只有用户明确确认才能标「已确认」。
  - 原型读取禁止用截断 `innerText` 或浅层 DOM 代替真实结构；交互必须读脚本。
- **影响：** 后续原型还原任务的第一动作变成读索引与清单，而不是读源码或写代码；设计系统变更后只需局部更新索引（`manifest.md` 的 mtime 是过期判据）。本次**未做任何页面还原**，只建机制。
## D-048 设计系统基础能力补齐：字面量 Token 与「状态反馈」组件优先

- **背景：** 核查发现 `pages.css`（10074 行）中 hex 已清零，但间距裸 px 661 处、宽高 397 处、行高 91 处、动效 77 处、阴影 37 处、圆角 25 处、z-index 22 处；同时 10 个被引用的 Token **根本不存在**（静默失效），且业务页面仅 2 个文件引用 `components/ds`、12 个文件手写 `.mdl` 结构。
- **决定：**
  1. **Token 只补真正缺失的家族**：行高 2 个、层级 6 个、动效 4 个、缓动 3 个、断点 4 个、透明度 2 个，共 21 个（178 → 199）。取值**直接采用历史实际使用的主档值**（如 `--duration-base: 0.18s` 对应实测 53 处），保证迁移时视觉零变化。
  2. **刻意避免重复语义**：不新增 `--line-height-base`，正文继续用既有 `--size-line`(22px)，否则会出现「含义相同、数值不同」的双 Token。
  3. **先修 bug 再谈治理**：把 10 个未定义引用按语义映射到既有 Token（如 `--shadow-2`→`--shadow-sm`、`--radius-circle`→`50%`），属纯修复、无视觉取舍。
  4. **P0 只做状态反馈先行**：Empty / EmptyInline / Spinner / Loading 先落地并接入 `ds/index.ts`，因为三套私有空态（`lc-empty` 21 处 + `st-empty` + 数据底座）与三处散落 spinner keyframes 是当前最重复的债。
  5. **Modal / Drawer 不改面板**：`.mdl` / `.drw` 是「装在预览框里」的定位（`position:relative; z-index:1`），全屏浮层能力靠新增 `.ds-modal-layer` 提供，面板样式复用不动，避免规范站演示漂移。
- **原因：** 用户明确要求「不推翻现有设计系统、不重新设计 UI、不批量改历史页面」。因此所有取值都从既有实现反推，而不是另定一套。
- **影响：** 规范站新增 `/variables/motion`、`/components/empty`、`/components/loading`，`/variables/size` 增加「行高」段；`ds/index.ts` 增加 4 个组件与 4 个类型。历史裸值**本轮一处未迁移**，全部登记进 `.ai/css-debt.md` 按批处理。
## D-049 浮层交互：新增全屏层，面板样式与既有演示一律不动

- **决定：** 新建 `components/ds/overlay.tsx`（`Modal` / `Drawer`）与 `components/ds/message.tsx`（`message` 单例），**面板视觉 100% 复用既有 `.mdl` / `.drw-panel`**，只新增 `.ds-overlay-layer` / `.ds-overlay-mask` / `.ds-overlay-panel` 这层「全屏壳」以及 `Modal` 的四个尺寸档（`.ds-modal-size-sm/md/lg/xl` = 400/560/720/960）。
- **原因：** 核查发现 `.mdl` / `.drw` 是「装在 `.mdl-stage` 预览框里」的定位（`position:relative; z-index:1`），直接改成全屏会让规范站既有的 8 段弹窗演示、6 段抽屉演示全部漂移；而业务侧 12 个文件正在手写 `.mdl` 结构，缺的正是「全屏 + 遮罩 + 滚动锁定 + 焦点管理 + ESC」这层能力，不是面板本身。
- **行为口径（均已浏览器实测）：** 遮罩 `--z-mask`(1000) / 面板 `--z-modal`(1010) / Message·Toast `--z-message`(1200)；滚动锁定带引用计数（多层只锁一次）；焦点进入面板并在 Tab 内循环、关闭归还触发元素；× / 遮罩 / ESC 三种关闭都可按 props 关闭；`loading` 时三种关闭方式全部失效。
- **Message / Toast 分工（用户决策 A）：** Message 走新单例（顶部居中、最多 5 条、默认 3s、可手动关、5 种类型、同 `key` 原地替换）；Toast 保留既有 `useToast` 行为，仅把 `.toast-region` 的裸 `z-index:100` 改为 `var(--z-message)` —— 否则新增的 Modal 会把它盖住，属改动带来的回归修复。
- **踩坑记录：** ①遮罩铺满整层，点击目标是 mask 而非 layer，判据必须用「不在面板内」，不能写 `target === layer`；②`.ds-overlay-panel` 作为 flex 项会被内容撑缩，导致 `.mdl` 的 `width:100%` 失去参照（实测只有 225px），必须给它 `width:100%` + `justify-content:center`。
- **影响：** `ds/index.ts` 增加 `Modal`/`Drawer`/`DrawerField`/`OverlaySection`/`OverlayHint`/`message`/`useMessageCleanup` 与 4 个类型；规范站 `ModalPage`/`DrawerPage`/`MessagePage` 各新增首个「可交互演示 · 真实组件」段（既有静态演示段保持原样）。
## D-050 修正：全局提示的图标与加载圆环一律复用，不再自建

- **背景：** D-049 交付 Message 时，我只读了 `.msg` 的盒子样式（边框/内边距/阴影），**没去看规范站里 Message 实际怎么渲染图标**，于是自建了 `.ds-message.is-*` 颜色类、用 Tabler `<Icon>` 代替既有的 `StatusIcon`、自建 `.ds-spinner-ring`（2px currentColor 圆环）代替既有的 `.msg-spinner`（18px / 3px / 0.8s linear）。同一个东西出现了两套视觉。
- **决定：**
  1. `message.tsx` 改用既有 `StatusIcon`（20 视框的实心圆图标）+ 既有 `.msg is-{tone}` 类，颜色由已有的 `.msg.is-success .msg-icon` 等规则提供，**删除**自建的 `.ds-message.is-*` 颜色规则。
  2. `Spinner` / `Loading` / 按钮内加载**统一复用 `.msg-spinner`** 圆环本体，只补 `is-sm`(14/2px)、`is-default`(18/3px)、`is-lg`(26/3px) 与 `is-inherit`（currentColor）四个修饰；**删除** `.ds-spinner-ring` 与 `@keyframes ds-spinner-rotate`。
  3. 按钮内加载改用 `<Spinner size="sm" tone="inherit" label="" />`，**删除** `.ds-btn-inline-spinner`；`label=""` 表示状态由按钮文字表达，不再额外播报「加载中」。
- **原因：** 用户指出「全局提示里有现成的加载中图标和动效」。设计系统的价值在于「同一件事只有一种画法」，我在已有答案的地方另起一套，直接破坏了这一点。
- **影响：** 全仓「转圈」只剩一个来源 `.msg-spinner`（`pages.css:6636`）+ 4 个尺寸/色调修饰；规范站 Message 页的静态演示与本组新组件**视觉完全一致**。Spinner 尺寸由 14/20/28 变为 14/18/26（与既有 18px 基准对齐），`LoadingPage` 文案已同步。
## D-051 规范站定位纠偏：只做界面/交互/说明，且不为新组件另起演示块

- **背景：** 上一轮给 Modal / Drawer / Message 各加了一段「可交互演示 · 真实组件」放在页面最顶部。这三个页面**本来就有**自己的交互演示（`.mdl-overlay` / `.drw-overlay` / `.msg-live-layer`），于是同一件事出现了两套演示和两种结构，页面结构被打乱。用户同时明确：本站**不是** Arco / AntD 那种带前端代码的组件库文档，只做界面展示、交互效果与使用说明。
- **决定：**
  1. 把这条定位写进 `AGENTS.md` 的独立章节「规范站定位（不得违反）」四条硬约束。
  2. **删除**三处新增演示块与 `components/OverlayPlaygrounds.tsx`，页面恢复原有章节顺序；新组件的能力说明只留在 `.ai/design-system-index/components.md`。
  3. **不展示** Props 表与代码片段：`EmptyPage` / `LoadingPage` 的「关键 Props」整段删除，页面文案里的 `size="md"` `mode="block"` `EmptyInline` 等实现标识换成设计语汇（「尺寸档」「行内加载」「极简内联」）。
  4. `LoadingPage` 标题由「加载与转圈」改为「加载」，删掉单独讲解「转圈」的章节——它只是加载图标的一个属性，不是独立组件；目录项同步改为「加载」。
  5. `MessagePage` 补「与轻提示的区别」对比表（说明两者分工，纯设计口径，无代码）。
- **顺带纠正两处自造规范：**
  - `Modal` 尺寸档由我自造的 400/560/720/960 改回既有口径 **400（确认）/ 520 / 640 / 820（表单三档）**，与 `ModalPage`「尺寸与结构」一致。
  - `Drawer` 删除 `placement: 'left'` 与配套 CSS —— 规范里只有右侧抽屉，左边是我凭空加的。
- **原因：** 「演示新组件」不能成为新增平行结构的理由；同一件事在规范站只能有一种画法、一套结构。自造尺寸档与抽屉方向会让规范与实现都不再唯一。
- **影响：** `ds/index.ts` 导出不变（Modal/Drawer/message 仍在，供业务页使用）；`ModalPage`/`DrawerPage`/`MessagePage` 各少一段并回到原结构；`LoadingPage`/`EmptyPage` 无代码内容。
## D-052 第三组：三件基础控件纳入统一出口 + 步骤条补错误态

- **决定：**
  1. `Select` / `DatePicker` / `TimeRangePicker` **只做再导出**，从 `components/` 根目录进入 `ds/index.ts`，实现与样式一行未改（它们已具备 portal、键盘导航、多选、面板定位）。规范站里原先直接引用根目录文件的 4 个页面（`SelectPage`/`FormPage`/`ModalPage`/`DrawerPage`）改为从统一出口取，运行时已实测正常。
  2. `Steps` 增加 `status?: 'wait' | 'process' | 'finish' | 'error'`，允许逐节点指定状态；错误节点用危险色 + 警示图标，已在 `pages.css` 补齐 `.ds-step.is-error` 的文字色（原先只有 dot 有样式、且组件从不输出该类）。
- **原因：** 核查时发现这三个组件「有实现、能力够、但没进统一出口」，属于用户点名的「已有组件但没有统一导出」——按约束应整理复用而不是重写。步骤条缺 error 是「能力不足」，而失败/驳回是流程类页面的必然场景。
- **口径：** 错误态只表达「这一环节失败」，**不承担原因说明**；规范站明确要求同时给出失败原因与可执行下一步，避免只把节点变红。
- **影响：** `ds/index.ts` 增加 3 个组件 + 4 个类型；`/components/steps` 新增「中途失败 · 驳回重提」段（3 个案例：横向停在失败节点、纵向带失败原因、修正后重新进入），页面仍无代码/Props。

## D-053 · 02 页面设计还原：只用中台组件，缺什么先列清单不新建

- **日期：** 2026-11-18
- **背景：** 用户要求「开始原型还原任务 02，有的部分全部用中台的规范组件改造，中途有缺失的组件或 Token 都详细列出来，不急改，最后我做决定」。
- **决定：**
  1. 弹窗一律用 `ds/Modal`，提示用 `ds/message`；按钮 / 表格 / 标签 / 输入框 / 多行输入一律复用 `.ds-btn` / `.ds-table` / `.tag` / `.inp` / `.sel` / `.mdl-textarea`。即使中台没有对应组件（分段控制器、折叠面板、迷你工具条等），也**只用现有 Token 手写骨架，并登记到缺口清单**，不新增组件、不新增 Token。
  2. 数据不编造：页面、字段、流程节点、页面设置全部取自原型种子 `资源/产品应用.js`（解压 gzip 后读取），字段标识原样保留。
  3. 原型缺陷不擅自改写产品结构：`renameGroup` / `deleteGroup` 在原型里是死按钮（模板引用、methods 缺失），本轮按按钮 title 的字面语义补实现（行内重命名；删除分组后页面回落「业务办理」，且「业务办理」不可删），并在任务清单与交付报告里标注待确认。
- **原因：** 缺口清单是「用户做决策」的输入，不是「AI 顺手补组件」的授权。若在还原过程中顺手加 Segmented、Collapse，会绕开组件立项与规范页，形成第二套未经确认的规范。
- **口径：** 还原任务的产物只有「页面」；设计系统的产物只有「Token + 组件 + 规范页」。两者在同一次提交里互不越界，缺口写进 `.ai/design-system-backlog.md`。
- **影响：** 新增 `pageDesignData.ts` 与 `pages/design/`（PageTree / PageOverview / PageEditor / PageDialogs / FormPaper）；`studio.css` 追加 02 段约 700 行（全部走语义变量）；缺口清单 11 项组件 + 8 项 Token 进入 backlog，本轮未实施。

## D-054 · 补 Collapse；Segmented 不新建（用 `Tabs variant="segment"` 的图标形态）

- **日期：** 2026-11-18
- **背景：** 交付 02 后我列出「缺 Segmented / Collapse」两项，用户要求「先把这两个做了再开始 03」。动手前逐项核实，发现结论有一项是错的。
- **核实结果：**
  1. **Segmented 并不缺**：`src/components/ds/navigation.tsx` 的 `Tabs` 早有 `variant="segment"`（胶囊分段，滑块指示条由 `utils/tabsIndicator` 量测驱动），`/components/tabs` 第一段就有「胶囊分段 · 时间粒度」演示。我在 02 里手写 `.st-segmented`，属于**没搜就重造**。
  2. **Collapse 确实缺**：全仓只有 `border-collapse` 与 `PageAnchor` 的折叠态，没有任何折叠面板组件。
- **决定：**
  1. **不新建 `Segmented` 组件**。改为给 `TabItem` 增加 `icon?: string` 与 `ariaLabel?: string`，`icon` 存在且无 `label` 时输出 `.is-icon-only`（正方形图标按钮），补 CSS `.tabs.is-segment .tabs-item.is-icon-only { padding: 0 var(--space-2) }`。这样「终端切换」「视图切换」走同一套页签机制，指示条仍然滑动。
  2. **新建 `Collapse`**（`ds/collapse.tsx`）：`items` 数据驱动，`accordion` / `ghost` / `compact` 三个修饰；展开动画用 `grid-template-rows: 0fr → 1fr`（不量测高度，内容变形也自适应）；标题是真实 `button`（`aria-expanded` + `aria-controls`）；收起时正文挂 `inert`，避免 Tab 键进到看不见的控件。
  3. 规范站新增 `/components/collapse`（4 段：基础分组 / 手风琴 / 无外框 / 注意事项），`/components/tabs` 补「胶囊分段 · 纯图标」演示；低代码平台 02 的 `.st-segmented`（3 处）、`.st-mode-switch`、`.st-prop-group`（`<details>`）全部替换，并删除对应 CSS。
- **原因：** 「缺组件」必须先证明缺。设计系统已有能力被绕过，是比缺组件更严重的问题——它会分裂出第二套视觉与第二套行为。
- **口径：** 只有「换一个场景就完全不能用」才算缺。同族能力差一个形态 → 扩展现有组件，不新建。
- **影响：** `ds/index.ts` 增加 `Collapse` 与两个类型（累计 55 个导出）；`pages.css` 追加折叠面板段与页签图标段；02 删除 3 个自制控件与约 90 行 CSS。

## D-055 · 「行内小号 / 竖排页签」与「树·分组目录」都用扩展现有组件，不新建

- **日期：** 2026-11-18
- **背景：** 用户要求「先补这两项再开始 03」。先核实：`Tabs` 已有三种形态，`Tree` 已有多层级 / 复选框 / 悬停行内操作；缺的是**形态**而不是**组件**。
- **决定：**
  1. `Tabs` 增加 `size?: 'md' | 'sm'`（`.is-sm`，高 32px、间距收紧）与 `vertical?: boolean`（`.is-vertical`，竖排侧栏；选中项带 `--color-primary-bg-subtle` 底，指示条改贴右边缘纵向滑动，复用 `utils/tabsIndicator` 已量测的 `--tabs-indicator-y/-h`，**不改 JS**）。
  2. `Tree` 增加节点级 `icon` / `group` / `selectable` / `actions`，树级 `footer`。`group: true` 的分组头：不渲染展开箭头（换文件夹图标）、`tabIndex=-1`、`aria-selected` 不输出、`pick()` 直接返回——分组只承担归类，不是可选对象。
  3. 低代码 02 的 4 处手写页签（`.st-local-tabs` / `.st-prop-tabs` / `.st-settings-nav` / `.st-editor-tabs > button`）与整个 `PageTree` 结构全部替换；删除对应 CSS 共 13 个规则块。
- **原因：** 同族能力缺一个形态 → 扩展；换一个场景就完全不能用 → 新建。页签与树的缺口都属前者。
- **口径：** 分组头不可选是**产品语义**，不是样式问题；因此由组件（`group`）保证，而不是让每个调用方自己拦 `onSelect`。
- **影响：** `TreeNodeData` 从 5 个字段扩到 9 个；`Tabs` 增 2 个 props；`PageTree.tsx` 从 130 行结构性 JSX 降为 99 行配置；02 的 `studio.css` 再减约 120 行。

## D-056 · 03 数据模型按原型口径实现，操作链接统一走 `ds-btn-text`

- **日期：** 2026-11-18
- **背景：** 03 数据模型要按原型 `资源/models-api.js` 的 `ModelsPanel` 还原。第一版有两处偏离原型，自查后已改：①「访问业务数据」只弹提示、没有界面；②页签与操作文案自行改名（「模型变更记录」「访问业务数据」）。
- **决定：**
  1. 「访问业务数据」= **主区切换的数据管理视图**（原型 `<template v-else>` 整块替换），不是弹窗：返回模型列表 / 记录数 / 关键字搜索 + 重置 / 新增记录 / 上传 Excel·CSV / 导出 CSV / 刷新 / 全字段表格 + 查看·编辑·删除 / 空行文案 / `共 N 条`。记录校验按原型 `recordCheck()`（记录ID 唯一、必填、数值、最大长度验证器、唯一索引）；只读引用资源禁止增改删；绑定了流程页面的模型禁止从模型层删记录。
  2. 文案照原型模板，不按语义改写：页签 = 「实体模型 / 数据库日志」，行操作 = 「模型设计 / 数据管理 / 设为共享 / 删除模型」。保存模型后按原型写 `sync = '草稿待发布'`（列表定义状态变橙色）。
  3. 表内操作一律 `<span class="ds-table-actions"><button class="ds-btn ds-btn-text">`，危险操作用 `.ds-btn-text.is-danger`。**禁止自造 `ds-table-link` 这类没有样式的类名**——它会静默退化成浏览器原生按钮。
- **原因：** 原型是产品内容与交互的唯一依据，页签名与行操作名属于产品信息，不是视觉决策；而「弹个提示说已打开」是最容易被误认为完成、实际没有功能的写法。
- **口径：** 原型里收在 `a-dropdown`「···」里的动作（共享 / 删除），在中台下拉菜单组件补齐前**平铺成链接**，并登记为缺口；不自行发明第三种收纳方式。
- **影响：** `modelDesignData.ts` 增 `sync` 与 `records`；`ModelsModule.tsx` 约 1400 行；`DesignPage` 给 `ModelsModule` 传 `onSaved` 让保存后脏标记回落；`pages.css` 补 `.ds-table-actions .ds-btn-text.is-danger` 提权（此前表内危险操作会丢掉红色）；01 应用管理与 03 数据模型共 11 处 `ds-table-link` 全部替换。


## D-057 · 04 流程设计：单一数据源编辑 + 分支用扁平节点表达

- **日期：** 2026-11-18
- **背景：** 原型 04 不是独立组件，而是 `PagesPanel` 的 `flowManagement` 模式（`listMode='flows'`）；流程数据是扁平 `page.nodes[]`，用 `branchOwnerId + branchId` 表示「这个节点属于哪个分支」，`nextNodeId`/分支 `target`/`mergeTarget` 全部由 `flow-graph.js` 的 `sync()` 派生。
- **决定：**
  1. 工作台**不再维护 draft 副本**：所有编辑直接写 `flows`（`patchFlow` = 深拷贝 → 修改 → `syncNodes`）。原型 `nodeChanged` 就是实时写 `page.nodes`，节点「保存节点草稿」只做校验与提示，不是提交动作。
  2. 分支编排的结构常量照原型：条件节点至少 2 条分支、末尾唯一默认分支不可删；并行节点 `mode` 三态（rules/formula/all）；分支内节点随分支删除一并移除。
  3. 流程定义放在独立模块 `flowDesignData.ts`（含 `ensureConfig` / 图形工具 / 校验 / 种子），不改 02 的 `StudioPage.nodes` 摘要结构 —— 02 的「业务链路」是概览，04 是完整可编辑定义，两者共用同一份原型节点事实。
- **原因：** 双数据源（draft + flows）会让「加分支/插节点」这类操作只在一边生效，看起来像点了没反应；而分支若用嵌套结构存储，就无法表达「分支里还能再分支」（原型用同一条扁平数组递归渲染）。
- **口径：** 校验只覆盖本项目需要的项（节点名、人员来源、通知内容、API、分支数与默认分支、汇合节点）；原型里依赖运行时的判断（接口幂等、退回合法性、并发分支）不在设计态校验。
- **影响：** 新增 3 个界面文件 `FlowCanvas.tsx` / `FlowNodePanel.tsx` / `FlowModule.tsx` 与 1 个数据文件；`studio.css` 增「04 流程设计」段约 9.6KB；`DesignPage` 多一个分支。


## D-058 · 交互式下拉一律用 `Select` 组件；`sel` 只是它的样式类

- **日期：** 2026-11-19
- **背景：** 用户指出「新建数据资源」弹窗里的下拉是浏览器原生弹层，不符合中台规范。核实：低代码平台界面里有 **56 处**原生 `<select className="sel">`，其中 01 应用管理 2 处、02 页面设计 12 处、03 数据模型 11 处、04 流程设计 29 处、DesignPage 1 处。`.sel` 在 `pages.css` 里确实存在，但它描述的是 **Select 组件的触发器**（`.sel-wrap` 内的 `.sel`），写在原生 select 上只改到收起态，展开面板仍是系统弹层。
- **决定：**
  1. 56 处全部换成 `<Select options={...} value={...} onChange={...} />`；保留原有的 `ariaLabel` / `disabled` / 占位文案。
  2. `Select` 的 props 改成**按 multiple 分叉的联合类型**：单选 `onChange: (value: string) => void`、多选 `onChange: (value: string[]) => void`。这样调用点不必再写 `String(value)` 强转，也就没有理由为了类型方便退回原生 select。
  3. 原生 select 有浏览器给的固有宽度，换成 `.sel-wrap` 后必须显式给宽度，否则在 flex 行里会被压成 0：`.st-filter .sel-wrap` 固定 160px；`.st-field` / `.st-model-form` / `.st-flow-rule` / `.ds-table` 内 100%。
- **原因：** 设计规范管的是**打开后的面板**（选项行高、勾选、悬停、浮层阴影），原生 select 在这部分完全不可控；「收起态看起来对」是最容易蒙混过关的假一致。
- **口径：** 纯展示、不可交互的静态枚举继续用文字或 `tag`，不要为了「像下拉」造一个假下拉。
- **影响：** `src/components/Select.tsx`（props 联合类型 + commit 里的一次类型收敛）；`src/低代码平台/ui` 之外的 8 个界面文件被批量改写；`studio.css` 增 4 条宽度规则；AGENTS.md 增第 5.b 条；`低代码平台/pages/AppEntryDrawer.tsx` 按 multiple 拆成两个分支。

## D-059 · 「复用中台组件」= 调用组件，不是套类名；顺带补齐 4 类控件的裸用能力

- **日期：** 2026-11-19
- **背景：** 修完下拉之后，用户继续问「为什么输入框、复选框等等很多组件也没有引用中台规范」。实测低代码平台界面还有原生 `<input className="inp">` 40 处、`type="checkbox"` 23 处、`type="radio"` 3 处、`<textarea>` 7 处。根因不在代码，在**规范条款本身写错了**：AGENTS.md 第 5 条原文是「通用控件一律复用中台类名（`ds-btn` / `inp` / `sel` / `tag` …）」，把「复用」定义成了「复用类名」，于是「裸标签 + 中台类名」在条款上完全合规。
- **为什么类名合规却仍然不对：**
  1. `.inp` 是**容器样式**（`display:flex; height:32px; padding:0 10px; border`），`ds/Input` 渲染的是 `div.inp > input`，内部 `input` 被复位成 `flex:1; border:0; background:transparent; padding:0`。直接写 `<input className="inp">` 是「把容器样式扣在输入元素上」，收起态看着像，聚焦环、内边距、清空按钮、前缀图标全部没有。
  2. `.st-check` 只有 `display:flex/gap/color/font-size/cursor`，**没有一条针对内部 input 的规则**；而 `.ds-checkbox` / `.ds-radio` 是 `appearance:none` 自绘 16px（语义描边 + 主色填充 + SVG 勾选符 + 悬停/聚焦/按下 `ds-press-ring`）。这 26 个勾选/单选框一直是浏览器默认 13px 系统控件。
  3. 视觉基本一致会骗过自查——这就是为什么要改条款，而不是只改代码。
- **决定：**
  1. **AGENTS.md 第 5 条重写**：判定标准从「用了中台类名」改为「调用了 `src/components/ds` 导出的组件」；明确「裸标签 + 中台类名视为未遵循规范」；如实注明当前只有按钮还没有组件（`ds-btn` 仍是类名形态）。
  2. **补齐组件裸用能力**（表格、矩阵里控件没有可见标签，之前 `label` 必填直接卡住了替换）：
     - `Input` 增 `type` `maxLength` `min` `max` `list` `readOnly` `autoFocus` `className` `onClick` `onKeyDown` `onBlur`；
     - `Textarea` 增 `onBlur` `readOnly` `className`；
     - `Checkbox` / `Radio` 的 `label` 改为**可选** + 新增 `ariaLabel`，内部用 `hasLabel()` 判定，无 label 时不渲染空 span。
  3. 73 处原生控件全部替换：FlowModule 2 / PageDialogs 2 / FormPaper 2 / PageTree・AppManagePage・DesignPage 搜索框 3 / ModelsModule 18 / PageEditor 13 / FlowNodePanel 29。搜索框统一成 `<div className="st-search"><Input prefixIcon="search" /></div>`，并删掉手写 `<Icon>`，避免出现双图标。
- **原因：** 规范的价值在于「一个入口改、全站生效」。类名只是样式的句柄，组件才是行为（键盘、无障碍、动效、清空、受控）的载体；继续用类名等于把规范降级成一份 CSS 约定。
- **口径：** 新增界面一律先搜 `src/components/ds` 有没有现成组件；确实缺能力时补 props，不要退回裸标签。补齐 props 后要顺手回填 `.ai/design-system-index/components.md`。
- **影响：** `AGENTS.md`（第 5 条 + 新增第 5.b 条下拉口径）；`src/components/ds/entry.tsx`（Input / Textarea / Checkbox / Radio）；7 个界面文件；`studio.css` 搜索框相关规则（`.st-search` 内的手写 Icon 定位规则作废）。
- **踩的坑：** `readOnly` 只在 `Textarea` 里被吃掉了、`Input` 的 `<input>` 忘了往下传——因为它是**可选 prop**，`tsc --noEmit` 不报错，必须人工对着 `<input>` 元素核对属性表。

## D-060 · 按钮组件化：类名是组件的实现细节，不是对外契约

- **日期：** 2026-11-19
- **背景：** 中台规范一直**没有 `Button` 组件**，只有 `.ds-btn` 一串 CSS 类；规范站按钮页是「用类名手写 `<button>`」的演示。低代码平台界面、`src/低代码平台/`、`src/数据底座/` 共 **1243 处** `ds-btn` 全部是手写类名。这是全站最后一个还没组件化的通用控件。
- **决定：**
  1. 在 `src/components/ds/general.tsx` 新增 `Button` / `ButtonGroup` / `buttonClass()`，与 `Link` 同属「通用」分类；`ds/index.ts` 统一出口。
  2. API 按设计语汇命名：`variant`（primary / secondary / dashed / outline / text）、`size`（mini / small / default / large）、`tone`（success / warning / danger，可叠加在任意类型上）、`shape`（round / circle）、`long`、`loading`、`icon`、`className`。
  3. **组件内部输出的 className 与迁移前手写组合逐字一致，CSS 一行未改**（`.ds-btn` 那 340 行原样保留）。因此迁移是「零视觉变更」的重构，出问题也只需回退调用点。
  4. `className` 追加在末尾，平台骨架类（`st-` / `lc-`）继续透传；Alert 内的 `.ds-btn-tint`（只在 `.alert-actions` 作用域下有效）也走 `className`，不提升为通用 tone。
  5. 不能是 `<button>` 的元素（2 个 `<label>` 文件上传触发器、1 个 `<span>` 视觉按钮、3 个 react-router `<Link>` 按钮）改用 `buttonClass()`，元素语义与交互不变。
  6. `loading` 统一渲染 `.ds-btn-spinner` 并自动加 `aria-busy`；按钮被点击后在等待结果时不需要调用点再手写遮罩。
- **原因：** 「一个入口改、全站生效」的前提是调用的是**组件**。类名只是样式句柄，组件才承载键盘、无障碍、加载态、形状与尺寸的组合约束。
- **影响：** `src/components/ds/general.tsx`、`src/components/ds/index.ts`、`src/pages/ButtonPage.tsx`（8 个 section 结构不变，只把类名演示换成组件演示）、51 个界面文件共 523 个按钮元素经 codemod 迁移 + 12 处手工改写；`AGENTS.md` 第 5 条删除「按钮还没有组件」。
- **踩的坑：** ①`<button>` 开标签里可能有箭头函数 `=>`，用 `indexOf('>')` 找标签结束会截断，必须逐字符扫并跳过 `{}` 与字符串 ②`TagTone` 是色板名（blue / green / red / amber），不是语义名（primary / success / danger），新增页面时容易写错 ③同一处 `Button` 上不要写 CSS 类形态的 `is-danger`，要用 `tone="danger"`。

## D-061 · 05/06 四个模块：数据与界面分层，审批链路的硬约束照搬原型

- **日期：** 2026-11-19
- **背景：** 用户要求一次性还原 `API管理` / `门户管理` / `应用设置` / `应用发布`，含 API 三个子编辑器与发布审批流。
- **核实的原型口径（不是猜的）：**
  - `05-应用配置.html` 只是壳，靠 URL `?tab=api|portal|settings` 切换；`06-应用发布.html` 是 `?tab=release`；
  - API 管理 → `资源/models-api.js` 的 `window.ApiPanel`（含 `ApiContractEditor` / `ApiMockEditor` / `ApiScheduleEditor` 三个子编辑器）；
  - 门户管理 → `资源/workspace-panels.js` 的 `window.PortalPanel`；
  - 应用设置 → `资源/portal-settings.js` 的 `window.SettingsPanel`；
  - 应用发布 → `资源/app.js` 里把 `ReleasePanel` 指向 `window.EnvironmentPanel`（同在 `workspace-panels.js`）。
- **决定：**
  1. 每个模块一份数据文件（`apiManageData.ts` / `portalSettingsData.ts` / `releaseData.ts`），类型 + 种子 + 校验与状态机集中在这里；界面文件只做渲染与交互，沿用 03/04 的分层。
  2. 7 个种子能力定义、4 个能力分组、5 个能力配置页签、3 类字段时间语义、3 种定时触发方式、5 个设置分区、发布链路 11 个动作全部按原型保留，不合并入口、不删字段。
  3. **审批链路的三条硬约束原样照搬**：申请人不能自批、批准人不能执行同次正式部署、申请/批准/部署三处都校验该固定版本的测试结论与两类证据（正向路径 + 必要反例）。`releaseData.ts` 的 `testEvidence()` 是唯一判定入口。
  4. 配置检查按原型 §6.2.1 表 19 的 `CHK-01`～`CHK-10` 返回，阻断项不得放行、警告项须列出。
  5. 门户的「当前账号是否落在可访问角色内」判定补一条：**应用管理员始终可进入**，否则默认草稿会给自己弹「保存后无法进入应用」的假告警。
- **影响：** 新增 3 个数据文件 + 6 个界面文件（`ApiModule` / `ApiMockEditor` / `ApiScheduleEditor` / `PortalModule` / `SettingsModule` / `ReleaseModule`，输入输出字段合同编辑器内联在 `ApiModule`）；`DesignPage` 把最后那个 `else` 占位拆成四个分支；`studio.css` 追加四段样式（约 20KB，前缀 `st-`）。

## D-062 · 下拉菜单用 portal 到 body；点状步骤条用 `type` 扩展而不是新建组件

- **日期：** 2026-11-19
- **背景：** 两件事一起做：①「导航」分类缺下拉菜单（`backlog.md` 的 P2 池里挂了一行「与 Popover 不同，需要选中项 + 分组 + 快捷键」，一直没做，导致 03/05 操作列的「···」只能退化成小弹窗）；②`Steps` 只有数字节点，缺 Arco / AntD 的点状形态。
- **决定 1：Dropdown 的面板 portal 到 `document.body`，用 `position: fixed` 定位。**
  - 原因：`DataTable` 与抽屉都带 `overflow: auto`，表格行内的「···」如果就地绝对定位会被裁掉——上一轮还原 03/05 已经踩过一次浮层被裁。挂到 body 后，行内、抽屉内、滚动容器内都能正常展开。
  - 附带要求：打开时按触发器的 `getBoundingClientRect()` 算坐标；期望方向放不下自动翻到另一侧（底部不够→顶部，右侧不够→右对齐）；水平方向夹在视口内（左右各 8px）；`scroll` / `resize` 用 `rAF` 节流重算；层级用已有的 `--z-dropdown: 100`（这个 token 建好后一直没人用）。
- **决定 2：触发器的 `aria-*` 与事件用 `cloneElement` 挂到子元素上，不套一层 `role="button"`。**
  - 原因：包一层 `role="button"` 会变成「按钮套按钮」——上一轮门户菜单行踩过嵌套 button 的坑。现在的规则是：子元素是 DOM 标签（如头像 `span`）时补 `role="button"` + `tabIndex`；子元素是组件（`Button` / `Link`）时只注入 `aria-haspopup` / `aria-expanded` / `onClick` / `onKeyDown`，焦点与语义由子控件自己承担。
  - 子元素的 `onClick` 先执行，没被 `preventDefault` 才切换面板，保证调用方可以拦。
- **决定 3：键盘操作落到面板上，打开后主动 `focus()` 面板。**
  - 一开始用 `autoFocus`，但 `autofocus` 对 `div` 不可靠，导致 `↓↑` 没有落点。改成在 `useEffect` 里显式 `panelRef.current?.focus()`，再配合 `tabIndex={-1}`。`Esc` 关闭后焦点回到触发器。
- **决定 4：点状步骤条给现有 `Steps` 加 `type?: 'default' | 'dot'`，不新建平行组件。**
  - 原因：同一套「状态机 + `current` 推导 + `status` 覆盖 + 横纵方向」逻辑，dot 只是换了一层皮（不渲染序号与对勾，只留 8px 圆点）。新建组件等于把状态机复制一份，改一处漏一处。
  - 无障碍：点状没有文字能读出状态，所以给进行中的步骤补 `aria-current="step"`；`default` 形态一并加上，属于收紧而不是改行为。
  - 不做的：AntD 的 `progressDot` 自定义渲染函数、Arco 的多级子菜单与 `trigger="contextMenu"`。规范站不展示代码，开放渲染函数无法用案例表达到位。
- **影响：** `src/components/ds/navigation.tsx`（Dropdown / DropdownButton / Steps 的 `type`）、`src/components/ds/index.ts`、`src/pages/DropdownPage.tsx`（新）、`src/pages/StepsPage.tsx`（+2 节）、`src/App.tsx`、`src/components/AppLayout.tsx`、`src/styles/pages.css`（下拉菜单段 + 点状步骤条段 + 规范页演示小件）。
- **踩的坑：** ①定位逻辑里把「期望在上方」误写成翻转条件，结果 `top-*` 全部落到了触发器下方——`placeAbove` 要按「期望方向 + 放不下才翻」先给初值再判断 ②React 的 `onMouseEnter` 是 `mouseover` 代理，用 `dispatchEvent(new MouseEvent('mouseenter'))` 测不出来，必须用真实鼠标移动 ③`TagTone` 与 `ButtonTone` 命名体系不同（色板名 vs 语义名），两个组件的 tone 不能互换。

## D-063 · 浮层投影按语义档位取值；固定定位的浮层必须持有「元素引用」而不是「矩形快照」

- **日期：** 2026-11-19
- **背景：** 用户验收 Dropdown 时提了两个问题：①面板投影用了 `--shadow-hover`，而 `/variables/shadow` 明确写着 `shadow-2` 是「下拉菜单、气泡卡片」的投影；②打开下拉菜单后滚动页面，面板停在原位不跟触发器走。
- **决定 1：补齐 `--shadow-none / --shadow-special / --shadow-1 / --shadow-2 / --shadow-3` 五个 CSS 变量，Dropdown 面板改用 `--shadow-2`。**
  - 根因不是「随手挑了 hover」，而是**语义档位只存在于文档、没有落到 CSS**：`src/data/variables.ts` 的 `shadowTokens` 列了 7 档，但 `global.css` 的 `:root` 只有 `xs / sm / card / hover / toast` 五个，`shadow-1 / 2 / 3` 根本没有对应变量可用，于是写面板的人只能就近取一个「看起来像浮层」的 hover 阴影。
  - 现在的口径：浮层层级看档位（`shadow-2` 下拉菜单 / 气泡卡片 / 选择与级联面板，`shadow-3` 弹窗 / 抽屉），`shadow-hover` 只表示「可点击卡片的悬停反馈」，不再当浮层投影用。
  - 暗色不是简单复用亮色值：深色下靠加深表达层级，`--shadow-2` 用 `rgba(0,0,0,.55)`、`--shadow-3` 用 `.6`，与既有暗色 `--shadow-toast: rgba(0,0,0,.6)` 同一量级。
- **决定 2：`DropdownPanel` 接收触发器**元素**（`anchorEl: HTMLElement`），每次定位都重新 `getBoundingClientRect()`。**
  - 根因：原来 `Dropdown` 在打开瞬间把 `getBoundingClientRect()` 的结果（`DOMRect` 快照）存进 state 传给面板，`scroll` 监听虽然挂了、`rAF` 也重算了，但算的是**同一份过期矩形**，所以面板纹丝不动——「监听了滚动」不等于「跟得上滚动」。
  - 顺带修了受控打开（`open` 由外部给）时 `anchorEl` 为 `null`、面板渲染不出来的隐患：`visible && !anchorEl` 时从 `rootRef` 补一次引用。
  - 规则化：**任何 `position: fixed` 的自绘浮层都不许缓存锚点矩形**，只存元素引用，坐标在 `place()` 里现算。
- **影响：** `src/styles/global.css`（`:root` 与暗色各补 5 个阴影变量）、`src/styles/pages.css`（`.ds-dropdown-panel` 投影）、`src/components/ds/navigation.tsx`（`anchor: DOMRect` → `anchorEl: HTMLElement`）。
- **遗留（同类不一致，等用户点头再动）：** `.sel-dropdown.is-floating`（下拉选择面板）、`.dp-panel`、`.trp-panel`、`.ds-cascader-panel`、`.ds-popover-panel` 仍取的是 `--shadow-hover` / `--shadow-toast`；`.drw-panel`、`.mdl` 也还是 hover / toast，按档位应是 `shadow-3`。改这些会改变已被验收的界面观感，所以本轮只修 Dropdown，其余登记进 `design-system-backlog.md`。

## D-066 · 浮层盖住顶栏不是层级问题，是「面板脱离了触发器」：面板夹在触发器的滚动区里

- **日期：** 2026-11-19
- **背景：** 用户滚动页面把触发按钮推到顶栏后面时，下拉面板仍停在视口顶部，把深色顶栏整片盖住，问「是不是层级太高了，成熟后台组件怎么定义下拉菜单的层级」。
- **结论 1：z-index 不背这个锅，也不能往下压。**
  - 成熟后台的统一做法是**浮层高于框架层**：Ant Design 的 `zIndexPopupBase` = 1000，下拉 `+50` = 1050、气泡 `+70`、Message `+1010`，而应用顶栏一般只有 ~100。本站刻度是 内容 `0` → 页内吸顶 `10` → 顶栏 `30` → 移动端目录抽屉 `45` → 浮层 `100` → 遮罩 `1000` → 弹窗 `1010` → 消息 `1200`，`--z-dropdown: 100` 已经低于 Ant 的相对位置。
  - 压到顶栏之下会立刻炸掉另一个场景：**顶栏内部的菜单（账号菜单、工具条菜单）会被自己的容器盖住**——面板虽然 portal 到 body，但 z-index 一旦低于顶栏就一样被遮。
  - 所以刻度保持不变，只把「为什么浮层在框架层之上」写进 `global.css` 的层级注释与 `tokens.md` 第 13 节，避免下一个人再想「顺手把它压下去」。
- **结论 2：真正的病灶是面板与触发器脱钩。** 触发器滚到顶栏后面时已经不可见，面板却在视口里飘着，用户既点不到锚点、又看不清顶栏。
  - 修法照 Floating UI 的 `hide` 中间件 / Radix 的 `hideWhenDetached`：**面板只在触发器的「可见滚动区」里摆放**。
  - `getClipRect(anchorEl)` 沿祖先链求「视口 ∩ 所有 `overflow != visible` 容器」的交集。本项目滚动放在 `.main`（`overflow-y: auto`），算出来的上边界正好是顶栏下沿 `64px`，所以面板被夹住后**物理上不可能画到顶栏上**；顶栏内的菜单没有滚动祖先，clip 退化为视口，行为与以前一致。
  - 摆放优先级：滚动区里放得下 → 夹在滚动区（宁可贴合边界也不越界）；放不下 → 退回整个视口（面板比容器还高时，溢出的可用性优于被压扁或直接消失）。
  - 触发器被裁掉（`anchor.bottom <= clip.top` 等四种情况）→ 直接 `onClose()` 收起。
- **顺带修掉的翻转 bug：** `wantAbove` 分支里写成 `placeAbove = spaceBelow > spaceAbove`，等于「下方更宽就往上放」，与注释相反。表现是触发器贴着内容区上沿、上方又放不下时，面板被夹到 `clip.top + 8` 正好压在触发器身上。改成 `spaceAbove > spaceBelow` 后，该场景正确地翻到下方（触发器 `66–94`、面板 `98–287`，零重叠）。
- **顺带去掉 rAF 节流：** 原来滚动重算走 `requestAnimationFrame`，后台标签页 / 慢帧下 rAF 被饿死，面板会停在旧坐标（实测在隐藏标签页里滚动 100px 面板纹丝不动）。改成滚动 / 缩放同步调 `place()`，并用 `setStyle(prev => …)` 在坐标未变时跳过重渲染。Chrome 的 `scroll` 本身约一帧一次，重算只读一次矩形，代价远小于错位。
- **影响：** `src/components/ds/navigation.tsx`（`getClipRect` + `place()` 重写 + 翻转条件 + 去掉 rAF）、`src/styles/global.css`（层级注释补刻度与理由）、`src/pages/DropdownPage.tsx`（注意事项 +1 条）。
- **验证：** 逐档 `scrollTop` 0→100→200→300→360 时面板与触发器间距恒为 4px（`335/367`、`235/267`、`135/167`、`75/107`），**没有一档的 `panelTop < 64`**；`scrollTop = 400` 时触发器被裁掉、面板自动收起；四个摆放位置零重叠（顶部两档确实在触发器上方）；触发器贴内容区上沿时翻到下方（`66/98`，零重叠）；键盘 `↓` 打开 / `Esc` 收起正常；Console 0 error。
- **测试环境的坑：** 集成浏览器里的页面是 `visibility: hidden`，`page.mouse.wheel` 与程序化 `scrollTop` 触发的事件会被浏览器延迟/合并，采样会看到「面板没跟上」的假象。判定逻辑必须手动 `dispatchEvent(new Event('scroll'))` 才能稳定复现（rAF 同样会被饿死到 ~2 次/秒）。

## D-064 · 自绘图标与文字符号统一收口到图标库；表格空态改用缺省页小号

- **日期：** 2026-11-19
- **背景：** 用户指出「中台规范里部分组件的图标像是自定义图标」，另要求按钮里的「添加」图标、表格空数据、表格「更多」图标都换成图标库 / 缺省页口径。
- **排查方法（可复用）：** 直接打开离线单文件，遍历 44 个规范路由，统计 `viewBox !== "0 0 24 24"` 的 `<svg>`（图标库统一 24 视框），再按父级 class 回溯源码。比人读代码更可靠——`StatusIcon`、`SiderIcon`、`SortIcon`、`ts-close` 这些自绘件全是这样被找出来的。
- **决定 1：自绘图标按「是不是图标」逐类处理，不搞一刀切。**
  - 换成图标库：菜单页侧边栏 4 个图标（`package` / `truck` / `chart-bar` / `settings`）、展开尖括号（`chevronRight`）、表格排序（`sort-ascending` / `sort-descending`）、指标卡涨跌（`arrow-up` / `arrow-down`）、行尾更多（`more`）、分页省略号（`dots`）、studio 的 14 处全角 `＋`（`plus`）。
  - **保留自绘**：① `StatusIcon` 实心圆——它是「实心底 + 白色字形」的整体构成，图标库同名 filled 变体虽可平替，但 tone→图标语义（primary 现在也是感叹号）尚未定稿，用户明确要求先不动；② 所有 12×12 关闭 `×`（页签关闭、全局提示 / 轻提示关闭）；③ 品牌 Logo；④ 图表（进度环、环形图、折线、sparkline、关系图画布）；⑤ 缺省页插图。
  - 判据写进规范口径：**能表达「一个界面动作 / 状态」的图标必须来自 `src/icons/`；品牌标识、数据可视化与插图各有归属，不算图标**。
- **决定 2：文字符号当图标用时一律改图标。** 全角 `＋`、`···`、`…` 都是「看起来像图标但不受图标库约束」的假一致，字号、对齐、深浅全靠文字继承，必须换成 `<Icon>`。
- **决定 3：表格空态用 `Empty size="sm"`（64px 插图），不是 `Empty` 默认号，也不是 `EmptyInline`。**
  - 表体为空是「整块区域没有内容」，用缺省页插图承担「为什么空」；但表格行高有限，96px 会把表体撑得很空，所以固定取小号。
  - 只有一两行高的窄位置（下拉无匹配、下拉面板）仍用 `EmptyInline`；`/components/empty` 的注意事项与设计系统索引同步改了这句，避免规范和实现互相打脸。
  - `DataTable` 的默认空态（未传 `empty`）一并改成 `Empty size="sm"`，studio / 数据底座 / 规范页三处口径统一。
- **顺带修的同类缺陷：** `icons:check` 报出 5 个解析不到的名字（`forbid` / `tree` / `logout` / `people` / `pin`），`Icon` 会静默回退成 `help-circle`——页面上真实可见的错误图标。已改成 `ban` / `sitemap` / `logout`（新增进图标库）/ `users` / `map-pin`。
- **studio 的同类项：** 能力类型 `⇄ / ⌘`（业务 API、MCP 只读 / 动作工具）、字段工具条与门户菜单的 `↑ ↓`、`← 返回模型列表`、组件卡 `◇` 一并换成图标库；这些是「单个字符当图标」的典型——字符的字形、基线与大小都随字体走，换字体就变形。
- **影响：** `src/icons/tablerSource.tsx`（`icons:build` 重生成，252 个）、`scripts/tabler-icons.config.mjs`、`src/pages/{MenuPage,TablePage,DropdownPage,DataCardPage,EmptyPage}.tsx`、`src/components/ds/{data,display}.tsx`、`src/数据底座/pages/QualityPage.tsx`、`src/低代码平台界面/pages/design/{ModelsModule,SettingsModule,FlowNodePanel,FlowCanvas,ApiModule,PortalModule,FormPaper}.tsx`、`src/低代码平台界面/{apiManageData,pageDesignData,flowDesignData}.ts`、`src/低代码平台界面/{pageDesignData,flowDesignData}.ts`、`src/styles/pages.css`、`src/数据底座/styles/data.css`、`.ai/design-system-index/components.md`。
- **踩的坑：** ① 排序/筛选图标是描边件，沿用原来的 `--color-text-4`（#B9BBC5）会淡到看不见，改 `--color-text-3`；② `.ds-table-sort` / `.ds-table-filter` 的 svg 颜色规则如果统一写死，会把「筛选激活变主题色」吃掉——描边件的颜色要留给继承；③ 图标库里的 `logout` / `pin` / `tree` 在 `@tabler/icons` 里本来就有，缺的只是配置项，先查 `node_modules` 再决定是加图标还是改引用。

## D-065 · 组件属性面板照原型的「页签 + 跳转条 + 分节」做，能力口径集中到一张 schema 表

- **日期：** 2026-11-19
- **背景：** 用户指出「低代码界面和原型界面的右侧功能差距很大」，要求按原型交互与布局还原，并替换为中台组件。
- **结论 1：结构照原型，不按「一个字段一个大表单」平铺。** 右栏固定为：两页签「组件设置 / 数据与交互」→ 组件头（名称 / 类型 · 字段标识）→ 分组跳转条（基础设置 / 选项 / 默认值 / 组件能力 / 校验）→ 可折叠分节 → 末尾「排列与标题位置」→ 右边界拖宽（290–520px）。按钮与数据展示类没有可折叠分节，跳转条一并隐藏（否则全是空锚点）。
- **结论 2：类型差异写进 `pageFieldSchema.ts` 一张表，不散落在 JSX 里。** `TRAIT_GROUPS` 决定某类型有没有标题 / 提示 / 描述 / 状态 / 必填 / 可清空 / 长度 / 字数统计；`SPECS` 是 23 类专属能力；`specItems()` / `defaultModes()` 负责联动过滤（如「菜单宽度」只有选了自定义才出现、上传项只在允许上传时出现、列表的操作项只在开启操作时出现）。改口径只改这张表，面板与画布一起变。
- **结论 3：高级子编辑器先做简化版，并在界面上说清楚。** 条件 = 单条（字段 + 运算符 + 值）、事件 = 触发时机 + 引用能力、公式 = 文本输入。理由是完整条件编辑器 / 公式编辑器 / 事件设计器属于独立能力，一次做完会让这一页迟迟不能验收；简化版能跑通业务闭环，也不假装自己已经做完了。
- **结论 4：数据展示 16 类先上画布占位 + 属性说明，不假装能渲染。** 项目内没有图表库，真实图表要么手写 SVG 要么引入依赖（属规范新增能力，需先确认）。占位块明确写「下一轮接入」，避免出现「点了没反应」的死按钮。
- **影响：** 新增 `src/低代码平台界面/pageFieldSchema.ts`、`src/低代码平台界面/pages/design/PageFieldInspector.tsx`；改 `pageDesignData.ts`（`StudioField` 扩 config 等字段 + 组件库补 16 项 + `FIELD_TYPE_LABEL`）、`PageEditor.tsx`、`FormPaper.tsx`、`styles/studio.css`。


## D-067 · 图标选择器是通用组件；浮层定位抽成 `ds/floating.ts` 与 Dropdown 共用

- **日期：** 2026-11-19
- **背景：** 门户管理「菜单编排 → 图标」原来是 `<Select>` 里一行 5 个文字符号（`▤ ◈ ▸ ✓ ◎`），既不是图标库的东西、也不是宫格。用户要求换成中台图标库里的 59 个图标，且下拉必须用宫格。
- **决定 1：做成中台组件 `IconPicker`（`ds/entry.tsx`），不做低代码平台内部控件。** 用户明确选「中台组件」——门户菜单、应用图标、数据源图标都是同一个需求，写死在 `st-` 里等于每次重造。
- **决定 2：触发器收起后只显示图标，不显示中文名。** 图标含义由上下文（菜单名、应用名）承担；宫格里每格的悬停提示与 `aria-label` 用中文名，兼顾扫读与读屏。未选时显示占位文字，不用第一个候选冒充默认值。
- **决定 3：宫格默认 8 列 + 顶部搜索。** 59 个候选一屏放不下，靠滚动找不如按名字找；候选少于 10 个时用 `columns` 收窄（规范页案例给了 6 列的用法）。
- **决定 4：浮层定位抽成 `src/components/ds/floating.ts`，Dropdown 与 IconPicker 共用。**
  - 这套逻辑已经出过两个线上问题（滚动不跟手、盖住顶栏），复制一份到新组件等于把坑复制两份。
  - 共用后规则集中在一处：只持有锚点元素引用、每次现读矩形、夹在「视口 ∩ 裁剪祖先」、触发器被裁掉即收起、滚动同步重算不走 rAF。
  - **新增一条边界规则：向上求交遇到 `position: fixed`（或带 `transform` / `filter`）的祖先就停。** 低代码平台的 `.st-modal-layer` 是 fixed，它已经脱离上层 overflow；继续把 `.st-content`（x 从 236 起）算进来，会把可见区缩成弹窗里的窄列，触发器瞬间被判「被裁掉」，面板一打开就关闭。
- **决定 5：门户图标集合换成图标名，老数据回退。** `PORTAL_ICONS` 从 5 个符号换成 59 个 Tabler 名（用户给的那份清单，逐个核对过库里都有）；种子与「新增菜单 / 新增目录」默认值改为 `file-text` / `folder`；渲染统一走 `MenuIcon`，`resolveIconName` 认不出（老草稿里的 `▤`）时回退到默认图标，不出现空方框。
- **影响：** 新增 `src/components/ds/floating.ts`、`src/pages/IconPickerPage.tsx`；改 `ds/entry.tsx`（IconPicker）、`ds/index.ts`、`ds/navigation.tsx`（DropdownPanel 改用 hook，删掉自己那份 place）、`styles/pages.css`（`.ds-iconpicker*`）、`低代码平台界面/portalSettingsData.ts`、`低代码平台界面/pages/design/PortalModule.tsx`、`低代码平台/icons.tsx`（转发 `resolveIconName` / `getIconMeta` / `iconToSvg`）、`App.tsx` 与 `AppLayout.tsx`（新页路由与目录）。
- **验证：** 面板 59 格 / 8 列 / 搜索自动聚焦 / portal 到 body / 投影 = `--shadow-2`；搜索「车」5 个、「truck」4 个；点选收起并标记未保存；方向键 + Enter + Esc 正常；Console 0 error。

## D-068 · 页签、弹窗滚动体、表格固定列三条规则由组件强制，不再靠每页自觉

- **日期：** 2026-11-19
- **背景：** 用户截图指出低代码「应用设计」里多处控件是「长得像中台组件」而非真组件：左侧菜单是 `Button variant="text"` 列表、模块页签是 `<Button className="tabs-item">`、表格是手写 `<table>`、弹窗把「取消/保存」塞进滚动体、内容区灰底、内容贴边。要求「后期引用组件必须有此规则」。
- **决定 1：页签一律 `<Tabs>`。** 横排 `line`、卡片 `card`、左侧竖排目录 `vertical`（选中项主色浅底 + 主色字），分组计数用 `badge`。`<Button className="tabs-item">` 这类「套类名的按钮」禁用：键盘左右切换、指示条位移、`aria-selected` 全都不在按钮里。
- **决定 2：`DataTable` 自己守住表格规则，页面不再逐处声明。**
  - 末列是操作列（`key === 'actions'` / 表头「操作」/ 显式 `fixed:'right'`）时自动固定右侧并带投影；`DataColumn.fixed` 可显式覆盖。
  - 单元格默认 `white-space: nowrap` + 单行省略；复合单元格用 `.ds-cell-stack` 让「标题 / 说明」每行各自省略；操作列由组件自动包 `.ds-cell-actions`，按钮不会因列被压窄而折成三行。
  - 规范站 `TablePage` 的注意事项与固定列示例同步改口径：「有操作列即固定，随组件默认生效」。
- **决定 3：`Modal` 新增 `subHeader`，与 `footer` 一起把「不滚动的区域」还给使用者。** 弹窗内页签放 `subHeader`、底部操作放 `footer`，两者都是 `flex: none`；禁止把按钮条塞进 `.mdl-body`（滚动后按钮会飘到内容中间，用户截图里的「取消 / 保存能力定义」就是这样）。
- **决定 4：白底 + 1px 分隔线取代「灰底 + 白卡片」。** 应用设计内 `.st-api-kind` / `.st-settings-main` / `.st-release` / `.st-model-main` / `.st-page-workspace` 的 `--color-fill-1` 全部改白，分区靠 `--color-border-light` 的分隔线与留白（上 24 / 左右 40）区分。
- **顺手修的真 bug：** `SettingsModule` 的「设置项保存后写入应用草稿」那段提示原本是 `.st-settings`（flex row）的兄弟节点，跟 `main` 抢宽度 —— 角色表格因此被压到 336px 宽、只剩操作列可见。把提示移进 `main` 尾部后表格恢复 1208px。
- **影响：** `ds/data.tsx`、`ds/overlay.tsx`、`styles/pages.css`（`td nowrap` / `.ds-cell-stack` / `.ds-cell-actions` / `.mdl-subhead`）、`pages/TablePage.tsx`、`.ai/RULES.md`（第 11–13 条）；studio 的 `ApiModule` / `SettingsModule` / `ReleaseModule` / `FlowModule` / `ModelsModule` / `DesignPage` / `AppManagePage`。
- **踩坑：** ① 单文件产物会被浏览器缓存，验证时必须带 `?b=<时间戳>` 刷新（否则看到的是上一版，白查半小时）；② `.ds-cell-ellipsis` 的 `max-width: 200px` 对复合单元格不适用，撑不开的列会被固定列盖住，需要显式 `width`。

## D-069 · 按钮分级改用「序列命名」：次要（蓝描边）→ 三级（灰描边），不再是「灰底次要 + 蓝描边」

- **日期：** 2026-11-20
- **背景：** 原有五类型里「次要」是灰底填充（`color-fill-2`），「描边」才是蓝描边（`color-primary-border`）。两个名字与视觉强弱是**错位**的：蓝描边的「描边」比灰底的「次要」更强调，但从名字上读不出来。用户要求：主要按钮不变、次要按钮改为蓝描边蓝字、另加一档灰描边黑字且明确「比蓝描边低一级」，并指名先调查成熟后台的分级命名。
- **调研（三套主流体系）：**
  - **Ant Design 5.21+**：`color` × `variant` 正交 —— `color="default" variant="outlined"` 是灰描边、`color="primary" variant="outlined"` 是蓝描边。能拼出这两个样式，但**两者语义平级**，表达不了「谁高一级」。
  - **Semi Design**：`type` 序列（`primary` / `secondary` / `tertiary` / `warning` / `danger`）+ `theme` 正交（`light` / `solid` / `borderless` / `outline`）。**`tertiary` 就是最低一档的描边按钮。**
  - **Shopify Polaris**：纯序列 `primary` → `secondary` → `tertiary` → `plain`，单调递降。
- **决定 1：走序列分级，词表定为 `primary` / `secondary`（蓝描边）/ `tertiary`（灰描边）/ `dashed` / `text`。** 「高一级」是层级问题，只有序列命名能承载；正交的 color 方案留作备选，不在本体系落地。
- **决定 2：迁移映射保证视觉只发生「填充 → 描边」，层级不翻转。**
  - `outline` → `secondary`：视觉**完全不变**（都是蓝描边），只是换上高一级的名字。
  - `secondary`（灰底填充）→ `tertiary`：灰底变灰描边，优先级仍是「最低的功能按钮」。
  - 灰底填充这一档**整体删除**；`buttonClass` 的默认 variant 从 `secondary` 改为 `tertiary`，无 variant 的调用不会突然变蓝描边。
- **决定 3：`tertiary` 悬停与按下只换填充色，描边始终保持 `color-border-2` 不变。** 描边一加深或一转到主题色，就与 `secondary` 抢层级，两档分级当场失效；这也与 AntD / Arco 的 `default button hover → primary` 刻意不同。
- **决定 4：文字按钮按飞书后台口径。** 不占固定高度（`--btn-height: auto`），悬停色块比文字四周各多 4px，悬停底 `color-primary-bg-subtle`、按下 `color-primary-bg`，文字按 9 → 10 → 11 阶加深。表格操作列同样出蓝底，用 `gap: 8px + 负外边距 -4px` 保住「字间净距 16px」与「首字与表头左沿对齐」。
- **顺手修的真 bug：** `.ds-btn:not(:disabled):not(.is-active):hover` 特异性是 (0,4,0)，压住 `.ds-btn:not(:disabled):active` 的 (0,3,0) —— **所有按钮的按下态一直在显示悬停色**。改用 `.ds-btn.ds-btn:not(:disabled):active` 提到 (0,4,0) 并靠声明顺序取胜，表格内那条 `:active` 透明补丁随之删除。
- **影响：** `ds/general.tsx`（`ButtonVariant` + 默认值）、`styles/pages.css`（五种类型 + 状态叠加 + 文字按钮 + 表格操作列 + 按下态）、`pages/ButtonPage.tsx`（类型表 / 状态表 / 变量表 / 注意事项 / 各 demo）、`低代码平台界面/styles/studio.css`（`.st-api-actions` 间距）、`数据底座/styles/data.css`（`.db-cell-actions` 间距）、`ApiModule.tsx`（操作列去掉遗留的 `align: 'right'`，与全站其余表格一致左对齐）；56 个文件 84 处 `outline` → `secondary`、177 处 `secondary` → `tertiary`。
- **踩坑：** ① `src/components/ui/` 是 Plate 编辑器自带的 shadcn 按钮，`variant` 词表是 `default/link/outline/secondary/ghost/destructive`，与中台 `ds-btn` **无关**——批量替换必须排除该目录（第一次误改 4 个文件，`tsc` 报 `"tertiary" is not assignable to ...` 才发现）；② `variant={'outline'}`、`buttonClass({ variant: 'outline' })` 两种写法不会被 `variant="..."` 的正则命中，收尾要靠 `tsc --noEmit` 兜底；③ 文字按钮内边距从「左右 12px（`ds-btn-small`）」变成 4px 后，所有依赖按钮自带内边距的操作列都会挤在一起，必须同步调容器 `gap`。

## D-070 · 表单必填星号：一律在文字右侧 4px，且必须重置斜体

- **日期：** 2026-11-20
- **背景：** 用户截图中表单标签的必填星号**是斜的**，且左右结构（`.frm-field.is-horizontal`）的星号还在文字**左侧**距 2px、上下结构才在右侧距 4px。用户要求：星号在文字右侧、间距 4px，属硬性要求。
- **根因 1（位置分叉）：** `.frm-req` 原本按布局给两套间距 —— `.frm-field.is-horizontal .frm-req { margin-right: 2px }`（星号在前）、`.frm-field.is-vertical .frm-req { margin-left: 4px }`（星号在后）；`FormItem` 与 `FormPage` 也各自按 `layout` 渲染两种顺序。
- **根因 2（斜体）：** 星号习惯写成 `<i className="frm-req">`，而 `<i>` 的浏览器默认样式是 `font-style: italic`，`.frm-req` 从未重置过 —— 星号被斜切。
- **决定 1：位置只留一种。** `.frm-req` 统一 `margin-left: 4px`，删除横向的 `margin-right: 2px`；`FormItem` 与 `FormPage` 的 markup 统一改为 `{label}` 在前、星号在后。`.mdl-label-required` 的 2px → 4px，`.lc-required` 的 `margin-right: 2px` → `margin-left: 4px`，`.st-field-label.is-required::before` → `::after`。
- **决定 2：`font-style: normal` 是硬要求。** `.frm-req` / `.mdl-label-required` / `.lc-required` 三个类都显式重置 —— 不依赖调用方把 `<i>` 换成 `<span>`，因为「换个标签」这种约定守不住。
- **影响：** `styles/pages.css`（`.frm-req` / `.mdl-label-required` / `.inp-clear`）、`components/ds/entry.tsx`（FormItem）、`pages/FormPage.tsx`（合并 `BeforeLabel`/`AfterLabel` 为单一 `FieldLabel` + 规格表与注意事项文案）、`低代码平台/styles/lowcode.css`、`低代码平台界面/styles/studio.css`、23 处 `lc-required` markup（脚本搬移）+ 3 处表达式形态手改。
- **顺手修的同类问题：** `.inp-clear` 的 16px 圆内只写了 `align-items: center`，一旦里面放**文字**（而不是 9px 的图标），默认行盒 20px 会顶出圆外、叉号上下不对称（导出验证页就是这样）。补 `line-height: 1` + `overflow: hidden` 兜底；真实组件用的是 `<button>` + 9px 图标，实测四边间隙均 3.5px、本来就居中。
- **验证：** 规范站表单页 16 个星号 0 不合规（`font-style` 全 normal、`margin-left` 全 4px、全部位于文字之后），横向结构标签渲染为「客户名称\*」；弹窗页 4 个 `.mdl-label-required` 同口径；低代码平台创建应用弹窗「应用名称\*」正确；`.inp-clear` 圆 16×16 / 图标 9×9 / 上下左右间隙均 3.5px。



## D-071 · 交付节奏：先给 dev 地址验收，用户点头后只编一次；过程中不 build

- **日期：** 2026-11-20
- **背景：** 用户指出每次还原一个页面都要反复 `build:file` + `build:studio`（各 40s–1m44s），真正等界面看效果的时间被构建吃掉；提出「先给 dev 地址 → 验收弹窗点同意 → 再统一编译」。
- **决定 1：过程中不编译。** 改完给 `http://localhost:5173/#/...` 深链，`build:file` / `build:studio` 只在用户点「同意」后跑一次，且**只编改动涉及的产物**（规范站 / 低代码平台 / 两边都动）。
- **决定 2：保留 `tsc --noEmit` 例外。** 用户确认可以跑。理由是 Vite dev 走 esbuild 转译、不做类型检查，如果过程中连 tsc 都不跑，类型错误会攒到收尾才炸，验收过的界面得返工——省 1 分钟换来一次返工不值。同理 `icons:build` / `icons:picker` / `icons:check` 这类数据生成脚本也不算「编译」。
- **决定 3：验收只能由用户拍板。** 用 `ask_user` 发验收卡片（同意 / 有问题），不允许自己判定通过；「页面能打开」「代码写完了」都不算。
- **决定 4：验收通过后动一行 = 重新走一遍。** 否则会出现「我就改了个字」绕过验收、单文件与验收版本不一致。
- **决定 5：收尾构建失败不算通过。** 修到构建通过为止；若视觉因修复而变化，重新给地址验收。
- **写入口径提醒：** dev（`localhost:5173`）与单文件（`file://`）不同 origin，`localStorage` 不共享，验收针对代码行为；给地址时说明复位方式。
- **影响：** `AGENTS.md`（第 13 条改写 + 新增「交付节奏」18–24，原 14–17 顺延为 25–28）、`.ai/RULES.md`（新增「交付节奏」22–27，后续条目顺延至 34）。
- **已知遗留风险：** 只在 dev 验收会漏掉 build 特有问题的可能（chunk 拆分、CSS 内联顺序、单文件体积、`file://` 资源路径）。缓解方式是收尾构建后**再**在单文件里自查一遍关键页面，这一步不额外向你确认，只在汇报里写明。

## D-072 · 规则要放在「每次都会被实时读取」的文件里：注入上下文里的 AGENTS.md 是会话快照

- **日期：** 2026-11-20
- **背景：** D-071 的「交付节奏」写进 `AGENTS.md` 后，本轮改数据模型目录时**完全没生效** —— 直接跑了 `build:studio` 并自判通过，跳过了 dev 验收。用户质问「规则不是写好了吗，为什么还会跳过」。
- **根因（两条同时成立才出事）：**
  1. `AGENTS.md` 走**自定义指令注入**，注入的是会话开始那一刻的快照，之后改文件不会自动回灌。该会话已跨 9 个 checkpoint、从早上跑到 14:46，上下文里仍是改之前那份（铁证：注入版「通用约束」到 17 条、「任务完成后」又从 14 条起，编号重叠；第 13 条仍是「`npm run build` 必须通过」的旧句，而磁盘版已把它改写、编号也已收拢到 13 条后接 18–28）。
  2. 我**零复核**：磁盘上 `.ai/RULES.md` 第 37 行就有「交付节奏」，`AGENTS.md` 也能用文件工具现场读，但动手时一份都没核对，于是按旧规则（旧规则确实要求 build）跑得理直气壮。
- **决定：** 规则的**权威副本**放进 `.ai/README.md` 第一屏（放在文件开头、标题下方）。理由：这个文件是「开工前必读」且**每次都由文件工具实时读取**，不受注入快照影响。同时在节首写明 —— 与 `AGENTS.md` / `RULES.md` 冲突时**一律以 README 本节为准**，发现不一致就把另两处同步改过来。
- **为什么不选其他方案：**
  - 只加「开工自检」纪律：仍依赖我记得去读，而这次的失败恰恰是「没读」。
  - 每次改规则就开新会话：最彻底但会丢上下文，代价过高。
  - 只改 `RULES.md`：它有同样的隐患（同属文档，但我这次也没读它）。
- **附带修正：**
  - `AGENTS.md` 的交付节奏原本被记成 D-068，与既有 D-068（页签/滚动体/固定列）**撞号**，已改为 **D-071**；`WORKLOG.md` 引用同步。
  - `.ai/RULES.md` 两处交叉引用写错：第 26 条「重新走第 21 条」→ **第 22 条**，第 28 条「按第 23 条跑 build:file」→ **第 24 条**。
- **自检口径（写进 README）：** 若上下文规则与本文件不符（典型症状：编号重叠、出现「`npm run build` 必须通过」这类旧表述、找不到「交付节奏」一节），说明快照已过期，以 README 为准并指出过期部分。

## D-073 · 多页签弹窗高度锁定：面板常驻叠放取最高页签，85vh 封顶

- **日期：** 2026-11-20
- **背景：** 用户要求把「居中弹窗 + 页签切换」的高度稳定性上升为**给 AI Agent 的硬规范**：模型设计、应用设置这类弹窗，各页签内容高度差很大（字段集合几十行 vs 基本设置几个输入框），切页签时弹窗整体高度跟着变，底栏上下跳、阅读位置被打断。同时要求最高页签的内容会因增删行变化时，弹窗能自适应。
- **调研（成熟方案怎么解）**

  | 层 | 各家做法 | 是否解决本问题 |
  | --- | --- | --- |
  | 组件库层 | AntD Tabs `destroyOnHidden=false` / `forceRender`、Semi Tabs `keepDOM`、Arco Tabs `destroyOnHide=false`、Radix `Tabs.Content forceMount` | **只**保证「非活动面板不销毁」，**都不提供容器高度锁定** |
  | 容器层方案 ① | JS 遍历面板量 `scrollHeight` 取最大值，再写死高度 | 可行但脆弱：增删行 / 异步加载 / 折叠展开都要重算，`display:none` 的面板量出 0，容易漏 |
  | 容器层方案 ② | CSS 网格叠放（同格 `grid-area:1/1`）+ 非活动面板 `visibility:hidden` | 高度由布局自动得出，**天然自适应** |

  关键事实（MDN `visibility`）：「`hidden` 的元素盒不可见，但**仍照常影响布局**；该元素**无法获得焦点**」。正好同时满足「保住高度」与「不抢键盘焦点」两件事。本仓库已有同一手法的先例：D-011 的 `应用管理` 弹窗（`.lc-mg-panels` / `.lc-mg-panel`）。
- **决定：** 采用方案 ②，并写成硬规则（AGENTS.md「弹窗高度锁定」H1–H6、`.ai/RULES.md` 13.2）：
  - 面板全部常驻，同一网格单元叠放，非活动面板 `visibility: hidden`
  - 弹窗根 `max-height: min(calc(100vh - 96px), 85vh)`，超封顶由**面板各自**滚动（`overflow-y:auto` + `scrollbar-gutter:stable` 防宽度抖动）
  - 面板不共享滚动条，切页签把新面板 `scrollTop` 归零
  - 最高页签内容变高变矮时，弹窗跟着变（这是允许的「自适应」），但切页签本身不产生任何高度变化
- **为什么不选方案 ①：** 「最高内容区会因增删产生高度变化」正是用户点出的场景，JS 测量要么每帧观测所有面板（成本高、易漏），要么在 `display:none` 上量不到真值；网格叠放把这个负担交给布局引擎，零维护。
- **为什么不干脆固定成一个绝对值：** 弹窗内容差异从 3 个输入框到几十行字段表，写死高度会让矮页签出现大片空白、高页签又被截断；「跟随最高页签 + 封顶」是唯一同时满足两端的选择。**矮页签下方留白是该方案的预期代价**，不是 bug。
- **额外收益：** 面板常驻 = 切页签不丢表单值、不丢校验态、不重放异步请求。
- **禁止项的理由（写进 H2）：** `opacity: 0` 的元素仍可点击、仍可聚焦（本仓库已踩过两次：`.st-model-count` 挡住三点按钮、`:focus-within` 让三点常驻），用它冒充隐藏会让 Tab 键掉进看不见的面板。
- **影响 / 待落地：** 规则文本已生效；中台尚未提供 `ds-tab-panels` / `ds-tab-panel` 成品类（本轮按用户要求只写规则），后续如需可一次性加成组件能力。**低代码平台的「模型设计」弹窗目前仍是条件渲染单页签（切页签高度仍在跳）**，属已知未落地项，等用户点头再改。
- **规则写法本身已实测**（最小验证页 `tab-height-rule-check.html`，1280×900 视口，最高页签 12 行字段）：

  | 场景 | 弹窗高度 | 结论 |
  | --- | --- | --- |
  | 12 行（最高页签在活动态） | 716 | 基准 |
  | 逐页签切换（矮 → 高 → 矮） | 716 / 716 / 716 | **切换零跳动** |
  | 增到 14 行 | 767 | 跟着变高（自适应） |
  | 增到 36 行 | 767（= 85vh 封顶 + 边框） | 封顶生效，面板内部滚动 |
  | 删到 6 行 | 488 | 跟着变矮 |
  | 停在矮页签时把隐藏方式改成 `display:none` | **256** | 塌回当前页签，**差 232px** —— 证明 H1 的写法不可替代 |
  | 停在矮页签时把隐藏方式改成 `opacity:0` | 488（高度对了） | 但隐藏面板里的控件**能被 focus** —— 证明 H2 的禁止项成立 |
  | 隐藏面板 `visibility:hidden` | 高度仍占 308 | 参与布局、且 `focus()` 失败、Tab 轨迹不会进入 |

- **参考：** AntD Tabs `destroyOnHidden` / `forceRender`、Radix `Tabs.Content forceMount`、MDN CSS `visibility`、本仓库 D-011 / D-012。

## D-074 · 流程工作台只能有一份实现：抽成 FlowWorkbench，由 DesignPage 持有流程草稿

**背景**：低代码平台里「流程管理」有完整的画布编排，「页面设计 → 流程配置」却另写了一套卡片 + 列表的概览页。原型（`04` / `pages.js`）两处都是同一个 `FlowCanvasTree` + `FlowNodeConfigurator`，是同一个编辑器。

**决策**
1. 工作台抽成 `pages/design/FlowWorkbench.tsx`，两处共用；组件内部只持有「选中节点 / 插入点 / 面板页签」这类视图状态，流程数据通过 `onChange(updater)` 回传。
2. 流程草稿从 `FlowModule` 内部 state 提到 `DesignPage`，与页面同级 —— 否则页面里改的流程和流程管理里看到的会是两份数据。
3. 页面没有流程草稿时用 `flowFromPage(page)` 兜底生成，并在「新建流程页面 / 转为流程页面」时补建、「删除页面」时清理，保证不出现「流程页面却没有流程」的空壳。

**理由**：一个业务对象（页面的默认流程）必须有唯一数据源；同一交互两处各写一遍，下一轮改动必然漂移。这条与 D-014「不重复造已封装能力」同源。

**代价**：`FlowModule` 少了一层自治，工作台的行为改动会同时影响两处 —— 这正是想要的效果。
## D-075 低代码平台原型以 2026-11-16 新版为唯一依据

**背景**：`一底座文件` 下有两份原型。此前按 `低代码平台_架构视检_20261027`（旧版）还原，用户实际对照的是 `jtb-master-产品设计-一底座 20261116下载`（新版）。两者不是排版差异：新版多了 57 个模块（`recipient-configurations.js`、`user-groups.js`、`release-authorization.js`、`application-access222.js`、`organization-directory.js`、`screen-studio.js` 等），应用管理的权限绑定从 3 个二级页签扩到 6 个，还引入了「接收人配置」修订与发布能力四项授权。体积差也很大（pages.js 90→148KB、environment-engine 71→217KB）。

**决定**：
1. 后续所有还原以 **11-16 新版**为唯一依据，旧版目录仅作历史参考，不再用于验收。
2. 对新版原型必须读 JS 源（模板 / 校验 / 状态机），不能只抓 `innerText` 摘要——权限绑定的二级页签、接收人配置的草稿与发布语义都只在脚本里。
3. 已完成的模块不整体返工，按「用户指定的模块顺序」逐模块对照重做，先从应用管理弹窗开始。
4. 已知代差（`releaseData` 的企业名、页面设计 / 流程设计 / 发布 / 企业应用 / 门户的形态）单独列出，随对应模块重做时一并纠正，不做半新半旧的补丁。

## D-076 低代码平台界面（studio）落地「弹窗高度锁定」骨架

**背景**：D-073 / RULES 13.2 已把「多页签弹窗高度取最高页签」定为硬规则，但当时只落在 `src/低代码平台/`（`lc-mg-*`）。2026-11-23 按新版原型重写的应用管理、访问与体验沿用了原型的 `v-if` 条件渲染，弹窗高度随页签跳动（应用管理 222–804px、访问与体验 495–746px），属于「照抄原型结构时把表现层硬规则一起丢了」。

**决定**：
1. 在 `src/低代码平台界面/styles/studio.css` 落地 `st-tab-panels`（`display:grid`，面板 `grid-area:1/1`）与 `st-tab-panel`（活动态才可见，非活动 `visibility:hidden` 保留占位），与 AGENTS.md H1–H6 的写法一致，只换前缀。
2. 面板内容一律按「面板自己的 key」判定（`MANAGE_TABS.map` 里的 `name === 'X'`），**不得**继续用当前页签变量判定，否则非活动面板内容为 null、高度塌成 0。
3. 二级页签用 `.st-tab-panels.is-nested`：同样叠放取最高，但**不独立滚动**，由外层页签面板统一滚——避免弹窗里出现滚动套滚动。
4. 封顶 `min(calc(100vh - 96px), 85vh)`，`.mdl-body` 的 `overflow` 设为 `hidden`，滚动只发生在面板上；切页签重置目标面板 `scrollTop`。
5. 设计工作台（应用设计整屏弹窗）属 H6 例外，不加锁；已实测四个模块高度均为 900px，不存在跳动。

## D-077 低代码平台外壳：账号归位顶栏、副导航只留面包屑

**背景**：用户看图提出四点：①模型设计这类页签弹窗高度仍在跳；②顶栏「交通帮中台」与「低代码平台」贴在一起；③顶栏「一底座 · APPLICATION STUDIO」与白底副导航右侧的问号 + 头像多余；④侧栏底部的账号块应挪到顶栏头像位置。

**决定**：
1. 页签弹窗高度锁定不再按弹窗逐个加类名，改为 `.mdl:has(.st-tab-panels)` 统一封顶 `min(calc(100vh - 96px), 85vh)`，`.mdl-body` 的 `overflow` 改为 `hidden`（滚动交给面板）。原因是「哪张弹窗有页签」会随时新增，靠人工维护类名必然漏。
2. 顶栏与模块 chip 之间固定 `--space-3`（12px）间距，chip 是「当前处在哪个一级目录」的标识，必须与品牌名分开读。
3. 「一底座 · APPLICATION STUDIO」是产品线代号，不属于交通帮中台的设计语汇，删除；白底副导航只承担面包屑，右侧操作一律进顶栏。
4. 账号是全局身份，归顶栏右上角唯一位置；侧栏底部只保留「所有应用 · 统一管理」与「使用帮助」。账号菜单在顶栏向下展开并右对齐（原侧栏是向上展开、左对齐），深色栏文字用 `--color-on-solid-text(-strong)`。

## D-078 属性面板以「基础脚本 + 补丁脚本」的叠加结果为准

**背景**：用户贴图指出右侧属性面板与原型差异巨大（原型的页签是「组件设置 / 数据与交互」，有组件头、分组跳转条、多条件编辑器）。排查确认：这段时间只读了原型 `form-controls.js` 里 `FormPropertyEditor` 的**原始**模板（页签「属性 / 高级」、无组件头、无跳转条、排列与标题位置在最上），漏了页面实际还会加载的 **`inspector220.js` + `inspector220.css`**——那是一个只改呈现的补丁脚本，用 `P.template.replace(...)` 把面板改写成上面那套长相。

**决定**：
1. 属性面板的口径 = `form-controls.js`（分节与控件）+ `inspector220.js`（呈现与顺序）。具体：页签「组件设置 / 数据与交互」；面板默认宽 **392**；顶部组件头（`字段标题` + `类型 · 字段标识`）在「数据与交互」页签也显示；分组跳转条只在「组件设置」显示；分节顺序 `基础设置 → 选项 → 默认值 → 组件能力 → 布局样式 → 校验 → 排列与标题位置（置底）`；**默认值默认折叠**，其余展开。
2. 「按条件显示 / 按条件必填 / 条件默认」统一升级为条件组：`{ match: 'all' | 'any', rules: [...] }`，用 `asCondition()` 把早期单条件写法归一成一组，面板与运行时只处理一种形状。
3. 流程红线（已写入 `AGENTS.md` 2.4）：读原型必须走完整加载链 `html → manifest/loader → 全部脚本（含 *219 / *220 补丁）`，判断「原型有没有」以跑出来的 DOM 为准，不以源码里搜不搜得到为准。

## D-079 大屏设计：独立工作区 + VChart 图表 + 主题派生

**背景**：大屏（新建大屏应用 → 大屏页 → 大屏设计 → 展示端）在原型里是独立产品线（`screen-contract.js` 17KB / `screen-studio.js` 79KB / `screen-renderer.js` 30KB / `screen-runtime.js` 7KB），本项目此前只有 `PendingPage` 占位；原型图表是手写 SVG。用户要求「按最新原型做设计流程与组件，图表改用 VChart 主题扩展方案」。

**决定**：
1. **入口用独立整屏工作区**（不是嵌进 `PageEditor` 的页签）：`DesignPage` 在 `selected.type === 'screen'` 时渲染 `ScreenStudio`，从页面概览「编辑大屏」进入。原因是原型 `ScreenStudio` 自带工具栏/横幅/三栏/底栏，塞进表单编辑器的三栏会变成两套骨架打架。
2. **图表用 `@visactor/vchart` + `@visactor/vchart-theme`（均 MIT）**，不为图表自研 SVG。取舍：两个包会让单文件从 ~973KB 涨到约 2.5MB，用「图表只走 `ScreenChart` 一个出口 + 已接受体积」换取图表能力与后续扩展性；若要瘦身，后续可只注册用到的图表 + 只取 6 个主题 JSON。
3. **主题按 VChart Theme Extension 的「派生」方式接**：先全量注册 `allThemeMap`（vScreen*），再为原型 6 套主题各注册一个 `sc-<key>`：
   `deepblue→vScreenVolcanoBlue`、`starry→vScreenOutskirts`、`techcyan→vScreenWenLvCyan`、`darkred→vScreenRedBlue`、`neutral→vScreenClean`，`lightgov` 无浅色 vScreen 基座 → 自建 minimal light 主题。
   派生规则：`background: transparent`（画布底色由组件背景层承担）+ `colorScheme.default.dataScheme = 原型 12 色板`；轴/网格/标签/提示颜色由 `screenAxisTheme()` 在 spec 里下发，因为浅色政务必须用深色文字。
4. **两套画布分开**：表单页继续 `FormPaper`（自适应栅格），大屏页走 `ScreenCanvas`（设计像素 + `transform: scale`），互不复用坐标体系。
5. **数据先用本地种子**（`screenAssets.ts`，与原型 SQLite 示例同字段口径与水位），绑定只登记「来源 + 字段映射」；接真实服务时替换取数实现即可。
6. 本轮不做整屏预览 / 分享令牌 / `#/screen` 展示端；工具栏里这些入口保留并明确提示「下一轮还原」，不假装可用。


## D-080 大屏编辑器口径：以原型「页面设计 → 大屏设计」为准，`screen-studio.js` 视为遗留

**背景**：同一份 20261116 原型里存在两套大屏编辑界面——`pages.js` 的「页面设计 → 大屏设计」（`page.type==='screen'` 时出现，左栏 `组件库 / 页面大纲` + **39 类组件**，顶部「组件树与图层」由补丁 `designer-refinement219.js` 补）；以及 `screen-studio.js`（`lazy-workspaces219.js` 首行注释原文 `legacy screen workspaces`，只在「独立大屏应用」入口挂载，左栏 `组件 / 图层 / 数据` + 18 类）。此前按后者还原，与用户实际看到的原型不符。

**决定**：

1. **大屏左栏唯一口径为 `pages.js` 的「大屏设计」**：两页签 + 39 类组件（页面操作 1 / 基础组件 14 / 高级组件 8 / 数据展示 16）。分组名、类目数（`39 类组件`）、底部三行提示、卡片外观（2 列、`gap:7px`、图标在上、`min-height:60px`、淡底、hover 淡蓝）、页签形态（描边分段按钮 + 选中淡蓝底蓝字）逐项对齐。
2. **`screen-studio.js` 降为字段来源参考**（60 个样式键、6 套主题、绑定结构），不再作为界面口径。
3. **「拖入画布」按原型实现**：`draggable` + `drop` 落点按缩放换算、10px 吸附、越界钳制、拖拽时画布描边提示。此前「原型不支持从组件库拖拽」的判断作废（那句写在 `style.css` 的 `.palette-note` 上）。
4. **39 类中的 22 个表单控件用 `fc-` 前缀新增类型**（与数据展示的 `text/image` 等键区分）；数据展示 16 类沿用既有 type 键、显示名改为原型名（展示文本/展示图片/时钟/装饰面板…）；`filter`（区域筛选）不在组件库内，保留类型仅为兼容既有大屏数据，登记为 `hidden`。
5. **图标一律取 `src/icons`（Tabler）**：原型 16 个数据展示共用一个 `grid` 字形，改为语义图标（`chart-bar` / `chart-line` / `table` / `map` …）。
6. **字号与颜色不照抄原型**：原型面板 12px 与 `#165dff/#fafcff/#edf1f6` 硬编码，按规范红线改用 `--font-size-caption`（14px）与语义变量，保证换肤与暗色跟随。
7. **数据绑定入口迁移**：左栏「数据」页签按原型取消，改为工具栏「数据绑定」按钮 + Drawer 承载现有 `ScreenBindings`，功能不丢。
**补充（同日）**：组件库改为**单一数据源**——`SCREEN_REGISTRY` 不再另写一份清单，而是由 `pageDesignData.ts` 的 `PALETTE_GROUPS` 派生（`visual:x → x`，表单控件 `x → fc-x`）。这样表单设计与大屏设计的 39 项名称、分组、图标不可能分叉。同时修掉 `PALETTE_GROUPS` 里 6 个中台图标库并不存在的名字（`text / grid / portal / branch / edit / shield`），它们此前会回退成问号图标：换成 `letter-case / number-123 / layout-grid / sitemap / pencil / shield-check`，单选/复选/下拉改为 `radio / checkbox / select`。

**遗留差异（待确认）**：表单设计左栏 `.st-palette-grid button` 仍是「图标 + 文字一行」且栏宽 268px，而原型 `.component-grid button` 是「图标在上」的两列卡片。本轮只按用户指定改了大屏左栏，表单左栏未动——若确认要统一，下一轮把 `.st-palette-*` 对齐到同一套卡片规格。
## D-081 大屏：示例数据只作设计预览、页面大纲只列名称、右栏按原型分节

**背景**：上一轮左栏落地后暴露三个问题——(1) 数据类组件未绑定时只显示「待绑定数据」，看不到实际效果；(2) 页面大纲沿用了 legacy `screen-studio` 的锁定/隐藏/上移/下移四按钮，而原型 `.component-outline` 只有组件名称；(3) 右栏仍是 legacy 的「属性样式/数据/交互 + 8 个样式组 + 样式预设」，与原型「组件设置/数据与交互 + 位置与尺寸 + 展示内容/动态比较样式/查询复用/数据绑定」不一致。

**决定**：

1. **示例数据挂在组件类型上，不替代绑定**：`screenAssets.ts` 新增 `SCREEN_DEMO`（12 类数据组件各一套示例行，形状与 `ScreenAsset` 对齐：`fields + rows + unit`）。未绑定时用它渲染并在右下角标「示例数据」；绑定后立即改用真实来源，角标消失。示例数据**不进入绑定列表、不参与发布取数**。
2. **「待绑定数据」从阻断降为提醒**：`validateScreen` 改为 `warnings.push('未绑定数据，当前仅显示示例数据')`。理由：示例数据是可交付的设计预览，不是配置错误；但发布前仍需换真实来源，所以不能静默。
3. **静态示例数据成为绑定的一种来源**：`ScreenBinding` 增可选 `rows`，绑定弹窗的「数据来源类型」可选 静态示例数据 / 数据底座授权资产 / 本应用只读 API；选静态时直接维护记录数组（JSON），取数走 `binding.rows`。
4. **页面大纲只列组件名称**：`ScreenLayers` 重写为 `.sc-outline-list`，一处一个可点项（`aria-label` 带类型便于读屏），按 z 倒序。锁定/隐藏/上移/下移按原型删除——这些能力改由右栏「状态」与「层级」承担，不在大纲重复提供。
5. **右栏以原型 `UnifiedVisualSettings` 为准**：两页签 `组件设置 / 数据与交互`；页签之上是「位置与尺寸」（横向位置/纵向位置/宽度/高度/层级）；组件设置分四节：展示内容 → 动态比较样式（仅指标卡）→ 查询复用 → 数据绑定；数据与交互放动作设置。legacy 的标题栏/轮廓/文字/阴影/内边距/系列配色/样式预设按「原型没有」删除，仅保留「恢复主题样式」便于回退。
6. **模型补三项**：`state`（普通/禁用交互/只读展示/隐藏，隐藏即不渲染，禁用即运行时不响应点击且设计态不可拖）、`transparentBackground`、`unitFontSize`；指标卡新增 `comparison`（按来源原值判方向、颜色自定义、不重算环比）；表单控件类补 `placeholder/description/required/options`。
7. **画布内表单预览改用 `sc-fv-` 前缀**：`.sc-field` 是右栏属性行的既有类名，canvas 预览若沿用会在 `.sc-field` 上加 `pointer-events:none`，把右栏输入框一起封死。改前缀后两边互不干扰。
## D-082 编辑器骨架：页签形态按中台组件、大屏工作区按原型 editor-bar / editor-tabs / 画布工具条

**背景**：大屏工作区此前自带一套自造骨架——顶部一整排按钮（大屏设计标题、＋页面、画布与背景、数据绑定、模板、撤销/重做文字按钮、AI 搭建、检查、预览、分享管理、保存草稿、应用发布）、中间一条「本地示例数据 … 刷新数据 / 运行诊断」横幅、底部一条「1920×1080 / 缩放 / 复制 / 删除 / 版本化配置」页脚。原型是三层：`editor-bar`（返回 + 页名 + 版本 + 撤销/重做/预览/保存草稿/应用发布）、`editor-tabs`（居中的「大屏设计 / 页面设置」+ 左侧组件视图/源码视图切换）、`canvas-device-bar`（页面画布 / 布局方式 / 画布设置 / 组件树与图层 / 页面参数 / 模板 / AI 搭建 / 分享管理 / 缩放 / 设备 / 尺寸）。另外两侧页签形态也不统一：左栏应「文字 + 底部蓝条」，右栏应「胶囊分段」。

**决定**：

1. **左右页签一律用中台 `Tabs` 组件**，不自己写描边按钮：
   - 左栏（组件库 / 页面大纲）`variant="line"`（默认）：文字 + 底部 2px 蓝条，两页签等宽铺满；
   - 右栏（组件设置 / 数据与交互）`variant="segment"`：胶囊分段，指示条滑动 + 等宽铺满。
   - 表单编辑器（`PageFieldInspector`）同步改 `segment`；`PageEditor` 左栏保持 `line`。
   - **删除**此前 `.sc-outline-tabs button` / `.sc-prop-tabs button` 给裸 button 加描边的规则——`Tabs` 渲染的就是 button，旧规则会把下划线页签变成方框。
2. **大屏工作区改成原型三层**：
   - `editor-bar`：返回页面管理 | 页面下拉（多页切换）| 草稿标签 | 撤销 / 重做（纯图标）| 预览 | 保存草稿 | 应用发布；
   - `editor-tabs`：居中「大屏设计 / 页面设置」，左侧组件视图/源码视图图标切换（源码视图本轮禁用并注明）；
   - 画布区：面包屑 + 画布工具条（标签全用文字按钮，与原型一致），缩放从页脚移到这里；
   - **删除**底部页脚与示例数据横幅：复制/删除走键盘（Ctrl+D / Delete），数据来源说明保留在右栏「数据绑定」里。
3. **「检查」不再单独占按钮**：点「应用发布」先跑 `validateScreen`，有阻断直接打开发布前检查并提示，通过才真正发布——与原型「发布时校验」一致。
4. **数据绑定入口收敛到右栏**：左栏「数据」页签原型没有；工具栏「数据绑定」按钮也去掉，改在右栏「查询复用」里给「管理全部绑定」文字链（打开原抽屉），功能不丢。
5. **新增两个原型入口且真做出来**（不占位）：画布工具条的「组件树与图层」（弹窗复用页面大纲列表，点名称即选中）与「页面参数」（`ScreenDoc.params`：标识 / 名称 / 类型 / 必填，可增删改并保存）。
6. **页面设置页签按原型做「基础设置」**：页面名称、页面列表（切换 / 设为首页 / 删除 / 新增）、画布宽高（其余画布项仍走「画布设置」弹窗）。
7. **保留一处原型外的务实项**：画布工具条多一个「适应宽度」。原型只有固定档位缩放，而大屏默认 1920 宽在 1440 屏上必须能一键适配。
## D-083 图表底部被裁的根因：VChart 会把自己的高度写回宿主元素

**背景**：用户贴图指出图例与 x 轴文字贴底被切。初判只是内边距不足，实测发现裁剪量正好是 3px，与「兜底高度」和「真实内容高」的差一致。

**根因**（两条叠加）：
1. `ScreenChart` 首帧读尺寸时读的是**图表宿主自身**（`.sc-chart`）。宿主此时 `clientHeight` 还是 0，于是兜底用 `component.h - titleHeight`（245+… 那类整块高度）算出 248，写进 spec `height` 与 canvas 样式。
2. **VChart 初始化后会把 canvas 高度写回宿主元素**。于是「兜底值 248」被当成真实高度固化下来，而内容区实际只有 245，多出的 3px 被 `overflow:hidden` 裁掉——底部图例/轴文字正好落在这 3px 里。

**决定**：
1. `measure()` 改为量**父容器**（`.sc-cmp-chart`），宿主高度由父容器决定，不用自身读数倒推。
2. 挂 `ResizeObserver` 监听父容器尺寸，变化时 `chart.resize()` + 重设 spec 尺寸，跟随面板/窗口/设备切换。
3. base spec `padding` 底部 8 → **16**，与顶部同值（`{ top:16, right:16, bottom:16, left:8 }`）。

**验收口径**（今后修图表尺寸都按这个测）：7 个图表逐一体检 `canvas.style.height === 父容器 clientHeight` 且 `scrollHeight - clientHeight === 0`。
## D-084 画布工具条按钮一律「小号 + 三级灰描边」，以及模板 / AI / 分享三个入口的口径

**背景**：用户指出大屏画布工具条的功能按钮（画布设置、组件树与图层、页面参数、模板、AI 搭建、分享管理、适应宽度、设备切换）是无描边文字按钮，与原型不一致；原型里这些是浏览器默认按钮（灰描边、白底）。同时要求逐个核对点击后的界面是否与原型一致。

**决定**：
1. **按钮规格**：工具条全部改用中台 `Button` 的 `variant="tertiary"` + `size="small"`（28px、灰描边 `--color-border-2`、正文色文字），与原型「灰描边按钮」对位；不新写按钮类。设备切换两枚也走同一规格（只裁到 28px 宽），当前设备用 `is-current` 上主色描边。
   - **不要用 `is-active` 标当前项**：`.ds-btn.is-active` 是「按下态」规则且特异性高（0,4,0），会把当前项压成灰底灰边，看起来像禁用。
   - 描边按钮比文字按钮宽约 170px，工具条加 `overflow-x: auto` + 隐藏滚动条，窗口窄时横向滚动而不是裁掉右侧入口；布局下拉 120px、缩放下拉 78px 收窄补偿。
2. **模板**：按原型 `UnifiedDesignTools(mode=template)` 重做——起步模板下拉（区县监管 / 企业安全 / 纯样式）+「查看模板候选」（只出候选，不落盘）+「导出本页结构」（下载 `jtb-screen-structure-1` JSON，剥掉绑定、组合与素材）+「导入页面结构」（校验 schema 后替换当前页组件并清空 `bindingId`）+ 页脚「取消 / 采纳到草稿」。
3. **AI 搭建**：按原型 `UnifiedDesignTools(mode=ai)` 建弹窗——「仅修改选中组件」勾选（选中组件时出现）+ 需求描述 +「调用模型生成候选」+「查看模板建议」+ 候选卡片 +「采纳到草稿」。**演示环境没有模型服务，不伪造模型结果**：点「调用模型生成候选」明确回「未接入模型服务，请用查看模板建议」；「查看模板建议」产出可采纳的本地候选（整屏模板，或只把所选组件恢复成当前主题样式）。
4. **分享管理**：按原型 `modal='shares'` 建弹窗，但数据侧遵循 D-079（本轮不做分享令牌与展示端）：没有正式部署版本时显示原型自带的空态「尚无分享入口。先发布正式版本，再配置访问范围。」，「新建分享」置灰。不生成假链接。
5. **页面输入参数**：补齐原型列——标识 / 名称 / 类型（含 array、object）/ 默认值（JSON）/ 必填 / 流程快照 / 允许网址传入 / 移除，弹窗标题改为原型文案「页面输入参数」，宽度 lg。
6. **画布设置**：补齐原型字段——使用场景（企业安全 / 区县监管）、本地获权企业范围（青禾运输 / 云岚景区）、背景图片显示方式、删除当前页。
7. **组件树与图层**：改为带操作的行列表（层 / 可拖动·显示 / 上移 / 下移 / 锁定 / 隐藏）。上移下移按**显示顺序**换位并把整页 z 重排成连续层级（种子数据 z 全是 1，按 z 交换等于空操作）。左栏「页面大纲」仍按用户要求只有名称。

**仍然存在的差异（原型有、本仓库暂无）**：组件树不是「容器 → 列 → 组件」的三层树（自由画布没有容器/列模型）；移动端预览仍是提示；缩放档位比原型的 25/40/60/100 更细。
## D-085 画布设置按 pages.js 的 `canvasSettings` 重做；页面级设置搬回「页面设置」页签

**背景**：用户对比原型截图指出弹窗与原型差得太多。核查确认我之前照的是 `screen-studio.js`（legacy）的「画布、背景与页面」，而原型实际弹窗是 `pages.js` 的 `canvasSettings`（`:width="480"`、`:footer="false"`、标题「画布设置」）。同一原型两套编辑器的坑第三次出现（D-080 已立法以 pages.js 为准，但当时只改了左栏与工具条）。

**决定**：
1. **弹窗字段严格对齐 `canvasSettings`**：宽度 / 高度 / 背景（色块+十六进制）/ 对齐网格（1–100）/ 大屏页轮播间隔（秒，0 为手动）/ 显示适配 / 页面主题（首项「保留自定义样式」）/ 渐变背景（复选）/ 渐变终点 / 背景图片（选择图片 + 清除背景图）/ 图片显示 / 遮罩强度（0–0.9 步进 0.05）/ 说明「位置与尺寸保存在当前页面；切换布局不会删除字段、事件或业务数据」/ 完成。标题改回「画布设置」。
2. **宽度用本仓库规范**（`size="lg"`），不照原型 480。
3. **从弹窗里移除页面级操作**：页面名称、使用场景、本地获权企业范围、设为首页、删除当前页都不属于这个弹窗。前两项与设置类操作搬到「页面设置」页签的「页面 / 使用场景」分节；设为首页、删除仍在页面列表行内。原型把这几项塞在弹窗里是 legacy 那条线的做法。
4. **控件形态按中台规范落地**：
   - 背景、渐变终点用 `ScreenColorField`（色块点开当前主题色板 + 可手填十六进制）。中台没有取色器，**不引入原生 `input[type=color]`**；该字段从 `ScreenInspector` 抽成共用组件，避免两处色板行为不一致。
   - 渐变背景用 `Checkbox`（带可见文字）。**不用 `Switch`**：中台 `Switch` 只把 `label` 当 `aria-label`，不渲染文字，弹窗里会变成两个没有说明的开关（上一版就是这个错）。
   - 背景图片用 `buttonClass` 包 `<input type="file">` 得到三级小按钮，读成 data URL 存 `canvas.backgroundImage`，≤2MB。
   - 遮罩强度用平台骨架 `.sc-range`（原生 range，`accent-color` 取主色 + 右侧读数）。中台组件库暂无滑杆，规范页补 Slider 后替换。
5. **对齐网格变成数字**：`ScreenCanvas` 新增 `gridSize?: number`（默认 10），`ScreenCanvas.tsx` 的 `snap()` 接收步长，拖动、缩放控制点与拖入落点都用它；`grid` 布尔仍表示「是否吸附/是否画网格」，写数字时自动置真。
6. **组件树与图层**顶部补「页面根容器 / 自由定位布局 · 共 N 个组件」分组头，对应原型树里的根容器层级；自由画布没有列模型，不伪造「第几列」。

**仍然存在的差异**：组件树没有「容器 → 列」两级（数据模型是自由定位）；分享管理在无正式部署版本时只有空态；AI 的模型调用在演示环境不可用。
## D-086 四个工具弹窗的结构对齐：页面输入参数用表格、组件树用三级树、模板/AI 用候选卡

**背景**：用户指出「组件树与图层 / 页面参数 / 模板 / AI 搭建」四个弹窗与原型仍有明显差异。复查确认差异不在字段多少，而在**结构形态**：原型页面输入参数是数据表格、组件树是「根容器 → 列 → 组件」三级树带复选框与箭头按钮、模板与 AI 是「候选卡 + 采纳」两步。

**决定**：
1. **页面输入参数**：改用中台 `DataTable`，列固定为 标识 / 名称 / 类型 / 必填 / 默认值（JSON） / 流程快照 / 允许网址传入 / 操作，单元格内放 `Input` / `Select` / `Checkbox`；**改成草稿态**——编辑期间不写文档，页脚「取消 / 保存参数声明」，标识为空时在弹窗内 `.sc-error` 报错而不是弹提示。表格行 key 用内部 `uid`，不能用 `key+label+type`（新增两行空行会撞 key）。
2. **组件树与图层**：按原型 `.component-tree` 改成三级结构——`页面根容器` 分组头 + `第 1 列 · 共 N 个组件` 列标题 + 每行 `复选框 / 名称 / 组件类型 · 层 N / ↑ ↓ / 锁定 / 显示隐藏`。组件名取 `SCREEN_REGISTRY` 的登记名（不暴露 `visual:xxx` 类型标识）。自由画布没有多列，不伪造「第 N 列」，列标题写明「第 1 列」。
3. **模板**：把「导入页面结构」拆成独立字段行（原型就是一行 label + 文件按钮），与「查看模板候选 / 导出本页结构」的按钮行分开。
4. **AI 搭建 / 模板** 的候选卡固定为「模板建议，未调用模型」+ 说明行 + `生成 N 个页面、M 个组件`；局部候选（仅改选中组件）用等宽 `<pre>` 展示操作 JSON，与原型 `<pre>{{JSON.stringify(operations)}}</pre>` 一致。候选说明里不再重复标题文案。
5. **弹窗宽度**按本仓库规范（`lg`），不照原型 480/760。

**仍然存在的差异**：AI 的「取消生成」只在真实模型请求进行中有意义，演示环境不伪造运行态，所以没有这一档；分享管理仍是空态（D-084）。
## D-087 弹窗文案只许照抄原型：删掉我自己编的说明句与占位符

**背景**：用户指出 AI 弹窗里的「根据获权目录与组件配置生成草稿建议；采纳前先看候选，不能直接发布。」和「例如：把隐患趋势改成折线图…」占位符原型里没有。逐字核对确认：
- 这两句**都不在** `pages.js` 线的 `UnifiedDesignTools(mode=ai)` 里（该弹窗只有：仅修改选中组件勾选、需求描述文字域、三个按钮、错误行、候选卡）；
- 「根据获权目录和组件配置生成草稿建议。可选中组件后发起局部修改，采纳前检查差异。」确实存在，但只在 `screen-studio.js`（legacy）的 AI 弹窗里，而且我把它改写了，还自己加了「不能直接发布」；
- 「请填写页面需求或修改要求」**是原型的**，来自 `UnifiedDesignTools.generate()` 的空值校验；
- 占位符原型里**完全没有**，是我编的。

**决定**：
1. **文案分三类处理**：原型有的照抄（不改写、不加句）；原型没有的**删除**；只有「原型没有但界面需要交代现状」时才写，且必须标明是本地现状说明。
2. 本轮具体动作：AI 弹窗删掉说明段、删掉占位符（`rows` 回到原型的 5）；模板弹窗的灰字改为原型原句「复用结构后重新绑定数据来源与按钮事件；不复制权限、凭据或业务记录。」；分享弹窗改为原型原句（含「该服务只监听127.0.0.1」）与空态「尚无分享入口。先发布，再配置访问范围。」；页面参数说明改为原型原句（`[params.标识]` / `[flow.params.标识]`）；组件树说明改为原型补丁原句；候选卡的数量行改为「N 个页面，M 个组件」；模板/AI 候选说明统一为「替换当前大屏页面的组件；候选中的其他页面追加到应用，不修改现有其他页面与发布版本。未调用模型。」
3. **组件树说明句做了一处删减并声明**：原型原句含「拖动改变容器或同列顺序」，我们的树只有一列且不支持跨列拖入，保留这句等于承诺没做的能力，故删掉该分句，只留「树展示真实容器和列；联动组合只控制一起移动，不是嵌套父级。上下移在当前列调整顺序，自由画布同步层级。」
4. 以后写这类界面文案，先 `Select-String` 在原型资源里确认原句，再决定照抄或删除；不允许「照着意思写一句更顺的」。
## D-088 两个编辑器共用一套页签规格：左栏文字页签、右栏小号胶囊、组件卡图标在左

**背景**：用户指出表单设计与大屏设计的左栏页签、右栏胶囊不一致；右栏胶囊偏高偏宽还铺满；组件卡一边「图标在左文字在右」（表单）、一边「图标在上文字在下」（大屏）。

**决定**（数值即规范，两个编辑器必须一致）：
1. **左栏页签**：文字 + 底部 2px 蓝条，容器 `padding: var(--space-2) var(--space-3) 0` + `border-bottom`，`.tabs` 自身 `border-bottom: 0`（否则指示条位置差 1px），页签项高 `var(--size-control)` = 32，两个等宽铺满（`flex: 1 1 0`）。
   - 大屏：`.sc-outline-tabs`；表单：`.st-palette-tabs`（从固定 `height: 45px` 与 `height: auto` 拉伸改为同一套 padding + 32px 项高）。
2. **右栏胶囊**：`Tabs variant="segment" size="sm"`，容器 `width: auto` + `align-self: flex-start`（原来 `width:100%` 会铺满）、`padding: 2px`，项高 `var(--size-control-mini)` = 24、左右 `var(--space-3)`，字号 caption。实测两编辑器都是 194×28、项 80/94×24。
3. **左栏组件卡**：两编辑器统一「图标在左、文字在右」单行卡片 —— `flex-direction: row`、`gap: var(--space-1)`、`padding: var(--space-2)`、`border-radius: var(--radius-md)`、白底、caption 字号、`nowrap + ellipsis`。大屏原先是 `column` + `min-height: 60px` 的原型写法，改为与表单一致。
4. **大屏左栏宽度 176 → 248**：改成单行卡片后，2 列需要 ≥100px/张才能放下 4 字标签（图标 16 + 间距 4 + 文字 56 + 内边距 16 = 92）。表单左栏 268 / 卡 106，大屏 248 / 卡 100，两侧观感一致。

**代价**：大屏画布可用宽度少 72px（`适应宽度` 会自动重算缩放，实测 43%）。
## D-089 右栏胶囊固定不滚、左栏页签 10px 间距、画布工具条瘦身与画布水平居中

**背景**：用户逐项指出大屏编辑器五处不对：右栏胶囊没有灰色分割线、且随内容一起滚动；左栏页签文字与蓝条间距不是 10px；画布顶部多了一行面包屑；画布工具条多了「页面画布 / 自由定位布局」；画布在中间区域左右不对称。

**决定**：
1. **右栏分成「固定头 + 滚动体」**（与表单编辑器同一结构）：
   - `ScreenInspector` 结构改为 `<aside class="sc-right"> <div class="sc-prop-tabs">Tabs</div> <div class="sc-prop-scroll">…</div> </aside>`；多选时的对齐按钮放进滚动体。
   - `.sc-right { overflow: hidden }`，`.sc-prop-tabs { flex: none; padding: 8/12; border-bottom: 1px solid var(--color-border-light) }`（这就是那条灰色分割线），`.sc-prop-scroll { flex: 1 1 auto; min-height: 0; overflow: auto }`。实测头部 45px，滚动体从头部底边开始。
2. **左栏页签间距回到 10px，且两编辑器一致**：页签项 `height: 40px` + `align-items: flex-end` + `padding-bottom: 12px`（12 − 指示条 2px = 10）。大屏选择器要写成 `.sc-outline-tabs .tabs.is-sm .tabs-item` 才能压过 DS 的 `.tabs.is-sm .tabs-item { height: 32 }`；表单是 `.st-palette-tabs .tabs.is-sm .tabs-item`。实测两边项高 40、文字到蓝条 10px。
3. **删掉画布上方面包屑**：`「页名，已选/当前页 N 个组件」`整行删除；选中信息改到工具条最右侧（`1920 × 1080` 之后，`margin-left:auto`），文案 `已选 xxx` / `已选 N 个组件`。
4. **画布工具条瘦身**：删掉「页面画布」标签与「自由定位布局」下拉（自由画布只有一个布局，这个下拉是死的），入口数量按原型保留。
5. **画布水平居中的根因修复**：`.sc-stage` 上还残留着早期「自己就是滚动区」时的 `padding: var(--space-5)` + `justify-content: center`，与后加的 `.sc-stage-scroll` 内边距叠成左侧 36px；现改为 `.sc-stage { padding: 0 }` 并给子元素 `min-width: 0`，让中间栏按轨道宽度收缩。实测画布左右留白 29/29 对称。
## D-090 页面设置做成两编辑器共用的一个组件，而不是各写一套

**背景**：用户指出大屏的「页面设置」和表单的不一样，原型里两者是同一个界面。核对 `pages.js` 的 `editorTab==='settings'`：一个面板服务所有页面类型——左侧竖向分组（基础设置 / 消息通知 / 打印设置 / 提交校验 / 页面操作 / 权限设置），右侧「分组标题 + 保存页面设置」头部加分组内容。

**决定**：
1. **抽出 `pages/design/PageSettingsPanel.tsx`**，两个编辑器都必须用它，外壳与五个通用分组只存在一份：
   - 左：`Tabs vertical` 六个分组；右：`.st-settings-head`（h3 + 保存页面设置）+ `.st-settings-form`。
   - 通用字段 `PageSettingsValues`：页面标题（默认/自定义 + 自定义标题）、提交后跳转（默认结果 / 应用内页面 / 外部链接 + 目标页面 + 链接地址）、隐藏应用导航、消息通知 + 通知通道、打印入口；提交校验 / 页面操作 / 权限设置三组沿用现有说明文案。
2. **页面类型差异只通过 `basicExtra` 注入**，不改外壳：
   - 表单：PC 默认布局、页面用途；
   - 大屏：页面列表（切换/设为首页/删除/新增）、画布尺寸（含「打开画布设置」）、使用场景、本地获权企业范围。
3. **大屏补页面级设置模型**：`ScreenPage.settings?: ScreenPageSettings`（字段与通用部分一致）+ `DEFAULT_SCREEN_PAGE_SETTINGS`，读取时兜底合并，写入走 `commit`。
4. `PageEditor` 的 `SettingsTab / SETTINGS_TABS / settingsTab` 状态随之删除；大屏原来自造的 `.sc-page-settings*` 样式与 `.sc-scope-box` 一并清理。

**效果**：两边左栏分组、头部、按钮、通用字段完全同构，只有「基础设置」里各自的页面级配置不同——与原型一致。

## D-082 数据底座平台独立成站，不复用 `#/data` tab

- **背景**：规范站内的 `src/数据底座/`（`#/data`）是按旧版原型（v1.74）做的，与本次拿到的
  `一底座/数据底座原型`（v1.115）在信息架构与页面上已明显不同（左侧分组、页面清单、数据源页形态都变了）。
- **决定**：新建 `src/数据底座平台界面/`，独立入口 `data-platform.html`，独立产物 `数据底座平台界面/index.html`；
  骨架前缀 `dp-`（`db-` 已被旧 tab 占用）。与低代码平台一样复用中台 Token、组件库与图标库，不新建皮肤。
- **代价**：仓库里会有两套数据底座代码（旧 tab 保留在规范站内作对照）。可接受：旧 tab 属于规范站演示，新站是交付物。

## D-083 数据层从原型初始态导出，而不是重写种子数据

- **决定**：用浏览器读取原型 `rys:data155:*` 与 `IdentityCore` 初始态，脚本生成 `data/seed/*.ts`（约 330KB）。
- **理由**：原型数据里有大量业务细节（16 张授权表、11 张成员表、字段级中文名与业务说明、5 个任务的编排图），
  手抄必然走样，而且后续没法逐字对照。
- **约束**：seed 文件由脚本生成，不手工编辑；改数据要在原型侧改完重新导出。

## D-084 质量评分只认「已记录的检测批次」

- **决定**：质量总览的分数取自 `quality.history[0]`；没有批次时全部显示未检测、未评估，不即时算分。
- **理由**：原型明确「历史评分，不冒充当前评分」「未检测不补零分」。即时算分会在没跑过检测的情况下给出分数，
  并且和「重新检测」按钮的语义冲突。成员表明细弹窗仍展示即时逐条规则结果（那是「如果现在检」的口径，不是当前评分）。

## D-091 表格一律走中台 DataTable，模块留白 16 / 20 / 20（顶部值见 D-093）

- **背景**：数据底座平台 21 个页面共 48 张表全是裸 `<table className="dp-table">`，表头底色、行高、操作按钮（`variant="tertiary"` 小按钮）各写一套，属红线第 5 条「裸标签 + 中台类名」的典型违规，用户点名要求按规范整改。
- **决定**：
  1. 全部换成中台 `DataTable`；两行单元格用 `ds-cell-stack`；单元格内可点文本用 `Button variant="text" size="small"`。
  2. 操作列统一 `title: '操作'` + `<span className="ds-table-actions">` 包文字按钮，末列自动右固定（`stickyLast` 默认 auto）；分页交给组件自带 pager（「共 N 条」），不再自画 `.dp-pager`。
  3. 表格外层统一 `TableBlock`（`.dp-table-block` = `padding: var(--space-4) var(--space-5) var(--space-5)`，顶部留白见 D-093），与低代码平台 `.st-table-block` 同口径；容器卡片用 `flush`，左右留白由工具条 / 卡片头与表格模块各自负责。
  4. 例外：弹窗里的表格不套 `TableBlock`（`.mdl-body` 已有 `0 24px 24px`），子面板 `.dp-source-tables`（16px 内边距）里的表格也不套，避免二次缩进。
  5. 删除自造表格样式：`.dp-table` / `.dp-table-wrap` / `.dp-cell-main` / `.dp-pager`，以及 `tr.is-selected` 自绘选中行（改用 `DataTable` 的 `rowClassName="is-selected"`）。
- **代价**：宽表按列宽自适应，操作入口收敛为 3–5 个文字按钮 + 「更多」下拉（原型 8 列里内联 7 个按钮，按最小 14px 字号放不下）；1600 视口下数据集成、用户管理不再出现横向滚动条。

## D-092 节点库不再做滚动容器（Tooltip 被裁 + 横向滚动条的根因）

- **背景**：编排工作区的节点库 `.dp-flow-palette` 用了 `overflow-y: auto`，导致两个毛病：条目右侧「?」说明是 `ds-tip` 的 `::after` 绝对定位气泡，(a) 被滚动容器裁掉一半；(b) 气泡宽度计入 `scrollWidth`，凭空多出一条横向滚动条。
- **决定**：
  1. `.dp-flow-palette` 与 `.dp-flow-workspace` 都改回 `overflow: visible`；圆角由节点库左侧、配置面板右侧各自 `border-radius` 承担，不再靠父级裁切。
  2. 节点库随内容自然撑高（约 698px，超过画布 620），页面整体滚动，不做内部滚动。
- **推论**：`ds-tip` / `ds-popover` 这类纯 CSS 绝对定位弹层，任何祖先 `overflow != visible` 都会裁它；今后不要把带 Tooltip 的条目塞进滚动容器。

## D-093 表格模块补顶部留白、一行多卡等高、缺省页统一走中台 Empty、品牌文字只用 9 阶

- **背景**：用户第三轮验收提三条：① 带分割线的标题栏与表头贴死（间距为 0）；② 一行多卡高低不齐，缺省页插画自绘、与中台不一致；③ 左侧目录未选中项图标也是蓝色，且新界面总爱给文字配非 9 阶的蓝。
- **决定**：
  1. **表格模块顶部 16**：`.dp-table-block` 由 `0 20 20` 改为 `var(--space-4) var(--space-5) var(--space-5)`。理由：工具条带底部分割线时，分割线紧贴表头会让「标题区」与「数据区」黏成一块；统一给 16 顶部留白后，带线 / 不带线两种工具条都不需要特例，也不用给带线工具条单独加 `margin-bottom`。相邻表格模块仍靠 `.dp-table-block + .dp-table-block { padding-top: 0 }` 只保留一条间隔。
  2. **一行多卡等高**：`.dp-workbench-columns` / `.dp-iam-columns` 的 `align-items: start` → `stretch`；`.dp-card` 改纵向 flex，`.dp-card-body` 给 `flex: 1 1 auto; min-height: 0`。这样内容少的卡片（组织机构树、待处理事项）跟着同行最高的卡片走，不会半截空在半空。
  3. **缺省页只认中台 `Empty`**：`components/ui.tsx` 的本地 `Empty` 改成对 `components/ds/status.tsx` 的 `Empty` 的代理（`size` 默认 `sm`，补 `description` / `extra`），原先 10 处自绘 `dp-empty` div 全部替换；空态在卡片内纵向居中由 `.dp-card-body > .dp-empty-state { flex: 1 1 auto; justify-content: center }` 负责。删除 `.dp-empty` 自造规则。
  4. **品牌文字只用 9 阶**：未选中态一律中性色（`--color-text-3`），选中 / 强调才用 `--color-primary-solid`（= 色阶 9，#1966FF）。全文件 8 处 `--color-primary-text`（更深的非 9 阶）改回 `--color-primary-solid`；依据是中台自身 `.tabs-item.is-active`、`.ds-btn-text` 都用 solid。**这条是全站口径**：不要给普通文字配 8/10 阶或 `--color-primary-text`，只有确需「比主色更压得住」的深色标题才另议。
- **代价 / 观察**：等高后内容少的卡片底部留白变多（数据工作台「待处理事项」、有效权限「组织树」最明显），这是用户要的口径；若将来觉得空，应改内容（补摘要信息），不要退回 `align-items: start`。

## D-094 字体只留一个字体族；裸 `<textarea>` 一律换成中台 `Textarea`

- **背景**：用户指出两件事：① 数据底座新后台里出现了非 PingFang SC 字体族的文字；② 长文本输入框没走中台规范组件。
- **事实**：全局 token 只有 `--font-family-base: 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif`。数据底座里另有 3 处 `font-family: var(--font-family-mono)`（`.dp-mono` 编号、SQL 模式正文、OpenAPI 代码块），在 Windows 上落到 Consolas —— 这就是「字体不一致」的来源。`global.css` 早已写明「等宽字体暂不应用：统一继承基础字体族」，是数据底座单方面破了口径。长文本同理：8 处写的是 `<textarea className="inp">`（`.inp` 是单行输入框的类），等于给裸标签套中台类名。
- **决定**：
  1. 全模块 `font-family: var(--font-family-mono)` → `inherit`；`<pre>` 类代码块（`.dp-openapi`）同样 `inherit`。全站由此只剩一个字体族。
  2. 8 处 `<textarea>` 全换 `components/ds` 的 `Textarea`（`.mdl-textarea` 多行框 + 可选字数统计），并补 `ariaLabel`；SQL 模式的样式改挂到 `.dp-flow-sql-body textarea`。
  3. 顺带修同类问题：`ScopeBar` 的裸 `<select className="dp-iam-scope-select">` 换 `Select`（该组件在每个 IAM 页面顶部，属同一类红线违规）。
- **为什么之前会漏**：不是约束缺失 —— AGENTS.md 红线第 5 条已明确点名 `Textarea`，`.ai/RULES.md` 也写了「表格一律 DataTable」。漏在**执行侧**：我按「类名记忆」拼界面（`.inp` 看起来能凑合多行），没有先打开 `src/components/ds/index.ts` 核对导出清单；而裸 textarea 套 `.inp` 在视觉上和真组件很像，自检时靠肉眼扫不出来。
- **防复发（硬性）**：新增 `npm run ds:check`（`scripts/check-data-platform-ds.mjs`），静态扫描 `src/数据底座平台界面` 的三类违规：裸 `textarea/select/input`、`font-family: var(--font-family-mono)`、`<button className="… ds-btn …">`；命中即退出码 1。规则同步写进 `.ai/RULES.md` 第 9.1 / 9.2 条。已用一个故意违规的探针文件验证脚本能拦住（命中 1 处、exit 1），删掉探针后恢复 ✓。

## D-095 用户管理按「运行时 DOM」重做：漏读原型补丁脚本的教训

- **背景**：用户对比截图指出：原型用户管理有「组织机构可折叠树 + 姓名/部门/角色/岗位/状态 五项筛选 + 已启用状态胶囊 + 按状态收敛的操作」，我们只有「平铺组织按钮 + 单个『姓名/岗位』搜索 + 状态显示『正常』」。
- **根因**：原型同一页面有**两套实现**。`iam/02-用户管理.html` 内联脚本是旧版（身份类型树 + 单关键词筛选，`ID_TYPES` / `USERS`），而脚本链末尾的 `_assets/identity-people201.js` 会 `prior.render=` 整体重写页面（201 版：`.iam-split201` + `IAM201-USER-TREE` + `.iam-filters201` 五项 + `memberList201` 过滤）。我第一轮只读了 HTML 内联脚本就动手，正好踩中 AGENTS.md 2.4「必须读完整脚本加载链」那条 —— 规范早就写了，是我没执行。
- **决定**（按 `identity-people201.js` 逐条对齐）：
  1. 左卡「组织机构」= `全部用户` 按钮 + 可折叠组织树（`.dp-iam-users` 250px / 1fr）；树用中台 `Tree`，停用组织带「· 已停用」，两块页面（用户 / 组织）共用 `buildOrgTree()`。**组织管理**同步按 `identity-people201.js` 的 page 03 重做右卡：`全部组织` 时只列顶级组织，选中组织后卡头换成组织名，动作条为 新增子部门 / 编辑 / 停用|启用 / 删除（停用后出现），正文先给「项目 / 内容」组织信息（名称 / 上级组织 / 负责人 / 状态），再给「下级组织 / 顶级组织」表（名称 / 负责人 / 状态 / 操作：查看 / 编辑）。
  2. 右卡 = 五项筛选（姓名 input、部门 / 角色 / 岗位 / 状态下拉），标签在上、控件在下，「查询」才提交、「重置」清空；选中树节点立即按部门过滤（含下级：`orgDescendants()`）。
  3. 状态下拉 = 已启用 / 已停用 / 已冻结 / 来源停用 / 已移除 / 已删除；状态文案按 `memberList201` 的判定顺序推导（`LEFT → 已移除`、`RETIRED → 已删除`、`localFrozen → 已冻结`、`sourceStatus≠ACTIVE → 来源停用`、`ACTIVE → 已启用`）。全局 `STATUS_LABEL.ACTIVE` 也从「正常」改为「已启用」，与原型所有 IAM 页一致。
  4. 操作列按原型收敛：`详情` 恒显；`已移除 / 已删除` 只留详情；`编辑` 其余都有；`角色` 需 `role.manage` 且状态为已启用；`停用 / 启用` 仅对本人之外且状态为已启用/已停用；`移除成员` 仅对本人之外。因此「产研主管」（当前登录人）那行只剩 详情 / 编辑 / 角色，与原型截图一致。
  5. 空态文案照抄原型「没有符合条件的用户。」；姓名列只放姓名（编号移到详情弹窗「用户编号」）。
- **仍未对齐（待确认，不在本轮改）**：原型「详情」是抽屉 + 12 项 KeyValue，我们仍是弹窗表单；原型「编辑」有岗位多选 + 身份类型，我们是单角色下拉。补齐要动共享表单，先确认再做。
- **流程补强**：还原任何一页前，先 `grep` 该页 `_assets/*.js` 里的 `prior.render` / `render=` 改写点，再对着浏览器运行时 DOM 核对；只读 HTML 内联脚本不算读过原型。

## D-096 单文件构建必须显式清暂存目录（旧 hash CSS 会被误读）

- **背景**：数据底座单文件重建后，dev 里字体已统一，但 `file://` 打开仍有个别 `.dp-mono` 显示成 Consolas。
- **根因**：`scripts/build-data-platform.mjs` 依赖 vite 的 `emptyOutDir` 清 `.data-platform-dist`，实测旧 hash 的 `style-*.css`、`data-platform-*.js` 会残留；排查时用 `grep` 扫暂存目录会同时命中新旧两份 CSS，一度误判成「源码没改到」。
- **决定**：`build()` 之前 `rmSync(stageDir, { recursive: true, force: true })`，不再依赖 `emptyOutDir`；重建后目录里只应有一对 `data-platform-*.js` / `style-*.css`。
- **推论**：验证单文件时不能只改 URL 的 hash（浏览器不会重新加载文档），要加 `?t=时间戳` 或硬刷新，否则量到的是上一次加载的产物。

## D-097 大屏顶部标题栏：裸内容允许「显式背景图」，素材进 `src/assets/screen/`

> ⚠️ 部分被 **D-103** 取代：模板不再默认铺素材，标题只留文字。本节保留记录「裸内容支持显式背景图」这一能力与素材入库原因。

- **背景**：用户要求把提供的标题底板切图作为**暗色大屏顶部标题的背景**，排版参照「企业AI风险预警数据看板」（中间标题板块 + 左右两条延伸装饰、两端放栏目名与时间），左右装饰用另一张横条素材。
- **现状**：大屏顶部原本是 3 个互不相关的组件（居中标题 text、右上 clock、左上小标题 text），标题是裸文本、没有任何底板。
- **决定**：
  1. **素材入库**：`src/assets/screen/title-plate.png`（原 `pic_title.png`）、`title-wing.png`（原 `pic_hengtiao.png`），经 `screenAssets.ts` 导出 `SCREEN_TITLE_PLATE` / `SCREEN_TITLE_WING`。走 `import` 而不是写死路径，`assetsInlineLimit: 512KB` 会让它们内联成 data URI，单文件 `file://` 打开不丢图。
  2. **裸内容支持背景图（有边界）**：`text` / `clock` / `image` 属 bare（原型口径不画底与边框）。新增 `bareBackdrop()`：**只有显式配了 `bgImage`** 才铺这台图，并顺带允许它自带字色（浅色底板上不能沿用画布白字）。没配背景图的文本行为完全不变。
  3. **顶部标题栏按参考稿重排**（`screenTemplate`）：中间标题 `text` 挂底板、`bgFit: 'stretch'`、`background: ''`（防止 png 透明区后面透出一块方形色）、字号 50、字重 700、字色 `#0b3350`；左右各一条 `image` 组件挂横条素材（`bgFit: 'stretch'`、`opacity: 0.9`）；左端栏目名、右端时钟保留并让位（时钟 x 1612）。三段在视觉上连成一条，整体中心仍在画布中线 960。
  4. **`image` 组件的填充方式跟随 `bgFit`**：`stretch → fill`、`contain → contain`、`cover/repeat → cover`。原来硬编码 `object-fit: contain`，横条塞进 244×34 会被等比缩成很细的一条。
  5. **可编辑性**：右栏「展示内容」分组给 `text` / `clock` 增加「背景图地址」「背景图填充」两项 —— 否则素材写死在模板里，用户既换不了图也删不掉。
- **代价 / 边界**：
  - 标题底板是**浅色**素材，所以标题字用深蓝；这是「浅底深字」的正确配对，不要为了「暗色大屏」硬改成白字（浅青底上白字对比度不足）。
  - `image` 组件默认 `bgFit` 是 `cover`，因此**新建**的展示图片会从「完整显示」变为「裁剪填满」；已有大屏模板里没有 image 组件，无既有数据受影响。
  - 空白大屏（`screenEmpty`）仍不带标题栏 —— 「空白」就该是空白；需要标题时从组件库拖「展示文本」并在右栏配背景图。

## D-121 低代码平台应用卡图标：渐变磁贴 + 实心语义图形，色阶全部取自标签色板

- **背景**：用户给了参考图（iOS 风格：渐变圆角方块 + 纯白实心图形 + 右上角 9+ 角标），要求按这个风格给低代码平台的**每个应用**设计对应语义的图标并替换。
- **原状**：两处渲染（`AppManagePage` 卡片、`AppManageDialog` 概览头）都只按 `tags[0] === '数据大屏'` 分成 `market` / `grid` 两个图标，10 个应用只有 2 种图形、同一种淡蓝底 + 主题色描边图标 —— 卡片之间看不出业务差别。
- **决定**：
  1. `ProtoApp` 增 `icon?: string` + `tone?: AppTileTone`，10 个应用逐个给语义图标与色系（见下表）；两处渲染改走 `appIconOf(app)`，`Icon` 用 `variant="filled"`。
  2. 兜底逻辑放进 `appIconOf()`：新建应用的三个入口（创建 / 复制 / AI 采纳）都不用各自记着填图标，缺失时按类型给 `report-analytics`(大屏) 或 `layout-grid`(其他)。
  3. 磁贴 = 40×40、`--radius-xl`(12)、135° 渐变、图形 22、图形固定 `--color-white`。**不新增色值**：渐变两端由 `--color-tag-{色}-solid` 与 `--color-white` 用 `color-mix` 得出，下沉为 `--app-tile-{色}` 七个变量。
  4. 磁贴只在 `:root` 定义一组、暗色不覆写 —— 色块自带对比，不依赖页面底色；参考图在浅底上就是这种饱和度，暗色下同样成立（已实测）。
  5. **没有照抄参考图的「9+」角标**：应用卡上没有待办数这个字段，凭空造一个红色数字属于编数据。角标留给真正有计数的场景（如通知、待办）。
- **语义映射**（图标名均为已登记的 Tabler 实心变体）：

| 应用 | 图标 | 色系 | 语义 |
| --- | --- | --- | --- |
| 运输企业人事管理 | `user` | orange | 人员 |
| 集团运输人事 | `briefcase` | amber | 岗位/任职 |
| 安驾融合出版与服务平台 | `book` | cyan | 内容与课程 |
| 预警中心 | `alert-triangle` | red | 预警 |
| 小型运输企业安全台账 | `clipboard-list` | amber | 台账 |
| 运输企业车辆三检与隐患整改 | `clipboard-check` | sky | 检查表 |
| 车辆维护计划与作业验收 | `steering-wheel` | sky | 车辆作业 |
| 安全检查与整改验收 | `shield-check` | green | 安全合规 |
| 景区安全排查 | `map-pin` | green | 地点排查 |
| 区县交通安全监管大屏 | `report-analytics` | purple | 数据看板 |

- **取舍说明**：同一色系允许重复（orange/amber 都是人事族、sky 都是车辆族、green 都是安全检查族），因为**颜色在这里表达业务域、图形表达具体动作**；10 个应用强行 10 种色相会让卡片看起来像随机调色板。
- **验证**：`#/apps` 实测 10 个磁贴均 40×40 / 圆角 12 / 渐变生效 / `svg fill=currentColor` 且 `color` 为纯白；浅色与暗色目检一致；管理弹窗概览头同款；`tsc --noEmit` ✓、`npm run icons:check` ✓、`npm run ds:check` ✓。



- **背景**：用户问「树复选框和节点状态的复选框好像不是用的复选框组件的初始尺寸，偏小」。
- **根因**：`pages.css` 里有一条作用域覆盖 `.ds-tree-check .ds-checkbox { width:14px; height:14px; }`（0,2,0 特异度压过 `.ds-checkbox` 的 0,1,0），把 `Tree checkable` 里的复选框统一改成 14×14。实测该页 16 个复选框全部 14px。
- **为什么是缺陷，不只是「小 2px」**：勾号是固定 `background-size: 12px 12px`。16px 盒子里占 75%、留 2px 内边距；14px 盒子里占 86%、只剩 1px，看起来顶边框。**盒子缩了 12.5%，勾号一点没缩**，比例失真。
- **而且直接违反规范原文**：`CheckboxPage.tsx` 规格表写「16 × 16px / 全站统一 16px，不随文字大小缩放」，注意事项写「尺寸固定 16px，不因为容器变窄或字号变化而缩小」。
- **这条规则哪来的**：没有任何记录。`DECISIONS.md` / `WORKLOG.md` 都搜不到取舍说明，唯一相关的是给 `Tree` 加 `checkable` 那一轮 —— 属于顺手改的局部微调，典型「伪一致」：用的是真组件，但外层把尺寸改掉，验收看「像复选框」就过了。
- **决定**：整块删除该覆盖，回到 16×16。同时修正上方注释——原来写「复选框与文字之间留 8px」，但规则里没有任何 padding/margin，实际间距来自 `.ds-tree-row` 的 `gap: 6px`，注释与实现不符。
- **影响面**：`checkable` 全仓只有 `pages/TreePage.tsx` 两处（「复选框树 · 可多选」与「节点状态 · 含禁用节点的权限树」）。数据底座的 `Tree` 是 `checkable=false`（组织树），不受影响，只是同样不会再被这条规则波及。
- **验证**：`#/components/tree` 实测 16 个复选框全部 16×16、勾号仍 12px（占 75%）、行高仍 32px 且无溢出；暗色下选中态 `rgb(25,102,255)` + 白勾；`tsc --noEmit` ✓、`npm run ds:check` ✓。



- **背景**：用户要求在 Figma 画板（`Fs7zc9wPDVBKm52SlUxIQI` 节点 `3078:4318`）的插画基础上，把「结果页」的插画换成同一套；信息态画板里还没画，按警告态改造、配色用蓝。
- **原状**：`Result` 用的是 48px 圆形色底 + 一个中台图标（`circle-check` / `alert-triangle` / `alert-circle` / `info-circle`）。
- **过程教训（两次都错在「拿到的不是画板真图」）**：第一轮我按用户早前粘的一张绿文档参考图做了一套（亮绿 `#66D17A` 系），第二轮又用 `--illu-*` 自造了 48 条变量——都不是画板里的东西。MCP 额度耗尽、内置浏览器未登录，两种读法都不通，最后是用户导出 3 张 SVG 给我，才拿到真图。
- **真图口径（已逐值核对，全部是既有语义 token，不是新造的色）**：
  | 部位 | 导出图色值 | 对应变量 |
  | --- | --- | --- |
  | 浅底圆 | `#E6F6EB` / `#FFF2DE` / `#FEEBEC` | `--color-{success\|warning\|danger}-bg` |
  | 文档主体 | `#5BB98B` / `#EFB178` / `#EB8E90` | `--color-…-border-hover` |
  | 圆形徽标 | `#30A46C` / `#EB8D2F` / `#E5484D` | `--color-…-solid` |
  | 点缀（环 / 星 / 点） | `#8ECEAA` / `#F5C18E` / `#F4A9AA` | `--color-…-border` |
  结论：**画板那套插画本来就是用中台功能色阶画的**。因此 v1 那 48 条 `--illu-*` 变量全部删除，改为直接引用功能色阶，换语义色时插画自动跟着变。
- **信息态**：画板未画，按警告态同构派生——配色换 `primary` 族（`-bg` / `-border-hover` / `-solid` / `-border`），徽标符号由感叹号改为小写 `i`（圆点在 y=83、竖条 y=88..105，是把警告的 `!` 关于徽标中心 y=92.5 镜像得到的，保证两者视觉重心一致）。
- **关键取舍：白色卡片必须裁成「露出的那一条带」。** 原件是 `29,28 54×52 r6` 的整块白卡、被主体压住大半。浅色下主体不透明没问题；**暗色下 `-border-hover` 是 `rgba(…,.72)` 半透明叠加色**，整块白卡会从主体里透出来，文档上半段变成一段双色矩形。做法是把卡片路径底部收到 `y=37`（主体上沿），只保留真正露出的 9px 带；代价是主体圆角处约 0.5px 的缺口，实测不可见。
- **纸张用 `--color-bg-white`、文字条与符号用 `--color-white`**：前者在暗色是深色表面（正好当「压暗的纸」），后者两套主题都是纯白。合成一个又会回到 D-091 那个坑。
- **影响面**：`Result` 全仓只有 `pages/ResultPage.tsx` 在用（6 处），改动无外溢。
- **验证**：`tsc --noEmit` ✓；`npm run ds:check` ✓；浅色 / 暗色两套在 `#/components/result` 166 放大目检，四状态构图、配色、符号位置与画板一致；暗色下无「双色矩形」。


## D-097 区域地图：边界来自 GeoJSON，渲染自己出 SVG（VChart 的 map 系列不可用）

- **背景**：用户问「辖区企业分布地图目前怎么设置的，可以设置为成都地图吗」。核实后现状是：种子在 `screenData.ts` 里 `add('map','辖区企业分布','api_regions',…)`，边界写死在 `ScreenChart.tsx` 的 `SCREEN_MAP_GEOJSON`——**5 个手写矩形**冒充 5 个假辖区（清河区…），既不是真实行政区，也没有任何换边界的入口；原型（`screen-renderer.js` 的 `<svg v-if="c.type==='map'">`）本来支持 `c.geojson`，`screen-studio.js` 的 `uploadGeo()` 提供「获权行政边界 GeoJSON」上传（≤1MB、FeatureCollection、≤200 个 Polygon/MultiPolygon、≤30000 点，名称用 `properties.name` 对齐数据维度）。**偏离两条：缺上传入口 + 用假矩形冒充地图。**
- **VChart map 系列实测不可用**：把成都 GeoJSON（DataV 行政区划）按原方式 `VChart.registerMap` 后，整块区域被画成一个覆盖全图的方块、只出一个标签；把 MultiPolygon 拆成 Polygon 特征后现象不变。继续改 `@visactor/vchart` 的投影/数据链成本不可控，因此**放弃 map 系列**。
- **决定**：
  1. 地图改自绘 SVG（`ScreenMap.tsx`），与原型同一做法：自己投影（等距圆柱 + `cos(纬度)` 修正横向 → fit 进 `viewBox 0 0 1000 400`）、自己出 `<path>`，`fillRule="evenodd"` 保留飞地/洞。不测量容器尺寸，缩放不依赖 ResizeObserver，天然规避「VChart 把高度写回宿主」那类老问题。
  2. 组件模型新增 `geoBoundary: 'demo' | 'chengdu' | 'custom'` 与 `geojson`；**上传优先于内置**。`demo`（默认）不画假地理，只给占位「区域示意 · 请上传真实获权 GeoJSON 边界」（原型原句）。
  3. 内置一份成都市边界（`screen/geo/chengdu.json`，20 个区县，RDP 抽稀到 2783 点 / 54KB），让「成都地图」开箱可用；区县监管大屏的种子直接挂 `chengdu`。
  4. 服务端能力仍按原型保留：右栏「区域边界」节 = 上传（`ds/Upload`，accept `.json,.geojson`，1MB）+ 原型提示句「区域名称使用 properties.name 与数据维度匹配。未上传时仅呈现示意区域。」；错误文案照抄（需要不超过200个区域的GeoJSON FeatureCollection / 仅支持Polygon或MultiPolygon行政边界 / 坐标无效或超过30000点）。
  5. 演示数据同步改成成都口径：`SCREEN_DISTRICTS` 直接取自内置边界的 `properties.name`（两处手写必然漂移，改为单一来源），`api_regions` 20 条区县企业数、`std_ent_enterprises` / `std_vehicles` 的企业名与车牌改成都口径，获权范围 id 改 `jinjiang` / `qingyang`。
- **踩的坑**：
  - `ds/Upload` 只回 `{uid,name,size,status,percent}`，**拿不到原始文件**；补 `originFile?: File`（DS 侧一处小改，四端通用），避免为读 GeoJSON 再写裸 `<input type="file">`。
  - `Upload` 的 `maxCount=1` 会让「错误文件占位」导致改好文件也传不进来；做法是每次选完文件就换 `key` 重置上传器。
  - 用户用记事本/Excel 导出的 JSON 常带 BOM，`JSON.parse` 直接抛错 → 解析前 `replace(/^\uFEFF/,'')`。
  - 五城区面积小、数值挤在一起，标签会糊成一团：按面积从大到小贪心摆放、矩形相交就跳过，区域名与值仍可从悬停 `title` 读到。
- **验证**：dev 实测 20 个区县 23 个 `<path>`（3 个区有飞地）、17 个互不重叠的数值标签；切换「示例区域」→ 占位提示、切回「成都市」→ 地图恢复；上传坏文件 → 「仅支持Polygon或MultiPolygon行政边界」，改好再传 → 「自定义边界（已上传）」+ 2 个区域；点「清除已上传边界」→ 回占位。
- **仍未做**：整屏运行态预览（点击区域 → 辖区筛选）尚未还原（`ScreenChart` 早已把 `runtime`/`onPick` 传下来，但大屏预览入口当前只提示「下一轮还原」）。

## D-091 开关内钮固定白色：`--color-bg-white` 在暗色下是深色表面，不能当白钮用

**背景**：用户指出中台规范页的开关在暗色模式下异常。实测计算样式确认：

| | 轨道 | 描边 | 内钮 |
| --- | --- | --- | --- |
| 暗色 · 关闭 | `rgba(255,255,255,.12)` | `rgba(255,255,255,.12)` | **`rgb(29,30,35)`** |
| 暗色 · 开启 | `#1966ff` | `#1966ff` | **`rgb(29,30,35)`** |

内钮取的是 `--color-bg-white`，而暗色主题里这个变量被重映射成「容器表面」`#1d1e23`——深色界面上的开关因此变成「灰色轨道上挖了一个洞」和「蓝色轨道上一团黑」。规范页文案写的是「开启为主题色实底白钮」，实现与自己的规范矛盾。

**决定**（参考 Arco 的做法：轨道随主题，内钮恒为白色）：
1. 新增一组开关专用语义变量，浅色与暗色各自取值，组件只消费它们：
   - `--color-switch-track`：浅 `--color-fill-3` / 暗 `rgba(255,255,255,.2)`（比原来的 `.12` 提亮，白钮才压得住）
   - `--color-switch-track-border`：浅 `--color-border-2` / 暗 `rgba(255,255,255,.24)`（原来与轨道同值，边界糊在一起）
   - `--color-switch-thumb`：**两套主题都是 `--color-white`**
   - `--shadow-switch-thumb`：浅 `--shadow-xs` / 暗 `0 1px 2px rgba(0,0,0,.35)`（`--shadow-xs` 在暗色是 0.5 黑，白钮周围会出深色晕边）
2. `.ds-switch` / `.ds-switch-thumb` 改为消费上述变量，不再直接引用 `--color-fill-3` / `--color-border-2` / `--color-bg-white` / `--shadow-xs`。
3. **同步范围**：`低代码平台`（`src/低代码平台`）、`低代码平台界面`（`src/低代码平台界面`、`studio.html`）、`数据底座`（`src/数据底座`）、`数据底座平台界面`（`data-platform.html`）四个应用全部通过 `components/ds` 的 `Switch` 渲染，没有各自的开关样式覆盖，所以一处改动即全部生效——已逐个实测确认（见 WORKLOG）。

**教训**：暗色主题把 `--color-bg-white` 重映射成「容器表面」后，任何「需要固定白色」的场合都不能再用它。这类固定色必须走 `--color-white`，或单独开语义变量。

## D-098 规范站与两个平台交付物彻底分家：顶栏不再有任何平台入口

- **日期：** 2026-11-25（同日修正一次）
- **背景：** 用户指出规范站顶栏还是「中台规范 / 低代码平台 / 数据底座」三个内部路由 tab：点低代码平台/数据底座是把对应应用打进**同一个** `交通帮中台设计规范.html`，既让规范单文件变得巨大，也违背「规范是规范、平台是平台」的定位。要求：中台规范独立出来，两个平台的 tab 去掉、各自作为独立 HTML 交付；左侧 LOGO 右侧文字改为「交通帮中台规范」。**第一次实现时把两个平台做成了顶栏的两个外链（新标签打开各自单文件），用户指出这仍然是把新界面接回了规范站，要求彻底去掉。**
- **决定：**
  1. `src/App.tsx` 删掉 `/lowcode/*` 与 `/data/*` 两条路由，规范站只承载规范页；两个应用不再进入规范单文件（Vite 不再打包它们）。
  2. `AppLayout` 顶栏**不再渲染任何平台入口**（去掉 `TopbarNav`），只留品牌「交通帮中台规范」+ 主题切换；`TopbarNav` 恢复为原来基于 `sectionMemory` 的实现，仅供未挂路由的 `src/低代码平台` / `src/数据底座` 示范应用内部使用。
  3. 规范站标题/描述同步为「交通帮中台规范」。
- **影响：**
  - 规范单文件不再包含低代码平台 / 数据底座代码，体积与首屏解析都会下来。
  - `src/低代码平台/LowCodeApp.tsx` 与 `src/数据底座/DataBaseApp.tsx`（原 `#/lowcode`、`#/data` 示范应用）当前不再被任何入口引用，暂时保留在仓库作为参考实现；真正的交付物是 `src/低代码平台界面/StudioApp` 与 `src/数据底座平台界面/DataPlatformApp`。
  - 部署时三份单文件互相独立，规范站不再引用其路径，各自双击打开即可。
  - `D-007`「一级目录只有两个」的组成已被本决定取代：规范站顶栏现在**只有品牌与主题切换**，不再有「中台规范 / 低代码平台 / 数据底座」任何一项。

## D-099 规范页表格一律调用中台 `DataTable`：新增 `SpecTable` 封装 + `pager` 开关

- **日期：** 2026-11-25
- **背景：** 用户截图指出规范页里的变量表（如「层级 z-index」「动效时长」）是 `<div className="table-wrap"><table className="spec-table">` 手写标签，只有类名像中台表格，展开/悬停/固定列/空态等行为全部脱节。要求全部换成中台表格组件。
- **决定：**
  1. 新增 `src/components/SpecTable.tsx`：把「表头文案 + 每行 cells + 每列附加类名」翻译成 `DataTable` 的 `columns/rows`，固定 `ellipsis: false`（文档长文案要换行）、`stickyFirst: false`、`pager: false`，并带 `spec-doc-table` 包装类让 `td` 恢复 `white-space: normal`（中台表格默认不换行，文档表会被撑成横向滚动）。
  2. `DataTable` 新增可选 `pager?: boolean`（默认 `true`，不改变下游平台行为）；关掉后不渲染底部翻页器，供文档表与自备分页的场景使用。
  3. `TokenTable`、`ColorScaleTable` 以及全部规范页（变量 / 颜色 / 组件 / 布局 / 导航）里的 `spec-table` 手写表格，统一改成 `SpecTable`；`SpacePage` 的表格示例、`EmptyPage` 的空表、`PaginationPage` 的分页联动表改成直接用 `DataTable`（`empty` + `keepHeader` / `pager={false}`）。
- **表格组件页也一起改（用户 2026-11-25 追加确认）：** `TablePage` 里原先手写 `ds-table` 的「基础表格 / 边框 / 斑马纹 / 尺寸 / 对齐 / 行状态 / 行选择 / 排序筛选 / 固定表头 / 固定列 / 空态 / 加载 / 分页」全部改为 `DataTable`；为此 `DataTable` 再补三个可选 props：`tableClassName`（给 `<table>` 挂 `is-bordered` / `is-borderless` / `is-stripe` / `is-fixed-header`）、`footer`（自备分页器时渲染在表格容器内）、`loading`（表体遮罩，复用既有 `.ds-table-loading*` 样式）。行选择 demo 的表头/单元格复选框改用中台 `Checkbox`，不再写裸 `<input type="checkbox">`。
- **影响：** 规范页表格外观统一为 44px 表头 + 48px 行高 + `fill-1` 悬停；`.spec-table` 样式保留（Vue 复用包仍导出），新增的 `.spec-doc-table` 只放宽换行。

## D-100 `shadow-hover` / `shadow-card` 改中性色：阴影不掺品牌色

- **日期：** 2026-11-25
- **背景：** 用户看到阴影页的「悬停阴影」预览带蓝调（`rgba(25,102,255,.08)`），问为什么和别的阴影不是一个色调。同一页「使用注意事项」本来就写着「阴影颜色保持低透明度中性色，不使用品牌色投影」——实现与自己的规范矛盾。
- **决定：** 浅色主题 `--shadow-card` 改 `0 2px 8px rgba(29,33,41,.06)`、`--shadow-hover` 改 `0 6px 16px rgba(29,33,41,.10)`，与 `--shadow-sm` 同一灰色系；`data/variables.ts` 的 `shadowTokens` 与 `.ai/design-system-index/tokens.md` 同步。暗色主题本来就是中性黑，不动。
- **影响：** 卡片悬停反馈从「蓝色柔光」变成「中性投影」，与页面其余阴影一致；低代码平台 / 数据底座的卡片悬停随之变化（共用变量）。

## D-101 旧版两个示范应用单独打成「留档单文件」，不进产品

- **日期：** 2026-11-25
- **背景：** D-098 把 `/lowcode/*`、`/data/*` 路由从规范站移除后，`src/低代码平台/`（`lc-`）与 `src/数据底座/`（`db-`）两个早期示范应用就既没有入口、也没有任何构建产物 —— 用户要回看「以前的后台页面」时无从打开。用户要求单独打包成一份留档 HTML。
- **决定：**
  1. 新增 Vite 入口 `legacy.html` → `src/legacy/main.tsx`，`HashRouter` 只挂 `/lowcode/*`、`/data/*`，其余路径重定向到 `/lowcode`；样式只引 `global.css` + `pages.css`（两个应用自己引各自骨架 CSS）。
  2. `TopbarNav` 增加可选 `items` 参数并导出 `PLATFORM_ITEMS`（不含「中台规范」）；两个旧应用改传 `items={PLATFORM_ITEMS}`，留档里不会出现指向不存在规范站的 tab。
  3. 新增 `scripts/build-legacy.mjs` + `npm run build:legacy` → `旧版后台界面/index.html`（与 `build:studio` / `build:data` 同一套「暂存目录 + 内联 CSS/JS」流程）。
  4. 暂存目录 `.legacy-dist` 进 `.gitignore`；`vite.config.ts` 的 `optimizeDeps.entries` 补 `legacy.html`。
- **不做什么：** 不改旧应用的业务逻辑与骨架样式，留档就是当时的界面；也不把留档放进任何导航或发布目录。
- **影响：** 仓库多一个入口 + 一个产物目录；三份正式交付物（规范站 / 低代码平台界面 / 数据底座平台界面）互不影响。

## D-102 表格对齐补充规则：统计列与复选框列居中，表头与内容同一套对齐

- **日期：** 2026-11-25
- **背景：** 用户指出后台表格里「版本 / 引用数」这类统计列和「必填 / 可空 / 状态（勾选）」这类复选框列，表头文字与单元格内容对齐不一致（表头居中、内容靠左，或反之），同时规范站的「列对齐」示例没有覆盖这两类列。
- **决定：**
  1. `DataColumn` 新增语义字段 `kind?: 'text' | 'number' | 'stat' | 'check'`；`DataTable` 用它推导对齐：`stat` / `check` → `center`，`number` → `right`，其余 `left`；显式 `align` 仍优先。表头 `<th>`、单元格 `<td>`（含 `keepHeader` 空表分支）共用同一个 `resolveAlign(column)` 结果，从机制上保证「表头与内容同套对齐」。
  2. 规则口径：**统计列**（计数、引用数、版本号这类短数字）与**复选框列**（勾选、开关）居中；**金额、长数量**等需要按位比对的数值仍右对齐；文本左对齐；状态标签居中。
  3. 规范站 `TablePage`「列对齐」一节扩成 5 列示例（文本 / 统计 / 复选框 / 金额 / 状态），`NOTES` 增加一条规则说明。
  4. 同步后台：`src/低代码平台界面/pages/design/ApiModule.tsx` 的「版本 / 引用数」设 `kind: 'stat'`，「状态（启用勾选框）/ 必填 / 可空」设 `kind: 'check'`；`TablePage` 行选择演示的勾选列同样 `kind: 'check'`（实测勾选框中心与表头中心偏移 0px）。
- **不做的事：** 不把 `kind` 当必填项（不传时行为与之前完全一致，避免动到全部存量表格）；`ScreenStudio` 页面参数表的「必填」列原本已显式 `align: 'center'`，不改。
- **全量扫一遍后台（用户 2026-11-25 追加授权）：** 两个后台共 80 处 `DataTable` 逐列按语义标注。关键发现：**存量统计列大多写死了 `align: 'right'`，而显式 align 优先级高于 kind** —— 光加 kind 不生效。因此授权把「计数类」列的 `align: 'right'` 删掉换成 `kind: 'stat'`：
  - 低代码平台（17 处 kind）：API 管理「版本 / 引用数 / 状态 / 必填 / 可空 / 全选列」、应用管理弹窗「修订号 / 能力勾选列」、发布管理「测试版本 / 访问版本」、设置权限「动作勾选列 / 成员数」、设置「字典启用」、应用列表「页面数」、流程列表「节点数」。
  - 数据底座（约 25 列）：质量页 10 列（均分 / 覆盖 / 未达标 / 规则覆盖 / 待核验 / 评估表数 / 行数…）、级联「接收 API 数 / 上行条数」、数据集「字段 / 数据量」、集成流程「读取成功隔离」、语义「属性 / 问题」、服务「每秒上限」、工作台「总数 / 已评估 / 平均分」、成员表「主键 / 可空」（布尔 → `check`）、功能权限「授予 / 控制」开关（→ `check`）。
  - 明确保留右对齐：单位文本、`1:N` 关系文本、状态标签（`<Status>`）、`当前 N / 历史 0` 混排文本。
- **影响：** 只影响声明了 `kind` 的列；后续新表格按语义填 `kind` 即可自动获得正确对齐，不必再逐列写 `align`。

## D-103 大屏标题栏不再默认铺设计稿素材：图文分离，标题只留文字

- **日期：** 2026-11-25
- **背景：** D-097（大屏顶部标题栏那一条）曾把设计稿切图当作默认标题底板 + 左右延伸横条写进 `screenTemplate`。用户 2026-11-25 反馈：**顶部标题栏的图片素材默认去掉**。
- **决定：**
  1. `screenTemplate` 的顶部标题栏只保留「中间标题文本 + 右端时钟 + 左端栏目小标题」；不再设 `plate.bgImage` / `bgFit`，并删掉左右两条「标题延伸」`image` 组件（共减少 2 个默认组件）。
  2. 没有浅色底板后，标题字不再覆盖成深蓝 `#0b3350`，改为沿用画布主色（`preset.theme.primary`），保证深色底上可读。
  3. `screenAssets.ts` 不再 `import` / 导出 `SCREEN_TITLE_PLATE`、`SCREEN_TITLE_WING`（否则 94KB 素材仍会被打进单文件）；`src/assets/screen/*.png` 文件保留在仓库，需要时按图片组件单独使用。
  4. D-097 里「裸内容允许显式背景图」的能力**保留**（`bareBackdrop()`、右栏「背景图地址 / 填充」两项），只是模板不再预置图片。
- **不改：** `image` 组件的填充方式跟随 `bgFit` 那条逻辑保留；空白大屏仍不带标题栏。
- **影响：** 大屏模板默认组件数 17 → 15；标题栏在深色画布上是纯文字，视觉上与「只有标题」的暗色大屏一致；需要设计稿底板时可再拖一个「展示图片」组件手动还原。

## D-104 新增颜色选择器：唯一允许「非语义色」的组件，色空间常量单独归类

- **日期：** 2026-11-25
- **背景：** 用户要求按 Arco / Ant Design 的方案补一个「能自由选色」的颜色选择器。此前中台没有这个组件，低代码平台大屏右栏的 `ScreenColorField` 只好用「色块 + 主题色板 + 手填十六进制」凑合，组件注释里就写着「中台组件库没有取色器，用原生 `input[type=color]` 会绕开规范」。规范红线第 3 条要求只用语义变量，但取色器天生要展示任意颜色，两者必然冲突。
- **决定：**
  1. 新增 `ColorPicker`（`ds/entry.tsx`，样式 `.ds-colorpicker*`）：触发器 = 色板 + 色值；展开面板 = 饱和度与明度面、色相条、（可选）透明度条、十六进制输入、预设色板。交互对齐 Arco/AntD：拖拽 + 方向键微调（Shift 加速）、Esc 收起、点外部收起、非法色值自动回退、预设点击保留用户当前透明度。
  2. **色值口径**：对外只认六位十六进制、统一大写 `#RRGGBB`。**透明度是独立字段**（`alphaValue` 0–100 百分比 + `onAlphaChange`），不拼进色值做成八位十六进制 —— 用户 2026-11-25 明确要求这样，理由是字段语义会混、复制粘贴容易漏位。空串代表「未选」，与「选中白色」严格区分。
  3. **色空间常量**（唯一豁免语义变量的地方）：饱和度面的纯白蒙版 `#FFFFFF`、纯黑蒙版 `#000000`、色相条的光谱渐变、色板/透明度条的透明网格。它们描述的是颜色空间本身而不是主题色，用 `--color-*` 会在暗色主题下算错（早前把白蒙版写成 `var(--color-bg-white)`，暗色下饱和度面直接失效）。这些值集中写在 `.ds-colorpicker*` 注释里并在此登记，不许扩散到其它组件。
  4. 预设色板由调用方传，规范站示例从 `src/data/colors.ts` 派生（主题色阶 8 档 + 功能色 + 中性色），页面里不手写色值。
- **不做：**
  - 不做吸管取色、不做 RGB/HSB 数值输入（AntD 有，但中台的业务场景是「定一个品牌允许范围内的颜色」，多两个输入框只是增加误用面）。
  - 不给组件加「主题色选择器」模式 —— 改主题仍然只能动 `colors.ts` + `global.css`。
- **后续（2026-11-25 用户确认后补做）：** 低代码平台的 `ScreenColorField` 已改为直接复用 `ColorPicker`（预设取当前大屏主题 palette，`allowClear`），原来那套「色块 + 色板宫格 + 手填十六进制」的 `.sc-color-*` 样式已删除。右栏检查器与画布设置弹窗两处颜色字段同时生效。
- **影响：** `ds/index.ts` 多一个导出 + `ColorPickerProps`；`pages.css` 多一个 `.ds-colorpicker*` 段（前置的「数据录入 · 图标选择器」后面）；`npm run ds:export` 需重跑以带进复用包；规范站新增 `/components/color-picker` 页与左侧目录项。
## D-105 「主操作 + 更多」的拼接靠显式类名，分隔场景的行内链接改用文字按钮

- **日期：** 2026-11-25
- **背景：** 用户指出两处：① 分割线页「垂直分割线」示例里的「查看详情 / 导出」不是中台文字按钮（裸 `<span>` + 自写 hover 色）；② 「主操作 + 更多」拼接控件衔接处圆角没归零、灰色描边叠成两条、箭头区左右留白太大。
- **根因（衔接问题）：** `DropdownButton` 的箭头按钮被 `Dropdown` 的 trigger 包了一层 `<span>`，于是它在自己的父节点里**既是 `:first-child` 也是 `:last-child`**。原来靠 `.ds-btn-group .ds-btn:first-child / :last-child` 判断首尾，结果箭头按钮同时吃到「左侧 4px」和「右侧 4px」→ 四个角全圆；同时 `.ds-btn + .ds-btn { margin-left: -1px }` 也匹配不到（兄弟是 span 不是 button）→ 两条 1px 描边并排成 2px。
- **决定：**
  1. `DropdownButton` 显式给两块按钮加 `ds-split-main` / `ds-split-more`，按钮组加 `ds-btn-split`；CSS 只按类名给圆角（`4px 0 0 4px` / `0 4px 4px 0`），不再依赖 nth-child。
  2. `.ds-btn-split > .ds-dropdown { margin-left: -1px }` 让箭头块的左描边压住主按钮的右描边 —— 只剩一条线。
  3. 箭头区 `--btn-padding: 8px`（默认 16px、小号 12px 都收窄），图标 14px → 整块 30px 宽，中间不再出现大片空白。
  4. 分割线页的行内链接改用 `<Button variant="text">`：默认 `--color-primary-solid`（9 阶）、悬停 10 阶 + 浅底、按下 11 阶，与全站文字按钮同一套；`.divider-vertical-row .ds-btn-text` 左右各收 2px，让「文字 | 链接」的间距与相邻文本项一致；删掉不再使用的 `.divider-vertical-link` 样式。
- **影响：** 只影响 `DropdownButton` 与分割线页示例；普通 `ButtonGroup`（子节点直接是按钮）行为不变。
- **同类未修（记录在案）：** `ButtonPage`「组合按钮」里三个 `shape="round"` 的按钮组，首尾外角被 `:first-child/:last-child` 覆盖成 4px。属同一类选择器优先级问题，但不在本次反馈范围内，未改动。

## D-106 颜色选择器三处缺陷：色相圆点对中、底部一行不再溢出、透明度独立成项

- **日期：** 2026-11-25
- **背景：** 用户验收 D-104 的颜色选择器时指出三处：① 色相条上的圆形手柄贴在轨道左缘，应在轨道中间；② 「清除」按钮被顶到弹窗右侧外面；③ 透明度不该和色值合并成一个输入。
- **根因：**
  1. `.ds-colorpicker-hue-thumb` 与 `area` / `alpha` 的圆点共用同一套 `width/height: 12px; margin: -6px 0 0 -6px` 规则，但它没有 `left` —— `position: absolute` 下 `left` 缺省取静态位置（轨道左缘 0），再被 `margin-left: -6px` 推到轨道外，于是圆点看起来「滚到左边」。`area` 与 `alpha` 的圆点带行内 `left/top`，所以只有色相条出问题。
  2. `.ds-colorpicker-foot` 里 `.ds-colorpicker-hex`（`<label>` 包 `<input>`）写的是 `flex: 1 1 auto` 且没给 `min-width`，`min-width: auto` 取内容最小尺寸 —— `<input>` 的固有宽度约 183px 顶住了下限，导致这一项根本不收缩，把 `62px` 的百分比框和「清除」一起挤出面板。
  3. 早期实现把透明度拼进八位十六进制（`#1966FF80`）当色值传，语义混淆且复制易漏位（D-104 已定「透明度独立」，但面板底部只有一个十六进制输入能表达它）。
- **决定：**
  1. `.ds-colorpicker-hue-thumb { left: 6px }`（轨道 12px 宽，12px 圆点靠 `margin-left: -6px` 反向补齐），圆点中心与轨道中心重合。实测轨道中心 551px / 圆点中心 551px（`hue` 任意取值下都相等）。
  2. `.ds-colorpicker-hex` 改 `flex: 1 1 0` + `min-width: 0`，让色值输入框成为唯一可压缩项。实测「清除」右边缘 557px = 面板内容右边缘 557px；同时开透明度时三项宽度为 98 / 62 / 46 + 两个 8px 间距 = 222px，正好等于内容宽，六位色值仍能完整显示。
  3. 底部固定为「六位色值 + 独立百分比输入（可选）+ 清除（可选）」三段；透明度条与百分比输入是两个独立控件，`onAlphaChange` 只改透明度、不重写色值；触发器在透明度不足 100% 时于色值后补一个 `50%` 徽标（4px 外边距），仍然不是把透明度塞进色值。规范页文案与「使用注意事项」同步改为「色值六位、透明度独立字段」。
- **影响：** 只动 `ds/entry.tsx` 的 `ColorPickerPanel` 底部一行与 `.ds-colorpicker*` 样式；`value` / `onChange` 契约不变（仍是六位），换用 `alphaValue` / `onAlphaChange` 的调用方（规范页 `veilAlpha`、`backdropAlpha`）行为一致。旧版后台与两个平台界面按用户要求不再重出产物。

## D-107 补齐 Arco 对照下的 P0 四件套：Slider / InputNumber / Card / Typography

- **日期：** 2026-11-26
- **背景：** 用户要求按 Arco 的组件清单盘点缺口。逐项比对 `@arco-design/web-react@2.66` 的 71 个导出后，我方 53 个可用导出覆盖 40 个、部分覆盖 7 个、缺 21 个。其中四个是「后台高频且当前已有违规替代」的：滑块（大屏「遮罩强度」用裸 `<input type="range">`）、数字输入框（一律用 `Input type="number"`，没有步进与精度）、卡片（页面全靠 `.card` 类手拼头与操作区）、文字排版（字号/颜色/字重靠 class 组合）。用户选定先做这一批。
- **决定：**
  1. `Slider`（`ds/entry.tsx`）：自绘轨道 + 滑钮，`value` / `onChange` / `min` / `max` / `step` / `disabled` / `showValue` / `formatValue` / `marks`。指针拖动用 `setPointerCapture`，键盘 ← → 一格、PageUp / PageDown 十格、Home / End 到两端；`role="slider"` + aria 值齐全。**不用原生 `input[type=range]`**：它的轨道与滑钮各浏览器画法不同，无法只靠语义变量统一。
  2. `InputNumber`（`ds/entry.tsx`）：`value: number | null`（空值就是 `null`，不当成 0）+ `onChange`，支持 `min` / `max` / `step` / `precision` / `prefix` / `suffix` / `size`。提交时按区间与精度收敛；↑ ↓ 与步进按钮同一套步长；步进器仅在悬停/聚焦时显形。默认宽度 200px 封顶，数字字段不铺满整行。
  3. `Card`（`ds/display.tsx`）：`title` / `subtitle` / `extra` / `footer` / `divided` / `flush` / `borderless`。**不带 title 时不渲染标题栏**（不是渲染空壳）；`divided` 才画标题下分割线；正文与分割线之间的间距由卡片头的 16px 下外边距保证，表格自带顶部内边距时不叠加；底栏自带分割线与右对齐。
  4. `Text` / `Title` / `Paragraph`（`ds/general.tsx`）：`tone`（主要 / 次要 / 辅助 / 禁用 / 危险 / 成功 / 警告）、`size`（正文 / 说明 / 标题 1·2·3）、`weight`、`truncate`、`lines`（多行截断）、`code`。`Title` 的 `level` 只决定语义标签（h1–h6），字号档单独给，默认按层级推导。
  5. 大屏「画布设置 → 遮罩强度」改调 `Slider`（`0–0.9`、`step 0.05`、读数两位），删掉 `screen.css` 里 `sc-range-row / sc-range / sc-range-value` 与页面里的裸 `input[type=range]`。
- **不做：**
  - 不做 `Slider` 的双滑块区间形态（当前没有区间筛选的真实需求，先不背这个复杂度）。
  - 不改既有 55 个规范页里手写的 `.card` 结构，`Card` 只对新页面提供；存量页面等各自改动时再迁。
  - 不给 `Typography` 加 `mark` / `underline` / `delete` 这类富文本修饰 —— 那是富文本编辑器的职责。
- **影响：** `ds/index.ts` 多 6 个导出（`Slider`、`InputNumber`、`Card`、`Text`、`Title`、`Paragraph`）；`pages.css` 新增 `.ds-text*` / `.ds-title` / `.ds-paragraph` / `.ds-card*` / `.ds-num*` / `.ds-slider*` 段；规范站新增 `/components/slider`、`/components/input-number`、`/components/card`、`/components/typography` 四页与对应目录项；`npm run ds:export` 复用包需重跑。

## D-108 P1 六件套：TreeSelect / TimePicker / AutoComplete / InputTag / List / Timeline

- **背景：** Arco 对照的 P1 批次（常用表单与列表）。用户点名「开始制作 P1」，按 P0 的同一口径（一次补完整批、不用单个试水）执行。
- **Decision：**
  - **`TimePicker` 放 `components/TimePicker.tsx`，与 `DatePicker` / `TimeRangePicker` 同层**：它们都是「触发器 + 一个浮层」，且面板样式 `.trp-*` 已在 `pages.css` 独立成段；塞进 `ds/entry.tsx` 会让这个已 50 KB 的文件继续膨胀，也没法复用 `.trp-*` 的现成结构。
  - **`TimePicker` 直接复用 `.trp-*` 类名，不新建 `tp-*`**：单点时间与时间段的浮层是同一族视觉（两列档位 + 底部确定），只是列语义从「开始 / 结束」变成「时 / 分」。新建一套前缀会让两边各改各的、慢慢走偏。面板宽 220px 由组件下发。
  - **`TreeSelect` 面板里直接用 `Tree` 组件**，不另写一套树：选中态、禁用态、展开箭头、缩进规则只有一份实现。检索命中时**保留父子路径**（父节点仅为展示路径存在），否则用户看不出命中的节点属于哪一支。
  - **`AutoComplete` 的浮层宽度跟触发器走**：面板 `min-width` 只有 180px，实际宽度由 `wrapRef.offsetWidth` 下发。这条写进了页面注意事项（「输入框与候选面板同宽」），实测时发现面板 180 / 输入框 316 不一致，才补的 `useLayoutEffect`。
  - **`AutoComplete` 与 `Select` 的边界**：`Select` 是封闭集合（只能选），`AutoComplete` 是开放建议（可以留自定义值）。`onChange` 每次输入都回调（远端联想需要），`onSelect` 只在点选 / 回车确认时触发。
  - **`InputTag` 的值是 `string[]`，不是拼接字符串**：成词规则「回车 + 中英文逗号」，重复值静默忽略，空输入框退格删最后一个，到 `maxCount` 后输入框禁用并换占位文案。
  - **`List` 不内建「暂无数据」**：空态由调用方传（`empty`），因为「为什么空 + 下一步做什么」是业务信息。可点击时整行渲染成 `<button>`，不是只在标题上挂链接。
  - **`Timeline` 只有五档节点语义**（primary / success / warning / danger / neutral），`mode` 只有 `left` / `label` 两种；不做 Arco 的 `alternate`（左右交替在中文长文案下几乎排不开）、不做 `pending`（用 tone 表达）。
- **影响：** `ds/index.ts` 多 9 个导出（`TreeSelect`、`AutoComplete`、`InputTag`、`TimePicker`、`List`、`Timeline` 及 3 个类型）；新增文件 `src/components/TimePicker.tsx`；`pages.css` 新增 `.ds-autocomplete*` / `.ds-inputtag*` / `.ds-treeselect*` / `.ds-list*` / `.ds-timeline*` 五段；规范站新增 `/components/tree-select`、`/components/auto-complete`、`/components/input-tag`、`/components/time-picker`、`/components/list`、`/components/timeline` 六页与目录项；`中台规范-Vue复用包/components.md` 第 47–52 节；`npm run ds:export` 需重跑（559 个类）。

## D-109 侧栏收敛到 `Menu` 组件：三套后台只留一套目录实现

- **背景：** Arco 对照里 `Menu` 属于「P2 场景型」，但它和别的 P2 件不同 —— 在组件化之前，规范站、低代码平台界面、数据底座平台界面**各写了一套侧栏**（`.nav-item` + 自定义图标/计数/分组类 + 各自的高亮逻辑），规范页 `/components/menu` 又用手写 markup 演示同一件事。四份实现四个样，规范一改就要改四处。
- **Decision：**
  - 新增 `Menu`（`ds/navigation.tsx`），把「一级目录 / 二级目录 / 分组小标题 / 右侧计数 / 折叠」收进一个组件，三种视觉风格沿用 MenuPage 已发布的 `plain` / `icon` / `tree`，不新增风格。**规范页上早已写过这三种风格，组件只是把它实现出来**，不是新设计。
  - 目录项**用 `href` 渲染 `<a>` 而不是 `onClick` 的 `<button>`**：hash 路由下 `href="#/components/list"` 天然能跳，且保留中键新开、复制链接、读屏可达。组件不依赖 react-router，壳层只传 `activeKey`。
  - **选中态与「父项激活」分开**：叶子选中用 `is-active`（品牌浅底 + 主题色 + 500），父项用 `is-group-active`（只变主题色文字，不加底色），否则「父项也浅底 + 子项也浅底」会出现两层底色。
  - **`size="sm"`**：低代码平台界面与数据底座平台界面的目录项原本是 36px，用 `sm` 保持原高度，不做无谓的视觉变更。
  - **旧版后台界面（legacy 入口）不动**：`src/低代码平台/` 与 `src/数据底座/` 两套演示应用只在 `legacy.html` 里挂载，属于归档交付物，按「不擅自改归档」的约定保持 `.nav-item` 原样；`global.css` 里那段 `.nav-item` 因此保留，并注明「只服务 legacy」。
- **影响：** `ds/index.ts` 多 3 个导出（`Menu` + 2 个类型）；`pages.css` 新增 `.ds-menu*` 一整段（含三种风格的缩进与树引导线）；`AppLayout.tsx` 的 `SidebarNav` 改为 69 项 `MenuItem` 树（分组标题用 `group: true`，`openKeys` 受控）；`StudioApp.tsx`、`DataPlatformApp.tsx` 的 `<nav>` 换成 `<Menu size="sm">`；`studio.css` 删 `.st-nav-item/.st-nav-main/.st-nav-count`、`dataPlatform.css` 删 `.dp-nav-item/.dp-side-group*`；`MenuPage` 的三种风格演示改用组件；`中台规范-Vue复用包/components.md` 第 53 节。

## D-110 P2 第二批：Row / Col、Statistic、Rate（栅格与统计件）

- **背景：** P2 里 Menu 单独一轮做完了，剩下的「场景型」按用户「弄完开始P2」的节奏继续补。这批挑的是**已有规范页却在用 CSS 手搓**的三处：栅格页用 `.grid-demo`（CSS grid）画演示、统计数字散落在各处手写、评分从来没有组件。
- **Decision：**
  - **栅格用 24 份等分 + 变量回退链，不写 24 × 5 个断点类**：`Col` 把 `span / offset / xs…xl` 写成 `--ds-col-*` 自定义属性，`pages.css` 里只有 5 条 `@media` 规则按回退链取值（`--ds-col-span-md` → `-sm` → `-xs` → 基础）。这样加断点只改 CSS 三行，不用再生成一堆类名。
  - **列间隔走「负外边距 + 列内 padding 各半」**，不用 `grid gap`：`gap` 在列数不足 24 时会和 `justify` 打架（空隙不参与分布），padding 方案能保住「列宽 = span/24」这条硬规则。
  - **`Statistic` 与 `StatCard` 职责分开**：`StatCard` 是带底色/描边/图标的**卡片**，用于工作台首屏一排指标；`Statistic` 是**光秃秃的三段数字**，塞进表头、详情页、卡片内部都行。不给 Statistic 加卡片外观，否则两者必然互相抄。
  - **`Statistic.groupSeparator` 默认开但必须能关**：编号、车牌、任务号不是数量，显示成 `T-1,042` 就是错。这条写进了页面注意事项。
  - **`Rate` 只做「用户主观打分」**：不给「只展示不可交互的分数」单独造组件（用 `readOnly`）；半星靠实心星容器的宽度百分比实现，不另画半颗星路径；只读态去掉 `role="button"` 与 `tabindex`，避免读屏把它当按钮。
- **影响：** `ds/index.ts` 多 5 个导出（`Row`、`Col`、`Statistic`、`Rate` + 类型）；`pages.css` 新增 `.ds-row/.ds-col`、`.ds-statistic*`、`.ds-rate*` 三段；`GridPage` 四个演示段与新增的响应式演示改用 `Row/Col`；新增 `/components/statistic`、`/components/rate` 两页与目录项；`中台规范-Vue复用包/components.md` 第 54–56 节。

## D-111 P2 收尾：Layout / Affix / BackTop / Anchor / Calendar / Image / Notification

- **背景：** P2 剩下的「场景型」全部补齐（用户选「剩下 6 个全做」）。这六个都属「页面里少数场景才用得到，但每次用到都在手搓」的那类。
- **Decision：**
  - **`Affix` 用 `position: sticky`，不监听滚动改 top**：JS 方案要在每次滚动里同步坐标，嵌套滚动容器下会抖，且要和 transform 祖先打架；sticky 交给合成器。代价写进契约：**必须在滚动容器内部使用**。
  - **`Anchor` 用 `IntersectionObserver` 判高亮，点击时只滚自己的容器**：`scrollIntoView` 会连带滚外层页面（实测点了目录项后整页也被滚走），所以传了 `getContainer` 就手算容器内偏移。
  - **`Sider` 只做「宽度 + 收起」，不接管骨架**：`Layout` 是 flex 外壳，真正的顶栏、账号区、抽屉仍是各壳自己的事。避免造出一个「谁的页面都得用它」的巨型 Layout。
  - **`Calendar` 只做月视图单日选择**：不做区间、不做年视图、不做农历。区间用日期/时间段选择，年视图没有真实场景。
  - **`Image` 的预览是组件内建**：遮罩 + Esc + 点遮罩关闭，避免每个页面自己写一套 lightbox；但**不做缩放/旋转/多图切换** —— 那是图库，不是中台组件。
  - **`notification` 与 `message` 分工写死**：`message` 是一行短句、顶部居中、看完即走；`notification` 是标题 + 正文 + 操作、停角落、可停留 8 秒。两者实现同款（命令式 + portal host），但**不复用对方的样式**：混起来会变成「顶部冒出一张卡片」的四不像。
- **影响：** `ds/index.ts` 多 8 个导出（`Layout`、`Sider`、`Affix`、`BackTop`、`Anchor`、`Calendar`、`Image`、`notification` + 类型）；新增文件 `ds/notification.tsx`；`pages.css` 新增 `.ds-layout*` / `.ds-affix` / `.ds-backtop` / `.ds-anchor*` / `.ds-calendar*` / `.ds-image*` / `.ds-notification*` 与演示骨架若干；`LayoutPage` 增加「侧栏 + 内容区」骨架演示；新增 `/components/affix`、`/components/anchor`、`/components/notification`、`/components/image`、`/components/calendar` 五页与目录项；复用包第 57–62 节。

## D-112 补齐 Arco 对照缺口：6 个新组件 + 6 项能力（2026-11-26）

- **背景：** 以 `@arco-design/web-react@2.66.0` 的 71 个导出为基线逐项比对，我方缺口集中在「展示类（轮播 / 评论 / 水印）」与「录入类（验证码 / 提及）」，另有若干组件存在能力空缺（菜单横排、选择器检索、时间选择到秒、表格展开行、表单规则校验、统计倒计时、可拖拽分栏）。
- **决策：**
  - **新组件**：`Watermark`（SVG data-URI 平铺 + `pointer-events: none`，只做文字、不做图片水印）、`Carousel`（圆点 + 左右按钮 + 键盘 ←→ + 悬停暂停，只做单张切换，不做画廊）、`Comment`（头像 / 作者 / 时间 / 正文 / 操作 + 一层嵌套，不做无限楼中楼）、`ResizeBox`（拖拽 + 键盘 ←→ 步进 16px + min/max 夹取，只做左右分栏）、`VerificationCode`（逐格、自动跳格、整段粘贴、退格回退）、`Mentions`（@ 触发 + ↑↓/Enter/Esc，值是纯文本而非富文本节点）。
  - **能力补充**：`Menu` 增加 `mode="horizontal"`（横排只取一级项，选中用 inset 下划线，不做二级弹出菜单）；`Select` 增加 `showSearch` / `loading` / `notFoundContent`；`TimePicker` 增加 `showSeconds` / `secondStep`；`DataTable` 增加 `expandable`；`FormItem` 增加 `rules` / `value` / `touched` 并新增 `validateField` / `validateForm`；`Statistic` 增加 `countDown` / `onCountDownEnd`。
  - **明确不补（已在汇报中说明理由）**：`Icon` 的自定义 svg 源（红线：图标只走 `src/icons/`）；`Upload` 分片上传（需后端分片契约）；`Table` 虚拟滚动 / 列拖拽、`Tree` 虚拟滚动 / 拖拽排序（数据契约与交互复杂度高，本轮只补了表格展开行）。
- **`FormItem` 校验只在 `touched` 后报错**：一进页面满屏红字是最常见的表单事故；`touched` 由调用方在首次 `onChange` 时置真。
- **`Statistic` 倒计时的 `onCountDownEnd` 不进 effect 依赖**：父组件每次渲染都换新函数，进依赖会把计时器重启成死循环。
- **影响：** `ds/index.ts` 新增 `ResizeBox`、`Watermark`、`Carousel`、`Comment`、`VerificationCode`、`Mentions`、`validateField`、`validateForm`、`PageHeader`（补出口）导出；新增 6 个规范页与路由 / 目录项；`pages.css` 新增 `.ds-menu.is-horizontal` / `.sel-search` / `.sel-state` / `.ds-watermark*` / `.ds-carousel*` / `.ds-comment*` / `.ds-resizebox*` / `.ds-vcode*` / `.ds-mentions*` / `.ds-table-expand*`；`select` / `table` / `form` / `statistic` / `time-picker` 五页各补一段能力演示。复用包本轮**未同步**（用户已冻结）。

## D-113 双色图标：挖空 + `--icon-accent` 第二色层，第二色必须落在孔里

- **日期：** 2026-11-26
- **背景：** 用户问「实心上面叠加其他图形」的双色图标能不能做。核对后确认：`<Icon>` 只给根 `<svg>` 施加 `fill="currentColor"`，节点自己写的 `fill` / `fill-opacity` 会覆盖继承，所以技术上能画任意双色；但库里 252 个图标（含 120 个实心版）全是单色，上游 1054 个 Tabler 实心源文件里 `fill-rule="evenodd"` 0 个、内部 `stroke` 0 个、硬编码色值 0 个 —— 洞全靠子路径绕向挖出来。用户选择「全套真双色」，即引入第二色通道。
- **决定：**
  1. **第二色用一个 CSS 变量下发**：自绘节点写 `fill="var(--icon-accent)"`，`<Icon>` 不感知具体颜色。`global.css` 定义 `--icon-accent: color-mix(in srgb, currentColor 38%, transparent)`。实测 `color-mix` 里的 `currentColor` 在**使用该变量的元素**上求值（不是 `:root`），因此亮色、暗色、主色按钮反白、深色画布四种场景实测分别得到「深色 38%」「浅色 38%」「白 38%」「白 38%」，全部可读 —— 不需要为每种场景各配一份第二色。
  2. **`<Icon accent>` 只做局部覆盖**，值只认语义变量名（`color-warning-solid`）或 `var(--x)`，不认写死色值 → 保住「颜色只来自语义变量」的红线。
  3. **第二色层必须落在挖空的孔里。** 这是本轮最容易踩的坑：把半透明第二色直接画在实心上，**同色合成后完全看不见**（38% 的 `currentColor` 盖在 100% 的 `currentColor` 上还是那个色）。必须先用 `fill-rule="evenodd"`（或反向子路径）在实心上扣出孔，再把第二色画进孔里 —— 这时第二色是叠在页面底色上的，才会显出深浅或换色相。首版示例图标正是没挖空，96px 下只剩一块纯色矩形。
  4. **图形来源加一级本地目录**：`scripts/icon-source.mjs` 先读 `src/icons/custom/<name>.svg`（实心版 `<name>-filled.svg`），取不到再回落 `@tabler/icons`；`icons:build` 与 `icons:picker` 共用这一份（此前两个脚本各有一份 `readInner`，picker 漏了自绘目录，实心版数量一度对不上：120 打成了 119）。
  5. **校验落地**：`icons:check` 新增三项 —— `--icon-accent` 必须在 `global.css` 定义、图标节点里不许出现写死色值、`src/icons/custom/` 的文件必须 24 视框且绘制节点不带描边属性。
  6. **复制出去的 SVG 自带兜底**：含第二色层的图标，`iconToSvg()` 会在 `<svg style>` 里内联 `--icon-accent: color-mix(...)`，脱离页面也不会退化成黑色。
- **示例：** `certificate`（证书）新增自绘实心版 —— 实心卡片 + 挖空后填 `--icon-accent` 的两条横线和一个圆点。它是库里第 1 个双色图标，也是 `src/icons/custom/` 的参考实现。
- **不改：** 现有 252 个图标原样不动；没有第二色层的图标完全不受影响；描边仍固定 2（`size / 12`）。
- **影响：** `src/icons/index.tsx` 多 `accent` prop、`ProjectIconMeta` 多 `hasAccent` / `isCustom`；`iconToSvg` 多 `accent` 选项；`global.css` 多一个 `--icon-accent`；新增 `src/icons/custom/`、`scripts/icon-source.mjs`；`sprite-filled.svg` 的用法注释改正（原先误写 `fill="none" stroke=...`，拿它引实心 symbol 会得到空壳）；图标页详情弹窗加第二色对照预览。

## D-115 通知提醒的语义图标改为复用 `StatusIcon`：与全局提示同一套徽标

- **日期：** 2026-11-26
- **背景：** 用户指出通知提醒弹窗里的图标与全局提示不一致。核对：全局提示（`message`）用自定义的实心圆形徽标 `StatusIcon`（20 视框、`fill` 单路径、tone = primary / success / warning / danger）；通知提醒却用了图标库的线性图标 `circle-check` / `alert-circle` / `alert-triangle` / `info-circle`（16px 线性）。同一件事（比如「同步失败」）在两种提示里是两个完全不同的图形。
- **决定：**
  1. 通知的 `TYPE_ICON`（线性图标名）改为 `TYPE_TONE`（tone 映射），渲染 `<StatusIcon tone={tone} />`，与 `message` 共用同一份图形定义 —— 四个 tone 的 path 完全同源，不可能再走偏。
  2. `.ds-notification-icon` 的盒子口径对齐 `.msg-icon`：宽 20px、高 `calc(var(--font-size-body) * 1.5)`、`align-self: flex-start` + 居中，去掉原来的 `padding-top: 2px`。实测图标顶 87px / 标题顶 87px，图标中心 97.5 / 标题中心 98.2，首行视觉居中，两种提示里的图标尺寸与基线一致。
  3. 语义 tone 仍由 CSS 取色（`.ds-notification.is-success/-warning/-danger .ds-notification-icon`，信息类走默认 `--color-primary-solid`），与 `message` 的 `.msg.is-*` 一一对应。
- **不改：** 通知自身的位置、宽度、阴影、关闭按钮、4.5s 时长与 key 替换逻辑；`message` 侧一行未动。
- **影响：** `ds/notification.tsx` 多一个 `StatusIcon` 依赖、少一个 `Icon` 依赖（关闭按钮仍用 `<Icon name="x">`）；`pages.css` 的 `.ds-notification-icon` 改盒子口径；通知页文案补一句「图标与全局提示是同一套语义图形」与一条注意事项。

## D-116 菜单选中态的图标与文字同色：靠「顺序 + 同权重」压过展开态规则

- **日期：** 2026-11-26
- **背景：** 用户指出左侧边栏「含选中子项」的一级目录，文字是 9 阶主题色，图标却是深灰。
- **根因：** `.ds-menu-item.is-group-active .ds-menu-icon`（0,3,0）被 `.ds-menu-item.is-l1.is-expanded .ds-menu-icon`（0,4,0）压过 —— 而「含选中子项的分组」必然同时是展开态，于是这条为展开态准备的 `text-1` 永远赢。二级目录的选中态则压根没有图标规则（`.ds-menu-item.is-active` 只改文字），图标停在默认 `text-3`。
- **决定：** 新增一条合并规则，放在 `.is-l1:hover` / `.is-l1.is-expanded` **之后**：
  ```css
  .ds-menu-item.is-active .ds-menu-icon,
  .ds-menu-item.is-l1.is-active .ds-menu-icon,
  .ds-menu-item.is-l1.is-group-active .ds-menu-icon { color: inherit; }
  ```
  三条选择器都带 `.is-l1`（0,4,0），与悬停态 `.is-l1:hover .ds-menu-icon`、展开态 `.is-l1.is-expanded .ds-menu-icon` 同权重；同权重时后写的生效，所以不必加 `!important` 或抬到 0,5,0。用 `inherit` 而不是写死 `--color-primary-solid`：图标永远等于文字色，将来选中文字换成 10 阶或换主题，图标自动跟随。
- **补做（同日）：** 第一版只写了 `.is-active`（0,3,0）+ `.is-l1.is-group-active`（0,4,0），漏了「**选中的一级叶子节点悬停**」——那种节点只命中 `.is-active`（0,3,0），被 `.is-l1:hover .ds-menu-icon`（0,4,0，给 `text-2` 灰）压过，用户看到「文字蓝、图标灰」。补上 `.ds-menu-item.is-l1.is-active .ds-menu-icon` 后，悬停中的选中项也是 9 阶。
- **覆盖：** 二级选中、一级选中（叶子 / 含选中子项 / 悬停中）、横排菜单选中（`.is-horizontal .is-l1.is-active` 也命中 `.is-active` 分支）四处；三套后台侧栏都复用同一个 `Menu`（D-109），因此一并生效。
- **不改：** 未选中项保持「图标比文字淡一档」（图标 `text-3` / 文字 `text-2`）；展开但无选中仍是 `text-1`；徽标与展开箭头的既有规则不动。
- **影响：** `pages.css` 一处新增规则；菜单页「目录图标」一行的选中说明补上二级目录。
- **追加（同日，用户改口径）：** 要求「已选目录不再有悬停样式，保持已选样式不变」。于是删掉 `.is-active:hover { background: var(--color-primary-bg) }`（唯一让选中底色变深一档的规则），改为三条冻结规则：`.is-active:hover` 保持 `primary-bg-subtle`、`.is-l1.is-group-active:hover` 保持 `transparent`（含选中子项的分组悬停不冒灰底）、`.ds-menu.is-horizontal .is-l1.is-active:hover` 保持 `transparent`。未选中项仍保留 `fill-1` 悬停反馈。同时删掉 Menu 组件化前遗留的死规则 `.sider-demo-item.is-l2.is-active:hover`（该前缀已无 JSX 输出，但口径会误导）。

## D-117 章节标题改为「短语式」：去掉「基础用法 · 」「案例 · 」前缀，单条不超 6 字

- **日期：** 2026-11-26
- **背景：** 用户指出「本页目录」条目普遍换行成两行，二级标题也过长。截图为文字排版页：`基础用法 · 标题档位`、`基础用法 · 正文、说明与语义色`、`案例 · 省略与多行截断`。
- **根因：** 「本页目录」的条目**直接来自 `h2.section-title` 的 textContent**（`PageAnchor` 扫描 `.page-anchor-item`），目录栏宽只有 148px 左右，一行最多放下 6 个字；标题写长，目录必然折行，同一信息被迫读两遍。
- **决定：** 章节标题改「短语式」，三条硬口径：
  1. **不写分类前缀**：`基础用法 · X` / `案例 · X` / `业务场景 · X` / `交互演示 · X` 一律去掉前缀，只留 `X`。分类信息由「说明首段」承载，标题只承担「这一段叫什么」。
  2. **`X` 本身压到 6 个字以内**，多用名词短语（`标题档位`、`卡片等高`、`驳回重提`），不用「怎么选 / 怎么填 / 和别的字段一起用」这类口语化长句。
  3. **同类小节收敛成同一个词**：全站 60+ 处「使用注意事项」→ `注意事项`；「颜色变量对照」「颜色与边框变量对照」「分割线颜色变量」→ `颜色变量`；「与 X、Y、Z 的分工」→ `控件分工`。
- **不做：** 不改 `h1`（组件名本身很短）、不改 `section-desc` 正文（那里才是解释细节的地方）、不改左侧目录的 `label + en`（那是 Arco 对齐后的命名）。也不给目录栏加宽 —— 加宽治的是目录，治不了标题。
- **自查脚本口径：** 改完扫全仓 `section-title">([^<]+)<`，断言①不再出现上述分类前缀，②每条 ≤ 6 个非空格字符，③同页内标题不重复（本次扫出 `SizeVariablesPage` 两个「行高」，把表格那一节改成「表格行高」）。
- **影响：** 75 个页面文件、214 处替换；`SectionTitle` 无代码改动，纯文案。`PageAnchor` 的锚点 id 是 `section-N` 索引式，改标题不影响任何已发布的 `#/...` 链接。

## D-118 树的叶子行不再无条件留箭头位：只有「同层有可展开兄弟」或「父行占了箭头位」才留

- **日期：** 2026-11-26
- **背景：** 用户指出「分组目录」演示里页面项左侧有一大块留白（红框处）。
- **根因：** 叶子行一直渲染一个 `visibility: hidden` 的 16px 箭头占位，加上行内 `gap: 6px`，每行左边固定空出 22px。这个占位的本意是「和同层可展开的兄弟对齐」，但在「分组头 + 页面项」这种两层结构里，同层全是叶子，占位纯属死白。分量：`分组目录` 的页面项图标原本落在行左边缘 30px 处（行内边距 8 + 箭头 16 + 间距 6）。
- **决定：** 叶子行的箭头位改成条件渲染，判定分两级：
  - **本层**：`reserveToggle = 同层是否有非分组且带子节点的行`。全是叶子 → 不渲染箭头，图标直接从 8px 内边距起排。
  - **向下传递**：`子层 reserveToggle = 父行是否渲染了箭头 || 子层自己是否有可展开行`。父行占了箭头位，子层必须跟着留，否则子行文字会顶到父行文字左边的同一竖直线上（实测会只差 1px，层级彻底看不出来）。
- **不选的做法：** 全局去掉叶子占位 —— `三层结构` 与 `复选框树` 里叶子会与父行文字对齐，层级消失；也否掉了「整棵树统一加宽缩进」—— 缩进量本身没问题，废的是那段占位。
- **口径补充：** 分组头（`is-group`）本来就不渲染箭头、也没有子行箭头位（它用 `folder` 图标占位），所以它的子层天然 `reserveToggle = false`，正好是想要的效果。
- **影响：** `ds/display.tsx` 的 `Tree` 增加一个 `reserveToggle` 参数（内部实现，不对外暴露）；`分组目录` 页面项图标从 30px 前移到 8px（相对行左），与分组头图标形成 23px 的层级缩进；`三层结构`、`复选框树`、`节点状态` 三个演示的缩进与对齐经实测未变（父行箭头 16px、子层 23px 阶梯）。`TreePage` 注意事项补一条口径。
- **验证：** `tsc --noEmit` 通过；浏览器实测 `三层结构` 标签左边缘 344 / 367 / 388（三级 23/21px 阶梯，叶子仍留位）、`分组目录` 分组图标 322 → 页面项图标 345（23px 缩进，无 22px 死白）、`复选框树` 复选框 344 / 367（同前）。

## D-119 数据工作台指标卡：一行 6 张 + 原型插画图标 + 页头背景插画

- **日期：** 2026-11-26
- **背景：** 用户指出新数据底座工作台的 6 个指标卡排成 3×2，而原型（`旧版后台界面`，即 `legacy.html` 的 `src/数据底座/pages/DataWorkbenchPage.tsx`）是一行 6 张，且每张卡右侧有彩色插画图标、页头右上角有背景插画。要求只对齐「布局、图标、插画」三件事，其余不动。
- **决定：**
  - **只给工作台加 6 列**：`dp-stat-grid` 基础仍是 3 列（数据质量页复用同一类名，改了会连带把它从 3 列挤成 6 列），6 列挂在 `.dp-workbench .dp-stat-grid` 下。响应式同原型：≥1280 六列、900–1279 三列、≤900 两列。
  - **数值字号随列数收小**：36px（`font-size-display-1`）在 180px 宽的卡里必然溢出，按原型取 24px（`font-size-title-3`），并加 `tabular-nums` + 单行省略兜底。同样只作用于 `.dp-workbench`。
  - **图标复用原型素材**：`src/assets/data-workbench/icon-*.svg`（6 个 48×48 彩底图标）与 `workbench-hero.png` 直接引用，不改成 `<Icon>` —— 它们是设计稿专属插图（多色填充、带品牌底色），按红线「设计稿专属插图放 `assets/`，不入图标库」处理。`vite` 的 `assetsInlineLimit` 是 512KB，hero 306KB 会被内联进单文件，`file://` 下不丢图。
  - **卡内结构**：`.dp-stat-head`（标签 + 图标，`space-between`）→ 数值 → 说明；图标用 `margin: -8px -4px -8px 0` 吃掉 40px 盒子的空白，卡片高度不被图标撑大。
  - **页头插画**：`.dp-workbench{position:relative;isolation:isolate}` + `.dp-workbench-hero` 绝对定位在右上角（`top:-24px; right:24px; width:min(40%,1180px)`），`mask-image` 向左淡出，暗色主题 0.55 不透明度；`.dp-workbench > :not(.dp-workbench-hero)` 统一抬到 `z-index:1`，卡片压在插画之上。≤900 隐藏插画。
- **顺手修（既有缺陷）：** `.dp-stat-help` 是 `position:absolute`，但父级 `.ds-tip` 是 `relative` 且高度 0，导致「?」渲染到卡片**外面**（实测卡底 409、图标 420）。加了右上角插画后该角落被占，改为锚在卡片右下角（`.dp-stat > .ds-tip{position:static}` + `bottom/right:12px`），并给 `.dp-stat-sub` 留 18px 右内边距。
- **影响：** `WorkbenchPage.tsx` 引入 6 个图标 + 1 张插画、新增 `dp-workbench` / `dp-workbench-hero` / `dp-stat-head` / `dp-stat-icon` 四个类；`dataPlatform.css` 统计卡段重写（3 列基础 + 工作台 6 列覆盖）与响应式段调整。数据质量页、其余 7 个页面零改动。
- **验证：** `tsc --noEmit` 通过；dev 与单文件 `file://` 两种环境实测 6 列 / 6 张 / 6 图标 / 插画内联 / 无横向溢出 / `pageerror` 0；亮暗两主题、1440–700 六档宽度断点逐个量过；数据质量页仍是 3 列 36px。

## D-120 选择器选项单行省略 + 悬停气泡：气泡必须挂 body，因为面板自己会裁

- **日期：** 2026-11-26
- **背景：** 数据底座 / 低代码里的筛选器选项文案长（`产研团队负责人 · 产研团队`），之前靠自动换行，32px 的行被撑成两行，整列高度参差、扫读困难。要求改成「单行 + 省略 + 悬停气泡看全文」。
- **决定：**
  - **选项文字单行省略**：新增 `.sel-option-label{flex:1 1 auto;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}`；勾选图标 `flex:0 0 auto` 不被压缩。行高因此恒为 32px。
  - **气泡只给「真被省略」的选项**：`labelEl.scrollWidth > labelEl.clientWidth` 才出气泡。没省略就没有信息增量，气泡只会挡视线 —— 这也是判断「要不要省略」的唯一准确口径（不能用字数猜，字体与宽度都会变）。
  - **气泡挂 `document.body`（portal + `position: fixed`）**：下拉面板自身为了滚动带 `overflow-y: auto`，按规范 `overflow` 另一轴会一起变成 `auto`，行内绝对定位的气泡会被面板裁掉。所以不复用 `.ds-tip`，另立 `.sel-option-tip`，`z-index: 1300`（面板 1200）。
  - **宽度先猜后夹**：气泡宽度由内容决定，挂载前算不出来。故先用 `max-width: 320px` 渲染，再在 `useLayoutEffect` 里量一次真实宽度、直接把 `style.left` 夹进视口（改 DOM 不触发重渲染，避免抖动）。首版用「最大宽度」预先夹会算偏：实测气泡被推到标签左侧 115px。
  - **跟随规则**：行在视口上方 96px 以上就往上弹（`translateY(-100%)`），否则往下弹；`scroll` / `resize` 时直接收掉气泡，等下次悬停重算 —— 面板重排后旧坐标一定失效。
- **影响：** `components/Select.tsx`（`sel-option-label` 类、`showOptionTip`、`tipRef` + 夹边界 effect、气泡 portal）；`styles/pages.css`（`.sel-option-label`、`.sel-option-tip`、入场动画）。三套单文件（规范站 / 低代码 / 数据底座）共用同一份 `pages.css`，一次改动三处生效，无需改页面代码。
- **核查（用户要求只核新平台，旧平台不碰）：** 数据底座 `#/iam/users` 岗位筛选（真实长数据）、低代码 `#/design/api` 调试弹窗「固定部署」（真实长数据）+ 触发器收窄到 200px 制造省略。两处实测：行高 32、截断判定为真、气泡显示全文、气泡右边缘超出面板仍完整可见、与标签左边缘对齐、距行 8px、在视口内。
- **未做：** 规范站选择器页没有加长文案的演示段（本轮用户只要求改组件 + 核查两个平台）；需要时可并入既有「下拉面板与交互」一节，不新开平行章节。

## D-122 规范页文案收口：副标题一句话 ≤30 字，可见文案不出现实现标识

- **日期：** 2026-11-27
- **背景：** 用户指出规范站副标题过长、在讲代码（例如图标页概述里的「颜色跟随 currentColor」），并且出现「图标方案 / 中台通用图标」这种与内容无关的块；分类页签还折成两行。
- **决定：**
  1. **副标题**统一为「一句话 ≤ 30 字」，句式 =「这是什么 + 什么场景用」，不复述标题、不写实现、不用破折号长句。全站 78 个页面 + 图标页已全部改完。
  2. **可见文案里的实现标识一律清掉**（`currentColor`、`viewBox`、`stroke-width`、`font-size-body`、`radius-md`、`shadow-hover`、`--color-*`、`var(--…)`、`size="md"`、`variant="text"`、`is-active`、`aria-*`、`IntersectionObserver`、`setInterval`、`role="separator"` 等），改写为设计语汇（「主题色 9 阶」「正文字号」「中圆角」「二级阴影」「辅助文字色」…）；整句只为讲实现时直接删除。
  3. **例外（保留）**：颜色 / 功能色 / 边框与圆角 / 字体 / 尺寸 / 阴影 / 层级动效这几页的**变量名与色值表格**是页面内容本身，按要求保留；只清理表格外「口播式」的代码措辞。
  4. 图标页删掉「图标方案 / 中台通用图标」徽标块及其样式；概述不再写「24×24 网格、2px 描边、圆角端点」。
  5. **分类页签单行**：`.tabs.icon-library-tabs` 覆盖 `.tabs` 的 `flex-wrap: wrap`（必须带 `.tabs` 抬权重，同权重时 `.tabs` 会赢），隐藏滚动条；切页签时按 `scrollLeft` 只横向滚动，把目标页签连同相邻页签一起带进可视区（不整段 `scrollIntoView`，否则会连带滚动外层页面）。
- **不改：** 组件结构、类名、props、任何数值规格（40px / 260ms 等）、变量表数据。
- **影响：** `src/pages/*.tsx` 共 79 个文件的可见文案；`src/styles/icons.css`（删 `.icon-library-source*`、页签改单行）；`src/pages/IconPage.tsx`（删徽标块 + 页签滚动）。

## D-123 页签指示条统一按内容坐标量测；可横滚的页签条滚动时蓝条直接落位

- **日期：** 2026-11-27
- **背景：** 图标页分类页签改成单行横向滚动后，蓝条在切换时会「卡一下再追」甚至短暂错位。
- **根因（两个，都要修）：**
  1. **指示条有两个写入方，坐标系还不一样。** `utils/tabsIndicator.ts` 写的是 `activeRect.left - groupRect.left`（视口差值），`IconPage` 里另写了一份 `offsetLeft`（内容坐标）。容器一旦能横向滚动，两者恒差一个 `scrollLeft`，互相覆盖就会看到蓝条跳。
  2. **蓝条位移（260ms `transform`）与页签条的 `scrollTo({behavior:'smooth'})`（约 300ms）是两条曲线**，同时跑时蓝条像被拖着走。
- **决定：**
  1. **量测口径改为内容坐标**：`x = activeRect.left - groupRect.left + group.scrollLeft - group.clientLeft`（`y` 同理加 `scrollTop`）。不滚动的页签组 `scrollLeft` 恒为 0，行为不变；可滚动的组才真正对齐。
  2. **只保留一个写入方**：页面不要再自己写 `--tabs-indicator-*`，统一交给 `tabsIndicator`。
  3. **需要横滚时蓝条直接落位**：切页签时若目标不在可视区，先给页签条加 `is-indicator-snap`（该状态下 `::before` 只保留 `opacity` 过渡），320ms 后移除；两个页签都完整可见时才用默认 0.26s 滑动。
  4. **`is-indicator-jump` 加定时器兜底**：窗口被遮挡时 `requestAnimationFrame` 会暂停，残留的 jump 类会把后续切换的过渡一起关掉（表现为「动效完全不动」），补一个 120ms 的 `setTimeout` 确保移除。
- **页签条视觉口径：** 蓝条 2px / 圆角 1px（沿用 `.tabs::before` 默认值）；页签条左右**不外扩也不内缩**，与上下模块内容区左右对齐，灰线只跟内容宽度。
- **影响：** `src/utils/tabsIndicator.ts`（量测坐标 + jump 兜底）、`src/pages/IconPage.tsx`（`revealTab` 取代重复写入 + 横向滚动）、`src/styles/icons.css`（去负外边距、去 3px 覆盖、加 `.is-indicator-snap`）。

## D-124 日期 / 时间类四件套补齐规范页；区间与时刻各做一个控件，不给 DatePicker 加 range 模式

- **日期：** 2026-11-27
- **背景：** `DatePicker` / `TimeRangePicker` 组件早已存在且被表单页、弹窗页共 10 处使用，但**没有规范页、没有路由、没有目录项**；`TimePickerPage` 的「控件分工」里还点名了「日期选择」「时间段选择」两种没有页面的控件。按 Arco 导出清单比对时漏了「有没有规范页」这一环，属于规格漏洞。
- **决定（页面）：** 新增四页 —— 日期选择 `/components/date-picker`、日期区间 `/components/date-range-picker`、日期时间 `/components/date-time-picker`、时间段 `/components/time-range-picker`，目录统一排在「数据输入 → 日期选择 / 日期区间 / 日期时间 / 时间选择 / 时间段」。每页沿用规范站固定结构：说明 → 效果展示 → 案例 → 控件分工 → 注意事项。
- **决定（组件拆分，三条）：**
  1. **区间不复用 `DatePicker` 加 `range` 模式**，单独做 `DateRangePicker`。两者状态机不同：单选点一天即回填收起，区间要点两次、要判方向、要「确定」才提交；塞进一个组件会让 `onChange` 的语义在两种模式下不一致（回填时机不同），调用方要额外判断模式。
  2. **`DateTimePicker` 单独做，不用「日期 + 时间」两个字段拼。** 拼出来的写法无法保证两半同源（一半改了另一半没改就出现「今天 08:00」配「昨天 18:00」这种脏值），也没有统一的 `disabledDate` 边界。
  3. **`TimeRangePicker` 与 `DateTimePicker` 并存**：前者只取钟点（`HH:mm`，同一天内），后者取「某天 + 某钟点」（`YYYY-MM-DD HH:mm`）。跨天的「一段」不要用两个 `DateTimePicker` 硬拼，用 `DateRangePicker`。
- **决定（能力补齐）：**
  - `DatePicker` 新增 `disabledDate`（`is-disabled` + 原生 `disabled` + aria 说明）与 `presets`；预设值类型写成 `string | (() => string)`，**函数形式用于「今天 / 本周一 / 本月一 / 昨天」这类相对日期** —— 写死成某年某月，页面隔天打开就错了。
  - `DateRangePicker` / `DateTimePicker` 同样支持 `disabledDate` 与预设；`DateTimePicker.minuteStep` 默认 5。
  - `TimeRangePicker` 原本把 48 个时段与 4 组预设写成模块常量，本轮改为 `step`（默认 30，槽位数 = 1440/step，15 分钟档即 96 个）与 `presets`，并补 `disabled`；顺带修了一个既有缺陷：`value={{start:'',end:''}}` 时触发器显示 `" - "`，现在空串按「未选」处理并回落占位文案。
- **日历网格固定 42 格**（`buildMonthCells`）：无论是 28 天的 2 月还是 31 天的月份，面板高度都不变；否则翻月时面板会跳一下。
- **区间交互口径：** 起点晚于终点时**自动对调**，不弹错（点错方向是常态）；区间已完整时再点任意一天视为**重新开始新区间**，不是把终点挪过去；未选满时「确定」禁用。
- **影响：** 新增 `src/components/dateShared.ts`、`DateRangePicker.tsx`、`DateTimePicker.tsx` 与 4 个规范页；重写 `src/components/DatePicker.tsx`；`TimeRangePicker.tsx` 加 `step` / `presets` / `disabled` 并修空值显示；`ds/index.ts` 补导出；`styles/pages.css` 新增 `.dp-presets` / `.dp-day.is-in-range` 系列 / `.dtp-*`；`App.tsx` 四条路由；`AppLayout.tsx` 五个目录项（顶栏搜索自动跟随）。

## D-125 图表模块：一个大组件 + 九种 type、亮暗双色板、VChart 收口在 charts/

- **日期：** 2026-11-27
- **背景：** 低代码平台大屏的 8 种图表（`bar / line / area / stacked / pie / donut / scatter / map`）规格就地写死在 `src/低代码平台界面/screen/ScreenChart.tsx`，主题派生在 `screen/vchart.ts`，与设计器代码耦合；中台规范站没有任何图表页，也没有可复用组件。大屏想换视觉只能改设计器代码。
- **盘点结论（本轮事实依据）：** 大屏组件库 39 项，其中真正走图表引擎的只有 8 种；`map` 是自绘 SVG + 需真实获权 GeoJSON，与图表不是一套机制，本轮不做。
- **决定（范围）：** 做 9 种图 —— 大屏现有 7 种（不含地图）+ 补 `gauge`（对应大屏「进度仪表」）与 `radar`。6 个规范页：图表总览 / 柱形图（含堆叠、横向）/ 折线图（含面积、平滑）/ 饼图（含环形）/ 散点图 / 仪表盘与雷达。漏斗、热力、词云留待后续按需补。
- **决定（组件形态）：** **一个大组件 `Chart` + `type` 参数，而不是九个独立组件。** 理由：`type` 取值与 `ScreenVisualType` 一一对应，下一轮大屏把 `ScreenChart` 换成 `<Chart>` 是纯替换；九个组件会让大屏侧多一层 `switch` 分发，且 props 会各写一遍。
- **决定（亮暗）：** 亮色板取中台语义色（主题色 + 成功 / 警告 / 危险 9 阶 + 4 个扩展色），暗色板直接取大屏「深蓝科技」12 色板 —— 规范站看到的暗色就是大屏真实长相。两套都 12 位，同一字段在两种底上保持同一序位。
- **决定（页面内的亮暗切换）：** 用**页面级「亮色 / 暗色」分段**，通过 context 下发给每个演示块，而不是跟随全站右上角主题。若跟随全站主题，在全站亮色时就看不到大屏暗底效果，而「暗底读不读得清」正是图表模块要回答的问题。暗色预览底的色板用 `.is-chart-dark-surface` 作用域覆盖，不污染全站语义变量。
- **色值归属：** 只在 `src/data/colors.ts`（`chartPalette` / `chartPaletteDark`）与 `global.css`（`--color-chart-1..12` 三块）里定义，`charts/token.ts` 只做「按主题取哪一组」的映射。
- **两条踩出来的硬约束（已写进 ARCHITECTURE）：**
  1. **尺寸必须交给 `autoFit`，不能在 spec 里写死 `width` / `height`。** 写死之后图例不被算进布局，会和坐标轴文字叠在同一行（实测图例压在「三环」上）。
  2. **必须向 VChart 注册主题。** 不注册时引擎退回内置亮色主题，`hoverBackgroundColor`（#f1f2f5）在深色画布上会盖成一团灰斑，看上去像柱子变色；轴 / 图例 / tooltip 的默认值也全是亮色口径。
- **顺带修的一致性问题：** 柱形「标了读数就省掉数值轴」原先只写在页面文案里、spec 没实现，现在 `label` 为真时会关掉数值轴的刻度与网格。
- **本轮不改低代码平台**（大屏切换成新组件是下一轮，等界面确认后做）。
- **影响：** 新增 `src/components/charts/`（token / spec / theme / ChartHost / Chart / ChartDemo / index）、`src/styles/charts.css`、`src/pages/charts` 下 6 页（实际落在 `src/pages/ChartOverviewPage.tsx` 等 6 个文件）；`src/data/colors.ts` 加两套色板；`global.css` 加 `--color-chart-*` 与图表容器变量；`ds/index.ts` 导出 `Chart`；`App.tsx` 6 条路由；`AppLayout.tsx` 新增顶层导航组「图表」。**规范站单文件因此引入 VChart，体积约 +0.8MB。**

## D-124 柱形图柱宽固定、单系列同色渐变；多系列并排必须把系列写进分类轴字段

- **日期：** 2026-11-27
- **背景：** 柱形图页两种柱形都被引擎撑满整个带宽（竖向 ~43px、横向 ~37px），柱子太宽读者会靠面积估数；单系列纯色块看着死板；另外「并排 · 小型车与大型车」实际按堆叠渲染，和下面「堆叠」那格一模一样。
- **决定：**
  1. **柱宽用固定 `barWidth`**：竖向 22 / 横向 16 / 并排 12 / 堆叠 26。band 轴上 `_getBarWidth` 默认返回整段带宽，`barWidth` 才会覆盖它。
  2. **`barMaxWidth` 在本版本不生效**（实测 `barMaxWidth: 12` 柱子仍是 31px），只调上限不改观感，别再用它做收窄。
  3. **单系列柱形加同色系渐变**（顶端混 24% 白 → 底端主题色 9 阶）。不做「每根一个颜色」：本页语义是比大小，颜色一旦按分类变化就成了身份编码，读者会去找颜色规律。canvas 只吃色值，用 `mixWhite()` 手工混白，不能用 `color-mix`。
  4. **图例态 `padding.top` 由 36 降到 8**：图例本来就排在卡片标题下方，额外垫 36px 会在标题与图例之间空出一条带。图例只在需要时占位，不要再手工把它的高度写进 padding。
  5. **多系列并排必须写 `xField: ['label', 'series']`（横向时为 `yField`）+ `stack: false` + `barGapInGroup`**。VChart 2.2.2 的 `getGroupFields()` 只返回分类轴字段，只给 `seriesField` 时 `_groups` 深度为 1：不给 `stack` 会**默认堆叠**，显式 `stack: false` 则多根柱子叠在同一个中心点。
- **影响：** `src/components/charts/spec.ts`。柱形图页 5 个演示块；折线 / 面积 / 散点不受影响（它们不进入 bar 分支）。

## D-125 后台风格 06「监管运营台」：深色顶栏 + 深色侧栏，新增品牌深蓝导航令牌

- **日期：** 2026-11-27
- **背景：** 用户提供了参考后台（深蓝顶栏 + 深蓝左侧目录），要求按该版式补一套中台风格。已有 5 套风格里最深的一层只到 `--color-bg-deep`（近黑 `#1E1F24`），做不出参考图的品牌蓝调。
- **决定：**
  1. **新增两个语义令牌**（都属「固定深色表面」，两套主题下不重映射，与 `--color-bg-deep` 同口径）：
     - `--color-nav-bg: #1C4C9C` —— 品牌深蓝顶栏
     - `--color-nav-bg-deep: #163A6E` —— 品牌深蓝侧栏，浅一阶
     两档靠明度差区分「导航」与「目录」，不再额外画分隔线。取值按参考图取样（顶栏 ≈ `#1B4D9E`、侧栏 ≈ `#173A6B`）。
  2. **令牌只进 `global.css`**，与既有 `--color-bg-deep` 一致（它同样只在 global.css 定义，不进 `data/colors.ts`）；同时补进「颜色变量」页的明暗映射表，保证规范站能查到。
  3. **风格文件 `OpsConsole.tsx` + `ops-` 前缀**：顶栏 56px（品牌 + 平台名 + 版本说明 / 更新通告 / 监管主体切换 / 消息 / 账号）、侧栏 224px（概览 · 协同办理 · 安全管理三组，选中项为主题色实色块 + 白字白图标，底部建筑剪影 + 品牌标语）、内容区筛选行 + 6 张指标卡 + 三行图表。
  4. 深色底上的文字、悬停、分隔全部复用 `--color-on-solid-text` / `--color-on-solid-fill`，不在深色导航里另配一套白系色阶。
  5. **选中项取主题色实色块 + 白字白图标**（`--color-primary-solid` / `--color-white`），与参考图一致：参考图选中行取样为亮蓝 `#117CFB`～`#2081FE`，本系统用主题色 9 阶 `#1966FF` 承载同一语义，不为预览另造一个蓝色。深色目录里只留这一块亮色指路，未选中项不加底色。
- **影响：** `src/styles/global.css`（新令牌）、`src/styles/admin-preview.css`（`ops-` 样式块）、`src/components/adminPreviews/OpsConsole.tsx`（新建）、`src/pages/AdminStylesPage.tsx`（登记第 6 套）、`src/pages/ColorVariablesPage.tsx`（映射表补 2 行）。

## D-126 流程画布卡片口径：色头卡 + 通栏终端 + 分支卡，几何容器内的图标取偶数尺寸

- **日期：** 2026-11-30
- **背景：** 用户拿「请假申请」流程设计稿要求改造低代码平台流程配置画布。原画布是「浅灰卡 + 左侧色条 + 单行文字」，看不出节点性质；参考稿是「上段上色、下段白底」的两段式卡片，分支另有独立抬头卡。
- **决定：**
  1. **节点一律「色头 + 白身」**：`.st-flow-node-top` 32px 上色（图标 + 名称 + 待完善标记 + 右侧类型标签），`.st-flow-node-body` 白底放办理人 / 分支条数。颜色只由 `--node-accent` 一个变量驱动，新增节点类型只补一条色映射，不改结构。
  2. **发起 / 结束单独一套「通栏条」**（`.st-flow-terminal`），不用节点卡：它们没有办理人、没有类型标签，硬套卡片会多出一行空白。通栏宽度与画布列同宽，视觉上把流程「夹」起来。
  3. **分支卡与节点卡同构**：`.st-flow-branch-top`（判断条件 / 并行分支 + 优先 N / 默认徽标）+ `.st-flow-branch-body`（条件摘要）。徽标只承载「优先 1/2/默认」三种语义，不新增状态色。
  4. **分支容器 `.st-flow-split` 用虚线圆角框**包住所有分支，容器本身不做滚动。列容器统一 `width: max-content; min-width: 100%` —— 只要一处用 `align-items: center` 的普通列，子项超宽就会「左侧溢出且滚不到」。
  5. **几何容器（圆 / 方）内放图标时，容器与图标尺寸都取偶数**。`22px` 圆钮（border-box，内容盒 20）+ `12px` 图标 → 四边各 4px 整数余量；奇数图标（13）会得到 3.5px 半像素余量，抗锯齿后视觉偏心。另给 `button > svg` 加 `display: block`，避免行内基线再叠一层偏移。
  6. **样式改动按 ASCII 锚点整段切片替换**：`studio.css` 里中文注释已乱码且文件是 CRLF，`edit` 的精确匹配必然失败；统一用 Node 脚本以 `.st-flow-tree {` / `.st-flow-config {` 这类锚点定位整段替换，避免编码损坏。
- **影响：** `src/低代码平台界面/pages/design/FlowCanvas.tsx`（重写）、`src/低代码平台界面/styles/studio.css`（`st-flow-*` 段）。

## D-127 强调文字统一取主题 9 阶，暗色下沉到平台级变量回落

**背景**：同一屏里出现两种蓝 —— 中台页签（`--color-primary-solid` #1966FF）旁边，低代码平台自己的「选中 / 悬停」文字用的是 `--color-primary-text`（#0E44C0）。用户连续几轮指出「不要给文字随手定义别的色阶」。

**决定**：
1. 选中态 / 悬停态 / 当前项 / 链接 / 强调数字的文字与图标，亮色下一律取 `--color-primary-solid`（9 阶）。
2. 暗色下 9 阶 #1966FF 落在深底上太暗，统一回落 `--color-primary-text`（暗色里是 #79A4FF）。回落写在**平台级变量**里，不在每个选择器里各写一遍：
   - `--st-accent-text`（低代码平台，studio.css）—— 定义在 `:root` / `:root[data-theme='dark']`。**不能挂在 `.st-shell` 上**：`ds` 的 `Modal` 走 `createPortal` 落到 `body > .ds-overlay-layer`，在 `.st-shell` 之外，挂在壳上会解析不到变量、颜色直接失效。
   - `--sc-accent-text`（大屏设计器，screen.css）—— 定义在 `.sc-studio` / `:root[data-theme='dark'] .sc-studio`，`.sc-*` 全在该子树内。
3. 边框不跟着加深：仍用 `--color-primary-border`（中台 `.ds-table-page:hover` 就是「描边 6 阶 + 文字 9 阶」）。
4. **例外**：带浅蓝底（`--color-primary-*-subtle`）的色块内文字沿用 `--color-primary-text` 保对比，与中台 `.tag-light` 同口径。

**代价**：`--color-primary-text` 在低代码平台里只剩「暗色回落值」这一种用途，`grep 'color: var(--color-primary-text)'` 命中即说明有人又在写别的色阶。

## D-128 属性面板统一 360px；胶囊分段「居中 + 四字按五字宽」的做法

**背景**：大屏设计器与表单设计器是两轮做的，右栏一个 285（网格写死、不可拖）、一个 392（可拖 290–520）；两边顶部胶囊又是「按内容宽、左对齐」。用户对比后发现「胶囊不一样、面板宽度差很多」。

**决定**：
1. **两个属性面板同宽 360px**：表单 `useState(360)`（仍可拖 290–520）；大屏右栏由 `--sc-inspector-w` 驱动，默认 360，并**补上同款拖拽手柄**（8px 命中区压在「画布 | 右栏」接缝上，悬停 / 聚焦显 6 阶主题描边）。
2. **胶囊分段统一为「整体居中 + 四字按五字宽」**：不铺满栏宽，用 `display: inline-grid` + `grid-auto-flow: column` + `grid-auto-columns: 1fr` + `width: fit-content`。`1fr` 在「宽度由内容决定」的网格里会把每列拉成**最宽那列的最大内容宽**，正好等于「四字按五字宽」；再用 `margin: 0 auto` 居中。flex 做不到这点 —— `flex: 1 1 auto` 在 `width: fit-content` 容器里没有剩余空间可分，两档仍各按内容。
3. **拖拽上限跟着窗口让位**：大屏网格的画布列有 `minmax(320px, 1fr)` 硬下限，弹窗又是 `overflow: hidden`，窗口窄时放到 520 会把右栏顶出去被裁（实测 1024 视口裁掉 184px）。因此 `clampInspector()` 把上限压到 `可用宽度 - 248 - 320`，并用 `ResizeObserver` 监听工作区、窗口 `resize` 时收回。1024 视口下默认 360 放不下 → 自动变 336。

**代价 / 注意**：`PALETTE_WIDTH = 248`、`STAGE_MIN_WIDTH = 320` 是 JS 里对网格常量的镜像，改 `screen.css` 的 `grid-template-columns` 时必须同步，否则夹取会算错。

## D-127 Vue 版组件库（packages/ds-vue + vue/ 演示站）

- **日期：** 2026-12-01
- **背景：** 业务端前端是 Vue 3 + Element Plus（`form-engine-ui`），规范站是 React。要让业务端用上同一套中台规范，需要一套 Vue 版组件。
- **决定（用户拍板的四条）：**
  1. **纯 Vue 自研，不基于 Element Plus 二次封装。** 业务端已有 EP，但 EP 的 DOM 层级与我们 `.ds-*` 类名不一致，1:1 要覆写大量样式，且以后改规范要改两处。Vue 版直接输出与 React 版**同名类名 + 同一套语义变量**的 DOM 结构，视觉零漂移。
  2. **样式只有一份来源。** `scripts/build-vue-css.mjs` 从 `global.css` 抽 `:root` / 暗色映射，从 `pages.css` 按「选择器里的类名全部属于组件前缀」抽组件规则，生成 `packages/ds-vue/styles/ds-vue.css`（192 KB）。同一脚本再输出演示站用的两份：`vue/src/styles/site.css`（global.css 外壳段）、`vue/src/styles/pages.css`（pages.css 里非组件的页面级规则）。**改规范只改 React 侧源文件 + 重跑脚本。**
  3. **Vue 侧 API 差异只保留一处：** React 用 `column.render(row)` 返回节点，Vue 用同名作用域插槽 `#cell-<key>="{ row, index, value }"`；受控值统一 `v-model`（`modelValue` + `update:modelValue`）。其余 props 名称、默认值、键盘行为与 React 版逐条对齐。
  4. **框架无关的工具直接复用**：`tabsIndicator.ts`（页签滑块量测）与 `scrollEdges.ts`（表格固定列投影）是纯 DOM，原样拷进包里，不重写。
- **工程形态（both）：** `packages/ds-vue` 是标准包（`exports` 指向 `src/index.ts` + `styles`），业务端可 `pnpm add file:...` 或发布后用；`vue/` 是同仓库的演示站（Vite + Vue 3.4 + TS，端口 5180），通过 alias 直接吃包的源码，改一处热更。根目录加了 `pnpm-workspace.yaml` 只为让 pnpm 认得包结构，本仓库自身仍用 npm 开发。
- **踩过的坑：**
  - `@visactor/vue-vchart` 在 npm 上**不存在**（官方只发 core 包）。图表改为直接包 `@visactor/vchart`：`new VChart(spec, { dom, autoFit: true })` + `ResizeObserver` 调 `resize()`，spec 复用同一份 `charts/spec.ts`。
  - vite alias 顺序敏感：`@ds-vue/styles` 必须排在 `@ds-vue` 之前，否则被前缀规则吃掉。
  - 包在 `packages/` 下，模块解析找不到 `vue`：演示站 `tsconfig.paths` 里把 `vue` / `vue-router` / `@visactor/vchart` 指回自己的 `node_modules`。
  - **普通 boolean prop 没传时会被 Vue 转成 `false`**，组件分不清「外部说收起」和「外部没管」→ Dropdown 的开合改用 `defineModel('open')`。
  - `.vue` 文件不要用 PowerShell 管道重写：`Get-Content | Set-Content` 在同名文件上会截断成 0 字节（Select.vue 被清空过一次，已重建）。
- **影响：** 新增 `packages/ds-vue/`、`vue/`、`scripts/build-vue-{css,icons,nav,site}.mjs`、`scripts/check-vue-css.mjs`、`pnpm-workspace.yaml`；根 `package.json` 增加 `vue:css` / `vue:icons` / `vue:nav` / `vue:check` / `dev:vue` / `build:vue`。

## D-129 浏览器验证只占一个标签；VS Code 内置浏览器的三项设置

**背景**：用户反馈「很多项目开展时右侧突然弹开内置浏览器，挂了一堆历史标签占内存」，要求「别影响主对话窗口、别堆标签」。

**定位（读本机 VS Code 的 `workbench.desktop.main.js` 设置 schema 得到，非猜测）**：
- `workbench.browser.newTabPlacement`：`activeGroup | sideGroup | window`，**默认 `activeGroup`** —— 新页签开在「当前活动编辑器组」，也就是 Agent 窗口里聊天所在那组，所以会挤占 / 遮住主对话。
- `workbench.browser.openLocalhostLinks`：全局默认 `false`，但 **`agentsWindow` 下默认 `true`** —— 这就是「一开 dev 就自动弹右侧」的来源。
- `workbench.browser.enableChatTools`：默认 `true`，关掉后 Agent 完全无法使用浏览器工具（等于放弃前端实测），**不建议关**。
- `workbench.editor.limit.enabled` / `.value`（默认 false / 10）/ `.excludeDirty` / `.perEditorGroup`：VS Code 原生的编辑器上限，能自动关掉超出的旧页签，但它对**所有编辑器**生效（源码文件也会被关），属「硬上限」而非浏览器专用。

**决定**：
1. **行为约定写进仓库**（AGENTS.md 29–32 条、RULES.md 27.1）：一次任务只占一个浏览器标签，首次 `openBrowserPage` 之后一律 `navigatePage` 复用同一 `pageId`；禁止 `forceNew: true`；验收结束主动关闭。这条是根治手段 —— 本轮堆出来的 7 个页签全是我反复 `forceNew` 且从不关闭造成的，不是 VS Code 默认值。
2. **设置层建议**（用户级 `settings.json`，不写进仓库）：`newTabPlacement` 改 `window` 或 `sideGroup`；`openLocalhostLinks` 显式 `false`；需要硬上限时再开 `editor.limit`。

**注意**：`page.close()` 在当前工具集中**未验证可用**（测试时目标页都已被回收、新开的 `about:blank` 立即失效），因此第 32 条写的是「能关闭就关；关不掉至少收敛到最后一个地址」，不承诺一定能关。

**落地（2026-12-02）**：为了让约定对**所有项目**生效，已写成本机个人级指令文件 `C:\Users\SSS\.copilot\instructions\browser-tabs.instructions.md`（`applyTo: "**"`）。该目录在 VS Code 的「指令文件默认位置」清单里（本机 bundle 实测 `MLi` = `.github/instructions` / `.claude/rules` / `~/.copilot/instructions` / `~/.claude/rules`，后两者 `storage:"user"`），因此**不需要改 `chat.instructionsFilesLocations`**；反过来要注意：一旦在设置里手写这个对象，会把上述默认值整体替换掉，必须把四项都列全。

## D-130 Vue 版富文本改用 Tiptap（新增依赖），样式仍回到 pages.css

**背景**：React 版的富文本是 Plate.js（Slate 体系，纯 React，含大量 Tailwind 组件），Vue 侧没有等价物。整套 Vue 组件库只剩这一项没做。

**三条路与取舍**：
1. 自研 contenteditable 编辑器 —— 无新依赖，但撤销栈、粘贴净化、结构化文档模型都要自己写，功能必然远少于 Plate，后续维护成本高。
2. **引入 Tiptap（采用）** —— Vue 官方生态、无 UI 框架绑定，能用中台自己的按钮与样式；代价是新增 6 个 `@tiptap/*` 依赖。
3. 不接入 —— 用户明确要齐套，不接受留空。

**决定**：
- 依赖装在 `vue/` 工作区（`@tiptap/vue-3`、`starter-kit`、`extension-underline/link/text-align/placeholder`，均为 v2）；`packages/ds-vue` 自身不装 `node_modules`，由使用方提供 —— 与 `vue` / `@visactor/vchart` 同一口径，`vue/vite.config.ts` 与 `vue/tsconfig.json` 各加一条 `@tiptap` 指回。
- **样式仍然只有一份来源**：`.ds-rte-*` 的骨架样式写在 `src/styles/pages.css`（新增「数据录入 · 富文本」段），经 `npm run vue:css` 进组件包。React 站不引用这些类，等于零影响；但这样 Vue 包不必自带第二套样式源。
- 命令只经 Tiptap 的 transaction 走，不暴露 `innerHTML` 直写接口；值用 HTML 字符串进出，与业务端字段存储口径一致。
- 工具栏只保留业务真会用到的：H1–H3、粗斜下删码、有序/无序列表、引用、对齐、链接、清除格式、撤销/重做。

**顺带补的两个洞**：
1. `scripts/build-vue-css.mjs` 的 `OWNED_PREFIXES` 漏了 `dtp` / `trp` —— 日期时间与时间三列面板的样式被当成「非组件样式」丢进演示站 CSS，组件包里没有，面板等于裸奔。
2. `scripts/check-vue-css.mjs` 只扫 React 的 `src/components/**/*.tsx`，Vue 独有的类（如 `.ds-rte-*`）根本不在校验范围，漏抽也发现不了。现已把 `packages/ds-vue/src/components` 与 `.vue` 后缀一并纳入，类名总数 459 → 557。

**代价**：单文件体积继续增长（Tiptap + ProseMirror 约 100 KB 级）；富文本是低频但必需的能力，接受。
## D-131 Agent Skills 知识库：每个 skill 自带生成式 references，不共享外部目录

- 背景：要给 Vue 组件库建 Agent Skills。候选做法有两种：① 全仓一份 `references/`，四个 skill 用相对路径跨目录引用；② 每个 skill 目录内各自持有一份由脚本生成的 knowledge base。
- 取舍：选 **②**。理由：
  1. Agent Skills 标准建议文件引用「从 skill 根出发、只隔一层」，跨 skill 目录引用会让 skill 无法单独拷到别的仓库使用；
  2. 重复的部分是**生成物**，同一份数据由同一个脚本产出，不存在手工维护两份的漂移风险；
  3. 每个 skill 的 token 预算可控——`tb-ds-tokens` 只带 tokens，`tb-ds-pages` 只带 patterns。
- 落地：`npm run skills:build` 跑 5 个生成器（`scripts/build-skill-{index,tokens,icons,classes,patterns}.mjs`），产物落在 `.github/skills/<skill>/references/tb-ds/v1/`。
- 组件必须**三态标注**：`barrel`（从 `index.ts` 导出，可 `import { X }`）/ `deep-only`（有 SFC 但没进 barrel，只能深路径）/ `internal`（组件之间借用）。首轮扫描发现 `Menu` 属 deep-only（86 个 SFC 只有 81 个进 barrel），这类件如果当成普通组件教给模型，生成代码会直接 import 失败。
- 手写区只保留每个 `components/<name>.md` 的 `## 反模式` 段（`<!-- MANUAL:START/END -->` 包住），其余一律覆盖生成。
- 计数口径（2026-12-02 实测）：CSS 里 **234** 个亮色变量、**119** 条暗色覆盖（另有 `--sidebar-width` 在 `@media(max-width:1024px)` 覆盖 1 条）；barrel 导出 **82** 个组件共 **485** props，全部 87 个 SFC 共 **505** props；图标 **256** 个 / 别名 **129** 个；样式类 **700** 个（`ds-` 前缀 331），组件在用 **403** 个。

## D-132 修 packages/ds-vue 的依赖声明：@tiptap/* 进 peerDependencies（optional）

- 问题：`RichText.vue` 引了 6 个 `@tiptap/*` 包，但 `packages/ds-vue/package.json` 只声明了 `@visactor/vchart`。消费方 `import { RichText }` 会 `Failed to resolve`，而演示站之所以能跑，是因为 `vue/vite.config.ts` 把 `@tiptap` 别名指回了 `vue/node_modules`（掩盖了缺陷）。
- 取舍：只补 `peerDependencies` + `peerDependenciesMeta.optional = true`，**不做 lib 构建、不动 `@visactor/vchart` 的硬依赖**（那是更大的改造，需单独立项）。
- 影响：只用非富文本组件时不装 Tiptap 也不报错；用到 `RichText` 时包管理器会提示需要 peer。
## D-133 删除「中台规范-Vue复用包」这条并行交付通道（2026-12-02）

- 用户认定：该包是**之前遗留的不可用方案**，不是活能力。仓库里 2026-11-26 也已记过「不再维护，只交付单文件」。
- 已删：根目录 `中台规范-Vue复用包/`（tokens.css / design-system.css / sprite / icons.md / components.md / behavior.md / preview.html / empty）、`scripts/export-design-system.mjs`、`npm run ds:export`、`README.md` 的介绍段、`.ai/ARCHITECTURE.md` 的实现细节段。
- 为什么必须删而不是留着标废弃：① 它挂着 `ds:export` 这种像正式能力的名字，是最容易被人和 AI 误用的一处；② 它的产物是坏的（`tokens.css` 大括号不闭合、暗色块只到一半，`design-system.css` 比真源少 17 个类），留着就有人照抄；③ 同一批 Token / 类名维护两份，必然漂移。
- 替代：给 Vue 项目的唯一通道 = `packages/ds-vue`（源码直出 + `@jiaotongbang/ds-vue/styles`）；Token / 类名 / 图标的知识 = `npm run skills:build` 从真源按块解析生成（见 D-131）。
- 追溯处理：`.ai/reports/调研报告-AgentSkills建设.md` 与 `方案-通用后台页面到Vue组件.md` 保留原文（属历史调研），但顶部加「后续变更」注记，并把原 A-3「修行号截取脚本」的建议作废。

## D-134 Menu 补进 barrel（2026-12-02）

- 事实：`Menu.vue` 早就有、演示站也在用，但 `packages/ds-vue/src/index.ts` 没导出它——86 个 SFC 只有 81 个进了 barrel，`import { Menu } from '@jiaotongbang/ds-vue'` 会失败；演示页靠深路径 `@ds-vue/components/Menu.vue` 绕过去了，所以一直没暴露。
- 处理：`index.ts` 补 `export { default as Menu }` + `export type { MenuItem, MenuVariant }`。barrel 组件 82 → **83**，props 合计 485 → **493**；`vue-tsc --noEmit` 通过。
- 教训：演示站全部用深路径引组件（175 处），barrel 从未被真实使用验证过。知识库已按 `barrel / deep-only / internal` 三态标注（D-131），以后漏导出会在 `index.md` 第 3 节直接暴露。
## D-135 Skill 校验用「源码指纹」而不是 mtime；4 个 SKILL.md 按任务形态拆分

- 新鲜度：`scripts/lib/skill-fingerprint.mjs` 定义 5 组输入（tokens←global.css；index←index.ts+87 个 SFC+nav+registry；icons←tablerSource.ts；classes←pages.css+组件；patterns←vue 页面+registry），生成器把 `sha1:xxxxxxxx` 写进产物文件头，`verify-skill.mjs` 重算并比对。**不用 mtime**——git checkout / 复制都会改 mtime 但内容不变。产物时间戳已全部去掉，`skills:build` 幂等（连跑两次 0 差异）。
- 拆分：4 个 skill 按「任务形态」而不按技术分层——`tb-ds-tokens`（只管变量）/ `tb-ds-components`（选控件 + API + EP 兜底）/ `tb-ds-pages`（整页骨架与四态）/ `tb-ds-authoring`（改组件库）。每个 skill 自带 `references/`，不跨目录共享（D-131）。
- 校验的 8 条断言（`scripts/verify-skill.mjs`）：①代码块里的组件名必须真导出 ②`.ds-*` 类名必须在 pages.css 有样式 ③`--变量` 必须在 global.css 有定义 ④`<Icon name>` 必须在注册表 ⑤`references/` 相对引用必须存在 ⑥frontmatter 合规（name=目录名、≤64、小写连字符、description≤1024）⑦`SKILL.md`<500 行 ⑧源码指纹一致。
- 误报处理：反例表里会故意写不存在的变量名 → 行尾 `<!-- no-verify -->` 跳过；bash 代码块里的 `--noEmit` 不是 CSS 变量 → 本仓变量全小写，含大写字母的 `--x` 一律跳过；`:class="[...]"` 动态绑定不参与类名校验。
- 跨工具：`.github/skills` 为真源（Copilot 认它，也认 `.claude/skills` 与 `.agents/skills`）；`.claude/skills` 用 Windows 目录联接指向真源，**不进版本库**（`core.symlinks=false` 下 git 会把它当真实目录复制 90+ 文件），换机器跑 `npm run skills:link`。根 `AGENTS.md` 新增「Agent Skills」段做桥接，让不认 skills 的工具也能被引导。

## D-136 页面骨架不提供 PageHeader 组件

- `vue/src/components/PageHeader.vue` 是**演示站自用**组件，不在 `@jiaotongbang/ds-vue` 导出里。`tb-ds-pages` 的骨架模板改用 `.page-title` / `.page-desc` / `.page-header-extra` 三个既有类手写页头，并显式写明「不要找 PageHeader 组件」。
- 原因：若让 AI 写 `<PageHeader>`，业务端会直接 import 失败——这正是「知识库里写了不存在的东西」的典型事故。
## D-137 知识库必须用「真实类型检查」兜底，静态正则只能当第一道筛子

- 事件：P3 写 7 个示例页时，静态校验（组件存在/prop 存在/类名存在）全绿，但把示例放进临时 tsconfig 跑 `vue-tsc` 后一次报出 **8 个真错误**。说明「按 api.md 查 prop」只能证明 prop 名对，不能证明**必填、取值、函数签名**对。
- 因此定为两层校验：
  1. `scripts/verify-skill-examples.mjs`（静态、秒级）：组件 ∈ barrel、prop 名 ∈ api.md（含 kebab→camel）、类名存在、图标名存在、无硬编码色值、根为 `.page`、`@vue/compiler-sfc` 能编译模板。
  2. `npm run skills:examples` 追加 `vue-tsc --noEmit -p vue/tsconfig.examples.json`（真实类型检查）。
- `vue/tsconfig.examples.json` 是**常驻**配置：`paths` 里补 `@jiaotongbang/ds-vue` → `packages/ds-vue/src/index.ts`，`include` 只含 examples + 包源码。因为 tsconfig 的 `paths` 不合并，必须整段重复，这是它的存在理由。
- 类型检查暴露并已修的 KB 缺陷（每条都会让 AI 写错代码）：
  1. **函数类型 prop 被漏掉**：解析时用 `line.includes('=>')` 过滤，把 `rowKey: (row) => string` 这类全丢了。后果：`DataTable` 缺 `rowKey`（必填）、props 总数 493 是错的，实为 **500**（全部 SFC 517）。
  2. **必填没标**：`Switch.label`、`IconPicker.options`、`DataTable.rowKey/columns/rows` 都是必填，旧表一律看不出。现在 Props 表有「必填」列。
  3. **联合类型没展开**：`tone` 只写 `TagTone`，AI 会瞎猜 `green/red`。现在展开成 `'orange' | 'blue' | …`；`keyof typeof X` 展开成 X 的键（`EmptyIllustration` → `'default' | 'search' | 'filter' | 'data'`）；跨文件别名（`ButtonVariant` 在 `buttonClass.ts`）也能展开。
  4. **事件名解析错**：`defineEmits<{ close: [] }>` 里不带引号的 key 被漏（Modal 少了 `close`/`confirm`），同时把元组参数当事件（Menu 多出假事件 `item`）。现在 Menu = `select` / `update:openKeys`，Modal = `close` / `after-close` / `confirm`。
  5. **图标名靠猜**：示例里写了 `bus` / `droplet`，注册表里都没有（真实名 `route` / `palette`）。`verify-skill-examples.mjs` 已加图标名校验。
  6. **取值枚举靠猜**：`StatCard.tone` 是 `primary|success|warning|danger|neutral`，不是 `green|amber|red`；`Empty.illustration` 是 `search|filter|data|default`，不是 `empty-search`。
- 结论写进手法：**KB 的数字与枚举必须来自解析，示例必须过真实 tsc**；两者缺一就会"看起来对"。

## D-138 Vue 演示站按真实包名引入 + 业务示例页不进左侧目录

- 背景：用户要求「用 `@jiaotongbang/ds-vue` 做线路管理列表页」。演示站原先只有 `@ds-vue` 别名（`vue/vite.config.ts` + `vue/tsconfig.json`），按真实包名 import 会直接解析失败——而业务端用的正是真实包名，示例页必须和业务端写法一致。
- 决策 1：`vue/vite.config.ts` 补 `@jiaotongbang/ds-vue/styles` 与 `@jiaotongbang/ds-vue` 两条别名（更具体的 `/styles` 排前面），`vue/tsconfig.json` 的 `paths` 同步补两条。不装依赖、不改 `package.json`：包是源码直出，别名指到 `packages/ds-vue/src` 即可。
- 决策 2：业务示例页放 `vue/src/examples/`，路由写在 `vue/src/router.ts` 的 `exampleRoutes`（当前 `/examples/route-list`），**不登记进 `NAV_GROUPS`**。原因：`vue/src/data/nav.ts` 由 `scripts/build-vue-nav.mjs` 从 React 的 `NAV_GROUPS` 生成，手改会被下次生成覆盖；而规范站定位只做「界面展示 / 交互效果 / 使用说明」，不该混入业务页。
- 代价：示例页只能深链访问（没有侧栏入口）。若日后要进目录，正确做法是改生成脚本的取数源，而不是手改 `nav.ts`。
## D-139 筛选区两个动作按钮定为固定样式（查询=主按钮、重置=默认灰描边，均不带图标）

- 口径（用户 2026-12-03 定，适用于**所有后台页面的筛选区**）：
  `<Button variant="primary">查询</Button>` + `<Button>重置</Button>`，两者**只放文字、不加图标**。
- 理由：查询是这一屏唯一的主行动，必须最显眼；重置是次要动作，用默认灰描边即可，长成蓝色文字按钮会被误读为链接。加图标会让两个按钮宽度不等、视觉重量抢过主行动。
- `variant="text"` 只留给「更多条件 / 收起」这类展开动作，不与重置并排混用。
- 已落到：`tb-ds-pages` SKILL 第 3 节（规则本体）+ 第 7 节自查第 6 条 + `references/acceptance.md` 通用组第 1 条 + `scripts/verify-skill-examples.mjs` 的机器断言（查 `>查询</Button>` 必须 primary、`>重置</Button>` 不得是 text/primary、两者不得有 `icon`）。
- 负向测试：把示例的重置改回 `variant="text" icon="refresh"` → 校验器同时报「必须是默认灰描边」与「不要带图标」。
- 已全站同步（2026-12-03）：Vue 侧 `vue/src/examples/RouteListPage.vue` + `tb-ds-pages` 示例 `01-list.vue`；React 侧规范站 `ButtonPage` 新增「筛选区」演示节与注意事项、`.ai/RULES.md` 第 17 条、`AGENTS.md` 7.1；平台侧 `src/数据底座平台界面/pages/iam/IamUsersPage.tsx`（线上数据底座，`dp-`）与 `src/数据底座/pages/{DatasetPage,DataSourcePage,ServicePage}.tsx`（legacy 演示，`db-`）。
- 未套用的合理例外（审计过，不改）：只有重置没有查询的实时筛选、查询与「新建」并列的紧凑工具条、空态 action、chip 内联动作。
## D-140 接入说明只承诺已核实的两条通道

- 背景：P4 要把「跨工具兼容」写成文档。agentskills.io 在本机不可达，Cursor / Codex / Gemini CLI 的 skills 发现目录**拿不到官方文档**。
- 决策：.github/skills/README.md 的「怎么接入」只写 **VS Code/Copilot（读 .github/skills，已实测可发现）** 与 **Claude Code（读 .claude/skills，联接已建但未实测）**；其余工具明确标「未核实，不承诺」，并说明 Cursor 已知只认 .cursor/rules/*.mdc（是规则不是 skill）。
- 为什么：写一份「支持 6 个工具」的表好看但会误导后续排期——按未核实目录做的配置没人验过，出问题时排查成本比省下的时间高。
- 配套：AGENTS.md 的桥接段是给「不认识 skills 规范」的工具用的（AGENTS.md 本身不属于 Agent Skills 规范）。

## D-141 校验器认「页面自定义布局类」，宽度不强制写成类

- 背景：verify-skill-examples.mjs 的类名断言只认 pages.css / global.css，页面自己 <style scoped> 里定义的布局类会被判「不存在」。结果是「写规范的页面被卡、把宽度塞进模板 style= 反而能过」——反向激励。
- 决策 1：类名允许两个来源——中台样式表里的，或**本文件 <style> 里自己定义的**。不做前缀豁免、不整文件跳过，否则真错会漏。
- 决策 2：**不强制**把 style= 上的宽度搬进类里。宽度不是设计 token，判据只管「颜色 / 字号 / 圆角 / 阴影不能出现在这两处」。硬要求写类属于给规范加戏，且会让已经验收的页面为纯粹的声明风格返工。
- 代价：页面级样式分散在模板 style= 与 <style scoped> 两处，grep 时两边都要看。可接受。

## D-142 三套 UI 体系的边界：ds-vue 优先，Avue / vxe-table 按「这一屏原来谁在管事」判断

- 背景：业务端（`form-engine-ui`）除了 Element Plus 还装着 `@smallwei/avue@3.6.1`（列表页与设计器表单的主力）与 `vxe-table`。而四个 skill 里 **Avue 一个字都没有**（`grep -i avue` 全库 0 命中），只裁定了「自研 vs Element Plus」。AI 在业务端做列表页时，最常见的实际写法是 `<avue-crud>`，skill 却只会教 `DataTable` —— 冲突且无裁决。
- 依据：`C:\Users\SSS\Desktop\前端技术栈.md`（用户提供的业务端技术栈说明），不是猜测。
- 决策：选型顺序 = 新页面用 ds-vue → 不能则回退 Element Plus（原有表格不变）→ **已有 `avue-crud` / `avue-form` 的页面保持原体系**，整页替换算重写、须单独评审。同一屏不许混两种表格 / 两种表单体系。判断口诀：看这一屏原来是谁在管事（有 `option` 对象驱动的就还是 Avue）。（**2026-12-03 用户改口径为「分阶段迁移」，见 D-143**）
- 为什么不顺手统一：Avue 的列、搜索、分页、按钮全在 `option` 里，换成 `DataTable` 会连带改掉列配置、权限码、导出、批量动作。这不是选型，是重写，风险与工作量都不在「选个组件」的量级。
- 同时划清 skill 的覆盖范围：**不覆盖** `goview` 大屏（Naive UI 2.40）与移动端（Vant 4）；业务端工作台 / 统一管理中心的「瓷白主题」（`workspace-theme.css` 多主题 tokens + UnoCSS）与中台语义变量**并存**，改那边用它们原有变量，不要把中台变量引进去替代。
- 待定（未做）：是否逐步用 ds-vue 替换 Avue、`vxe-table` 与 `el-table` 如何分工、两套主题体系如何共存 —— 三条都要产品 / 前端负责人拍板，不在 skill 里替他们决定。

## D-143 三套 UI 体系的最终口径（用户 2026-12-03 拍板，修订 D-142）

- **Avue → ds-vue：走分阶段迁移。** 不是「Avue 保持原样不动」，也不是「一次性全换」。新增页面用 ds-vue；老页面一次只换一屏，换的那屏要把 `option` 里的列定义、权限码、导出、批量动作、字典映射逐项还原，单屏验收通过再动下一屏。同一屏不许 `avue-crud` 与 `DataTable` 并列。
- **`vxe-table` 与 `el-table`：新页面先用 `el-table`**，确实不够（合并行 / 虚拟滚动 / 表头分组）再上 `vxe-table`；业务端已在用 `vxe-table` 的继续用，不主动换。
- **工作台「瓷白主题」与中台语义变量：先不定，按两套并行处理。** 改 `views/workspace` / `views/center` 用它们原有主题变量与 UnoCSS，不把中台变量引进去替代。
- 落地：`tb-ds-components/SKILL.md` §4.2 表格按此改写，并新增 §4.3「迁一屏之前先把这份清单抄出来」——7 项清单（列 / 行按钮与权限码 / 搜索区 / 分页 / 批量动作 / 字典映射 / 导出打印）+ 迁完三验（条数一致、按钮一致、码值一致）。`tb-ds-pages` §9 与 `tb-ds-tokens` 适用范围同步。
- 为什么写检查单而不是转换脚本：Avue 的列与权限都在 `option` 对象里，没有模板结构可对照，靠肉眼看模板看不出丢了什么。检查单是可执行的最小防线；写「自动转换」需要业务端真实 `option` 样本，现在没有，硬写等于编。

## D-144 存量改造用「分级审计」而不是「通过/失败」

- 背景：`verify-skill-examples` 的契约是「新写的页面合不合规」，default-deny。拿它盘一个存量乱页面，会同时出现两类错：把 UnoCSS 原子类当非法类名（误报），以及**漏掉「整页 0 个中台组件」这个最该报的项**（因为断言只匹配大写开头的标签，`el-*` 全被跳过）。
- 决策：新增 `scripts/audit-existing-pages.mjs`（`npm run skills:audit`），独立契约——输出 **A 必须改 / B 建议改 / C 不用管** 三级 + 组件构成占比 + 按 A 类排序的改造顺序，**不返回通过/失败**。严格检查器（`skills:check-page`）保持原样，只在「这一屏已经改完」时用它。
- 为什么不是给原校验器加 `--lenient` 开关：两种模式的判定对象根本不同（存量页面的绝大多数不合规是**预期内**的，缺四态、用 EP 都正常），一个脚本既当裁判又当体检医生，参数会越加越多，最后没人说得清它到底在判什么。
- 口径论据：A 类只收「改了才叫用了中台」的硬冲突（色值字面量 / px 字号 / 裸标签冒充组件）；四态缺失、非中台组件占比这类放 B，因为它们不阻塞编译，也不是一屏能改完的。
- 代价：两个脚本要各自维护标签库与 CSS 事实集合。缓解办法是两者都从同一处读 `index.ts` / `pages.css` / `tablerSource.ts`，不各写一份常量。

## D-145 Modal 的 open 改成 defineModel：v-model:open 必须真的能关

- 背景：评估实测发现 skill §5 教 v-model:open，但 Modal 只有普通 prop + close emit，没有 update:open。结果是**技能自带示例 03-form-modal.vue 点 X / 按 Esc 都关不掉**——这是「文档教的写法跑不通」，比写错 API 更严重。
- 决策：open 改 defineModel<boolean>('open', {required:true})，equestClose() 先写模型再发 close。保留 close 事件是为了不破坏 :open + @close 的既有用法（没有 onUpdate:open 监听时写模型是空操作，行为与修前一致）。
- 备选（未采纳）：把 skill 改成教 :open + @close。否决理由：v-model 是 Vue 的默认心智模型，让使用者每次手写两个绑定是错误的复杂度转移；而且 Dropdown 早就用了 defineModel('open')，两处不一致本身也是坑。
- 代价：props_total 499（open 从 props 表移进 v-model 段），frontmatter 已同步。

## D-146 页面骨架类随组件包发布，不再只活在演示站

- 背景：SKILL 的 compatibility 声明「页面骨架类来自 @jiaotongbang/ds-vue/styles」，实测该文件里 .page / .page-title / .card / .section-* 出现次数为 0，它们只在 vue/src/styles/site.css。业务端装上包后骨架等于没有样式（.page-title 退化成浏览器默认 32px）。
- 决策：build-vue-css.mjs 增加 SKELETON_CLASSES 白名单，从 global.css 抽这些规则与 @keyframes page-in，写进 ds-vue.css。不改 SKILL 的 compatibility 去迁就现实，而是让现实符合声明。
- 代价：ds-vue.css 多约 1 KB，且与演示站 site.css 有一份重复（同源生成，不会漂移）。

## D-147 「不许自造 Token / 不许写死档位」必须机器可判

- 背景：实测 var(--color-nope) / border-radius: 5px / font-family: Arial 在两个脚本里都是零报警。规范写在文档里、没有任何机器兜底，等于没有。
- 决策 1：从 tokens.json 建变量白名单，页面里 var(--x) 必须命中，或命中本文件 <style> 里定义的 --x；--ds-* 放行（使用方给组件传的自定义属性）。
- 决策 2：圆角 / 间距 / 阴影 / 字体族 / 行高出现「带单位字面值」即报错；0 / 百分比 / 关键字放行；width / height 这类布局值**不查**（宽度不是 token，且 .inp / .sel 没有默认宽度，必须让页面给）。
- 决策 3：审计侧对「变量名」分级而不是一刀切——长得像中台变量的（--color-* / --radius-* / --space-* …）写错判 A 类，其它自定义变量判 C 类列出不判违规。存量项目里大量自有 CSS 变量，一刀切会淹掉真问题。
- 决策 4：第三方组件（el-* / avue-* / vxe-* / van-*）在严格校验里只打 ⚠ 提示、不判失败，因为 §4 裁决表允许回退；强制失败会逼人把合法的 el-table 改坏。

## D-148 类型字段表由源码生成（types.md），不再只列类型名

- 背景：index.md §6 只列出 50 个类型名，没有字段结构。实测生成页面时 BreadcrumbItem 猜成 {label,to}（真实是 {label,href,clickable}）——**静默失效且 tsc 不报**，FormRule.pattern 猜成字符串则直接被 tsc 打回。
- 决策：build-skill-index.mjs 从所有 SFC / .ts 的 interface / type = {} 抽字段（含 JSDoc 说明），产出 types.md（39 个对象类型 + 联合类型表）。全部由源码生成，不手写。
- 附带修：解析 defineModel 的正则会跨进注释（我在 Modal 写的解释性注释让 modal.md 多出一个 v-model:close），已加 stripComments() 前置。这类「注释被当代码」的坑对任何正则生成器都成立。

## D-149 自动修复只做「值 → 档位」，不碰结构

- 背景：评估结论里「自动修复能力」只能给 1 分（零 autofix）。
- 决策：新增 `skills:fix`，只改四类可判定的样式值（圆角 / 间距 / 字号 / 精确命中 token 的颜色），默认 dry-run、`--write` 落盘。**不做**结构替换（裸 `<button>` → `<Button>`）、不改 `box-shadow`、不改自造变量——这三类只进「需人工」清单。
- 为什么不做结构替换：`<button class="ds-btn">` 换组件要动插槽、事件、`variant` 语义，稍不注意就把业务改坏；「自动改坏」比「不改」糟得多。
- 为什么颜色只做精确匹配：`#1890ff` 到 `#1966ff` 不是「四舍五入」，是换品牌色，必须人来定。
- 验收：混合样例 11 处可修 + 2 处需人工 → 落盘后 `check-page` 恰好只剩那 2 处。

## D-150 反模式知识做成一份手写真表，不做 87 份空占位

- 背景：87 份 `components/*.md` 的「反模式」段全空（占位「待补」），且占位文案在重生成时会被当成手工内容继续传递。对 AI 来说等于 87 个空洞提示。
- 决策：写一份 `anti-patterns.md`（按组件分组，只收核对过源码/实测过的 ❌/✅），`components/*.md` 的段只留一句指路；`manualSection()` 把「待补」当空处理，避免占位永远传下去。
- 为什么不是逐份填 87 个：多数组件我没有足够证据写「典型误用」，编出来的反模式比没有更危险（AI 会当规范遵守）。宁可少而准。

## D-151 独立交付的后台改造件用 `ct-` 前缀，不并入 `src/`

- 背景：用 skill 实战改造业务端「统一管理中心」，产物是给别人看的独立交付件（单文件 HTML），不是规范站的一部分，也不是低代码平台 / 数据底座。
- 决策：新建仓库根目录 `业务端改造-统一管理中心/`，骨架类前缀 `ct-`，登记到 `AGENTS.md` §2.8 前缀表；不放进 `src/`，避免被规范站路由和构建链带走。
- 为什么不复用 `st-` / `dp-`：那两个前缀各自绑定一个**在站内路由里跑的应用**；改造件是站外独立产物，混用会让「前缀 = 哪个平台」这条唯一映射失效。
- 验收：`skills:check-page --dir` 5 页全绿；单文件 `file://` 双击 5 页全渲染、console 零错误。

## D-152 改造件的主色不迁就遗留 `--ws-primary`，直接用中台规范色

- 背景：业务端自己的设计系统里 `--ws-primary` 有 5 个不同取值（历史漂移），且 `--el-color-primary: var(--ws-primary)` 把 Element Plus 也带上了。
- 决策：本次是「按中台规范重画」的示范件，主色直接用 `#1966FF`（`--color-primary-solid`），**不做**与业务端变量的桥接。
- 为什么：一旦桥接，示范件就变成「业务端第四套观感的复刻」，看不出中台规范本身长什么样；桥接该发生在「原地整改业务端」的场景，不是示范件。
- 后续：真要原地整改，`--el-*` → 中台变量的桥接层是单独一件事（评估报告里列为 P1，未做）。

## D-153 还原类任务的第一动作是「清点表」，不是「读原型源码」

- 背景：第一次改造统一管理中心，我只读了 5 个页面就把 8 页做成了 5 页、把宫格做成列表、把整页详情做成弹窗，还塞了原型没有的统计卡。`check-page` 全程绿的——它只查「写得对不对」，不查「全不全」。
- 决策：`tb-ds-pages` §0 前置「A 新建 / B 原地对齐 / C 按已有界面重建」三选一；C 必须先用 `npm run skills:inventory` 出清点表（外壳 / 页面 / 区域三层 + 范围声明），✗ 必写理由并交用户确认，还原后用 `check-page --against` 验结构。
- 为什么不在 §8 追加一节：那会变成「新建走 §0–§7、改造走 §8、还原再走 §9」，AI 只会读它先看到的那节。把判定放在最前面，后面所有章节才是被选中的那条路。
- 为什么清点要机器做：人（和 AI）对「我记得原型有什么」的自评不可靠——这次自评漏了 3 页、6 个按钮、2 个分组。脚本抽的是结构事实，不猜语义。
- 验收：拿第一版产物跑 `--against` 报 16 个 error，与人工诊断逐条对上；重做后 0 error。

## D-154 形态（宫格 / 列表、整页详情 / 弹窗）属于交互，不属于可自由发挥的视觉

- 背景：第一版把「我的应用」的宫格画成行式列表、把「租户详情」的整页做成弹窗，理由是「更符合后台惯例」。
- 决策：形态一改，用户的操作路径就变了（点一格 vs 读一行、翻页 vs 关弹窗）。所以形态按原型照抄，要改必须单独说明并确认。
- 边界：允许改的是「同一个形态内怎么画」——配色、间距、圆角、组件选型；不允许顺手换形态。
- 落地：`tb-ds-pages` §8.3 铁律 3；`acceptance.md` 0.5 有对照项。

## D-155 宿主外框（顶栏一级目录）算交付范围，不许以「是别人的框架」私自排除

- 背景：业务端顶栏（首页 / 统一管理中心 / 应用管理 / 应用设计 / 应用市场 / 应用模板 / 表单开发 / 表单设计 / 报表 + 通知/主题/布局/用户）来自低代码平台框架的路由菜单，统一管理中心只是内嵌子应用。第一版把它整层省了，且没告知。
- 决策：用户看到的是整屏，不搬就是你少画。清点表里默认 ✓，要排除必须写 ✗ + 理由 + 用户点头。本次用户选「完整搬，未实现的入口点击给提示」。
- 为什么给提示而不是隐藏：假装可用（点了没反应）比明确说「本交付件未包含」更糟——后者用户能立刻判断范围。
- 验收：`--against` 会按清点表的 `navGroups` 校验分组与导航项是否都在，缺一个就报错。

## D-156 外壳尺寸不自由发挥，一律用 `--topbar-height` / `--sidebar-width` / `--color-on-solid-*`

- 背景：第一版顶栏写 `48px`、侧栏写 `216px`、选中态用主色实底，与中台规范（64 / 268 / 22% 白底 + 3px 主色贴底线）全不一致。用户一眼看出「和规范出入很大」。
- 决策：`tb-ds-pages` §0.3 给出外壳规格表（顶栏、一级目录三态、主题分段开关、用户下拉、侧栏、内容区留白），要求照抄 token，不许自造尺寸。
- 为什么放 §0 而不是新开一章：外壳在写第一行页面代码之前就定了，放到后面等于事后补规则。
- 验收：实测量出 64 / 268 / 24-16-32 / 32-40-40、选中态 `rgba(255,255,255,0.22)` + 3px 下划线。

## D-157 全局 reset 是交付件的硬前置，且必须由校验器拦

- 背景：一个 `box-sizing` 缺失同时造成三个「看起来无关」的现象——整站 8px 白边、提示条 62px 且三要素不齐、表格行 65px。查了很久才串起来，且当时所有校验全绿。
- 决策：①`tb-ds-pages` §0.4 把 reset 写成硬前置并附实测数字；②`check-page` 在有 `--css` 时校验交付件样式表含 `box-sizing: border-box` 与 `body { margin: 0 }`。
- 为什么不改组件来兜：`height`/`padding` 在不同组件里成百上千处，逐个加 `box-sizing` 是打地鼠；reset 是工程级一次性的事。
- 踩过的坑：校验最初拿「pages.css + global.css + 交付件样式」合并后的文本判，而规范站自带 global.css 有 reset，导致这条永远通过。必须只检 `--css` 传进来的交付件样式表。

## D-158 区块间距用容器 `gap`，不给组件传 class 求 margin

- 背景：`<DataTable class="ct-table">` 上的 `margin-top` 静默失效 → 筛选区与表格贴在一起。原因是 `DataTable` 当时有多个根节点，Vue 对多根组件放弃 attrs 继承。
- 决策：①组件改单根（`ds-table-root` 包裹），让外部 class/style 能落下来；②skill 明确「卡片内纵向节奏用 `display:flex; flex-direction:column; gap`」，页签用独立 `.ct-tabs-bar` 放卡片外。
- 为什么两条都做：单根修的是组件自身的坑；gap 规则修的是「靠给组件传类求间距」这种本来就脆弱的写法。只做一条，下次换个多根组件还会重演。

## D-159 基础排版（字体族 / 字号 / 行高）并入「reset 硬前置」，且由校验器拦

- 背景：用户反馈「颜色字号看着对，就是不像中台」。查证：`ds-vue.css` 完全没有 `html/body` 基础排版，规范站是靠 `global.css` 的 `body { font-family: var(--font-family-base) }` 撑着；组件里普遍 `font-family: inherit`，交付件再写 `inherit` 就等于一路继承到浏览器默认字体。
- 决策：`tb-ds-pages` §0.4 从「全局 reset」扩为「reset + 基础排版」，给出四行 CSS；校验器在有 `--css` 时要求出现 `font-family: var(--font-family-base)`。
- 为什么不改 ds-vue 去设 body：库不该强设宿主页面的 body 字体；把「必须设」写在交付件规范里，比让库越界更干净。
- 验收：修后 `getComputedStyle(body).fontFamily` = `"PingFang SC", "Microsoft YaHei", system-ui, sans-serif`（即 token 值）。

## D-160 空态 / 占位页必须用 `Empty`，图标名必须字面量

- 背景：占位页用 `Icon + h2` 自拼，且 `<Icon :name="icon">` 是动态绑定，值 `wand` 不在注册表里 → 静默渲染成 fallback `?`，页面上出现一个问号，而所有校验全绿。
- 决策：①「空态与占位页一律 `Empty`（自带 default/search/filter/data 四套插画）」写进 §2 并给正误对照；②`<Icon :name="expr">` 由校验器直接报错，要求写 `name="package"` 这种字面量。
- 为什么禁动态图标名：图标库是封闭集合，动态名的唯一收益是「少写几行」，代价是拼错完全查不到、只显示问号。这笔交易不划算。
- 验收：占位页改用 `Empty size="lg"` 后有 SVG 插画、页面无 `?`；校验器对动态绑定报错。

## D-161 侧栏二级不配图标；`Menu` 的 tree 变体本身没问题

- 背景：侧栏与规范 Menu 页差距明显，直觉是「组件样式不对」。逐字节比对 `ds-vue.css` 与 `pages.css` 的 `.ds-menu.is-tree` 段，**完全一致**（引导线 1px、支线 9px、缩进 28px 都在）。真正的偏差是我给二级也传了 icon。
- 决策：§0.3 侧栏行补「图标只给一级，二级靠缩进与引导线」；`nav.ts` 的 item icon 移除。
- 为什么强调这条：规范 Menu 页的三列（纯文字 / 有图标 / 图标+树引导线）二级都不带图标。给二级加图标会让层级信息重复（缩进 + 图标 + 引导线三重），反而更乱。

## D-162 页签归卡片头；`.page-title` / `.page-desc` 的 margin 写全

- 背景：上一轮把 `<Tabs>` 挪到卡片外（理由是「页签是页级结构」），用户明确要求「整合到功能卡片顶部」。同时页头 h1 带浏览器默认 margin，标题↔副标题实际 16px（要求 8px）。
- 决策：①统一结构 = 卡片 `padding: 0` + `.ct-card-tabs`（左右 24、下边框）+ `.ct-card-body`（`16px 24px 24px`）；卡片外不留缝、卡片 padding 内不留白。②`.page-title { margin: 0 }`、`.page-desc { margin: 8px 0 0 }` 写进 `global.css`（源头），再生成到 `ds-vue.css`；`.ct-pagetop` 改 `align-items: center`。
- 为什么改源头不改页面：`h1`/`p` 的默认 margin 是全局问题，页面里逐条覆盖只会让每个交付件各写一遍。
- 教训：上一轮我凭「页签属于页级结构」的推断改结构，没有拿规范页对照——**结构类判断要么有规范页截图，要么问用户**。

## D-163 表单列数由容器宽度决定；`Form` 不再写死两列

- 背景：窄弹窗里表单一行两个、右侧一大片空白，根因是 `.frm-grid.is-vertical` 写死 `repeat(2, 1fr)`，与容器宽度无关。
- 决策：`Form` 增 `columns: 1 | 2 | 3 | 'auto'`（默认仍 2，保持规范站现状）；新增 `.is-cols-*`；`auto` 用 `repeat(auto-fit, minmax(280px, 1fr))`（<560px 内容宽自动 1 列）；单列时 `.is-span-2` 降级为 span 1。skill §3.1 给「窄弹窗 1 列 / 宽弹窗且字段多才 2 或 auto」的判定表 + 判据「一行两个字段时每个还放得下 4 字标签 + 24 字占位符吗」。
- 为什么不直接把默认改成 auto：规范站现有表单页是两列，改默认会动视觉基准。默认保守、按场景显式声明，改动面最小。

## D-164 标签与必填星号的间距只由 CSS 决定，空格一律禁止

- 背景：`FormItem` 模板里 `{{ label }}` 与 `<i class="frm-req">*</i>` 分两行写，Vue 把换行压成一个空格，叠加 `.frm-req` 的 `margin-left: 4px` → 视觉 8-9px 的空档。
- 决策：①模板改成紧贴（`<template v-if>{{ label }}<i/></template>`）；②skill 明文禁止「`label` 文案带尾部空格 / `&nbsp;` / 换行调间距」，并上升到「任何地方不许用空格做间距，用 `gap`/`margin`」；③校验器拦 `&nbsp;` 与 `label="… "` 尾部空格。
- 为什么要上升到全局：用空格凑间距是最容易复发的写法（看起来生效、换了字体就变），而且没人会在 code review 里逐个数空格。

## D-165 模板里用了没 import 的组件 → 校验器必须报错

- 背景：本轮把 `ProductEditorPage` 的弹窗改成 `Form`+`FormItem`，忘了加 import。页面里表单静默不渲染（Vue 把未知标签当原生元素），而 `check-page`、`vue-tsc`、浏览器 console **全都无报错**。
- 决策：校验器检查「模板里出现的 ds-vue 组件名，必须在同文件的 script 里出现过」。
- 为什么只能靠静态检查：这类错误的运行时表现是「少了点东西」，不报错、不白屏，肉眼很难发现是漏 import 还是没数据。

## D-166 reset 只由组件库发布一份，骨架 CSS 不许手抄

- 背景：统一管理中心的 `ct.css` 手抄了一份 reset，结果一天之内漏两条：上午漏 `box-sizing`（四周 8px 白边 / 提示条 62px / 表格行 65px），下午漏 `button,input,select,textarea { font-family: inherit }`（磁贴文字 `14px Arial`）。两条都是「改组件治不了」的根问题。
- 决策：把 `src/styles/global.css` 的 reset 段用 `@reset:start / @reset:end` 标记，`scripts/build-vue-css.mjs` 原样抽出来放进 `packages/ds-vue/styles/ds-vue.css` 开头。业务端 / 交付件只引这个文件就拿到全套 reset，**任何骨架 CSS 不得再手写**。
- 机械兜底：`verify-skill` 新增第 9 条断言（ds-vue.css 必须含 4 类 reset 中的 3 个关键声明）；`skills:check-page --css` 从「必须有 reset」改成「**要么没有、要么抄全**」，出现任意一条却缺其余即报「抄一半」。

## D-167 尺寸档必须在单点定义盒高（`--pg-box`）

- 背景：分页器 28px 的高度写在三处（`.pg-item…`、`.pg-size .sel`、`.pg-jump-input`），`is-sm` 档只覆盖了第一处 → 一行里页码 24px、每页条数选择器 28px，一大一小。规范站「小尺寸」演示也没开 `showSizeChanger`，所以这个组合从来没在规范页里露过面。
- 决策：`.pg { --pg-box: 28px }`、`.pg.is-sm { --pg-box: 24px }`，所有子盒 `height: var(--pg-box)`；规范站两套演示的「小尺寸」都加上每页条数选择器，让组合态可见；规范表与使用规则补「同一行控件同档同高」。
- 机械兜底：`verify-skill` 第 10 条断言分页器五处引用 `--pg-box`；`tb-ds-pages` 自查新增第 15 条（实测 `getComputedStyle().height` 逐个比）。
- 通用化：任何「一组小方盒」（分页器、工具栏、步进器）都按这个口径——高度只在一个变量上定义一次。

## D-168 侧栏 210 只给业务后台，规范站文档导航另立 `--doc-sidebar-width`

- 背景：用户要求业务后台侧栏 210px、`padding: 16px 12px`（原 268 / 24-16-32）。先把 `--sidebar-width` 直接改成 210 试了一版，结果规范站的文档导航实测 **20 项文字被截断**（「日期区间 DateRangePicker」这类「中文名 + 英文名」双语标签要 ~220px）。
- 决策：拆两个 token。`--sidebar-width: 210px` = **业务后台外壳口径**（skill `tb-ds-pages` §0.3 用它，交付件 / 新后台都照这个）；`--doc-sidebar-width: 268px` = **规范站文档导航专用**（≤1024px 时 248）。
- 为什么必须写进 skill：两个数放在同一个 `:root` 里，下一个人很容易「看到 268 就抄」，或反过来把文档站压到 210。skill 里已写明「不要把文档站的 268 抄到业务后台，也不要把 210 套到文档站」。
- 验收：交付件 `aside.ct-aside` = 210 / `16px 12px` / 内容宽 185 / 0 项截断；规范站 `.sidebar` = 268（1440 视口）/ 0 项截断，与改动前逐项一致。

## D-169 卡片头页签条统一用 `.tabs-bar`（分割线只画一次）

- 背景：产品管理 / 租户管理 / 系统管理 / 统一待办 / 产品编辑都是「卡片头页签 + 筛选 + 表格」。页签自带 `border-bottom: 1px solid var(--color-fill-2)`，容器 `.ct-card-tabs` 又画了 `1px solid var(--color-border)`，两条 1px 挨着叠成 **2px 双线、深浅两种灰**，用户看成「页签下面有条灰线和模块分割线重叠」。
- 决策：把「容器画通栏分割线、页签不画」做成中台骨架类 **`.tabs-bar`**（`padding: 0 var(--space-6)` + `1px var(--color-border-light)` + `.tabs-bar .tabs { border-bottom: 0 }`），随 `ds-vue.css` 发布；交付件删掉自造的 `.ct-card-tabs`，5 个页面改用 `.tabs-bar`。
- 边界（用户明确）：只适用于「卡片头页签 + 筛选 / 表格」组合；**单独出现的页签**仍用 `.tabs` 自带下边框，不套 `.tabs-bar`，后续再单独定义。
- 机械兜底：`check-page` 新增两条——① 模板里出现 `xx-card-tabs` / `xx-tabs-head` / `xx-tabs-strip` 这类自造卡头类直接报错；② 骨架 CSS 里某容器画了 `border-bottom: 1px` 却没有配套 `.X .tabs { border-bottom: 0 }` 也报错。
- 与 `.mdl-subhead` 同源：弹窗头早就是「容器画线 + `.mdl-subhead .tabs { border-bottom: 0 }`」，这次只是把同一口径补到卡片头。

## D-170 批量改源码禁用 PowerShell `Get-Content -Raw | Set-Content`

- 事故：本轮为把 `ct-card-tabs` 批量改名成 `tabs-bar`，用了 `Get-Content $f -Raw` + `Set-Content -Encoding UTF8`。PS 5.1 默认按系统 ANSI（GBK）解码，UTF-8 中文被打成乱码，且部分 UTF-8 字节对 GBK 非法被替换成 `?` → **5 个 .vue 共 130 行、188 处字符丢失**，Vue 编译器直接报 `Element is missing end tag`。
- 恢复：用 `iconv-lite` 把乱码按 GBK 编回字节再按 UTF-8 解码，找回 99% 内容；剩下每个丢失字节按上下文 + 改造前构建产物（17:47 的 `preview.html`，逐页读出真实渲染文案）逐行还原，共修 130 行。
- 规则：**批量改源码一律用 Node/`edit` 工具（显式 `utf8`）**，不要用 PowerShell 的 `Get-Content`/`Set-Content` 管道；这类文件必须先确认在 git 里有跟踪（本项目 `业务端改造-统一管理中心/src` 是未跟踪目录，所以没有 `git checkout` 可退）。

## D-171 尺寸档默认 normal，不主动降档

- 背景：分页器全站用了 `small`（24px），而卡片里的按钮是 32px、正文 14px，一屏三套高度；用户看图指出「不要用小尺寸的，用正常尺寸即可，没有单独指定小尺寸的都用正常尺寸」。
- 决策：`Pagination` / `Button` / `Input` / `Select` 一律不写 `small` / `size="small"`。降档只允许在用户点名的那一处，并在注释里写明是谁要求的。
- 「它在卡片里 / 表格里」不构成降档理由——这轮就是因为「卡片底部塞分页器」而顺手加了 small。
- 机械兜底：`check-page` 对每处 `small` / `size="small"` 给一条**提示**（不阻断），强制每次都是有意识的决定；`tb-ds-pages` §0.5 新增尺寸档口径 + 自查第 16 条。
- 交付件同步：5 个分页器 + 12 处 `size="small"` 全部去掉，实测分页器 `.pg-item` / `.pg-arrow` / `.pg-size .sel` 全 28px，表格行高不变（58px 双行），表格无横向溢出。

## D-172 应用管理一级目录并入「业务端改造-低代码平台」交付件

- 背景：用户要求「用现有 skill 改造下一个一级目录：应用管理」。原型 `views/workspace/pages/AppCatalog.vue` 同时承载 `应用管理` 与 `应用设计` 两个路由（`isDesign` 分支），并带 8 个弹层 + 6 页签管理抽屉 + 智能体第二数据源。
- 决策：
  - **并入现有交付件**（目录从 `业务端改造-统一管理中心` 改名 `业务端改造-低代码平台`，产物 `低代码平台-改造版.html`），不为单个一级目录再起一份单文件——顶栏一级目录要能真实切换，拆文件后切不过去。
  - 前缀沿用 `ct-`，覆盖「统一管理中心」「应用管理」两个一级目录；`App.vue` 双外壳按 `section` 切换侧栏与面包屑。
  - **卡片图腾的色与图标不再写十六进制**：原型 `APP_COLORS` 是 8 个字面色，这里换成 `src/data/tones.ts` 的标签色阶变量轮转（`ToneStyle`），图标按种子从字面量池 `APP_ICONS` 取。页面里 `/color` 全站只剩 `:style="app.tone"`。
  - **管理抽屉宽 920**（照原型 `size="920px"`），不是 `lg`(560)：560 下 5 列表格必出横向滚动、状态列被切掉。
- 页签面板：`AppManageDrawer` / `ReleaseDialog` / `CodeAccessDialog` 原型的 `v-if="tab===x"` 链一律改成 `.ct-ws-panels > .ct-ws-panel.is-active`（网格叠放 + `visibility:hidden`），切页签不再销毁重建、不再丢表单值（AGENTS.md H1–H5）。样式只对 `.ct-ws-panels` 的直接子级生效，避免把单独当普通容器用的 `.ct-ws-panel` 一起隐藏。
- 弹层表单：标签压在控件上方（对齐中台 `Form` 的 `layout: vertical` 默认值），栅格 `minmax(280px,1fr)` → ≥600px 两列、窄弹窗自然一行一个。

## D-173 校验器补 5 条「假问题/真漏洞」

- 背景：把 `check-page` 指向应用管理交付件，14 条报警里有 4 类误报、1 类漏检。误报会让校验器失去信任（被无视的规则等于没有规则）。
- 改动（都在 `scripts/verify-skill-examples.mjs`）：
  1. reset 判定先剥 CSS 注释——`ct.css` 里「别抄 reset，抄漏会少 box-sizing」这段说明文字本身被当成 reset 片段，报「抄了一半」。同时把三个选择器正则改成锚行首，`body` 不再匹配到 `.is-body { margin: 0 }` 这类无关规则。
  2. 根节点判定允许 `class="page xxx"`（原来只认 `class="page"`）。
  3. 本地 `.vue` 组件（`../components/.../Xxx.vue`）不再被当成「未从组件库导出的组件」。
  4. `<Icon :name="app.icon">` 这类数据驱动写法降为提示（模板里写不了字面量），**同时补上真正的兜底**：扫描交付件 `src/**/*.{ts,vue}` 里所有 `icon: '…'` 字面量并对着图标注册表校验。这条一上线就抓出 `nav.ts` 里 `gauge` / `apps` 两个不存在的名字（运营管理、应用工作空间两个分组图腾一直在渲染成 `?`）。
  5. 具名插槽归属改成「最近的自定义组件祖先」：`<Modal><Empty><template #extra>` 不再算成 Modal 的插槽。
- 顺带：`Drawer.vue` 改 `defineModel` 后知识库指纹过期，跑 `npm run skills:build` 重建（`verify-skill` 10 条断言恢复全绿）。

## D-174 P0 第一批：页签面板硬规则 / 数据文件图标校验 / 弹层表单与宽度口径

- 背景：改造「应用管理」一级目录时暴露的四类问题（页签面板 `v-if` 链、数据文件里的图标名、弹层表单标签左列、弹层宽度拍脑袋），在 skill 里只有「弹窗」半条口径，校验器一条也拦不住。用户拍板按 P0 顺序补。
- 决策：
  - **P0-2 页签面板升级为硬规则**：`check-page` 拦两种写法 —— ① 面板元素自己带 `v-if` 比较页签变量；② 整份文件没有「`panels` 容器 + `is-active` 切换」却用 `v-if` 链。外加 CSS 侧：对面板用 `display:none` / `opacity:0` 直接报错，叠放规则没写 `panels >` 给提示。判定不绑死类名前缀（`ct-ws-` / `st-` / `lc-mg-` 都认），只认「容器 + is-active」这个形态。
  - **P0-3 数据文件图标池纳入校验**：`check-page --dir` 会顺带扫同项目 `src/**/*.{ts,vue}` 的 `icon: '…'` 字面量。上线即抓出 `nav.ts` 的 `gauge` / `apps`（分组图腾一直渲染成 `?`）。
  - **P0-4/P0-5 写进 `tb-ds-pages` §3.1**：弹层表单标签压在控件上方、栅格 `minmax(280px,1fr)`、禁止固定标签宽度；弹层宽度照原型（`Drawer` 收数字、`Modal` 取够用档），弹层里有 `DataTable` 时不许用 `lg`(640)。校验器对「弹层里有表格却没给足宽度」「弹层里手写表单行」给提示。
  - **自查清单重排为 22 条**（原来 15/16 各出现两次，编号重复无法被引用），新增第 19~22 条对应上述四条。
  - **`verify-skill` 加第 11、12 条断言**：`tb-ds-pages` 里「`visibility:hidden` / `panels >` 限定 / 二级页签同口径」「竖排标签 / minmax(280px,1fr) / 宽度照原型」任一条被删就报错 —— 规则最容易在后续编辑里被删成半条。成功信息改为按 `KNOWN_CHECKS` 计数，不再写死「10 条」。
- 连带修（交付件，需重新验收）：`04-detail.vue` 示例本身在教 `v-if` 链（新规则一上线就抓到）；`AccessDialog` 三个页签改常驻（切页签高度 672px 不变、表单值保留）；`FlowHistoryDialog` `lg`(640) → `xl`(820)（原型 `min(1500px,96vw)`，Modal 只有四档）。
- `AGENTS.md` 补 H2b：隐藏规则必须限定父级 + 抽屉/二级页签同口径。

## D-175 P1 第一批：清点工具能数弹层与路由，口径写进 skill

- 背景：改造「应用管理」时，`skills:inventory` 把 `views/workspace` 算成 51 个页面、8 个弹层显示 `—`、`AppCatalog.vue` 同时是应用管理与应用设计却只算一页。清点表是「防漏做」的第一道闸门，数错就等于没有闸门。
- 改动（`scripts/page-inventory.mjs`）：
  1. **分类三层**：页面（在 `pages/` 或挂路由）、弹层（被页面 import 且文件名像 Dialog/Drawer）、普通子组件（其余被引用的）。`views/workspace` 从 51「页面」收敛为 **6 页 + 23 弹层 + 24 子组件**。
  2. **路由索引**：解析 `views/<模块>/routes.ts` 的 `component: () => import()` + `meta.title`，一个文件挂多条路由全部列出（`/workspace` 应用管理、`/workspace/design` 应用设计）。
  3. **弹层挂回页面 + 二级组件**：`ReleaseOperationsDialog → ReleasePanel` 的页签在二级文件里，不追下去会看到「4 个页签的弹窗显示 0 页签」。
  4. **页签/表格识别补三种形状**：`const tabs = [{id,name}]`、`constants.ts` 里 `export const MANAGE_TABS`（组件只 import）、模板硬编码 `<button @click="tab='x'">标签</button>`；表格补原生 `<table><th>`。
  5. **标题取路由 `meta.title` 优先**：`AppDesigner.vue` 的 `<h1>` 也叫「应用管理」，不换会与 `AppCatalog.vue` 撞名，`--against` 互相错配（实测 58 个假缺口 → 5 个真缺页）。
  6. `--route` 收窄；`--nav` 与 `--src` 重叠时文件去重（路由曾算两遍）。
- 改动（`scripts/verify-skill-examples.mjs`）：`--against` 加 `--route`；**挂多条路由的条目把「缺按钮/页签/表格」降级为提示**（清点表里是并集，逐条比对必然一片红），报错只留给「这条路由真没交付」。
- skill：`tb-ds-pages` §0.2 清点表从三层扩到**四层（加弹层层）**，补三条读表要点（数量对账先核、一文件多路由按路由还原、弹层页签常在别的文件）；§0.3 补「模块侧栏 vs 全局菜单」裁决表与一级目录溢出处理；新增 §1.1 目录/卡片墙四条硬口径（KPI 一行排满 `minmax(160px,1fr)`、KPI 取数口径、图腾区分度、双视图只留一个分页器）、§2.1 空态双分支；自查 22 → **25 条**；`verify-skill` 加第 13 条断言（这四条口径任删即报错）。`acceptance.md` §0.5 补「数量对账四行 + `--against` 必须带 `--route`」。
- 遗留（本轮未做）：`FlowHistoryDialog` 原型是**流程画布 + 节点**（`ws-flow-canvas`），交付件里被我做成了 4 列表格 —— 形态不一致，需在下一轮界面修复时改回画布。

## D-176 P2 第一批：组件已知限制写进 skill + Modal 支持数字宽度

- 背景：改造应用管理时踩到的坑全是「组件 API 与直觉不符」，api.md 只写 props 不写限制，AI 照样踩第二遍；`Modal` 只有四档宽度，原型给 `min(1500px,96vw)` 时永远差一截。
- 决策：
  - **限制写进 `tb-ds-components` §7 / §5**（而不是 api.md——那是 `skills:build` 生成的，手改会被覆盖）：Modal 的 `footer` 与 `#footer` 互斥、Drawer 的 `open` 绑定口径、`Dropdown` 触发器不能嵌 Button、`Tabs` 页签项不接受拖放、`Tag` 无 `neutral` / `Alert` 无 `info`、`readonly` 必须写 `read-only`（小写会掉成透传属性、输入框其实还能编辑）。
  - **`Modal` 加 `width?: number`**：数字走行内 `width` + `maxWidth: calc(100vw - 32px)`（只写 width 会被 `.mdl` 的档位 `max-width` 截住，看起来像没生效）。四档 `size` 保留不动。交付件里 `发布操作`、`固定版本流程` 两个弹窗按原型改成 `:width="1180"`。
  - **`verify-skill` 加第 14 条断言**：`Modal` / `Drawer` 必须都用 `defineModel<boolean>('open')` —— 这条靠人记不住，只能机器守。
  - **`tb-ds-tokens` 补「装饰色」条目**：卡片图腾 / 磁贴 / 图标底色用 `--color-tag-<hue>-bg/-text` 轮转，禁止十六进制，也禁止拿主色当装饰色（主色代表「可操作」）。
- 连带：`FlowHistoryDialog` 从表格改回原型形态（流程画布 + 节点属性面板，含 节点设置/字段权限/高级设置 三个只读面板）；面板叠放规则按新口径写成 `.ct-flow-panels > .ct-flow-panel:not(.is-active)`，校验器当场扫出第一版没写 `>`。
- 产物：`低代码平台-改造版.html`、`vue-组件库/index.html` 均重出。

## D-177 P2 收尾：不加 `Tag`/`Alert` 档位，改把语义映射写进 skill

- 背景：P2-16 原本要「补上 `Tag` 没有 `neutral`、`Alert` 没有 `info`」。核规范后发现**这两档本来就不该有**：
  - `src/data/variables.ts` 的 `tagTones` 给 10 个色调各绑了一个业务语义（`lime` = 已归档 / 已关闭 / 历史数据），规范里没有「中性灰」这一档；
  - 规范站 `AlertPage` 自己的 4 档就是 `primary`（标「信息」）/ success / warning / danger。
- 决策：**不动组件、不动色板**（新增档位等于改规范 + 改 `colors.ts`/`global.css` + 重建 Obsidian，收益只有「少记一个映射」）。改为把映射写进 `tb-ds-components`：§7 第 11 条改成「枚举不是缺口，是有语义的」，新增 §7.1 十色语义表 + `Alert` 四档说明；§5 反模式行同步纠正（原来写「要灰用 blue」，是错的）。
- 顺带修正自己的一处误用：`FlowHistoryDialog` 的「只读」标签从 `amber`（= 待处理 / 临期提醒）改成 `lime`（= 历史 / 只读 / 草稿），颜色语义才对齐。
- 产物：`低代码平台-改造版.html` 重出（1 行标签色变化）。

## D-178 方案 B：边框族与填充族彻底分离（删两个跨族别名）

- 背景：用户先问「指标卡片和页签底部分割线分别用什么 token」，答案是卡片 `--color-border-light`、页签线 `--color-fill-2` —— **同一条视觉上的线，两个不同的族**。追问后发现根因是两个别名把两族缝在一起：`global.css` 里 `--color-border: var(--color-border-2)`、`--color-border-light: var(--color-fill-2)`。全仓统计：**线用了 `fill-*` 70 处、填充用了 `border-*` 36 处、引用 `--color-border-light` 248 处、引用 `--color-border` 75 处**。之所以长期没人发现，是因为亮色下 `fill-4` 与 `border-1` 同值、暗色下 `fill-2` 与 `border-1` 同值 —— 混着写当期不出错，改主题才错位。
- 候选：A 只切断别名依赖（视觉零变化）／B 严格按阶梯分离（线 = `border-1..4`、底 = `fill-1..4`）／C 只写文档。**用户选 B**：宁可这一轮亮度变一点，也不要「这个线到底用哪个 token」继续靠猜。
- 决策：
  1. **删除两个跨族别名**（`--color-border`、`--color-border-light`），token 总数 235 → **233**；`--color-border-translucent-soft/normal/strong` 保留（它们只画线，语义本来就单一）。
  2. 替换口径：线用 `fill-*` → `border-1`（70 处，浅色 `#eff0f3` → `#e0e1e6` 加深一档，暗色不变）；填充用 `border[N]` → `fill-4`（36 处）；填充用 `border-light` → `fill-2`（2 处）；别名 `border-light` → `border-1`（248 处）、`border` → `border-2`（75 处）。
  3. **1px 分隔条不是「背景」**：`.st-header-divider` / `.st-editor-divider` 原来用 `width:1px` + `background` 画线，改成 `height:16px; border-left:1px solid var(--color-border-2)`。判断标准是「这块颜色在表达边界还是表达区域」，前者归 border 族。
  4. **校验器兜底**：`verify-skill-examples.mjs` 新增 `borderFillMessages()`，在**骨架 CSS 与每个页面文件的 `<style>`/`style=`** 里双向拦（`border*: var(--color-fill-N)`、`background*: var(--color-border-N)`、两个已删别名回潮）。负向验过 3 条全报。
  5. `tb-ds-tokens` §1.1 把「分隔线」一行拆成 **画线** / **铺底** 两行，硬规则第 6 条写死「两族不许互借」+ 说明「为什么混用当年看不出来」。
- 遗留风险：浅色下所有卡片描边、表格行线、页签底线都深了一档（`#eff0f3` → `#e0e1e6`），已逐屏目测（应用管理列表页）可接受；以后若嫌重，只能调 `--color-border-1` 的值，**不许**再把线改回 fill 族。
- 产物：`交通帮中台设计规范.html`、`vue-组件库/index.html`、`低代码平台界面/index.html`、`数据底座平台界面/index.html`、`业务端改造-低代码平台/低代码平台-改造版.html` 全部重出。

## D-179 页签 md 档高度 40 → 46（全局统一）

- 背景：用户看应用管理卡片头的页签条，觉得偏窄，要求改 46px。测量结果：`.tabs-bar` 整条 **41px** = `.tabs-item` 40 + 1px 通栏分割线，上下无 padding。
- 候选：① 页签项 46（整条 47）② 整条 46（页签项 45）。**用户选 ①**；范围选 **全局中台 md 档**（不是单页覆盖）。
- 决策：只改 [pages.css](src/styles/pages.css) `.tabs-item` 的 `height` 一处（`40px` → `46px`）。理由：其它形态各自有独立高度，改基础规则不会波及；页签引导条由 `utils/tabsIndicator` 量测写入，高度变化自动跟随，不需要额外偏移量。
- **不受影响的变体**（已实测）：卡片式 `is-card` 36、胶囊分段 `is-segment` 28、可关闭 `is-page` 32、行内小号 `is-sm` 32（`--size-control`）、竖排 `is-vertical` 32。
- 影响面实测：
  - 应用管理卡片头：41 → **47**，指示条仍贴底；
  - 应用管理抽屉 9 个页签（含二级）逐个切换：抽屉 768、面板盒 719、无溢出 —— 高度锁定未被 6px 打穿；
  - 低代码平台「应用管理」弹窗：页签 46、副标题区 47、内容区 562 → 556，无溢出；
  - 设计器模块页签（7 个，1024 宽换 2 行）：112 → 124，父容器流式，无溢出。
- 未做：`is-card` / `is-page` 没有跟着上调。它们是不同外观（卡片顶、可关闭标签），一起变高会让详情页分区和编辑器标签也变厚重，用户没有要求；将来若要统一，必须单独确认。
- 产物：`交通帮中台设计规范.html`、`vue-组件库/index.html`、`低代码平台界面/index.html`、`数据底座平台界面/index.html`、`业务端改造-低代码平台/低代码平台-改造版.html` 全部重出；`spec:obsidian` 已同步。

## D-180 块间距塌成 0：新增 `.stack` 骨架原语 + 可执行的「间距体检」

- 背景：用户指出「代码扩展与独立应用接入」弹窗里，按钮行压在多行文本域底边上、结果框贴着「执行本地试算」按钮，**都是 0px**。
- 实测（dev 5181，逻辑扩展页签）：`.ct-ws-grid2` 两列各 371.5px、grid `gap: 12px`；但**两列的 `display` 是 `block`、`gap` 是 `normal`**，列内相邻块间距 `h3→textarea 0`、`textarea→按钮行 0`、`label→按钮行 0`、`按钮行→pre 0`。四对全是 0。
- 根因：**间距靠子元素 margin 顶，而父容器没有纵向 gap**。reset 已把 `h1~h6 / p / pre` 的 margin 归零（`.ct-ws-panel h3 { margin: 0 }`、`.ct-ws-code { margin: 0 }`、`.ct-ws-hint { margin: 0 }`），组件根（`.ds-textarea-wrap`）也不继承外部 margin → 「有 margin 的碰巧有间距，没 margin 的立刻贴死」，同一列里一半正常一半 0。这与 D 系列早前「`DataTable` 多根组件吞掉 `style="margin-top"`」是同一个坑的两个面。
- 决策：
  1. **中台新增纵向块容器骨架**，随 `ds-vue.css` 发布，三档都自带 `display:flex; flex-direction:column; min-width:0`：`.stack`（gap 16）/ `.stack-tight`（12）/ `.stack-loose`（24）。放在 `global.css` 紧邻 `.card`；`build-vue-css.mjs` 的 `SKELETON_CLASSES` 登记三个类名，否则抽不进 `ds-vue.css`。
  2. **修本次缺陷**：`CodeAccessDialog` 两处 `ct-ws-grid2` 的列加 `class="stack-tight"`（12px，与列间距一致），四对全部变 12px。交付件原有的 `ct-stack` / `ct-stack-tight` 保留但标注「新页面改用中台类」。
  3. **skill 侧**：`tb-ds-pages` 新增 **§0.6 块间距只认父级 gap**（症状 / 成因 / 写法 / 三条禁令 / 自检），并把原来散在 §0.5 的一条要点与「节奏三档」收进去（避免两处说同一件事）；自查表加第 26 条。`tb-ds-components` §5 反模式加一行。
  4. **验收可机器执行**：`references/acceptance.md` 新增 §11「间距体检」——一段粘进 Console 就能跑的脚本，遍历内容区容器，输出「贴死 0px」的相邻块对，期望 `[]`。为什么不进静态校验器：这条病的判据是「渲染后的间距」，静态只能看「有没有写 gap」，而有 gap 也可能漏在列内部（正是本次形态）；另外 `> * + * { margin-top }` 这种写法在组件内部（`.inp-field`、富文本正文）是合法的，静态一律拦会误报一片。
  5. **`verify-skill` 加第 15 条断言**：§0.6 必须存在且含 `.stack-tight` / 「多列布局的每一列自己也要 stack」/ 禁令；`acceptance.md` 必须留「间距体检」与可执行脚本（`console.table`）。规则被后续编辑删掉会直接报错。
- 全量扫描结果（dev 5181）：代码接入 4 个页签、应用管理抽屉 9 个页签、访问 12 个页签、发布 13 个页签、主列表页 —— **0 处**。
- 遗留：`.card` / `.section-head` 仍是 margin 模式（改动面太大，且它自带 `padding: 24` 时视觉正常）；新写的内容块一律走 `.stack`，`.card` 不要在内部再叠 `.stack` + `.section-head`（会双倍间距）。

## D-181 应用图标统一为「渐变圆角磁贴 + 纯白图形」（以设计稿为准，不以既有实现为准）

- 背景：用户给定参考图（工作台原型）作为后续所有应用图标的风格基准，要求把「我的应用」「产品管理」「应用管理卡片墙」及其它所有展示应用图标的位置统一过来，并写进 skill。用户明确：**即使低代码平台已经是渐变风格，也不以它为参考，以设计稿为准**。
- 从参考图实测（768×4369 原图，逐块采样 88px 磁贴的上下边）：
  - 渐变方向是**垂直上浅下深**（同一行左右同色 → 不是 135° 对角）；
  - 端点色（橙 `#FF9048 → #FD741A`、蓝 `#6CA9FF → #388BFD`、绿 `#5FD5A1 → #29BD85`、紫 `#9A8CFF → #7C6AFE`、红 `#FE6E65 → #FD5B50`）→ **下端≈同族实色，上端≈实色混白 22~24%**；
  - 圆角半径约 30.6/88 ≈ **35%**；图形纯白线条，占容器约 50%。
- 决策：
  1. `--app-tile-{tone}` 由「135° + 混白 28%」改为 **`180deg` + 混白 24%**（即 76% 实色），覆盖面从 7 色扩到 **10 色**（补 `blue` / `pink` / `lime`），与 `--color-tag-*` 一一对应；仍只在 `:root` 定义一次，暗色不覆写（磁贴自带对比）。
  2. 新增中台骨架 **`.app-icon`**（40 / `.is-sm` 24 / `.is-lg` 48 + 10 个 `is-<tone>`），默认底色 `--app-tile-blue` 兜底；写进 `global.css` 并在 `build-vue-css.mjs` 的 `SKELETON_CLASSES` 登记，随 `ds-vue.css` 发布。
  3. 交付件：`data/tones.ts` 的 `TONE_STYLES` 改为 `{ background: 'var(--app-tile-<tone>)', color: 'var(--color-white)' }`（10 色轮转），`.ct-ws-icon` / `.ct-tile-icon` 同步改成磁贴口径（圆角 12 / 8、白图形、无浅底）。产品管理 / 我的应用的磁贴 36 → **28**，内部图形 18 → 16（容器缩了，图形不跟着缩会溢出边距）。
  4. **skill**：`tb-ds-tokens` 新增 **§1.1.1 应用图标磁贴（唯一画法）** 并把原「装饰色」条目拆开——图标归磁贴、非图标装饰块才用 `-bg`/`-text`；`tb-ds-pages` §1.1-3 与自查第 24 条改成 `.app-icon is-<tone>`；`tb-ds-components` §5 反模式加一行；`acceptance.md` 增加「取 `backgroundImage` 必须是 linear-gradient、`color` 是白」的实测项；`verify-skill` 加第 16 条断言（tokens 必须写 `--app-tile-` / `.app-icon` / 上浅下深，pages 必须提 `.app-icon`）。
- 未做（用户明确划界）：`src/低代码平台界面`（studio）的 `.st-app-icon` 不动；它引同一份 `--app-tile-*`，所以会跟着变深一点点，但类名与结构不动。
- 遗留：参考图的紫/蓝偏亮（`#7C6AFE` / `#388BFD`），我方取 `--color-tag-purple-solid`（`#8E4EC6`）与 `blue`（`#1A66FF`），色相接近但明度略低——这是沿用既有色板的结果，若要完全对齐参考图需另立「磁贴专用色阶」，暂不做。

## D-182 外壳滚动归属：只有内容区滚，且滚动条不因浮层而消失

- 背景：用户指出交付件的「应用管理」是**整页滚**（顶栏、侧栏、面包屑跟着走），并要求「弹窗开关不能因滚动条消失而改变背景宽度」。
- 实测（dev 5181，1024×768）：
  - `document.scrollHeight 2336 / clientHeight 768` → document 在滚；
  - 滚 800px 后 `.ct-hostbar` top = **-800**、`.ct-aside` top = -736、面包屑 top = -736 —— 三者全被卷走；
  - 当天花板原因：`.ct-app { min-height: 100vh }`（被内容撑高）＋ `.ct-main-body` 没有 `overflow-y`。
- 决策（三层骨架，缺一层就整页滚）：
  1. 外壳：`height: 100vh; height: 100dvh; min-height: 0; overflow: hidden`（`.ct-app`）；
  2. 中间 flex 层：`min-height: 0`（`.ct-main`；`.ct-body` 原本已有）；
  3. 内容区：`flex: 1 1 auto; min-height: 0; overflow-y: auto; scrollbar-gutter: stable`（`.ct-main-body`）。
- 滚动条抖动（第二个问题）：
  - 内容区 `scrollbar-gutter: stable` → 筛选后列表变短、浮层打开时卡片宽度不变（实测 `clientW 799 / offsetW 814 / scrollbarW 15 / cardLeft 250` 在「关闭态 / 打开弹窗 / 再关闭」三态完全一致）；
  - `OverlayShell.lockBodyScroll` 增加宽度补偿：锁前记录 `innerWidth - clientWidth`，锁时补 `padding-right`，解锁恢复原值（兜老浏览器与「整页真的会滚」的页面）；
  - **明确不加** `html { scrollbar-gutter: stable }`：整屏不滚的外壳会被它永久挤窄 15px。这条取舍写在 `global.css` 该位置的注释里，防止后人又加回来。
- 规范侧：
  - `tb-ds-pages` §0.3 增加一段「滚动归属」（三层 + 反例 + 指向验收）；
  - `references/acceptance.md` 新增 §12「外壳滚动归属与滚动条稳定」：三层表格、Console 实测脚本（判定 `docScrolls=false / fixed=true / gutter=stable`）、弹窗开关宽度比对、三条反例代码；
  - `tb-ds-components` §7 加第 12 条：浮层已锁 body 并补偿 padding，页面不许再自己写 `body { overflow: hidden }`；
  - `verify-skill` 第 17 条断言：§0.3 必须含 `100dvh` / `min-height: 0` / `scrollbar-gutter: stable`，acceptance 必须含 §12 与反例。
- 顺带确认：`studio.css`（`.st-app` + `.st-content`）与 `app-shell`（`.app-shell`，数据底座复用）本来就是对的，只有交付件的 `ct-` 壳写错。

## D-183 「图标 + 文本」垂直对齐：统一到一个行高变量，验收按行盒不按墨迹

- 背景：用户指出「只有标题的提示框，文字和图标顶对齐」。核查 Alert（双行 / 单行）、Message、Modal 标题三处。
- 实测（`getComputedStyle` + canvas 墨迹，dev 5173）：
  | 形态 | 图标盒高 | 文本行高 | 中心偏差 |
  | --- | --- | --- | --- |
  | Alert 双行 | 19.59 | 19.6 | 0 |
  | Alert 单行 | 19.59 | 19.6 | -0.5 |
  | Message | 21 | 21 | 0 ~ -0.7 |
  | Modal 标题 | 26 | 26 | 0 |
- **查出的真问题**：三处都是「图标盒高与文本行高各写一个倍数」——`.alert-icon: calc(14*1.4)` 与 `.alert-title: line-height 1.4` 靠巧合相等；`.msg-icon: calc(14*1.5)` 同样；而 `.mdl-icon: calc(17*1.5) = 25.5` 与 `.mdl-title: line-height 26px` **本来就差 0.5px**。一旦有人调字号或倍率，错位立刻出现，且症状表现为「图标顶对齐」这种极难归因的观感问题。
- 决策：
  1. 每个组件定义一个行高变量，**图标盒高与文本行高都引用它**：`--alert-line`（`calc(fs*1.4)`）、`--msg-line`（`calc(fs*1.5)`）、`--mdl-title-line`（26px，定义在 `.mdl` 上供图标与标题共同继承）。
  2. 单行形态（无描述、无操作）容器改 `align-items: center`：`.alert:not(:has(.alert-desc)):not(:has(.alert-actions))`。多行仍 `flex-start`（图标对齐标题首行）。
  3. **不做 0.5px 光学补偿**（用户确认）：按行盒对齐是正确基准；按墨迹量出来的「长串偏低 0.5px」是含标点的字体度量现象，补偿会让「信息 / 成功」这类两字标题反向错位，换字体与换语言也会失效。
- skill：`tb-ds-components` §7-13（图标盒高必须引用行高变量 / 单行 center / **验收按行盒不按墨迹**）；`acceptance.md` 增加三组配对的高度比对项；`verify-skill` 第 18 条断言（`pages.css` 必须含 `--alert-line` 与单行 `align-items: center`）。

## D-184 选择器下拉的选项色：对齐 Dropdown 口径（text-1 + hover fill-2）

- 背景：用户指出选择器下拉面板「默认文字颜色用主文字色，悬停的灰色背景加一阶的灰色」。
- 核查发现是**两个浮层口径不一致**：`.ds-dropdown-item` 早就是 `color: var(--color-text-1)` + hover `--color-fill-2`；而 `.sel-option` 是 `color: var(--color-text-2)` + hover `--color-fill-1`。
- 决策：
  1. `.sel-option` 文字色 `--color-text-2` → **`--color-text-1`**（选项是「可选项」不是次要说明，用 text-2 整列发灰）；
  2. 悬停/键盘高亮底 `--color-fill-1` → **`--color-fill-2`**（`fill-1` #f6f7fb 与白底弹窗几乎同色，看不出鼠标在哪一项）；
  3. ~~顺带补 `.sel-option.is-selected:hover` → `--color-primary-bg-hover`（原来选中项悬停底色冻结，没有任何反馈）。~~ **当日撤回，见下方修订。**
- 实测（dev 5173）：选项 `color` = `rgb(30,31,36)`（= `--color-text-1`），悬停项 `backgroundColor` = `rgb(239,240,243)`（= `--color-fill-2`），移开后恢复透明。
- skill：`tb-ds-components` §5 反模式加一行（并写明 **`Dropdown` 是基准口径**）；`acceptance.md` 加验收项（取 `.sel-option` 的 color / 悬停 backgroundColor 比对）；`verify-skill` **第 19 条断言**（`.sel-option` 块必须是 `color: var(--color-text-1)`、`:hover` 块必须是 `background: var(--color-fill-2)`）。
- 未动：侧栏 `Menu` 仍是 `text-2` + `fill-1`——那是常驻导航，用 text-2 表达一级/二级层级是既有设计，与「浮层候选列表」不是同一类。（这条区别写进了 skill 反模式行，防止下次有人拿这条规则去改侧栏。）

### D-184 修订：已选中项悬停**不加深**（用户当天否决第 3 条）

- 背景：用户看图指出「选中项悬停变成更深的蓝」不可接受——**取消已选之后的悬停色**，注意不是取消已选色。
- 判断：选中底色本身已经承担「这一项被选中」的反馈，再叠一层 `--color-primary-bg-hover` 会让同一列里出现**两种品牌蓝**，且深色块跟鼠标走，看着像「又选中了一行」。悬停反馈只应出现在**未选中**的候选上——那才是「你正要选它」的提示。
- 决策：`.sel-option.is-selected:hover / .is-selected.is-hover` 的底色改回 `--color-primary-bg-subtle`，与空闲态完全一致（不加深、也不翻成灰）。
  - 这条规则**必须保留**（不能只靠删掉它）：`.sel-option:hover` 与 `.sel-option.is-selected` 特异性同为 `0,2,0`，谁在后面谁赢，靠顺序取胜太脆弱，显式写死才稳。
- 实测（dev 5173）：已选中项悬停 `rgb(236,243,255)`、移开鼠标同样 `rgb(236,243,255)`（前后一致）；未选中项悬停仍为 `rgb(239,240,243)`。组件键盘高亮会加 `.is-hover`，规则已同时覆盖 `:hover` 与 `.is-hover`。
- skill：`tb-ds-components` §5 反模式行改为「选中项悬停保持 `--color-primary-bg-subtle` 不变」；`acceptance.md` 对应验收项改为「已选项悬停底色必须仍是选中底，既不翻灰也不加深」；`verify-skill` **第 19 条新增否定断言**（`.sel-option.is-selected:hover` 块出现 `--color-primary-bg-hover` 即报错），已做负向验证（改回旧值立刻报错）。
- 规范站同步：选择器页变量表删掉 `color-primary-bg-hover` 行（该组件不再使用），`color-primary-bg-subtle` 注为「选项选中背景（悬停也不再变深）」，注意事项同步。

---

## D-185 应用设计工作区：7 模块 + 大屏设计器在 Vue 交付件落地

- 背景：用户指出「应用设计」一级目录下的功能其实没做——`App.vue` 用 `<AppCatalogPage v-if="!isCenter" />` 渲染整段 workspace，`ws === 'design'` 与 `'catalog'` 落到同一张宫格，点卡片「设计」只弹一句「本交付件未包含」。
- 决策：**不做占位**。把 `低代码平台界面`（React）里已经做完整的 7 个设计模块 + 数据大屏工作区移植到 Vue 交付件（`ct-` 前缀 + `@jiaotongbang/ds-vue`）。
- 分层：
  1. **数据层零改动复用**（约 4,800 行）：`src/design/data/` 直接承接 11 个 TS + `screen/` + `geo/chengdu.json`，只替换两处框架耦合（`studioState` 的 `useSyncExternalStore` → Vue `reactive`；`screenStyle` 的 `CSSProperties` 改从 `vue` 导入）。**不重写数据**，避免与 React 版语义漂移。
  2. **外壳 `DesignWorkspace.vue`**：全屏层 + 应用身份 + 草稿状态 + 7 模块页签。把 `WsApp` 适配成模块认的 `ProtoApp`（`title/desc/tags/...`），使模块可以照 React 契约移植。
  3. **模块组件自持状态**：页面/模型/流程/接口各自的种子在模块内，通过 `emit('dirty')` 回传未保存状态。没有引入全局 store —— 一个巨型 store 会让 8 个模块互相耦合，且 Vue 侧没有 `useSyncExternalStore` 那套需要收敛的场景。
- 契约（写进各模块 prompt，防止各写一套）：`:app="designApp"` + `@dirty`；大屏由 `PagesModule` 内 `ScreenStudio` 承接，props `{ app, doc }`、emits `dirty/back/save/release`。
- 交互形态：**全屏弹窗**（照 React 版原型），不是独立页面。关闭即回宫格，宫格属于 `#/workspace/design`。
- 「应用设计」宫格与「应用管理」宫格的差异按原型：标题与描述不同、**无 KPI 卡**、页头多一个「从 Excel 创建」。
- 已知取舍：
  - 并行移植由多个 agent 完成，**必须逐个文件核对 git status**：本轮抓到一处越界改动（改了 `ProductListPage` / `WorkAppsPage` 并新增 `tileIcons.ts`，还引入 5 条 `<Icon :name="fn()">` 硬校验错误），已整体回退。
  - 大屏 `screen` 文档目前在 `PagesModule` 内（应用级语义一致），若要接外壳「保存草稿」需提升作用域。
- 影响面：新增 `src/design/`（59 文件 / 24,118 行）；改 `App.vue`（不改）、`AppCatalogPage.vue`（`isDesign` / `openDesign` / `DesignWorkspace` 挂载）；`tones.ts` 增 `toneNameAt/toneNameOf`。
---

## D-186 满屏弹层必须留边（用户明确否掉纯满屏）

- 背景：应用设计工作区首版做成 `position: fixed; inset: 0` 铺满视口。用户要求参考 `低代码平台界面` 里同一个弹窗的约束，并明确「以后请不要出现纯满屏不留空隙的设计」。
- 口径（照原平台 `st-modal`，已实测）：外层 `display: grid; place-items: center` + 遮罩 `--color-mask`；面板 `width: calc(100vw - 32px)`、`height: calc(100vh - 24px)`、`border-radius: var(--radius-xl)`、`box-shadow: var(--shadow-hover)`、`overflow: hidden`。
- 已知边界：这条约束**不适用于** `Modal` / `Drawer` 组件（它们自己管尺寸档）；只约束「页面自己造的全屏层」。确认类小弹窗、内容区是画布/编辑器的整屏型弹层同样适用——留 16/12 的边不会妨碍画布。
- 强制手段：`verify-skill-examples` 对「模板里有 `role="dialog"` 但样式里没有 `calc(100vw - …)`」直接报错（已负向验证）；`acceptance.md` §13.1 给量测脚本。
---

## D-187 图标位禁止用字符，按钮只留一个图标，弹层必须锁背景滚动

- **字符不算图标**：`＋ 新增`、`‹ 返回`、`数据管理 →`、`{{ name }} ▾`、页签 `label: '〈/〉'` 一律改 `icon` 属性或 `<Icon>`。理由：字符尺寸跟字号走（不是 16/20 那套 token）、换字体就变形、读屏会把符号念出来。SKILL 里「图标只有唯一来源 `src/icons/`」这句话此前只是原则，现已落成 `verify-skill-examples` 的正则硬拦（`<Button>` 文本含符号、页签 label 是纯符号）。
- **一个按钮只留一个图标**：`<Button icon="arrow-left">‹ 全部租户</Button>` 这种「属性一个、文字再打一个」是明确的重复。同时有 `icon` 属性 + 文字含 `‹›←→` 直接报错。
- **带蒙层的弹层必须锁背景滚动**：锁的对象不能只有 `body`。本项目外壳 `.ct-app`（100vh + overflow hidden）之下有唯一滚动容器 `.ct-main-body`，必须一起锁；关闭时恢复原值。`body` 还要补 `padding-right = innerWidth - clientWidth`，否则锁定时滚动条消失会让整页横向抖一下（与 D-182 同一套补偿思路）。
- **验收方法**：`overflow: hidden` 的元素仍接受 `el.scrollTop = 400`，所以「设一下看变不变」是假验证，必须用真实滚轮（Playwright `mouse.wheel` 或人手滚），已写进 acceptance §13.4。
### D-186 订正：留边是 120px / 90px，不是 32px / 24px

- 用户实测反馈「上下左右留白和你做的不匹配」后复查产物 CSS，发现原平台 `.st-modal` 有**两条同名规则**：
  1. 基础条：`width: calc(100vw - 32px); height: calc(100vh - 24px)`
  2. **覆盖条**（在 `studio.css` 第 4957 行，后加载生效）：`width: calc(100vw - 120px); height: calc(100vh - 90px); max-width/max-height` 同值
- 我第一次只读到第 1 条就抄了，于是做出「左右 16 / 上下 12」——比参考紧得多。**教训：抄口径前先看产物里实际生效的是哪条**（同名规则可以有多份，后写的覆盖前面的）。
- 正确口径：左右各 60、上下各 45。实测对齐：1024×768 视口下参考 904×678、我的 904×678（完全一致）；1440×900 下 1320×810。
- 同步范围：`DesignWorkspace.vue`、`tb-ds-pages` §6、`tb-ds-components` §5、`acceptance.md` §13.1（判定改为 gapX=60 / gapY=45）、`verify-skill` 第 20 条、`verify-skill-examples` 6b2c。
---

## D-188 自造弹层的层级只能用 token，不许手写数字

- **问题**：`.ct-designer-layer` 写 `z-index: 1400`，而中台 `Modal`/`Drawer` 浮层是 `var(--z-modal)` = 1010 → 工作区里点开的弹窗全被盖住（看起来「点了没反应」）。
- **决策**：自造的全屏工作区/页面级遮罩一律用 `var(--z-mask)`（1000），落在 `--z-modal`（1010）之下；`--z-message`（1200）留给全局提示。四档 token 之外不许新增数字。
- **判据**：`position: fixed` 的块里出现 `z-index` 数字 ≥ 100 就是错的（局部层叠的 30/2 这类不在此列，它们不跨组件）。
- **强制**：`verify-skill-examples` 6b2f 直接 fail；`acceptance.md` §14 给量测脚本与 token 表；`tb-ds-components` §5 反模式一行。
- **影响**：仅 `DesignWorkspace.vue` 一处；其余 design 模块的 `z-index: 30 / 2` 是画布内部的局部层叠，保持不动。