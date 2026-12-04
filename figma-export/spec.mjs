/**
 * 低代码平台大屏 → Figma 的「规格唯一来源」。
 *
 * SVG 产物与 Figma 插件脚本都从这里读，避免两条交付物的坐标/色值/数据各写一遍。
 * 口径来源：`src/低代码平台界面/screen/`（screenTemplate 布局 + SCREEN_THEMES.deepblue + screenAssets 示例数据）。
 *
 * 本文件只描述「是什么」，不描述「怎么画」：
 * - TOKEN：暗色大屏主题的设计变量（颜色 / 间距 / 圆角 / 字号）
 * - PANELS：11 块面板的框与内容类型
 * - HEADER：顶部标题栏（标题底板 + 两侧延伸 + 栏目名 + 时钟）
 */

export const CANVAS = { width: 1920, height: 1080 }

/** 暗色大屏主题（SCREEN_THEMES.deepblue）+ 规范化后的设计变量 */
export const TOKEN = {
  canvasFrom: '#07182D',
  canvasTo: '#123A56',
  panelFrom: '#102C50',
  panelTo: '#0D2440',
  border: '#5387BC',
  borderOpacity: 0.45,
  panelRadius: 8,
  radiusSm: 4,
  radiusMd: 6,
  radiusLg: 8,
  textPrimary: '#E2F3FF',
  textSecondary: '#8FC6FF',
  textMuted: '#6E9AC4',
  accent: '#46D7D7',
  titlePlateFrom: '#E9FBFB',
  titlePlateTo: '#BFEFF0',
  titleText: '#0B3350',
  gap: 16,
  padCard: 16,
  headHeight: 40,
  fontStack: "'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif",
  /** 字号阶梯（大屏按 1920 设计稿，比后台大一号） */
  font: { display: 50, metric: 44, metricUnit: 18, title: 15, body: 13, caption: 12, axis: 11 },
  palette: ['#4D91FF', '#39D8BF', '#F5C45C', '#F07575', '#9F8CFA', '#52BDE8'],
}

/** 顶部标题栏：沿用 screenTemplate 的坐标（三段视觉连成一条，中心在 960） */
export const HEADER = {
  title: '区县交通安全监管大屏',
  plate: { x: 560, y: 14, w: 800, h: 96 },
  wingLeft: { x: 316, y: 45, w: 244, h: 34 },
  wingRight: { x: 1360, y: 45, w: 244, h: 34 },
  section: { x: 32, y: 42, w: 280, h: 44, text: '安全监管 · 运行态势' },
  clock: { x: 1612, y: 38, w: 276, h: 44, time: '17:52:00', date: '2026-11-25 星期二' },
}

/** 示例数据（screenAssets.ts 的 rows，单位与口径照抄） */
export const DATA = {
  metricVehicle: { label: '在营车辆', value: 1286, unit: '辆', note: '覆盖 20 个区县 · 数据水位 2026-11-04' },
  risk: [
    { name: '低风险', value: 62 },
    { name: '一般风险', value: 21 },
    { name: '较大风险', value: 9 },
    { name: '重大风险', value: 3 },
  ],
  hazardStatus: [
    { name: '已整改', value: 148 },
    { name: '整改中', value: 46 },
    { name: '待确认', value: 19 },
    { name: '逾期', value: 7 },
  ],
  hazardTrend: {
    dates: ['10-29', '10-30', '10-31', '11-01', '11-02', '11-03', '11-04'],
    vehicle: [12, 18, 15, 22, 26, 19, 14],
    staff: [6, 9, 11, 8, 13, 10, 7],
  },
  online: {
    dates: ['10-29', '10-30', '10-31', '11-01', '11-02', '11-03', '11-04'],
    values: [92.4, 94.1, 91.8, 95.2, 96.7, 93.5, 97.1],
  },
  maintenance: [
    { name: '本月到期', value: 42 },
    { name: '已逾期', value: 13 },
    { name: '下月到期', value: 68 },
    { name: '已维护', value: 231 },
  ],
  training: [
    { name: '安全教育', value: 36 },
    { name: '应急处置', value: 24 },
    { name: '岗位技能', value: 18 },
    { name: '法规培训', value: 9 },
  ],
  enterprises: [
    { name: '锦江运输集团', vehicles: 316 },
    { name: '青羊旅游客运', vehicles: 208 },
    { name: '龙泉驿货运联营', vehicles: 187 },
    { name: '武侯城市配送', vehicles: 154 },
    { name: '双流校车服务', vehicles: 122 },
    { name: '新都危化运输', vehicles: 86 },
  ],
  filter: { value: '全部获权区域', note: '筛选仅在获权范围内生效' },
}

/** 面板框（坐标取自 screenTemplate，保持还原） */
export const PANELS = [
  { id: 'metric-vehicle', kind: 'metric', title: '在营车辆', box: { x: 450, y: 125, w: 450, h: 160 } },
  { id: 'risk-donut', kind: 'donut', title: '企业风险分布', box: { x: 930, y: 125, w: 500, h: 160 }, data: 'risk', unit: '家' },
  { id: 'filter', kind: 'filter', title: '辖区筛选', box: { x: 1460, y: 125, w: 400, h: 160 } },
  { id: 'hazard-donut', kind: 'donut', title: '问题隐患', box: { x: 35, y: 125, w: 380, h: 280 }, data: 'hazardStatus', unit: '项' },
  { id: 'hazard-trend', kind: 'stackedBar', title: '隐患发现趋势', box: { x: 35, y: 430, w: 380, h: 280 } },
  { id: 'ranking', kind: 'ranking', title: '企业风险清单', box: { x: 35, y: 735, w: 380, h: 300 } },
  { id: 'map', kind: 'map', title: '辖区企业分布', box: { x: 450, y: 310, w: 980, h: 415 } },
  { id: 'online', kind: 'line', title: '车辆在线率', box: { x: 450, y: 750, w: 980, h: 285 } },
  { id: 'maintenance', kind: 'column', title: '二级维护预警', box: { x: 1460, y: 310, w: 400, h: 340 } },
  { id: 'training', kind: 'barH', title: '教育培训', box: { x: 1460, y: 675, w: 400, h: 360 } },
]

/** 地图配色分档（按区县车辆数，示例数据） */
export const MAP_VALUES = {
  锦江区: 58,
  青羊区: 52,
  金牛区: 61,
  武侯区: 66,
  成华区: 49,
  龙泉驿区: 47,
  青白江区: 31,
  新都区: 44,
  温江区: 27,
  双流区: 55,
  郫都区: 39,
  新津区: 18,
  金堂县: 22,
  大邑县: 14,
  蒲江县: 9,
  都江堰市: 17,
  彭州市: 26,
  邛崃市: 15,
  崇州市: 19,
  简阳市: 23,
}
