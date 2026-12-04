import type { ColorStep } from './colors'
import { blueScale, dangerScale, neutralScale, successScale, warningScale } from './colors'

export interface TokenItem {
  /** 变量名 */
  token: string
  /** 中文名称 */
  name: string
  /** 变量值 */
  value: string
  /** 使用说明 */
  usage: string
}

export interface TokenGroup {
  key: string
  title: string
  description: string
  items: TokenItem[]
}

/** 12 阶色阶的 5 层职责分组，依据 Radix Colors 的浅色主题语义划分 */
export interface RadixLayer {
  key: string
  title: string
  range: string
  description: string
  steps: number[]
}

export const RADIX_LAYERS: RadixLayer[] = [
  {
    key: 'background',
    title: '背景层',
    range: '1–2',
    description: '决定页面与容器之间的背景层次，低阶只用于大面积浅色背景。',
    steps: [1, 2],
  },
  {
    key: 'interactive',
    title: '交互背景层',
    range: '3–5',
    description: '3 默认、4 悬停、5 选中，用于让用户感知组件的状态变化。',
    steps: [3, 4, 5],
  },
  {
    key: 'border',
    title: '边框层',
    range: '6–8',
    description: '从弱分隔线过渡到更醒目的交互边框与焦点提示。',
    steps: [6, 7, 8],
  },
  {
    key: 'solid',
    title: '实色操作层',
    range: '9–10',
    description: '9 实色默认、10 实色悬停，用于主按钮、状态标记等高强调操作。',
    steps: [9, 10],
  },
  {
    key: 'text',
    title: '文本层',
    range: '11–12',
    description: '同色系文字层级；普通正文仍采用独立的中性色文本系统。',
    steps: [11, 12],
  },
]

/** 浅色主题下每一阶的语义职责 */
export interface RadixStepRole {
  step: number
  layer: string
  name: string
  usage: string
  example: string
}

export const RADIX_STEP_ROLES: RadixStepRole[] = [
  { step: 1, layer: 'background', name: '应用背景', usage: '最底层的页面背景', example: '页面底色、工作区背景' },
  { step: 2, layer: 'background', name: '柔和背景', usage: '轻微区分的背景', example: '浅色区域、辅助容器、画布背景' },
  { step: 3, layer: 'interactive', name: '组件默认背景', usage: '组件普通状态', example: '轻量按钮、菜单项默认背景' },
  { step: 4, layer: 'interactive', name: '组件悬停背景', usage: 'Hover（鼠标悬停）', example: '菜单项、轻量按钮悬停' },
  {
    step: 5,
    layer: 'interactive',
    name: '激活 / 选中背景',
    usage: 'Active（激活）、Selected（选中）',
    example: '选中菜单、选中页签、选中列表项',
  },
  { step: 6, layer: 'border', name: '柔和边框', usage: '非交互元素的轻边框', example: '卡片分隔线、面板边框' },
  { step: 7, layer: 'border', name: '组件边框', usage: '交互组件边框、焦点环', example: '输入框边框、选择器边框' },
  { step: 8, layer: 'border', name: '强调边框', usage: '悬停边框、较强焦点表现', example: '输入框悬停边框、交互元素强调' },
  { step: 9, layer: 'solid', name: '实色背景', usage: '最具代表性的纯色强调', example: '主按钮、主要品牌色、状态标记' },
  { step: 10, layer: 'solid', name: '实色悬停背景', usage: '实色组件悬停', example: '主按钮悬停、实色操作控件悬停' },
  { step: 11, layer: 'text', name: '低对比度文本', usage: '次级但可读的文字', example: '同色系提示文字、辅助状态文字' },
  {
    step: 12,
    layer: 'text',
    name: '高对比度文本',
    usage: '同色系最强调的文字',
    example: '强调文字、标题、需要高辨识度的内容',
  },
]

/** 功能色共用的语义变量命名，第 1 阶不设变量，页面背景走中性色 */
export interface SemanticStep {
  step: number
  suffix: string
  name: string
  usage: string
}

