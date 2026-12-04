/**
 * 大屏配置的数据契约。
 *
 * 口径逐项取自原型 `资源/screen-contract.js`（registry / SCREEN_THEMES / component / empty /
 * makeTemplate / validate / applyThemeTo），只搬运业务口径，不搬运 Vue 实现。
 *
 * 与大屏相关的三条边界：
 * - 画布坐标是「设计像素」（默认 1920×1080），与表单页的自适应栅格是两套东西，互不复用；
 * - 组件的 60 个样式键全部是「组件自己的样式」，主题只提供初值，改主题不改变数据绑定；
 * - 数据绑定只登记「去哪取数 + 字段怎么映射」，真实取数在运行时做，设计器里用本地种子。
 */

import { PALETTE_GROUPS } from '../pageDesignData'
import { CHENGDU_DISTRICTS } from './screenGeo'
import type { ScreenGeoJson } from './screenGeo'

export type ScreenFieldType =
  | 'fc-text'
  | 'fc-textarea'
  | 'fc-number'
  | 'fc-radio'
  | 'fc-checkbox'
  | 'fc-select'
  | 'fc-multiselect'
  | 'fc-person'
  | 'fc-department'
  | 'fc-date'
  | 'fc-daterange'
  | 'fc-image'
  | 'fc-upload'
  | 'fc-rating'
  | 'fc-layout'
  | 'fc-list'
  | 'fc-cascade'
  | 'fc-location'
  | 'fc-signature'
  | 'fc-richtext'
  | 'fc-seal'
  | 'fc-address'

export type ScreenVisualType =
  | 'text'
  | 'image'
  | 'clock'
  | 'panel'
  | 'metric'
  | 'ranking'
  | 'table'
  | 'progress'
  | 'bar'
  | 'line'
  | 'donut'
  | 'pie'
  | 'area'
  | 'scatter'
  | 'stacked'
  | 'map'

/** 组件库拖拽载荷：画布据此判断是否为组件库拖入 */
export const SCREEN_DRAG_MIME = 'application/x-sc-component'

export type ScreenComponentType = ScreenFieldType | ScreenVisualType | 'button' | 'filter'

/** 面板分组，口径取自原型 `componentGroups()` */
export type ScreenComponentGroup = '页面操作' | '基础组件' | '高级组件' | '数据展示'

export interface ScreenRegistryItem {
  type: ScreenComponentType
  name: string
  group: ScreenComponentGroup
  /** 中台图标库（Tabler）图标名 */
  icon: string
  /** 原型组件库里不出现、但既有大屏数据仍在用的类型 */
  hidden?: boolean
}

/**
 * 组件库 39 项，口径与「页面设计 → 大屏设计」左栏一致，直接取自共享的
 * `PALETTE_GROUPS`（页面操作 1 + 基础组件 14 + 高级组件 8 + 数据展示 16），
 * 保证表单设计与大屏设计的组件库名称、分组、图标永远不会分叉。
 *
 * 类型映射：表单控件加 `fc-` 前缀（与展示用的同名类型区分），
 * 数据展示去掉 `visual:` 前缀。「区域筛选」不在原型组件库中（大屏按页面参数筛），
 * 保留类型仅为兼容既有大屏数据。
 */
const PALETTE_TYPE_MAP: Record<string, ScreenComponentType> = {
  button: 'button',
  text: 'fc-text',
  textarea: 'fc-textarea',
  number: 'fc-number',
  radio: 'fc-radio',
  checkbox: 'fc-checkbox',
  select: 'fc-select',
  multiselect: 'fc-multiselect',
  person: 'fc-person',
  department: 'fc-department',
  date: 'fc-date',
  daterange: 'fc-daterange',
  image: 'fc-image',
  upload: 'fc-upload',
  rating: 'fc-rating',
  layout: 'fc-layout',
  list: 'fc-list',
  cascade: 'fc-cascade',
  location: 'fc-location',
  signature: 'fc-signature',
  richtext: 'fc-richtext',
  seal: 'fc-seal',
  address: 'fc-address',
}

function screenTypeOf(paletteType: string): ScreenComponentType {
  if (paletteType.startsWith('visual:')) return paletteType.slice('visual:'.length) as ScreenComponentType
  return PALETTE_TYPE_MAP[paletteType] ?? 'text'
}

