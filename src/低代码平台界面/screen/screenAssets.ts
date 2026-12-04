/**
 * 大屏的数据来源（本地种子）。
 *
 * 原型这些行数据来自 SQLite 示例服务（`/api/catalog` 与 `/api/query`），固定水位 2026-11-04。
 * 本项目没有后端，因此把同一批来源与行数据落成本地静态种子：
 * 字段口径（key / label / type）与数据形状（scalar / rows）保持一致，
 * 运行时换成真实取数只需替换 `screenRows()` 的实现。
 */

import { CHENGDU_DISTRICTS } from './screenGeo'

/*
 * 说明：`src/assets/screen/title-plate.png` 与 `title-wing.png` 是大屏顶部标题栏的
 * 设计稿切图。按 2026-11-25 反馈「标题栏图片素材默认去掉」，模板不再引用它们，
 * 也不再从这里导出（避免 94KB 素材被打进单文件）。素材文件仍留在仓库，
 * 需要时单独作为图片组件使用即可。
 */

export interface ScreenAssetField {
  key: string
  label: string
  type: 'string' | 'number' | 'date'
}

export interface ScreenAsset {
  id: string
  name: string
  /** 指标数据 / API / 标准数据 */
  kind: 'metric' | 'api' | 'standard'
  /** scalar 只能做指标卡、进度；rows 才能出多点图表 */
  shape: 'scalar' | 'rows'
  fields: ScreenAssetField[]
  grain: string
  unit: string
  period: string
  /** 支持的筛选键（与组件「交互 → 目标筛选」对应） */
  filters: string[]
  rows: Record<string, unknown>[]
}

const valueField: ScreenAssetField = { key: 'value', label: '数值', type: 'number' }
const labelField: ScreenAssetField = { key: 'name', label: '名称', type: 'string' }

