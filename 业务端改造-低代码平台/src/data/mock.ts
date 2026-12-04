/**
 * 虚拟数据。
 *
 * 数据模型严格照业务端 `lowcodeplatforms/form-engine-ui/src/views/center/types.ts` 的 `CenterDb`：
 * 实体名、字段名、可选性、联合类型取值全部对齐，只把条数扩到能看出分页与筛选的量级。
 * 这是「根据既有数据格式生成虚拟数据」的落地方式 —— 字段不自己发明。
 */

/* ---------- 与业务端一致的域模型 ---------- */

export type ProductKind = 'saas' | 'private'
export type ProductNodeKind = 'group' | 'app' | 'link'
export type InstanceState = 'pending' | 'active' | 'disabled'
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn'
export type TenantApplyState = '待客服提交' | '待老板审批' | '已通过' | '已驳回'
export type TenantKind = 'customer' | 'platform'
export type TenantType = 'enterprise' | 'industry'

export type CenterProductNode = {
  id: string
  name: string
  parent?: string | null
  kind: ProductNodeKind
  appId?: string
  pageId?: string
  roles?: string[]
}

export type CenterProduct = {
  id: string
  name: string
  sub: string
  kind: ProductKind
  edition: string
  apps: Record<string, string>
  nodes: CenterProductNode[]
  roles: string[]
  updatedAt: string
}

export type CenterRelease = {
  id: string
  productId: string
  version: string
  publishedAt: string
}

export type CenterTenant = {
  id: string
  name: string
  type: TenantType
  kind: TenantKind
  industry: string
  scope: string
  quota: number
  contact: string
  phone: string
  disabled: boolean
  createdAt: string
}

export type CenterInstance = {
  id: string
  tenantId: string
  productId: string
  releaseId: string
  state: InstanceState
  allowedApps: string[]
  voucher?: string
  contractEnd?: string
  projectId?: string | null
  log: { at: string; action: string }[]
  activatedAt?: string
}

export type CenterProject = {
  id: string
  name: string
  contractRef: string
  tenantId: string
  productId: string
  releaseId: string
  overrides: Record<string, string>
}

export type CenterApproval = {
  id: string
  productId: string
  productName: string
  version: string
  status: ApprovalStatus
  submittedAt: string
  submittedBy: string
  note?: string
  decidedAt?: string
  reason?: string
}

export type CenterTenantApply = {
  id: string
  name: string
  product: string
  sales: string
  service: string
  state: TenantApplyState
  at: string
  reason?: string
}

export type CenterNotice = {
  id: string
  productId: string
  title: string
  body: string
  channel: string
  sentAt: string
  status: string
}

export type WorkScope = 'mine' | 'all'
export type WorkEntry = {
  pageName: string
  productName: string
  productId: string
  nodeId: string
  appCode?: string
  path?: string
  /** 业务端是按「门户节点 / 已安装应用回退」分组的；这里显式标出来，供「我的 / 全员」两个宫格分区用 */
  scope: WorkScope
}

export type CenterDb = {
  rev: number
  drafts: CenterProduct[]
  history: Record<string, CenterRelease[]>
  tenants: CenterTenant[]
  instances: CenterInstance[]
  projects: CenterProject[]
  approvals: CenterApproval[]
  tenantApplies: CenterTenantApply[]
  notices: CenterNotice[]
}

/* ---------- 虚拟数据 ---------- */

const t = (iso: string) => iso