export const SCREEN_REGISTRY: ScreenRegistryItem[] = [
  ...PALETTE_GROUPS.flatMap((group) =>
    group.items.map((item) => ({
      type: screenTypeOf(item.type),
      name: item.label,
      group: group.name as ScreenComponentGroup,
      icon: item.icon,
    })),
  ),
  { type: 'filter', name: '区域筛选', group: '基础组件', icon: 'filter', hidden: true },
]

export const SCREEN_GROUPS: ScreenComponentGroup[] = PALETTE_GROUPS.map(
  (group) => group.name as ScreenComponentGroup,
)

/** 组件库实际展示的项（39 项，不含 hidden） */
export const SCREEN_PALETTE_ITEMS: ScreenRegistryItem[] = SCREEN_REGISTRY.filter((item) => !item.hidden)

export function isScreenFieldType(type: ScreenComponentType): type is ScreenFieldType {
  return type.startsWith('fc-')
}

/** 需要数据绑定的组件（原型 dataTypes） */
export const SCREEN_DATA_TYPES: ScreenComponentType[] = [
  'metric',
  'ranking',
  'table',
  'progress',
  'bar',
  'line',
  'donut',
  'pie',
  'area',
  'scatter',
  'stacked',
  'map',
]

/** 走 VChart 的图表组件 */
export const SCREEN_CHART_TYPES: ScreenComponentType[] = ['bar', 'line', 'donut', 'pie', 'area', 'scatter', 'stacked', 'map']

export interface ScreenThemeTokens {
  key: string
  name: string
  primary: string
  text: string
  panel: string
  sub: string
  font: string
  palette: string[]
}

export interface ScreenThemePreset {
  key: string
  name: string
  canvas: { background: string; backgroundEnd: string; mask: number }
  theme: Omit<ScreenThemeTokens, 'key' | 'name' | 'palette'>
  palette: string[]
  /** 组件样式初值（换主题时整组写回） */
  component: Pick<
    ScreenComponent,
    'background' | 'bgGradient' | 'bgGradientEnd' | 'borderColor' | 'color' | 'glowColor'
  >
}

/**
 * 6 套大屏主题。画布与组件默认底色只在这里定义一次，
 * 与「中台规范站」的语义变量互不影响：大屏是独立的深色视觉体系。
 */
