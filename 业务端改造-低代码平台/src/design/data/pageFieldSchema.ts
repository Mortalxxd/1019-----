/**
 * 页面设计 · 组件属性面板的字段规则表。
 *
 * 口径逐项取自原型 `资源/form-controls.js`：
 * - `traitGroups` → 每类组件拥有哪些通用分节（标题 / 输入提示 / 描述 / 状态 / 默认值 / 必填 / 清除 / 长度 / 计数器）
 * - `specs` → 每类组件在「组件能力」里的专属项
 * - `defaultModes` → 每类组件允许的默认值来源
 * 只搬运口径，不搬运实现：控件一律换成中台组件。
 */

export type StudioFieldState = 'normal' | 'disabled' | 'readonly' | 'hidden'

/** 单条判断：字段 + 运算符 + 值（原型 `FormConditionEditor` 的一条 rule） */
export interface StudioRule {
  field: string
  operator: 'equals' | 'notEquals' | 'contains' | 'isEmpty' | 'isNotEmpty'
  value: string
}

/** 条件组：多条判断之间是「全部满足」还是「任一满足」 */
export interface StudioCondition {
  match: 'all' | 'any'
  rules: StudioRule[]
}

export type StudioDefaultMode = 'literal' | 'system' | 'form' | 'formula' | 'conditional'

export type StudioOptionSource = 'manual' | 'form' | 'linked' | 'api' | 'standard' | 'dictionary'

/** 选项类型（原型 optionSource 的 6 档，顺序一致） */
export const OPTION_SOURCES: { value: StudioOptionSource; label: string }[] = [
  { value: 'manual', label: '自定义' },
  { value: 'form', label: '关联其他表单数据' },
  { value: 'linked', label: '数据联动' },
  { value: 'api', label: '从 API 获取' },
  { value: 'standard', label: '获权标准数据（只读）' },
  { value: 'dictionary', label: '既有应用字典' },
]

/** 事件卡片：原型 `events()` computed 逐类给的那几张卡 */
export interface FieldEvent {
  key: string
  label: string
}

export function fieldEvents(type: string): FieldEvent[] {
  if (type.startsWith('visual')) return [{ key: 'click', label: '点击组件或数据项' }]
  if (type === 'list' || type === 'layout' || type === 'button' || type === 'title') return []
  if (['signature', 'seal', 'location'].includes(type)) return [{ key: 'change', label: '值变化' }]
  const base: FieldEvent[] = [
    { key: 'change', label: '值变化' },
    { key: 'focus', label: '获取焦点' },
    { key: 'blur', label: '失去焦点' },
  ]
  if (['text', 'textarea', 'number', 'richtext', 'address'].includes(type)) {
    base.push({ key: 'enter', label: ['textarea', 'richtext'].includes(type) ? 'Ctrl + Enter' : '回车' })
  }
  return base
}

/** 事件上登记的动作：一条引用本应用已启用的能力 */
export interface FieldEventAction {
  apiId: string
  label: string
}

export interface FieldEventConfig {
  enabled: boolean
  actions: FieldEventAction[]
}

export type FieldConfigValue =
  | string
  | number
  | boolean
  | StudioRule
  | StudioCondition
  | Record<string, FieldEventConfig>
  | null
  | undefined

export interface StudioFieldConfig {
  hint?: string
  descriptionPosition?: 'top' | 'bottom'
  state?: StudioFieldState
  visibleWhen?: StudioCondition | null
  requiredWhen?: StudioCondition | null
  defaultMode?: StudioDefaultMode
  defaultValue?: string
  systemVariable?: string
  /** 默认值来源选「条件默认」时登记的条件 */
  defaultWhen?: StudioCondition | null
  optionSource?: StudioOptionSource
  dictionaryId?: string
  /** 高级页签：绑定到数据模型的哪个字段 */
  boundField?: string
  /** 高级页签：事件 → 已登记的动作 */
  events?: Record<string, FieldEventConfig>
  /** 组件能力与校验项，键名见 SPECS；布尔、数字、文本都有 */
  [extra: string]: FieldConfigValue
}