export const centerDb: CenterDb = {
  rev: 7,

  drafts: [
    {
      id: 'prod-workplace',
      name: '企业安全工作台',
      sub: '车辆三检、隐患与组织一体化门户',
      kind: 'saas',
      edition: '标准版',
      apps: { 'qa-demo': 'v1' },
      nodes: [
        { id: 'jt-home', name: '首页', kind: 'app', appId: 'qa-demo', pageId: 'dashboard' },
        { id: 'jt-business', name: '业务办理', kind: 'group' },
        { id: 'jt-vehicle', name: '车辆管理', parent: 'jt-business', kind: 'app', appId: 'qa-demo', pageId: 'vehicle' },
        { id: 'jt-org', name: '组织管理', parent: 'jt-business', kind: 'app', appId: 'qa-demo', pageId: 'departments' },
      ],
      roles: ['企业管理员', '业务人员', '安全员'],
      updatedAt: t('2026-12-02 16:20'),
    },
    {
      id: 'prod-fleet',
      name: '车辆技术管理',
      sub: '二级维护、年检与技术档案',
      kind: 'saas',
      edition: '专业版',
      apps: { fleet: 'v1' },
      nodes: [
        { id: 'fl-home', name: '车辆台账', kind: 'app', appId: 'fleet', pageId: 'list' },
        { id: 'fl-maint', name: '维护计划', kind: 'app', appId: 'fleet', pageId: 'maint' },
      ],
      roles: ['车管员', '维修主管'],
      updatedAt: t('2026-11-28 09:12'),
    },
    {
      id: 'prod-driver',
      name: '驾驶员培训管理',
      sub: '学时、教练与从业资格',
      kind: 'saas',
      edition: '标准版',
      apps: { driver: 'v1' },
      nodes: [{ id: 'dr-home', name: '学员管理', kind: 'app', appId: 'driver', pageId: 'students' }],
      roles: ['教务主管', '教练员'],
      updatedAt: t('2026-11-21 14:40'),
    },
    {
      id: 'prod-safety',
      name: '安全生产标准化',
      sub: '达标创建、隐患闭环与考核',
      kind: 'saas',
      edition: '旗舰版',
      apps: { safety: 'v1' },
      nodes: [
        { id: 'sf-home', name: '达标总览', kind: 'app', appId: 'safety', pageId: 'overview' },
        { id: 'sf-risk', name: '隐患排查', kind: 'app', appId: 'safety', pageId: 'risk' },
      ],
      roles: ['安全总监', '安全员'],
      updatedAt: t('2026-12-01 10:05'),
    },
    {
      id: 'prod-edu',
      name: '神通教育人事',
      sub: '行业租户人事与班级管理',
      kind: 'private',
      edition: '独立部署',
      apps: { classes: 'v1' },
      nodes: [
        { id: 'edu-home', name: '工作台', kind: 'app', appId: 'classes', pageId: 'home' },
        { id: 'edu-staff', name: '教职工', kind: 'app', appId: 'classes', pageId: 'staff' },
      ],
      roles: ['校务管理员', '班主任'],
      updatedAt: t('2026-11-16 11:30'),
    },
    {
      id: 'prod-portal',
      name: '交通企业门户',
      sub: '对外门户与信息公开',
      kind: 'private',
      edition: '独立部署',
      apps: { portal: 'v1' },
      nodes: [{ id: 'po-home', name: '门户首页', kind: 'app', appId: 'portal', pageId: 'home' }],
      roles: ['门户编辑'],
      updatedAt: t('2026-10-30 17:08'),
    },
  ],

  history: {
    'prod-workplace': [
      { id: 'rel-wp-3', productId: 'prod-workplace', version: '1.2.0', publishedAt: t('2026-12-02 16:24') },
      { id: 'rel-wp-2', productId: 'prod-workplace', version: '1.1.0', publishedAt: t('2026-10-18 09:00') },
      { id: 'rel-wp-1', productId: 'prod-workplace', version: '1.0.0', publishedAt: t('2026-08-06 13:40') },
    ],
    'prod-fleet': [
      { id: 'rel-fl-2', productId: 'prod-fleet', version: '2.0.1', publishedAt: t('2026-11-28 09:20') },
      { id: 'rel-fl-1', productId: 'prod-fleet', version: '2.0.0', publishedAt: t('2026-09-12 15:10') },
    ],
    'prod-driver': [{ id: 'rel-dr-1', productId: 'prod-driver', version: '1.4.2', publishedAt: t('2026-11-21 14:46') }],
    'prod-safety': [
      { id: 'rel-sf-2', productId: 'prod-safety', version: '3.1.0', publishedAt: t('2026-12-01 10:12') },
      { id: 'rel-sf-1', productId: 'prod-safety', version: '3.0.0', publishedAt: t('2026-07-03 08:55') },
    ],
    'prod-edu': [{ id: 'rel-edu-1', productId: 'prod-edu', version: '1.0.0', publishedAt: t('2026-11-16 11:35') }],
    'prod-portal': [{ id: 'rel-po-1', productId: 'prod-portal', version: '1.0.0', publishedAt: t('2026-10-30 17:12') }],
  },

  tenants: [
    {
      id: 'T-PLATFORM',
      name: '我司平台运营租户',
      type: 'enterprise',
      kind: 'platform',
      industry: '平台方',
      scope: '全平台',
      quota: 0,
      contact: '运营中心',
      phone: '0571-88000000',
      disabled: false,
      createdAt: t('2026-01-04 09:00'),
    },
    {
      id: 'T-000001',
      name: '城东运输有限公司',
      type: 'enterprise',
      kind: 'customer',
      industry: '道路运输',
      scope: '本单位及下属单位',
      quota: 50,
      contact: '张经理',
      phone: '13800000001',
      disabled: false,
      createdAt: t('2026-03-11 10:20'),
    },
    {
      id: 'T-000002',
      name: '温州长运集团',
      type: 'enterprise',
      kind: 'customer',
      industry: '道路运输',
      scope: '集团及 12 家子公司',
      quota: 320,
      contact: '李海',
      phone: '13800000002',
      disabled: false,
      createdAt: t('2026-02-19 14:05'),
    },
    {
      id: 'T-000003',
      name: '宁波公共交通集团',
      type: 'enterprise',
      kind: 'customer',
      industry: '城市公交',
      scope: '集团本部及 6 个分公司',
      quota: 280,
      contact: '王琳',
      phone: '13800000003',
      disabled: false,
      createdAt: t('2026-04-02 08:40'),
    },
    {
      id: 'T-000004',
      name: '金桥机动车驾驶培训',
      type: 'enterprise',
      kind: 'customer',
      industry: '驾驶员培训',
      scope: '本校及 3 个分校',
      quota: 60,
      contact: '陈教',
      phone: '13800000004',
      disabled: false,
      createdAt: t('2026-05-16 16:30'),
    },
    {
      id: 'T-000005',
      name: '宏达汽车维修服务',
      type: 'enterprise',
      kind: 'customer',
      industry: '汽车维修',
      scope: '本单位',
      quota: 25,
      contact: '赵工',
      phone: '13800000005',
      disabled: true,
      createdAt: t('2026-05-28 11:15'),
    },
    {
      id: 'T-000006',
      name: '浙南物流仓储',
      type: 'enterprise',
      kind: 'customer',
      industry: '物流仓储',
      scope: '园区内 4 个仓库',
      quota: 90,
      contact: '孙主管',
      phone: '13800000006',
      disabled: false,
      createdAt: t('2026-06-09 09:50'),
    },
    {
      id: 'T-000007',
      name: '台州交通建设集团',
      type: 'enterprise',
      kind: 'customer',
      industry: '交通建设',
      scope: '集团及项目部',
      quota: 150,
      contact: '周总',
      phone: '13800000007',
      disabled: false,
      createdAt: t('2026-07-21 13:25'),
    },
    {
      id: 'T-000008',
      name: '舟山港航水运',
      type: 'enterprise',
      kind: 'customer',
      industry: '港航水运',
      scope: '本单位及码头',
      quota: 70,
      contact: '吴经理',
      phone: '13800000008',
      disabled: false,
      createdAt: t('2026-08-14 15:05'),
    },
    {
      id: 'T-000009',
      name: '绍兴城乡公交',
      type: 'industry',
      kind: 'customer',
      industry: '城市公交',
      scope: '全市 18 条线路',
      quota: 110,
      contact: '郑调度',
      phone: '13800000009',
      disabled: false,
      createdAt: t('2026-09-03 10:35'),
    },
    {
      id: 'T-000010',
      name: '湖州危化品运输',
      type: 'enterprise',
      kind: 'customer',
      industry: '道路运输',
      scope: '本单位及 2 个车队',
      quota: 40,
      contact: '冯安全',
      phone: '13800000010',
      disabled: false,
      createdAt: t('2026-10-12 08:20'),
    },
    {
      id: 'T-000011',
      name: '衢州交通职业学校',
      type: 'industry',
      kind: 'customer',
      industry: '驾驶员培训',
      scope: '校内各系部',
      quota: 80,
      contact: '钱老师',
      phone: '13800000011',
      disabled: false,
      createdAt: t('2026-11-06 14:55'),
    },
    {
      id: 'T-000012',
      name: '嘉兴汽车检测中心',
      type: 'enterprise',
      kind: 'customer',
      industry: '汽车维修',
      scope: '本中心及外检点',
      quota: 30,
      contact: '许站',
      phone: '13800000012',
      disabled: true,
      createdAt: t('2026-11-25 09:45'),
    },
  ],

  instances: [
    { id: 'inst-wp-platform', tenantId: 'T-PLATFORM', productId: 'prod-workplace', releaseId: 'rel-wp-3', state: 'active', allowedApps: ['qa-demo'], voucher: '平台内置', log: [{ at: t('2026-01-04 09:10'), action: '示例实例已开通' }], activatedAt: t('2026-01-04 09:10') },
    { id: 'inst-wp-001', tenantId: 'T-000001', productId: 'prod-workplace', releaseId: 'rel-wp-3', state: 'active', allowedApps: ['qa-demo'], voucher: 'HT-2026-001', contractEnd: '2027-12-31', log: [{ at: t('2026-03-12 10:00'), action: '合同开通' }], activatedAt: t('2026-03-12 10:00') },
    { id: 'inst-wp-002', tenantId: 'T-000002', productId: 'prod-workplace', releaseId: 'rel-wp-2', state: 'active', allowedApps: ['qa-demo'], voucher: 'HT-2026-014', contractEnd: '2027-06-30', log: [{ at: t('2026-02-20 09:30'), action: '合同开通' }], activatedAt: t('2026-02-20 09:30') },
    { id: 'inst-fl-002', tenantId: 'T-000002', productId: 'prod-fleet', releaseId: 'rel-fl-2', state: 'active', allowedApps: ['fleet'], voucher: 'HT-2026-015', contractEnd: '2027-06-30', log: [{ at: t('2026-02-20 09:35'), action: '合同开通' }], activatedAt: t('2026-02-20 09:35') },
    { id: 'inst-fl-003', tenantId: 'T-000003', productId: 'prod-fleet', releaseId: 'rel-fl-2', state: 'active', allowedApps: ['fleet'], voucher: 'HT-2026-021', contractEnd: '2027-03-31', log: [{ at: t('2026-04-03 11:00'), action: '合同开通' }], activatedAt: t('2026-04-03 11:00') },
    { id: 'inst-dr-004', tenantId: 'T-000004', productId: 'prod-driver', releaseId: 'rel-dr-1', state: 'active', allowedApps: ['driver'], voucher: 'HT-2026-030', contractEnd: '2027-05-15', log: [{ at: t('2026-05-17 08:50'), action: '合同开通' }], activatedAt: t('2026-05-17 08:50') },
    { id: 'inst-sf-002', tenantId: 'T-000002', productId: 'prod-safety', releaseId: 'rel-sf-2', state: 'active', allowedApps: ['safety'], voucher: 'HT-2026-016', contractEnd: '2027-06-30', log: [{ at: t('2026-02-20 09:40'), action: '合同开通' }], activatedAt: t('2026-02-20 09:40') },
    { id: 'inst-sf-007', tenantId: 'T-000007', productId: 'prod-safety', releaseId: 'rel-sf-2', state: 'active', allowedApps: ['safety'], voucher: 'HT-2026-045', contractEnd: '2027-07-20', log: [{ at: t('2026-07-22 14:10'), action: '合同开通' }], activatedAt: t('2026-07-22 14:10') },
    { id: 'inst-fl-007', tenantId: 'T-000007', productId: 'prod-fleet', releaseId: 'rel-fl-2', state: 'pending', allowedApps: ['fleet'], voucher: 'HT-2026-046', log: [{ at: t('2026-12-01 16:00'), action: '开通申请待审批' }] },
    { id: 'inst-sf-009', tenantId: 'T-000009', productId: 'prod-safety', releaseId: 'rel-sf-1', state: 'active', allowedApps: ['safety'], voucher: 'HT-2026-052', contractEnd: '2027-09-02', log: [{ at: t('2026-09-04 10:20'), action: '合同开通' }], activatedAt: t('2026-09-04 10:20') },
    { id: 'inst-wp-009', tenantId: 'T-000009', productId: 'prod-workplace', releaseId: 'rel-wp-3', state: 'active', allowedApps: ['qa-demo'], voucher: 'HT-2026-053', contractEnd: '2027-09-02', log: [{ at: t('2026-09-04 10:25'), action: '合同开通' }], activatedAt: t('2026-09-04 10:25') },
    { id: 'inst-sf-010', tenantId: 'T-000010', productId: 'prod-safety', releaseId: 'rel-sf-2', state: 'active', allowedApps: ['safety'], voucher: 'HT-2026-060', contractEnd: '2027-10-11', log: [{ at: t('2026-10-13 09:00'), action: '合同开通' }], activatedAt: t('2026-10-13 09:00') },
    { id: 'inst-dr-011', tenantId: 'T-000011', productId: 'prod-driver', releaseId: 'rel-dr-1', state: 'active', allowedApps: ['driver'], voucher: 'HT-2026-064', contractEnd: '2027-11-05', log: [{ at: t('2026-11-07 13:30'), action: '合同开通' }], activatedAt: t('2026-11-07 13:30') },
    { id: 'inst-fl-005', tenantId: 'T-000005', productId: 'prod-fleet', releaseId: 'rel-fl-1', state: 'disabled', allowedApps: ['fleet'], voucher: 'HT-2025-118', contractEnd: '2026-05-27', log: [{ at: t('2026-05-29 10:00'), action: '合同到期停用' }], activatedAt: t('2025-05-28 10:00') },
    { id: 'inst-sf-006', tenantId: 'T-000006', productId: 'prod-safety', releaseId: 'rel-sf-1', state: 'active', allowedApps: ['safety'], voucher: 'HT-2026-038', contractEnd: '2027-06-08', log: [{ at: t('2026-06-10 15:40'), action: '合同开通' }], activatedAt: t('2026-06-10 15:40') },
    { id: 'inst-sf-012', tenantId: 'T-000012', productId: 'prod-safety', releaseId: 'rel-sf-2', state: 'disabled', allowedApps: ['safety'], voucher: 'HT-2026-068', contractEnd: '2026-11-24', log: [{ at: t('2026-11-26 09:10'), action: '合同到期停用' }], activatedAt: t('2026-11-26 09:15') },
  ],

  projects: [
    { id: 'project-edu-1', name: '神通教育人事交付', contractRef: 'JY-2026-088', tenantId: 'T-000011', productId: 'prod-edu', releaseId: 'rel-edu-1', overrides: { entry: 'https://hr.example-edu.cn/login' } },
    { id: 'project-portal-1', name: '台州交通门户上线', contractRef: 'JY-2026-092', tenantId: 'T-000007', productId: 'prod-portal', releaseId: 'rel-po-1', overrides: {} },
    { id: 'project-edu-2', name: '衢州驾校私有化部署', contractRef: 'JY-2026-095', tenantId: 'T-000011', productId: 'prod-edu', releaseId: 'rel-edu-1', overrides: { entry: 'https://qzedu.example.cn' } },
    { id: 'project-portal-2', name: '舟山港航门户改版', contractRef: 'JY-2026-101', tenantId: 'T-000008', productId: 'prod-portal', releaseId: 'rel-po-1', overrides: { entry: 'https://portal.example-port.cn' } },
    { id: 'project-edu-3', name: '金桥驾培人事集成', contractRef: 'JY-2026-104', tenantId: 'T-000004', productId: 'prod-edu', releaseId: 'rel-edu-1', overrides: {} },
    { id: 'project-portal-3', name: '城东运输宣传门户', contractRef: 'JY-2026-109', tenantId: 'T-000001', productId: 'prod-portal', releaseId: 'rel-po-1', overrides: {} },
  ],

  approvals: [
    { id: 'ap-1', productId: 'prod-workplace', productName: '企业安全工作台', version: '1.2.0', status: 'pending', submittedAt: t('2026-12-02 16:30'), submittedBy: '产研-李工', note: '新增隐患闭环看板' },
    { id: 'ap-2', productId: 'prod-safety', productName: '安全生产标准化', version: '3.1.0', status: 'pending', submittedAt: t('2026-12-01 10:20'), submittedBy: '产研-周工', note: '考核模板调整' },
    { id: 'ap-3', productId: 'prod-fleet', productName: '车辆技术管理', version: '2.0.1', status: 'approved', submittedAt: t('2026-11-28 09:30'), submittedBy: '产研-王工', decidedAt: t('2026-11-28 11:00') },
    { id: 'ap-4', productId: 'prod-driver', productName: '驾驶员培训管理', version: '1.4.2', status: 'approved', submittedAt: t('2026-11-21 14:50'), submittedBy: '产研-赵工', decidedAt: t('2026-11-22 09:15') },
    { id: 'ap-5', productId: 'prod-portal', productName: '交通企业门户', version: '1.1.0', status: 'rejected', submittedAt: t('2026-11-18 15:00'), submittedBy: '产研-孙工', reason: '对外页面未过内容合规检查', decidedAt: t('2026-11-19 10:30') },
    { id: 'ap-6', productId: 'prod-edu', productName: '神通教育人事', version: '1.0.1', status: 'withdrawn', submittedAt: t('2026-11-10 11:20'), submittedBy: '产研-钱工' },
  ],

  tenantApplies: [
    { id: 'apply-1', name: '西南物流集团', product: '企业安全工作台', sales: '李销售', service: '王客服', state: '待老板审批', at: t('2026-12-03 09:10') },
    { id: 'apply-2', name: '江北客运有限公司', product: '车辆技术管理', sales: '李销售', service: '刘客服', state: '待客服提交', at: t('2026-12-02 15:40') },
    { id: 'apply-3', name: '永嘉县公交公司', product: '安全生产标准化', sales: '陈销售', service: '王客服', state: '待老板审批', at: t('2026-12-02 10:05') },
    { id: 'apply-4', name: '瑞安汽修连锁', product: '车辆技术管理', sales: '陈销售', service: '刘客服', state: '已通过', at: t('2026-11-29 14:20') },
    { id: 'apply-5', name: '乐清驾培中心', product: '驾驶员培训管理', sales: '赵销售', service: '王客服', state: '已通过', at: t('2026-11-27 09:35') },
    { id: 'apply-6', name: '苍南运输集团', product: '企业安全工作台', sales: '赵销售', service: '刘客服', state: '已驳回', at: t('2026-11-24 16:50'), reason: '资质材料不完整' },
    { id: 'apply-7', name: '平阳港务有限公司', product: '交通企业门户', sales: '李销售', service: '王客服', state: '待客服提交', at: t('2026-11-21 11:15') },
    { id: 'apply-8', name: '文成交通建设', product: '安全生产标准化', sales: '陈销售', service: '刘客服', state: '待老板审批', at: t('2026-11-19 08:45') },
  ],

  notices: [
    { id: 'nt-1', productId: 'prod-workplace', title: '1.2.0 版本升级说明', body: '新增隐患闭环看板，调整三检填报顺序。', channel: '站内信', sentAt: t('2026-12-02 16:40'), status: '已发送' },
    { id: 'nt-2', productId: 'prod-safety', title: '考核模板调整通知', body: '自 12 月起启用新版考核模板，旧模板保留只读。', channel: '站内信', sentAt: t('2026-12-01 10:30'), status: '已发送' },
    { id: 'nt-3', productId: 'prod-fleet', title: '维护计划提醒规则变更', body: '提前 7 天提醒调整为提前 10 天。', channel: '短信', sentAt: t('2026-11-28 09:40'), status: '已发送' },
    { id: 'nt-4', productId: 'prod-driver', title: '学时认定口径说明', body: '夜间训练学时按 1.2 倍计入。', channel: '站内信', sentAt: t('2026-11-22 09:20'), status: '已发送' },
    { id: 'nt-5', productId: 'prod-workplace', title: '元旦值班安排', body: '元旦期间值班表已发布，请在组织管理中确认。', channel: '站内信', sentAt: t('2026-11-20 15:10'), status: '草稿' },
    { id: 'nt-6', productId: 'prod-portal', title: '门户内容合规提示', body: '对外发布内容需经内容合规检查后上架。', channel: '站内信', sentAt: t('2026-11-19 10:40'), status: '已发送' },
    { id: 'nt-7', productId: 'prod-edu', title: '人事档案字段扩展', body: '新增职称、资格证书两个字段。', channel: '站内信', sentAt: t('2026-11-16 11:50'), status: '已发送' },
    { id: 'nt-8', productId: 'prod-safety', title: '隐患整改超期提醒', body: '超期未整改将自动升级至上级安全员。', channel: '短信', sentAt: t('2026-11-12 08:30'), status: '已发送' },
    { id: 'nt-9', productId: 'prod-fleet', title: '年检到期批量提醒', body: '本月共 42 台车年检到期，请及时处理。', channel: '短信', sentAt: t('2026-11-08 09:00'), status: '已发送' },
    { id: 'nt-10', productId: 'prod-workplace', title: '移动端适配公告', body: '工作台已适配移动端窄屏。', channel: '站内信', sentAt: t('2026-11-05 14:25'), status: '已发送' },
    { id: 'nt-11', productId: 'prod-driver', title: '教练员资质年审提醒', body: '请于 12 月 20 日前完成资质年审上传。', channel: '站内信', sentAt: t('2026-11-02 10:15'), status: '草稿' },
    { id: 'nt-12', productId: 'prod-portal', title: '门户改版上线通知', body: '新版门户于 11 月 1 日上线，旧地址自动跳转。', channel: '站内信', sentAt: t('2026-11-01 09:05'), status: '已发送' },
  ],
}