export const SCREEN_THEMES: ScreenThemePreset[] = [
  {
    key: 'deepblue',
    name: '深蓝科技',
    canvas: { background: '#07182d', backgroundEnd: '#123a56', mask: 0.15 },
    theme: { primary: '#46d7d7', text: '#e2f3ff', panel: '#102c50', sub: '#8fc6ff', font: 'Microsoft YaHei' },
    palette: [
      '#4d91ff',
      '#39d8bf',
      '#f5c45c',
      '#f07575',
      '#9f8cfa',
      '#52bde8',
      '#3fa9d8',
      '#7ed6a5',
      '#e8a33d',
      '#d966b0',
      '#8b9ecf',
      '#5fbfa8',
    ],
    component: {
      background: '#102c50',
      bgGradient: true,
      bgGradientEnd: '#0d2440',
      borderColor: '#5387bc',
      color: '#46d7d7',
      glowColor: '#46d7d7',
    },
  },
  {
    key: 'lightgov',
    name: '浅色政务',
    canvas: { background: '#eff5fa', backgroundEnd: '#dbe9f6', mask: 0.05 },
    theme: { primary: '#1679b9', text: '#163754', panel: '#ffffff', sub: '#2f5580', font: 'Microsoft YaHei' },
    palette: [
      '#1679b9',
      '#1f9e8a',
      '#d99426',
      '#d05050',
      '#7457d8',
      '#2f9fd0',
      '#3f8fd0',
      '#4fae90',
      '#c9a24a',
      '#b86868',
      '#8d7fd0',
      '#5aa9c8',
    ],
    component: {
      background: '#ffffff',
      bgGradient: false,
      bgGradientEnd: '#f2f7fc',
      borderColor: '#c3d7ea',
      color: '#1679b9',
      glowColor: '#1679b9',
    },
  },
  {
    key: 'starry',
    name: '星空深蓝',
    canvas: { background: '#050a1c', backgroundEnd: '#131c47', mask: 0.2 },
    theme: { primary: '#7b8cff', text: '#e6e9ff', panel: '#111a3a', sub: '#9aa8ff', font: 'Microsoft YaHei' },
    palette: [
      '#7b8cff',
      '#5ad2e8',
      '#b58cff',
      '#4fd1a5',
      '#f2c14e',
      '#f27e8e',
      '#6f9bff',
      '#8ce0d0',
      '#d7c1ff',
      '#a8e6c4',
      '#f7dc8a',
      '#f7b3bd',
    ],
    component: {
      background: '#111a3a',
      bgGradient: true,
      bgGradientEnd: '#0b1330',
      borderColor: '#3b4a8a',
      color: '#7b8cff',
      glowColor: '#7b8cff',
    },
  },
  {
    key: 'techcyan',
    name: '科技青绿',
    canvas: { background: '#04191b', backgroundEnd: '#0b3b3d', mask: 0.18 },
    theme: { primary: '#2ee6c5', text: '#dcfff9', panel: '#0a2b2d', sub: '#6ff0d8', font: 'Microsoft YaHei' },
    palette: [
      '#2ee6c5',
      '#4db8ff',
      '#f5d15c',
      '#ff8a5c',
      '#9d7bff',
      '#5ce1c0',
      '#37c8ac',
      '#3fa0e0',
      '#e0b84a',
      '#e07a4a',
      '#8a6ee0',
      '#4ec9ab',
    ],
    component: {
      background: '#0a2b2d',
      bgGradient: true,
      bgGradientEnd: '#062022',
      borderColor: '#1e6b66',
      color: '#2ee6c5',
      glowColor: '#2ee6c5',
    },
  },
  {
    key: 'darkred',
    name: '指挥暗红',
    canvas: { background: '#1a0a10', backgroundEnd: '#3d1220', mask: 0.2 },
    theme: { primary: '#ff6b81', text: '#ffe4e8', panel: '#2a1018', sub: '#ff9aaa', font: 'Microsoft YaHei' },
    palette: [
      '#ff6b81',
      '#ffb35c',
      '#5cc8ff',
      '#a3e06b',
      '#d78cff',
      '#ff8f6b',
      '#e6596f',
      '#e09a4a',
      '#4aaee0',
      '#8ec459',
      '#bf74e0',
      '#e07a58',
    ],
    component: {
      background: '#2a1018',
      bgGradient: true,
      bgGradientEnd: '#1f0b12',
      borderColor: '#7a2f40',
      color: '#ff6b81',
      glowColor: '#ff6b81',
    },
  },
  {
    key: 'neutral',
    name: '素雅中性',
    canvas: { background: '#1c1f24', backgroundEnd: '#2b3038', mask: 0.1 },
    theme: { primary: '#c9a227', text: '#e8ebef', panel: '#24282e', sub: '#c2c9d2', font: 'Microsoft YaHei' },
    palette: [
      '#c9a227',
      '#7aa7c7',
      '#8fbf8f',
      '#c98f6b',
      '#a98fc7',
      '#9fb3c2',
      '#b8912a',
      '#6a95b2',
      '#7eab7e',
      '#b27e5e',
      '#9880b2',
      '#8ca0ad',
    ],
    component: {
      background: '#24282e',
      bgGradient: true,
      bgGradientEnd: '#1c2026',
      borderColor: '#3d444d',
      color: '#c9a227',
      glowColor: '#c9a227',
    },
  },
]

export function screenThemeOf(key: string | undefined): ScreenThemePreset {
  return SCREEN_THEMES.find((item) => item.key === key) ?? SCREEN_THEMES[0]
}

export interface ScreenCanvas {
  width: number
  height: number
  /** contain 整屏等比适配 / cover 铺满裁切 / native 原尺寸滚动 */
  fit: 'contain' | 'cover' | 'native'
  background: string
  backgroundEnd: string
  gradient: boolean
  backgroundImage: string
  backgroundFit: 'cover' | 'contain' | 'repeat'
  mask: number
  /** 网格与吸附开关；关闭时不吸附、画布不画网格 */
  grid: boolean
  /** 对齐网格步长（原型「对齐网格」1–100，默认 10） */
  gridSize?: number
}

export type ScreenInteractionAction = 'none' | 'page' | 'filter'

export interface ScreenInteraction {
  action: ScreenInteractionAction
  target: string
  field: string
  parameter: 'district' | 'risk'
}

export interface ScreenMapping {
  label: string
  value: string
  series?: string
  columns: string[]
}

/**
 * 区域地图的边界来源。
 * - demo：未上传边界，只画示意图（原型同此提示「请上传真实获权 GeoJSON 边界」）
 * - 其余为内置行政区，取值见 `SCREEN_GEO_PRESETS` / `screenGeo.ts`
 */
