# 索引清单与新鲜度

> 用途：判断「索引是否已经过期」。**源文件 mtime 与本表不一致 = 索引可能过期**，按第 3 节规则做局部更新。

索引建立时间：**2026-11-18**（当日已完成第一次局部更新：新增 21 个 Token + 状态反馈组件）

### 08 组件补充（IconPicker + 浮层定位抽共用）局部更新

- entry.tsx | 28.9 KB | 2026-11-19 16:45
- floating.ts | 4.9 KB | 2026-11-19 16:56（新建）
- navigation.tsx | 21.8 KB | 2026-11-19 16:43
- pages.css | 226.3 KB | 2026-11-19 17:02
- IconPickerPage.tsx | 6.7 KB | 2026-11-19 16:50（新建）
- 低代码平台界面/portalSettingsData.ts / pages/design/PortalModule.tsx | 2026-11-19 16:48

> 新增 **`IconPicker`**（数据录入，触发器只显示图标 + 宫格浮层 + 搜索）；
> 浮层定位抽成 `ds/floating.ts`（`getClipRect` / `computePanelPosition` / `useFixedPanel`），Dropdown 与 IconPicker 共用；
> 门户管理「菜单编排 → 图标」由 5 个文字符号换成 59 个中台图标名 + 宫格选择（D-067）。
> 规范站新页 `/components/icon-picker`。

### 07 组件补充（Dropdown 快捷键 / 投影档位 / 夹在滚动区）局部更新

- navigation.tsx | 25.5 KB | 2026-11-19 14:59
- pages.css | 222.3 KB | 2026-11-19 14:50
- global.css | 36.7 KB | 2026-11-19 14:46
- DropdownPage.tsx | 15.9 KB | 2026-11-19 14:55

> 本次只动 Dropdown：快捷键提示由 `⌘ D` / `⌘ ⇧ W` 改为 `Ctrl+D` / `Ctrl+W`；
> `.ds-dropdown-panel` 投影由 `--shadow-hover` 改为 **`--shadow-2`**（`global.css` 补齐 `--shadow-none / -special / -1 / -2 / -3` 五个变量，见 D-063）；
> 面板定位由「`DOMRect` 快照」改为「`anchorEl` 元素引用 + 每次现读矩形」，滚动时跟得上触发器；
> 新增 `getClipRect()`：面板只在触发器的可见滚动区里摆放，触发器被滚出内容区即收起，**不再盖住顶栏**（D-066）。
> `tokens.md` 第 9 节阴影表重写、第 13 节层级补完整刻度与「浮层为何在框架层之上」。

### 06 组件补充（Dropdown + Steps 点状）局部更新

- navigation.tsx | 23.1 KB | 2026-11-19 13:46
- pages.css | 222.2 KB | 2026-11-19 13:52
- DropdownPage.tsx | 13.1 KB | 2026-11-19 13:50（新建）
- StepsPage.tsx | 11.2 KB | 2026-11-19 13:44

> 本次新增：**`Dropdown` / `DropdownButton`**（导航分类，面板 portal 到 body）；
> **`Steps` 加 `type="dot"`**（点状横 / 纵形态，不新建平行组件）。
> `components.md` 的导航表已补这两项；第 7 节的类名清单新增 `.ds-dropdown*`。

### 05 组件补充（树·分组目录 + 页签·行内小号 / 竖排）局部更新

- pages.css | 216.0 KB | 2026-11-18 15:58
- display.tsx | 17.8 KB | 2026-11-18 16:06
- navigation.tsx | 10.9 KB | 2026-11-18 15:58
- TreePage.tsx | 12.5 KB | 2026-11-18 16:09
- TabsPage.tsx | 9.0 KB | 2026-11-18 16:01

> 澄清：这两项也**不是新建组件**——「分组目录」是给已有 `Tree` 加 `group` / `icon` / `selectable` / `actions` / `footer`；
> 「行内小号 / 竖排页签」是给已有 `Tabs` 加 `size="sm"` 与 `vertical`。低代码平台 02 的手写页签全部替换。

### 04 组件补充（Collapse + Tabs 图标分段）局部更新

- pages.css | 213.4 KB | 2026-11-18 15:39
- collapse.tsx | 3.7 KB | 2026-11-18 15:38
- navigation.tsx | 10.7 KB | 2026-11-18 15:39
- ds/index.ts | 2.6 KB | 2026-11-18 15:39
- CollapsePage.tsx | 8.4 KB | 2026-11-18 15:45
- TabsPage.tsx | 6.9 KB | 2026-11-18 15:40
- AppLayout.tsx | 10.7 KB | 2026-11-18 15:39

> 澄清：**「Segmented 分段控制器」原本就有**，就是 `Tabs variant="segment"`（胶囊分段，滑块指示条）。
> 本轮不是新建组件，而是补了「纯图标」形态（`icon` + `ariaLabel` + `.is-icon-only`）。
> 低代码平台 02 里手写的 `.st-segmented` / `.st-mode-switch` 已全部替换为该页签形态。

### 复用修正（D-050：图标与转圈统一）

- status.tsx | 4.7 KB | 2026-11-18 13:17
- message.tsx | 6 KB | 2026-11-18 13:16
- pages.css | 210.8 KB | 2026-11-18 13:16

### 第二组（浮层交互）局部更新涉及的源文件

