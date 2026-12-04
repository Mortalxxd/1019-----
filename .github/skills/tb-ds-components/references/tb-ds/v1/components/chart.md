# Chart

- 导入：`import { Chart } from '@jiaotongbang/ds-vue'`
- 源码：`packages/ds-vue/src/components/Chart.vue`（143 行）
- 分类：图表
- 演示页：`/charts`

## Props

| 名 | 必填 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `type` | 是 | `ChartType` | — |
| `data` | 是 | `ChartDatum[]` | — |
| `theme` | — | `ChartThemeName` | `'light'` |
| `height` | — | `number` | `CHART_HEIGHTS.md` |
| `palette` | — | `string[]` | — |
| `legend` | — | `boolean` | — |
| `label` | — | `boolean` | — |
| `smooth` | — | `boolean` | — |
| `horizontal` | — | `boolean` | — |
| `max` | — | `number` | — |
| `unit` | — | `string` | — |
| `emptyText` | — | `string` | `'暂无数据'` |
| `ariaLabel` | — | `string` | — |

## v-model

（无）

## Emits

`pick`

## Slots

（无具名插槽）

## Expose

**无**（本库所有组件都不暴露 ref 方法）

## 内部组合

模板里用到的其它中台组件：`Empty`

## 反模式

<!-- MANUAL:START -->
通用陷阱（不要用 ref 方法、浮层会被 teleport、写死颜色字号会被校验拦）见 [anti-patterns.md](../anti-patterns.md) 里本组件那一组；本组件专属的误用对照写在这两行标记之间。
<!-- MANUAL:END -->