export const SEMANTIC_STEP_MAP: SemanticStep[] = [
  { step: 2, suffix: 'bg-subtle', name: '轻量背景', usage: '浅色区域、轻量提示容器' },
  { step: 3, suffix: 'bg', name: '默认轻量组件背景', usage: '轻量按钮、菜单项默认背景' },
  { step: 4, suffix: 'bg-hover', name: '轻量组件悬停', usage: '菜单项、轻量按钮悬停' },
  { step: 5, suffix: 'bg-selected', name: '选中背景', usage: '选中菜单、选中页签、选中列表项' },
  { step: 6, suffix: 'border-subtle', name: '柔和边框', usage: '卡片分隔线、面板边框' },
  { step: 7, suffix: 'border', name: '交互边框', usage: '输入框、选择器默认边框' },
  { step: 8, suffix: 'border-hover', name: '强调边框', usage: '输入框悬停边框、聚焦强调' },
  { step: 9, suffix: 'solid', name: '实色背景', usage: '主按钮、状态标记、品牌强调' },
  { step: 10, suffix: 'solid-hover', name: '实色悬停背景', usage: '主按钮悬停、实色控件悬停' },
  { step: 11, suffix: 'text', name: '同色系辅助文字', usage: '提示文字、辅助状态文字' },
  { step: 12, suffix: 'text-strong', name: '同色系强调文字', usage: '强调文字、需要高辨识度的内容' },
]

export interface SemanticToken extends TokenItem {
  /** 对应色阶 */
  step: number
}

function createSemanticTokens(prefix: string, label: string, scale: ColorStep[]): SemanticToken[] {
  return SEMANTIC_STEP_MAP.map((item) => ({
    token: `color-${prefix}-${item.suffix}`,
    name: `${label} · ${item.name}`,
    value: scale[item.step - 1].hex,
    usage: item.usage,
    step: item.step,
  }))
}

export const primarySemanticTokens = createSemanticTokens('primary', '品牌色', blueScale)
export const successSemanticTokens = createSemanticTokens('success', '成功色', successScale)
export const warningSemanticTokens = createSemanticTokens('warning', '警告色', warningScale)
export const dangerSemanticTokens = createSemanticTokens('danger', '危险色', dangerScale)

/** 标签专用色板：10 个色调对应 10 类列表状态，每个色调只取 4 档 */
export interface TagToneToken {
  key: string
  /** 色名 */
  name: string
  /** 对应业务状态 */
  status: string
  /** 典型场景 */
  usage: string
}

export const tagTones: TagToneToken[] = [
  { key: 'orange', name: '橙', status: '待接单', usage: '新工单未分配、待抢单' },
  { key: 'blue', name: '蓝', status: '进行中', usage: '处理中、执行中的常规工单' },
  { key: 'purple', name: '紫', status: '待审核', usage: '等待审核、审批、复核' },
  { key: 'green', name: '绿', status: '已完成', usage: '已完成、已通过、正常' },
  { key: 'amber', name: '琥珀', status: '待处理', usage: '需要跟进、临期提醒' },
  { key: 'cyan', name: '青', status: '运输中', usage: '在途、运输、流转中' },
  { key: 'pink', name: '粉', status: '待回访', usage: '待回访、待评价、客服跟进' },
  { key: 'sky', name: '天蓝', status: '已派单', usage: '已分配、已派单、已指派' },
  { key: 'lime', name: '黄绿', status: '已归档', usage: '已归档、已关闭、历史数据' },
  { key: 'red', name: '红', status: '已异常', usage: '异常、失败、超期、需介入' },
]

/** 返回标签色调的变量名，例如 color-tag-blue-bg */
export function tagToken(key: string, part: 'bg' | 'border' | 'solid' | 'text'): string {
  return `color-tag-${key}-${part}`
}

export const linkTokens: TokenItem[] = [
  { token: 'color-link', name: '链接色', value: blueScale[10].hex, usage: '文字链接默认状态，取第 11 阶' },
  { token: 'color-link-hover', name: '链接悬停', value: blueScale[11].hex, usage: '文字链接悬停状态，取第 12 阶' },
  { token: 'color-link-active', name: '链接按下', value: blueScale[11].hex, usage: '文字链接按下状态，取第 12 阶' },
]

export const borderColorTokens: TokenItem[] = [
  {
    token: 'color-border-1',
    name: '边框 1',
    value: neutralScale[4].hex,
    usage: '第 5 阶：表头下边框、禁用控件等最弱分隔',
  },
  {
    token: 'color-border-2',
    name: '边框 2',
    value: neutralScale[5].hex,
    usage: '第 6 阶：输入框、选择器等控件常规边框，面板与全边框表格',
  },
  {
    token: 'color-border-3',
    name: '边框 3',
    value: neutralScale[6].hex,
    usage: '第 7 阶：虚线按钮边框、需要更强分隔的容器',
  },
  {
    token: 'color-border-4',
    name: '边框 4',
    value: neutralScale[7].hex,
    usage: '第 8 阶：最强的中性分隔线，语义与禁用文字一致',
  },
]

