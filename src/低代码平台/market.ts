import { MARKET_ITEMS, type MarketItem } from './data'

export type MarketKind = 'lowcode' | 'hybrid' | 'code'
export type ProductStatus = 'listed' | 'unlisted'
export type OrderStatus = 'pending_payment' | 'paid' | 'cancelled' | 'closed'
export type PaymentStatus = 'none' | 'succeeded' | 'failed' | 'unknown'
export type SubscriptionKind = 'trial' | 'paid'

export interface MarketProduct {
  appId: string
  marketItemId: string
  name: string
  kind: MarketKind
  version: string
  description: string
  category: string
  icon: string
  publisher: string
  price: number
  status: ProductStatus
  entitlements: string[]
}

export interface MarketPackage {
  id: string
  name: string
  description: string
  amount: number
  appIds: string[]
  status: ProductStatus
}

export interface SubscriptionApp {
  appId: string
  name: string
  version: string
  status: 'pending' | 'installed' | 'failed'
  error?: string
}

export interface MarketSubscription {
  id: string
  name: string
  offeringKey: string
  kind: SubscriptionKind
  startsAt: string
  endsAt: string
  amount: number
  apps: SubscriptionApp[]
}

export interface MarketOrder {
  id: string
  offeringKey: string
  offeringName: string
  enterpriseId: string
  enterpriseName: string
  amount: number
  createdAt: string
  status: OrderStatus
  paymentStatus: PaymentStatus
  intent?: 'new' | 'trial' | 'renew' | 'convert'
  targetSubscriptionId?: string
  subscriptionId?: string
  appIds: string[]
}

export interface MarketBill {
  orderId: string
  offeringName: string
  amount: number
  paidAt: string
  receipt: string
}

export interface LessonBatch {
  id: string
  source: string
  deposit: number
  available: number
  reserved: number
  consumed: number
  expired: number
  validUntil: string
}

export interface LessonRecharge {
  id: string
  enterpriseId: string
  enterpriseName: string
  amount: number
  gift: number
  createdAt: string
  status: '已入账' | '待支付'
}

export interface LessonConsumption {
  id: string
  enterpriseId: string
  businessId: string
  title: string
  quantity: number
  status: '已预占' | '已完成' | '已撤销'
  createdAt: string
}

export interface LessonLedgerEntry {
  id: string
  enterpriseId: string
  time: string
  type: '充值入账' | '预占课时' | '消费完成' | '撤销预占'
  quantity: number
  note: string
}

export interface LessonAccount {
  enterpriseId: string
  batches: LessonBatch[]
  recharges: LessonRecharge[]
  consumptions: LessonConsumption[]
  ledger: LessonLedgerEntry[]
}

export interface MarketAudit {
  id: string
  type: string
  detail: string
  time: string
}

export interface RenewalTerms {
  trialDays: number | ''
  periodDays: number | ''
  conversion: '' | 'immediate' | 'after_trial'
  allowUnlisted: '' | 'allow' | 'block'
  accepted: boolean
}

export interface MarketState {
  products: MarketProduct[]
  packages: MarketPackage[]
  subscriptions: MarketSubscription[]
  orders: MarketOrder[]
  lessons: LessonAccount[]
  audit: MarketAudit[]
  renewalTerms: RenewalTerms
}

export const KIND_LABEL: Record<MarketKind, string> = {
  lowcode: '低代码应用',
  hybrid: '混合应用',
  code: '独立代码应用',
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: '待支付',
  paid: '已支付',
  cancelled: '已取消',
  closed: '已关闭',
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  none: '未发起',
  succeeded: '支付成功',
  failed: '支付失败',
  unknown: '结果未知',
}

const PRODUCT_EXTRA: Record<string, { kind: MarketKind; price: number; entitlements: string[] }> = {
  m_safety: { kind: 'lowcode', price: 680, entitlements: ['安全台账页面包', '隐患整改流程', '检查数据模型'] },
  m_dispatch: { kind: 'lowcode', price: 880, entitlements: ['调度看板', '派车流程', '车辆与司机模型'] },
  m_training: { kind: 'hybrid', price: 560, entitlements: ['培训报名表单', '学时台账', '外部课程服务'] },
  m_contract: { kind: 'lowcode', price: 420, entitlements: ['合同台账', '到期提醒流程'] },
  m_inspect: { kind: 'lowcode', price: 460, entitlements: ['巡检计划', '扫码打卡流程', '异常工单模型'] },
  m_expense: { kind: 'hybrid', price: 520, entitlements: ['费用报销流程', '发票校验服务'] },
  m_archive: { kind: 'lowcode', price: 380, entitlements: ['档案借阅表单', '归还提醒流程'] },
  m_dashboard: { kind: 'code', price: 760, entitlements: ['经营看板页面', '指标计算服务'] },
}

