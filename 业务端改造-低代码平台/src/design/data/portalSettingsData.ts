/**
 * 05-应用配置 · 门户管理 + 应用设置的数据种子与类型。
 *
 * 口径取自原型 `资源/workspace-panels.js` 的 `window.PortalPanel` 与
 * `资源/portal-settings.js` 的 `window.SettingsPanel`：
 * - 门户：基本设置（名称 / 布局 / 首页 / 图标 / 角色）、菜单编排、带身份的预览；
 * - 设置：基本信息 / 国际化 / 组件 / 角色 / 数据字典五个分区。
 * 角色、字典、组件清单都来自「运输企业人事管理」应用的真实草稿。
 */

/* ---------------------------------------------------------------- 门户 */

export type PortalLayout = 'side' | 'top' | 'header' | 'direct'

export const PORTAL_LAYOUTS: { key: PortalLayout; label: string }[] = [
  { key: 'side', label: '左侧导航' },
  { key: 'top', label: '顶部导航' },
  { key: 'header', label: '顶部与侧栏' },
  { key: 'direct', label: '直接进入首页' },
]

export type PortalItemKind = 'page' | 'directory'

export interface PortalMenuItem {
  id: string
  label: string
  kind: PortalItemKind
  pageId: string
  parentId: string
  icon: string
  roles: string[]
}

export interface Portal {
  name: string
  layout: PortalLayout
  homePageId: string
  showIcons: boolean
  roles: string[]
  menu: PortalMenuItem[]
  /** 学员入口：原型 LearnerAccessSettings 的开关 */
  learnerAccess: { enabled: boolean; audience: string }
}

/**
 * 菜单图标候选：一律用中台图标库里的名字（`<Icon name>`），
 * 覆盖目录 / 文件 / 数据 / 图表 / 物流 / 人员组织 / 票据 / 通讯等门户常用语义。
 */
export const PORTAL_ICONS = [
  'clipboard-list',
  'settings',
  'archive',
  'compass',
  'file-text',
  'file',
  'file-description',
  'database',
  'folder',
  'file-analytics',
  'server',
  'server-2',
  'cloud',
  'layout-grid',
  'layout-list',
  'chart-bar',
  'chart-line',
  'chart-pie',
  'chart-area',
  'report-analytics',
  'receipt',
  'receipt-2',
  'sitemap',
  'truck',
  'truck-delivery',
  'truck-return',
  'truck-loading',
  'car',
  'package',
  'packages',
  'box',
  'building-warehouse',
  'map',
  'route',
  'map-pin',
  'steering-wheel',
  'gps',
  'road',
  'gas-station',
  'charging-pile',
  'users',
  'tools',
  'user',
  'user-shield',
  'building-bank',
  'building',
  'building-store',
  'briefcase',
  'coins',
  'ticket',
  'gift',
  'wallet',
  'credit-card',
  'speakerphone',
  'mail',
  'inbox',
  'bell-ringing',
  'book',
  'school',
]

/** 菜单图标默认值：页面用文档类，目录用文件夹 */
export const PORTAL_PAGE_ICON = 'file-text'
export const PORTAL_DIRECTORY_ICON = 'folder'

/* ---------------------------------------------------------------- 设置 */

export interface AppBasic {
  name: string
  logo: string
  description: string
  /** 新窗口 / 当前窗口 */
  target: 'new' | 'current'
  breadcrumbs: boolean
  logging: boolean
  analytics: boolean
}

export interface LocaleRow {
  key: string
  zh: string
  en: string
}

export interface AppComponent {
  id: string
  name: string
  version: string
  type: string
  inputs: string
  description: string
  enabled: boolean
}

export interface AppRole {
  id: string
  name: string
  kind: string
  description: string
}

export interface DictionaryItem {
  id: string
  label: string
  value: string
  enabled: boolean
}

export interface AppDictionary {
  id: string
  name: string
  code: string
  items: DictionaryItem[]
}

export interface AppSettings {
  basic: AppBasic
  locales: LocaleRow[]
  components: AppComponent[]
  roles: AppRole[]
  dictionaries: AppDictionary[]
}

export const SETTINGS_TABS = [
  { id: 'basic', name: '基本信息' },
  { id: 'international', name: '国际化' },
  { id: 'components', name: '组件' },
  { id: 'organization', name: '组织与人员' },
  { id: 'roles', name: '角色' },
  { id: 'dictionaries', name: '数据字典' },
  { id: 'permissions', name: '权限' },
] as const

