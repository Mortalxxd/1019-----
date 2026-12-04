# 图标清单（`<Icon>`）

> **本文件由 `scripts/build-skill-icons.mjs` 生成，不要手改。**
> 来源：`packages/ds-vue/src/icons/tablerSource.ts`
> 源码指纹：`sha1:223a9c295d8e`
> 规模：**256** 个图标 / **129** 个别名 / **9** 个分类 / 120 个有实心变体

## 0. 用法

```vue
<Icon name="plus" />
<Icon name="chevron-down" :size="14" />
<Icon name="check" variant="filled" accent="color-primary-solid" />
```

- `name` 必须是下面清单里的名字（或别名）。**不要**写 lucide / heroicons 的名字，本库没有。
- `size` 默认 16；图标尺寸只用 12 / 14 / 16 / 20，与相邻文字字号成对出现。
- `variant` 只对「有实心变体」的图标有效（清单里带 ✅ 的），其余传 `filled` 不报错但无变化。
- `accent` 是**第二色**，取语义变量名（如 `color-primary-solid`）或完整 `var(--x)`；默认是 currentColor 38% 透明。
- 纯图标按钮必须配 `ariaLabel`（Button 的 `shape="circle"` 场景）。

## 1. 分类总览

| 分类 | 数量 | 说明 |
| --- | --- | --- |
| 操作与编辑（`action`） | 42 | 增删改查、复制保存、筛选与文件操作 |
| 方向与导航（`direction`） | 26 | 箭头、展开收起、目录与页面导航 |
| 数据与文件（`data`） | 40 | 文件目录、数据表、图表与版本记录 |
| 表单与内容（`form`） | 30 | 表单控件、文本排版与富文本能力 |
| 交通与物流（`logistics`） | 40 | 车辆、货物、仓储、线路与运输方式 |
| 人员与组织（`people`） | 20 | 账号、成员、企业与资质证照 |
| 业务与流程（`workflow`） | 21 | 流程分支、审批、资金与消息投递 |
| 状态与反馈（`status`） | 22 | 成功失败、加载提示、消息与指标 |
| 设备与终端（`device`） | 15 | 终端设备、网络接入与硬件外设 |

## 2. 全部图标

### 操作与编辑（42）

| name | 中文名 | 检索关键词 | 实心 |
| --- | --- | --- | --- |
| `adjustments` | 参数调节 | 配置,微调 | ✅ |
| `adjustments-horizontal` | 横向调节 | 滑动配置,阈值 | ✅ |
| `archive` | 归档 | 存档,收纳 | ✅ |
| `arrow-back-up` | 撤销 | 回升,返回上一步 | — |
| `arrow-forward-up` | 重做 | 恢复,下一步 | — |
| `check` | 确认 | 勾选,完成,对勾 | ✅ |
| `clipboard` | 剪贴板 | 粘贴板 | ✅ |
| `clipboard-check` | 已核对 | 校验通过,审核完成 | ✅ |
| `clipboard-list` | 清单 | 任务列表,待办 | ✅ |
| `color-swatch` | 色板 | 色值,取色 | — |
| `copy` | 复制 | 拷贝,克隆 | ✅ |
| `device-floppy` | 保存 | 存储,落库 | ✅ |
| `download` | 下载 | 导出,保存到本地 | ✅ |
| `drag-drop` | 拖拽 | 拖动,移动 | — |
| `external-link` | 外部链接 | 新窗口,跳转 | ✅ |
| `eye` | 显示 | 查看,可见,预览 | ✅ |
| `eye-off` | 隐藏 | 不可见,关闭预览 | — |
| `filter` | 筛选 | 过滤,条件 | ✅ |
| `key` | 密钥 | 密码,凭证,授权 | ✅ |
| `link` | 链接 | 关联,绑定,超链接 | ✅ |
| `lock` | 锁定 | 只读,冻结,加密 | ✅ |
| `logout` | 退出登录 | 登出,注销,离开 | — |
| `minus` | 减少 | 减去,减号,移除 | — |
| `moon` | 夜间模式 | 深色,主题,暗色 | ✅ |
| `palette` | 调色板 | 配色,主题 | ✅ |
| `pencil` | 编辑 | 修改,写入 | ✅ |
| `plus` | 新增 | 添加,新建,加号 | ✅ |
| `pointer` | 指针 | 光标,点击,选中 | ✅ |
| `printer` | 打印 | 输出,纸质 | — |
| `refresh` | 刷新 | 重新加载,同步 | — |
| `rotate-clockwise` | 顺时针旋转 | 重试,重置 | — |
| `search` | 搜索 | 查找,检索,查询 | ✅ |
| `send` | 发送 | 提交,推送 | ✅ |
| `settings` | 设置 | 配置,齿轮,偏好 | ✅ |
| `share` | 分享 | 扩散,转发 | — |
| `sort-ascending` | 升序 | 正序,从小到大 | — |
| `sort-descending` | 降序 | 倒序,从大到小 | — |
| `sun` | 日间模式 | 浅色,主题,亮色 | ✅ |
| `trash` | 删除 | 移除,销毁,清空 | ✅ |
| `upload` | 上传 | 导入,提交文件 | — |
| `x` | 关闭 | 取消,叉,清除 | ✅ |
| `zoom-in` | 放大 | 查看大图,放大镜 | ✅ |

