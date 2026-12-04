# Popover

- 导入：`import { Popover } from '@jiaotongbang/ds-vue'`
- 源码：`packages/ds-vue/src/components/Popover.vue`（67 行）
- 分类：数据展示
- 演示页：`/components/popover`

## Props

| 名 | 必填 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `title` | — | `string` | — |
| `placement` | — | `'top' | 'bottom'` | `'top'` |
| `align` | — | `'center' | 'start'` | `'center'` |
| `modelValue` | — | `boolean` | — |

## v-model

（无）

## Emits

`update:modelValue`

## Slots

`默认插槽`、`#content`、`#footer`

## Expose

**无**（本库所有组件都不暴露 ref 方法）

## 反模式

<!-- MANUAL:START -->
通用陷阱（不要用 ref 方法、浮层会被 teleport、写死颜色字号会被校验拦）见 [anti-patterns.md](../anti-patterns.md) 里本组件那一组；本组件专属的误用对照写在这两行标记之间。
<!-- MANUAL:END -->
