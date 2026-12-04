import type { FlowNodeType } from '../data/types'

export interface FlowNodeMeta {
  type: FlowNodeType
  label: string
  group: '源节点' | '转换节点' | '合并 / 拼接' | '输出节点'
  kind: '源' | '转' | '拼' | '出'
  doc: string
  defaultConfig: Record<string, unknown>
  defaultTitle: string
}

export const FLOW_NODE_META: Record<FlowNodeType, FlowNodeMeta> = {
  source: {
    type: 'source',
    label: '数据源',
    group: '源节点',
    kind: '源',
    doc: '选择连接与来源表，声明读取字段、行条件与读取方式；来源决定可读边界。',
    defaultTitle: '数据源',
    defaultConfig: { sourceId: '', object: '', fields: [], readMode: 'snapshot', logic: 'AND', conditions: [] },
  },
  rename: {
    type: 'rename',
    label: '字段映射',
    group: '转换节点',
    kind: '转',
    doc: '把来源字段映射为输出列名；可保留其他字段或只输出已映射字段。',
    defaultTitle: '字段映射',
    defaultConfig: { mappingMode: 'selected', mapping: [] },
  },
  replace: {
    type: 'replace',
    label: '值替换',
    group: '转换节点',
    kind: '转',
    doc: '对单个字段做去空格、大小写、手工值映射或类型转换。',
    defaultTitle: '值替换',
    defaultConfig: { field: '', transform: 'mapping', pairs: [], miss: 'keep' },
  },
  dictionary: {
    type: 'dictionary',
    label: '字典映射',
    group: '转换节点',
    kind: '转',
    doc: '按已发布标准字典把来源取值映射为标准值，未命中可保留或隔离。',
    defaultTitle: '字典映射',
    defaultConfig: { field: '', dictionaryMode: 'manual', pairs: [], miss: 'keep' },
  },
  unit: {
    type: 'unit',
    label: '单位换算',
    group: '转换节点',
    kind: '转',
    doc: '按倍率把数值从来源单位换算到标准单位，可保留原字段并新增列。',
    defaultTitle: '单位换算',
    defaultConfig: { field: '', fromUnit: '', toUnit: '', factor: 1, output: '', precision: 2 },
  },
  calculate: {
    type: 'calculate',
    label: '计算列',
    group: '转换节点',
    kind: '转',
    doc: '用表达式新增列，支持四则运算、括号与 TRIM / ROUND / COALESCE 等函数。',
    defaultTitle: '计算列',
    defaultConfig: { output: '', expression: '' },
  },
  filter: {
    type: 'filter',
    label: '行过滤',
    group: '转换节点',
    kind: '转',
    doc: '按字段条件保留需要的行；条件可为全部满足或任一满足。',
    defaultTitle: '行过滤',
    defaultConfig: { logic: 'AND', conditions: [] },
  },
  dedup: {
    type: 'dedup',
    label: '去重',
    group: '转换节点',
    kind: '转',
    doc: '按业务键保留一行；空键单独隔离或分别保留。',
    defaultTitle: '按业务键保留最新',
    defaultConfig: { keys: [], nullKey: 'isolate' },
  },
  sort: {
    type: 'sort',
    label: '排序',
    group: '转换节点',
    kind: '转',
    doc: '按一个或多个字段排序，并声明空值排在开头还是末尾。',
    defaultTitle: '排序',
    defaultConfig: { sort: [] },
  },
  aggregate: {
    type: 'aggregate',
    label: '行聚合',
    group: '转换节点',
    kind: '转',
    doc: '按分组字段汇总度量，支持求和 / 平均 / 计数 / 去重计数 / 最大 / 最小。',
    defaultTitle: '行聚合',
    defaultConfig: { group: [], measures: [] },
  },
  null: {
    type: 'null',
    label: 'NULL值替换',
    group: '转换节点',
    kind: '转',
    doc: '把空值替换为同类替代值；替代值类型由所选字段决定。',
    defaultTitle: 'NULL值替换',
    defaultConfig: { fields: [], value: '', emptyString: false },
  },
  concat: {
    type: 'concat',
    label: '列合并',
    group: '转换节点',
    kind: '转',
    doc: '按顺序把多个字段拼成一列，可声明分隔符与空值策略。',
    defaultTitle: '列合并',
    defaultConfig: { fields: [], output: '', separator: '-', nullMode: 'skip' },
  },
  quality: {
    type: 'quality',
    label: '质量校验与隔离',
    group: '转换节点',
    kind: '转',
    doc: '在集成执行区校验非空 / 唯一 / 范围 / 枚举 / 条件，坏行隔离、好行继续。',
    defaultTitle: '质量校验与隔离',
    defaultConfig: { failure: 'isolate', rules: [] },
  },
  union: {
    type: 'union',
    label: '追加数据（UNION ALL）',
    group: '合并 / 拼接',
    kind: '拼',
    doc: '把多个输入按输出字段映射纵向追加；缺列可补 NULL 或拒绝本批次。',
    defaultTitle: '追加数据',
    defaultConfig: { columns: [], missingPolicy: 'null', tag: false },
  },
  join: {
    type: 'join',
    label: '关联数据（JOIN）',
    group: '合并 / 拼接',
    kind: '拼',
    doc: '按业务键把左右两路输入横向关联，支持左 / 内 / 右连接。',
    defaultTitle: '关联数据',
    defaultConfig: { how: 'left', keyPairs: [] },
  },
  merge: {
    type: 'merge',
    label: '按权威规则归并',
    group: '合并 / 拼接',
    kind: '拼',
    doc: '同一业务键在多来源出现时按来源优先级取权威值，可声明回退字段。',
    defaultTitle: '按权威规则归并',
    defaultConfig: { keys: [], sourceField: '', priority: [], fallback: [] },
  },
  output: {
    type: 'output',
    label: '输出数据集',
    group: '输出节点',
    kind: '出',
    doc: '声明写入哪个数据集的成员表、稳定业务键与写入方式。',
    defaultTitle: '标准表输出',
    defaultConfig: { datasetId: '', table: '', keyFields: [], write: 'replace' },
  },
}

export const FLOW_PALETTE_GROUPS: Array<{ title: string; types: FlowNodeType[] }> = [
  { title: '源节点', types: ['source'] },
  {
    title: '转换节点',
    types: [
      'rename',
      'replace',
      'dictionary',
      'unit',
      'calculate',
      'filter',
      'dedup',
      'sort',
      'aggregate',
      'null',
      'concat',
      'quality',
    ],
  },
  { title: '合并 / 拼接', types: ['union', 'join', 'merge'] },
  { title: '输出节点', types: ['output'] },
]

export const COMPARE_OPS = ['=', '<>', '>', '>=', '<', '<=', 'IN', 'NOT IN', 'IS NULL', 'IS NOT NULL', 'CONTAINS']
