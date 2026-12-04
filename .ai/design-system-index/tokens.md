# Token 索引

> 全部取自 `src/styles/global.css` 的 `:root`（实际解析 **178** 个变量：颜色 126 / 字体 14 / 阴影 5 / 圆角 4 / 间距 8 / 尺寸 10 / 图表 8 / 布局 3）。
> 暗色覆盖在 `:root[data-theme='dark']`，共 67 条。
> **值均为实测提取，非推测。** 使用前若 `manifest.md` 显示源文件已变更，请回读源文件核对。

## 1. 品牌主色（primary，12 阶语义）

| Token | 值 | 用途 |
| --- | --- | --- |
| `--color-primary-bg-subtle` | `#ecf3ff` | 最浅底：选中行、浅标签 |
| `--color-primary-bg` | `#dceaff` | 浅底 |
| `--color-primary-bg-hover` | `#c9ddff` | 浅底悬停 |
| `--color-primary-bg-selected` | `#b5cfff` | 浅底选中 |
| `--color-primary-border-subtle` | `#9bbdff` | 浅边框 |
| `--color-primary-border` | `#79a4ff` | 边框 |
| `--color-primary-border-hover` | `#4c86ff` | 边框悬停 |
| **`--color-primary-solid`** | **`#1966ff`** | **品牌主色（按钮实底、链接主色）** |
| `--color-primary-solid-hover` | `#0d53e5` | 实底悬停 |
| `--color-primary-text` | `#0e44c0` | 深色文字 |
| `--color-primary-text-strong` | `#0b2b6e` | 最深文字 |

## 2. 功能色（success / warning / danger 各 11 阶）

| 家族 | bg-subtle | bg | border | solid | text | text-strong |
| --- | --- | --- | --- | --- | --- | --- |
| success | `#f4fbf6` | `#e6f6eb` | `#8eceaa` | `#30a46c` | `#218358` | `#193b2d` |
| warning | `#fff8ec` | `#fff2de` | `#f5c18e` | `#eb8d2f` | `#b86116` | `#5f2f0d` |
| danger | `#fff7f7` | `#feebec` | `#f4a9aa` | `#e5484d` | `#c72a2f` | `#641723` |

每族另有 `-bg-hover` / `-bg-selected` / `-border-subtle` / `-border-hover` / `-solid-hover`，命名规律同上。

## 3. 标签色（tag，9 族 × 4 属性）

统一属性：`-bg` / `-border` / `-solid` / `-text`

| 色族 | solid |
| --- | --- |
| `--color-tag-blue-*` | `#1a66ff` |
| `--color-tag-green-*` | `#30a46c` |
| `--color-tag-amber-*` | `#eb8d2f` |
| `--color-tag-orange-*` | `#f76b15` |
| `--color-tag-cyan-*` | `#00a2c7` |
| `--color-tag-sky-*` | `#0090ff` |
| `--color-tag-purple-*` | `#8e4ec6` |
| `--color-tag-pink-*` | `#d6409f` |
| `--color-tag-lime-*` | `#5c7c2f` |
| `--color-tag-red-*` | `#e5484d` |

## 4. 中性色

### 背景 / 填充

| Token | 值 |
| --- | --- |
| `--color-bg-white` | `#ffffff` |
| `--color-bg-1` | `#f7f8fa` |
| `--color-bg-2` | `#fcfcfd` |
| `--color-bg-3` | `#f6f7fb` |
| `--color-bg-4` | `#eff0f3` |
| `--color-bg-5` | `#e0e1e6` |
| `--color-fill-1` | `#f6f7fb` |
| `--color-fill-2` | `#eff0f3` |
| `--color-fill-3` | `#e7e8ec` |
| `--color-fill-4` | `#e0e1e6` |

### 边框

| Token | 值 |
| --- | --- |
| `--color-border-1` | `#e0e1e6` |
| `--color-border-2` | `#d8d9e0` |
| `--color-border-3` | `#cdced6` |
| `--color-border-4` | `#b9bbc5` |

### 文字（4 级 + 1 弱化）

