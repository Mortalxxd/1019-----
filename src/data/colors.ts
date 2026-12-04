export interface ColorStep {
  /** 色阶编号，1–12 */
  step: number
  /** 色值，统一大写 HEX */
  hex: string
  /** 中文用途名称 */
  name: string
  /** 色板卡片中的简短说明 */
  summary: string
  /** 语义用途 */
  usage: string
  /** 推荐使用场景 */
  scenario: string
  /** 使用注意事项 */
  caution: string
}

/**
 * 以品牌主色 #1966FF 为第 9 阶手工建立的 12 阶蓝色体系。
 * 色相保持在 217°–222° 之间，各阶分别调整明度与饱和度，
 * 而不是简单地将主色与白色 / 黑色按固定比例混合。
 *
 * 1–2   极浅背景
 * 3–5   组件背景、悬停与选中
 * 6–8   分隔线、边框与焦点强调
 * 9–10  主要实色背景及其悬停
 * 11–12 强调文字与高对比度文字
 */
export const blueScale: ColorStep[] = [
  {
    step: 1,
    hex: '#F5F9FF',
    name: '应用背景',
    summary: '页面浅底',
    usage: '应用背景',
    scenario: '页面或容器最底层的极浅蓝色背景区域',
    caution: '避免在其上直接放置低对比度的浅色文字',
  },
  {
    step: 2,
    hex: '#ECF3FF',
    name: '柔和背景',
    summary: '局部容器',
    usage: '柔和背景',
    scenario: '卡片内部的辅助容器、局部背景分组',
    caution: '与 01 阶搭配时保持轻微但可辨认的层次',
  },
  {
    step: 3,
    hex: '#DCEAFF',
    name: '组件背景',
    summary: '轻量识别',
    usage: '组件默认背景',
    scenario: '标签、提示条等需要轻量颜色识别的组件背景',
    caution: '适用于非关键信息容器，不承担主要操作',
  },
  {
    step: 4,
    hex: '#C9DDFF',
    name: '悬停背景',
    summary: '悬停反馈',
    usage: '悬停背景',
    scenario: '浅色组件的悬停反馈、列表项强调',
    caution: '仅表达交互反馈，不代表选中状态',
  },
  {
    step: 5,
    hex: '#B5CFFF',
    name: '选中背景',
    summary: '激活状态',
    usage: '选中背景',
    scenario: '选中、激活或强调的浅色状态',
    caution: '需配合 9 阶或 11 阶文字、图标表达选中',
  },
  {
    step: 6,
    hex: '#9BBDFF',
    name: '弱边框',
    summary: '分隔线',
    usage: '弱边框',
    scenario: '分隔线、非交互元素边框',
    caution: '不用于可交互控件的边框',
  },
  {
    step: 7,
    hex: '#79A4FF',
    name: '交互边框',
    summary: '输入框',
    usage: '交互边框',
    scenario: '输入框、可交互组件的默认边框识别',
    caution: '聚焦时建议切换至 8 阶或 9 阶',
  },
  {
    step: 8,
    hex: '#4C86FF',
    name: '强调边框',
    summary: '聚焦轮廓',
    usage: '强调边框',
    scenario: '悬停边框、重点轮廓、聚焦环',
    caution: '不替代阴影层级或错误状态色',
  },
  {
    step: 9,
    hex: '#1966FF',
    name: '品牌主色',
    summary: '主要操作',
    usage: '品牌主色',
    scenario: '主要按钮、关键操作、品牌强调',
    caution: '固定为品牌主色，不随意替换或调整',
  },
  {
    step: 10,
    hex: '#0D53E5',
    name: '主色悬停',
    summary: '悬停状态',
    usage: '主色悬停',
    scenario: '品牌主色组件的悬停状态',
    caution: '与 9 阶保持清晰的状态差异',
  },
  {
    step: 11,
    hex: '#0E44C0',
    name: '强调文字',
    summary: '蓝色文字',
    usage: '强调文字',
    scenario: '浅色背景上适合展示的蓝色强调文字',
    caution: '实际搭配需验证对比度',
  },
  {
    step: 12,
    hex: '#0B2B6E',
    name: '高对比文字',
    summary: '深色文字',
    usage: '高对比度文字',
    scenario: '需要更高文字对比度的蓝色文字场景',
    caution: '实际搭配需验证对比度',
  },
]

