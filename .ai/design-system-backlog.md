# 设计系统后续建设清单（P1 / P2 需求池）

> 规则：**不在没有真实业务需求时提前开发。** 只有原型或业务页面实际用到时，才从本清单取出来做。
> 每次实施后把对应条目移到「已完成」，并记录实施日期与规范页路径。

## P1 · 高频，预计会先用上

| 项 | 现状 | 要做的事 | 触发条件 |
| --- | --- | --- | --- |
| **浮层投影档位归位** | `--shadow-1/2/3` 已补齐（D-063），但 `.sel-dropdown.is-floating`、`.dp-panel`、`.trp-panel`、`.ds-cascader-panel`、`.ds-popover-panel` 仍取 `--shadow-hover`／`--shadow-toast`；`.drw-panel`、`.mdl` 按档位应是 `--shadow-3` | 按 `/variables/shadow` 的语义把这几个面板换成 `shadow-2`、弹窗与抽屉换成 `shadow-3`，并同步 `SelectPage` / `DrawerPage` / `ModalPage` 的规格说明 | 用户确认「观感可以变」后一次性做 |
| **DataTable 行选择** | `DataTable` 无 selection | 加 `rowSelection` + 表头全选 + 批量操作条 | 列表页需要批量操作时 |
| **DataTable 合计行** | 无 | 加 `summary` 渲染 | 金额/数量统计页 |
| **DataTable 密度切换** | 只有 `is-compact` class | 提到 props 层（`density: 'default'\|'compact'`） | 密集列表页 |
| **DataTable 展开行** | 无 | 加 `expandable` | 主从结构页面 |
| **DataTable 列设置** | 无 | 列显隐 + 顺序 | 列数 > 10 的页面 |
| **Form 校验规则** | 只有 `error?: string` 手工传 | `rules` + 校验时机（blur/change/submit）+ 异步校验 | 第一个真正要提交的表单页 |

## P2 · 有场景再做，不预研

| 项 | 说明 |
| --- | --- |
| InputNumber | 数字输入框（步进、精度、范围） |
| Slider | 滑动条（单值/区间） |
| AutoComplete | 输入建议 |
| Card | 目前只有 `.card` 容器类，够用；出现「带标题/操作区/加载态的卡片」需求时再组件化 |
| List | 列表容器（虚拟滚动另议） |
| ~~Collapse~~ | 已实施，见「已完成」（D-054） |
| Notification | 与 Message 区分：右下角、带标题、可堆叠 |
| Split | 左右/上下分割面板（低代码平台设计器可能用到） |
| 响应式栅格 | 现有 `.layout-*` 无响应式 API |

## 原型还原实测暴露的缺口（2026-11-18 · 02 页面设计）

> 不是拍脑袋列的需求，是还原 02 时**真的缺、真的绕过了**的东西。按「绕过方式」判断优先级。

### 组件

| 缺口 | 当时的绕过方式 | 建议 |
| --- | --- | --- |
| ~~**Segmented 分段控制器**~~ | ~~手写 `.st-segmented`~~ | **已澄清：原本就有 `Tabs variant="segment"`**，缺的只是纯图标形态，已补 `.is-icon-only`（D-054） |
| ~~**Collapse 折叠面板**~~ | ~~原生 `<details>` + 手写 `.st-prop-group`~~ | **已实施**：`ds/Collapse` + `/components/collapse`（D-054） |
| ~~**局部 Tab（行内小页签）**~~ | ~~手写 `.st-local-tabs` / `.st-settings-nav` / `.st-panel-tabs`~~ | **已实施**：`Tabs` 增 `size="sm"` 与 `vertical`（D-055），02 里 4 处手写页签已全部替换 |
| ~~**Tree 业务封装**~~ | ~~手写 `PageTree`~~ | **已实施**：`Tree` 增 `group` / `icon` / `selectable` / `actions` / `footer`（D-055），`PageTree` 改为配置式调用 |
| **拖拽排序（dnd）基建** | 全部未实现 | P1：组件库拖入画布、字段排序、门户菜单编排、列设置都要用；先定技术选型（原生 HTML5 DnD / pointer 事件） |
| **字段预览态渲染** | 手写 `.st-input-preview` 模拟 input/textarea/select 外观 | P1：设计器画布需要「长得像控件但不可交互」，建议 `Input/Textarea/Select` 增 `readonly-preview` 变体 |
| **浮层迷你工具条** | 手写 `.st-field-tools`（上移/下移/复制/移除） | P2：选中态上下文工具条，表格行、画布元素都会复用 |
| ~~**Dropdown 下拉菜单**~~ | ~~原生 `<details>`（草稿菜单）~~ | **已实施**：`ds/Dropdown` + `ds/DropdownButton` + `/components/dropdown`（D-062，面板 portal 到 body、自动翻转、选中勾选、主操作 + 更多） |
| **Split / Resizer 分栏拖拽** | 未实现（右栏宽度写死 296px） | P2：已在 P2 池，02 让它变成真实需求 |
| **流程链路竖排样式** | 手写 `.st-mini-flow`（圆点 + 连线） | P2：`Steps` 的竖排变体可覆盖大半 |

### Token

| 缺口 | 当时用的替代 | 建议 |
| --- | --- | --- |
| 占位文字语义 | `--color-text-3` | `--color-text-placeholder`（现 `text-3` 同时承担说明文字与占位，暗色下会偏亮） |
| 画布工作区底色 | `--color-fill-1` / `--color-bg-white` 两档硬拼 | `--color-canvas-bg`（画布底）与纸面底分离 |
| 选中描边 | `--color-primary-solid` + `--color-primary-bg-subtle` 拼 | `--color-border-selected` |
| 浮条/菜单阴影 | 借 `--shadow-sm` / `--shadow-card` | `--shadow-float`（介于两者之间） |
| 迷你控件尺寸 | 写死 18×20 | `--size-control-xs` |
| 紧凑行高 | 写死 30 / 32px | `--size-row-sm`（现有 `--size-row` 是标准行高） |
| 虚线边框 | `--color-border` | `--color-border-dashed`（上传占位块） |
| 纸面最大宽度 | 写死 680px | `--width-canvas-paper` |

