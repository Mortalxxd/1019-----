/**
 * 数据全部取自原型 `01-应用管理.html` 的真实渲染结果（10 个应用、4 个指标、筛选口径）。
 * 不改字段、不改文案，便于和原型逐项对照。
 */

export interface ProtoApp {
  id: string
  title: string
  desc: string
  status: '设计中' | '已发布' | '仅测试' | '部署已停用'
  tags: string[]
  pages: number
  source: '自主搭建' | '应用市场'
  /** 已发布 / 仅测试的固定版本号；草稿为空，卡片显示「未发布」 */
  version: string
  instances: number
  owner: string
  updated: string
  actions: string[]
  /** 卡片图标（Tabler 名，实心变体绘制）与磁贴色系；新建应用可不填，走 `appIconOf` 兜底 */
  icon?: string
  tone?: AppTileTone
}

/** 应用图标磁贴色系，与 `--app-tile-*` 变量一一对应 */
export type AppTileTone = 'orange' | 'amber' | 'green' | 'cyan' | 'sky' | 'purple' | 'red'

/**
 * 取应用图标：先读应用自身的语义图标，缺省按类型兜底。
 * 兜底放在这里而不是各个新建入口，保证任何来源的应用都有图标可画。
 */
export function appIconOf(app: ProtoApp): { icon: string; tone: AppTileTone } {
  if (app.icon && app.tone) return { icon: app.icon, tone: app.tone }
  return app.tags[0] === '数据大屏' ? { icon: 'report-analytics', tone: 'purple' } : { icon: 'layout-grid', tone: 'sky' }
}

export const APPS: ProtoApp[] = [
  {
    id: 'hr-transport',
    icon: 'user',
    tone: 'orange',
    title: '运输企业人事管理',
    desc: '管理企业人员入职与离职，按组织和岗位配置办理流程。',
    status: '已发布',
    version: 'V1.3.0',
    tags: ['业务应用', '自主搭建'],
    pages: 2,
    source: '自主搭建',
    instances: 3,
    owner: '林悦',
    updated: '2026-11-02',
    actions: ['管理', '访问与体验', '设计'],
  },
  {
    id: 'hr-group',
    icon: 'briefcase',
    tone: 'amber',
    title: '集团运输人事',
    desc: '按组织层级配置入职、离职和请假，管理集团人员业务。',
    status: '仅测试',
    version: 'V1.0.0-test.2',
    tags: ['业务应用', '自主搭建'],
    pages: 5,
    source: '自主搭建',
    instances: 1,
    owner: '林悦',
    updated: '2026-11-02',
    actions: ['管理', '访问与体验', '设计'],
  },
  {
    id: 'pub-platform',
    icon: 'book',
    tone: 'cyan',
    title: '安驾融合出版与服务平台',
    desc: '管理内容资源、课程、出版授权与学员服务。',
    status: '部署已停用',
    version: 'V0.9.0',
    tags: ['业务应用', '自主搭建'],
    pages: 48,
    source: '自主搭建',
    instances: 2,
    owner: '林悦',
    updated: '2026-11-01',
    actions: ['管理', '访问与体验', '设计'],
  },
  {
    id: 'warning-center',
    icon: 'alert-triangle',
    tone: 'red',
    title: '预警中心',
    desc: '配置预警规则，跟踪处置、升级降级及隐患整改。',
    status: '设计中',
    version: '',
    tags: ['业务应用', '自主搭建'],
    pages: 41,
    source: '自主搭建',
    instances: 0,
    owner: '林悦',
    updated: '2026-11-03',
    actions: ['管理', '访问与体验', '设计'],
  },
  {
    id: 'safety-ledger',
    icon: 'clipboard-list',
    tone: 'amber',
    title: '小型运输企业安全台账',
    desc: '由Excel结构创建的企业台账',
    status: '已发布',
    version: 'V1.1.0',
    tags: ['安全台账', '自主搭建'],
    pages: 28,
    source: '自主搭建',
    instances: 2,
    owner: '林悦',
    updated: '2026-11-02',
    actions: ['管理', '访问与体验', '设计'],
  },
  {
    id: 'vehicle-check',
    icon: 'clipboard-check',
    tone: 'sky',
    title: '运输企业车辆三检与隐患整改',
    desc: '从初检填报到整改、逐项复检和技术安全审核；异常隐患独立闭环。',
    status: '仅测试',
    version: 'V1.0.0-test.1',
    tags: ['业务应用', '自主搭建'],
    pages: 12,
    source: '自主搭建',
    instances: 1,
    owner: '林悦',
    updated: '2026-11-03',
    actions: ['管理', '访问与体验', '发布操作', '设计'],
  },
  {
    id: 'vehicle-maintain',
    icon: 'steering-wheel',
    tone: 'sky',
    title: '车辆维护计划与作业验收',
    desc: '管理车辆维护计划、作业办理、验收和归档。',
    status: '设计中',
    version: '',
    tags: ['业务应用', '自主搭建'],
    pages: 5,
    source: '自主搭建',
    instances: 0,
    owner: '林悦',
    updated: '2026-11-02',
    actions: ['管理', '访问与体验', '设计'],
  },
  {
    id: 'safety-inspect',
    icon: 'shield-check',
    tone: 'green',
    title: '安全检查与整改验收',
    desc: '办理受理核查、抽查、整改与验收，保留检查证据。',
    status: '设计中',
    version: '',
    tags: ['业务应用', '自主搭建'],
    pages: 10,
    source: '自主搭建',
    instances: 0,
    owner: '林悦',
    updated: '2026-11-02',
    actions: ['管理', '访问与体验', '设计'],
  },
  {
    id: 'scenic-check',
    icon: 'map-pin',
    tone: 'green',
    title: '景区安全排查',
    desc: '制定周期排查计划，派发各期待办并跟踪完成情况。',
    status: '部署已停用',
    version: 'V1.2.0',
    tags: ['业务应用', '自主搭建'],
    pages: 2,
    source: '自主搭建',
    instances: 1,
    owner: '林悦',
    updated: '2026-11-02',
    actions: ['管理', '访问与体验', '设计'],
  },
  {
    id: 'district-screen',
    icon: 'report-analytics',
    tone: 'purple',
    title: '区县交通安全监管大屏',
    desc: '配置监管指标、区域地图与明细联动，按机构授权展示。',
    status: '仅测试',
    version: 'V1.0.0-test.1',
    tags: ['数据大屏', '自主搭建'],
    pages: 2,
    source: '自主搭建',
    instances: 1,
    owner: '林悦',
    updated: '2026-11-09',
    actions: ['管理', '访问与体验', '发布操作', '设计'],
  },
]

