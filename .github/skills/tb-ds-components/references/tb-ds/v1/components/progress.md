# Progress

- 导入：`import { Progress } from '@jiaotongbang/ds-vue'`
- 源码：`packages/ds-vue/src/components/Progress.vue`（50 行）
- 分类：数据展示
- 演示页：`/components/progress`

## Props

| 名 | 必填 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `percent` | 是 | `number` | — |
| `tone` | — | `'primary' | 'success' | 'warning' | 'danger'` | `'primary'` |
| `type` | — | `'line' | 'ring'` | `'line'` |
| `showText` | — | `boolean` | `true` |

## v-model

（无）

## Emits

（无）

## Slots

（无具名插槽）

## Expose

**无**（本库所有组件都不暴露 ref 方法）

## 反模式

<!-- MANUAL:START -->
通用陷阱（不要用 ref 方法、浮层会被 teleport、写死颜色字号会被校验拦）见 [anti-patterns.md](../anti-patterns.md) 里本组件那一组；本组件专属的误用对照写在这两行标记之间。
<!-- MANUAL:END -->