/** 我的应用：业务端 WorkEntry 结构 + scope（业务端按门户节点 / 已安装应用回退分「我的 / 全员」） */
export const workEntries: WorkEntry[] = [
  { pageName: '首页', productName: '企业安全工作台', productId: 'prod-workplace', nodeId: 'jt-home', appCode: 'qa-demo', path: '/w/workplace/home', scope: 'mine' },
  { pageName: '车辆管理', productName: '企业安全工作台', productId: 'prod-workplace', nodeId: 'jt-vehicle', appCode: 'qa-demo', path: '/w/workplace/vehicle', scope: 'mine' },
  { pageName: '组织管理', productName: '企业安全工作台', productId: 'prod-workplace', nodeId: 'jt-org', appCode: 'qa-demo', path: '/w/workplace/org', scope: 'mine' },
  { pageName: '车辆台账', productName: '车辆技术管理', productId: 'prod-fleet', nodeId: 'fl-home', appCode: 'fleet', path: '/w/fleet/list', scope: 'mine' },
  { pageName: '维护计划', productName: '车辆技术管理', productId: 'prod-fleet', nodeId: 'fl-maint', appCode: 'fleet', path: '/w/fleet/maint', scope: 'mine' },
  { pageName: '学员管理', productName: '驾驶员培训管理', productId: 'prod-driver', nodeId: 'dr-home', appCode: 'driver', path: '/w/driver/students', scope: 'mine' },
  { pageName: '达标总览', productName: '安全生产标准化', productId: 'prod-safety', nodeId: 'sf-home', appCode: 'safety', path: '/w/safety/overview', scope: 'mine' },
  { pageName: '隐患排查', productName: '安全生产标准化', productId: 'prod-safety', nodeId: 'sf-risk', appCode: 'safety', path: '/w/safety/risk', scope: 'mine' },
  { pageName: '工作台', productName: '神通教育人事', productId: 'prod-edu', nodeId: 'edu-home', appCode: 'classes', path: '/w/edu/home', scope: 'all' },
  { pageName: '教职工', productName: '神通教育人事', productId: 'prod-edu', nodeId: 'edu-staff', appCode: 'classes', path: '/w/edu/staff', scope: 'all' },
  { pageName: '门户首页', productName: '交通企业门户', productId: 'prod-portal', nodeId: 'po-home', appCode: 'portal', path: '/w/portal/home', scope: 'all' },
  { pageName: '车辆三检', productName: '企业安全工作台', productId: 'prod-workplace', nodeId: 'jt-vehicle', appCode: 'qa-demo', path: '/w/workplace/check', scope: 'all' },
  { pageName: '线路调度', productName: '交通企业门户', productId: 'prod-portal', nodeId: 'po-route', appCode: 'portal', path: '/w/portal/route', scope: 'all' },
  { pageName: '培训计划', productName: '驾驶员培训管理', productId: 'prod-driver', nodeId: 'dr-plan', appCode: 'driver', path: '/w/driver/plan', scope: 'all' },
  { pageName: '隐患台账', productName: '安全生产标准化', productId: 'prod-safety', nodeId: 'sf-ledger', appCode: 'safety', path: '/w/safety/ledger', scope: 'all' },
  { pageName: '维修工单', productName: '车辆技术管理', productId: 'prod-fleet', nodeId: 'fl-order', appCode: 'fleet', path: '/w/fleet/order', scope: 'all' },
]

