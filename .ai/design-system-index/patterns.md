# 页面模式索引

> 记录项目里**已经成熟**的页面骨架与组合方式。搭新页面前先按这里选模式，不要重新发明布局。
> 所有示例都有真实文件，需要看代码时直接打开对应路径。

## 1. 规范站页面骨架（最常用）

真实用法：49 个规范页，`section className="card"` 出现 **243** 次，`section-head` **240** 次。

```tsx
<div className="page">
  <PageHeader title="页面标题" description="一句话说明" extra={<可选右侧操作 />} />

  <section className="card">
    <div className="section-head">
      <h2 className="section-title">区块标题</h2>
      <p className="section-desc">这一块在讲什么、怎么用</p>
    </div>
    {/* 演示区 */}
  </section>
</div>
```

- `PageHeader` 源码：`src/components/PageHeader.tsx`（props：`title` / `description` / `extra?`）
- 页面根类 `.page`、卡片 `.card`、区块头 `.section-head`、标题 `.section-title`、说明 `.section-desc` 定义在 `global.css`。

## 2. 演示容器两档（务必区分）

| 类名 | 用途 | 视觉 |
| --- | --- | --- |
| `.demo-stack` | 内容**自带白底或浅底**时用（表格、进度条、气泡、弹出面板、树、上传…） | `display:flex; gap:20px`，**无底色、无圆角、无内边距** |
| `.demo-panel` | 需要一块**衬底画布**的独立形态（如按钮状态矩阵） | 灰底 + 圆角 + 20px 内边距 |

辅助类：`.demo-row`（横向排列）、`.demo-block`（列向块）、`.set-list` / `.set-row`（设置项行）、`.demo-icon-host`、`.demo-chip-text`、`.demo-truncate`。

> 判定标准：**灰底会不会变成第三层底色**。会，就用 `.demo-stack`。

## 3. 列表页 / 数据页

```tsx
<section className="card">
  <div className="section-head">
    <h2 className="section-title">订单列表</h2>
  </div>
  <div className="table-wrap">
    <table className="ds-table">
      <thead><tr><th>列名</th>…</tr></thead>
      <tbody>
        <tr>
          <td>内容</td>
          <td className="ds-table-num">12,480</td>
          <td><span className="tag tag-green">已完成</span></td>
          <td><span className="ds-table-actions">
            <button type="button" className="ds-table-link">查看</button>
          </span></td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
```

- `.table-wrap` 出现 54 次，负责横向滚动与固定列投影。
- 行高：默认 `--size-row`（48px）；密集列表加 `is-compact`（44px），**同页不混用**。
- 更复杂的表格（自定义渲染、固定列、内建分页）用 `<DataTable>`，见 `components.md`。

真实示例：`src/pages/TablePage.tsx`。

## 4. 表单页

`.frm-field` 家族 + `<FormItem>`。上下结构用 `layout="vertical"`，左右结构用 `horizontal`。

- 控件与提示文字间距 **2px**（`.inp-field > .inp-help` / `.sel-wrap` gap 2px 已内置）。
- 必填星号位置随 layout 变化。
- 真实示例：`src/pages/FormPage.tsx`、`src/pages/InputPage.tsx`、`src/pages/SelectPage.tsx`。

## 5. 弹窗（居中，`mdl`）

```tsx
<div className="mdl">
  <div className="mdl-head">
    <h2 className="mdl-title">标题</h2>
    <button type="button" className="mdl-close" aria-label="关闭"><CloseIcon /></button>
  </div>
  <p className="mdl-desc">可选说明</p>
  <div className="mdl-body">内容</div>
  <div className="mdl-foot">{/* 右对齐按钮 */}</div>
</div>
```

- 度量：圆角 `--radius-xl`(12px) / 内边距 24px。
- **全屏浮层**（应用设计这类工作区）用视口 95% × 95% 限宽，遮罩用 `--color-mask`，点遮罩 + Esc 关闭。
- 真实示例：`src/pages/ModalPage.tsx`、`src/低代码平台/ui.tsx` 的 `Modal` / `Dialog`。

## 6. 抽屉（右侧，`drw`）

```tsx
<div className="drw">
  <div className="drw-head">
    <div className="drw-head-text">
      <h2 className="drw-title">标题</h2>
    </div>
    <button type="button" className="drw-close" aria-label="关闭"><CloseIcon /></button>
  </div>
  <div className="drw-body">内容</div>
  <div className="drw-foot">{/* 底部操作 */}</div>
</div>
```

- 右侧抽屉**贴紧视口边缘**，上下与右侧不留白。
- 真实示例：`src/pages/DrawerPage.tsx`。

> 注意：本项目对「何时用弹窗、何时用抽屉」有历史决策（见 `.ai/DECISIONS.md`）。**改动前先确认，不要自行切换形态。**

## 7. 筛选区

```tsx
<div className="filter-row">
  <label className="search-box"><Icon name="search" size={14} /><input className="inp" placeholder="搜索" /></label>
  <select className="sel">…</select>
  <div className="filter-end"><span>共 N 条</span><button className="ds-btn ds-btn-text">重置</button></div>
</div>
```

真实示例：`src/低代码平台界面/pages/AppManagePage.tsx`（搜索 + 两个下拉 + 计数 + 重置）。

## 8. 指标卡区

`<StatCard>` 或等价栅格：

```tsx
<div className="stats-grid">
  <div className="stat">
    <span className="stat-icon blue"><Icon name="grid" /></span>
    <div>
      <span>全部应用</span>
      <strong>10<small>个</small></strong>
      <span className="stat-caption">自建与市场应用</span>
    </div>
  </div>
</div>
```

真实示例：`src/pages/DataCardPage.tsx`、`src/低代码平台界面/pages/AppManagePage.tsx`。

## 9. 页签

- 类名：`.tabs` > `.tabs-item.is-active`（可带 `.tabs-badge`）。
- 加 `.has-indicator` 有**指示条横向滑动**动效（量测驱动，见 `utils/tabsIndicator.ts`）。
- 组件版：`<Tabs variant="line" items={…} />`。

真实示例：`src/pages/TabsPage.tsx`。

## 10. 空状态 / 加载 / 异常

- 加载：首屏用 `<Skeleton>`；操作反馈用 Spinner。
- 空状态：统一文案模板 + 统一插图。
- 异常：`<Result status="…" />`。

真实示例：`src/pages/SkeletonPage.tsx`、`src/pages/ResultPage.tsx`。

## 11. 浮层（Tooltip / Popover / Popconfirm / Cascader）

硬性注意（踩过坑）：

- 触发器与面板都必须 `width: fit-content`，否则在列向 flex 里被 `stretch` 拉满，`left:50%` 会偏几十像素。
- 箭头用 `border` 三角形，不用 `rotate(45deg)` 方块。
- 面板宽度 200–360px，超出走滚动。
- 必须支持**点外部**与 **Esc** 关闭。

真实示例：`src/pages/TooltipPage.tsx`、`PopoverPage.tsx`、`CascaderPage.tsx`、`PopconfirmPage.tsx`。

## 12. 平台级外壳（示范应用）

真实示例：`src/低代码平台/LowCodeApp.tsx`（v1）、`src/低代码平台界面/StudioApp.tsx`（v2 原型还原）。

骨架：`.app-shell` > `.topbar`（黑底 + Logo + 一级目录 + 右侧主题/账号） + `.app-body` > `.sidebar` + `.main`。

## 待核实

- 详情页（左信息右关联）的成熟模式是否存在统一类名——本次未逐一核对，用前先在 `pages.css` 搜。
- 「表格 + 批量操作条」的组合是否已有现成实现。
