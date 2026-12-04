# 设计变量（Token）知识库

> **本文件由 `scripts/build-skill-tokens.mjs` 生成，不要手改。**
> 唯一真源：`src/styles/global.css`；由 `npm run skills:build` 生成，改动请改源码后重跑
> 源码指纹：`sha1:7dbcb5ae5d91`
> 规模：亮色 **236** 个变量 / 暗色覆盖 **119** 条

## 0. 用法硬规则

1. 颜色、字号、行高、间距、圆角、阴影、层级、动效**只能**取本表里的 `--*` 变量。
2. 禁止 `#RRGGBB` / `rgb()` / `hsl()` 字面值；禁止 `font-size: 13px` 这类字号硬编码（全站最小 14px）。
3. 圆角只用 `--radius-sm/md/lg/xl`（4 / 6 / 8 / 12），不要写 5px、10px。
4. 改色值只动 `src/data/colors.ts` + `global.css`，不要在页面里就地覆盖。
5. 变量名不在表里 → 说明你记错了，回 `global.css` 查，**不许自造**。

> 说明列留 `—` 的，按变量名的构词读：`-bg` 浅底、`-bg-hover` 悬停底、`-border` 描边、`-solid` 实色底、`-text` 文字色、`-text-strong` 强调文字。

## 1. 分组索引

| 分组 | 变量数 | 代表变量 |
| --- | --- | --- |
| 语义色族 | 44 | `--color-primary-bg-subtle` `--color-primary-bg` `--color-primary-bg-hover` |
| 标签色板 | 40 | `--color-tag-orange-bg` `--color-tag-orange-border` `--color-tag-orange-solid` |
| 中性与其他颜色 | 45 | `--color-bg-white` `--color-bg-1` `--color-bg-2` |
| 图表 | 24 | `--chart-1` `--chart-2` `--chart-3` |
| 间距 / 尺寸 / 圆角 | 22 | `--radius-sm` `--radius-md` `--radius-lg` |
| 字体 | 14 | `--font-family-base` `--font-family-mono` `--font-size-caption` |
| 阴影与层级 | 17 | `--shadow-switch-thumb` `--shadow-none` `--shadow-special` |
| 动效 | 7 | `--duration-fast` `--duration-base` `--duration-slow` |
| 布局 | 17 | `--app-tile-orange` `--app-tile-amber` `--app-tile-green` |
| 其它 | 6 | `--doc-sidebar-width` `--icon-accent` `--line-height-tight` |

## 2. 语义色族（44）