/**
 * 中性色 12 阶色板，取值来自安驾融合平台 Figma「颜色设计规范说明」。
 * 中性色承担界面中的背景、容器、边框和文字层级。
 *
 * 1–2   页面与容器背景
 * 3–5   组件背景、悬停与选中
 * 6–8   分隔线、边框与禁用文字
 * 9–11  占位文字、辅助文字与次要正文
 * 12    主要正文与标题
 */
export const neutralScale: ColorStep[] = [
  {
    step: 1,
    hex: '#FCFCFD',
    name: '极浅背景',
    summary: '页面浅底',
    usage: '极浅背景',
    scenario: '页面最底层、卡片内的浅色分区',
    caution: '与纯白背景搭配时层次较弱，需结合边框使用',
  },
  {
    step: 2,
    hex: '#F6F7FB',
    name: '柔和背景',
    summary: '页面背景',
    usage: '柔和背景',
    scenario: '页面背景、表格斑马纹、局部容器',
    caution: '大面使用时应保证前景文字对比度',
  },
  {
    step: 3,
    hex: '#EFF0F3',
    name: '组件背景',
    summary: '组件浅底',
    usage: '组件背景',
    scenario: '输入框前缀、标签、表头等组件背景',
    caution: '不与 2 阶背景直接叠放造成层次混乱',
  },
  {
    step: 4,
    hex: '#E7E8EC',
    name: '悬停背景',
    summary: '悬停反馈',
    usage: '悬停背景',
    scenario: '列表项、菜单项的悬停反馈',
    caution: '仅表达交互反馈，不代表选中状态',
  },
  {
    step: 5,
    hex: '#E0E1E6',
    name: '选中背景',
    summary: '选中状态',
    usage: '选中背景',
    scenario: '中性色选中、禁用状态的浅色底',
    caution: '选中态需同时提供文字或图标提示',
  },
  {
    step: 6,
    hex: '#D8D9E0',
    name: '弱边框',
    summary: '分隔线',
    usage: '弱边框',
    scenario: '分割线、非交互元素边框',
    caution: '不用于可交互控件的默认边框',
  },
  {
    step: 7,
    hex: '#CDCED6',
    name: '交互边框',
    summary: '输入框',
    usage: '交互边框',
    scenario: '输入框、可交互组件的默认边框',
    caution: '聚焦时需切换至品牌色边框',
  },
  {
    step: 8,
    hex: '#B9BBC5',
    name: '强调边框',
    summary: '禁用文字',
    usage: '强调边框 / 禁用文字',
    scenario: '悬停边框、禁用态文字与图标',
    caution: '不用于正文与关键信息',
  },
  {
    step: 9,
    hex: '#8B8D97',
    name: '占位文字',
    summary: '占位符',
    usage: '占位文字',
    scenario: '输入框占位符、辅助图标',
    caution: '不用于需要长期阅读的正文',
  },
  {
    step: 10,
    hex: '#81828C',
    name: '辅助文字',
    summary: '辅助信息',
    usage: '辅助文字',
    scenario: '说明文字、次要信息、时间戳',
    caution: '浅色背景上需验证对比度',
  },
  {
    step: 11,
    hex: '#62636B',
    name: '次要正文',
    summary: '正文次要',
    usage: '次要正文',
    scenario: '正文、列表内容、表单说明',
    caution: '与 12 阶搭配建立文字层级',
  },
  {
    step: 12,
    hex: '#1E1F24',
    name: '主要文字',
    summary: '标题正文',
    usage: '主要文字',
    scenario: '页面标题、正文、关键数据',
    caution: '避免大面积使用纯黑，保持中性偏冷',
  },
]

interface FunctionalStepMeta {
  name: string
  summary: string
  usage: string
  scenario: string
  caution: string
}