export type ScreenGeoBoundary = 'demo' | 'chengdu' | 'custom'

/** 指标卡的动态比较样式：只按来源原值判断方向，不重算环比 */
export interface ScreenComparison {
  enabled: boolean
  field: string
  label: string
  unit: string
  precision: number
  placement: 'secondary' | 'value'
  showArrow: boolean
  positiveColor: string
  zeroColor: string
  negativeColor: string
}

/** 组件状态，口径取自原型 `.state`：普通 / 禁用交互 / 只读展示 / 隐藏 */
export type ScreenComponentState = 'normal' | 'disabled' | 'readonly' | 'hidden'

/** 页面输入参数（原型「页面参数」）：声明本页可接收的业务参数 */
export interface ScreenParam {
  key: string
  label: string
  type: 'string' | 'number' | 'boolean' | 'array' | 'object'
  required: boolean
  /** 默认值（JSON 文本），留空表示无默认值 */
  defaultValue?: string
  /** 发起流程时把当前值固化成流程快照 */
  flow?: boolean
  /** 允许通过网址参数传入 */
  allowUrl?: boolean
}

export interface ScreenComponent {
  id: string
  type: ScreenComponentType
  componentVersion: string
  title: string
  x: number
  y: number
  w: number
  h: number
  z: number
  locked: boolean
  hidden: boolean
  groupId: string
  /* ---- 背景 / 轮廓 ---- */
  color: string
  background: string
  bgGradient: boolean
  bgGradientEnd: string
  bgGradientAngle: number
  bgImage: string
  bgFit: 'cover' | 'contain' | 'stretch' | 'repeat'
  bgBlur: number
  borderColor: string
  borderWidth: number
  borderStyle: 'solid' | 'dashed' | 'dotted'
  radius: number
  radiusTL: number | null
  radiusTR: number | null
  radiusBL: number | null
  radiusBR: number | null
  chamfer: number
  glowColor: string
  glowSize: number
  frameImage: string
  frameFit: 'stretch' | 'contain' | 'cover'
  /* ---- 文字 ---- */
  fontFamily: string
  fontSize: number
  fontWeight: number
  lineHeight: number
  letterSpacing: number
  textGradient: boolean
  textGradientEnd: string
  textGradientAngle: number
  textGlowColor: string
  textGlowSize: number
  /* ---- 阴影 / 内边距 ---- */
  shadowX: number
  shadowY: number
  shadowBlur: number
  shadowSpread: number
  shadowColor: string
  shadowOpacity: number
  padTop: number
  padRight: number
  padBottom: number
  padLeft: number
  /** 整组样式透明度 */
  opacity: number
  /* ---- 标题栏 ---- */
  titleVisible: boolean
  titleHeight: number
  titleAlign: 'left' | 'center' | 'right'
  titleBgType: 'none' | 'solid' | 'gradient' | 'image'
  titleBgColor: string
  titleBgEnd: string
  titleBgImage: string
  titleFontSize: number
  titleColor: string
  titleBold: boolean
  titleFontWeight: number | null
  titleBgAngle: number
  divider: boolean
  dividerColor: string
  dividerWidth: number
  titlePosition: 'inside' | 'edge' | 'above'
  /* ---- 系列配色 ---- */
  palette: string
  seriesColors: string[]
  /* ---- 区域地图边界（原型「获权行政边界 GeoJSON」） ---- */
  /** demo = 未上传边界的示意图；其余为已有边界来源 */
  geoBoundary?: ScreenGeoBoundary
  /** 自定义上传的边界，优先于内置边界 */
  geojson?: ScreenGeoJson | null
  /* ---- 数据 / 交互 ---- */
  bindingId: string
  mapping: ScreenMapping
  interaction: ScreenInteraction
  text: string
  unit: string
  unitFontSize: number
  precision: number
  limit: number
  /* ---- 呈现状态（原型「展示内容 → 状态」） ---- */
  state: ScreenComponentState
  transparentBackground: boolean
  /** 指标卡的动态比较样式（原型「动态比较样式」） */
  comparison?: ScreenComparison
  /* ---- 表单控件类组件的展示属性 ---- */
  placeholder: string
  description: string
  required: boolean
  options: string[]
}

export interface ScreenPage {
  id: string
  name: string
  components: ScreenComponent[]
  /** 页面级设置；与表单页面共用同一套字段口径（页面设置面板） */
  settings?: ScreenPageSettings
}

