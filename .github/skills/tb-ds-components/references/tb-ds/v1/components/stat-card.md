# StatCard

- 导入：`import { StatCard } from '@jiaotongbang/ds-vue'`
- 源码：`packages/ds-vue/src/components/StatCard.vue`（44 行）
- 分类：数据展示
- 演示页：`/components/data-card`

## Props

| 名 | 必填 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `label` | 是 | `string` | — |
| `value` | 是 | `string | number` | — |
| `unit` | — | `string` | — |
| `icon` | — | `string` | — |
| `tone` | — | `'primary' | 'success' | 'warning' | 'danger' | 'neutral'` | `'neutral'` |
| `hint` | — | `string` | — |
| `trend` | — | `{ direction: 'up' | 'down'; text: string }` | — |

## v-model

（无）

## Emits

（无）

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