### 方向与导航（26）

| name | 中文名 | 检索关键词 | 实心 |
| --- | --- | --- | --- |
| `arrow-down` | 向下 | 下移,下箭头 | — |
| `arrow-down-left` | 左下 | 斜向下,收起 | — |
| `arrow-left` | 向左 | 左移,返回 | — |
| `arrow-narrow-right` | 细箭头右 | 细线箭头,右 | — |
| `arrow-right` | 向右 | 右移,前进 | — |
| `arrow-up` | 向上 | 上移,上箭头 | — |
| `arrow-up-right` | 右上 | 外链,斜向上 | — |
| `arrows-horizontal` | 横向展开 | 左右调整,宽度 | — |
| `arrows-minimize` | 收起 | 还原,缩小 | — |
| `arrows-move` | 移动方向 | 拖动,位置 | — |
| `arrows-sort` | 排序 | 上下排序,交换 | — |
| `chevron-down` | 展开 | 向下展开,箭头 | ✅ |
| `chevron-left` | 上一页 | 向前,左箭头 | — |
| `chevron-right` | 下一页 | 向后,右箭头 | ✅ |
| `chevron-up` | 折叠 | 向上收起,箭头 | — |
| `chevrons-left` | 快速左移 | 翻到最左 | — |
| `chevrons-right` | 快速右移 | 翻到最右 | — |
| `compass` | 罗盘 | 方位,导航 | ✅ |
| `corner-up-left` | 返回上级 | 回到上一层 | — |
| `dots` | 更多 | 省略号,其他操作 | ✅ |
| `home` | 首页 | 主页,工作台 | ✅ |
| `layout-sidebar` | 侧边栏 | 左侧目录,导航 | ✅ |
| `layout-sidebar-left-collapse` | 收起侧栏 | 折叠目录 | ✅ |
| `layout-sidebar-left-expand` | 展开侧栏 | 展开目录 | ✅ |
| `menu-2` | 菜单 | 汉堡菜单,导航 | ✅ |
| `navigation` | 定位导航 | 箭头,位置 | ✅ |

### 数据与文件（40）