/** 大屏页面的页面级设置：字段与 `StudioPageSettings` 的通用部分一致 */
export interface ScreenPageSettings {
  titleMode: 'default' | 'custom'
  title: string
  redirect: 'default' | 'page' | 'url'
  targetPage?: string
  url?: string
  hideNav: boolean
  notifications: boolean
  channel?: 'sms'
  print: boolean
}

export const DEFAULT_SCREEN_PAGE_SETTINGS: ScreenPageSettings = {
  titleMode: 'default',
  title: '',
  redirect: 'default',
  targetPage: '',
  url: '',
  hideNav: false,
  notifications: false,
  print: false,
}

export interface ScreenBinding {
  id: string
  name: string
  kind: 'json' | 'metric' | 'standard' | 'api'
  sourceId: string
  version: string
  /** 自动刷新秒数，0 为不刷新（原型限制 0 或 10–3600） */
  refresh: number
  responsePath: string
  filters: string[]
  /** 静态示例数据：kind 为 json 时直接在此维护记录数组 */
  rows?: Record<string, unknown>[]
}

export interface ScreenDoc {
  schemaVersion: string
  revision: number
  scope: string[]
  context: 'enterprise' | 'county'
  canvas: ScreenCanvas
  theme: ScreenThemeTokens
  pages: ScreenPage[]
  bindings: ScreenBinding[]
  homePageId: string
  rotation: number
  createdAt: string
  /** 页面参数（原型「页面参数」） */
  params?: ScreenParam[]
}

let seq = 0
export function screenId(prefix: string) {
  seq += 1
  return `${prefix}-${Date.now().toString(36)}-${seq.toString(36)}`
}

/** 组件库添加时的默认尺寸（设计像素） */
const DEFAULT_BOX: Partial<Record<ScreenComponentType, { w: number; h: number }>> = {
  button: { w: 220, h: 60 },
  'fc-text': { w: 320, h: 72 },
  'fc-textarea': { w: 320, h: 120 },
  'fc-number': { w: 320, h: 72 },
  'fc-radio': { w: 320, h: 96 },
  'fc-checkbox': { w: 320, h: 96 },
  'fc-select': { w: 320, h: 72 },
  'fc-multiselect': { w: 320, h: 72 },
  'fc-person': { w: 320, h: 72 },
  'fc-department': { w: 320, h: 72 },
  'fc-date': { w: 320, h: 72 },
  'fc-daterange': { w: 380, h: 72 },
  'fc-image': { w: 320, h: 160 },
  'fc-upload': { w: 320, h: 120 },
  'fc-rating': { w: 320, h: 72 },
  'fc-layout': { w: 480, h: 320 },
  'fc-list': { w: 480, h: 300 },
  'fc-cascade': { w: 320, h: 72 },
  'fc-location': { w: 320, h: 160 },
  'fc-signature': { w: 360, h: 180 },
  'fc-richtext': { w: 420, h: 220 },
  'fc-seal': { w: 240, h: 180 },
  'fc-address': { w: 320, h: 72 },
}