export const fillTokens: TokenItem[] = [
  { token: 'color-fill-1', name: '填充 1', value: neutralScale[1].hex, usage: '第 2 阶：页面浅色分区' },
  { token: 'color-fill-2', name: '填充 2', value: neutralScale[2].hex, usage: '第 3 阶：组件默认填充、次要按钮' },
  { token: 'color-fill-3', name: '填充 3', value: neutralScale[3].hex, usage: '第 4 阶：组件悬停填充' },
  { token: 'color-fill-4', name: '填充 4', value: neutralScale[4].hex, usage: '第 5 阶：选中、按下填充' },
]

export const textTokens: TokenItem[] = [
  { token: 'color-text-1', name: '文字 1', value: neutralScale[11].hex, usage: '第 12 阶：标题、正文、关键数据' },
  { token: 'color-text-2', name: '文字 2', value: neutralScale[10].hex, usage: '第 11 阶：正文、列表内容' },
  { token: 'color-text-2-weak', name: '文字 2 弱', value: neutralScale[9].hex, usage: '第 10 阶：辅助说明、弹窗关闭图标' },
  { token: 'color-text-3', name: '文字 3', value: neutralScale[8].hex, usage: '第 9 阶：占位符、说明文字' },
  { token: 'color-text-4', name: '文字 4', value: neutralScale[7].hex, usage: '第 8 阶：禁用文字、辅助图标' },
]

export const backgroundTokens: TokenItem[] = [
  { token: 'color-bg-white', name: '纯白背景', value: '#FFFFFF', usage: '卡片、弹窗、内容区' },
  { token: 'color-bg-1', name: '背景 1', value: '#F7F8FA', usage: '应用页面底色，独立中性色' },
  { token: 'color-bg-2', name: '背景 2', value: neutralScale[0].hex, usage: '第 1 阶：页面最底层背景' },
  { token: 'color-bg-3', name: '背景 3', value: neutralScale[1].hex, usage: '第 2 阶：页面内浅色分区' },
  { token: 'color-bg-4', name: '背景 4', value: neutralScale[2].hex, usage: '第 3 阶：表头、组件底' },
  { token: 'color-bg-5', name: '背景 5', value: neutralScale[4].hex, usage: '第 5 阶：悬停、选中背景' },
]

export const neutralColorGroups: TokenGroup[] = [
  {
    key: 'border',
    title: '边框颜色',
    description: '按中性色由浅到深编号，第 1–4 号分别对应中性色第 5–8 阶。',
    items: borderColorTokens,
  },
  {
    key: 'fill',
    title: '填充颜色',
    description: '来自中性色第 2–5 阶：默认填充、悬停填充与选中填充。',
    items: fillTokens,
  },
  {
    key: 'text',
    title: '文字颜色',
    description: '正文与辅助文字使用中性色文本系统，对应第 8–12 阶。',
    items: textTokens,
  },
  {
    key: 'background',
    title: '背景颜色',
    description: '页面、卡片与分区背景对应中性色第 1–5 阶。',
    items: backgroundTokens,
  },
]

/** 标签切换展示的五套 12 阶色板 */
export interface ScalePalette {
  key: string
  label: string
  rawPrefix: string
  semanticPrefix: string | null
  description: string
  scale: ColorStep[]
}

export const scalePalettes: ScalePalette[] = [
  {
    key: 'blue',
    label: '品牌蓝',
    rawPrefix: 'blue',
    semanticPrefix: 'primary',
    description: `第 9 阶固定为品牌主色 ${blueScale[8].hex}，承担主按钮与品牌强调。`,
    scale: blueScale,
  },
  {
    key: 'gray',
    label: '中性灰',
    rawPrefix: 'gray',
    semanticPrefix: null,
    description: '承担页面背景、容器、边框与文字层级，是后台使用量最大的色板。',
    scale: neutralScale,
  },
  {
    key: 'green',
    label: '成功绿',
    rawPrefix: 'green',
    semanticPrefix: 'success',
    description: '用于已完成、已通过、操作成功与正常状态。',
    scale: successScale,
  },
  {
    key: 'yellow',
    label: '警告黄',
    rawPrefix: 'yellow',
    semanticPrefix: 'warning',
    description: '用于临期提醒、待处理与需要关注，第 9 阶需搭配深色文字。',
    scale: warningScale,
  },
  {
    key: 'red',
    label: '危险红',
    rawPrefix: 'red',
    semanticPrefix: 'danger',
    description: '用于操作失败、异常、严重风险与超期问题。',
    scale: dangerScale,
  },
]

