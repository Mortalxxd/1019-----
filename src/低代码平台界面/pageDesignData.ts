/**
 * 02-页面设计的数据种子。
 *
 * 全部取自原型 `资源/产品应用.js` 中「运输企业人事管理」应用的真实定义：
 * 两张流程页面（14 / 3 个字段）、字段标识、必填、控件类型、流程节点与页面设置均与原型一致。
 * 组件库分组取自原型 `资源/form-controls.js` 的 FormControlsContract（basic / advanced）。
 */

export type StudioPageType = 'workflow' | 'form' | 'screen' | 'table' | 'system'

import type { StudioFieldConfig, StudioFieldState } from './pageFieldSchema'

export interface StudioField {
  id: string
  key: string
  label: string
  /** 控件类型：基础组件 / 高级组件 / 数据展示（visual:*）/ button */
  type: string
  required?: boolean
  clearable?: boolean
  placeholder?: string
  options?: string[]
  /** normal | disabled | readonly | hidden */
  state?: StudioFieldState
  width?: 'full' | 'half'
  labelPosition?: 'left'
  description?: string
  event?: 'change' | 'blur'
  /** 组件属性面板里的全部配置（默认值、校验、组件能力、条件等） */
  config?: StudioFieldConfig
  /** 按钮类：样式、状态、可见角色、仅流程办理时显示 */
  buttonStyle?: 'primary' | 'secondary' | 'text' | 'danger'
  buttonState?: 'normal' | 'disabled' | 'hidden'
  buttonRoles?: string[]
  workflowOnly?: boolean
}

export interface StudioFlowNode {
  name: string
  type: 'start' | 'end' | 'approval' | 'execute' | 'copy' | 'message' | 'condition' | 'parallel' | 'service'
  actor?: string
}

export interface StudioPageSettings {
  titleMode: 'default' | 'custom'
  title: string
  redirect: 'default' | 'page' | 'url'
  targetPage?: string
  url?: string
  hideNav: boolean
  notifications: boolean
  channel?: 'sms'
  print: boolean
  dataEntry: 'manual' | 'readonly' | 'service'
  hideSubmit: boolean
  workflowButtons: { submitLabel: string; cancelLabel: string }
}

export interface StudioFrontendCode {
  /** 是否由前端代码呈现（启用后使用端渲染这段 HTML，可视化配置保留） */
  enabled: boolean
  /** 页面 HTML 源码，最多 300000 字符 */
  html: string
  /** 允许调用的已登记 API */
  apiIds: string[]
}

export interface StudioPage {
  id: string
  name: string
  type: StudioPageType
  group: string
  pageVersion: string
  flowVersion: string
  modelId: string
  modelName: string
  fields: StudioField[]
  nodes: StudioFlowNode[]
  settings: StudioPageSettings
  /** 源码视图的内容；未开过源码视图时为空 */
  frontendCode?: StudioFrontendCode
}

/** 源码视图的最小示例（对齐原型 page-code.js 的 example） */
export const PAGE_CODE_EXAMPLE = `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8" />
<style>
  body { font: 16px/1.6 system-ui; margin: 24px; color: #1e1f24; }
  button { padding: 8px 16px; border: 0; border-radius: 6px; background: #1966ff; color: #fff; }
  pre { white-space: pre-wrap; }
</style>
<h1>业务页面</h1>
<p>这段 HTML 会作为使用端的页面呈现，可视化配置仍然保留。</p>
<button id="load">加载数据</button>
<pre id="result"></pre>
<script>
  document.getElementById('load').onclick = async () => {
    try {
      document.getElementById('result').textContent = JSON.stringify(await Platform.context(), null, 2)
    } catch (error) {
      document.getElementById('result').textContent = error.message
    }
  }
</script>
</html>`

const DEFAULT_SETTINGS: StudioPageSettings = {
  titleMode: 'default',
  title: '',
  redirect: 'default',
  hideNav: false,
  notifications: true,
  print: false,
  dataEntry: 'manual',
  hideSubmit: false,
  workflowButtons: { submitLabel: '提交并发起流程', cancelLabel: '取消' },
}

function settings(patch: Partial<StudioPageSettings> = {}): StudioPageSettings {
  return { ...DEFAULT_SETTINGS, workflowButtons: { ...DEFAULT_SETTINGS.workflowButtons }, ...patch }
}

export const PAGE_TYPE_LABEL: Record<StudioPageType, string> = {
  workflow: '流程页面',
  form: '表单页面',
  screen: '大屏页面',
  table: '数据管理页面',
  system: '系统页面',
}