/** 原型侧栏底部可切换的账号（顺序与角色同原型） */
export const ACCOUNTS = [
  { id: 'lin', name: '林悦', role: '应用管理员', avatar: '林' },
  { id: 'sun', name: '孙岚', role: '应用管理员', avatar: '孙' },
  { id: 'zhou', name: '周宁', role: '系统管理员', avatar: '周' },
  { id: 'chen', name: '陈敏', role: 'HRBP', avatar: '陈' },
  { id: 'han', name: '韩一凡', role: '员工', avatar: '韩' },
  { id: 'liu', name: '刘川', role: '部门负责人', avatar: '刘' },
]

/** 原型 10 个入口：现在收敛成单 HTML 入口里的路由 */
export const ENTRIES = [
  { id: 'manage', label: '应用管理', file: '01-应用管理.html', path: '/apps' },
  { id: 'pages', label: '页面设计', file: '02-页面设计.html', path: '/design/pages' },
  { id: 'models', label: '数据模型', file: '03-数据模型.html', path: '/design/models' },
  { id: 'flows', label: '流程设计', file: '04-流程设计.html', path: '/design/flows' },
  { id: 'config', label: '应用配置', file: '05-应用配置.html', path: '/design/config' },
  { id: 'release', label: '应用发布', file: '06-应用发布.html', path: '/design/release' },
  { id: 'enterprise', label: '企业应用', file: '08-企业应用.html', path: '/runtime' },
  { id: 'screen', label: '大屏展示', file: '大屏展示.html', path: '/screen' },
  { id: 'portal', label: '应用门户预览', file: '应用门户预览.html', path: '/portal' },
] as const