/** 统一待办行（业务端 UnifiedInbox 的 Row 结构） */
export type InboxRow = {
  id: string
  type: string
  title: string
  sub: string
  state: string
  at: string
  action: string
  act?: boolean
  path?: string
}

export const inboxPending: InboxRow[] = [
  { id: 'td-1', type: '产品审批', title: '企业安全工作台 1.2.0', sub: '新增隐患闭环看板 · 产研-李工', state: '待审批', at: '2026-12-02 16:30', action: '审批', act: true },
  { id: 'td-2', type: '产品审批', title: '安全生产标准化 3.1.0', sub: '考核模板调整 · 产研-周工', state: '待审批', at: '2026-12-01 10:20', action: '审批', act: true },
  { id: 'td-3', type: '租户开通', title: '西南物流集团', sub: '企业安全工作台 · 王客服', state: '待老板审批', at: '2026-12-03 09:10', action: '处理', act: true },
  { id: 'td-4', type: '租户开通', title: '永嘉县公交公司', sub: '安全生产标准化 · 王客服', state: '待老板审批', at: '2026-12-02 10:05', action: '处理', act: true },
  { id: 'td-5', type: '流程待办', title: '危化品运输许可复核', sub: '湖州危化品运输 · 安全科', state: '待处理', at: '2026-12-02 08:40', action: '打开', path: '/w/safety/risk' },
  { id: 'td-6', type: '流程待办', title: '二级维护计划审批', sub: '温州长运集团 · 车管科', state: '待处理', at: '2026-12-01 14:15', action: '打开', path: '/w/fleet/maint' },
  { id: 'td-7', type: '项目交付', title: '台州交通门户上线', sub: '现场地址未配置', state: '待处理', at: '2026-11-30 11:20', action: '处理', act: true },
]

