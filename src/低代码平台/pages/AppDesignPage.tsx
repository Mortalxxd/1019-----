export const DESIGN_TABS = [
  { id: 'pages', label: '页面管理', icon: 'file' },
  { id: 'models', label: '数据模型', icon: 'database' },
  { id: 'apis', label: 'API 管理', icon: 'api' },
  { id: 'portal', label: '门户管理', icon: 'portal' },
  { id: 'settings', label: '应用设置', icon: 'settings' },
  { id: 'release', label: '应用发布', icon: 'rocket' },
] as const

export type TabId = (typeof DESIGN_TABS)[number]['id']
