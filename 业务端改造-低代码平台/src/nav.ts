/**
 * 导航与路由态。
 *
 * 结构与业务端 `lowcodeplatforms/form-engine-ui/src/views/center/nav.ts` 的
 * `CENTER_NAV_GROUPS` / `CENTER_ROUTE_META` 一一对应：3 个分组、8 个叶子、9 条路由
 * （products/:id 是「配置产品」、不在侧栏出现）。
 * 宿主顶栏（低代码平台一级目录）来自宿主路由菜单，业务端是 router meta.title，
 * 这里按原型截图逐个登记。
 */

export type NavKey = 'work' | 'products' | 'product-edit' | 'tenants' | 'projects' | 'inbox' | 'data' | 'builder' | 'account'

export type NavItem = {
  key: NavKey
  label: string
  badge?: string
}

export type NavGroup = {
  id: string
  title: string
  icon: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'work',
    title: '工作台',
    icon: 'compass',
    items: [{ key: 'work', label: '我的应用' }],
  },
  {
    id: 'ops',
    title: '运营管理',
    icon: 'chart-bar',
    items: [
      { key: 'products', label: '产品管理' },
      { key: 'tenants', label: '租户管理' },
      { key: 'projects', label: '项目交付' },
    ],
  },
  {
    id: 'tools',
    title: '平台工具',
    icon: 'settings',
    items: [
      { key: 'data', label: '数据底座' },
      { key: 'builder', label: '低代码平台' },
      { key: 'account', label: '系统管理' },
    ],
  },
]

export const ROUTE_META: Record<NavKey, { group: string; label: string }> = {
  work: { group: '工作台', label: '我的应用' },
  products: { group: '运营管理', label: '产品管理' },
  'product-edit': { group: '运营管理', label: '配置产品' },
  tenants: { group: '运营管理', label: '租户管理' },
  projects: { group: '运营管理', label: '项目交付' },
  inbox: { group: '', label: '统一待办' },
  data: { group: '平台工具', label: '数据底座' },
  builder: { group: '平台工具', label: '低代码平台' },
  account: { group: '平台工具', label: '系统管理' },
}

/** 宿主顶栏一级目录（低代码平台框架自己的菜单，统一管理中心是其中一个）。 */
export type HostTab = { label: string; key: string }

/** 本交付件已实现的一级目录（其余点击给提示，不做假页面） */
export const HOST_SECTION_BY_TAB: Record<string, 'center' | 'workspace'> = {
  center: 'center',
  workspace: 'workspace',
}

/** 应用管理模块内部的两条路由（原型 /workspace 与 /workspace/design） */
export type WsKey = 'catalog' | 'design'

export const WS_NAV_GROUP = {
  id: 'workspace',
  title: '应用工作空间',
  icon: 'layout-grid',
  items: [
    { key: 'catalog' as WsKey, label: '应用管理' },
    { key: 'design' as WsKey, label: '应用设计' },
  ],
}

export const WS_ROUTE_META: Record<WsKey, { group: string; label: string }> = {
  catalog: { group: '应用工作空间', label: '应用管理' },
  design: { group: '应用工作空间', label: '应用设计' },
}

export const HOST_TABS: HostTab[] = [
  { label: '首页', key: 'home' },
  { label: '统一管理中心', key: 'center' },
  { label: '应用管理', key: 'workspace' },
  { label: '应用设计', key: 'workspace-design' },
  { label: '应用市场', key: 'workspace-market' },
  { label: '应用模板', key: 'market' },
  { label: '表单开发', key: 'table' },
  { label: '表单设计', key: 'form' },
  { label: '报表', key: 'report' },
]

/** 折叠进「更多」的原有能力（业务端 LEGACY_LINKS） */
export const HOST_MORE: HostTab[] = [
  { label: '应用工作室', key: 'studio' },
  { label: '大屏', key: 'screen' },
  { label: '流程模型', key: 'bpm-model' },
  { label: '我的流程', key: 'bpm-my' },
  { label: '待办任务', key: 'bpm-todo' },
  { label: '已办任务', key: 'bpm-done' },
]
