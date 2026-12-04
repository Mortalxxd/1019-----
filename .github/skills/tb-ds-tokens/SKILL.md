---
name: tb-ds-tokens
description: 交通帮中台设计变量速查：234 个亮色 Token 与 119 条暗色覆盖，覆盖颜色、字号、行高、间距、圆角、阴影、层级、动效。当你要选颜色/定间距字号/判断「这个色值或 px 该不该写成变量」/处理亮暗主题时使用（React 与 Vue 共用同一份变量）。
license: UNLICENSED
compatibility: 目标项目为 Vue 3.4+ 且引入了 @jiaotongbang/ds-vue/styles（内含 global.css 的语义变量体系）；不适用于仍自定义主题变量的项目。
metadata:
  version: "1.0.0"
  source: src/styles/global.css
  tokens_light: "234"
  tokens_dark: "119"
---

# 交通帮中台 · 设计变量

> **适用范围**：**变量层 React 与 Vue 共用**（同一份 `src/styles/global.css`），变量名与取值完全一致。
> 差异只在组件入口：Vue 用 `@jiaotongbang/ds-vue`（本 skill 配套的写法），React 侧用 `src/components/ds`，见 `AGENTS.md` 红线 3–7。
> **业务端有两套并存的样式体系**：中台语义变量（本 skill）与工作台自己的多主题 Design Tokens（`workspace-theme.css`）+ UnoCSS 原子类。**只写中台页面时用本 skill**；改工作台 / 统一管理中心（`views/workspace`、`views/center`）用它们原有的主题变量与 UnoCSS，**不要**把中台变量引进去替代。两者怎么共存**尚未定（2026-12-03）**，当前按并行处理。

## 0. 五条硬规则（先记这五条）

1. 颜色、字号、行高、间距、圆角、阴影、层级、动效**只能**取 `--*` 语义变量。
2. 禁止 `#RRGGBB`、`rgb()`、`hsl()` 字面值；禁止 `font-size: 13px` 这类字号硬编码（**全站最小 14px**）。
3. 圆角只用 `--radius-sm` / `--radius-md` / `--radius-lg` / `--radius-xl`（4 / 6 / 8 / 12），不写 5px、10px。
4. 改色值只动 `src/data/colors.ts` + `src/styles/global.css`；**不要在页面里就地覆盖**。
5. 变量名不确定就回 `global.css` 查，**不许自造**（`--color-gray-500`、`--primary`、`--brand` 都不存在）。<!-- no-verify -->
6. **线只用 `border-1..4`，底只用 `fill-1..4`，两族不许互借。** 亮色下 `fill-4` 与 `border-1` 同值、暗色下 `fill-2` 与 `border-1` 同值，混着写当时看不出问题，一旦改主题或加深就整片错位。跨族别名 `--color-border` / `--color-border-light` **已删除**，写出来就是错的（校验器直接报错）。

## 1. 按意图查表

> 完整清单（含值、暗色值、用途）在 `references/tb-ds/v1/tokens.md`。下面是高频项。

### 1.1 颜色

| 我想要 | 用这个 |
| --- | --- |
| 页面/容器底色 | `--color-bg-1`（页面）、`--color-bg-2`（卡片内浅区）、`--color-bg-white`（纯白块） |
| 白底卡片 / 浮层底 | `--color-surface`（卡片）、`--color-bg-2`（浮层内的浅区） |
| 正文 / 次要 / 弱化 / 禁用文字 | `--color-text-1` / `--color-text-2` / `--color-text-3` / `--color-text-4` |
| **画线**（描边、分隔线、表格行线、页签底线） | 只用 `--color-border-1`（最弱）→ `-4`（最深） | 
| **铺底**（浅灰底、悬停底、禁用底、只读底） | 只用 `--color-fill-1`（最浅）→ `-4`（最深） |
| 主按钮实底 | `--color-primary-solid`（悬停 `--color-primary-solid-hover`） |
| 主色浅底（选中行、浅提示） | `--color-primary-bg` / `--color-primary-bg-hover` / `--color-primary-bg-selected` |
| 主色描边（聚焦、选中框） | `--color-primary-border` / `--color-primary-border-hover` |
| 主色文字（链接、强调） | `--color-primary-text` / `--color-primary-text-strong` |
| 成功 / 警告 / 危险 | 把上面的 `primary` 换成 `success` / `warning` / `danger`，11 档一一对应 |
| 状态标签 | `--color-tag-{tone}-{bg\|border\|solid\|text}`，tone ∈ `orange blue purple green amber cyan pink sky lime red`（对应「待接单 / 进行中 / 待审核 / 已完成 / 待处理 / 运输中 / 待回访 / 已派单 / 已归档 / 已异常」） |
| **应用 / 产品 / 门户图标**（卡片图腾、磁贴、详情 hero） | **`--app-tile-{tone}`** + 中台骨架 **`.app-icon`**（见 §1.1.1）。**不要**用 `-bg` + `-text` 的「浅底彩图标」——那是标签的画法，两者混在一页会明显不统一 |
| **装饰色**（非图标的色块、引导图的点缀） | `--color-tag-{tone}-bg` + `--color-tag-{tone}-text` 轮转。没有「第 N 个卡片用第 N 个色号」这种规则时，从这 10 个色调里按种子取；不要新造色值，也不要拿主色当装饰色（主色是「可操作」，被当成按钮） |
| 图表系列色 | `--chart-1` … `--chart-8`（界面图表），`--color-chart-1` … `--color-chart-12`（大屏/深色面板调色板） |
| 遮罩 | `--color-mask`（弹窗/抽屉背后的黑罩） |

