# 历史 CSS 治理清单

> **本文档不是"待办美化清单"，而是技术债台账。** 目的是让后续改造有据可依，而不是一次性全局替换。
> 最后盘点：**2026-11-18**（基线，尚未开始治理）

## 一、硬性禁止

1. **不允许一次性全局正则替换。** 裸 px → Token 会改变布局尺寸与间距（例如 `padding: 10px` 找不到整数档位，无论映射到 8 还是 12 都变了）。
2. **不允许为了 Token 化导致原页面布局、尺寸、间距变化。** 每次迁移必须前后截图对比。
3. **治理不是 P0 阻塞项。** 新组件必须用 Token，历史页面按需迁移。
4. 首次迁移只做「数值恰好等于某个 Token 值」的情况（如 `16px → var(--space-4)`），一个像素都不差。

## 二、基线盘点（`src/styles/pages.css`，10074 行）

| 类别 | 处数 | 说明 |
| --- | --- | --- |
| 间距裸 px（margin / padding / gap） | **661** | 最大头；其中大量是非档位值（5/6/7/9/10/14/18/22/26…） |
| 宽高裸 px（width / height / min / max） | **397** | 缺「常用宽高」Token 家族 |
| `line-height` 裸值 | **91** | Token 已有（`--size-line` / `--line-height-*`），只是没用 |
| 动效裸值（transition / animation） | **77** | Token 已有（`--duration-*` / `--ease-*`） |
| `box-shadow` 非变量 | **37** | Token 只有 5 档，部分阴影确实没有对应档位 |
| `border-radius` 裸 px | **25** | 违反「只用 4/6/8/12」 |
| `z-index` 裸值 | **22** | Token 已有（`--z-*`） |
| `rgb()/rgba()` | **3** | 零散 |
| **颜色 hex** | **0** | ✅ 已清零 |

`global.css` 的 `:root` 之外另有 **30 处 hex**（暗色段与骨架样式）。

## 三、按优先级分批（不是按文件）

### 第 0 批（已在本轮完成，零风险）

纯 bug 修复，不涉及视觉取舍：

| 修复 | 原值 | 改为 |
| --- | --- | --- |
| `--shadow-3`（pages.css，全屏浮层） | 未定义 → 阴影失效 | `--shadow-toast` |
| `--shadow-2`（pages.css ×2、data.css） | 未定义 → 阴影失效 | `--shadow-sm` |
| `--radius-circle`（pages.css） | 未定义 → 圆角失效（方形） | `50%` |
| `--radius-full`（data.css） | 未定义 → 圆角失效 | `999px` |
| `--color-bg-hover`（data.css ×2） | 未定义 → 背景失效 | `--color-fill-1` |
| `--color-bg-selected`（data.css ×2） | 未定义 → 背景失效 | `--color-primary-bg-subtle` |
| `--font-size-title` / `-title-lg`（studio.css ×3） | 未定义 → 字号失效 | `--font-size-title-2` / `-3` |
| `--shadow-md` / `--shadow-lg`（studio.css） | 未定义 → 阴影失效 | `--shadow-sm` / `--shadow-hover` |

### 第 1 批｜零误差替换（推荐先做）

只迁移「数值与 Token 完全相等」的写法，视觉零变化：

- `padding/margin/gap: 4px → --space-1`、`8px → --space-2`、`12px → --space-3`、`16px → --space-4`、`20px → --space-5`、`24px → --space-6`、`32px → --space-7`、`40px → --space-8`
- `z-index` 按档归并：`1/2/3/25/30/35/40/44/45 → --z-sticky`、`100 → --z-dropdown`、`1200 → --z-message`（**逐个确认上下文语义，不能盲替**）
- `transition` 的 `0.16s → --duration-fast`、`0.18s → --duration-base`、`0.24s → --duration-slow`
- `cubic-bezier(0.4, 0, 0.2, 1) → --ease-standard`、`linear → --ease-linear`
- `border-radius: 4/6/8/12px → --radius-sm/md/lg/xl`

### 第 2 批｜需要判断的非档位值

`5 / 6 / 7 / 9 / 10 / 14 / 18 / 22 / 26px` 这类值**没有对应 Token**。处理方式二选一，且必须逐处决策：

- 若该处属于「光学微调」（如 1/2/3px 的描边微移），**保留字面量**并加注释；
- 若该处本来就是随手值，**收敛到最近档位**，并截图确认视觉可接受。

### 第 3 批｜新增 Token 才能覆盖

- 常用宽高（`397` 处）：需评估是否新增 `--size-avatar-sm/md/lg`、`--size-panel-*` 一族，避免造无意义变量。
- 阴影（`37` 处）：现有 5 档不够，按实际场景补 1–2 档。

## 四、按页面优先处理顺序

治理跟着业务走，不按文件行号走：

| 顺序 | 页面 / 模块 | 理由 |
| --- | --- | --- |
| 1 | `src/低代码平台界面/`（v2 原型还原） | 正在开发，顺手用新 Token，不留新债 |
| 2 | `src/低代码平台/`（v1） | 与原型结构不符，未来可能被 v2 替代，暂不大改 |
| 3 | `src/数据底座/` | 已交付批次先不动，新批次用新 Token |
| 4 | `src/pages/*`（规范站自身） | 规范站是「示例」，改造需同步截图，成本高收益低，最后做 |

## 五、暗色主题已知缺口

- `--color-text-2` / `--color-text-3` / `--color-text-4` **暗色段未覆盖**，沿用亮色值。`--color-text-3`(#8b8d97) 在 `#1d1e23` 上对比度约 5:1，可读但偏暗。
- 建议做法：先补这 3 个覆盖（低风险、纯视觉），再逐页验收暗色。
- 状态：**待用户确认后执行**，本轮未改。

## 六、每批迁移的验收口径

1. 迁移前后各截一张同尺寸截图（亮色 + 暗色）。
2. 逐像素目视比对，确认无位移、无尺寸变化。
3. `tsc --noEmit` + `npm run build` 通过。
4. 在本文档记录：日期 / 批次 / 迁移处数 / 保留字面量的处数与原因。
