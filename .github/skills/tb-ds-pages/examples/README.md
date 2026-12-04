# 七类后台页面的可编译样例

每个文件都是**能通过类型检查**的完整页面（`vue-tsc --noEmit` 0 error），可直接抄结构。
数据全部是本地 mock（`// TODO 替换为接口请求`），不含 `api/` / `store/`。

| 文件 | 页面类型 | 演示的重点 |
| --- | --- | --- |
| `01-list.vue` | 数据列表 | 搜索 + 状态筛选 + `#cell-<key>` 插槽 + 空/加载/错误三态 + 分页回调 |
| `02-filter.vue` | 查询筛选 | 主条件 + 「更多条件」折叠 + 已选条件回显 + `validateForm()` 字段校验 |
| `03-form-modal.vue` | 新增/编辑 | `Modal` + `Form` + 校验 + 提交 loading + 未保存关闭确认（`Popconfirm`） |
| `04-detail.vue` | 详情 | `Descriptions` 分节 + 状态标签 + `Timeline` 流转 + `Tabs` + 缺失值「—」 |
| `05-dashboard.vue` | 统计看板 | `Row`/`Col` 栅格 + `StatCard` + `Chart`（折线/环形）+ 空数据态 |
| `06-config.vue` | 配置管理 | 左侧 `Menu` + 右侧表单 + 未保存提示 + 只读态 + `ColorPicker`/`IconPicker` |
| `07-wizard.vue` | 多步骤 | `Steps` + 分步校验 + 上一步禁用 + 放弃确认 |

## 怎么验

```bash
# 静态：组件/属性/类名/图标/色值 —— 不需要装依赖
node scripts/verify-skill-examples.mjs

# 类型：真实 vue-tsc（配置见 vue/tsconfig.examples.json）
npm run skills:examples
```

## 抄的时候注意

1. 组件名、prop 名、事件名都以 `tb-ds-components/references/tb-ds/v1/components/<name>.md` 为准，**不要凭记忆写**。
2. `.page` / `.card` / `.section-head` / `.page-title` / `.page-desc` 是样式表里的既有类，直接用。
3. 颜色/间距/字号只用 `var(--*)`；图标名必须在 `icons.md` 里。
4. 需要表格排序 / 多选 / 树形 / 远程下拉时，按 `tb-ds-components` 的「回退裁决表」用 Element Plus，并写注释说明原因。
5. 表单校验用 `validateForm(values, schema)` 纯函数——`Form` 没有 `validate()` 实例方法。
