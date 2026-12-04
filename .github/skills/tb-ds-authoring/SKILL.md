---
name: tb-ds-authoring
description: 在交通帮中台组件库（packages/ds-vue）内新增或改造 Vue 组件时使用。当需要加一个 ds- 组件、扩展现有组件的 Props/Emits/Slots、修组件样式、或核对类名归属时使用。含「pages.css → SFC → index.ts → 校验脚本」的真实顺序与红线。
license: UNLICENSED
compatibility: 本仓库（React 规范站 + packages/ds-vue）内使用；需要能跑 npm scripts（vue:css / vue:check / skills:build）。
metadata:
  version: "1.0.0"
  source: scripts/check-vue-css.mjs
  classes_total: "700"
---

# 交通帮中台 · 组件开发（authoring）

> **适用范围**：只适用于在 `packages/ds-vue`（**Vue 3**）里新增/改造组件。
> 本仓库的 **React** 组件（`src/components/ds/*.tsx`）有自己的一套写法与索引（`.ai/design-system-index/components.md`），不要按本文改它。

## 0. 六步法（顺序不能反）

```
① src/styles/pages.css 写 ds-* 类（唯一实现层）
② packages/ds-vue/src/components/Xxx.vue 只组合类名，不写样式
③ packages/ds-vue/src/index.ts 导出组件 + 类型
④ npm run vue:css      （从 pages.css 抽样式到 ds-vue.css）
⑤ npm run vue:check    （组件用到的类名是否都有样式）
⑥ npx vue-tsc --noEmit （类型）
⑦ npm run skills:build （重建知识库，让 Skill 同步新组件）
```

```bash
npm run vue:css && npm run vue:check && npm run skills:build
cd vue && npx vue-tsc --noEmit
```

> 顺序反了会怎样：先写 SFC 再补样式 → `vue:check` 报「类名在 pages.css 里没有样式」；
> 忘了 `vue:css` → 演示站与消费方都拿不到新类的样式。

## 1. 红线（六条）

1. **样式只写在 `src/styles/pages.css`**。SFC 里的 `<style>` 只允许 `scoped` 的极少数布局微调，不允许出现颜色/字号/圆角/阴影字面值。
2. **不引第三方 UI 库**（Element Plus / Avue / Naive 等）到组件库内；要兜底由使用方页面决定（见 `tb-ds-components` §4）。
3. **不新造颜色与尺寸**：一律 `var(--*)`，变量必须已在 `global.css` 里存在。
4. **`defineExpose` 保持 0**（全库现状）：需要命令式行为时用 `v-model` + emits，别开先例。
5. **类名所有权**：`ds-` 前缀归组件库；平台独有骨架用各自前缀（本仓库里 `lc-` / `st-` / `dp-` / `sc-`），不要混用。
6. **改组件必须走交付节奏**：给 dev 深链 → 用户验收 → 才编译单文件（见仓库 `AGENTS.md`）。

## 2. 命名

| 对象 | 规则 | 例 |
| --- | --- | --- |
| 组件文件 | PascalCase.vue | `DateRangePicker.vue` |
| 组件导出名 | 与文件名一致 | `export { default as DateRangePicker }` |
| 根类 | `ds-` + 组件短名（或既有前缀族） | `.ds-btn` `.sel` `.mdl` `.pg` `.frm` `.tabs` |
| 状态类 | `is-` / `has-` 前缀 | `is-active` `is-disabled` `is-error` `is-open` `is-selected` |
| 尺寸档 | 独立类，默认档不加类 | `ds-btn-mini` / `ds-btn-small` / `ds-btn-large` |
| 变体 | 语义化后缀 | `ds-btn-primary` / `ds-tag-blue` |

前缀族（`pages.css` 里已登记，`vue:check` 用的就是这套）：
`ds` `dsc` `drw` `mdl` `frm` `inp` `msg` `sel` `tabs` `pg` `alert` `tag` `msk` `pop` `tip` `toast` `cal` `spin` `anchor` `dp` `dtp` `trp`。

## 3. 组件写法约定（Vue 3.4 + TS）

```vue
<script setup lang="ts">
import { computed } from 'vue'

/** 一句话说明这个组件是什么、不该用它做什么 */
export interface XxxItem {
  key: string
  label: string
}

const props = withDefaults(
  defineProps<{
    items: XxxItem[]
    size?: 'sm' | 'default' | 'lg'
    disabled?: boolean
  }>(),
  { size: 'default', disabled: false },
)

const emit = defineEmits<{ select: [key: string] }>()
</script>

<template>
  <div :class="['ds-xxx', `ds-xxx-${props.size}`, { 'is-disabled': props.disabled }]">
    <button v-for="item in props.items" :key="item.key" type="button" @click="emit('select', item.key)">
      {{ item.label }}
    </button>
  </div>
</template>
```

- props 用 `withDefaults` 给默认值（知识库靠它抽取默认值，不给就显示 `—`）。
- emits 用**类型字面量**声明（`{ select: [key: string] }`），知识库靠它抽取事件名。
- 插槽要写 `name`，需要类型时用 `defineSlots<{ … }>()`。
- 受控值用 `defineModel` 或 `modelValue` + `update:modelValue`。

## 4. 加/改完怎么自检

| 检查 | 命令 | 期望 |
| --- | --- | --- |
| 类名有样式 | `npm run vue:check` | `✓ 组件用到的 N 个中台类名…` |
| 样式已抽取 | `npm run vue:css` | 无报错；`packages/ds-vue/styles/ds-vue.css` 变大/更新 |
| 类型 | `cd vue && npx vue-tsc --noEmit` | exit 0 |
| 图标存在 | `npm run icons:check` | ✓ |
| 知识库同步 | `npm run skills:build` | 五项 ✓；新组件出现在 `index.md` 的对应分类 |
| 知识库自洽 | `node scripts/verify-skill.mjs` | 8 条断言通过 |

## 5. 什么时候读 references

| 情况 | 读什么 |
| --- | --- |
| 不确定某个类名是否已存在 / 被谁用 | `references/tb-ds/v1/classes.md`（700 个类，标注「组件在用 / 仅样式」） |
| 要看现有组件怎么写的 | `packages/ds-vue/src/components/` 下同类组件 |
| 要确认组件的 props/emits | 改完后用 `skills:build` 生成的 `components/<name>.md` |
| 要动颜色/间距变量 | 先过 `tb-ds-tokens` skill 的硬规则 |

## 6. 边界

- 本 skill 只管**组件库内部**；业务页面用 `tb-ds-pages`，单控件选型用 `tb-ds-components`。
- 不擅自升级依赖、不改构建配置；需要新依赖时先说明理由并记入仓库 `.ai/DECISIONS.md`。
- 组件对外行为有变化（props 增删、DOM 结构变化）→ 必须同步 `skills:build`，否则知识库会教旧 API。