export const RULE_OPERATORS: { value: StudioRule['operator']; label: string }[] = [
  { value: 'equals', label: '等于' },
  { value: 'notEquals', label: '不等于' },
  { value: 'contains', label: '包含' },
  { value: 'isEmpty', label: '为空' },
  { value: 'isNotEmpty', label: '不为空' },
]

export const FIELD_STATE_OPTIONS: { value: StudioFieldState; label: string }[] = [
  { value: 'normal', label: '普通' },
  { value: 'disabled', label: '禁用' },
  { value: 'readonly', label: '只读' },
  { value: 'hidden', label: '隐藏' },
]

/** 通用分节的可适用范围，与原型 traitGroups 一致 */
const TRAIT_GROUPS: Record<string, string[]> = {
  title: ['text', 'textarea', 'number', 'radio', 'checkbox', 'select', 'multiselect', 'person', 'department', 'date', 'daterange', 'image', 'upload', 'rating', 'list', 'location', 'signature', 'richtext', 'seal', 'address', 'cascade'],
  hint: ['text', 'textarea', 'number', 'select', 'multiselect', 'person', 'department', 'date', 'richtext'],
  description: ['text', 'textarea', 'number', 'radio', 'checkbox', 'select', 'multiselect', 'person', 'department', 'date', 'daterange', 'image', 'upload', 'rating', 'location', 'signature', 'richtext', 'seal', 'address'],
  state: ['text', 'textarea', 'number', 'radio', 'checkbox', 'select', 'multiselect', 'person', 'department', 'date', 'daterange', 'image', 'rating', 'location', 'signature', 'richtext', 'seal', 'address'],
  required: ['text', 'textarea', 'number', 'radio', 'checkbox', 'select', 'multiselect', 'person', 'department', 'date', 'image', 'upload', 'rating', 'location', 'signature', 'richtext', 'address', 'daterange'],
  length: ['text', 'textarea', 'number'],
  counter: ['text', 'textarea'],
}

export function hasTrait(type: string, trait: keyof typeof TRAIT_GROUPS): boolean {
  return (TRAIT_GROUPS[trait] ?? []).includes(type)
}

export type SpecKind = 'text' | 'number' | 'select' | 'boolean'

export interface SpecItem {
  key: string
  label: string
  kind: SpecKind
  options?: { label: string; value: string }[]
}

function opts(raw: string): { label: string; value: string }[] {
  return raw.split(',').map((pair) => {
    const [value, label] = pair.split('|')
    return { value, label }
  })
}

