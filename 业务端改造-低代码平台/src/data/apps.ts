/**
 * 应用管理 · 数据（对齐原型 `views/workspace/types.ts` 的 WorkspaceApp / WorkspaceAgent）。
 *
 * 原型是接口驱动的，这里按技能约定用本地 mock：字段名与语义照原型，不另造模型。
 * `delivery` 在抽屉里被拆成 instances / deployments 两份，这里直接给出拆好的结果，
 * 页面不再二次推导（原型由 useWorkspaceApps 计算，前端只消费）。
 */

import { toneAt, toneNameAt } from './tones'
import type { ToneName, ToneStyle } from './tones'

export type DeliveryStatus = '已发布' | '仅测试' | '部署已停用' | '设计中'
export type AppSource = '自主搭建' | '应用市场'
export type AppScope = 'all' | 'owned' | 'installed' | 'agents'
export type DeliveryEnv = 'test' | 'production'

export type WsDeployment = {
  id: string
  version: string
  env: DeliveryEnv
  enterprise: string
  active: boolean
  conclusion: string
  at: string
  operator: string
}

export type WsInstance = {
  id: string
  enterprise: string
  name: string
  source: string
  version: string
  state: string
  active: boolean
}

export type WsPage = { id: string; name: string }

export type WsDraft = { id: string; name: string; sourceVersion?: string }

export type WsApp = {
  id: string
  code: string
  name: string
  description: string
  category: string
  source: AppSource
  status: DeliveryStatus
  version: string
  owner: string
  updated: string
  pageCount: number
  instanceCount: number
  tone: ToneStyle
  /** 磁贴色名，供中台骨架 `.app-icon is-<tone>` 使用（与 `tone` 同源，不会漂移） */
  toneName: ToneName
  icon: string
  shelf: 'owned' | 'installed' | null
  developmentMode: 'lowcode' | 'hybrid' | 'code'
  pages: WsPage[]
  drafts: WsDraft[]
  instances: WsInstance[]
  deployments: WsDeployment[]
  roles: { role: string; member: string; scope: string }[]
  admins: { name: string; title: string }[]
}

export type WsAgent = {
  id: string
  name: string
  description: string
  category: string
  status: '已发布' | '设计中' | '已停用'
  version: string
  model: string
  skillCount: number
  owner: string
  updated: string
  tone: ToneStyle
  toneName: ToneName
  icon: string
}

/** 图腾图标：按原型「应用自带一个图标」的表意，按种子顺序取，避免十张卡同一个图标 */
const APP_ICONS = [
  'users',
  'building',
  'box',
  'bolt',
  'file-text',
  'shield',
  'truck',
  'clipboard-check',
  'compass',
  'device-desktop',
  'chart-pie',
  'stack-2',
]

const PAGE_POOL = ['首页门户', '业务办理', '车辆台账', '隐患整改', '数据看板', '组织架构', '人员档案', '审批中心']

function pagesOf(count: number): WsPage[] {
  const list: WsPage[] = []
  for (let i = 0; i < Math.min(count, PAGE_POOL.length); i += 1) {
    list.push({ id: `p-${i + 1}`, name: PAGE_POOL[i] })
  }
  return list
}

function deploymentsOf(app: { version: string; status: DeliveryStatus; updated: string }): WsDeployment[] {
  if (app.status === '设计中') return []
  const rows: WsDeployment[] = []
  const isProd = app.status === '已发布'
  rows.push({
    id: `${app.version}-prod-1`,
    version: app.version,
    env: isProd ? 'production' : 'test',
    enterprise: '台州交通建设集团',
    active: isProd,
    conclusion: isProd ? '通过' : '未执行',
    at: app.updated,
    operator: '林悦',
  })
  rows.push({
    id: `${app.version}-test-1`,
    version: app.version,
    env: 'test',
    enterprise: '台州交通建设集团',
    active: !isProd,
    conclusion: '通过',
    at: app.updated,
    operator: '林悦',
  })
  if (isProd) {
    rows.push({
      id: `${app.version}-test-0`,
      version: app.version.replace(/(\d+)$/, (m) => String(Math.max(0, Number(m) - 1))),
      env: 'test',
      enterprise: '台州交通建设集团',
      active: false,
      conclusion: '通过',
      at: '2026-10-28 14:12',
      operator: '周敏',
    })
  }
  return rows
}

