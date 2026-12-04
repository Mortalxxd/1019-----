# DataPager

- 导入：`import { DataPager } from '@jiaotongbang/ds-vue'`
- 源码：`packages/ds-vue/src/components/DataPager.vue`（69 行）
- 分类：（无独立页）
- 演示页：`/components/table`

## Props

| 名 | 必填 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `total` | 是 | `number` | — |
| `page` | 是 | `number` | — |
| `pageSize` | 是 | `number` | — |

## v-model

（无）

## Emits

`change`

## Slots

（无具名插槽）

## Expose

**无**（本库所有组件都不暴露 ref 方法）

## 内部组合

模板里用到的其它中台组件：`Icon`

## 反模式

<!-- MANUAL:START -->
通用陷阱（不要用 ref 方法、浮层会被 teleport、写死颜色字号会被校验拦）见 [anti-patterns.md](../anti-patterns.md) 里本组件那一组；本组件专属的误用对照写在这两行标记之间。
<!-- MANUAL:END -->