/** 每类组件的专属能力项，顺序与原型一致 */
const SPECS: Record<string, SpecItem[]> = {
  textarea: [
    { key: 'rows', label: '显示行数', kind: 'number' },
    { key: 'preserveBlank', label: '展示空白行', kind: 'boolean' },
  ],
  number: [
    { key: 'unit', label: '单位', kind: 'text' },
    { key: 'precision', label: '小数位数', kind: 'number' },
    { key: 'step', label: '步长', kind: 'number' },
    { key: 'thousands', label: '千位分隔', kind: 'boolean' },
    { key: 'min', label: '最小值', kind: 'number' },
    { key: 'max', label: '最大值', kind: 'number' },
  ],
  radio: [
    { key: 'direction', label: '排列方式', kind: 'select', options: opts('horizontal|水平,vertical|垂直') },
    { key: 'allowDeselect', label: '支持反选', kind: 'boolean' },
  ],
  checkbox: [{ key: 'direction', label: '排列方式', kind: 'select', options: opts('horizontal|水平,vertical|垂直') }],
  select: [
    { key: 'searchable', label: '可搜索', kind: 'boolean' },
    { key: 'menuWidthMode', label: '菜单宽度', kind: 'select', options: opts('follow|跟随控件,custom|自定义') },
    { key: 'menuWidth', label: '菜单宽度(px)', kind: 'number' },
    { key: 'clearable', label: '清除按钮', kind: 'boolean' },
  ],
  multiselect: [
    { key: 'searchable', label: '可搜索', kind: 'boolean' },
    { key: 'selectAll', label: '显示全选', kind: 'boolean' },
    { key: 'menuWidthMode', label: '菜单宽度', kind: 'select', options: opts('follow|跟随控件,custom|自定义') },
    { key: 'menuWidth', label: '菜单宽度(px)', kind: 'number' },
  ],
  person: [
    { key: 'multiple', label: '多选模式', kind: 'boolean' },
    { key: 'scopeMode', label: '可选范围', kind: 'select', options: opts('all|全企业授权范围,members|指定成员,roles|指定业务角色,specified|指定部门,custom|自定义部门') },
    { key: 'clearable', label: '清除按钮', kind: 'boolean' },
  ],
  department: [
    { key: 'multiple', label: '多选模式', kind: 'boolean' },
    { key: 'fullPath', label: '展示部门全路径', kind: 'boolean' },
    { key: 'maxCount', label: '最大选择数量', kind: 'number' },
    { key: 'scopeMode', label: '可选范围', kind: 'select', options: opts('all|全部可见部门,specified|指定部门,custom|自定义部门') },
    { key: 'clearable', label: '清除按钮', kind: 'boolean' },
  ],
  date: [
    { key: 'dateFormat', label: '显示格式', kind: 'select', options: opts('year|年,month|年-月,date|年-月-日,minute|年-月-日 时:分,second|年-月-日 时:分:秒') },
    { key: 'dateLimit', label: '可选范围', kind: 'select', options: opts('none|无限制,after|今天之后,before|今天之前,exclude|排除指定区间') },
    { key: 'clearable', label: '清除按钮', kind: 'boolean' },
  ],
  daterange: [
    { key: 'splitRange', label: '分开显示', kind: 'boolean' },
    { key: 'clearable', label: '清除按钮', kind: 'boolean' },
  ],
  image: [
    { key: 'allowUpload', label: '允许上传', kind: 'boolean' },
    { key: 'uploadStyle', label: '上传方式', kind: 'select', options: opts('click|点击,card|卡片,drop|拖拽') },
    { key: 'camera', label: '允许拍照上传', kind: 'boolean' },
    { key: 'multiple', label: '多选模式', kind: 'boolean' },
    { key: 'maxCount', label: '最大文件个数', kind: 'number' },
    { key: 'maxMB', label: '单文件上限(MB)', kind: 'number' },
    { key: 'acceptExtensions', label: '允许文件后缀（逗号分隔，留空不限）', kind: 'text' },
  ],
  upload: [
    { key: 'uploadStyle', label: '上传方式', kind: 'select', options: opts('click|点击,drop|拖拽') },
    { key: 'buttonText', label: '按钮内容', kind: 'text' },
    { key: 'buttonType', label: '按钮类型', kind: 'select', options: opts('primary|主要,secondary|次要,normal|常规') },
    { key: 'multiple', label: '多选模式', kind: 'boolean' },
    { key: 'maxCount', label: '最大文件个数', kind: 'number' },
    { key: 'maxMB', label: '单文件上限(MB)', kind: 'number' },
    { key: 'acceptExtensions', label: '允许文件后缀（逗号分隔，留空不限）', kind: 'text' },
  ],
  rating: [
    { key: 'stars', label: '评分总数', kind: 'number' },
    { key: 'half', label: '允许半星', kind: 'boolean' },
    { key: 'showScore', label: '显示分数', kind: 'boolean' },
  ],
  layout: [
    { key: 'collapsible', label: '可展开/折叠', kind: 'boolean' },
    { key: 'defaultCollapsed', label: '默认折叠', kind: 'boolean' },
    { key: 'regionTitle', label: '区域标题', kind: 'text' },
    { key: 'layoutRatio', label: '布局分栏', kind: 'select', options: opts('full|全局,1:1|1:1,1:3|1:3,3:1|3:1,1:1:1|三分栏,1:1:1:1|四分栏') },
    { key: 'columnRatio', label: '列比例', kind: 'text' },
    { key: 'columnGap', label: '列间距(px)', kind: 'number' },
    { key: 'rowGap', label: '行间距(px)', kind: 'number' },
    { key: 'mobileDirection', label: '移动端排列', kind: 'select', options: opts('vertical|垂直,horizontal|水平') },
    { key: 'mobileGap', label: '移动端行间距(px)', kind: 'number' },
  ],
  list: [
    { key: 'inlineEdit', label: '在表格内编辑关联明细', kind: 'boolean' },
    { key: 'allowCreate', label: '单个新增', kind: 'boolean' },
    { key: 'allowBatch', label: '批量新增', kind: 'boolean' },
    { key: 'allowDraftSubmit', label: '单条送审草稿', kind: 'boolean' },
    { key: 'allowDraftBatch', label: '批量送审草稿', kind: 'boolean' },
    { key: 'resubmitEnabled', label: '允许重新送审', kind: 'boolean' },
    { key: 'allowExport', label: '允许导出', kind: 'boolean' },
    { key: 'allowStatistics', label: '允许统计', kind: 'boolean' },
    { key: 'allowActions', label: '显示操作列', kind: 'boolean' },
    { key: 'allowDetail', label: '允许详情', kind: 'boolean' },
    { key: 'allowEdit', label: '允许编辑', kind: 'boolean' },
    { key: 'allowDelete', label: '允许删除', kind: 'boolean' },
  ],
  cascade: [],
  location: [
    { key: 'autoLocate', label: '自动定位', kind: 'boolean' },
    { key: 'center', label: '区域中心(纬度,经度)', kind: 'text' },
    { key: 'radius', label: '允许半径(米)', kind: 'number' },
    { key: 'cacheLocation', label: '使用定位缓存', kind: 'boolean' },
  ],
  signature: [
    { key: 'reuseSignature', label: '复用上次签名', kind: 'boolean' },
    { key: 'buttonType', label: '按钮类型', kind: 'select', options: opts('primary|主要,secondary|次要,normal|常规') },
  ],
  richtext: [
    { key: 'richType', label: '值类型', kind: 'select', options: opts('markdown|Markdown,html|HTML') },
    { key: 'imagePreview', label: '支持图片预览', kind: 'boolean' },
  ],
  seal: [
    { key: 'buttonType', label: '按钮类型', kind: 'select', options: opts('primary|主要,secondary|次要,normal|常规') },
    { key: 'allowSealSample', label: '上传样章', kind: 'boolean' },
    { key: 'multiple', label: '支持多个', kind: 'boolean' },
  ],
  address: [
    { key: 'addressType', label: '地址层级', kind: 'select', options: opts('province/city/district/street/detail|省或州/市/区/街道/详细地址,province/city/district/street|省或州/市/区/街道,province/city/district|省或州/市/区,province/city|省或州/市,province|省或州,city|市,district|区,city/district|市/区') },
    { key: 'quickLocate', label: '移动端快速定位', kind: 'boolean' },
  ],
}

