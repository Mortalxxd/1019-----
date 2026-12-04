/**
 * 入口磁贴图标：按名称语义取中台图标名（24 视框线性图标）。
 *
 * 与业务端口径一致——先按关键词命中语义，再回落到稳定的中性字形；
 * 不按位置随机洗牌，同一个应用无论排第几都拿到同一个图标。
 */
const RULES: Array<[RegExp, string]> = [
  // 车辆与运力
  [/维修|维保|工单|保养|检修|报修/i, 'tools'],
  [/车辆|运输|货运|客车|车检|三检|年检/i, 'truck'],
  [/线路|调度|运力|排班|路径|轨迹/i, 'route'],
  [/大屏|监控|驾驶舱|指挥/i, 'device-desktop'],
  // 安全与风险
  [/隐患|安全|检查|整改|排查|风险|应急/i, 'shield-check'],
  [/预警|告警|报警|通知|提醒/i, 'bell'],
  // 培训与出版（放在人之前：驾驶员培训、教材等命中培训语义）
  [/培训|课程|学习|考试|学校|班级/i, 'school'],
  [/出版|图书|教材/i, 'book'],
  // 人与组织
  [/驾驶员|司机|教练|人事|人资|组织|员工|人员|教职工|学员|考勤|薪酬|账号/i, 'users'],
  // 数据与报表
  [/报表|统计|分析|总览|达标|指标|看板/i, 'chart-bar'],
  [/台账|清单|记录|明细/i, 'clipboard-list'],
  [/数据|数仓|数据集|底座|数据库/i, 'database'],
  // 门户与工作台
  [/首页|主页/i, 'home'],
  [/门户|入口|导航/i, 'layout-grid'],
  [/工作台|工作空间/i, 'layout-grid'],
  // 平台能力
  [/流程|审批|待办|任务|流转/i, 'git-branch'],
  [/产品|版本|发布|市场|模板/i, 'package'],
  [/客户|商机|销售|合同|crm/i, 'briefcase'],
  [/文件|文档|须知|公告|附件/i, 'file-text'],
  [/权限|认证|密钥|锁/i, 'lock'],
  [/设置|配置|参数|系统/i, 'settings'],
  [/地图|景区|区县/i, 'map'],
  [/应用|平台|工具/i, 'box']
]

/** 无语义命中时的稳定中性字形（按种子哈希取，同一名称永远同图标） */
const NEUTRAL_ICONS = ['box', 'packages', 'layout-grid', 'category', 'stack-2'] as const

function hashSeed(text: string) {
  let h = 0
  for (let i = 0; i < text.length; i++) h = (h * 33 + text.charCodeAt(i)) >>> 0
  return h
}

export function tileIconOf(name: string, seed = ''): string {
  const text = name || ''
  for (const [re, icon] of RULES) {
    if (re.test(text)) return icon
  }
  return NEUTRAL_ICONS[hashSeed(seed || text || 'app') % NEUTRAL_ICONS.length]
}