| 变量 | 值 | 名称 | 用途 | 暗色值 |
| --- | --- | --- | --- | --- |
| `--color-primary-bg-subtle` | `#ecf3ff` | 品牌色 · 轻量背景 | 浅色区域、轻量提示容器 | `rgba(25, 102, 255, 0.16)` |
| `--color-primary-bg` | `#dceaff` | 品牌色 · 默认轻量组件背景 | 轻量按钮、菜单项默认背景 | `rgba(25, 102, 255, 0.24)` |
| `--color-primary-bg-hover` | `#c9ddff` | 品牌色 · 轻量组件悬停 | 菜单项、轻量按钮悬停 | `rgba(25, 102, 255, 0.32)` |
| `--color-primary-bg-selected` | `#b5cfff` | 品牌色 · 选中背景 | 选中菜单、选中页签、选中列表项 | `rgba(25, 102, 255, 0.42)` |
| `--color-primary-border-subtle` | `#9bbdff` | 品牌色 · 柔和边框 | 卡片分隔线、面板边框 | `rgba(25, 102, 255, 0.36)` |
| `--color-primary-border` | `#79a4ff` | 品牌色 · 交互边框 | 输入框、选择器默认边框 | `rgba(25, 102, 255, 0.52)` |
| `--color-primary-border-hover` | `#4c86ff` | 品牌色 · 强调边框 | 输入框悬停边框、聚焦强调 | `#4c86ff` |
| `--color-primary-solid` | `#1966ff` | 品牌色 · 实色背景 | 主按钮、状态标记、品牌强调 | — |
| `--color-primary-solid-hover` | `#0d53e5` | 品牌色 · 实色悬停背景 | 主按钮悬停、实色控件悬停 | — |
| `--color-primary-text` | `#0e44c0` | 品牌色 · 同色系辅助文字 | 提示文字、辅助状态文字 | `#79a4ff` |
| `--color-primary-text-strong` | `#0b2b6e` | 品牌色 · 同色系强调文字 | 强调文字、需要高辨识度的内容 | `#b5cfff` |
| `--color-success-bg-subtle` | `#f4fbf6` | 成功色 · 轻量背景 | 浅色区域、轻量提示容器 | `rgba(48, 164, 108, 0.14)` |
| `--color-success-bg` | `#e6f6eb` | 成功色 · 默认轻量组件背景 | 轻量按钮、菜单项默认背景 | `rgba(48, 164, 108, 0.22)` |
| `--color-success-bg-hover` | `#d6f1df` | 成功色 · 轻量组件悬停 | 菜单项、轻量按钮悬停 | `rgba(48, 164, 108, 0.3)` |
| `--color-success-bg-selected` | `#c4e8d1` | 成功色 · 选中背景 | 选中菜单、选中页签、选中列表项 | `rgba(48, 164, 108, 0.4)` |
| `--color-success-border-subtle` | `#adddc0` | 成功色 · 柔和边框 | 卡片分隔线、面板边框 | `rgba(48, 164, 108, 0.34)` |
| `--color-success-border` | `#8eceaa` | 成功色 · 交互边框 | 输入框、选择器默认边框 | `rgba(48, 164, 108, 0.5)` |
| `--color-success-border-hover` | `#5bb98b` | 成功色 · 强调边框 | 输入框悬停边框、聚焦强调 | `rgba(48, 164, 108, 0.72)` |
| `--color-success-solid` | `#30a46c` | 成功色 · 实色背景 | 主按钮、状态标记、品牌强调 | — |
| `--color-success-solid-hover` | `#2b9a66` | 成功色 · 实色悬停背景 | 主按钮悬停、实色控件悬停 | — |
| `--color-success-text` | `#218358` | 成功色 · 同色系辅助文字 | 提示文字、辅助状态文字 | `#4cc38a` |
| `--color-success-text-strong` | `#193b2d` | 成功色 · 同色系强调文字 | 强调文字、需要高辨识度的内容 | `#8ce0b4` |
| `--color-warning-bg-subtle` | `#fff8ec` | 警告色 · 轻量背景 | 浅色区域、轻量提示容器 | `rgba(235, 141, 47, 0.14)` |
| `--color-warning-bg` | `#fff2de` | 警告色 · 默认轻量组件背景 | 轻量按钮、菜单项默认背景 | `rgba(235, 141, 47, 0.22)` |
| `--color-warning-bg-hover` | `#ffebd1` | 警告色 · 轻量组件悬停 | 菜单项、轻量按钮悬停 | `rgba(235, 141, 47, 0.3)` |
| `--color-warning-bg-selected` | `#ffe3bf` | 警告色 · 选中背景 | 选中菜单、选中页签、选中列表项 | `rgba(235, 141, 47, 0.4)` |
| `--color-warning-border-subtle` | `#fbd4ab` | 警告色 · 柔和边框 | 卡片分隔线、面板边框 | `rgba(235, 141, 47, 0.34)` |
| `--color-warning-border` | `#f5c18e` | 警告色 · 交互边框 | 输入框、选择器默认边框 | `rgba(235, 141, 47, 0.5)` |
| `--color-warning-border-hover` | `#efb178` | 警告色 · 强调边框 | 输入框悬停边框、聚焦强调 | `rgba(235, 141, 47, 0.72)` |
| `--color-warning-solid` | `#eb8d2f` | 警告色 · 实色背景 | 主按钮、状态标记、品牌强调 | — |
| `--color-warning-solid-hover` | `#de7e21` | 警告色 · 实色悬停背景 | 主按钮悬停、实色控件悬停 | — |
| `--color-warning-text` | `#b86116` | 警告色 · 同色系辅助文字 | 提示文字、辅助状态文字 | `#f0a85c` |
| `--color-warning-text-strong` | `#5f2f0d` | 警告色 · 同色系强调文字 | 强调文字、需要高辨识度的内容 | `#ffd9a8` |
| `--color-danger-bg-subtle` | `#fff7f7` | 危险色 · 轻量背景 | 浅色区域、轻量提示容器 | `rgba(229, 72, 77, 0.14)` |
| `--color-danger-bg` | `#feebec` | 危险色 · 默认轻量组件背景 | 轻量按钮、菜单项默认背景 | `rgba(229, 72, 77, 0.22)` |
| `--color-danger-bg-hover` | `#ffdbdc` | 危险色 · 轻量组件悬停 | 菜单项、轻量按钮悬停 | `rgba(229, 72, 77, 0.3)` |
| `--color-danger-bg-selected` | `#ffcdce` | 危险色 · 选中背景 | 选中菜单、选中页签、选中列表项 | `rgba(229, 72, 77, 0.4)` |
| `--color-danger-border-subtle` | `#fdbdbe` | 危险色 · 柔和边框 | 卡片分隔线、面板边框 | `rgba(229, 72, 77, 0.34)` |
| `--color-danger-border` | `#f4a9aa` | 危险色 · 交互边框 | 输入框、选择器默认边框 | `rgba(229, 72, 77, 0.5)` |
| `--color-danger-border-hover` | `#eb8e90` | 危险色 · 强调边框 | 输入框悬停边框、聚焦强调 | `rgba(229, 72, 77, 0.72)` |
| `--color-danger-solid` | `#e5484d` | 危险色 · 实色背景 | 主按钮、状态标记、品牌强调 | — |
| `--color-danger-solid-hover` | `#dc3e42` | 危险色 · 实色悬停背景 | 主按钮悬停、实色控件悬停 | — |
| `--color-danger-text` | `#c72a2f` | 危险色 · 同色系辅助文字 | 提示文字、辅助状态文字 | `#ff7075` |
| `--color-danger-text-strong` | `#641723` | 危险色 · 同色系强调文字 | 强调文字、需要高辨识度的内容 | `#ffb4b6` |