export const inboxSent: InboxRow[] = [
  { id: 'sn-1', type: '产品审批', title: '车辆技术管理 2.0.1', sub: '维护周期字段扩展', state: '已通过', at: '2026-11-28 09:30', action: '查看' },
  { id: 'sn-2', type: '产品审批', title: '驾驶员培训管理 1.4.2', sub: '学时规则调整', state: '已通过', at: '2026-11-21 14:50', action: '查看' },
  { id: 'sn-3', type: '产品审批', title: '交通企业门户 1.1.0', sub: '门户内容改版', state: '已驳回', at: '2026-11-18 15:00', action: '查看' },
  { id: 'sn-4', type: '租户开通', title: '瑞安汽修连锁', sub: '车辆技术管理', state: '已通过', at: '2026-11-27 09:35', action: '查看' },
  { id: 'sn-5', type: '流程待办', title: '元旦值班安排发布', sub: '企业安全工作台', state: '已提交', at: '2026-11-20 15:10', action: '查看' },
]

export const inboxDone: InboxRow[] = [
  { id: 'dn-1', type: '产品审批', title: '车辆技术管理 2.0.1', sub: '已同意发布', state: '已处理', at: '2026-11-28 11:00', action: '查看' },
  { id: 'dn-2', type: '产品审批', title: '驾驶员培训管理 1.4.2', sub: '已同意发布', state: '已处理', at: '2026-11-22 09:15', action: '查看' },
  { id: 'dn-3', type: '产品审批', title: '交通企业门户 1.1.0', sub: '已驳回：内容合规', state: '已处理', at: '2026-11-19 10:30', action: '查看' },
  { id: 'dn-4', type: '租户开通', title: '乐清驾培中心', sub: '驾驶员培训管理', state: '已处理', at: '2026-11-27 10:10', action: '查看' },
]