function instancesOf(app: { status: DeliveryStatus; version: string }): WsInstance[] {
  if (app.status === '设计中') return []
  const rows: WsInstance[] = [
    {
      id: 'ins-1',
      enterprise: '台州交通建设集团',
      name: '生产实例',
      source: '固定版本部署',
      version: app.version,
      state: app.status === '部署已停用' ? '已停用' : app.status === '已发布' ? '已开通' : '测试中',
      active: app.status === '已发布',
    },
  ]
  if (app.status === '已发布') {
    rows.push({
      id: 'ins-2',
      enterprise: '温州长运集团',
      name: '生产实例',
      source: '固定版本部署',
      version: app.version,
      state: '已开通',
      active: true,
    })
  }
  return rows
}

const APP_SEEDS: Array<
  Omit<WsApp, 'pages' | 'drafts' | 'instances' | 'deployments' | 'roles' | 'admins' | 'tone' | 'toneName' | 'icon'>
> = [
  {
    id: 'app-1',
    code: 'hr-mgmt',
    name: '运输企业人事管理',
    description: '管理企业人员入职与离职，按组织和岗位配置办理流程。',
    category: '业务应用',
    source: '自主搭建',
    status: '已发布',
    version: 'V1.3.0',
    owner: '林悦',
    updated: '2026-11-02 10:24',
    pageCount: 2,
    instanceCount: 3,
    shelf: 'owned',
    developmentMode: 'lowcode',
  },
  {
    id: 'app-2',
    code: 'group-hr',
    name: '集团运输人事',
    description: '按组织层级配置入职、离职和请假，管理集团人员业务。',
    category: '业务应用',
    source: '自主搭建',
    status: '仅测试',
    version: 'V1.0.0-test.2',
    owner: '林悦',
    updated: '2026-11-02 09:41',
    pageCount: 5,
    instanceCount: 1,
    shelf: 'owned',
    developmentMode: 'lowcode',
  },
  {
    id: 'app-3',
    code: 'publish-platform',
    name: '安驾融合出版与服务平台',
    description: '管理内容资源、课程、出版授权与学员服务。',
    category: '业务应用',
    source: '自主搭建',
    status: '部署已停用',
    version: 'V0.9.0',
    owner: '林悦',
    updated: '2026-11-01 16:08',
    pageCount: 48,
    instanceCount: 2,
    shelf: 'installed',
    developmentMode: 'code',
  },
  {
    id: 'app-4',
    code: 'warning-center',
    name: '预警中心',
    description: '配置预警规则，跟踪处置、升级降级及隐患整改。',
    category: '业务应用',
    source: '自主搭建',
    status: '设计中',
    version: '—',
    owner: '林悦',
    updated: '2026-11-03 11:30',
    pageCount: 41,
    instanceCount: 0,
    shelf: null,
    developmentMode: 'lowcode',
  },
  {
    id: 'app-5',
    code: 'safety-ledger',
    name: '小型运输企业安全台账',
    description: '由 Excel 结构创建的企业台账。',
    category: '安全台账',
    source: '自主搭建',
    status: '已发布',
    version: 'V1.1.0',
    owner: '林悦',
    updated: '2026-11-02 15:52',
    pageCount: 28,
    instanceCount: 2,
    shelf: 'installed',
    developmentMode: 'lowcode',
  },
  {
    id: 'app-6',
    code: 'vehicle-check',
    name: '运输企业车辆三检与隐患整改',
    description: '从初检填报到整改、逐项复检和技术安全审核；异常隐患独立闭环。',
    category: '业务应用',
    source: '自主搭建',
    status: '仅测试',
    version: 'V1.0.0-test.1',
    owner: '林悦',
    updated: '2026-11-03 09:12',
    pageCount: 12,
    instanceCount: 1,
    shelf: 'owned',
    developmentMode: 'lowcode',
  },
  {
    id: 'app-7',
    code: 'maintain-plan',
    name: '车辆维护计划与作业验收',
    description: '管理车辆维护计划、作业办理、验收和归档。',
    category: '业务应用',
    source: '自主搭建',
    status: '设计中',
    version: '—',
    owner: '林悦',
    updated: '2026-11-02 17:20',
    pageCount: 5,
    instanceCount: 0,
    shelf: 'owned',
    developmentMode: 'lowcode',
  },
  {
    id: 'app-8',
    code: 'safety-inspect',
    name: '安全检查与整改验收',
    description: '办理受理核查、抽查、整改与验收，保留检查证据。',
    category: '业务应用',
    source: '应用市场',
    status: '设计中',
    version: '—',
    owner: '林悦',
    updated: '2026-11-02 14:05',
    pageCount: 10,
    instanceCount: 0,
    shelf: null,
    developmentMode: 'lowcode',
  },
  {
    id: 'app-9',
    code: 'scenic-check',
    name: '景区安全排查',
    description: '制定周期排查计划，派发各期待办并跟踪完成情况。',
    category: '业务应用',
    source: '应用市场',
    status: '部署已停用',
    version: 'V1.2.0',
    owner: '林悦',
    updated: '2026-11-02 13:40',
    pageCount: 2,
    instanceCount: 1,
    shelf: 'installed',
    developmentMode: 'lowcode',
  },
  {
    id: 'app-10',
    code: 'county-screen',
    name: '区县交通安全监管大屏',
    description: '配置监管指标、区域地图与明细联动，按机构授权展示。',
    category: '数据大屏',
    source: '自主搭建',
    status: '仅测试',
    version: 'V1.0.0-test.1',
    owner: '林悦',
    updated: '2026-11-09 08:30',
    pageCount: 2,
    instanceCount: 1,
    shelf: 'owned',
    developmentMode: 'lowcode',
  },
]