| name | 中文名 | 检索关键词 | 实心 |
| --- | --- | --- | --- |
| `api` | API 接口 | 接口,服务,集成,对接 | — |
| `calculator` | 计算 | 核算,费用计算 | ✅ |
| `category` | 分类 | 类目,归类,分组 | ✅ |
| `chart-area` | 面积图 | 累积趋势 | ✅ |
| `chart-bar` | 柱状图 | 统计,对比 | — |
| `chart-donut` | 环形图 | 占比,环形 | ✅ |
| `chart-line` | 折线图 | 趋势,曲线 | — |
| `chart-pie` | 饼图 | 占比,构成 | ✅ |
| `cloud` | 云端 | 线上,云服务 | ✅ |
| `code` | 代码 | 开发,脚本 | — |
| `database` | 数据库 | 库,存储,数据源 | ✅ |
| `file` | 文件 | 文档,附件 | ✅ |
| `file-analytics` | 分析报告 | 报表,数据文件 | ✅ |
| `file-description` | 详细文档 | 需求,说明书 | ✅ |
| `file-text` | 文本文件 | 文档,说明 | ✅ |
| `folder` | 文件夹 | 目录,分组 | ✅ |
| `folder-plus` | 新建文件夹 | 新目录 | — |
| `git-branch` | 分支 | 版本,分支流程 | — |
| `git-pull-request` | 变更申请 | 提交评审 | — |
| `history` | 历史记录 | 操作日志,追溯 | — |
| `invoice` | 发票 | 开票,票据 | — |
| `layout-columns` | 分栏视图 | 列布局 | — |
| `layout-grid` | 宫格视图 | 卡片网格 | ✅ |
| `layout-kanban` | 看板视图 | 泳道,任务板 | ✅ |
| `layout-list` | 列表视图 | 清单视图 | ✅ |
| `layout-rows` | 行布局 | 分区,上下,布局 | — |
| `list` | 列表 | 条目,菜单 | ✅ |
| `receipt` | 单据 | 回执,小票 | ✅ |
| `receipt-2` | 费用单据 | 账单,发票 | — |
| `report-analytics` | 分析报表 | 数据洞察 | ✅ |
| `server` | 服务端 | 服务器,后端 | — |
| `server-2` | 数据服务 | 接口服务,后端 | — |
| `sitemap` | 结构图 | 层级,组织架构 | ✅ |
| `stack-2` | 层级 | 堆叠,层,结构 | ✅ |
| `subtask` | 子任务 | 拆分,子项 | — |
| `table` | 表格 | 列表,数据表 | ✅ |
| `tag` | 标签 | 标记,分类,角标 | ✅ |
| `terminal` | 终端 | 命令行,控制台 | — |
| `trending-down` | 下降趋势 | 减少,下跌 | — |
| `trending-up` | 上升趋势 | 增长,上涨 | — |

### 表单与内容（30）

| name | 中文名 | 检索关键词 | 实心 |
| --- | --- | --- | --- |
| `align-center` | 居中对齐 | 对齐方式 | — |
| `align-justified` | 两端对齐 | 对齐方式 | — |
| `align-left` | 左对齐 | 对齐方式 | — |
| `align-right` | 右对齐 | 对齐方式 | — |
| `blockquote` | 引用块 | 引述,摘录 | — |
| `bold` | 加粗 | 粗体,强调 | — |
| `book` | 手册 | 文档,知识,说明 | ✅ |
| `calendar` | 日期 | 日历,日期选择 | ✅ |
| `calendar-event` | 日程 | 事件,排期 | ✅ |
| `calendar-plus` | 新增日程 | 新建排期 | — |
| `checkbox` | 复选框 | 多选,勾选 | — |
| `eraser` | 清除格式 | 去样式,重置格式 | — |
| `forms` | 表单 | 填写,表单项 | — |
| `heading` | 标题 | 所见即所得,标题层级 | — |
| `italic` | 斜体 | 倾斜 | — |
| `letter-case` | 文本 | 文字,单行文本 | — |
| `list-numbers` | 有序列表 | 编号,序号,步骤 | — |
| `math-function` | 公式 | 计算字段,函数 | — |
| `number-123` | 数字 | 数值,整数 | — |
| `photo` | 图片 | 照片,图像,上传图片 | ✅ |
| `player-play` | 播放 | 视频,开始,演示 | ✅ |
| `radio` | 单选框 | 单选,互斥 | — |
| `select` | 下拉选择 | 选择器,选项 | — |
| `strikethrough` | 删除线 | 划掉,作废 | — |
| `text-resize` | 多行文本 | 长文本,备注框 | — |
| `text-size` | 字号 | 字体大小 | — |
| `toggle-right` | 开关 | 切换,启用状态 | ✅ |
| `typography` | 排版 | 字体,文字样式 | — |
| `underline` | 下划线 | 底线,强调 | — |
| `video` | 视频 | 影片,录像 | ✅ |

### 交通与物流（40）

