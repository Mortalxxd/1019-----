# 低代码平台 · 中台规范改造版

用 `tb-ds-*` 四个 Skill + `@jiaotongbang/ds-vue` 组件库，把业务端「统一管理中心」与「应用管理」两个一级目录**连宿主外框一起**按交通帮中台规范重画的独立交付件。业务端源码只读、未改动一行。

## 怎么打开

| 用途 | 路径 / 命令 |
|---|---|
| **交付物（推荐）** | `低代码平台-改造版.html` — 单文件，双击即用，无依赖 |
| dev 调试 | `npm run dev:lc` → `http://localhost:5181` |
| 构建 | `npm run build:retrofit-lc`（仓库根目录执行） |
| 入口 | 顶栏一级目录 `统一管理中心`（=`#/center`）、`应用管理`（=`#/workspace`） |

> 构建链在这台机器上会间歇以 `0xC0000409` 静默退出（`vue-tsc` 之后 spawn `vite` 时），失败重跑即可；脚本已先 `rmdir dist` 降低概率。

## 这次改了什么（相对第一版）

第一版只做了 5 个页面、自己另画了外壳、把宫格当列表画、把整页详情做成弹窗。这一版按清点表逐条补齐：

| 项 | 第一版 | 现在 |
|---|---|---|
| 宿主顶栏一级目录 | 无 | 首页 / 统一管理中心 / 应用管理 / 应用设计 / 应用市场 / 应用模板 / 表单开发 / 表单设计 / 报表 +「更多」6 项原有能力 |
| 顶栏右侧 | 只有亮暗切换 | 通知 / 主题 / 布局 / 用户菜单（租户二管理员） |
| 侧栏 | 5 项平铺 | 3 组可折叠（工作台 / 运营管理 / 平台工具）+「统一身份与服务」页脚 |
| 页头 | 无 | 面包屑（含分组前缀）+「待办」角标 + 浮层（前 4 条 + 查看全部） |
| 页面数 | 5 | 8（补 配置产品 / 系统管理 / 数据底座占位 / 低代码平台占位） |
| 我的应用 | 行式列表 + 3 张统计卡 | 「我的 / 全员」两个**宫格**分区，各带数量，入口磁贴按 seed 取色 |
| 产品管理 | 表格 | 三个页签都是**宫格**（产品配置 / 已发布版本 / 用户须知） |
| 租户详情 | 弹窗 | **整页切换**（‹ 全部租户 / 账号体系 / 开通产品 + 产品实例表） |
| 分页 | 无页大小 | 每页底部「共 N 个 · 范围」+ 页大小选择（原型 10/20/50、12/24/48/96） |

## 页面与路由

**一级目录「统一管理中心」**：侧栏 3 组 7 项 + 1 条不进侧栏的详情路由：

| 分组 | 入口 | 对应业务端 |
|---|---|---|
| 工作台 | 我的应用 | `pages/WorkApps.vue` |
| 运营管理 | 产品管理 → 配置产品（`product-edit`） | `pages/ProductList.vue` / `pages/ProductEditor.vue` |
| 运营管理 | 租户管理（含整页详情） | `pages/TenantManage.vue` |
| 运营管理 | 项目交付 | `pages/ProjectDelivery.vue` |
| 平台工具 | 数据底座 / 低代码平台（占位） | `pages/ToolPlaceholder.vue` |
| 平台工具 | 系统管理（人员/角色/部门/岗位） | `pages/SystemAccount.vue` |
| —（页头待办进入） | 统一待办 | `pages/UnifiedInbox.vue` |

「统一待办」按原型**不在侧栏**，走页头「待办」浮层的「查看全部待办」。

**一级目录「应用管理」**（照 `views/workspace/pages/AppCatalog.vue`，该文件同时供「应用设计」复用）：

| 区域 | 内容 |
|---|---|
| 模块侧栏 | 工作空间切换卡（产研工作空间）+「应用工作空间」分组（应用管理 / 应用设计）+ 底部说明 |
| 页头 | 标题 + 说明 + 主按钮（应用视图=创建应用 / 智能体视图=创建智能体） |
| KPI | 全部应用 / 已发布 / 企业实例 / 未发布（4 卡一行，`minmax(160px,1fr)`） |
| 范围页签 | 全部应用（带数量）/ 智能体 / 我可设计的 / 企业在用；卡片可拖到页签上改归属 |
| 筛选 | 搜索（应用或智能体名/描述）+ 来源 + 状态 + 查询/重置 + 结果计数 + 卡片/列表视图切换 |
| 卡片墙 | 图腾（图标 + 标签色阶）+ 更多操作（Dropdown）+ 名称 + 说明 + 4 个状态标签 + 管理/访问/发布/设计 |
| 列表视图 | 智能体 5 列；应用列表同卡片信息 |
| 空态 | 首个（还没有应用 → 引导创建）/ 筛选无结果（清除筛选 + 创建）两分支 |
| 分页 | 12 / 24 / 48 / 96 |

弹层 8 个 + 抽屉 1 个，全部照原型接线：