/** 默认值来源，与原型 defaultModes 一致 */
export function defaultModes(type: string): { value: StudioDefaultMode; label: string }[] {
  const BASE: { value: StudioDefaultMode; label: string }[] = [{ value: 'literal', label: '直接输入' }]
  const map: Record<string, { value: StudioDefaultMode; label: string }[]> = {
    text: [...BASE, { value: 'system', label: '系统变量' }, { value: 'form', label: '表单数据联动' }],
    textarea: [...BASE, { value: 'system', label: '系统变量' }, { value: 'form', label: '表单数据联动' }],
    richtext: [...BASE, { value: 'system', label: '系统变量' }, { value: 'form', label: '表单数据联动' }],
    person: [...BASE, { value: 'system', label: '系统变量' }, { value: 'form', label: '表单数据联动' }],
    department: [...BASE, { value: 'system', label: '系统变量' }, { value: 'form', label: '表单数据联动' }],
    date: [...BASE, { value: 'system', label: '系统变量' }, { value: 'formula', label: '公式编辑' }],
    daterange: [BASE[0], { value: 'formula', label: '公式编辑' }],
    number: [...BASE, { value: 'form', label: '表单数据联动' }, { value: 'formula', label: '公式编辑' }],
    radio: [...BASE, { value: 'form', label: '表单数据联动' }],
    checkbox: [...BASE, { value: 'form', label: '表单数据联动' }],
    select: [...BASE, { value: 'form', label: '表单数据联动' }],
    multiselect: [...BASE, { value: 'form', label: '表单数据联动' }],
    image: [...BASE, { value: 'form', label: '表单数据联动' }],
    upload: [...BASE, { value: 'form', label: '表单数据联动' }],
  }
  const modes = map[type] ?? BASE
  const conditional = ['text', 'textarea', 'number', 'radio', 'checkbox', 'select', 'multiselect', 'person', 'department', 'date', 'daterange', 'rating', 'cascade', 'richtext']
  return conditional.includes(type) ? [...modes, { value: 'conditional', label: '条件默认' }] : modes
}