export const inboxJoin: InboxRow[] = [
  { id: 'jn-1', type: '流程参与', title: '湖州危化品运输安全评估', sub: '安全科 · 我参与', state: '进行中', at: '2026-11-30 09:00', action: '打开', path: '/w/safety/overview' },
  { id: 'jn-2', type: '流程参与', title: '绍兴城乡公交线路调整', sub: '运营部 · 我参与', state: '进行中', at: '2026-11-25 14:30', action: '打开', path: '/w/workplace/vehicle' },
  { id: 'jn-3', type: '流程参与', title: '嘉兴检测中心资质复核', sub: '质量部 · 我参与', state: '已完成', at: '2026-11-15 10:20', action: '查看' },
]

/* ---------- 系统管理（账号体系，对齐业务端 SystemAccount 的四个页签） ---------- */

export type AccountRow = {
  id: string
  name: string
  code: string
  extra: string
  statusLabel: string
  statusOk: boolean
}

const acc = (id: string, name: string, code: string, extra: string, ok = true): AccountRow => ({
  id,
  name,
  code,
  extra,
  statusLabel: ok ? '启用' : '停用',
  statusOk: ok,
})

export const accountUsers: AccountRow[] = [
  acc('1001', '周敏', 'zhoumin', '部门 12 · 运营中心'),
  acc('1002', '李海', 'lihai', '部门 12 · 运营中心'),
  acc('1003', '王琳', 'wanglin', '部门 21 · 客户成功'),
  acc('1004', '陈教', 'chenjiao', '部门 21 · 客户成功'),
  acc('1005', '赵工', 'zhaogong', '部门 33 · 产研'),
  acc('1006', '孙主管', 'sunguan', '部门 33 · 产研'),
  acc('1007', '郑调度', 'zhengdiaodu', '部门 44 · 交付', false),
  acc('1008', '吴经理', 'wujingli', '部门 44 · 交付'),
  acc('1009', '许会计', 'xukuaiji', '部门 51 · 财务'),
  acc('1010', '何法务', 'hefawu', '部门 51 · 法务', false),
  acc('1011', '冯测试', 'fengtest', '部门 33 · 产研'),
  acc('1012', '蒋客服', 'jiangservice', '部门 21 · 客户成功'),
]