## 3. 标签色板（40）

| 变量 | 值 | 名称 | 用途 | 暗色值 |
| --- | --- | --- | --- | --- |
| `--color-tag-orange-bg` | `#ffefd6` | 标签 橙色 · 浅底 | 待接单｜新工单未分配、待抢单 | `color-mix(in srgb, var(--color-tag-orange-solid) 20%, transparent)` |
| `--color-tag-orange-border` | `#f5ae73` | 标签 橙色 · 描边 | 待接单｜新工单未分配、待抢单 | `color-mix(in srgb, var(--color-tag-orange-solid) 45%, transparent)` |
| `--color-tag-orange-solid` | `#f76b15` | 标签 橙色 · 实色底 | 待接单｜新工单未分配、待抢单 | — |
| `--color-tag-orange-text` | `#cc4e00` | 标签 橙色 · 文字 | 待接单｜新工单未分配、待抢单 | `color-mix(in srgb, var(--color-tag-orange-solid) 40%, #ffffff)` |
| `--color-tag-blue-bg` | `#eaf0ff` | 标签 蓝色 · 浅底 | 进行中｜处理中、执行中的常规工单 | `color-mix(in srgb, var(--color-tag-blue-solid) 20%, transparent)` |
| `--color-tag-blue-border` | `#9bbcff` | 标签 蓝色 · 描边 | 进行中｜处理中、执行中的常规工单 | `color-mix(in srgb, var(--color-tag-blue-solid) 45%, transparent)` |
| `--color-tag-blue-solid` | `#1a66ff` | 标签 蓝色 · 实色底 | 进行中｜处理中、执行中的常规工单 | — |
| `--color-tag-blue-text` | `#155ae5` | 标签 蓝色 · 文字 | 进行中｜处理中、执行中的常规工单 | `color-mix(in srgb, var(--color-tag-blue-solid) 40%, #ffffff)` |
| `--color-tag-purple-bg` | `#f7edfe` | 标签 紫色 · 浅底 | 待审核｜等待审核、审批、复核 | `color-mix(in srgb, var(--color-tag-purple-solid) 20%, transparent)` |
| `--color-tag-purple-border` | `#d1afec` | 标签 紫色 · 描边 | 待审核｜等待审核、审批、复核 | `color-mix(in srgb, var(--color-tag-purple-solid) 45%, transparent)` |
| `--color-tag-purple-solid` | `#8e4ec6` | 标签 紫色 · 实色底 | 待审核｜等待审核、审批、复核 | — |
| `--color-tag-purple-text` | `#8347b9` | 标签 紫色 · 文字 | 待审核｜等待审核、审批、复核 | `color-mix(in srgb, var(--color-tag-purple-solid) 40%, #ffffff)` |
| `--color-tag-green-bg` | `#e6f6eb` | 标签 绿色 · 浅底 | 已完成｜已完成、已通过、正常 | `color-mix(in srgb, var(--color-tag-green-solid) 20%, transparent)` |
| `--color-tag-green-border` | `#8eceaa` | 标签 绿色 · 描边 | 已完成｜已完成、已通过、正常 | `color-mix(in srgb, var(--color-tag-green-solid) 45%, transparent)` |
| `--color-tag-green-solid` | `#30a46c` | 标签 绿色 · 实色底 | 已完成｜已完成、已通过、正常 | — |
| `--color-tag-green-text` | `#2b9a66` | 标签 绿色 · 文字 | 已完成｜已完成、已通过、正常 | `color-mix(in srgb, var(--color-tag-green-solid) 40%, #ffffff)` |
| `--color-tag-amber-bg` | `#fff2de` | 标签 琥珀色 · 浅底 | 待处理｜需要跟进、临期提醒 | `color-mix(in srgb, var(--color-tag-amber-solid) 20%, transparent)` |
| `--color-tag-amber-border` | `#f5c18e` | 标签 琥珀色 · 描边 | 待处理｜需要跟进、临期提醒 | `color-mix(in srgb, var(--color-tag-amber-solid) 45%, transparent)` |
| `--color-tag-amber-solid` | `#eb8d2f` | 标签 琥珀色 · 实色底 | 待处理｜需要跟进、临期提醒 | — |
| `--color-tag-amber-text` | `#b86116` | 标签 琥珀色 · 文字 | 待处理｜需要跟进、临期提醒 | `color-mix(in srgb, var(--color-tag-amber-solid) 40%, #ffffff)` |
| `--color-tag-cyan-bg` | `#def7f9` | 标签 青色 · 浅底 | 运输中｜在途、运输、流转中 | `color-mix(in srgb, var(--color-tag-cyan-solid) 20%, transparent)` |
| `--color-tag-cyan-border` | `#7dcedc` | 标签 青色 · 描边 | 运输中｜在途、运输、流转中 | `color-mix(in srgb, var(--color-tag-cyan-solid) 45%, transparent)` |
| `--color-tag-cyan-solid` | `#00a2c7` | 标签 青色 · 实色底 | 运输中｜在途、运输、流转中 | — |
| `--color-tag-cyan-text` | `#0797b9` | 标签 青色 · 文字 | 运输中｜在途、运输、流转中 | `color-mix(in srgb, var(--color-tag-cyan-solid) 40%, #ffffff)` |
| `--color-tag-pink-bg` | `#fee9f5` | 标签 粉色 · 浅底 | 待回访｜待回访、待评价、客服跟进 | `color-mix(in srgb, var(--color-tag-pink-solid) 20%, transparent)` |
| `--color-tag-pink-border` | `#e7acd0` | 标签 粉色 · 描边 | 待回访｜待回访、待评价、客服跟进 | `color-mix(in srgb, var(--color-tag-pink-solid) 45%, transparent)` |
| `--color-tag-pink-solid` | `#d6409f` | 标签 粉色 · 实色底 | 待回访｜待回访、待评价、客服跟进 | — |
| `--color-tag-pink-text` | `#cf3897` | 标签 粉色 · 文字 | 待回访｜待回访、待评价、客服跟进 | `color-mix(in srgb, var(--color-tag-pink-solid) 40%, #ffffff)` |
| `--color-tag-sky-bg` | `#e6f4fe` | 标签 天蓝色 · 浅底 | 已派单｜已分配、已派单、已指派 | `color-mix(in srgb, var(--color-tag-sky-solid) 20%, transparent)` |
| `--color-tag-sky-border` | `#8ec8f6` | 标签 天蓝色 · 描边 | 已派单｜已分配、已派单、已指派 | `color-mix(in srgb, var(--color-tag-sky-solid) 45%, transparent)` |
| `--color-tag-sky-solid` | `#0090ff` | 标签 天蓝色 · 实色底 | 已派单｜已分配、已派单、已指派 | — |
| `--color-tag-sky-text` | `#0588f0` | 标签 天蓝色 · 文字 | 已派单｜已分配、已派单、已指派 | `color-mix(in srgb, var(--color-tag-sky-solid) 40%, #ffffff)` |
| `--color-tag-lime-bg` | `#eef6d6` | 标签 黄绿色 · 浅底 | 已归档｜已归档、已关闭、历史数据 | `color-mix(in srgb, var(--color-tag-lime-solid) 20%, transparent)` |
| `--color-tag-lime-border` | `#abc978` | 标签 黄绿色 · 描边 | 已归档｜已归档、已关闭、历史数据 | `color-mix(in srgb, var(--color-tag-lime-solid) 45%, transparent)` |
| `--color-tag-lime-solid` | `#5c7c2f` | 标签 黄绿色 · 实色底 | 已归档｜已归档、已关闭、历史数据 | — |
| `--color-tag-lime-text` | `#5c7c2f` | 标签 黄绿色 · 文字 | 已归档｜已归档、已关闭、历史数据 | `color-mix(in srgb, var(--color-tag-lime-solid) 40%, #ffffff)` |
| `--color-tag-red-bg` | `#feebec` | 标签 红色 · 浅底 | 已异常｜异常、失败、超期、需介入 | `color-mix(in srgb, var(--color-tag-red-solid) 20%, transparent)` |
| `--color-tag-red-border` | `#f4a9aa` | 标签 红色 · 描边 | 已异常｜异常、失败、超期、需介入 | `color-mix(in srgb, var(--color-tag-red-solid) 45%, transparent)` |
| `--color-tag-red-solid` | `#e5484d` | 标签 红色 · 实色底 | 已异常｜异常、失败、超期、需介入 | — |
| `--color-tag-red-text` | `#dc3e42` | 标签 红色 · 文字 | 已异常｜异常、失败、超期、需介入 | `color-mix(in srgb, var(--color-tag-red-solid) 40%, #ffffff)` |