/**
 * 组件能力项：按当前配置联动过滤（原型 spec() computed 的规则）。
 * 例：菜单宽度只在「自定义」时出现；默认折叠只在「可展开/折叠」时出现。
 */
export function specItems(type: string, config: StudioFieldConfig | undefined): SpecItem[] {
  const c = config ?? {}
  return (SPECS[type] ?? []).filter((item) => {
    if ((type === 'select' || type === 'multiselect') && item.key === 'menuWidth' && c.menuWidthMode !== 'custom') return false
    if (type === 'layout' && item.key === 'defaultCollapsed' && c.collapsible !== true) return false
    if (type === 'image' && ['uploadStyle', 'camera', 'multiple', 'maxCount', 'maxMB'].includes(item.key) && c.allowUpload === false) return false
    if ((type === 'image' || type === 'upload') && item.key === 'maxCount' && c.multiple !== true) return false
    if (type === 'list' && ['allowDetail', 'allowEdit', 'allowDelete'].includes(item.key) && c.allowActions === false) return false
    return true
  })
}

export function hasOptionsSection(type: string): boolean {
  return ['radio', 'checkbox', 'select', 'multiselect'].includes(type)
}

/** 原型 `has('default')`：这些组件才有「默认值」分节 */
export function hasDefaultSection(type: string): boolean {
  return [
    'text',
    'textarea',
    'richtext',
    'person',
    'department',
    'date',
    'daterange',
    'number',
    'radio',
    'checkbox',
    'select',
    'multiselect',
    'image',
    'upload',
  ].includes(type)
}

/** 原型 `has('validation')`：必填 / 长度 / 计数器任一成立就出现「校验」 */
export function hasValidationSection(type: string): boolean {
  return hasTrait(type, 'required') || hasTrait(type, 'length') || hasTrait(type, 'counter')
}

export function hasLayoutSection(type: string): boolean {
  if (type.startsWith('visual')) return false
  return !['layout', 'list', 'title', 'button'].includes(type)
}

export const BUTTON_STYLES: { value: 'primary' | 'secondary' | 'text' | 'danger'; label: string }[] = [
  { value: 'primary', label: '主要' },
  { value: 'secondary', label: '次要' },
  { value: 'text', label: '文字' },
  { value: 'danger', label: '危险' },
]

export const BUTTON_STATES: { value: 'normal' | 'disabled' | 'hidden'; label: string }[] = [
  { value: 'normal', label: '普通' },
  { value: 'disabled', label: '禁用' },
  { value: 'hidden', label: '隐藏' },
]

/** 值读取助手：config 里既有布尔也有数字与文本，读出来统一收口 */
export function asBool(value: FieldConfigValue, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback
}

export function asNum(value: FieldConfigValue, fallback = 0): number {
  return typeof value === 'number' ? value : fallback
}

export function asStr(value: FieldConfigValue, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

export function asRule(value: FieldConfigValue): StudioRule | null {
  return value && typeof value === 'object' && 'field' in value && 'operator' in value ? (value as StudioRule) : null
}

/**
 * 读条件组：兼容早期只存单条判断的写法（`{field, operator, value}`），
 * 一律归一成 `{match:'all', rules:[…]}`，让面板与运行时只处理一种形状。
 */
export function asCondition(value: FieldConfigValue): StudioCondition | null {
  const single = asRule(value)
  if (single) return { match: 'all', rules: [single] }
  if (value && typeof value === 'object' && 'rules' in value && Array.isArray((value as StudioCondition).rules)) {
    const group = value as StudioCondition
    return { match: group.match === 'any' ? 'any' : 'all', rules: group.rules.map((rule) => ({ ...rule })) }
  }
  return null
}

/** 事件配置读取助手：`config.events` 是「事件 key → 动作列表」 */
export function asEvents(value: FieldConfigValue): Record<string, FieldEventConfig> {
  return value && typeof value === 'object' && !('field' in value) ? (value as Record<string, FieldEventConfig>) : {}
}
