# 禁用组件清单

> 写给 AI 和协作者：这些组件**不要在自己的页面里直接用**。`tb-ds-pages` / `tb-ds-components` 的校验脚本会读本文件（格式固定为每行 `- `组件名` — 原因`），命中即报错。
>
> 生成期不覆盖本文件；`npm run skills:build` 只重建 `index.md` / `types.md` / `components/*.md` / `icons.md` / `classes.md` / `patterns.md`。

## 1. 内部件（组件之间互相借用，页面不要直接引）

- `OverlayShell` — 浮层壳层，由 Modal / Drawer / Select 等内部组合；直接用会丢掉焦点陷阱与滚动锁定
- `TreeNodes` — Tree 的递归节点渲染，由 Tree / TreeSelect 内部使用
- `MessageViewport` — `message()` 的宿主容器，由命令式 API 自行挂载
- `NotificationViewport` — `notification()` 的宿主容器，同上
- `StatusIcon` — 状态圆点图标，只在 `Tag` / `Alert` 内部使用

## 2. 已废弃（保留仅为兼容，新代码不要用）

（当前没有。有组件被替代时在这里登记一行，两个校验脚本会自动拦住。）

## 3. 不是本库的东西（容易被误当成组件）

- `PageHeader` — 演示站私有件（`vue/src/components/PageHeader.vue`），包内没有；页面页头直接用 `.page-title` / `.page-desc` / `.page-header-extra` 类
- `Fragment` — React 语法，Vue 里不存在（`Breadcrumb` 曾因残留它而整块渲染为空）
