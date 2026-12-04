# 反模式对照（手写，按组件）

> 每个 `components/<name>.md` 末尾的「反模式」段是留给该组件专属内容的（`<!-- MANUAL:START/END -->` 会被重生成保留）。
> 通用陷阱集中在本文件，按组件分组；写代码前扫一眼对应那一组。
> 这里只收**核对过源码或实测过**的条目，不写推测。

## Button

| ❌ | ✅ | 为什么 |
| --- | --- | --- |
| `<button class="ds-btn ds-btn-primary">` | `<Button variant="primary">` | 类名只描述外观，禁用态 / loading / 图标间距全丢 |
| 用 `<a class="ds-btn">` 做导航 | `<a>` 自己写样式 或 `<Button>` + `@click` 跳转 | 按钮语义 ≠ 链接语义；`<a>` 不要挂按钮类名 |
| 筛选区「重置」用 `variant="text"` | 不写 `variant`（默认 `tertiary` 灰描边） | `text` 会被误读成链接；固定写法定在 `tb-ds-pages` §3 |
| 查询 / 重置带图标 | 只放文字 | 两按钮宽度不等、视觉重量抢过主行动 |
| 自己拼 `buttonClass()` 之外的 `ds-btn-*` | `buttonClass({ variant, size, tone })` | 唯一受支持的入口，避免组合爆炸 |

## Input / Textarea

| ❌ | ✅ |
| --- | --- |
| `:value="x" @change="x = $event.target.value"` | `v-model="x"` |
| 用 `placeholder` 代替 `FormItem label` | 表单项一律给 `FormItem label`，占位符只做示例 |
| 在页面里给输入框写 `border` / `padding` 覆盖 | 需要更小 / 更宽用 `size` 或外层宽度，不改内部盒模型 |

## Select

| ❌ | ✅ | 说明 |
| --- | --- | --- |
| 不传 `:options` 塞 `<option>` | `:options="[{ label, value }]"` | 组件的 `options` 是必填 |
| 指望 `showSearch` 做远程搜索 | `showSearch` 只是**本地**过滤 | 选项来自接口 / 上千条 → 按 `tb-ds-components` §4 回退 `el-select` + `remote-method` |
| 用 `v-model` 绑整个 option 对象 | 绑 `value` | 值类型要和 `options[].value` 一致 |

## DataTable

| ❌ | ✅ | 说明 |
| --- | --- | --- |
| 不传 `:row-key` | `:row-key="(row) => String(row.id)"` | **必填**，漏了行会错位 |
| 写 `#default` 自己画行 | `#cell-<key>="{ row, index, value }"` | 没有 `render` 函数、没有 JSX 单元格 |
| 表格外再放一个 `Pagination` | 用内建 `pager`（默认开） | 同一页只用一种分页器 |
| `row as 你的类型` | `row as unknown as 你的类型` | 插槽 `row` 是 `Record<string, unknown>`，直接转会报 TS2352 |
| 指望列排序 / 多选 / 树形 | 回退 `el-table` | 自研 `DataTable` 没有这些能力 |

## Modal / Drawer

| ❌ | ✅ | 说明 |
| --- | --- | --- |
| `:open="x"` 但没有 `@close` 处理 | `v-model:open="x"` | 只有 `v-model:open` 才会在点 X / Esc / 点遮罩时写回；只给 `:open` 会关不掉 |
| `modalRef.value.open()` | 用 `v-model:open` 控制 | 全库**没有** `defineExpose` |
| 自己写底部按钮再传 `footer` | 用 `#footer` 插槽 | 默认底栏是「取消 / 确定」一对 |
| `loading` 时还允许关 | 交给组件（`loading` 时 `requestClose` 直接 return） | 别在外面再套一层判断 |

## Form / FormItem

| ❌ | ✅ | 说明 |
| --- | --- | --- |
| `formRef.value.validate()` | `validateForm(values, schema)` | `Form` 只有 `layout` 一个 prop，没有实例方法 |
| 把校验结果塞回 `FormItem` 内部 | `:error="errors.xxx"` 显式传 | `FormItem` 不自带校验，错误文案由外部给 |
| `rules` 里 `pattern: '^1[3-9]\\d{9}$'` | `pattern: /^1[3-9]\d{9}$/` | `FormRule.pattern` 是 **RegExp**，字符串过不了 tsc |
| 字段 >8 还塞 `Modal` | >8 用 `Drawer` | 见 `tb-ds-pages` §1 页面类型映射 |

## Dropdown

| ❌ | ✅ | 说明 |
| --- | --- | --- |
| `<Dropdown :items="x"><Button>更多</Button></Dropdown>` | `<Dropdown :items="x">更多</Dropdown>` | 默认插槽**就是触发器**，塞 `Button` 会变成 `role=button` 里套 `button` |
| `items` 只写 `{ label }` | `{ key, label }` | `key` 必填，`select` 事件返回整项 |
| 用 `divider: true` 还写 `label` | `{ key, divider: true }` | `divider` 为 true 时其余字段被忽略 |
| 危险操作不标 | `{ key, label: '删除', danger: true }` | 文字会转危险色 |

## Tabs

| ❌ | ✅ | 说明 |
| --- | --- | --- |
| 指示条不动，以为坏了 | 应用入口调一次 `initTabsIndicator()` | 不调用则下划线不跟随 |
| 弹窗内多页签用 `display:none` 切面板 | 面板常驻 + `grid-area: 1/1` + `visibility: hidden` | 见 `tb-ds-pages` §6，切页高度不能跳 |

## Breadcrumb

| ❌ | ✅ | 说明 |
| --- | --- | --- |
| `items` 写成 `{ label, to }` | `{ label, href }` 或 `{ label, clickable: true }` | 没有 `to` 字段，写了会**静默忽略**（tsc 也不报） |
| 自己手写 `/` 分隔符 | 交给组件（`separator` 默认 `/`） | 最后一项自动作为当前页，不要再加手写 |

## Empty / Alert / Skeleton / Tag

| ❌ | ✅ |
| --- | --- |
| `<Empty>` 里自己画插图 | `illustration="search" \| "filter" \| "data" \| "default"` |
| 加载失败只弹 toast 留白页 | `Alert tone="danger"` + 重试按钮（四态之一） |
| `Skeleton` 写 `height` | 用 `:lines` / `:avatar` / `:title` |
| `Tag tone="blue"` 当状态用 | `tone` 取 `orange/blue/purple/green/amber/cyan/pink/sky/lime/red`，语义自己定映射表 |

## RichText

| ❌ | ✅ | 说明 |
| --- | --- | --- |
| 直接 `import { RichText }` 就用 | 先装 6 个 `@tiptap/*` | 它们是 peer 依赖，没装会在 import 阶段崩 |

## 跨组件的三条通用反模式

1. **自己造变量**：`var(--color-nope)` 不会被浏览器报错，只会静默失效 → 机器校验现在会拦（见 `tb-ds-tokens`）。
2. **手写中台类名冒充组件**：`<button class="ds-btn">`、`<input class="inp">` 都算未使用组件。
3. **同一个页面两种体系**：`el-*` 与 ds-vue 组件混在同一屏、或 `avue-crud` 与 `DataTable` 并列，说明选型没定 → 见 `tb-ds-components` §4.2。