/** 组件默认值工厂（原型 `component()`） */
export function screenComponent(
  type: ScreenComponentType,
  title?: string,
  box?: { x: number; y: number; w: number; h: number },
  theme?: ScreenThemePreset,
): ScreenComponent {
  const preset = theme ?? SCREEN_THEMES[0]
  const meta = SCREEN_REGISTRY.find((item) => item.type === type)
  const size = DEFAULT_BOX[type]
  return {
    id: screenId('cmp'),
    type,
    componentVersion: '1.0',
    title: title ?? meta?.name ?? type,
    x: box?.x ?? 80,
    y: box?.y ?? 100,
    w: box?.w ?? size?.w ?? 360,
    h: box?.h ?? size?.h ?? 240,
    z: 1,
    locked: false,
    hidden: false,
    groupId: '',
    color: preset.theme.primary,
    background: preset.component.background,
    bgGradient: preset.component.bgGradient,
    bgGradientEnd: preset.component.bgGradientEnd,
    bgGradientAngle: 135,
    bgImage: '',
    bgFit: 'cover',
    bgBlur: 0,
    borderColor: preset.component.borderColor,
    borderWidth: 1,
    borderStyle: 'solid',
    radius: 8,
    radiusTL: null,
    radiusTR: null,
    radiusBL: null,
    radiusBR: null,
    chamfer: 0,
    glowColor: preset.component.glowColor,
    glowSize: 0,
    frameImage: '',
    frameFit: 'stretch',
    fontFamily: '',
    fontSize: type === 'text' ? 30 : 18,
    fontWeight: 400,
    lineHeight: 1.4,
    letterSpacing: 0,
    textGradient: false,
    textGradientEnd: '#4d91ff',
    textGradientAngle: 90,
    textGlowColor: '#46d7d7',
    textGlowSize: 0,
    shadowX: 0,
    shadowY: 0,
    shadowBlur: 8,
    shadowSpread: 0,
    shadowColor: '#000000',
    shadowOpacity: 0.35,
    padTop: 0,
    padRight: 0,
    padBottom: 0,
    padLeft: 0,
    opacity: 1,
    titleVisible: true,
    titleHeight: 32,
    titleAlign: 'left',
    titleBgType: 'none',
    titleBgColor: '',
    titleBgEnd: '',
    titleBgImage: '',
    titleFontSize: 0,
    titleColor: '',
    titleBold: true,
    titleFontWeight: null,
    titleBgAngle: 90,
    divider: true,
    dividerColor: '',
    dividerWidth: 1,
    titlePosition: 'inside',
    palette: '',
    seriesColors: [],
    geoBoundary: 'demo',
    geojson: null,
    bindingId: '',
    mapping: { label: 'name', value: 'value', columns: [] },
    interaction: { action: 'none', target: '', field: 'name', parameter: 'district' },
    text: type === 'text' ? '交通安全运行总览' : '',
    unit: '',
    unitFontSize: 20,
    precision: 0,
    limit: 10,
    state: 'normal',
    transparentBackground: false,
    placeholder: isScreenFieldType(type) ? '请输入' : '',
    description: '',
    required: false,
    options: [],
  }
}

/** 空白大屏（原型 `empty()`） */
export function screenEmpty(): ScreenDoc {
  const preset = SCREEN_THEMES[0]
  const page: ScreenPage = { id: screenId('screen-page'), name: '总览', components: [] }
  return {
    schemaVersion: '1.0',
    revision: 1,
    scope: ['jinjiang'],
    context: 'enterprise',
    canvas: {
      width: 1920,
      height: 1080,
      fit: 'contain',
      background: preset.canvas.background,
      backgroundEnd: preset.canvas.backgroundEnd,
      gradient: true,
      backgroundImage: '',
      backgroundFit: 'cover',
      mask: preset.canvas.mask,
      grid: true,
    },
    theme: { key: preset.key, name: preset.name, ...preset.theme, palette: [...preset.palette] },
    pages: [page],
    bindings: [],
    homePageId: page.id,
    rotation: 0,
    createdAt: new Date().toISOString(),
  }
}

export type ScreenTemplateKey = 'county' | 'enterprise' | 'style'

/**
 * 三套起步模板（原型 makeTemplate）：
 * - county：区县监管总览，两页（总览 + 车辆明细），10 条绑定
 * - enterprise：企业安全总览，同布局但只授权青禾
 * - style：只保留样式与布局，清空全部绑定，用来做视觉起稿
 */