export const SCREEN_ASSETS: ScreenAsset[] = [
  {
    id: 'metric_vehicle_count',
    name: '在营车辆',
    kind: 'metric',
    shape: 'scalar',
    fields: [labelField, valueField],
    grain: '企业级汇总',
    unit: '辆',
    period: '截至 2026-11-04',
    filters: ['district'],
    rows: [{ name: '在营车辆', value: 1286 }],
  },
  {
    id: 'metric_risk',
    name: '风险分布',
    kind: 'metric',
    shape: 'rows',
    fields: [labelField, valueField],
    grain: '按风险等级',
    unit: '家',
    period: '截至 2026-11-04',
    filters: ['district'],
    rows: [
      { name: '低风险', value: 62 },
      { name: '一般风险', value: 21 },
      { name: '较大风险', value: 9 },
      { name: '重大风险', value: 3 },
    ],
  },
  {
    id: 'metric_hazard_status',
    name: '隐患状态',
    kind: 'metric',
    shape: 'rows',
    fields: [labelField, valueField],
    grain: '按处置状态',
    unit: '项',
    period: '近 30 日',
    filters: ['district', 'risk'],
    rows: [
      { name: '已整改', value: 148 },
      { name: '整改中', value: 46 },
      { name: '待确认', value: 19 },
      { name: '逾期', value: 7 },
    ],
  },
  {
    id: 'metric_hazard_trend',
    name: '隐患趋势',
    kind: 'metric',
    shape: 'rows',
    fields: [
      { key: 'name', label: '日期', type: 'date' },
      valueField,
      { key: 'series', label: '隐患类型', type: 'string' },
    ],
    grain: '按日',
    unit: '项',
    period: '近 7 日',
    filters: ['district', 'dateFrom', 'dateTo'],
    rows: [
      { name: '10-29', value: 12, series: '车辆' },
      { name: '10-30', value: 18, series: '车辆' },
      { name: '10-31', value: 15, series: '车辆' },
      { name: '11-01', value: 22, series: '车辆' },
      { name: '11-02', value: 26, series: '车辆' },
      { name: '11-03', value: 19, series: '车辆' },
      { name: '11-04', value: 14, series: '车辆' },
      { name: '10-29', value: 6, series: '人员' },
      { name: '10-30', value: 9, series: '人员' },
      { name: '10-31', value: 11, series: '人员' },
      { name: '11-01', value: 8, series: '人员' },
      { name: '11-02', value: 13, series: '人员' },
      { name: '11-03', value: 10, series: '人员' },
      { name: '11-04', value: 7, series: '人员' },
    ],
  },
  {
    id: 'metric_maintenance',
    name: '二级维护预警',
    kind: 'metric',
    shape: 'rows',
    fields: [labelField, valueField],
    grain: '按维护状态',
    unit: '辆',
    period: '截至 2026-11-04',
    filters: ['district'],
    rows: [
      { name: '本月到期', value: 42 },
      { name: '已逾期', value: 13 },
      { name: '下月到期', value: 68 },
      { name: '已维护', value: 231 },
    ],
  },
  {
    id: 'metric_training',
    name: '培训不达标',
    kind: 'metric',
    shape: 'rows',
    fields: [labelField, valueField],
    grain: '按培训科目',
    unit: '人',
    period: '本季度',
    filters: ['district'],
    rows: [
      { name: '安全教育', value: 36 },
      { name: '应急处置', value: 24 },
      { name: '岗位技能', value: 18 },
      { name: '法规培训', value: 9 },
    ],
  },
  {
    id: 'api_online',
    name: '车辆在线率',
    kind: 'api',
    shape: 'rows',
    fields: [{ key: 'name', label: '日期', type: 'date' }, valueField],
    grain: '按日',
    unit: '%',
    period: '近 7 日',
    filters: ['district', 'dateFrom', 'dateTo'],
    rows: [
      { name: '10-29', value: 92.4 },
      { name: '10-30', value: 94.1 },
      { name: '10-31', value: 91.8 },
      { name: '11-01', value: 95.2 },
      { name: '11-02', value: 96.7 },
      { name: '11-03', value: 93.5 },
      { name: '11-04', value: 97.1 },
    ],
  },
  {
    id: 'api_regions',
    name: '辖区分布',
    kind: 'api',
    shape: 'rows',
    fields: [labelField, valueField],
    grain: '按辖区',
    unit: '家',
    period: '截至 2026-11-04',
    filters: ['district'],
    rows: [
      { name: '锦江区', value: 58 },
      { name: '青羊区', value: 52 },
      { name: '金牛区', value: 61 },
      { name: '武侯区', value: 66 },
      { name: '成华区', value: 49 },
      { name: '龙泉驿区', value: 47 },
      { name: '青白江区', value: 31 },
      { name: '新都区', value: 44 },
      { name: '温江区', value: 27 },
      { name: '双流区', value: 55 },
      { name: '郫都区', value: 39 },
      { name: '新津区', value: 18 },
      { name: '金堂县', value: 22 },
      { name: '大邑县', value: 14 },
      { name: '蒲江县', value: 9 },
      { name: '都江堰市', value: 17 },
      { name: '彭州市', value: 26 },
      { name: '邛崃市', value: 15 },
      { name: '崇州市', value: 19 },
      { name: '简阳市', value: 23 },
    ],
  },
  {
    id: 'std_enterprises',
    name: '监管企业',
    kind: 'standard',
    shape: 'rows',
    fields: [
      { key: 'name', label: '企业名称', type: 'string' },
      { key: 'risk', label: '风险等级', type: 'string' },
      { key: 'vehicles', label: '车辆数', type: 'number' },
    ],
    grain: '企业明细',
    unit: '家',
    period: '截至 2026-11-04',
    filters: ['district', 'risk'],
    rows: [
      { name: '锦江运输集团', risk: '一般风险', vehicles: 316 },
      { name: '青羊旅游客运', risk: '较大风险', vehicles: 208 },
      { name: '龙泉驿货运联营', risk: '低风险', vehicles: 187 },
      { name: '双流校车服务', risk: '低风险', vehicles: 122 },
      { name: '新都危化运输', risk: '重大风险', vehicles: 86 },
      { name: '武侯城市配送', risk: '一般风险', vehicles: 154 },
    ],
  },
  {
    id: 'std_vehicles',
    name: '车辆明细',
    kind: 'standard',
    shape: 'rows',
    fields: [
      { key: 'plate', label: '车牌号', type: 'string' },
      { key: 'enterprise_id', label: '所属企业', type: 'string' },
      { key: 'kind', label: '车辆类型', type: 'string' },
      { key: 'status', label: '运营状态', type: 'string' },
      { key: 'district', label: '辖区', type: 'string' },
    ],
    grain: '车辆明细',
    unit: '辆',
    period: '截至 2026-11-04',
    filters: ['district'],
    rows: [
      { plate: '川A·A1203', enterprise_id: '锦江运输集团', kind: '重型货车', status: '在营', district: '锦江区' },
      { plate: '川A·B5588', enterprise_id: '锦江运输集团', kind: '中型客车', status: '在营', district: '锦江区' },
      { plate: '川A·C0931', enterprise_id: '青羊旅游客运', kind: '大型客车', status: '在营', district: '青羊区' },
      { plate: '川A·D7712', enterprise_id: '青羊旅游客运', kind: '中型客车', status: '停运', district: '青羊区' },
      { plate: '川A·E2245', enterprise_id: '龙泉驿货运联营', kind: '重型货车', status: '在营', district: '龙泉驿区' },
      { plate: '川A·F3308', enterprise_id: '双流校车服务', kind: '专用校车', status: '在营', district: '双流区' },
      { plate: '川A·G6614', enterprise_id: '新都危化运输', kind: '危化品运输', status: '在营', district: '新都区' },
      { plate: '川A·H8890', enterprise_id: '武侯城市配送', kind: '轻型货车', status: '在营', district: '武侯区' },
    ],
  },
]

export function screenAssetOf(sourceId: string): ScreenAsset | undefined {
  return SCREEN_ASSETS.find((item) => item.id === sourceId)
}