export const accountRoles: AccountRow[] = [
  acc('r-01', '平台超级管理员', 'platform-admin', '全部权限'),
  acc('r-02', '运营管理员', 'ops-admin', '产品 / 租户 / 项目'),
  acc('r-03', '产品经理', 'product-pm', '产品配置与提交审批'),
  acc('r-04', '审批人', 'approver', '产品发布与开通审批'),
  acc('r-05', '交付工程师', 'delivery', '项目交付与地址配置'),
  acc('r-06', '客服', 'service', '租户申请录入', false),
  acc('r-07', '只读审计', 'auditor', '只读'),
]

export const accountDepts: AccountRow[] = [
  acc('12', '运营中心', 'DEPT-12', '上级 总部'),
  acc('21', '客户成功部', 'DEPT-21', '上级 运营中心'),
  acc('33', '产研中心', 'DEPT-33', '上级 总部'),
  acc('44', '交付中心', 'DEPT-44', '上级 运营中心'),
  acc('51', '职能中心', 'DEPT-51', '上级 总部'),
  acc('62', '华东大区', 'DEPT-62', '上级 运营中心'),
  acc('63', '浙南分部', 'DEPT-63', '上级 华东大区', false),
]

export const accountPosts: AccountRow[] = [
  acc('p-01', '总经理', 'GM', '管理岗'),
  acc('p-02', '产品经理', 'PM', '专业岗'),
  acc('p-03', '交付工程师', 'DE', '专业岗'),
  acc('p-04', '客服专员', 'CS', '专业岗'),
  acc('p-05', '财务专员', 'FIN', '专业岗'),
  acc('p-06', '实施顾问', 'CONS', '专业岗', false),
]