const NEUTRAL_STEP_TOKENS: Record<number, string[]> = {
  1: ['color-bg-2'],
  2: ['color-bg-3', 'color-fill-1'],
  3: ['color-bg-4', 'color-fill-2'],
  4: ['color-fill-3'],
  5: ['color-bg-5', 'color-fill-4'],
  6: ['color-border-2'],
  7: ['color-border-3'],
  8: ['color-border-4', 'color-text-4'],
  9: ['color-text-3'],
  10: [],
  11: ['color-text-2'],
  12: ['color-text-1'],
}

/** 返回某一阶色阶对应的语义变量，第 1 阶与中性色第 10 阶可能没有变量 */
export function semanticTokenForStep(palette: ScalePalette, step: number): string[] {
  if (palette.semanticPrefix) {
    const item = SEMANTIC_STEP_MAP.find((entry) => entry.step === step)
    return item ? [`color-${palette.semanticPrefix}-${item.suffix}`] : []
  }
  return NEUTRAL_STEP_TOKENS[step] ?? []
}

export const fontFamilyTokens: TokenItem[] = [
  {
    token: 'font-family-base',
    name: '基础字体',
    value: "PingFang SC, Microsoft YaHei, system-ui, sans-serif",
    usage: '界面正文、标题与表单',
  },
  {
    token: 'font-family-mono',
    name: '等宽字体',
    value: 'SFMono-Regular, Consolas, Menlo, monospace',
    usage: '暂不应用，后续用于色值、编号与代码',
  },
]

export const fontSizeTokens: TokenItem[] = [
  { token: 'font-size-caption', name: '辅助文字', value: '14px', usage: '辅助说明、标签、表头、时间戳' },
  { token: 'font-size-body', name: '正文', value: '14px', usage: '界面默认正文、表单与列表内容' },
  { token: 'font-size-title-1', name: '标题 1', value: '16px', usage: '卡片标题、分区标题' },
  { token: 'font-size-dialog-title', name: '弹窗标题', value: '17px', usage: '抽屉弹窗、居中弹窗的标题' },
  { token: 'font-size-title-2', name: '标题 2', value: '20px', usage: '页面内一级标题' },
  { token: 'font-size-title-3', name: '标题 3', value: '24px', usage: '页面主标题' },
  { token: 'font-size-display-1', name: '展示', value: '36px', usage: '数据看板、关键指标' },
]

export const fontWeightTokens: TokenItem[] = [
  { token: 'font-weight-light', name: '细体', value: '300', usage: '大号展示文字的辅助层级' },
  { token: 'font-weight-regular', name: '常规', value: '400', usage: '正文与表单默认字重' },
  { token: 'font-weight-medium', name: '中等', value: '500', usage: '强调正文、选中态文字' },
  { token: 'font-weight-semibold', name: '半粗', value: '600', usage: '标题、关键数据' },
  { token: 'font-weight-bold', name: '粗体', value: '700', usage: '仅用于需要强强调的短文本' },
]

export const sizeTokens: TokenItem[] = [
  { token: '--space-1', name: '间距 1', value: '4px', usage: '图标与文字的最小间隔' },
  { token: '--space-2', name: '间距 2', value: '8px', usage: '标签内边距、紧密元素间距' },
  { token: '--space-3', name: '间距 3', value: '12px', usage: '表单项内部间距' },
  { token: '--space-4', name: '间距 4', value: '16px', usage: '卡片内边距、常规元素间距' },
  { token: '--space-5', name: '间距 5', value: '20px', usage: '卡片间距、分组间距' },
  { token: '--space-6', name: '间距 6', value: '24px', usage: '页面区块间距' },
  { token: '--space-7', name: '间距 7', value: '32px', usage: '大区块内边距' },
  { token: '--space-8', name: '间距 8', value: '40px', usage: '页面级留白' },
]

export const componentSizeTokens: TokenItem[] = [
  { token: '--size-control-mini', name: '迷你', value: '24px', usage: '表格内操作、紧凑工具栏' },
  { token: '--size-control-sm', name: '小', value: '28px', usage: '次要按钮、标签页' },
  { token: '--size-control', name: '默认', value: '32px', usage: '常规按钮、输入框、选择器' },
  { token: '--size-control-lg', name: '大', value: '40px', usage: '登录表单、单字段录入页' },
]

/** 表格行高与正文行高：默认 48 / 紧凑 44，正文行高 22 */
/** 行高：正文沿用 --size-line，此处补标题与长文两档倍数 */
export const lineHeightTokens: TokenItem[] = [
  { token: '--size-line', name: '正文行高', value: '22px', usage: '14px 字号的标准行高，正文与表单统一使用' },
  { token: '--line-height-tight', name: '标题行高', value: '1.25', usage: '标题、数字大字，收紧行距让层级更清晰' },
  { token: '--line-height-relaxed', name: '长文行高', value: '1.7', usage: '说明段落、多行辅助文字' },
]