/** 应用角色清单：设置页、门户可访问角色、API 模拟角色共用同一份 */
export const SETTINGS_ROLES: AppRole[] = [
  { id: 'app-admin', name: '应用管理员', kind: '管理角色', description: '维护应用结构、模型、流程与发布' },
  { id: 'role-hrbp', name: 'HRBP', kind: '业务角色', description: '核验入职材料与办理入职节点' },
  { id: 'role-manager', name: '部门负责人', kind: '业务角色', description: '确认用人部门意见与离职会签' },
  { id: 'role-staff', name: '员工', kind: '业务角色', description: '提交本人材料与离职申请' },
]

export function portalSeed(pageIds: { onboarding: string; departure: string }): Portal {
  return {
    name: '运输企业人事门户',
    layout: 'side',
    homePageId: pageIds.onboarding,
    showIcons: true,
    roles: ['role-hrbp', 'role-manager'],
    learnerAccess: { enabled: false, audience: 'invited' },
    menu: [
      {
        id: 'menu-1',
        label: '入职邀请与材料提交',
        kind: 'page',
        pageId: pageIds.onboarding,
        parentId: '',
        icon: PORTAL_PAGE_ICON,
        roles: [],
      },
      {
        id: 'menu-2',
        label: '离职申请',
        kind: 'page',
        pageId: pageIds.departure,
        parentId: '',
        icon: PORTAL_PAGE_ICON,
        roles: [],
      },
    ],
  }
}

export function settingsSeed(): AppSettings {
  return {
    basic: {
      name: '运输企业人事管理',
      logo: '',
      description: '管理企业人员入职与离职，按组织和岗位配置办理流程。',
      target: 'new',
      breadcrumbs: true,
      logging: true,
      analytics: false,
    },
    locales: [
      { key: 'page.onboarding.title', zh: '入职邀请与材料提交', en: 'Onboarding Invitation' },
      { key: 'page.departure.title', zh: '离职申请', en: 'Resignation Request' },
      { key: 'common.submit', zh: '提交并发起流程', en: 'Submit and start' },
    ],
    components: [
      {
        id: 'cmp-1',
        name: '人员信息校验',
        version: '1.2.0',
        type: '业务组件',
        inputs: '姓名、身份证号、手机号',
        description: '按预登记信息比对身份一致性，失败时返回差异字段。',
        enabled: true,
      },
      {
        id: 'cmp-2',
        name: '材料齐备判定',
        version: '1.0.3',
        type: '业务组件',
        inputs: '材料清单、证件类型',
        description: '判断上传材料是否齐备，不判断材料业务有效性。',
        enabled: true,
      },
      {
        id: 'cmp-3',
        name: '企业资格开通',
        version: '2.0.0',
        type: '业务组件',
        inputs: '企业编号、账号编号',
        description: '复用已有账号，仅开通目标企业使用资格。',
        enabled: false,
      },
    ],
    roles: [
      ...SETTINGS_ROLES.map((role) => ({ ...role })),
    ],
    dictionaries: [
      {
        id: 'dict-1',
        name: '办理状态',
        code: 'dict_process_status',
        items: [
          { id: 'i1', label: '待办理', value: 'pending', enabled: true },
          { id: 'i2', label: '办理中', value: 'processing', enabled: true },
          { id: 'i3', label: '已完成', value: 'done', enabled: true },
          { id: 'i4', label: '已终止', value: 'terminated', enabled: false },
        ],
      },
      {
        id: 'dict-2',
        name: '材料类型',
        code: 'dict_material_type',
        items: [
          { id: 'i5', label: '身份证正面', value: 'id_front', enabled: true },
          { id: 'i6', label: '身份证反面', value: 'id_back', enabled: true },
          { id: 'i7', label: '驾驶证', value: 'license', enabled: true },
          { id: 'i8', label: '无犯罪证明', value: 'no_crime', enabled: true },
        ],
      },
      {
        id: 'dict-3',
        name: '离职原因',
        code: 'dict_leave_reason',
        items: [
          { id: 'i9', label: '个人原因', value: 'personal', enabled: true },
          { id: 'i10', label: '合同到期', value: 'expired', enabled: true },
          { id: 'i11', label: '组织调整', value: 'restructure', enabled: true },
        ],
      },
    ],
  }
}

export function clonePortal(value: Portal): Portal {
  return JSON.parse(JSON.stringify(value)) as Portal
}

export function cloneSettings(value: AppSettings): AppSettings {
  return JSON.parse(JSON.stringify(value)) as AppSettings
}
