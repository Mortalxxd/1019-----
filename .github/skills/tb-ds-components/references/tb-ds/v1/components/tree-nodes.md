# TreeNodes

- ⚠️ **内部件**：不对外导出，只由其它组件引用，页面里不要直接用
- 源码：`packages/ds-vue/src/components/TreeNodes.vue`（126 行）
- 分类：（内部件）
- 演示页：**没有任何演示页**

## Props

| 名 | 必填 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `nodes` | 是 | `TreeNodeData[]` | — |
| `expanded` | 是 | `string[]` | — |
| `activeKey` | — | `string` | — |
| `checked` | 是 | `string[]` | — |
| `checkable` | 是 | `boolean` | — |
| `reserveToggle` | 是 | `boolean` | — |
| `onPick` | 是 | `(node: TreeNodeData) => void` | — |
| `onToggle` | 是 | `(key: string) => void` | — |
| `onToggleCheck` | 是 | `(node: TreeNodeData) => void` | — |
| `onAdd` | — | `(node: TreeNodeData) => void` | — |
| `onEdit` | — | `(node: TreeNodeData) => void` | — |

## v-model

（无）

## Emits

（无）

## Slots

（无具名插槽）

## Expose

**无**（本库所有组件都不暴露 ref 方法）

## 内部组合

模板里用到的其它中台组件：`Icon`、`TreeNodes`

## 反模式

<!-- MANUAL:START -->
通用陷阱（不要用 ref 方法、浮层会被 teleport、写死颜色字号会被校验拦）见 [anti-patterns.md](../anti-patterns.md) 里本组件那一组；本组件专属的误用对照写在这两行标记之间。
<!-- MANUAL:END -->