export const PAGE_TYPE_DESC: Record<StudioPageType, string> = {
  workflow: '将表单、业务流程和页面权限组织在同一个页面。',
  form: '收集与维护业务信息，字段随提交写入数据模型。',
  screen: '面向大屏的展示型页面，按授权范围读取数据。',
  table: '查询业务记录，追踪处理状态与关联版本。',
  system: '应用内置的任务入口与首页，由系统维护。',
}

export const STUDIO_PAGES: StudioPage[] = [
  {
    id: 'page-mvxl38tgopi',
    name: '入职邀请与材料提交',
    type: 'workflow',
    group: '业务办理',
    pageVersion: '未发布',
    flowVersion: '未发布',
    modelId: 'model-mvxl38tg20v',
    modelName: '入职邀请与材料提交数据',
    fields: [
      { id: 'field_mvxl39niu6c', key: 'field_mvxl39niu6c', label: '姓名', type: 'text', required: true, placeholder: '请输入单行文本' },
      { id: 'field_mvxl39wyy88', key: 'field_mvxl39wyy88', label: '手机号', type: 'text', required: true, placeholder: '请输入单行文本' },
      { id: 'field_mvxl39y6q3v', key: 'field_mvxl39y6q3v', label: '完整身份证号', type: 'text', required: true, placeholder: '请输入单行文本' },
      { id: 'field_mvypvy0bpau', key: 'field_mvypvy0bpau', label: '居住地址', type: 'textarea', placeholder: '请输入多行文本' },
      { id: 'field_mvypvy2hpz9', key: 'field_mvypvy2hpz9', label: '紧急联系人', type: 'text', placeholder: '请输入单行文本' },
      { id: 'field_mvypvy3vz9z', key: 'field_mvypvy3vz9z', label: '紧急联系电话', type: 'text', placeholder: '请输入单行文本' },
      { id: 'field_mvypvy5k4ad', key: 'field_mvypvy5k4ad', label: '身份证正面', type: 'upload', placeholder: '请输入附件' },
      { id: 'field_mvypvy7wvjr', key: 'field_mvypvy7wvjr', label: '身份证反面', type: 'upload', placeholder: '请输入附件' },
      { id: 'field_mvypvya7443', key: 'field_mvypvya7443', label: '驾驶证', type: 'upload', placeholder: '请输入附件' },
      { id: 'field_mvypvycjvk1', key: 'field_mvypvycjvk1', label: '无犯罪证明', type: 'upload', placeholder: '请输入附件' },
      { id: 'field_mvypvyepeg4', key: 'field_mvypvyepeg4', label: '资料核验意见', type: 'textarea', placeholder: '请输入多行文本' },
      { id: 'field_mvypvyg3ls2', key: 'field_mvypvyg3ls2', label: '人员状态', type: 'text', placeholder: '请输入单行文本' },
      { id: 'field_mvypvyhg8wg', key: 'field_mvypvyhg8wg', label: '系统账号编号', type: 'text', placeholder: '请输入单行文本' },
      { id: 'field_mvypvyivn1t', key: 'field_mvypvyivn1t', label: '企业资格编号', type: 'text', placeholder: '请输入单行文本' },
    ],
    nodes: [
      { name: '发起流程', type: 'start' },
      { name: '受邀请人员补充材料', type: 'execute', actor: '受邀人员' },
      { name: 'HRBP核验入职材料', type: 'approval', actor: 'HRBP' },
      { name: '开通账号与企业资格', type: 'service' },
      { name: '发送本次账号通知', type: 'service' },
      { name: '首次目标企业认证', type: 'service' },
      { name: '流程结束', type: 'end' },
    ],
    settings: settings(),
  },
  {
    id: 'page-mvyy84jn18j',
    name: '离职申请',
    type: 'workflow',
    group: '业务办理',
    pageVersion: '未发布',
    flowVersion: '未发布',
    modelId: 'model-mvyy84jnet8',
    modelName: '离职申请数据',
    fields: [
      { id: 'field_mvyy8573qrx', key: 'field_mvyy8573qrx', label: '离职人员', type: 'select', required: true, placeholder: '请输入下拉单选', options: [] },
      { id: 'field_mvyy85ztvgv', key: 'field_mvyy85ztvgv', label: '离职原因', type: 'textarea', required: true, placeholder: '请输入多行文本' },
      { id: 'field_mvyy867z1t5', key: 'field_mvyy867z1t5', label: '离职办理状态', type: 'text', placeholder: '请输入单行文本', state: 'readonly' },
    ],
    nodes: [
      { name: '发起流程', type: 'start' },
      { name: '必经部门会签', type: 'parallel' },
      { name: '人事部门确认', type: 'approval', actor: 'HRBP' },
      { name: '用人部门负责人确认', type: 'approval', actor: '部门负责人' },
      { name: '冻结本企业资格并登记离职', type: 'service' },
      { name: '流程结束', type: 'end' },
    ],
    settings: settings(),
  },
]