## 4. 中性与其他颜色（45）

| 变量 | 值 | 名称 | 用途 | 暗色值 |
| --- | --- | --- | --- | --- |
| `--color-bg-white` | `#ffffff` | — | — | `#1d1e23` |
| `--color-bg-1` | `#f7f8fa` | — | — | `#121317` |
| `--color-bg-2` | `#fcfcfd` | — | — | `#101115` |
| `--color-bg-3` | `#f6f7fb` | — | — | `#212228` |
| `--color-bg-4` | `#eff0f3` | — | — | `#26272d` |
| `--color-bg-5` | `#e0e1e6` | — | — | `#2e2f36` |
| `--color-fill-1` | `#f6f7fb` | — | — | `rgba(255, 255, 255, 0.04)` |
| `--color-fill-2` | `#eff0f3` | — | — | `rgba(255, 255, 255, 0.08)` |
| `--color-fill-3` | `#e7e8ec` | — | — | `rgba(255, 255, 255, 0.12)` |
| `--color-fill-4` | `#e0e1e6` | — | — | `rgba(255, 255, 255, 0.16)` |
| `--color-border-1` | `#e0e1e6` | — | — | `rgba(255, 255, 255, 0.08)` |
| `--color-border-2` | `#d8d9e0` | — | — | `rgba(255, 255, 255, 0.12)` |
| `--color-border-3` | `#cdced6` | — | — | `rgba(255, 255, 255, 0.16)` |
| `--color-border-4` | `#b9bbc5` | — | — | `rgba(255, 255, 255, 0.24)` |
| `--color-text-1` | `#1e1f24` | — | — | `#f0f1f5` |
| `--color-text-2` | `#62636b` | — | — | `#b9bbc4` |
| `--color-text-2-weak` | `#81828c` | — | — | `#9fa1ab` |
| `--color-text-3` | `#8b8d97` | — | — | — |
| `--color-text-4` | `#b9bbc5` | — | — | `#61636c` |
| `--color-white` | `#ffffff` | — | — | — |
| `--color-bg-deep` | `#1e1f24` | — | — | `#1d1e23` |
| `--color-nav-bg` | `#1c4c9c` | — | — | `#1c4c9c` |
| `--color-nav-bg-deep` | `#163a6e` | — | — | `#163a6e` |
| `--color-mask` | `rgba(30, 31, 36, 0.35)` | — | — | `rgba(0, 0, 0, 0.6)` |
| `--color-border-translucent-soft` | `rgba(30, 31, 36, 0.06)` | — | — | `rgba(255, 255, 255, 0.06)` |
| `--color-border-translucent` | `rgba(30, 31, 36, 0.08)` | — | — | `rgba(255, 255, 255, 0.1)` |
| `--color-border-translucent-strong` | `rgba(30, 31, 36, 0.12)` | — | — | `rgba(255, 255, 255, 0.16)` |
| `--color-focus-soft` | `rgba(25, 102, 255, 0.12)` | — | — | `rgba(25, 102, 255, 0.2)` |
| `--color-focus-ring` | `rgba(25, 102, 255, 0.35)` | — | — | `rgba(76, 134, 255, 0.45)` |
| `--color-on-solid-fill` | `rgba(255, 255, 255, 0.12)` | — | — | — |
| `--color-on-solid-fill-strong` | `rgba(255, 255, 255, 0.22)` | — | — | — |
| `--color-on-solid-border` | `rgba(255, 255, 255, 0.32)` | — | — | — |
| `--color-on-solid-text` | `rgba(255, 255, 255, 0.9)` | — | — | — |
| `--color-on-solid-text-strong` | `rgba(255, 255, 255, 0.92)` | — | — | — |
| `--color-switch-track` | `var(--color-fill-3)` | — | — | `rgba(255, 255, 255, 0.2)` |
| `--color-switch-track-border` | `var(--color-border-2)` | — | — | `rgba(255, 255, 255, 0.24)` |
| `--color-switch-thumb` | `var(--color-white)` | — | — | `var(--color-white)` |
| `--color-brand` | `var(--color-primary-solid)` | — | — | — |
| `--color-brand-hover` | `var(--color-primary-solid-hover)` | — | — | — |
| `--color-brand-active` | `var(--color-primary-text)` | — | — | — |
| `--color-brand-deep` | `var(--color-primary-text-strong)` | — | — | — |
| `--color-brand-soft` | `var(--color-primary-bg-subtle)` | — | — | — |
| `--color-bg` | `var(--color-bg-1)` | — | — | — |
| `--color-surface` | `var(--color-bg-white)` | — | — | — |
| `--color-hover-bg` | `var(--color-fill-1)` | — | — | — |

