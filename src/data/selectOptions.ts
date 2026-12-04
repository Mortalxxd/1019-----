import type { SelectOption } from '../components/Select'

const toOptions = (values: string[]): SelectOption[] => values.map((value) => ({ label: value, value }))

/** 运输类型：选择器、抽屉、弹窗共用同一份仿真数据 */
export const TRANSPORT_TYPES: SelectOption[] = toOptions([
  '整车运输',
  '零担运输',
  '冷链运输',
  '大件运输',
  '多式联运',
  '专线运输',
])

/** 运输类型（分组演示：常用 / 其他，含一个禁用项） */
export const TRANSPORT_TYPES_GROUPED: SelectOption[] = [
  { label: '整车运输', value: '整车运输', group: '常用' },
  { label: '零担运输', value: '零担运输', group: '常用' },
  { label: '冷链运输', value: '冷链运输', group: '常用' },
  { label: '大件运输', value: '大件运输', group: '常用', disabled: true },
  { label: '多式联运', value: '多式联运', group: '其他' },
  { label: '专线运输', value: '专线运输', group: '其他' },
  { label: '回程车运输', value: '回程车运输', group: '其他' },
]

export const CITIES: SelectOption[] = toOptions([
  '杭州市',
  '宁波市',
  '温州市',
  '绍兴市',
  '嘉兴市',
  '金华市',
  '台州市',
  '湖州市',
])

export const PAYMENT_METHODS: SelectOption[] = toOptions(['月结', '现结', '到付', '预付'])

export const TRANSFER_CENTERS: SelectOption[] = toOptions([
  '杭州分拨中心',
  '宁波分拨中心',
  '上海分拨中心',
  '南京分拨中心',
  '苏州分拨中心',
])

export const ORDER_STATUSES: SelectOption[] = toOptions(['全部状态', '待接单', '运输中', '已完成', '异常'])

/** 货物类型：表单弹窗多选演示使用 */
export const CARGO_TYPES: SelectOption[] = toOptions([
  '日用品',
  '生鲜冷链',
  '家用电器',
  '建材',
  '化工原料',
  '精密仪器',
])

/** 车辆类型：车辆登记表单使用 */
export const VEHICLE_TYPES: SelectOption[] = toOptions([
  '厢式货车',
  '高栏车',
  '平板车',
  '冷藏车',
  '罐式车',
  '自卸车',
])

/** 所属车队：车辆登记表单使用 */
export const FLEETS: SelectOption[] = toOptions(['自营一队', '自营二队', '杭州合作车队', '宁波合作车队'])