export function screenTemplate(kind: ScreenTemplateKey, name = '交通安全运行总览'): ScreenDoc {
  const doc = screenEmpty()
  const preset = SCREEN_THEMES[0]
  doc.context = kind === 'county' ? 'county' : 'enterprise'
  doc.scope = kind === 'county' ? ['jinjiang', 'qingyang'] : ['jinjiang']
  doc.theme.name = preset.name
  doc.theme.key = preset.key
  const page = doc.pages[0]
  doc.homePageId = page.id
  page.name = kind === 'county' ? '区县监管总览' : '企业安全总览'

  const specs: { sourceId: string; name: string; kind: ScreenBinding['kind']; filters: string[] }[] = [
    { sourceId: 'metric_vehicle_count', name: '在营车辆', kind: 'metric', filters: [] },
    { sourceId: 'metric_risk', name: '风险分布', kind: 'metric', filters: [] },
    { sourceId: 'metric_hazard_status', name: '隐患状态', kind: 'metric', filters: [] },
    { sourceId: 'metric_hazard_trend', name: '隐患趋势', kind: 'metric', filters: ['district', 'dateFrom', 'dateTo'] },
    { sourceId: 'metric_maintenance', name: '维护预警', kind: 'metric', filters: [] },
    { sourceId: 'metric_training', name: '培训不达标', kind: 'metric', filters: [] },
    { sourceId: 'api_online', name: '在线率', kind: 'api', filters: ['district', 'dateFrom', 'dateTo'] },
    { sourceId: 'api_regions', name: '辖区分布', kind: 'api', filters: [] },
    { sourceId: 'std_enterprises', name: '监管企业', kind: 'standard', filters: [] },
    { sourceId: 'std_vehicles', name: '车辆明细', kind: 'standard', filters: [] },
  ]
  doc.bindings = specs.map((spec) => ({
    id: screenId('bind'),
    name: spec.name,
    kind: spec.kind,
    sourceId: spec.sourceId,
    version: 'demo.1',
    refresh: 0,
    responsePath: 'items',
    filters: spec.filters,
  }))
  const bindingOf = (sourceId: string) => doc.bindings.find((item) => item.sourceId === sourceId)?.id ?? ''

  const add = (
    type: ScreenComponentType,
    title: string,
    sourceId: string | null,
    box: { x: number; y: number; w: number; h: number },
  ) => {
    const component = screenComponent(type, title, box, preset)
    if (sourceId) component.bindingId = bindingOf(sourceId)
    if (type === 'text') component.text = title
    page.components.push(component)
    return component
  }

  /*
   * 顶部标题栏（对齐参考稿排版）：只保留中间标题与右端时钟、左端栏目小标题，
   * 不铺设计稿底板 / 侧翼素材——素材图片默认不使用，需要时再单独加图片组件。
   * 没有底板，标题字沿用画布主色，保证深色底上可读。
   */
  const plate = add('text', name, null, { x: 560, y: 14, w: 800, h: 96 })
  plate.text = name
  plate.background = ''
  plate.fontSize = 50
  plate.fontWeight = 700
  plate.letterSpacing = 2
  plate.z = 3

  add('clock', '当前时间', null, { x: 1612, y: 38, w: 276, h: 44 })
  add('text', '安全监管 · 运行态势', null, { x: 32, y: 42, w: 280, h: 44 }).fontSize = 22
  add('metric', '在营车辆', 'metric_vehicle_count', { x: 450, y: 125, w: 450, h: 160 }).unit = '辆'
  add('donut', '企业风险分布', 'metric_risk', { x: 930, y: 125, w: 500, h: 160 })
  add('filter', '辖区筛选', null, { x: 1460, y: 125, w: 400, h: 160 })
  add('donut', '问题隐患', 'metric_hazard_status', { x: 35, y: 125, w: 380, h: 280 })
  add('bar', '隐患发现趋势', 'metric_hazard_trend', { x: 35, y: 430, w: 380, h: 280 })
  add('ranking', '企业风险清单', 'std_enterprises', { x: 35, y: 735, w: 380, h: 300 }).mapping = {
    label: 'name',
    value: 'vehicles',
    columns: ['name', 'risk', 'vehicles'],
  }
  const map = add('map', '辖区企业分布', 'api_regions', { x: 450, y: 310, w: 980, h: 415 })
  map.mapping = { label: 'name', value: 'value', columns: [] }
  /** 开箱即用：区县监管大屏挂成都市边界；换边界走右栏「区域边界」 */
  map.geoBoundary = 'chengdu'
  add('line', '车辆在线率', 'api_online', { x: 450, y: 750, w: 980, h: 285 }).unit = '%'
  add('bar', '二级维护预警', 'metric_maintenance', { x: 1460, y: 310, w: 400, h: 340 })
  add('bar', '教育培训', 'metric_training', { x: 1460, y: 675, w: 400, h: 360 })

  const detail: ScreenPage = { id: screenId('screen-page'), name: '车辆明细', components: [] }
  const detailTitle = screenComponent('text', '车辆明细', { x: 70, y: 25, w: 1600, h: 65 }, preset)
  detailTitle.text = '获权车辆明细'
  const detailTable = screenComponent('table', '车辆标准资产', { x: 70, y: 130, w: 1780, h: 850 }, preset)
  detailTable.bindingId = bindingOf('std_vehicles')
  detailTable.mapping = { label: 'plate', value: 'id', columns: ['plate', 'enterprise_id', 'kind', 'status', 'district'] }
  detail.components.push(detailTitle, detailTable)
  doc.pages.push(detail)

  const metricCard = page.components.find((item) => item.type === 'metric')
  if (metricCard) metricCard.interaction = { action: 'page', target: detail.id, field: '', parameter: 'district' }
  if (map) map.interaction = { action: 'filter', target: '', field: 'name', parameter: 'district' }

  if (kind === 'style') {
    doc.bindings = []
    doc.pages.forEach((item) => item.components.forEach((component) => (component.bindingId = '')))
  }
  return doc
}