export const wsApps: WsApp[] = APP_SEEDS.map((seed, index) => ({
  ...seed,
  tone: toneAt(index),
  toneName: toneNameAt(index),
  icon: seed.category === '数据大屏' ? 'device-desktop' : APP_ICONS[index % APP_ICONS.length],
  pages: pagesOf(seed.pageCount),
  drafts: [{ id: `draft-${seed.id}`, name: '主设计草稿' }],
  instances: instancesOf(seed),
  deployments: deploymentsOf(seed),
  roles: [
    { role: '应用管理员', member: '林悦', scope: '本企业获权数据' },
    { role: '业务办理员', member: '周敏、李海', scope: '本部门获权数据' },
  ],
  admins: [
    { name: '林悦', title: '应用管理员' },
    { name: '周敏', title: '业务负责人' },
  ],
}))

export const wsAgents: WsAgent[] = [
  {
    id: 'agent-1',
    name: '隐患整改助手',
    description: '按台账口径回答隐患整改进度，给出超期提醒与整改建议。',
    category: '安全',
    status: '已发布',
    version: 'V1.0.0',
    model: '通用对话模型',
    skillCount: 3,
    owner: '林悦',
    updated: '2026-11-03 10:10',
    tone: toneAt(3),
    toneName: toneNameAt(3),
    icon: 'message-circle',
  },
  {
    id: 'agent-2',
    name: '车辆维护顾问',
    description: '根据车型与里程推荐维护项目，解读维护计划差异。',
    category: '车辆',
    status: '设计中',
    version: 'V0.2.0',
    model: '通用对话模型',
    skillCount: 2,
    owner: '林悦',
    updated: '2026-11-02 16:22',
    tone: toneAt(5),
    toneName: toneNameAt(5),
    icon: 'message-circle',
  },
  {
    id: 'agent-3',
    name: '安全台账问答',
    description: '面向驾驶员的台账填报问答，支持条款与字段解释。',
    category: '安全',
    status: '已停用',
    version: 'V0.9.0',
    model: '轻量模型',
    skillCount: 1,
    owner: '周敏',
    updated: '2026-10-28 09:05',
    tone: toneAt(1),
    toneName: toneNameAt(1),
    icon: 'message-circle',
  },
]

/** 创建应用弹窗用的模板清单（原型 CreateAppDialog.templates） */
export const CREATE_TEMPLATES: Record<'business' | 'screen', Array<[string, string]>> = {
  business: [
    ['vehicle-hazard', '运输企业车辆三检与隐患整改'],
    ['ledger', '基础台账'],
    ['flow', '单流程申请'],
  ],
  screen: [
    ['county', '区县监管大屏'],
    ['enterprise', '企业安全大屏'],
    ['style', '大屏样式模板'],
  ],
}