/** 组件库（原型 FormControlsContract.basic / advanced + 页面操作 + 数据展示） */
export interface PaletteGroup {
  name: string
  items: { type: string; label: string; icon: string }[]
}

export const PALETTE_GROUPS: PaletteGroup[] = [
  { name: '页面操作', items: [{ type: 'button', label: '按钮', icon: 'player-play' }] },
  {
    name: '基础组件',
    items: [
      { type: 'text', label: '单行文本', icon: 'letter-case' },
      { type: 'textarea', label: '多行文本', icon: 'text-resize' },
      { type: 'number', label: '数值', icon: 'number-123' },
      { type: 'radio', label: '单选', icon: 'radio' },
      { type: 'checkbox', label: '复选', icon: 'checkbox' },
      { type: 'select', label: '下拉单选', icon: 'select' },
      { type: 'multiselect', label: '下拉复选', icon: 'select' },
      { type: 'person', label: '人员', icon: 'users' },
      { type: 'department', label: '部门', icon: 'building-bank' },
      { type: 'date', label: '日期', icon: 'calendar' },
      { type: 'daterange', label: '日期区间', icon: 'calendar-event' },
      { type: 'image', label: '图片', icon: 'photo' },
      { type: 'upload', label: '附件', icon: 'upload' },
      { type: 'rating', label: '评分', icon: 'star' },
    ],
  },
  {
    name: '高级组件',
    items: [
      { type: 'layout', label: '布局', icon: 'layout-grid' },
      { type: 'list', label: '列表', icon: 'layout-list' },
      { type: 'cascade', label: '级联选择', icon: 'sitemap' },
      { type: 'location', label: '定位', icon: 'map-pin' },
      { type: 'signature', label: '手写签名', icon: 'pencil' },
      { type: 'richtext', label: '富文本', icon: 'file-text' },
      { type: 'seal', label: '电子签章', icon: 'shield-check' },
      { type: 'address', label: '地址', icon: 'address-book' },
    ],
  },
  {
    name: '数据展示',
    items: [
      { type: 'visual:text', label: '展示文本', icon: 'typography' },
      { type: 'visual:image', label: '展示图片', icon: 'photo' },
      { type: 'visual:clock', label: '时钟', icon: 'clock' },
      { type: 'visual:panel', label: '装饰面板', icon: 'layout-rows' },
      { type: 'visual:metric', label: '指标卡', icon: 'report-analytics' },
      { type: 'visual:ranking', label: '排名', icon: 'sort-descending' },
      { type: 'visual:table', label: '数据表格', icon: 'table' },
      { type: 'visual:progress', label: '进度仪表', icon: 'progress' },
      { type: 'visual:bar', label: '柱形图', icon: 'chart-bar' },
      { type: 'visual:line', label: '折线图', icon: 'chart-line' },
      { type: 'visual:donut', label: '环形图', icon: 'chart-donut' },
      { type: 'visual:pie', label: '饼图', icon: 'chart-pie' },
      { type: 'visual:area', label: '面积图', icon: 'chart-area' },
      { type: 'visual:scatter', label: '散点图', icon: 'activity' },
      { type: 'visual:stacked', label: '堆叠柱图', icon: 'stack-2' },
      { type: 'visual:map', label: '区域地图', icon: 'map' },
    ],
  },
]

export const PALETTE_TOTAL = PALETTE_GROUPS.reduce((sum, group) => sum + group.items.length, 0)

/** 组件类型中文名（属性面板标题用） */
export const FIELD_TYPE_LABEL: Record<string, string> = PALETTE_GROUPS.reduce<Record<string, string>>((acc, group) => {
  group.items.forEach((item) => {
    acc[item.type] = item.label
  })
  return acc
}, {})

/** 新建页面时的页面类型选项（原型顺序） */
export const CREATE_TYPES: { value: StudioPageType; label: string }[] = [
  { value: 'workflow', label: '流程页面' },
  { value: 'form', label: '表单页面' },
  { value: 'screen', label: '大屏页面' },
]

export function clonePages(pages: StudioPage[]): StudioPage[] {
  return pages.map((page) => ({
    ...page,
    fields: page.fields.map((field) => ({ ...field })),
    nodes: page.nodes.map((node) => ({ ...node })),
    settings: { ...page.settings, workflowButtons: { ...page.settings.workflowButtons } },
  }))
}

/** 大屏页的最小页面对象（大屏内容不放在 fields 里，字段与节点保持为空） */
export function screenPageOf(id: string, name = '大屏首页'): StudioPage {
  return {
    id,
    name,
    type: 'screen',
    group: '大屏',
    pageVersion: '',
    flowVersion: '',
    modelId: '',
    modelName: '',
    fields: [],
    nodes: [],
    settings: settings({ hideNav: true }),
  }
}