| name | 中文名 | 检索关键词 | 实心 |
| --- | --- | --- | --- |
| `barcode` | 条形码 | 条码,扫描 | — |
| `bike` | 骑行 | 两轮,短驳 | ✅ |
| `box` | 箱子 | 包装,立方 | — |
| `box-multiple` | 多箱 | 批量装箱 | ✅ |
| `building-warehouse` | 仓库 | 库房,仓储 | — |
| `car` | 轿车 | 小汽车,自驾 | ✅ |
| `car-suv` | 越野车 | SUV,车型 | ✅ |
| `charging-pile` | 充电桩 | 新能源,补能 | ✅ |
| `container` | 集装箱 | 货柜,箱体 | ✅ |
| `crane` | 吊装 | 起重,大件吊运 | — |
| `forklift` | 叉车 | 装卸,库内搬运 | — |
| `gas-station` | 加油站 | 加油,燃油 | ✅ |
| `gps` | GPS | 卫星定位,轨迹 | ✅ |
| `map` | 地图 | 区域,位置 | — |
| `map-pin` | 地点 | 定位,收货点 | ✅ |
| `map-pins` | 多点位 | 多个地点,网点 | — |
| `package` | 包裹 | 货物,件 | — |
| `package-export` | 发货 | 出库,发出 | — |
| `package-import` | 收货 | 入库,到货 | — |
| `packages` | 多件货物 | 批量货物,堆货 | — |
| `plane` | 飞机 | 空运,航空 | ✅ |
| `plane-arrival` | 到达 | 空运到达 | ✅ |
| `plane-departure` | 起飞 | 空运发出 | ✅ |
| `qrcode` | 二维码 | 扫码,单据码 | — |
| `road` | 道路 | 公路,干线 | — |
| `rocket` | 快速上线 | 发布,火箭 | — |
| `route` | 路线 | 线路,路径 | — |
| `ruler` | 尺寸 | 长宽高,量尺 | — |
| `scale` | 计量 | 磅秤,称重 | ✅ |
| `ship` | 船舶 | 水运,船运 | — |
| `steering-wheel` | 司机 | 驾驶,方向盘 | ✅ |
| `tools` | 工具 | 维修,工具箱 | — |
| `traffic-lights` | 交通信号 | 红绿灯,通行 | — |
| `train` | 火车 | 铁路,班列 | ✅ |
| `truck` | 卡车 | 货车,车辆,运输 | ✅ |
| `truck-delivery` | 货车配送 | 发车,配送,运单 | — |
| `truck-loading` | 装车 | 装载,装卸 | — |
| `truck-off` | 停运 | 车辆停用,不可用 | — |
| `truck-return` | 返程车 | 回程,退货 | — |
| `weight` | 重量 | 称重,吨位 | — |

### 人员与组织（20）

| name | 中文名 | 检索关键词 | 实心 |
| --- | --- | --- | --- |
| `address-book` | 通讯录 | 联系人,电话本 | — |
| `award` | 奖章 | 荣誉,评优 | ✅ |
| `briefcase` | 职务 | 岗位,工作 | ✅ |
| `building` | 企业 | 公司,组织 | — |
| `building-bank` | 机构 | 银行,单位 | — |
| `building-factory` | 工厂 | 生产,制造 | — |
| `building-store` | 门店 | 商家,网点 | — |
| `certificate` | 证书 | 认证,合格证 | ✅ |
| `crown` | 管理员 | 负责人,主管 | ✅ |
| `id` | 证件 | 身份证,身份 | ✅ |
| `id-badge` | 工牌 | 员工,身份牌 | — |
| `medal` | 勋章 | 表彰,等级 | — |
| `school` | 培训 | 教育,学校,学习 | ✅ |
| `user` | 用户 | 人员,账号 | ✅ |
| `user-check` | 已认证用户 | 实名,审核通过 | — |
| `user-circle` | 个人中心 | 头像,我的 | — |
| `user-plus` | 新增用户 | 邀请,添加成员 | — |
| `user-shield` | 账号安全 | 权限,保护 | — |
| `user-x` | 移除用户 | 禁用,离职 | — |
| `users` | 用户组 | 成员,多人 | — |

### 业务与流程（21）

