# Modal

- 导入：`import { Modal } from '@jiaotongbang/ds-vue'`
- 源码：`packages/ds-vue/src/components/Modal.vue`（109 行）
- 分类：反馈
- 演示页：`/components/modal`

## Props

| 名 | 必填 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `title` | — | `string` | — |
| `description` | — | `string` | — |
| `size` | — | `'sm' | 'md' | 'lg' | 'xl'` | `'md'` |
| `width` | — | `number` | — |
| `maskClosable` | — | `boolean` | `true` |
| `keyboard` | — | `boolean` | `true` |
| `closable` | — | `boolean` | `true` |
| `loading` | — | `boolean` | `false` |
| `footer` | — | `boolean` | `true` |
| `ariaLabel` | — | `string` | — |

## v-model

`v-model:open`

## Emits

`after-close`、`close`、`confirm`

## Slots

`默认插槽`、`#head`、`#subheader`、`#footer`

## Expose

**无**（本库所有组件都不暴露 ref 方法）

## 内部组合

模板里用到的其它中台组件：`OverlayShell`、`Icon`、`Button`、`Spinner`

## 反模式

<!-- MANUAL:START -->
通用陷阱（不要用 ref 方法、浮层会被 teleport、写死颜色字号会被校验拦）见 [anti-patterns.md](../anti-patterns.md) 里本组件那一组；本组件专属的误用对照写在这两行标记之间。
<!-- MANUAL:END -->