## 5. 图表（24）

| 变量 | 值 | 名称 | 用途 | 暗色值 |
| --- | --- | --- | --- | --- |
| `--chart-1` | `var(--color-primary-solid)` | 图表 1 | 首序列 / 主指标 | — |
| `--chart-2` | `var(--color-tag-cyan-solid)` | 图表 2 | 第二序列 | — |
| `--chart-3` | `var(--color-tag-green-solid)` | 图表 3 | 第三序列 / 正向 | — |
| `--chart-4` | `var(--color-tag-amber-solid)` | 图表 4 | 第四序列 / 需注意 | — |
| `--chart-5` | `var(--color-tag-purple-solid)` | 图表 5 | 第五序列 | — |
| `--chart-6` | `var(--color-tag-sky-solid)` | 图表 6 | 第六序列 | — |
| `--chart-7` | `var(--color-tag-pink-solid)` | 图表 7 | 第七序列 | — |
| `--chart-8` | `var(--color-text-3)` | 图表 8 | 兜底 / 「其他」类目 | — |
| `--color-chart-1` | `#1966ff` | — | — | `#4d91ff` |
| `--color-chart-2` | `#0fa3b1` | — | — | `#39d8bf` |
| `--color-chart-3` | `#30a46c` | — | — | `#f5c45c` |
| `--color-chart-4` | `#eb8d2f` | — | — | `#f07575` |
| `--color-chart-5` | `#e5484d` | — | — | `#9f8cfa` |
| `--color-chart-6` | `#d6559b` | — | — | `#52bde8` |
| `--color-chart-7` | `#7c5cd6` | — | — | `#3fa9d8` |
| `--color-chart-8` | `#6e9f18` | — | — | `#7ed6a5` |
| `--color-chart-9` | `#0e9384` | — | — | `#e8a33d` |
| `--color-chart-10` | `#4f6bed` | — | — | `#d966b0` |
| `--color-chart-11` | `#9a6a2e` | — | — | `#8b9ecf` |
| `--color-chart-12` | `#6b7280` | — | — | `#5fbfa8` |
| `--chart-surface-bg` | `var(--color-bg-2)` | — | — | — |
| `--chart-surface-border` | `var(--color-border-1)` | — | — | — |
| `--chart-surface-title` | `var(--color-text-2)` | — | — | — |
| `--chart-surface-hint` | `var(--color-text-3)` | — | — | — |