export const rowSizeTokens: TokenItem[] = [
  { token: '--size-row', name: '表格行高', value: '48px', usage: '列表页默认行高，信息可读性优先' },
  { token: '--size-row-compact', name: '表格行高 · 紧凑', value: '44px', usage: '列多、需要一屏看更多时切换' },
  { token: '--size-line', name: '正文行高', value: '22px', usage: '14px 字号对应的标准行高' },
]

/** 图表色阶：由既有标签实色组合，不引入新色值，暗色下自动重映射 */
export const chartTokens: TokenItem[] = [
  { token: '--chart-1', name: '图表 1', value: '主题色 9 阶', usage: '首序列 / 主指标' },
  { token: '--chart-2', name: '图表 2', value: '青 · 实色', usage: '第二序列' },
  { token: '--chart-3', name: '图表 3', value: '绿 · 实色', usage: '第三序列 / 正向' },
  { token: '--chart-4', name: '图表 4', value: '琥珀 · 实色', usage: '第四序列 / 需注意' },
  { token: '--chart-5', name: '图表 5', value: '紫 · 实色', usage: '第五序列' },
  { token: '--chart-6', name: '图表 6', value: '天蓝 · 实色', usage: '第六序列' },
  { token: '--chart-7', name: '图表 7', value: '粉 · 实色', usage: '第七序列' },
  { token: '--chart-8', name: '图表 8', value: '辅助文字色', usage: '兜底 / 「其他」类目' },
]

export const layoutSizeTokens: TokenItem[] = [
  { token: 'layout-topbar', name: '顶部标题栏', value: '64px', usage: '全站顶部高度，承载 Logo、一级目录与账号' },
  { token: 'layout-sidebar', name: '左侧目录', value: '240px', usage: '桌面端左侧目录宽度，展示二三级目录' },
  { token: 'layout-content', name: '内容区最大宽度', value: '1200px', usage: '规范页内容区上限' },
  { token: 'layout-padding', name: '内容区左右留白', value: '40px', usage: '桌面端页面左右内边距' },
]

export const borderWidthTokens: TokenItem[] = [
  { token: 'border-width-1', name: '边框 1', value: '1px', usage: '卡片、输入框、分割线' },
  { token: 'border-width-2', name: '边框 2', value: '2px', usage: '选中态、重点容器' },
  { token: 'border-width-3', name: '边框 3', value: '3px', usage: '强调条、进度指示' },
]

export const radiusTokens: TokenItem[] = [
  { token: 'radius-none', name: '直角', value: '0', usage: '表格、紧贴容器的区域' },
  { token: 'radius-sm', name: '小圆角', value: '4px', usage: '按钮、输入框、标签' },
  { token: 'radius-md', name: '中圆角', value: '6px', usage: '菜单、下拉面板、提示条' },
  { token: 'radius-lg', name: '大圆角', value: '8px', usage: '卡片、弹窗、抽屉' },
  { token: 'radius-xl', name: '超大圆角', value: '12px', usage: '重点卡片、品牌容器' },
  { token: 'radius-circle', name: '圆形', value: '50%', usage: '头像、状态点、圆形图标' },
]

export const shadowTokens: TokenItem[] = [
  { token: 'shadow-none', name: '无阴影', value: 'none', usage: '默认容器，使用边框区分层级' },
  { token: 'shadow-special', name: '特殊阴影', value: '0 0 1px rgba(0, 0, 0, 0.3)', usage: '需要极轻描边的浮层' },
  { token: 'shadow-1', name: '阴影 1', value: '0 -2px 5px rgba(0, 0, 0, 0.1)', usage: '向上展开的浮层' },
  { token: 'shadow-2', name: '阴影 2', value: '0 0 10px rgba(0, 0, 0, 0.1)', usage: '下拉菜单、气泡卡片' },
  { token: 'shadow-3', name: '阴影 3', value: '0 0 20px rgba(0, 0, 0, 0.1)', usage: '弹窗、抽屉等高层级容器' },
  { token: 'shadow-sm', name: '轻阴影', value: '0 2px 8px rgba(29, 33, 41, 0.06)', usage: '卡片悬浮、轻量浮层' },
  {
    token: 'shadow-hover',
    name: '悬停阴影',
    value: '0 6px 16px rgba(29, 33, 41, 0.10)',
    usage: '可点击卡片的悬停反馈',
  },
]