#### 1.1.1 应用图标磁贴（唯一画法）

参考设计稿确定的图标风格：**渐变圆角方块 + 纯白线条图形**。所有「应用 / 产品 / 门户」的图标位置都这么画，不允许出现第二种。

```html
<span class="app-icon is-blue"><Icon name="users" /></span>   <!-- 40px，卡片与列表 -->
<span class="app-icon is-blue is-lg"><Icon name="users" /></span>  <!-- 48px，详情 hero -->
<span class="app-icon is-green is-sm"><Icon name="package" /></span>  <!-- 24px，行内 -->
```

| 项 | 规则 |
| --- | --- |
| 底色 | `--app-tile-{tone}`，tone ∈ `orange amber green cyan sky blue purple pink red lime`（与 `--color-tag-*` 同族）；**按种子轮转**，不新造色 |
| 渐变 | 已内置在变量里：`linear-gradient(180deg, 同族实色混白 24%, 同族实色)`，即**上浅下深、垂直方向**。不要在页面上另写渐变 |
| 图形 | 纯白（`.app-icon` 已设 `color: var(--color-white)`），尺寸约容器的 50%（40→20 / 48→23 / 28→16 / 24→14） |
| 圆角 | 40 / 48 用 `--radius-xl`（12）；24 / 28 用 `--radius-lg`（8）。**不要**再加描边、阴影、内高光 |
| 反例 | 浅底 + 同色图标（`-bg` + `-text`，那是 `Tag` 的画法）、给磁贴套白色小方块、用主色（`--color-primary-solid`）当磁贴底色 |

### 1.2 间距 / 尺寸 / 圆角

| 用途 | 变量 | 值 |
| --- | --- | --- |
| 最小间距（图标与文字之间） | `--space-1` | 4px |
| 标签内边距、紧邻元素 | `--space-2` | 8px |
| 表单项内部 | `--space-3` | 12px |
| 卡片内边距、常规间距 | `--space-4` | 16px |
| 分组间距 | `--space-5` | 20px |
| 区块间距 | `--space-6` | 24px |
| 控件高度 | `--size-control-mini` / `--size-control-sm` / `--size-control` / `--size-control-lg` | 见 tokens.md |
| 行高（表格/列表） | `--size-row` / `--size-row-compact` | |
| 圆角 | `--radius-sm` 4 / `--radius-md` 6 / `--radius-lg` 8 / `--radius-xl` 12 | |

### 1.3 字体

| 用途 | 变量 |
| --- | --- |
| 页面主标题 | `--font-size-title-1` |
| 区块标题 | `--font-size-title-2` |
| 小标题 / 卡片标题 | `--font-size-title-3` |
| 正文 | `--font-size-body`（≥ 14px） |
| 辅助文字 / 说明 | `--font-size-caption` |
| 行高 | `--line-height-tight`（1.25，标题）、`--line-height-relaxed`（1.7，长文）；正文用默认行高 |
| 字重 | `--font-weight-regular` / `-medium` / `-semibold` / `-bold` |

### 1.4 阴影 / 层级 / 动效