## 6. 间距 / 尺寸 / 圆角（22）

| 变量 | 值 | 名称 | 用途 | 暗色值 |
| --- | --- | --- | --- | --- |
| `--radius-sm` | `4px` | — | — | — |
| `--radius-md` | `6px` | — | — | — |
| `--radius-lg` | `8px` | — | — | — |
| `--radius-xl` | `12px` | — | — | — |
| `--space-1` | `4px` | 间距 1 | 图标与文字的最小间隔 | — |
| `--space-2` | `8px` | 间距 2 | 标签内边距、紧密元素间距 | — |
| `--space-3` | `12px` | 间距 3 | 表单项内部间距 | — |
| `--space-4` | `16px` | 间距 4 | 卡片内边距、常规元素间距 | — |
| `--space-5` | `20px` | 间距 5 | 卡片间距、分组间距 | — |
| `--space-6` | `24px` | 间距 6 | 页面区块间距 | — |
| `--space-7` | `32px` | 间距 7 | 大区块内边距 | — |
| `--space-8` | `40px` | 间距 8 | 页面级留白 | — |
| `--size-control-sm` | `28px` | 小 | 次要按钮、标签页 | — |
| `--size-control` | `32px` | 默认 | 常规按钮、输入框、选择器 | — |
| `--size-control-lg` | `40px` | 大 | 登录表单、单字段录入页 | — |
| `--size-control-mini` | `24px` | 迷你 | 表格内操作、紧凑工具栏 | — |
| `--size-icon-sm` | `14px` | — | — | — |
| `--size-icon` | `16px` | — | — | — |
| `--size-icon-lg` | `20px` | — | — | — |
| `--size-row` | `48px` | 表格行高 | 列表页默认行高，信息可读性优先 | — |
| `--size-row-compact` | `44px` | 表格行高 · 紧凑 | 列多、需要一屏看更多时切换 | — |
| `--size-line` | `22px` | 正文行高 | 14px 字号对应的标准行高 | — |

