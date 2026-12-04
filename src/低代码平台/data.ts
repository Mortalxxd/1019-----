import type {
  AppDictionary,
  AppGovernance,
  AppRole,
  AppSettings,
  ComponentDef,
  FieldKind,
  LcApi,
  LcApp,
  LcField,
  LcFlow,
  LcInstance,
  LcModel,
  LcPage,
  ModelField,
  PageKind,
  PageSettings,
  PortalSettings,
} from './types'

let seq = 0

export function uid(prefix = 'id'): string {
  seq += 1
  return `${prefix}_${seq.toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

/** 组件库顺序与原型一致：页面操作（按钮）→ 基础组件 14 → 高级组件 8，末尾追加分组标题 / 分割线 / 说明文字 */
export const COMPONENT_LIBRARY: ComponentDef[] = [
  { kind: 'button', label: '按钮', group: '页面操作', icon: 'player-play' },

  { kind: 'text', label: '单行文本', group: '基础组件', icon: 'text' },
  { kind: 'textarea', label: '多行文本', group: '基础组件', icon: 'textarea' },
  { kind: 'number', label: '数值', group: '基础组件', icon: 'number' },
  { kind: 'radio', label: '单选', group: '基础组件', icon: 'radio' },
  { kind: 'checkbox', label: '复选', group: '基础组件', icon: 'checkbox' },
  { kind: 'select', label: '下拉单选', group: '基础组件', icon: 'select' },
  { kind: 'multiselect', label: '下拉复选', group: '基础组件', icon: 'list' },
  { kind: 'person', label: '人员', group: '基础组件', icon: 'person' },
  { kind: 'department', label: '部门', group: '基础组件', icon: 'building' },
  { kind: 'date', label: '日期', group: '基础组件', icon: 'calendar' },
  { kind: 'daterange', label: '日期区间', group: '基础组件', icon: 'calendar-event' },
  { kind: 'image', label: '图片', group: '基础组件', icon: 'photo' },
  { kind: 'upload', label: '附件', group: '基础组件', icon: 'upload' },
  { kind: 'rating', label: '评分', group: '基础组件', icon: 'star' },

  { kind: 'layout', label: '布局', group: '高级组件', icon: 'layout-grid' },
  { kind: 'list', label: '列表', group: '高级组件', icon: 'layout-list' },
  { kind: 'cascade', label: '级联选择', group: '高级组件', icon: 'branch' },
  { kind: 'location', label: '定位', group: '高级组件', icon: 'map-pin' },
  { kind: 'signature', label: '手写签名', group: '高级组件', icon: 'pencil' },
  { kind: 'richtext', label: '富文本', group: '高级组件', icon: 'rich' },
  { kind: 'seal', label: '电子签章', group: '高级组件', icon: 'certificate' },
  { kind: 'address', label: '地址', group: '高级组件', icon: 'address' },

  { kind: 'section', label: '分组标题', group: '高级组件', icon: 'heading' },
  { kind: 'divider', label: '分割线', group: '高级组件', icon: 'section' },
  { kind: 'description', label: '说明文字', group: '高级组件', icon: 'info' },
]

export const FIELD_GROUP_ORDER = ['页面操作', '基础组件', '高级组件'] as const

const FIELD_META: Record<FieldKind, { label: string; placeholder: string; options?: string[] }> = {
  text: { label: '单行文本', placeholder: '请输入单行文本' },
  textarea: { label: '多行文本', placeholder: '请输入多行文本' },
  number: { label: '数值', placeholder: '请输入数值' },
  radio: { label: '单选', placeholder: '', options: ['选项一', '选项二'] },
  checkbox: { label: '复选', placeholder: '', options: ['选项一', '选项二'] },
  select: { label: '下拉单选', placeholder: '请选择', options: ['选项一', '选项二', '选项三'] },
  multiselect: { label: '下拉复选', placeholder: '请选择（可多选）', options: ['选项一', '选项二', '选项三'] },
  person: { label: '人员', placeholder: '请选择人员' },
  department: { label: '部门', placeholder: '请选择部门' },
  date: { label: '日期', placeholder: '请选择日期' },
  daterange: { label: '日期区间', placeholder: '请选择起止日期' },
  image: { label: '图片', placeholder: '点击上传图片' },
  upload: { label: '附件', placeholder: '点击上传' },
  rating: { label: '评分', placeholder: '' },
  layout: { label: '布局', placeholder: '' },
  list: { label: '列表', placeholder: '' },
  cascade: { label: '级联选择', placeholder: '请选择' },
  location: { label: '定位', placeholder: '请选择位置' },
  signature: { label: '手写签名', placeholder: '' },
  richtext: { label: '富文本', placeholder: '请输入内容' },
  seal: { label: '电子签章', placeholder: '' },
  address: { label: '地址', placeholder: '请选择省 / 市 / 区' },
  section: { label: '分组标题', placeholder: '' },
  divider: { label: '分割线', placeholder: '' },
  description: { label: '说明文字', placeholder: '补充说明' },
}

const FULL_WIDTH_KINDS = new Set<FieldKind>([
  'textarea', 'multiselect', 'daterange', 'image', 'upload',
  'layout', 'list', 'signature', 'richtext', 'seal', 'address',
])

export function fieldKindLabel(kind: FieldKind): string {
  return COMPONENT_LIBRARY.find((item) => item.kind === kind)?.label ?? FIELD_META[kind].label
}

export function createField(kind: FieldKind, index = 1): LcField {
  const meta = FIELD_META[kind]
  const id = uid('field')
  return {
    id,
    kind,
    label: meta.label,
    key: `field_${kind}_${index}`,
    placeholder: meta.placeholder,
    required: false,
    span: FULL_WIDTH_KINDS.has(kind) ? 2 : 1,
    options: meta.options ? [...meta.options] : undefined,
    permission: '可编辑',
    boundField: `field_${kind}_${index}`,
  }
}

export function field(kind: FieldKind, label: string, overrides: Partial<LcField> = {}): LcField {
  const created = createField(kind)
  const key = overrides.key ?? created.key
  return {
    ...created,
    label,
    ...overrides,
    id: overrides.id ?? uid('field'),
    key,
    boundField: overrides.boundField ?? key,
  }
}

const DEFAULT_BUTTONS = [{ id: 'submit', label: '提交', variant: 'primary' as const }]

function defaultAccessGroups(): PageSettings['accessGroups'] {
  return [
    {
      id: 'group-submit',
      name: '业务提交人',
      mode: 'submit',
      roles: ['hrbp', 'leader', 'employee'],
      members: [],
      departments: [],
      scope: 'own',
      actions: ['submit'],
      fields: {},
    },
    {
      id: 'group-view',
      name: '本企业查看',
      mode: 'view',
      roles: ['app-admin', 'hrbp', 'leader', 'employee'],
      members: [],
      departments: [],
      scope: 'company',
      actions: ['view', 'edit', 'export', 'print'],
      fields: {},
    },
  ]
}

const DEFAULT_SETTINGS: PageSettings = {
  title: '',
  titleMode: 'custom',
  description: '',
  submitText: '提交',
  redirect: '提交后返回我的待办',
  redirectType: 'default',
  dataEntry: 'manual',
  hideNav: false,
  notifications: true,
  channel: 'site',
  print: false,
  buttons: DEFAULT_BUTTONS,
  accessGroups: defaultAccessGroups(),
}

function emptyFlow(name: string, version = '未发布'): LcFlow {
  return { name, version, nodes: [] }
}

function simpleFlow(name: string, role = '部门负责人'): LcFlow {
  return {
    name,
    version: '未发布',
    nodes: [
      { id: uid('node'), kind: 'start', name: '提交申请', role: '申请人' },
      { id: uid('node'), kind: 'approval', name: '负责人审批', role },
      { id: uid('node'), kind: 'end', name: '流程结束' },
    ],
  }
}

function page(
  id: string,
  name: string,
  kind: PageKind,
  group: string,
  status: '设计中' | '已发布',
  version: string,
  fields: LcField[] = [],
  settings: Partial<PageSettings> = {},
  modelId = '',
  flow: LcFlow = emptyFlow(`${name}流程`),
): LcPage {
  return {
    id,
    name,
    kind,
    group,
    status,
    version,
    pageVersion: version,
    flowVersion: kind === '流程' ? (status === '已发布' ? flow.version : '未发布') : '',
    modelId,
    fields,
    settings: { ...DEFAULT_SETTINGS, title: name, ...settings },
    flow,
    flowBindings: [],
  }
}

const onboardFields = (): LcField[] => [
  field('section', '申请人信息', { id: 'f_onboard_section', key: 'section_apply', span: 2 }),
  field('text', '真实姓名', { id: 'f_onboard_name', key: 'name', required: true }),
  field('text', '手机号', { id: 'f_onboard_mobile', key: 'mobile', required: true, placeholder: '请输入 11 位手机号' }),
  field('text', '身份证号码', { id: 'f_onboard_idcard', key: 'idcard', required: true, placeholder: '请输入身份证号' }),
  field('select', '拟任岗位', {
    id: 'f_onboard_job',
    key: 'job',
    required: true,
    options: ['驾驶员', '安全员', '调度员'],
  }),
  field('date', '预计入职日期', { id: 'f_onboard_start', key: 'start_date', required: true }),
  field('select', '所属部门', {
    id: 'f_onboard_department',
    key: 'department',
    required: true,
    options: ['客运一部', '客运二部', '安全管理部'],
  }),
  field('section', '材料上传', { id: 'f_onboard_material', key: 'section_material', span: 2 }),
  field('upload', '身份证正面', { id: 'f_onboard_front', key: 'id_front', required: true }),
  field('upload', '身份证反面', { id: 'f_onboard_back', key: 'id_back', required: true }),
  field('upload', '驾驶证', { id: 'f_onboard_license', key: 'license', required: true }),
  field('upload', '无犯罪证明', { id: 'f_onboard_criminal', key: 'criminal', required: true }),
  field('section', '补充信息', { id: 'f_onboard_more', key: 'section_more', span: 2 }),
  field('textarea', '补充说明', { id: 'f_onboard_note', key: 'note', span: 2 }),
]

const jobFields = (): LcField[] => [
  field('text', '人员姓名', { id: 'f_job_name', key: 'name', required: true }),
  field('text', '原岗位', { id: 'f_job_old', key: 'old_job', required: true }),
  field('select', '调整岗位', { id: 'f_job_new', key: 'new_job', required: true, options: ['驾驶员', '安全员', '调度员'] }),
  field('date', '生效日期', { id: 'f_job_effective', key: 'effective', required: true }),
  field('textarea', '调整原因', { id: 'f_job_reason', key: 'reason', span: 2, required: true }),
]

const exitFields = (): LcField[] => [
  field('text', '人员姓名', { id: 'f_exit_name', key: 'name', required: true }),
  field('text', '所在部门', { id: 'f_exit_department', key: 'department', required: true }),
  field('date', '拟离职日期', { id: 'f_exit_date', key: 'date', required: true }),
  field('textarea', '离职原因', { id: 'f_exit_reason', key: 'reason', span: 2, required: true }),
]

const vehicleFields = (): LcField[] => [
  field('text', '车牌号', { id: 'f_vehicle_plate', key: 'plate', required: true }),
  field('select', '检查类型', { id: 'f_vehicle_type', key: 'type', required: true, options: ['出车前', '行车中', '收车后'] }),
  field('number', '行驶里程（km）', { id: 'f_vehicle_mileage', key: 'mileage' }),
  field('checkbox', '检查项', {
    id: 'f_vehicle_items',
    key: 'items',
    span: 2,
    options: ['制动系统', '转向系统', '灯光信号', '轮胎状态', '消防器材'],
  }),
  field('upload', '现场照片', { id: 'f_vehicle_photo', key: 'photo', span: 2 }),
  field('textarea', '异常说明', { id: 'f_vehicle_note', key: 'note', span: 2 }),
]

const assetFields = (): LcField[] => [
  field('text', '资产名称', { id: 'f_asset_name', key: 'name', required: true }),
  field('select', '资产分类', { id: 'f_asset_category', key: 'category', required: true, options: ['办公设备', '运输设备', '信息化设备'] }),
  field('date', '购入日期', { id: 'f_asset_date', key: 'buy_date' }),
  field('number', '资产原值（元）', { id: 'f_asset_value', key: 'value' }),
  field('person', '使用人', { id: 'f_asset_user', key: 'user' }),
  field('textarea', '备注', { id: 'f_asset_note', key: 'note', span: 2 }),
]

const logFields = (): LcField[] => [
  field('date', '日志日期', { id: 'f_log_date', key: 'date', required: true }),
  field('select', '班次', { id: 'f_log_shift', key: 'shift', required: true, options: ['早班', '中班', '晚班'] }),
  field('textarea', '今日工作', { id: 'f_log_work', key: 'work', span: 2, required: true }),
  field('textarea', '现场问题', { id: 'f_log_issue', key: 'issue', span: 2 }),
  field('upload', '现场照片', { id: 'f_log_photo', key: 'photo', span: 2 }),
]

function modelFieldFromPage(source: LcField, index: number): ModelField {
  const typeMap: Partial<Record<FieldKind, string>> = {
    text: '文本',
    textarea: '多行文本',
    number: '数字',
    select: '下拉选择',
    multiselect: '多选',
    radio: '单选',
    checkbox: '多选',
    date: '日期',
    daterange: '日期',
    person: '人员',
    department: '人员',
    upload: '附件',
    image: '附件',
    rating: '数字',
    list: '明细',
    cascade: '下拉选择',
    address: '下拉选择',
    location: '下拉选择',
    richtext: '多行文本',
  }
  return {
    id: `mf_${source.id}`,
    key: source.boundField ?? source.key,
    label: source.label,
    type: typeMap[source.kind] ?? '文本',
    required: Boolean(source.required),
    locked: index === 0,
  }
}

function model(
  id: string,
  name: string,
  table: string,
  description: string,
  fields: ModelField[],
  records: Array<Record<string, string>> = [],
  refs: string[] = [],
): LcModel {
  return {
    id,
    name,
    table,
    description,
    source: 'owned',
    titleField: fields[1]?.key ?? fields[0]?.key ?? 'id',
    fields: [{ id: `${id}_id`, key: 'id', label: '记录ID', type: '文本', required: true, locked: true }, ...fields],
    records: records.map((row, index) => ({ id: row.id || `${id.toUpperCase()}-${index + 1}`, tenantId: row.tenantId ?? 'qinghe', ...row })),
    refs,
    updated: '2026-10-27',
  }
}

function api(
  id: string,
  key: string,
  name: string,
  group: string,
  method: LcApi['method'],
  path: string,
  description: string,
  input: string,
  output: string,
  refs: string[] = [],
  timeout = 15,
  type: LcApi['type'] = '自定义API',
): LcApi {
  return {
    id,
    key,
    name,
    type,
    group,
    method,
    path,
    description,
    status: '已启用',
    enabled: true,
    input,
    output,
    refs,
    timeout,
    updated: '2026-10-27 09:20',
  }
}

const HR_ROLES: AppRole[] = [
  { id: 'app-admin', name: '应用管理员', description: '管理应用配置、版本与授权', kind: '管理角色' },
  { id: 'hrbp', name: 'HRBP', description: '发起入职、核对材料、维护人员档案', kind: '业务角色' },
  { id: 'leader', name: '部门负责人', description: '处理本部门会签与人员事项', kind: '业务角色' },
  { id: 'employee', name: '员工', description: '办理本人入职、查询个人信息和发起离职', kind: '业务角色' },
]

const HR_DICTIONARIES: AppDictionary[] = [
  {
    id: 'position',
    name: '人员岗位',
    code: 'personnel_position',
    items: [
      { value: 'driver', label: '驾驶员', enabled: true },
      { value: 'safety', label: '安全员', enabled: true },
      { value: 'dispatch', label: '调度员', enabled: true },
    ],
  },
  {
    id: 'employment',
    name: '任职状态',
    code: 'employment_status',
    items: [
      { value: 'pending', label: '待入职', enabled: true },
      { value: 'active', label: '在职', enabled: true },
      { value: 'left', label: '离职', enabled: true },
    ],
  },
]

function permissionsFor(roles: AppRole[]) {
  const functional: Record<string, string[]> = {}
  for (const role of roles) {
    functional[role.id] = role.id === 'app-admin'
      ? ['page.manage', 'page.form', 'page.workflow', 'model.manage', 'api.manage', 'portal.manage', 'setting.basic', 'setting.role', 'setting.dictionary', 'setting.permission', 'release.view', 'release.create', 'release.publish']
      : ['page.form', 'model.data']
  }
  return {
    functional,
    defaults: {},
    resources: {} as Record<string, { read: string[]; write: string[]; delete: string[] }>,
  }
}

function settingsFor(app: LcApp, roles: AppRole[], dictionaries: AppDictionary[] = []): AppSettings {
  return {
    basic: {
      name: app.name,
      description: app.description,
      breadcrumbs: true,
      target: 'new',
      logging: true,
      analytics: false,
      logo: '',
    },
    roles,
    dictionaries,
    permissions: permissionsFor(roles),
  }
}

function freezeReleases(app: LcApp) {
  const snapshot = JSON.parse(JSON.stringify({
    pages: app.pages,
    models: app.models.map((model) => ({ ...model, records: [] })),
    apis: app.apis,
    portal: app.portal,
    settings: app.settings,
  }))
  for (const release of app.releases) release.snapshot = snapshot
}

function governanceFor(): AppGovernance {
  return {
    admins: ['lin', 'release'],
    bindings: {
      qinghe: { lin: [], release: [], hrbp: ['hrbp'], employee: ['employee'], leader: ['leader'] },
      yunlan: { lin: [], release: [], hrbp: ['hrbp'], employee: ['employee'] },
    },
  }
}

function portalFor(app: Pick<LcApp, 'name' | 'description' | 'pages' | 'settings'>): PortalSettings {
  const contentPages = app.pages.filter((item) => item.kind !== '系统')
  const home = contentPages[0] ?? app.pages[0]
  return {
    title: `${app.name}服务中心`,
    name: `${app.name}门户`,
    subtitle: app.description,
    notice: '',
    layout: 'side',
    homePageId: home?.id ?? '',
    roles: ['employee', 'hrbp', 'leader'],
    showIcons: true,
    learnerAccess: { enabled: false, roleId: '', homePageId: '', statement: '' },
    menuItems: contentPages.map((item) => ({
      id: uid('menu'),
      pageId: item.id,
      label: item.name,
      parentId: '',
      roles: [],
      icon: '▤',
      kind: 'page',
    })),
  }
}

const onboardFlow = (): LcFlow => ({
  name: '人员入职审批流程',
  version: 'V3',
  nodes: [
    { id: 'start', kind: 'start', name: 'HR 发起入职', role: 'HRBP', description: '预登记姓名、手机号、身份证；生成邀请链接' },
    { id: 'identity', kind: 'service', name: '身份一致性确认', apiId: 'api_identity', description: '仅验证一致性，不等同权威实名' },
    { id: 'material', kind: 'execute', name: '人员填写与提交材料', role: '受邀人员', description: '免系统账号填写，支持手机与PC' },
    { id: 'review', kind: 'approval', name: 'HRBP 材料审核', role: 'HRBP', description: '核对四类材料与基本信息' },
    { id: 'account', kind: 'service', name: '开通本企业资格', apiId: 'api_account', description: '已有账号复用，不重置原密码' },
    { id: 'sms', kind: 'message', name: '发送账号通知', apiId: 'api_sms', description: '新账号发送初始密码；已有账号发送加入通知' },
    { id: 'login', kind: 'wait', name: '等待目标企业首次登录', description: '本次开通后初始密码认证成功即可满足条件' },
    { id: 'end', kind: 'end', name: '入职完成' },
  ],
})

const jobFlow = (): LcFlow => ({
  name: '岗位调整流程',
  version: 'V2',
  nodes: [
    { id: 'start', kind: 'start', name: '提交岗位调整', role: 'HRBP' },
    { id: 'leader', kind: 'approval', name: '部门负责人确认', role: 'leader' },
    { id: 'hr', kind: 'execute', name: 'HR 更新岗位信息', role: 'HRBP', description: '确认生效日期，维护本企业任职记录' },
    { id: 'end', kind: 'end', name: '调整完成' },
  ],
})

const exitFlow = (): LcFlow => ({
  name: '人员离职会签流程',
  version: 'V2',
  nodes: [
    { id: 's', kind: 'start', name: '提交离职申请', role: 'HRBP' },
    {
      id: 'approve',
      kind: 'parallel',
      name: '必经部门全部会签',
      role: '部门负责人',
      description: '可配置必经部门，全部通过才继续',
      branches: ['所属部门', '人力资源部', '财务部'].map((name) => ({
        id: uid('branch'),
        name,
        condition: '',
        nodes: [{ id: uid('node'), kind: 'approval', name: `${name}会签`, role: name === '所属部门' ? 'leader' : 'hrbp' }],
      })),
    },
    { id: 'freeze', kind: 'service', name: '冻结本企业资格', apiId: 'offboard', description: '只冻结离职企业资格，其他企业不受影响' },
    { id: 'e', kind: 'end', name: '离职完成' },
  ],
})

function hrPages(): LcPage[] {
  const onboard = page(
    'onboard',
    '人员入职申请',
    '流程',
    '入职管理',
    '已发布',
    'V2',
    onboardFields(),
    {
      description: '用于收集入职人员基础资料、证件与岗位信息。',
      submitText: '提交申请',
      redirect: '提交后返回我的待办',
    },
    'model_onboarding',
    onboardFlow(),
  )
  const job = page('job', '岗位调整申请', '流程', '人员管理', '已发布', 'V2', jobFields(), { submitText: '提交调整' }, 'model_job', jobFlow())
  const exit = page('exit', '人员离职申请', '流程', '离职管理', '已发布', 'V2', exitFields(), { submitText: '提交离职' }, 'model_exit', exitFlow())
  const onboardList = page('onboard-list', '入职申请管理', '列表', '入职管理', '已发布', 'V2', [], {}, 'model_onboarding')
  onboardList.sourcePageId = 'onboard'
  onboardList.columns = ['name', 'mobile', 'department', 'job', 'status']
  const staffPage = page('staff', '人员台账', '列表', '人员管理', '已发布', 'V1.3.0', [], {}, 'model_staff')
  staffPage.columns = ['name', 'mobile', 'department', 'position', 'status']
  const exitList = page('exit-list', '离职申请管理', '列表', '离职管理', '已发布', 'V2', [], {}, 'model_exit')
  exitList.sourcePageId = 'exit'
  exitList.columns = ['name', 'department', 'date', 'reason', 'status']
  return [
    page('todo', '我的待办', '系统', '工作台', '已发布', 'V1.3.0'),
    page('done', '我的已办', '系统', '工作台', '已发布', 'V1.3.0'),
    page('started', '我发起的', '系统', '工作台', '已发布', 'V1.3.0'),
    page('cc', '抄送我的', '系统', '工作台', '已发布', 'V1.3.0'),
    page('home', '工作台首页', '看板', '工作台', '已发布', 'V1.3.0', [], { description: '今天，从这里开始。' }),
    onboard,
    onboardList,
    staffPage,
    job,
    exit,
    exitList,
  ]
}

function makeHrApp(): LcApp {
  const pages = hrPages()
  const models: LcModel[] = [
    model(
      'model_staff',
      '企业人员',
      'hr_personnel',
      '本企业任职关系与人员基本信息',
      [
        { id: 'mf_staff_name', key: 'name', label: '姓名', type: '文本', required: true },
        { id: 'mf_staff_mobile', key: 'mobile', label: '手机号', type: '文本', required: true },
        { id: 'mf_staff_department', key: 'department', label: '所属部门', type: '文本', required: true },
        { id: 'mf_staff_position', key: 'position', label: '岗位', type: '文本', required: true },
        { id: 'mf_staff_status', key: 'status', label: '人员状态', type: '文本', required: true },
      ],
      [
        { id: 'P-1001', name: '陈示例', mobile: '13800000001', department: '客运一部', position: '驾驶员', status: '在职' },
        { id: 'P-1002', name: '李示例', mobile: '13800000002', department: '安全管理部', position: '安全员', status: '在职' },
        { id: 'P-1003', name: '王示例', mobile: '13800000003', department: '客运二部', position: '驾驶员', status: '待入职' },
      ],
      ['人员台账', '入职申请'],
    ),
    model(
      'model_onboarding',
      '入职申请',
      'hr_onboarding',
      '登记、材料收集与入职流程的业务记录',
      onboardFields()
        .filter((item) => !['section', 'divider', 'description', 'layout'].includes(item.kind))
        .map((item, index) => modelFieldFromPage(item, index + 1)),
      [
        { id: 'ON-1001', name: '王示例', mobile: '13800000003', department: '客运二部', job: '驾驶员', status: '待补充材料' },
        { id: 'ON-1002', name: '韩一凡', mobile: '13800000000', department: '客运一部', job: '驾驶员', status: '运行中' },
      ],
      ['人员入职申请', '入职申请管理'],
    ),
    model(
      'model_job',
      '岗位变更',
      'hr_position_change',
      '人员岗位调整记录',
      jobFields().map((item, index) => modelFieldFromPage(item, index + 1)),
      [],
      ['岗位调整申请'],
    ),
    model(
      'model_exit',
      '离职申请',
      'hr_departure',
      '按企业必经部门会签的离职业务',
      exitFields().map((item, index) => modelFieldFromPage(item, index + 1)),
      [{ id: 'hr-1003', name: '周亦宁', department: '客运二部', date: '2026-11-01', reason: '个人原因', status: '会签中' }],
      ['人员离职申请', '离职申请管理'],
    ),
  ]

  const apis: LcApi[] = [
    api('api_sms', 'send_onboarding_sms', '发送入职通知短信', '入职服务', 'POST', '/hr/onboarding/notification', '向预登记手机号发送入职办理通知', '{ "applicationId": "ON-1001", "mobile": "13800000003" }', '{ "receiptId": "DEMO-SMS-001", "status": "accepted" }', ['入职流程 / 发送通知']),
    api('api_account', 'provision_membership', '开通企业使用资格', '账号与资格', 'POST', '/iam/memberships/provision', '已有账号复用，仅开通目标企业资格', '{ "enterpriseId": "qinghe", "applicationId": "ON-1001" }', '{ "membershipId": "DEMO-M-001", "status": "enabled" }', ['入职流程 / 开通资格'], 30),
    api('api_training', 'query_training_result', '查询岗前培训结果', '第三方结果', 'GET', '/training/results', '取得培训结果，供节点条件判断', '{ "applicationId": "ON-1001" }', '{ "trainingResult": "passed", "source": "本地演示样例" }', ['入职流程 / 岗前培训']),
    api('offboard', 'offboarding_service', '离职资格处理编排', '账号与资格', 'POST', '/hr/departure/complete', '会签完成后冻结本企业资格并更新人员关系', '{ "departureId": "LEAVE-DEMO-001" }', '{ "membershipStatus": "frozen", "personnelStatus": "departed" }', ['离职流程 / 资格冻结'], 30, '服务编排API'),
    api('api_identity', 'verify_invitation_identity', '预登记与短信一致性核验', '入职服务', 'POST', '/hr/invitations/verify', '比对HR预登记的姓名、手机号和身份证，并校验短信验证码；仅证明一致性', '{ "invitationId": "DEMO-INV-001", "smsCode": "DEMO" }', '{ "matched": true, "smsVerified": true }'),
  ]

  const app: LcApp = {
    id: 'hr',
    name: '运输企业人事管理',
    description: '串联入职邀请、材料审核、人员档案、岗位调整与离职办理。',
    category: '人事管理',
    source: '自主搭建',
    status: '已发布',
    icon: 'person',
    version: 'V1.3.0',
    owner: '林悦',
    updated: '2026-10-27',
    revision: 1,
    pages,
    models,
    apis,
    releases: [
      {
        id: 'deploy_hr_prod',
        version: 'V1.3.0',
        env: '生产环境',
        status: '已发布',
        time: '2026-10-27 14:20',
        note: '新增岗位调整与离职办理',
        tenantId: 'qinghe',
        tenantName: '青禾运输（示例）',
        active: true,
        author: '林悦',
        testAccepted: { by: '林悦', at: '2026-10-27 13:40', notes: '试填、审批与权限检查通过' },
      },
      {
        id: 'deploy_hr_test',
        version: '1.3.1',
        env: '测试环境',
        status: '已发布',
        time: '2026-10-26 18:05',
        note: '入职材料字段权限调整',
        tenantId: 'qinghe',
        tenantName: '青禾运输（示例）',
        active: true,
        author: '林悦',
        testAccepted: { by: '林悦', at: '2026-10-26 18:30', notes: '测试确认通过' },
      },
      {
        id: 'deploy_hr_old',
        version: 'V1.2.0',
        env: '生产环境',
        status: '已回滚',
        time: '2026-10-12 10:30',
        note: '回滚原因：部门选择项遗漏',
        tenantId: 'qinghe',
        tenantName: '青禾运输（示例）',
        active: false,
        author: '林悦',
      },
    ],
    releaseRequests: [],
    instances: [
      { id: 'i_a', enterpriseId: 'qinghe', enterprise: '青禾运输（示例）', name: '青禾人事', version: 'V1.3.0', state: '可用', deploymentId: 'deploy_hr_prod', source: '自行创建', binding: 'HRBP → 人力资源部', resourceScope: '本企业获权数据', extra: '入职需提交培训结果' },
      { id: 'i_b', enterpriseId: 'yunlan', enterprise: '云岚景区（示例）', name: '云岚景区人事', version: 'V1.2.0', state: '待配置', source: '自行创建', extra: '入职需培训与心理测评结果' },
      { id: 'i_c', enterpriseId: 'anshan', enterprise: '远山客运（示例）', name: '远山客运人事', version: 'V1.3.0', state: '待配置', source: '自行创建', extra: '等待HRBP角色绑定' },
    ],
    portal: {
      title: '运输企业人事服务中心',
      name: '运输企业人事门户',
      subtitle: '入职、档案、岗位与离职一站式办理',
      notice: '10 月起入职材料统一使用新版模板，请各部门及时更新。',
      layout: 'side',
      homePageId: 'home',
      roles: ['employee', 'hrbp', 'leader'],
      showIcons: true,
      learnerAccess: { enabled: false, roleId: '', homePageId: '', statement: '' },
      menuItems: [
        { id: 'menu-workbench', pageId: '', label: '工作台', parentId: '', roles: [], icon: '▸', kind: 'directory' },
        { id: 'menu-todo', pageId: 'todo', label: '我的待办', parentId: 'menu-workbench', roles: [], icon: '▤', kind: 'page' },
        { id: 'menu-home', pageId: 'home', label: '工作台首页', parentId: 'menu-workbench', roles: [], icon: '◈', kind: 'page' },
        { id: 'menu-onboard', pageId: 'onboard', label: '人员入职申请', parentId: '', roles: [], icon: '▤', kind: 'page' },
        { id: 'menu-onboard-list', pageId: 'onboard-list', label: '入职申请管理', parentId: '', roles: [], icon: '▤', kind: 'page' },
        { id: 'menu-staff', pageId: 'staff', label: '人员台账', parentId: '', roles: [], icon: '▤', kind: 'page' },
        { id: 'menu-job', pageId: 'job', label: '岗位调整申请', parentId: '', roles: [], icon: '▤', kind: 'page' },
        { id: 'menu-exit', pageId: 'exit', label: '人员离职申请', parentId: '', roles: [], icon: '▤', kind: 'page' },
        { id: 'menu-exit-list', pageId: 'exit-list', label: '离职申请管理', parentId: '', roles: [], icon: '▤', kind: 'page' },
      ],
    },
    settings: {} as AppSettings,
    governance: governanceFor(),
    flowRecords: [
      { id: 'hr-1001', name: '韩一凡 · 入职申请', flow: '人员入职', status: '运行中', node: 'HRBP 材料审核', handler: '林悦', pageId: 'onboard', recordId: 'ON-1002', updated: '2026-11-02 10:20' },
      { id: 'hr-1002', name: '沈若安 · 入职申请', flow: '人员入职', status: '运行中', node: '等待目标企业首次登录', handler: '沈若安', pageId: 'onboard', updated: '2026-11-01 16:10' },
      { id: 'hr-1003', name: '周亦宁 · 离职申请', flow: '人员离职', status: '会签中', node: '部门会签 2/3', handler: '财务负责人', pageId: 'exit', recordId: 'hr-1003', updated: '2026-11-01 09:00' },
      { id: 'hr-1004', name: '许承泽 · 入职申请', flow: '人员入职', status: '成功结束', node: '入职完成', handler: '—', pageId: 'onboard', updated: '2026-10-30 15:40' },
    ],
  }
  app.settings = settingsFor(app, HR_ROLES, HR_DICTIONARIES)
  app.settings.permissions.resources = {
    'pages:onboard': { read: ['app-admin', 'hrbp', 'leader', 'employee'], write: ['app-admin'], delete: ['app-admin'] },
  }
  freezeReleases(app)
  return app
}

function makeSimpleApp(
  id: string,
  name: string,
  description: string,
  category: string,
  icon: string,
  status: '已发布' | '设计中',
  version: string,
  pageName: string,
  fields: LcField[],
  instances: LcInstance[] = [],
): LcApp {
  const modelId = `model_${id}`
  const form = page(`${id}-form`, pageName, '流程', '业务办理', status, status === '已发布' ? 'V1.0.0' : '未发布', fields, { submitText: '提交' }, modelId, simpleFlow(`${pageName}流程`))
  const list = page(`${id}-list`, `${pageName}管理`, '列表', '业务办理', status, status === '已发布' ? 'V1.0.0' : '未发布', [], {}, modelId)
  list.sourcePageId = form.id
  list.columns = fields
    .filter((item) => !['section', 'divider', 'description', 'layout', 'list', 'upload', 'image', 'signature', 'seal', 'textarea', 'richtext'].includes(item.kind))
    .map((item) => item.boundField ?? item.key)
    .slice(0, 5)
  const home = page(`${id}-home`, '应用首页', '看板', '工作台', status, status === '已发布' ? 'V1.0.0' : '未发布')
  const app: LcApp = {
    id,
    name,
    description,
    category,
    source: id === 'asset' ? '应用市场' : '自主搭建',
    status,
    icon,
    version,
    owner: '林悦',
    updated: '2026-10-26',
    revision: 1,
    pages: [home, form, list],
    models: [model(modelId, `${pageName}数据`, `biz_${id}`, '应用内业务记录', fields.map((item, index) => modelFieldFromPage(item, index + 1)), [], [form.name, list.name])],
    apis: [],
    releases: status === '已发布'
      ? [{ id: `deploy_${id}_prod`, version, env: '生产环境', status: '已发布', time: '2026-10-26 09:10', note: '首个正式版本', tenantId: 'qinghe', tenantName: '青禾运输（示例）', active: true, author: '林悦', testAccepted: { by: '林悦', at: '2026-10-26 08:30', notes: '测试通过' } }]
      : [],
    releaseRequests: [],
    instances,
    portal: {} as PortalSettings,
    settings: {} as AppSettings,
    governance: governanceFor(),
    flowRecords: [],
  }
  app.settings = settingsFor(app, [{ id: 'app-admin', name: '应用管理员', description: '管理应用配置、版本与授权', kind: '管理角色' }, ...HR_ROLES.slice(1)])
  app.portal = portalFor(app)
  freezeReleases(app)
  return app
}

export const STAFF = [
  { id: 'lin', name: '林悦', title: '产研管理员', role: '应用管理员', system: false, tenants: ['qinghe', 'yunlan'], departmentId: 'hr' },
  { id: 'release', name: '孙岚', title: '应用管理员', role: '应用管理员', system: false, tenants: ['qinghe', 'yunlan'], departmentId: 'platform' },
  { id: 'system', name: '周宁', title: '系统管理员', role: '系统管理员', system: true, tenants: ['qinghe', 'yunlan'], departmentId: 'platform' },
  { id: 'hrbp', name: '陈敏', title: 'HRBP', role: '业务角色', system: false, tenants: ['qinghe', 'yunlan'], departmentId: 'hr' },
  { id: 'employee', name: '韩一凡', title: '员工', role: '业务角色', system: false, tenants: ['qinghe', 'yunlan'], departmentId: 'transport' },
  { id: 'leader', name: '刘川', title: '部门负责人', role: '业务角色', system: false, tenants: ['qinghe'], departmentId: 'transport' },
]

export const TENANTS = [
  { id: 'qinghe', name: '青禾运输（示例）' },
  { id: 'yunlan', name: '云岚景区（示例）' },
  { id: 'anshan', name: '远山客运（示例）' },
]

export const SEED_APPS: LcApp[] = [
  makeHrApp(),
  makeSimpleApp(
    'vehicle',
    '车辆三检管理',
    '检查记录、问题跟进和车辆档案集中管理。',
    '车辆管理',
    'truck',
    '已发布',
    'V1.0.0',
    '车辆检查记录',
    vehicleFields(),
    [{ id: 'iv', enterpriseId: 'qinghe', enterprise: '青禾运输（示例）', name: '青禾车辆三检', version: 'V1.0.0', state: '可用', deploymentId: 'deploy_vehicle_prod', source: '自行创建', binding: '车辆管理员', resourceScope: '本企业获权数据' }],
  ),
  makeSimpleApp('asset', '企业资产管理', '从资产领用到归还，沉淀可追溯的业务记录。', '协同办公', 'layers', '设计中', '', '资产领用申请', assetFields()),
  makeSimpleApp('log', '班组工作日志', '记录每日工作与现场事项，支持部门协作。', '协同办公', 'file', '设计中', '', '日常工作记录', logFields()),
]

export interface MarketItem {
  id: string
  name: string
  description: string
  category: string
  icon: string
  publisher: string
  version: string
  installs: number
  pages: number
  rating: number
}

export const MARKET_ITEMS: MarketItem[] = [
  { id: 'm_safety', name: '安全生产台账', description: '安全检查、隐患整改与责任落实全过程留痕。', category: '安全管理', icon: 'warning', publisher: '交通帮官方', version: 'V2.1.0', installs: 1286, pages: 8, rating: 4.9 },
  { id: 'm_dispatch', name: '车辆调度中心', description: '排班、派车、回场登记与里程统计一体化。', category: '车辆管理', icon: 'branch', publisher: '交通帮官方', version: 'V1.8.2', installs: 964, pages: 6, rating: 4.8 },
  { id: 'm_training', name: '安全培训报名', description: '培训计划发布、报名审核与学时归档。', category: '人事管理', icon: 'person', publisher: '安驾融合', version: 'V1.5.0', installs: 732, pages: 5, rating: 4.7 },
  { id: 'm_contract', name: '合同履约管理', description: '合同台账、到期提醒与履约评价。', category: '协同办公', icon: 'description', publisher: '交通帮官方', version: 'V1.2.4', installs: 618, pages: 7, rating: 4.6 },
  { id: 'm_expense', name: '费用报销', description: '差旅、油费与日常费用在线审批。', category: '财务管理', icon: 'formula', publisher: '伙伴应用', version: 'V3.0.1', installs: 1502, pages: 9, rating: 4.9 },
  { id: 'm_inspect', name: '设备巡检', description: '巡检计划、扫码打卡与异常工单。', category: '安全管理', icon: 'condition', publisher: '伙伴应用', version: 'V1.1.0', installs: 407, pages: 4, rating: 4.5 },
  { id: 'm_archive', name: '档案借阅', description: '人事档案借阅申请与归还提醒。', category: '人事管理', icon: 'file', publisher: '交通帮官方', version: 'V1.0.6', installs: 288, pages: 4, rating: 4.6 },
  { id: 'm_dashboard', name: '运营数据看板', description: '经营指标、车辆效率与人员结构可视化。', category: '数据分析', icon: 'grid', publisher: '交通帮官方', version: 'V2.3.0', installs: 1105, pages: 3, rating: 4.8 },
]

export const MARKET_CATEGORIES = ['全部', '安全管理', '车辆管理', '人事管理', '协同办公', '财务管理', '数据分析']

export const PAGE_KIND_OPTIONS: PageKind[] = ['表单', '列表', '看板', '流程', '系统']

export const PAGE_GROUP_OPTIONS = ['工作台', '入职管理', '人员管理', '离职管理', '业务办理']

export function createPage(name: string, kind: PageKind, group = '业务办理', modelId = ''): LcPage {
  const id = uid('page')
  return page(id, name, kind, group, '设计中', '未发布', [], {}, modelId, kind === '流程' ? simpleFlow(`${name}流程`) : emptyFlow(`${name}流程`))
}

export function createBlankApp(name: string, description: string): LcApp {
  const app: LcApp = {
    id: uid('app'),
    name,
    description: description || '空白应用，等待创建页面与数据模型。',
    category: '业务应用',
    source: '自主搭建',
    status: '设计中',
    icon: 'grid',
    version: '',
    owner: '林悦',
    updated: '2026-11-02',
    revision: 1,
    pages: [],
    models: [],
    apis: [],
    releases: [],
    releaseRequests: [],
    instances: [],
    portal: {} as PortalSettings,
    settings: {} as AppSettings,
    governance: governanceFor(),
    flowRecords: [],
  }
  app.settings = settingsFor(app, [{ id: 'app-admin', name: '应用管理员', description: '管理应用配置、版本与授权', kind: '管理角色' }, ...HR_ROLES.slice(1)])
  app.portal = portalFor(app)
  freezeReleases(app)
  return app
}

export function createApp(name: string, description: string, mode: 'blank' | 'flow' | 'excel' = 'blank'): LcApp {
  const app = createBlankApp(name, description)
  if (mode === 'blank') return app

  const fields = mode === 'excel'
    ? [
        field('text', '姓名', { key: 'name', required: true }),
        field('text', '所属部门', { key: 'department', required: true }),
        field('date', '入职日期', { key: 'join_date' }),
        field('text', '工号', { key: 'staff_no' }),
      ]
    : [
        field('text', '事项名称', { id: 'f_title', key: 'title', required: true }),
        field('textarea', '事项说明', { id: 'f_description', key: 'description', span: 2 }),
      ]
  const pageName = mode === 'excel' ? '信息登记' : '流程申请'
  const form = page(
    uid('page'),
    pageName,
    mode === 'flow' ? '流程' : '表单',
    '业务办理',
    '设计中',
    '未发布',
    fields,
    { submitText: '提交' },
    `${app.id}_model`,
    mode === 'flow'
      ? {
          name: `${pageName}流程`,
          version: '未发布',
          nodes: [
            { id: uid('node'), kind: 'start', name: '提交申请' },
            { id: uid('node'), kind: 'approval', name: '负责人审批', role: '' },
            { id: uid('node'), kind: 'end', name: '流程结束' },
          ],
        }
      : emptyFlow(`${pageName}流程`),
  )
  const records = mode === 'excel' ? [form] : [form, page(uid('page'), '数据管理', '列表', '业务办理', '设计中', '未发布', [], {}, `${app.id}_model`)]
  app.pages = records
  app.models = [
    model(
      `${app.id}_model`,
      '业务记录',
      `biz_${app.id.replace(/[^A-Za-z0-9_]/g, '_')}`,
      '应用内业务记录',
      fields.map((item, index) => modelFieldFromPage(item, index + 1)),
      [],
      records.map((item) => item.name),
    ),
  ]
  app.portal = portalFor(app)
  return app
}

export function createAppFromMarket(item: MarketItem): LcApp {
  const app = createBlankApp(item.name, item.description)
  app.category = item.category
  app.source = '应用市场'
  app.icon = item.icon
  app.pages = [
    page(uid('page'), '应用首页', '看板', '工作台', '设计中', '未发布', [], { description: item.description }),
    page(uid('page'), '业务填报', '流程', '业务办理', '设计中', '未发布', [
      field('text', '事项名称', { id: 'f_market_title', key: 'title', required: true }),
      field('textarea', '事项说明', { id: 'f_market_desc', key: 'description', span: 2 }),
    ], { submitText: '提交' }, `${app.id}_model`, simpleFlow('业务审批流程')),
    page(uid('page'), '业务台账', '列表', '业务办理', '设计中', '未发布', [], {}, `${app.id}_model`),
  ]
  app.pages[2].sourcePageId = app.pages[1].id
  app.models = [
    model(`${app.id}_model`, '业务记录', `biz_${app.id}`, '应用市场模板业务记录', [
      { id: 'mf_title', key: 'title', label: '事项名称', type: '文本', required: true },
      { id: 'mf_description', key: 'description', label: '事项说明', type: '多行文本', required: false },
    ], [], ['业务填报', '业务台账']),
  ]
  app.portal = portalFor(app)
  return app
}
