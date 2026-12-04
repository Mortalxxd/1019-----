# 页面模式（真实页面反推）

> **本文件由 `scripts/build-skill-patterns.mjs` 生成，不要手改。**
> 来源：`vue/src/pages/*.vue` + `vue/src/pages/registry.ts`
> 源码指纹：`sha1:6aab57cddc85`
> 规模：**84** 个页面，其中登记路由 **83** 个

## 0. 标准页面骨架

```vue
<template>
  <div class="page">
    <div>
      <h1 class="page-title">页面标题</h1>
      <p class="page-desc">一句话说清这一页解决什么问题</p>
      <div class="page-header-extra"><Button variant="primary">新建</Button></div>
    </div>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">区块标题</h2>
        <p class="section-desc">这一组内容是什么、为什么需要</p>
      </div>
      <!-- 筛选区 / 列表 / 表单 -->
    </section>
  </div>
</template>
```

- `.page` / `.page-title` / `.page-desc` / `.page-header-extra` / `.card` / `.section-head` / `.section-title` / `.section-desc` / `.section-footnote` 都在 `pages.css` / `global.css` 里，直接用。
- 页头**不要**找 `PageHeader` 组件：它只存在于演示站（`vue/src/components/PageHeader.vue`），不在 `@jiaotongbang/ds-vue` 包里。
- **不要**自己写 `<div style="padding: 24px">` 代替 `.card`。

## 1. 七类页面 → 真实样例页 → 实际用到的组件

| 页面类型 | 样例页（源码） | 路由 | 该页实际用到的中台组件 |
| --- | --- | --- | --- |
| 数据列表页 | `vue/src/pages/TablePage.vue` | `/components/table` | `Button` `DataTable` `Tag` |
| 查询筛选页 | `vue/src/pages/InputPage.vue` | `/components/input` | `Button` `Form` `FormItem` `Input` `Textarea` |
| 新增编辑表单 | `vue/src/pages/FormPage.vue` | `/components/form` | `Button` `Form` `FormItem` `Input` `Select` `Switch` `Textarea` |
| 详情页 | `vue/src/pages/DescriptionsPage.vue` | `/components/descriptions` | `Descriptions` `Tag` |
| 统计看板 | `vue/src/pages/ChartPage.vue` | `/charts` | `Chart` |
| 配置管理页 | `vue/src/pages/MenuPage.vue` | `/components/menu` | `Menu` `Text` |
| 多步骤业务页 | `vue/src/pages/StepsPage.vue` | `/components/steps` | `Button` `Steps` |

> 说明：这张表只描述「样例页现在怎么写的」，不代表唯一写法。新增页面时可以沿用，但组件选型仍要按 `index.md` 的缺口表判断。

## 2. 组件在页面里的出现频次（Top 30）

| 组件 | 出现在几个页面 |
| --- | --- |
| `Button` | 27 |
| `Text` | 15 |
| `Tag` | 11 |
| `Icon` | 5 |
| `Input` | 5 |
| `Link` | 4 |
| `FormItem` | 3 |
| `Tabs` | 3 |
| `Avatar` | 2 |
| `Empty` | 2 |
| `Form` | 2 |
| `Select` | 2 |
| `Switch` | 2 |
| `Textarea` | 2 |
| `Col` | 2 |
| `Row` | 2 |
| `Menu` | 2 |
| `Affix` | 1 |
| `BackTop` | 1 |
| `Alert` | 1 |
| `Anchor` | 1 |
| `AutoComplete` | 1 |
| `Badge` | 1 |
| `Breadcrumb` | 1 |
| `ButtonGroup` | 1 |
| `Calendar` | 1 |
| `Card` | 1 |
| `Carousel` | 1 |
| `Cascader` | 1 |
| `Chart` | 1 |

## 3. 页面结构密度（用来判断「一页几张卡」）

| 页面 | 路由 | .card | .demo-block | .demo-panel |
| --- | --- | --- | --- | --- |
| `ButtonPage` | `/components/button` | 8 | 0 | 0 |
| `MotionVariablesPage` | `/variables/motion` | 6 | 0 | 0 |
| `SizeVariablesPage` | `/variables/size` | 6 | 0 | 0 |
| `ColorVariablesPage` | `/variables/color` | 5 | 0 | 0 |
| `FunctionalColorPage` | `/color/functional` | 5 | 0 | 0 |
| `InputPage` | `/components/input` | 5 | 0 | 0 |
| `ThemeColorPage` | `/color/theme` | 5 | 3 | 0 |
| `AffixPage` | `/components/affix` | 4 | 2 | 1 |
| `AlertPage` | `/components/alert` | 4 | 3 | 1 |
| `AnchorPage` | `/components/anchor` | 4 | 2 | 1 |
| `AutoCompletePage` | `/components/auto-complete` | 4 | 3 | 1 |
| `AvatarPage` | `/components/avatar` | 4 | 3 | 1 |
| `BadgePage` | `/components/badge` | 4 | 4 | 1 |
| `BreadcrumbPage` | `/components/breadcrumb` | 4 | 3 | 1 |
| `CalendarPage` | `/components/calendar` | 4 | 2 | 1 |
| `CardPage` | `/components/card` | 4 | 0 | 1 |
| `CarouselPage` | `/components/carousel` | 4 | 3 | 1 |
| `CascaderPage` | `/components/cascader` | 4 | 2 | 1 |
| `ChartPage` | `/charts` | 4 | 0 | 0 |
| `CheckboxPage` | `/components/checkbox` | 4 | 5 | 1 |

## 4. 生成页面时的硬规则

1. 根节点 `.page`，内容分块 `.card`，每块开头 `.section-head`。
2. 颜色/间距/字号/圆角/阴影只用 `--*` 变量（见 `tokens.md`）。
3. 通用控件用组件，不用裸标签 + 类名（见 `index.md` 与 `classes.md`）。
4. 四态必填：空（`Empty`）、加载（`Skeleton`/`Spinner`）、错误（`Alert`）、无权限（`Result`）。
5. 数据用本地 mock：`const rows = ref([...])` + `// TODO 替换为接口`，不要凭空生成 `api/`、`store/`。
6. 弹窗内有页签 → 必须 grid 叠放 + `visibility: hidden`（`AGENTS.md` H1–H6），禁 `display:none`。

## 5. 自检（生成完先自己过一遍）

```bash
# 不该出现的东西
grep -nE '#[0-9a-fA-F]{6}|rgb\(|font-size:[[:space:]]*[0-9]+px' <生成的页面>
grep -n 'class="ds-btn' <生成的页面>      # 裸标签冒充组件
grep -nE 'Icon name="[^"]+"' <生成的页面>   # 逐个对照 icons.md
```