## 7. 字体（14）

| 变量 | 值 | 名称 | 用途 | 暗色值 |
| --- | --- | --- | --- | --- |
| `--font-family-base` | `'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif` | — | — | — |
| `--font-family-mono` | `'SFMono-Regular', Consolas, Menlo, monospace` | — | — | — |
| `--font-size-caption` | `14px` | — | — | — |
| `--font-size-body` | `14px` | — | — | — |
| `--font-size-title-1` | `16px` | — | — | — |
| `--font-size-dialog-title` | `17px` | — | — | — |
| `--font-size-title-2` | `20px` | — | — | — |
| `--font-size-title-3` | `24px` | — | — | — |
| `--font-size-display-1` | `36px` | — | — | — |
| `--font-weight-light` | `300` | — | — | — |
| `--font-weight-regular` | `400` | — | — | — |
| `--font-weight-medium` | `500` | — | — | — |
| `--font-weight-semibold` | `600` | — | — | — |
| `--font-weight-bold` | `700` | — | — | — |

## 8. 阴影与层级（17）

| 变量 | 值 | 名称 | 用途 | 暗色值 |
| --- | --- | --- | --- | --- |
| `--shadow-switch-thumb` | `var(--shadow-xs)` | — | — | `0 1px 2px rgba(0, 0, 0, 0.35)` |
| `--shadow-none` | `none` | — | — | `none` |
| `--shadow-special` | `0 0 1px rgba(0, 0, 0, 0.3)` | — | — | `0 0 1px rgba(0, 0, 0, 0.6)` |
| `--shadow-1` | `0 -2px 5px rgba(0, 0, 0, 0.1)` | — | — | `0 -2px 5px rgba(0, 0, 0, 0.5)` |
| `--shadow-2` | `0 0 10px rgba(0, 0, 0, 0.1)` | — | — | `0 0 10px rgba(0, 0, 0, 0.55)` |
| `--shadow-3` | `0 0 20px rgba(0, 0, 0, 0.1)` | — | — | `0 0 20px rgba(0, 0, 0, 0.6)` |
| `--shadow-xs` | `0 1px 3px rgba(30, 31, 36, 0.08)` | — | — | `0 1px 3px rgba(0, 0, 0, 0.5)` |
| `--shadow-sm` | `0 2px 8px rgba(29, 33, 41, 0.06)` | — | — | `0 2px 8px rgba(0, 0, 0, 0.45)` |
| `--shadow-card` | `0 2px 8px rgba(29, 33, 41, 0.06)` | — | — | `0 2px 8px rgba(0, 0, 0, 0.45)` |
| `--shadow-hover` | `0 6px 16px rgba(29, 33, 41, 0.10)` | — | — | `0 6px 16px rgba(0, 0, 0, 0.5)` |
| `--shadow-toast` | `0 6px 20px rgba(30, 31, 36, 0.18)` | — | — | `0 6px 20px rgba(0, 0, 0, 0.6)` |
| `--z-base` | `0` | — | — | — |
| `--z-sticky` | `10` | — | — | — |
| `--z-dropdown` | `100` | — | — | — |
| `--z-mask` | `1000` | — | — | — |
| `--z-modal` | `1010` | — | — | — |
| `--z-message` | `1200` | — | — | — |

## 9. 动效（7）