| 用途 | 变量 |
| --- | --- |
| 卡片、面板 | `--shadow-1` |
| 悬停浮起 | `--shadow-hover` |
| 浮层（下拉、气泡） | `--shadow-2` |
| 弹窗 | `--shadow-3` |
| 特殊投影 | `--shadow-special` |
| 层级 | `--z-*`（6 档，浮层都在框架层之上） |
| 动效时长 | `--duration-fast` / `--duration-base` / `--duration-slow` |
| 缓动 | `--ease-*`（3 种） |

### 1.5 应用外壳（只在改顶栏/侧栏时用）

`--app-*`（7 个）、`--sidebar-width`（业务后台侧栏，210px）、`--doc-sidebar-width`（规范站文档导航，268px，`@media (max-width: 1024px)` 改为 248px）、`--topbar-height`、`--content-max`。

## 2. 暗色规则

1. 切换方式：`<html data-theme="dark">`（**不是 body**），一处生效。
2. 暗色只覆盖 **119** 条，其余沿用亮色定义；不要为暗色另写一套颜色。
3. 暗色不改色板：浅底类改为**彩色透明叠加**（`rgba(...)`），实色底（`-solid`）保持不动以保证白字对比。
4. 中性阶不重建：填充与描边改用白色透明叠加。
5. 写页面时**禁止** `@media (prefers-color-scheme)` 自己判断深浅——只认 `data-theme`。

## 3. 命名构词法（记不住变量时的读法）

```
--color-{语义}-{角色}-{强度/状态}
        primary  bg      subtle / (默认) / hover / selected
        danger   border  subtle / (默认) / hover
        success  text    (默认) / strong
        warning  solid   (默认) / hover
```

- `bg` = 浅底，`-bg-hover` 悬停底，`-bg-selected` 选中底
- `border` = 描边，`-border-hover` 强调描边
- `solid` = 实色底（配白字），`-solid-hover` 悬停
- `text` = 同色系文字，`-text-strong` 强调文字

## 4. 反例对照（看到左边就改右边）

| ❌ 错误 | ✅ 正确 |
| --- | --- |
| `color: #1e1f24` | `color: var(--color-text-1)` |
| `color: #62636b` | `color: var(--color-text-2)` |
| `background: #1966ff` | `background: var(--color-primary-solid)` |
| `background: #ecf3ff` | `background: var(--color-primary-bg-subtle)` |
| `border: 1px solid #e0e1e6` | `border: 1px solid var(--color-border-1)` |
| `padding: 16px` | `padding: var(--space-4)` |
| `gap: 8px` | `gap: var(--space-2)` |
| `border-radius: 8px` | `border-radius: var(--radius-lg)` |
| `font-size: 13px` | `font-size: var(--font-size-caption)`（且 ≥14px） |
| `box-shadow: 0 4px 16px rgba(0,0,0,.08)` | `box-shadow: var(--shadow-2)` |
| 应用 / 卡片图腾写 `color: '#1966ff'`、`background: app.color` | `:style="tone"`，`tone` 来自 `--color-tag-*-bg/-text` 轮转（见 §1.1「装饰色」） |
| `color: var(--primary)` / `--brand` / `--color-gray-500` | 这三个**都不存在**，回 `tokens.md` 找真名 | <!-- no-verify -->

## 5. 什么时候读 references

| 情况 | 读什么 |
| --- | --- |
| 不确定变量是否存在 / 要精确值 | `references/tb-ds/v1/tokens.md` 的对应分组 |
| 需要暗色下的取值 | `tokens.md` 的「暗色值」列 |
| 要按程序处理 Token（生成主题、校验） | `references/tb-ds/v1/tokens.json` |
| 想知道某个色阶的语义来源 | `src/data/colors.ts` 的 12 阶色板 |

> `references/tb-ds/v1/tokens.md` 与 `tokens.json` 由 `npm run skills:build` 从 `global.css` **按块解析**生成；文件头的「源码指纹」与当前 `global.css` 不一致时说明知识库过期，先重跑生成器。

## 6. 兜底

- 变量不在表里 → 说明你记错了名字，**回源码查**（`src/styles/global.css`）。
- 确实需要一个新颜色/新间距 → 这是**规范变更**，不要就地加：改 `colors.ts` + `global.css`，再重跑 `skills:build`。
- 不要用 `style="color: #fff"` 之类内联色值"临时顶一下"——它会在暗色下直接失效。
