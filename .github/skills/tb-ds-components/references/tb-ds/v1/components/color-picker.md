# ColorPicker

- 导入：`import { ColorPicker } from '@jiaotongbang/ds-vue'`
- 源码：`packages/ds-vue/src/components/ColorPicker.vue`（366 行）
- 分类：数据输入
- 演示页：`/components/color-picker`

## Props

| 名 | 必填 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `modelValue` | 是 | `string` | — |
| `presets` | — | `string[]` | `() => []` |
| `alpha` | — | `boolean` | `false` |
| `alphaValue` | — | `number` | `100` |
| `allowClear` | — | `boolean` | `false` |
| `disabled` | — | `boolean` | `false` |
| `ariaLabel` | — | `string` | `'选择颜色'` |
| `placeholder` | — | `string` | `'未选择'` |

## v-model

（无）

## Emits

`update:modelValue`、`update:alphaValue`、`alpha-change`、`change`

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