const FUNCTIONAL_STEP_META: FunctionalStepMeta[] = [
  {
    name: '极浅背景',
    summary: '页面浅底',
    usage: '极浅背景',
    scenario: '页面或容器最底层的极浅色背景',
    caution: '避免在其上直接放置低对比度浅色文字',
  },
  {
    name: '柔和背景',
    summary: '局部容器',
    usage: '柔和背景',
    scenario: '卡片内部的辅助容器、局部背景分组',
    caution: '与 01 阶搭配时保持轻微但可辨认的层次',
  },
  {
    name: '组件背景',
    summary: '轻量识别',
    usage: '组件默认背景',
    scenario: '标签、提示条等需要轻量状态识别的组件背景',
    caution: '适用于非关键信息容器，不承担主要操作',
  },
  {
    name: '悬停背景',
    summary: '悬停反馈',
    usage: '悬停背景',
    scenario: '浅色状态组件的悬停反馈、列表项强调',
    caution: '仅表达交互反馈，不代表选中状态',
  },
  {
    name: '选中背景',
    summary: '激活状态',
    usage: '选中背景',
    scenario: '选中、激活或强调的浅色状态',
    caution: '需配合 11 阶文字或图标表达选中',
  },
  {
    name: '弱边框',
    summary: '分隔线',
    usage: '弱边框',
    scenario: '分隔线、非交互元素边框',
    caution: '不用于可交互控件的边框',
  },
  {
    name: '交互边框',
    summary: '输入框',
    usage: '交互边框',
    scenario: '输入框、可交互组件的默认边框识别',
    caution: '聚焦时建议切换至 8 阶或 9 阶',
  },
  {
    name: '强调边框',
    summary: '聚焦轮廓',
    usage: '强调边框',
    scenario: '悬停边框、重点轮廓、聚焦环',
    caution: '不替代阴影层级或其他功能状态色',
  },
  {
    name: '主色',
    summary: '主要操作',
    usage: '主色',
    scenario: '实色背景、主要状态标识、关键操作',
    caution: '固定为该功能色的基准色，不随意替换',
  },
  {
    name: '主色悬停',
    summary: '悬停状态',
    usage: '主色悬停',
    scenario: '实色功能组件的悬停状态',
    caution: '与 9 阶保持清晰的状态差异',
  },
  {
    name: '强调文字',
    summary: '文字与图标',
    usage: '强调文字',
    scenario: '浅色背景上适合展示的功能色文字与图标',
    caution: '实际搭配需验证对比度',
  },
  {
    name: '高对比文字',
    summary: '深色文字',
    usage: '高对比度文字',
    scenario: '需要更高文字对比度的功能色文字场景',
    caution: '实际搭配需验证对比度',
  },
]

function createFunctionalScale(hexes: string[], label: string): ColorStep[] {
  return hexes.map((hex, index) => {
    const meta = FUNCTIONAL_STEP_META[index]
    const isBase = index === 8
    return {
      step: index + 1,
      hex,
      name: isBase ? `${label}主色` : meta.name,
      summary: meta.summary,
      usage: isBase ? `${label}主色` : meta.usage,
      scenario: isBase ? `${label}实色背景、主要状态标识与关键操作` : meta.scenario,
      caution: meta.caution,
    }
  })
}

/** 成功色 12 阶，用于已完成、已通过、操作成功、正常状态 */
export const successScale: ColorStep[] = createFunctionalScale(
  [
    '#FBFEFC',
    '#F4FBF6',
    '#E6F6EB',
    '#D6F1DF',
    '#C4E8D1',
    '#ADDDC0',
    '#8ECEAA',
    '#5BB98B',
    '#30A46C',
    '#2B9A66',
    '#218358',
    '#193B2D',
  ],
  '成功色',
)

/** 警告色 12 阶，用于临期提醒、待处理、需要关注、一般预警 */
export const warningScale: ColorStep[] = createFunctionalScale(
  [
    '#FFFCF7',
    '#FFF8EC',
    '#FFF2DE',
    '#FFEBD1',
    '#FFE3BF',
    '#FBD4AB',
    '#F5C18E',
    '#EFB178',
    '#EB8D2F',
    '#DE7E21',
    '#B86116',
    '#5F2F0D',
  ],
  '警告色',
)

/** 危险色 12 阶，用于操作失败、异常、严重风险、超期问题 */
export const dangerScale: ColorStep[] = createFunctionalScale(
  [
    '#FFFCFC',
    '#FFF7F7',
    '#FEEBEC',
    '#FFDBDC',
    '#FFCDCE',
    '#FDBDBE',
    '#F4A9AA',
    '#EB8E90',
    '#E5484D',
    '#DC3E42',
    '#C72A2F',
    '#641723',
  ],
  '危险色',
)

export interface FunctionalColor {
  key: 'success' | 'warning' | 'danger'
  name: string
  hex: string
  usage: string
  description: string
  scale: ColorStep[]
}