| 变量 | 值 | 名称 | 用途 | 暗色值 |
| --- | --- | --- | --- | --- |
| `--duration-fast` | `0.16s` | — | — | — |
| `--duration-base` | `0.18s` | — | — | — |
| `--duration-slow` | `0.24s` | — | — | — |
| `--duration-slower` | `0.42s` | — | — | — |
| `--ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | — | — | — |
| `--ease-out` | `ease-out` | — | — | — |
| `--ease-linear` | `linear` | — | — | — |

## 10. 布局（17）

| 变量 | 值 | 名称 | 用途 | 暗色值 |
| --- | --- | --- | --- | --- |
| `--app-tile-orange` | `linear-gradient(180deg, color-mix(in srgb, var(--color-tag-orange-solid) 76%, var(--color-white)), var(--color-tag-orange-solid))` | — | — | — |
| `--app-tile-amber` | `linear-gradient(180deg, color-mix(in srgb, var(--color-tag-amber-solid) 76%, var(--color-white)), var(--color-tag-amber-solid))` | — | — | — |
| `--app-tile-green` | `linear-gradient(180deg, color-mix(in srgb, var(--color-tag-green-solid) 76%, var(--color-white)), var(--color-tag-green-solid))` | — | — | — |
| `--app-tile-cyan` | `linear-gradient(180deg, color-mix(in srgb, var(--color-tag-cyan-solid) 76%, var(--color-white)), var(--color-tag-cyan-solid))` | — | — | — |
| `--app-tile-sky` | `linear-gradient(180deg, color-mix(in srgb, var(--color-tag-sky-solid) 76%, var(--color-white)), var(--color-tag-sky-solid))` | — | — | — |
| `--app-tile-blue` | `linear-gradient(180deg, color-mix(in srgb, var(--color-tag-blue-solid) 76%, var(--color-white)), var(--color-tag-blue-solid))` | — | — | — |
| `--app-tile-purple` | `linear-gradient(180deg, color-mix(in srgb, var(--color-tag-purple-solid) 76%, var(--color-white)), var(--color-tag-purple-solid))` | — | — | — |
| `--app-tile-pink` | `linear-gradient(180deg, color-mix(in srgb, var(--color-tag-pink-solid) 76%, var(--color-white)), var(--color-tag-pink-solid))` | — | — | — |
| `--app-tile-red` | `linear-gradient(180deg, color-mix(in srgb, var(--color-tag-red-solid) 76%, var(--color-white)), var(--color-tag-red-solid))` | — | — | — |
| `--app-tile-lime` | `linear-gradient(180deg, color-mix(in srgb, var(--color-tag-lime-solid) 76%, var(--color-white)), var(--color-tag-lime-solid))` | — | — | — |
| `--topbar-height` | `64px` | — | — | — |
| `--sidebar-width` | `210px` | — | — | — |
| `--content-max` | `1280px` | — | — | — |
| `--breakpoint-sm` | `640px` | — | — | — |
| `--breakpoint-md` | `900px` | — | — | — |
| `--breakpoint-lg` | `1024px` | — | — | — |
| `--breakpoint-xl` | `1279px` | — | — | — |

## 11. 其它（6）

| 变量 | 值 | 名称 | 用途 | 暗色值 |
| --- | --- | --- | --- | --- |
| `--doc-sidebar-width` | `268px` | — | — | — |
| `--icon-accent` | `color-mix(in srgb, currentColor 38%, transparent)` | — | — | — |
| `--line-height-tight` | `1.25` | 标题行高 | 标题、数字大字，收紧行距让层级更清晰 | — |
| `--line-height-relaxed` | `1.7` | 长文行高 | 说明段落、多行辅助文字 | — |
| `--opacity-disabled` | `0.4` | — | — | — |
| `--opacity-muted` | `0.6` | — | — | — |

## 暗色规则

- 切换方式：`<html data-theme="dark">`（不是 body），一处生效。
- 暗色只覆盖 **119** 条，其余沿用亮色定义。
- 暗色不改色板：浅底类改为彩色透明叠加，实色底（`-solid`）保持不动以保证白字对比度。
- 写页面时**不要**为暗色单独写一套颜色，只允许用同一批变量。

## 响应式覆盖（在 @media 内改的变量）

| 断点 | 变量 | 覆盖值 |
| --- | --- | --- |
| `@media (max-width: 1024px)` | `--doc-sidebar-width` | `248px` |

> 另有 19 条变量声明不在上面两个主题块里：图表暗色面板（`.is-chart-dark-surface`）与内容区局部默认值（`.content-inner`），属于**组件/区块作用域**，不是全局主题变量，页面里不要直接引用。