- pages.css | 211.4 KB | 2026-11-18 11:47
- global.css | 35.6 KB | 2026-11-18 11:43
- overlay.tsx | 11 KB | 2026-11-18 11:45
- message.tsx | 5.9 KB | 2026-11-18 11:42

### 第一组（状态反馈）局部更新涉及的源文件



## 1. 源文件清单

| 源文件 | 大小 | 行数 | 最后修改 | 被哪个索引覆盖 |
| --- | --- | --- | --- | --- |
| `src/styles/global.css` | 34.3 KB | 1107 | 2026-11-17 13:52 | `tokens.md`（全部）、`patterns.md`（页面骨架） |
| `src/styles/pages.css` | 202.2 KB | 8441 | 2026-11-17 14:10 | `components.md`（第 7 节类名）、`patterns.md` |
| `src/data/colors.ts` | 14.2 KB | 490 | 2026-10-26 09:58 | `tokens.md`（原始色板来源） |
| `src/data/variables.ts` | 20.4 KB | 407 | 2026-11-17 13:53 | `tokens.md`（Token 的规范页数据源） |
| `src/icons/index.tsx` | 4.1 KB | — | 2026-11-06 17:44 | `components.md`（图标口径）、`README.md` |
| `src/icons/tablerSource.tsx` | 116.5 KB | — | 2026-11-06 17:50 | 同上（图元，**不需读内容，只需知道 251 个图标 / 129 别名**） |
| `scripts/tabler-icons.config.mjs` | 19.7 KB | — | 2026-11-06 17:50 | `components.md`（新增图标的维护入口） |
| `src/App.tsx` | 6.2 KB | — | 2026-11-17 10:42 | `README.md`（54 条 `<Route>`，含 39 条 `/components/*`） |
| `src/components/AppLayout.tsx` | 10.4 KB | — | 2026-11-17 10:42 | `README.md`（59 条目录项） |
| `src/components/ds/index.ts` | 1.7 KB | — | 2026-11-17 09:20 | `components.md`（出口与分类） |
| `src/components/ds/data.tsx` | 8 KB | — | 2026-11-17 09:16 | `components.md` |
| `src/components/ds/display.tsx` | 15.6 KB | — | 2026-11-17 11:59 | `components.md` |
| `src/components/ds/entry.tsx` | 20.2 KB | — | 2026-11-17 11:21 | `components.md` |
| `src/components/ds/feedback.tsx` | 4.9 KB | — | 2026-11-17 11:21 | `components.md` |
| `src/components/ds/general.tsx` | 0.6 KB | — | 2026-11-17 09:20 | `components.md` |
| `src/components/ds/layout.tsx` | 1.9 KB | — | 2026-11-17 10:36 | `components.md` |
| `src/components/ds/navigation.tsx` | 9.5 KB | — | 2026-11-17 09:16 | `components.md` |
| `src/pages/`（49 个规范页） | — | — | — | `patterns.md`（示例位置） |

## 2. 索引覆盖范围

**已覆盖**

- 全部 178 个 `:root` 变量（颜色 126 / 字体 14 / 阴影 5 / 圆角 4 / 间距 8 / 尺寸 10 / 图表 8 / 布局 3）。
- 39 个 `ds` 组件的 props（从源码提取）。
- 12 类成熟页面模式 + 真实示例路径。
- 无 React 封装的公共类名（按钮/输入/选择/表格/弹窗/抽屉/页签/分页）。
- 图标口径（251 个图标、129 个别名）。

**未覆盖 / 待核实**

| 项 | 原因 | 需要时怎么补 |
| --- | --- | --- |
| 暗色主题 67 条覆盖的完整取值 | 未逐条摘录 | 读 `global.css` 的 `:root[data-theme='dark']` |
| `TabsTone` / `StatusTone` / `SpaceSize` 联合类型全量取值 | 只确认常用值 | 读对应组件源码 |
| 各组件暗色下观感 | 未逐组件截图 | 实机看 |
| 详情页 / 批量操作条等模式 | 未确认是否已统一 | `pages.css` 搜索后补进 `patterns.md` |
| `pages.css` 中仍存在的裸 px 间距（484 处） | 属既有技术债，非索引问题 | 计入 `.ai/TASK.md` 待办 |

## 3. 什么时候更新索引（局部，不整体重建）

1. 改动 `global.css` 的 `:root` / 暗色段 → 只更新 `tokens.md` 对应小节。
2. 改动 `src/components/ds/*` 或新增组件 → 只更新 `components.md` 对应行 + `ds/index.ts` 出口说明。
3. 新增/删除规范页、路由、目录项 → 更新 `README.md` 的计数与示例路径。
4. 新增页面模式或调整公共类名 → 更新 `patterns.md`。
5. 任何上述改动后 → **同步刷新本文件第 1 节的 mtime 与时间戳**。

## 4. 校验命令

```powershell
# 快速核对源文件是否变过（与第 1 节 mtime 对比）
Get-ChildItem src\styles\global.css, src\styles\pages.css, src\data\variables.ts,
  src\icons\index.tsx, src\components\ds\* -File |
  Select-Object FullName, Length, LastWriteTime

# 核对 Token 数量（应为 178）
$c = [IO.File]::ReadAllText('src\styles\global.css')
$i = $c.IndexOf(':root {'); $j = $c.IndexOf(':root[data-theme')
([regex]::Matches($c.Substring($i, $j - $i), '(--[a-z0-9-]+):\s*[^;]+;')).Count

# 核对图标数（应为 251 图标 / 129 别名）
npm.cmd run icons:check
```