| Token | 值 | 层级 |
| --- | --- | --- |
| `--color-text-1` | `#1e1f24` | 主文字 / 标题 |
| `--color-text-2` | `#62636b` | 正文 |
| `--color-text-2-weak` | `#81828c` | 正文弱化 |
| `--color-text-3` | `#8b8d97` | 辅助 / 说明 |
| `--color-text-4` | `#b9bbc5` | 占位 / 禁用 |

### 语义别名（写业务页优先用这些）

| Token | 指向 |
| --- | --- |
| `--color-bg` | `--color-bg-1` |
| `--color-surface` | `--color-bg-white` |
| `--color-hover-bg` | `--color-fill-1` |
| `--color-brand` | `--color-primary-solid` |
| `--color-brand-hover` | `--color-primary-solid-hover` |
| `--color-brand-active` | `--color-primary-text` |
| `--color-brand-deep` | `--color-primary-text-strong` |
| `--color-brand-soft` | `--color-primary-bg-subtle` |

> **族边界**：画线（描边 / 分隔线 / 表格行线 / 页签底线）只用 `--color-border-1..4`，铺底（浅灰底 / 悬停底 / 禁用底）只用 `--color-fill-1..4`，**两族不许互借**。原 `--color-border`（= border-2）、`--color-border-light`（= fill-2）两个跨族别名已于 2026-12-04 删除（D-178）。

## 5. 字体

| Token | 值 |
| --- | --- |
| `--font-family-base` | `'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif` |
| `--font-family-mono` | `'SFMono-Regular', Consolas, Menlo, monospace` |

### 字号（**全站最小 14px**）

| Token | 值 | 用途 |
| --- | --- | --- |
| `--font-size-caption` | `14px` | 辅助说明（与正文同号，靠颜色降级） |
| `--font-size-body` | `14px` | 正文 / 控件 |
| `--font-size-title-1` | `16px` | 区块标题 |
| `--font-size-dialog-title` | `17px` | 弹窗标题 |
| `--font-size-title-2` | `20px` | 页面标题 |
| `--font-size-title-3` | `24px` | 大标题 |
| `--font-size-display-1` | `36px` | 引导页数字 |

> ⚠️ 注意：**不存在 `--font-size-title` / `--font-size-title-lg`**（曾误用过，属虚构名，已确认不存在）。页面标题用 `--font-size-title-2`。

### 字重

`--font-weight-light 300` / `regular 400` / `medium 500` / `semibold 600` / `bold 700`

## 6. 间距（8 档）

| Token | 值 |
| --- | --- |
| `--space-1` | `4px` |
| `--space-2` | `8px` |
| `--space-3` | `12px` |
| `--space-4` | `16px` |
| `--space-5` | `20px` |
| `--space-6` | `24px` |
| `--space-7` | `32px` |
| `--space-8` | `40px` |

## 7. 尺寸

| Token | 值 | 用途 |
| --- | --- | --- |
| `--size-control-mini` | `24px` | 表格内操作 |
| `--size-control-sm` | `28px` | 次要按钮 / 小页签 |
| `--size-control` | `32px` | **默认控件高（按钮=输入框=选择器）** |
| `--size-control-lg` | `40px` | 大号 |
| `--size-icon-sm` | `14px` | 小图标 |
| `--size-icon` | `16px` | 默认图标 |
| `--size-icon-lg` | `20px` | 大图标 |
| `--size-row` | `48px` | **表格默认行高** |
| `--size-row-compact` | `44px` | 表格紧凑行高 |
| `--size-line` | `22px` | 正文行高 |

## 8. 圆角（**只有 4 档**）

`--radius-sm 4px` / `--radius-md 6px` / `--radius-lg 8px` / `--radius-xl 12px`

> 按钮 4px，卡片与面板 8px，弹窗 12px。

## 9. 阴影

浮层层级分档（与规范页 `/variables/shadow` 一致）：**`--shadow-2` 是下拉菜单与气泡卡片的投影，`--shadow-3` 是弹窗与抽屉的投影**。