> 以上 Token **都还没加**，等用户拍板；本轮全部用现有变量实现，没有新增裸色值。

## 已明确「暂不需要建设」

| 项 | 原因 |
| --- | --- |
| Rate 评分 | 业务里没有评分场景 |
| ColorPicker | 只有规范站自己展示色板用到，已有专用组件 |
| Mentions 提及 | 仅富文本编辑器内部需要，Plate 已自带 |
| Carousel 走马灯 | 后台场景几乎不用 |
| Calendar 日历 | 已有 DatePicker 满足选日期；如需月视图再议 |
| Watermark 水印 | 无合规需求前不建 |
| Image 图片预览 | 等出现图片列表页再说 |
| Affix / BackTop | 页面以短滚动为主 |

---

## 已完成

| 日期 | 项 |
| --- | --- |
| 2026-11-18 | Empty / EmptyInline（`/components/empty`） |
| 2026-11-18 | Spinner / Loading（`/components/loading`） |
| 2026-11-18 | 21 个 Token：行高 2 / 层级 6 / 动效 4 / 缓动 3 / 断点 4 / 透明度 2（`/variables/motion`、`/variables/size` 行高段） |
| 2026-11-18 | Modal / Drawer（`/components/modal`、`/components/drawer` 首个 section 为真实组件演示） |
| 2026-11-18 | Message 单例 API + Toast 分工说明（`/components/message`） |
| 2026-11-18 | Select / DatePicker / TimeRangePicker 纳入 `ds/index.ts` 统一出口，规范站 4 个页面已改走统一出口 |
| 2026-11-18 | Steps 增 error 态（`/components/steps` 新增「中途失败 · 驳回重提」3 个案例） |
| 2026-11-18 | Collapse 折叠面板（`/components/collapse`：基础分组 / 手风琴 / 无外框 / 紧凑；收起时挂 `inert`） |
| 2026-11-18 | Tabs 补纯图标分段形态（`icon` + `ariaLabel` + `.is-icon-only`），`/components/tabs` 新增「胶囊分段 · 纯图标」演示 |
| 2026-11-18 | Tabs 补「行内小号」（`size="sm"`）与「竖排侧栏」（`vertical`），`/components/tabs` 新增「面板内的页签」段 |
| 2026-11-18 | Tree 补「分组目录」形态（`group` / `icon` / `selectable` / `actions` / `footer`），`/components/tree` 新增「分组目录」段 |
| 2026-11-19 | `Input` 补 9 个 props（`type` / `maxLength` / `min` / `max` / `list` / `readOnly` / `autoFocus` / `className` / `onClick` / `onKeyDown` / `onBlur`）、`Textarea` 补 `onBlur` / `readOnly` / `className`——为了能在表格 / 矩阵里裸用（D-059） |
| 2026-11-19 | `Checkbox` / `Radio` 的 `label` 改可选 + 新增 `ariaLabel` + `hasLabel()` 判定——无可见标签的裸控件不再被迫写假 label（D-059） |
| 2026-11-19 | `Select` props 改为按 `multiple` 分叉的联合类型，单选 / 多选各自得到正确签名（D-058） |
| 2026-11-19 | **Button / ButtonGroup / buttonClass 按钮组件化**（`ds/general.tsx`）：`variant` / `size` / `tone` / `shape` / `long` / `loading` / `icon`，全站 1243 处 `ds-btn` 手写类名迁移为组件，CSS 零改动（D-060） |
| 2026-11-19 | `Input` 补 `type="time"`（定时触发的执行时点需要） |
| 2026-11-19 | **Dropdown / DropdownButton 下拉菜单**（`ds/navigation.tsx` + `/components/dropdown`）：面板项、4 个摆放位置、click/hover、键盘、选中勾选、主操作 + 更多；面板 portal 到 body 避免被表格裁切（D-062） |
| 2026-11-19 | **Steps 补 `type="dot"`** 点状形态（横 / 纵），不新建平行组件；`/components/steps` 新增两节点状演示 + 数字 vs 点状怎么选（D-062） |


## 04 流程设计暴露的缺口（2026-11-18，未动手，等拍板）

| 缺口 | 现状 | 原型依赖 | 影响 |
| --- | --- | --- | --- |
| 组织架构人员 / 部门选择器 | 只有中台 Select（单选/多选文本），没有「按部门树选人/选部门」控件 | `FormFieldControl` 的 `person` / `department` 类型 | 流程节点人员来源里「指定成员 / 指定部门」只能用固定清单勾选，选不到真实组织 |
| 接收人配置选择器 | 无 | `LCRecipientConfigurations` + 应用管理→权限绑定 | 人员来源「按接收人配置」只能提示到位，无法选择 |
| 统一公式编辑器 | 无（只有 textarea + 变量/函数下拉） | `LCExpressionWorkbench` | 条件「公式」方式要手写，没有可视化与校验 |
| 流程测试运行时 | 无 | `LCEnvironment.testFlow` + Mock | 「流程测试」按钮未实现，只有设计态的结构检查 |
| 组织架构/角色数据源 | 低代码平台内是静态清单 | `LCGovernance.users/roles/departments` | 审批人解析、发起人自选范围都无法真实联动 |