export function productFromItem(item: MarketItem): MarketProduct {
  const extra = PRODUCT_EXTRA[item.id] ?? { kind: 'lowcode' as MarketKind, price: 500, entitlements: ['页面模板'] }
  return {
    appId: item.id,
    marketItemId: item.id,
    name: item.name,
    kind: extra.kind,
    version: item.version,
    description: item.description,
    category: item.category,
    icon: item.icon,
    publisher: item.publisher,
    price: extra.price,
    status: 'listed',
    entitlements: extra.entitlements,
  }
}

export const SEED_MARKET: MarketState = {
  products: MARKET_ITEMS.map(productFromItem),
  packages: [
    {
      id: 'pkg_standard',
      name: '标准版',
      description: '覆盖安全台账与设备巡检两项基础业务。',
      amount: 980,
      appIds: ['m_safety', 'm_inspect'],
      status: 'listed',
    },
    {
      id: 'pkg_enterprise',
      name: '企业版',
      description: '安全、调度、培训与档案一体化交付。',
      amount: 2180,
      appIds: ['m_safety', 'm_dispatch', 'm_training', 'm_archive'],
      status: 'listed',
    },
    {
      id: 'pkg_flagship',
      name: '旗舰版',
      description: '全量应用组合，含经营看板与费用报销。',
      amount: 3280,
      appIds: ['m_safety', 'm_dispatch', 'm_training', 'm_archive', 'm_expense', 'm_dashboard'],
      status: 'unlisted',
    },
  ],
  subscriptions: [],
  orders: [],
  lessons: [],
  audit: [],
  renewalTerms: {
    trialDays: 7,
    periodDays: 30,
    conversion: 'immediate',
    allowUnlisted: 'allow',
    accepted: true,
  },
}

export function emptyLessonAccount(enterpriseId: string): LessonAccount {
  return { enterpriseId, batches: [], recharges: [], consumptions: [], ledger: [] }
}

/** 兼容历史缓存：丢弃已不存在的应用引用，避免套餐组合展示出无效 appId。 */
export function normalizeMarket(state?: MarketState | null): MarketState {
  if (!state || !Array.isArray(state.products) || state.products.length === 0) return SEED_MARKET
  const appIds = new Set(state.products.map((item) => item.appId))
  return {
    ...SEED_MARKET,
    ...state,
    packages: (state.packages ?? []).map((pkg) => ({
      ...pkg,
      appIds: pkg.appIds.filter((id) => appIds.has(id)),
    })),
    subscriptions: state.subscriptions ?? [],
    orders: state.orders ?? [],
    lessons: (state.lessons ?? []).map((account) => ({
      ...account,
      consumptions: account.consumptions ?? [],
      ledger: account.ledger ?? [],
    })),
    audit: state.audit ?? [],
    renewalTerms: { ...SEED_MARKET.renewalTerms, ...state.renewalTerms },
  }
}

export function lessonAccount(state: MarketState, enterpriseId: string): LessonAccount {
  return state.lessons.find((item) => item.enterpriseId === enterpriseId) ?? emptyLessonAccount(enterpriseId)
}

export function lessonTotals(account: LessonAccount) {
  return account.batches.reduce(
    (total, batch) => ({
      available: total.available + batch.available,
      reserved: total.reserved + batch.reserved,
      consumed: total.consumed + batch.consumed,
      expired: total.expired + batch.expired,
      deposit: total.deposit + batch.deposit,
    }),
    { available: 0, reserved: 0, consumed: 0, expired: 0, deposit: 0 },
  )
}

export function money(value: number) {
  return value.toLocaleString('zh-CN')
}

export function shortDate(value: string) {
  if (!value) return '—'
  return value.slice(0, 10)
}

export function nowStamp() {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`
}

export function addDays(days: number, from = new Date()) {
  const next = new Date(from.getTime() + days * 24 * 60 * 60 * 1000)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}`
}

export function subscriptionValid(subscription: MarketSubscription) {
  return subscription.endsAt >= addDays(0)
}

export function subscriptionKindLabel(subscription: MarketSubscription) {
  return subscription.kind === 'trial' ? '试用中' : '商业订阅'
}

export function distinctGrants(state: MarketState) {
  const labels = new Map<string, number>()
  state.subscriptions
    .filter(subscriptionValid)
    .forEach((subscription) => {
      subscription.apps.forEach((app) => {
        const product = state.products.find((item) => item.appId === app.appId)
        product?.entitlements.forEach((entitlement) => labels.set(entitlement, (labels.get(entitlement) ?? 0) + 1))
      })
    })
  return [...labels.entries()].map(([label, sources]) => ({ label, sources }))
}

export function billsOf(state: MarketState): MarketBill[] {
  return state.orders
    .filter((order) => order.paymentStatus === 'succeeded')
    .map((order) => ({
      orderId: order.id,
      offeringName: order.offeringName,
      amount: order.amount,
      paidAt: order.createdAt,
      receipt: `RCPT-${order.id.replace(/[^0-9A-Za-z]/g, '').slice(-8).toUpperCase()}`,
    }))
}