/** 换主题：只改画布与组件样式初值，不动数据绑定与权限（原型 applyThemeTo） */
export function applyScreenTheme(doc: ScreenDoc, key: string): ScreenDoc {
  const preset = screenThemeOf(key)
  const pages = doc.pages.map((page) => ({
    ...page,
    components: page.components.map((component) => ({ ...component, ...preset.component })),
  }))
  return {
    ...doc,
    theme: { key: preset.key, name: preset.name, ...preset.theme, palette: [...preset.palette] },
    canvas: {
      ...doc.canvas,
      background: preset.canvas.background,
      backgroundEnd: preset.canvas.backgroundEnd,
      mask: doc.canvas.mask ?? preset.canvas.mask,
    },
    pages,
  }
}

export function normalizeRows(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) return data.map((row) => (row && typeof row === 'object' ? (row as Record<string, unknown>) : { value: row }))
  if (data && typeof data === 'object') return [data as Record<string, unknown>]
  return [{ value: data }]
}

export function screenClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export interface ScreenValidation {
  errors: string[]
  warnings: string[]
}

/**
 * 发布前检查（原型 validate）：
 * 阻断项是「发出去一定坏」，警告项是「能发但要复核」。
 */
export function validateScreen(doc: ScreenDoc | null, publishing = false): ScreenValidation {
  const errors: string[] = []
  const warnings: string[] = []
  if (!doc || !Array.isArray(doc.pages)) return { errors: ['大屏配置缺失'], warnings }

  if (!doc.pages.length) errors.push('至少保留一张大屏页')
  if (!doc.pages.some((page) => page.id === doc.homePageId)) errors.push('首页已不存在')
  if (!doc.scope?.length) errors.push('请选择企业或监管范围')
  const { width, height } = doc.canvas
  if (
    !Number.isFinite(width) ||
    width < 320 ||
    width > 7680 ||
    !Number.isFinite(height) ||
    height < 240 ||
    height > 4320
  ) {
    errors.push('画布尺寸须在320×240至7680×4320之间')
  }

  const seen = new Set<string>()
  doc.pages.forEach((page) => {
    if (!page.name?.trim()) errors.push('页面名称不能为空')
    page.components.forEach((component) => {
      if (seen.has(component.id)) errors.push('组件ID重复')
      seen.add(component.id)
      if (!SCREEN_REGISTRY.some((item) => item.type === component.type)) errors.push(`${component.title}：未知组件`)
      if (![component.x, component.y, component.w, component.h].every(Number.isFinite) || component.w < 30 || component.h < 25) {
        errors.push(`${component.title}：尺寸无效`)
      }
      if (
        component.x < 0 ||
        component.y < 0 ||
        component.x + component.w > width + 1 ||
        component.y + component.h > height + 1
      ) {
        warnings.push(`${component.title}：超出画布，可在属性中调整`)
      }
      if (component.hidden) return

      const binding = doc.bindings.find((item) => item.id === component.bindingId)
      // 未绑定时画布用示例数据渲染，只作设计预览；发布前必须换成真实来源，因此记警告而非阻断
      if (SCREEN_DATA_TYPES.includes(component.type) && !binding) {
        warnings.push(`${component.title}：未绑定数据，当前仅显示示例数据`)
      }
      if (binding) {
        if (binding.kind !== 'json' && !binding.sourceId) errors.push(`${binding.name}：未选来源`)
        if (binding.refresh && (binding.refresh < 10 || binding.refresh > 3600)) {
          errors.push(`${binding.name}：刷新周期须为0或10–3600秒`)
        }
      }
      if (component.type === 'stacked' && !component.mapping.series) errors.push(`${component.title}：请选择堆叠系列字段`)

      if (component.interaction?.action === 'page' && !doc.pages.some((page2) => page2.id === component.interaction.target)) {
        errors.push(`${component.title}：跳转目标已不存在`)
      }
      if (component.interaction?.action === 'filter' && !['district', 'risk'].includes(component.interaction.parameter)) {
        errors.push(`${component.title}：联动参数无效`)
      }
    })
  })

  if (publishing && !doc.pages.some((page) => page.components.length)) errors.push('请先添加组件')
  return { errors: [...new Set(errors)], warnings: [...new Set(warnings)] }
}