export const functionalColors: FunctionalColor[] = [
  {
    key: 'success',
    name: '成功色',
    hex: successScale[8].hex,
    usage: '已完成、已通过、操作成功、正常状态',
    description: '表达正向结果与正常状态，不用于普通强调或品牌展示。',
    scale: successScale,
  },
  {
    key: 'warning',
    name: '警告色',
    hex: warningScale[8].hex,
    usage: '临期提醒、待处理、需要关注、一般预警',
    description: '提示需要关注但尚未造成失败的信息，避免与成功色混用。',
    scale: warningScale,
  },
  {
    key: 'danger',
    name: '危险色',
    hex: dangerScale[8].hex,
    usage: '操作失败、异常、严重风险、超期问题',
    description: '表达阻断性错误与高风险操作，需配合清晰的解决指引。',
    scale: dangerScale,
  },
]

export interface ChartColor {
  /** 系列序号，1 起 */
  index: number
  /** 色值，统一大写 HEX */
  hex: string
  /** 色相名称，用于图表色板展示 */
  name: string
}

/**
 * 图表亮色板：前 8 位是中台语义主色（主题蓝 / 青 / 成功绿 / 警告橙 / 危险红 / 粉 / 紫 / 黄绿），
 * 9–12 位是系列超过 8 条时的兜底色。与 `global.css` 的 `--color-chart-1..12` 逐位对应，
 * 改色值两处同时改。
 */
export const chartPalette: ChartColor[] = [
  { index: 1, hex: '#1966FF', name: '主题蓝' },
  { index: 2, hex: '#0FA3B1', name: '青' },
  { index: 3, hex: '#30A46C', name: '绿' },
  { index: 4, hex: '#EB8D2F', name: '橙' },
  { index: 5, hex: '#E5484D', name: '红' },
  { index: 6, hex: '#D6559B', name: '粉' },
  { index: 7, hex: '#7C5CD6', name: '紫' },
  { index: 8, hex: '#6E9F18', name: '黄绿' },
  { index: 9, hex: '#0E9384', name: '深青' },
  { index: 10, hex: '#4F6BED', name: '靛' },
  { index: 11, hex: '#9A6A2E', name: '棕' },
  { index: 12, hex: '#6B7280', name: '中性' },
]

/**
 * 图表暗色板：直接取低代码平台大屏「深蓝科技」主题的 12 色板，
 * 保证规范站看到的暗色图表与大屏真实长相一致。
 */
export const chartPaletteDark: ChartColor[] = [
  { index: 1, hex: '#4D91FF', name: '蓝' },
  { index: 2, hex: '#39D8BF', name: '青' },
  { index: 3, hex: '#F5C45C', name: '黄' },
  { index: 4, hex: '#F07575', name: '红' },
  { index: 5, hex: '#9F8CFA', name: '紫' },
  { index: 6, hex: '#52BDE8', name: '天蓝' },
  { index: 7, hex: '#3FA9D8', name: '湖蓝' },
  { index: 8, hex: '#7ED6A5', name: '绿' },
  { index: 9, hex: '#E8A33D', name: '橙' },
  { index: 10, hex: '#D966B0', name: '粉' },
  { index: 11, hex: '#8B9ECF', name: '灰蓝' },
  { index: 12, hex: '#5FBFA8', name: '墨绿' },
]

export const brandStep = blueScale[8]

export const brandPrimary = {
  token: 'Brand Primary',
  name: '品牌主题色',
  hex: brandStep.hex,
  usage: '主要操作、品牌强调、关键交互',
  source: '主题色第 9 阶',
}

/** HEX 转 RGB 字符串，如 "#1966FF" -> "25, 102, 255" */
export function hexToRgb(hex: string): string {
  const value = hex.replace('#', '')
  const r = parseInt(value.slice(0, 2), 16)
  const g = parseInt(value.slice(2, 4), 16)
  const b = parseInt(value.slice(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

/** 计算 WCAG 相对亮度 */
function relativeLuminance(hex: string): number {
  const value = hex.replace('#', '')
  const channels = [0, 2, 4].map((start) => parseInt(value.slice(start, start + 2), 16) / 255)
  const linear = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4),
  )
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
}

/** 计算两个色值的 WCAG 对比度，返回 1–21 的数值 */
export function contrastRatio(foreground: string, background: string): number {
  const first = relativeLuminance(foreground)
  const second = relativeLuminance(background)
  const lighter = Math.max(first, second)
  const darker = Math.min(first, second)
  return (lighter + 0.05) / (darker + 0.05)
}

/** 根据背景亮度选择更易辨认的深色或浅色文字 */
export function readableTextColor(hex: string): string {
  return contrastRatio('#1D2129', hex) >= contrastRatio('#FFFFFF', hex) ? '#1D2129' : '#FFFFFF'
}