| Token | 值 | 语义 |
| --- | --- | --- |
| `--shadow-none` | `none` | 默认容器，用边框区分层级 |
| `--shadow-special` | `0 0 1px rgba(0,0,0,.3)` | 需要极轻描边的浮层 |
| `--shadow-1` | `0 -2px 5px rgba(0,0,0,.1)` | 向上展开的浮层 |
| `--shadow-2` | `0 0 10px rgba(0,0,0,.1)` | **下拉菜单、气泡卡片、级联与选择面板** |
| `--shadow-3` | `0 0 20px rgba(0,0,0,.1)` | 弹窗、抽屉等高层级容器 |
| `--shadow-xs` | `0 1px 3px rgba(30,31,36,.08)` | 输入类控件 |
| `--shadow-sm` | `0 2px 8px rgba(29,33,41,.06)` | 轻量浮层 |
| `--shadow-card` | `0 2px 8px rgba(29,33,41,.06)` | 卡片悬浮 |
| `--shadow-hover` | `0 6px 16px rgba(29,33,41,.10)` | 可点击卡片的悬停反馈（**不是浮层投影**） |
| `--shadow-toast` | `0 6px 20px rgba(30,31,36,.18)` | 轻提示 / 消息 |

## 10. 布局与其他

| Token | 值 |
| --- | --- |
| `--topbar-height` | `64px` |
| `--sidebar-width` | `240px` |
| `--content-max` | `1280px` |
| `--color-mask` | `rgba(30,31,36,.35)` |
| `--color-focus-ring` | `rgba(25,102,255,.35)` |
| `--color-focus-soft` | `rgba(25,102,255,.12)` |
| `--color-bg-deep` | `#1e1f24` |
| `--color-white` | `#ffffff`（暗色下仍为纯白，用于实底上的白字） |

### 深色底上的语义（顶栏等）

`--color-on-solid-fill rgba(255,255,255,.12)` / `-fill-strong .22` / `-border .32` / `-text .9` / `-text-strong .92`

### 开关专用（两套主题各自取值）

| Token | 浅色 | 暗色 | 用途 |
| --- | --- | --- | --- |
| `--color-switch-track` | `--color-fill-3` `#e7e8ec` | `rgba(255,255,255,.2)` | 关闭态轨道 |
| `--color-switch-track-border` | `--color-border-2` `#d8d9e0` | `rgba(255,255,255,.24)` | 轨道描边 |
| `--color-switch-thumb` | `--color-white` `#ffffff` | `--color-white` `#ffffff` | 内钮（**不要用 `--color-bg-white`**，暗色下它是深色表面） |
| `--shadow-switch-thumb` | `--shadow-xs` | `0 1px 2px rgba(0,0,0,.35)` | 内钮投影 |

> 结果页插画不另设变量：`src/assets/result/*.svg` 直接引用功能色阶
> （浅底圆 `--color-{语义}-bg`、文档 `--color-{语义}-border-hover`、徽标 `--color-{语义}-solid`、
> 点缀 `--color-{语义}-border`、纸张 `--color-bg-white`、文字条与符号 `--color-white`），
> 换语义色即跟着换，两套主题自动适配。

### 半透明边框

`--color-border-translucent-soft rgba(30,31,36,.06)` / `--color-border-translucent .08` / `-strong .12`

## 11. 图表色阶（8 色）

| Token | 指向 |
| --- | --- |
| `--chart-1` | `--color-primary-solid` |
| `--chart-2` | `--color-tag-cyan-solid` |
| `--chart-3` | `--color-tag-green-solid` |
| `--chart-4` | `--color-tag-amber-solid` |
| `--chart-5` | `--color-tag-purple-solid` |
| `--chart-6` | `--color-tag-sky-solid` |
| `--chart-7` | `--color-tag-pink-solid` |
| `--chart-8` | `--color-text-3` |

## 待核实

- **暗色主题 67 条覆盖的完整清单**未逐条摘录（本次只确认存在与条数）。若页面需要做暗色验收，读 `global.css` 的 `:root[data-theme='dark']` 段。
- `--font-size-caption` 与 `--font-size-body` 同为 14px，规范里「辅助文字」靠颜色而非字号区分；是否曾计划区分 12px **待核实**（当前结论：全站最小 14px，12px 不允许用于正文）。