/** 辖区筛选与风险码：与组件「交互 → 目标筛选」的可选值一致 */
/**
 * 辖区取值必须与地图边界 `properties.name` 完全一致，否则区域无法上色。
 * 这里直接取内置成都市边界的区县名，避免两处手写各写一份。
 */
export const SCREEN_DISTRICTS = CHENGDU_DISTRICTS
export const SCREEN_RISKS = ['低风险', '一般风险', '较大风险', '重大风险']

export interface ScreenFilters {
  district: string
  dateFrom: string
  dateTo: string
}

export const EMPTY_FILTERS: ScreenFilters = { district: '', dateFrom: '', dateTo: '' }

/** 按绑定取行数据；筛选键命中时按需过滤（district / risk） */
export function screenRows(sourceId: string, filters?: ScreenFilters): Record<string, unknown>[] {
  const asset = screenAssetOf(sourceId)
  if (!asset) return []
  if (!filters?.district) return asset.rows
  const byDistrict = asset.rows.filter((row) => {
    const district = String(row.district ?? row.name ?? '')
    return !district || district === filters.district
  })
  return byDistrict.length ? byDistrict : asset.rows
}

/* ------------------------------------------------------------------ 示例数据 */

/**
 * 组件未绑定数据时的「示例数据」。
 *
 * 用途只有一个：让设计态能看见组件长什么样（配色密度、行列、图例位置），
 * 不进入绑定列表、不参与发布取数、不覆盖任何真实配置。
 * 形状与 `ScreenAsset` 对齐（fields + rows），绑定后立即改用真实来源。
 * 原型同类组件也带示例行（饼图/折线图显示「示例一 12、示例二 8」）。
 */
export interface ScreenDemo {
  fields: ScreenAssetField[]
  rows: Record<string, unknown>[]
  unit: string
}

const demoOf = (rows: Record<string, unknown>[], fields: ScreenAssetField[], unit = ''): ScreenDemo => ({
  fields,
  rows,
  unit,
})

const labelValueFields = [labelField, valueField]

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月']

const trendRows = (base: number, step: number) =>
  MONTHS.map((name, index) => ({ name, value: base + index * step }))

export const SCREEN_DEMO: Partial<Record<ScreenComponentTypeLike, ScreenDemo>> = {
  metric: demoOf([{ name: '示例指标', value: 1286 }], labelValueFields, '辆'),
  progress: demoOf([{ name: '示例进度', value: 86 }], labelValueFields, '%'),
  ranking: demoOf(
    [
      { name: '示例企业一', value: 316 },
      { name: '示例企业二', value: 208 },
      { name: '示例企业三', value: 187 },
      { name: '示例企业四', value: 122 },
      { name: '示例企业五', value: 86 },
    ],
    labelValueFields,
    '',
  ),
  table: demoOf(
    [
      { enterprise: '示例企业一', vehicles: 316, risk: '低风险' },
      { enterprise: '示例企业二', vehicles: 208, risk: '一般风险' },
      { enterprise: '示例企业三', vehicles: 187, risk: '低风险' },
      { enterprise: '示例企业四', vehicles: 122, risk: '较大风险' },
      { enterprise: '示例企业五', vehicles: 86, risk: '一般风险' },
    ],
    [
      { key: 'enterprise', label: '企业', type: 'string' },
      { key: 'vehicles', label: '车辆', type: 'number' },
      { key: 'risk', label: '风险等级', type: 'string' },
    ],
    '',
  ),
  bar: demoOf(trendRows(12, 5), labelValueFields),
  line: demoOf(trendRows(12, 4), labelValueFields),
  area: demoOf(trendRows(18, 3), labelValueFields),
  stacked: demoOf(trendRows(10, 6), labelValueFields),
  scatter: demoOf(trendRows(12, 8), labelValueFields),
  pie: demoOf(
    [
      { name: '示例一', value: 12 },
      { name: '示例二', value: 8 },
    ],
    labelValueFields,
  ),
  donut: demoOf(
    [
      { name: '示例一', value: 12 },
      { name: '示例二', value: 8 },
      { name: '示例三', value: 5 },
    ],
    labelValueFields,
  ),
  map: demoOf(
    SCREEN_DISTRICTS.map((name, index) => ({ name, value: 62 - index * 3 })),
    labelValueFields,
  ),
}

/** 大屏数据展示类组件的类型标识（与 screenData 的 ScreenVisualType 同名） */
type ScreenComponentTypeLike =
  | 'metric'
  | 'progress'
  | 'ranking'
  | 'table'
  | 'bar'
  | 'line'
  | 'area'
  | 'stacked'
  | 'scatter'
  | 'pie'
  | 'donut'
  | 'map'

/** 取某类组件的示例数据；非数据类返回空 */
export function screenDemoOf(type: string): ScreenDemo | undefined {
  return SCREEN_DEMO[type as ScreenComponentTypeLike]
}