| name | 中文名 | 检索关键词 | 实心 |
| --- | --- | --- | --- |
| `arrows-join-2` | 多路汇合 | 汇聚 | — |
| `arrows-split` | 分支流程 | 条件分流 | — |
| `arrows-split-2` | 并行流程 | 多路并行 | — |
| `cash` | 现金 | 款项,金额 | — |
| `coins` | 费用 | 资金,成本 | — |
| `credit-card` | 支付 | 银行卡,付款 | ✅ |
| `flag` | 标记 | 旗标,重要 | ✅ |
| `flag-2` | 流程起点 | 开始,发起 | ✅ |
| `flag-3` | 流程终点 | 结束,完成 | ✅ |
| `gift` | 礼品 | 福利,奖励 | ✅ |
| `inbox` | 收件箱 | 待办收件,消息 | — |
| `mail` | 邮件 | 邮箱,信函 | ✅ |
| `mail-forward` | 抄送 | 转发,知会 | — |
| `shield-check` | 审批通过 | 合规,校验 | ✅ |
| `shield-lock` | 权限控制 | 安全,授权 | ✅ |
| `shield-x` | 审批驳回 | 拒绝,风险 | — |
| `speakerphone` | 公告 | 广播,通知 | — |
| `target` | 目标 | 指标,靶点 | — |
| `ticket` | 工单 | 票据,服务单 | ✅ |
| `timeline` | 时间线 | 进度,轨迹 | — |
| `wallet` | 钱包 | 账户余额,结算 | — |

### 状态与反馈（22）

| name | 中文名 | 检索关键词 | 实心 |
| --- | --- | --- | --- |
| `activity` | 活跃度 | 动态,指标 | — |
| `alert-circle` | 提示 | 注意,提醒 | ✅ |
| `alert-square` | 异常 | 出错,阻塞 | ✅ |
| `alert-triangle` | 警告 | 警示,风险 | ✅ |
| `ban` | 禁止 | 不可用,禁用 | — |
| `bell` | 通知 | 提醒,消息 | ✅ |
| `bell-ringing` | 强提醒 | 催办,铃铛 | ✅ |
| `bolt` | 极速 | 快速,提速,性能 | ✅ |
| `circle-check` | 成功 | 完成,通过,正确 | ✅ |
| `circle-dashed` | 进行中 | 处理中,未完成 | — |
| `circle-x` | 失败 | 错误,不通过 | ✅ |
| `clock` | 时间 | 时钟,耗时 | ✅ |
| `heart` | 关注 | 喜欢,心愿 | ✅ |
| `heartbeat` | 实时监控 | 心跳,监控 | — |
| `help-circle` | 帮助 | 疑问,支持 | ✅ |
| `hourglass` | 倒计时 | 限时,等待 | ✅ |
| `info-circle` | 信息 | 说明,详情 | ✅ |
| `loader-2` | 加载中 | 等待,处理中 | — |
| `message` | 消息 | 通知,留言 | ✅ |
| `message-circle` | 对话 | 聊天,评论 | ✅ |
| `progress` | 进度 | 完成度,加载中 | — |
| `star` | 星标 | 重点,收藏,评分 | ✅ |

### 设备与终端（15）

| name | 中文名 | 检索关键词 | 实心 |
| --- | --- | --- | --- |
| `battery` | 电量 | 电池 | ✅ |
| `bluetooth` | 蓝牙 | 配对,短距 | — |
| `cpu` | 处理器 | 算力,芯片 | — |
| `device-desktop` | 桌面端 | 电脑,PC,后台 | ✅ |
| `device-laptop` | 笔记本 | 便携电脑 | — |
| `device-mobile` | 移动端 | 手机,App,小程序 | ✅ |
| `device-projector` | 投影 | 大屏,展示 | — |
| `device-tablet` | 平板 | Pad,手持终端 | ✅ |
| `keyboard` | 键盘 | 输入设备 | ✅ |
| `plug` | 接通 | 插头,接入 | — |
| `plug-connected` | 已接入 | 集成,对接 | — |
| `router` | 路由 | 网络设备 | — |
| `scan` | 扫描仪 | 扫描,录入 | — |
| `usb` | USB | 接口,外设 | — |
| `wifi` | 无线网络 | 联网,信号 | — |

## 3. 历史别名（可以照写）

