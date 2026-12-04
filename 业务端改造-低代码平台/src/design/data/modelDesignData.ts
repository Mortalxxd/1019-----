/**
 * 03-数据模型的数据种子与类型。
 *
 * 全部取自原型 `资源/models-api.js`（ModelsPanel 组件）与 `资源/产品应用.js` 里
 * 「运输企业人事管理」的真实模型定义：2 个模型、字段标识、字段类型（原型用中文类型名）、
 * 数据资源默认值与筛选口径均与原型一致。
 */

export type ModelUsage = 'storage' | 'query'

export interface ModelField {
  key: string
  label: string
  /** 原型用中文类型名：文本 / 多行文本 / 整数 / 小数 / 日期 / 日期时间 / 布尔 / 附件 / 多文件 / 选项 / 关联引用 / 多值 / 结构化对象 */
  type: string
  required: boolean
  defaultValue?: string
  /** 系统字段：字段名不可改、不可删 */
  locked?: boolean
}

export interface ModelValidator {
  field: string
  type: string
  param: string
  message: string
  onChange: boolean
}

export interface ModelIndex {
  name: string
  field: string
  unique: boolean
}

export interface ModelWriteGuard {
  enabled: boolean
  apiId: string
  allowedPath: string
  reasonPath: string
}

/** 一条业务记录：字段标识 → 值（原型 records） */
export interface ModelRecord {
  id: string
  [key: string]: string
}

export interface StudioModel {
  id: string
  name: string
  table: string
  source: string
  usage: ModelUsage
  description: string
  titleField: string
  shared: boolean
  softDelete: boolean
  tree: boolean
  auditTime: boolean
  auditUser: boolean
  owner: string
  updated: string
  /** 保存到草稿后原型会写入「草稿待发布」，列表定义状态随之变成橙色 */
  sync?: string
  fields: ModelField[]
  validators: ModelValidator[]
  indexes: ModelIndex[]
  writeGuard: ModelWriteGuard
  /** 「访问业务数据」里的本地演示记录 */
  records: ModelRecord[]
}

export interface ModelSource {
  id: string
  name: string
  kind: string
  isolation: string
}

export interface ModelLog {
  time: string
  action: string
  operator: string
  result: string
}

export const FIELD_TYPES = [
  '文本',
  '多行文本',
  '整数',
  '小数',
  '日期',
  '日期时间',
  '布尔',
  '附件',
  '多文件',
  '选项',
  '关联引用',
  '多值',
  '结构化对象',
] as const

export const MODEL_EDIT_TABS = ['基本设置', '字段集合', '验证器设置', '索引设置'] as const
export type ModelEditTab = (typeof MODEL_EDIT_TABS)[number]

export const MODEL_VIEWS = [
  { key: 'list', label: '列表' },
  { key: 'card', label: '卡片' },
  { key: 'graph', label: '结构' },
] as const
export type ModelView = (typeof MODEL_VIEWS)[number]['key']

const GUARD_EMPTY: ModelWriteGuard = {
  enabled: false,
  apiId: '',
  allowedPath: 'allowed',
  reasonPath: 'reason',
}

/** 原型 ensure() 里的默认数据资源 */
export const DEFAULT_SOURCES: ModelSource[] = [
  { id: 'owned', name: '人事业务数据', kind: '应用自有', isolation: '按企业隔离' },
  { id: 'standard', name: '数据底座 · 标准资产', kind: '只读引用', isolation: '沿用资产授权' },
]

export const STUDIO_MODELS: StudioModel[] = [
  {
    id: 'model-mvxl38tg20v',
    name: '入职邀请与材料提交数据',
    table: 'model_mvxl38tg20v',
    source: 'owned',
    usage: 'storage',
    description: '当前应用自有数据模型',
    titleField: 'id',
    shared: false,
    softDelete: true,
    tree: false,
    auditTime: true,
    auditUser: true,
    owner: '当前应用管理员',
    updated: '尚未发布',
    fields: [
      { key: 'id', label: '记录ID', type: '文本', required: false, locked: true },
      { key: 'field_mvxl39niu6c', label: '姓名', type: '文本', required: true },
      { key: 'field_mvxl39wyy88', label: '手机号', type: '文本', required: true },
      { key: 'field_mvxl39y6q3v', label: '完整身份证号', type: '文本', required: true },
      { key: 'field_mvypvy0bpau', label: '居住地址', type: '多行文本', required: false },
      { key: 'field_mvypvy2hpz9', label: '紧急联系人', type: '文本', required: false },
      { key: 'field_mvypvy3vz9z', label: '紧急联系电话', type: '文本', required: false },
      { key: 'field_mvypvy5k4ad', label: '身份证正面', type: '附件', required: false },
      { key: 'field_mvypvy7wvjr', label: '身份证反面', type: '附件', required: false },
      { key: 'field_mvypvya7443', label: '驾驶证', type: '附件', required: false },
      { key: 'field_mvypvycjvk1', label: '无犯罪证明', type: '附件', required: false },
      { key: 'field_mvypvyepeg4', label: '资料核验意见', type: '多行文本', required: false },
      { key: 'field_mvypvyg3ls2', label: '人员状态', type: '文本', required: false },
      { key: 'field_mvypvyhg8wg', label: '系统账号编号', type: '文本', required: false },
      { key: 'field_mvypvyivn1t', label: '企业资格编号', type: '文本', required: false },
    ],
    validators: [],
    indexes: [],
    writeGuard: { ...GUARD_EMPTY },
    records: [{ id: 'R-1001', field_mvxl39niu6c: '陈示例', field_mvxl39wyy88: '13800000001' }],
  },
  {
    id: 'model-mvyy84jnet8',
    name: '离职申请数据',
    table: 'model_mvyy84jnet8',
    source: 'owned',
    usage: 'storage',
    description: '当前应用自有数据模型',
    titleField: 'id',
    shared: false,
    softDelete: true,
    tree: false,
    auditTime: true,
    auditUser: true,
    owner: '当前应用管理员',
    updated: '尚未发布',
    fields: [
      { key: 'id', label: '记录ID', type: '文本', required: false, locked: true },
      { key: 'field_mvyy8573qrx', label: '离职人员', type: '选项', required: true },
      { key: 'field_mvyy85ztvgv', label: '离职原因', type: '多行文本', required: true },
      { key: 'field_mvyy867z1t5', label: '离职办理状态', type: '文本', required: false },
    ],
    validators: [],
    indexes: [],
    writeGuard: { ...GUARD_EMPTY },
    records: [],
  },
]

/** 页面引用数（原型 refsFor）：这里按「页面绑定了该模型」统计 */
export function countRefs(pages: { modelId: string }[], modelId: string): number {
  return pages.filter((page) => page.modelId === modelId).length
}

export function cloneModel(model: StudioModel): StudioModel {
  return {
    ...model,
    fields: model.fields.map((field) => ({ ...field })),
    validators: model.validators.map((item) => ({ ...item })),
    indexes: model.indexes.map((item) => ({ ...item })),
    writeGuard: { ...model.writeGuard },
    records: model.records.map((record) => ({ ...record })),
  }
}

export function cloneModels(models: StudioModel[]): StudioModel[] {
  return models.map(cloneModel)
}

/** 原型 stamp() 的等价物：本地时间 `YYYY-MM-DD HH:mm` */
export function stamp(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`
}