## 12. 行高（2026-11-18 新增）

| Token | 值 | 用途 |
| --- | --- | --- |
| `--size-line` | `22px` | 正文行高（14px × 1.57），正文与表单统一使用 |
| `--line-height-tight` | `1.25` | 标题、数字大字 |
| `--line-height-relaxed` | `1.7` | 说明段落、多行辅助文字 |

> 刻意**不新增** `--line-height-base`，避免与 `--size-line` 形成「含义相同、数值不同」的重复 Token。

## 13. 层级 z-index（2026-11-18 新增）

| Token | 值 | 用途 |
| --- | --- | --- |
| `--z-base` | `0` | 默认文档流 |
| `--z-sticky` | `10` | 表头吸顶、固定列、局部粘性 |
| `--z-dropdown` | `100` | Select / DatePicker / Popover / 弹出面板（下拉菜单 Dropdown 用它） |
| `--z-mask` | `1000` | 遮罩 |
| `--z-modal` | `1010` | 弹窗 / 抽屉面板 |
| `--z-message` | `1200` | Message / Toast（实测历史最大层即 1200） |

由历史裸值 `0/1/2/3/25/30/35/40/44/45/60/100/200/210/220/1200` 归并而来。

完整刻度（含未建 Token 的裸值档）：内容 `0` → 页内吸顶 `10` → 应用顶栏 `.topbar` `30` → 移动端目录抽屉 `.sidebar-drawer` `45` → 浮层 `100` → 遮罩 `1000` → 弹窗 `1010` → 消息 `1200`。

> **浮层在框架层之上**，与成熟后台一致（Ant Design `zIndexPopupBase` 1000，下拉 1050 > 顶栏 ~100）：否则顶栏里的账号菜单、工具条菜单会被自己的容器盖住。
> 因此「面板滚动时盖住顶栏」不是压低 z-index 能解决的，正确做法是**面板只在触发器可见的滚动区里摆放，触发器被裁掉就收起**（Dropdown 的 `place()` + `getClipRect()`，见 D-066）。

## 14. 动效（2026-11-18 新增）

| Token | 值 | 实测占比 |
| --- | --- | --- |
| `--duration-fast` | `0.16s` | 11 处 |
| `--duration-base` | `0.18s` | **53 处（主档）** |
| `--duration-slow` | `0.24s` | 2 处 |
| `--duration-slower` | `0.42s` | 入场 / 展开类 |
| `--ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | 2 处 |
| `--ease-out` | `ease-out` | 1 处 |
| `--ease-linear` | `linear` | 8 处（循环动画） |

## 15. 响应式断点（2026-11-18 新增）

| Token | 值 | 实测占比 |
| --- | --- | --- |
| `--breakpoint-sm` | `640px` | 9 处 |
| `--breakpoint-md` | `900px` | 7 处 |
| `--breakpoint-lg` | `1024px` | 6 处 |
| `--breakpoint-xl` | `1279px` | 6 处 |

> 560 / 700 / 800 / 860 / 1080 / 1100 / 1807 各 1–2 处，属页面局部特例，**不建 Token**。

## 16. 透明度（2026-11-18 新增）

| Token | 值 | 用途 |
| --- | --- | --- |
| `--opacity-disabled` | `0.4` | 禁用态控件与文字 |
| `--opacity-muted` | `0.6` | 次要信息、非激活内容 |

## 17. 暗色覆盖情况（实测）

- `:root[data-theme='dark']` 共 **67** 条覆盖。
- **新token 家族均与主题无关**（行高 / 层级 / 动效 / 断点 / 透明度），暗色段不需要新增覆盖。
- 已确认的既有缺口：`--color-text-2` / `--color-text-3` / `--color-text-4` **在暗色段未覆盖**，沿用亮色值。`--color-text-3`(#8b8d97) 在 `#1d1e23` 上对比度约 5:1，可读但偏暗，已记入治理清单。

## 待核实（更新）

- 暗色主题 67 条覆盖的**完整清单**未逐条摘录；需要暗色验收时读 `:root[data-theme='dark']` 段。