| 别名 | 实际图标 |
| --- | --- |
| `address` | `map-pin` |
| `alert` | `alert-triangle` |
| `api` | `api` |
| `archive` | `archive` |
| `arrowDown` | `arrow-down` |
| `arrowLeft` | `arrow-left` |
| `arrowRight` | `arrow-right` |
| `arrowUp` | `arrow-up` |
| `award` | `award` |
| `bell` | `bell` |
| `board` | `layout-kanban` |
| `bolt` | `bolt` |
| `book` | `book` |
| `branch` | `git-branch` |
| `building` | `building` |
| `calendar` | `calendar` |
| `campaign` | `speakerphone` |
| `cards` | `layout-grid` |
| `cascader` | `list` |
| `category` | `category` |
| `cc` | `mail-forward` |
| `chart` | `chart-bar` |
| `chat` | `message-circle` |
| `check` | `check` |
| `checkbox` | `checkbox` |
| `checkCircle` | `circle-check` |
| `chevronDown` | `chevron-down` |
| `chevronLeft` | `chevron-left` |
| `chevronRight` | `chevron-right` |
| `chevrons` | `chevrons-right` |
| `clock` | `clock` |
| `close` | `x` |
| `collapse` | `layout-sidebar-left-collapse` |
| `columns` | `layout-columns` |
| `condition` | `arrows-split` |
| `copy` | `copy` |
| `crown` | `crown` |
| `cursor` | `pointer` |
| `data` | `database` |
| `database` | `database` |
| `description` | `file-description` |
| `doc` | `file-text` |
| `dots` | `dots` |
| `doubleChevronRight` | `chevrons-right` |
| `download` | `download` |
| `drag` | `drag-drop` |
| `driver` | `steering-wheel` |
| `edit` | `pencil` |
| `empty` | `inbox` |
| `end` | `flag-3` |
| `exam` | `certificate` |
| `external` | `external-link` |
| `eye` | `eye` |
| `file` | `file` |
| `filter` | `filter` |
| `flow` | `sitemap` |
| `folder` | `folder` |
| `form` | `forms` |
| `formula` | `math-function` |
| `gift` | `gift` |
| `graduation` | `school` |
| `grid` | `layout-grid` |
| `heading` | `heading` |
| `help` | `help-circle` |
| `home` | `home` |
| `image` | `photo` |
| `info` | `info-circle` |
| `integrations` | `plug-connected` |
| `key` | `key` |
| `layers` | `stack-2` |
| `lesson` | `book` |
| `link` | `link` |
| `list` | `list` |
| `lock` | `lock` |
| `market` | `building-store` |
| `menu` | `menu-2` |
| `message` | `message` |
| `minus` | `minus` |
| `moon` | `moon` |
| `more` | `dots` |
| `number` | `number-123` |
| `object` | `box` |
| `order` | `package` |
| `parallel` | `arrows-split-2` |
| `payouts` | `cash` |
| `person` | `user` |
| `pie` | `chart-pie` |
| `play` | `player-play` |
| `plus` | `plus` |
| `portal` | `layout-sidebar` |
| `radio` | `radio` |
| `redo` | `arrow-forward-up` |
| `referral` | `user-plus` |
| `refresh` | `refresh` |
| `revenue` | `trending-up` |
| `rich` | `text-size` |
| `rocket` | `rocket` |
| `save` | `device-floppy` |
| `search` | `search` |
| `section` | `layout-rows` |
| `select` | `select` |
| `serial` | `list-numbers` |
| `setting` | `settings` |
| `settings` | `settings` |
| `share` | `share` |
| `shield` | `shield-check` |
| `sidebar` | `layout-sidebar` |
| `sliders` | `adjustments` |
| `sort` | `arrows-sort` |
| `star` | `star` |
| `start` | `flag-2` |
| `sun` | `sun` |
| `switch` | `toggle-right` |
| `table` | `table` |
| `tag` | `tag` |
| `text` | `letter-case` |
| `textarea` | `text-resize` |
| `trash` | `trash` |
| `trendUp` | `trending-up` |
| `truck` | `truck-delivery` |
| `undo` | `arrow-back-up` |
| `upload` | `upload` |
| `user` | `user` |
| `users` | `users` |
| `wallet` | `wallet` |
| `warehouse` | `building-warehouse` |
| `warning` | `alert-triangle` |
| `workflow` | `sitemap` |
| `zoomIn` | `zoom-in` |

## 4. 常见坑

1. 名字写错不会报错，只会渲染成空——写完自己 grep 一遍名字是否在清单里。
2. 不要手写 `<svg>`，也不要引别的图标库；缺图标就去 `scripts/tabler-icons.config.mjs` 补，再跑 `npm run icons:build && npm run vue:icons`。
3. 图标颜色跟随 `currentColor`，不要给图标单独写 `color`。