| 组件 | 形态 | 页签 / 步骤 |
|---|---|---|
| `CreateAppDialog` | Modal `lg` | 应用类型（业务/大屏）+ 创建方式（空白/模板/Excel/AI）+ 开发形态 + 图标 + 名称/说明 |
| `AppManageDrawer` | Drawer 920 | 应用概览 / 企业实例 / 版本部署 / 权限绑定（二级：成员角色·发布授权·应用管理员）/ 业务数据 / 流程实例 |
| `ReleaseDialog` | Modal `xl` | 部署测试 / 正式发布 / 环境与访问地址 / 配置检查 |
| `AccessDialog` | Modal | 正式应用 / 测试应用 / 门户预览 |
| `CodeAccessDialog` | Modal `xl` | 页面与代码 / 逻辑扩展 / 交付声明 / 接入检查 |
| `ExcelLedgerDialog` | Modal | 4 步（选择 Excel → 字段映射 → 预览 → 生成台账） |
| `DraftNameDialog` / `RuntimePreviewDialog` / `FlowHistoryDialog` | Modal | 单页小弹窗 |

多页签弹层一律用 `.ct-ws-panels > .ct-ws-panel.is-active`（常驻挂载 + 网格叠放），不用 `v-if` 链——切页签不销毁重建、不丢表单值（AGENTS.md H1–H5）。

## 虚拟数据

两个一级目录各一份：`src/data/mock.ts`（统一管理中心）、`src/data/apps.ts`（应用管理：10 个应用 + 3 个智能体 + 创建模板）。

`src/data/mock.ts`。字段严格对齐业务端 `form-engine-ui/src/views/center/types.ts` 的 `CenterDb`：

- 类型一律 `export type X = {`（不是 `interface`）——`DataTable.rows` 要 `Record<string, unknown>[]`，`interface` 没有隐式索引签名会编译失败。
- 在业务端结构之上只加了两处**展示层**字段，都写了注释：`WorkEntry.scope`（业务端按「门户节点 / 已安装应用」隐式分组，这里显式标出来）、`AccountRow`（系统管理四个页签共用的行结构）。

## 样式归属

骨架类统一 `ct-` 前缀（已登记 `AGENTS.md` §2.8），在 `src/styles/ct.css`：宿主顶栏、侧栏、页头、宫格磁贴、待办浮层、占位页。只写布局骨架，颜色/字号/间距/圆角/阴影全部走中台语义变量。

**外壳尺寸与状态照中台规范口径**（不是自拟）：顶栏 `height: var(--topbar-height)`=64 + `--color-bg-deep`；品牌标识 40、平台名 `--font-size-title-2`；一级目录 `padding: 0 16px`，常规 `--color-on-solid-text` / 悬停 `--color-on-solid-fill` / 选中 `--color-on-solid-fill-strong` + 3px `--color-primary-solid` 贴底线；主题切换是两段式开关（`--color-on-solid-*`）；用户区点开是下拉菜单。侧栏 `width: var(--sidebar-width)`=210、`padding: 16px 12px`、`--color-surface`、右侧 1px `--color-border`；内容区 `32px 40px 40px`。

**`ct.css` 第一段是全局 reset**（`box-sizing: border-box` + `body { margin: 0 }`）。缺它的实测后果：整站四周 8px 白边、提示条高 62（应 43）且图标/文字/关闭中点不齐、表格行 65（应 48）。三个症状同源，改组件治不了。

**卡片内纵向节奏用 `.ct-stack`（`display:flex; flex-direction:column; gap: var(--space-4)`）**，不给子组件传 class 求 margin——`DataTable` 曾是多根组件，attrs 不继承，`margin-top` 会静默失效（本次「筛选区贴住表格」就是它；已把该组件改成单根）。页签用 `.ct-tabs-bar` 放在卡片**外面**，放进卡片会多 24px 上留白。

## 校验（三条都要绿）

```bash
# ① 组件/属性/插槽/类名/变量/档位/根节点
npm run skills:check-page -- --dir 业务端改造-低代码平台/src/pages --css 业务端改造-低代码平台/src/styles/ct.css

# ② 结构对齐：按清点表核对「原型有、你有没有」
npm run skills:check-page -- --dir 业务端改造-低代码平台/src/pages --css 业务端改造-低代码平台/src/styles/ct.css --against .page-inventory/center.json --shell 业务端改造-低代码平台/src/App.vue --shell 业务端改造-低代码平台/src/nav.ts

# ③ 类型
cd 业务端改造-低代码平台 && node ../vue/node_modules/vue-tsc/bin/vue-tsc.js --noEmit -p tsconfig.json
```

清点表重出：

```bash
npm run skills:inventory -- --src lowcodeplatforms/form-engine-ui/src/views/center --nav lowcodeplatforms/form-engine-ui/src/views/workspace/constants.ts
```

## 已知未做

- **无真实接口**：全部虚拟数据；加载态、空态、错误态 + 重试都有。
- **无权限控制**：业务端按角色的按钮级权限未复刻（原型的 `usePermissionStore` 分支）。
- 宿主顶栏除「统一管理中心」外的入口**只有提示，没有页面**——它们是低代码平台框架自己的能力，本交付件不假装实现。
- 主题只做亮 / 暗两档；业务端工作区另有 4–5 套主题，走它自己的 `--ws-*` 变量体系，不并入中台语义变量（见 `.ai/DECISIONS.md` D-152）。
- 暗色走中台 `data-theme`，与业务端 `.dark` class 不互通。
