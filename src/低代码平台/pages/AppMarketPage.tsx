import { useMemo, useState } from 'react'
import { Button } from '../../components/ds'
import { useNavigate } from 'react-router-dom'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import { useLowCode } from '../context'
import { MARKET_ITEMS, TENANTS } from '../data'
import {
  KIND_LABEL,
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
  addDays,
  billsOf,
  distinctGrants,
  money,
  nowStamp,
  shortDate,
  subscriptionKindLabel,
  subscriptionValid,
  type MarketKind,
  type MarketOrder,
  type MarketPackage,
  type MarketProduct,
  type MarketState,
  type MarketSubscription,
  type PaymentStatus,
  type RenewalTerms,
} from '../market'
import Icon from '../icons'
import { Dialog, EmptyState, Modal, StatusTag } from '../ui'
import MarketLessons from './MarketLessons'
import bannerTraceIcon from '../assets/banner/trace.svg'
import bannerLayersIcon from '../assets/banner/layers.svg'
import bannerOrgIcon from '../assets/banner/org.svg'

type Area = 'applications' | 'operations'
type MarketTab = 'catalog' | 'packages' | 'account' | 'operations'
type AccountTab = 'subscriptions' | 'orders' | 'bills'

const TABS: Array<{ id: MarketTab; name: string }> = [
  { id: 'catalog', name: '应用目录' },
  { id: 'packages', name: '应用套餐' },
  { id: 'account', name: '我的订阅与账单' },
  { id: 'operations', name: '运营管理' },
]

const KIND_FILTERS: Array<{ label: string; value: string }> = [
  { label: '全部应用形态', value: '' },
  { label: '低代码应用', value: 'lowcode' },
  { label: '混合应用', value: 'hybrid' },
  { label: '独立代码应用', value: 'code' },
]

const KIND_TONE: Record<MarketKind, string> = { lowcode: 'is-blue', hybrid: 'is-purple', code: 'is-green' }

interface CheckoutDraft {
  offeringKey: string
  name: string
  amount: number
  appIds: string[]
  kind: 'single' | 'package' | 'trial' | 'renew' | 'convert'
  targetSubscriptionId?: string
}

type AuditFn = (state: MarketState, type: string, detail: string) => MarketState

export default function AppMarketPage() {
  const { market, updateMarket, operator, apps, installMarket } = useLowCode()
  const { showToast } = useToast()
  const tenants = TENANTS.filter((tenant) => operator.tenants.includes(tenant.id))
  const [area, setArea] = useState<Area>('applications')
  const [enterpriseId, setEnterpriseId] = useState(tenants[0]?.id ?? 'qinghe')
  const [orderId, setOrderId] = useState<string | null>(null)
  const enterpriseName = tenants.find((tenant) => tenant.id === enterpriseId)?.name ?? enterpriseId

  const audit: AuditFn = (state, type, detail) => ({
    ...state,
    audit: [{ id: `audit_${Date.now()}_${state.audit.length}`, type, detail, time: nowStamp() }, ...state.audit].slice(0, 50),
  })

  const install = (subscriptionId: string, appId: string) => {
    const product = market.products.find((item) => item.appId === appId)
    const item = MARKET_ITEMS.find((entry) => entry.id === product?.marketItemId)
    const fail = (message: string) => updateMarket((state) => audit({
      ...state,
      subscriptions: state.subscriptions.map((subscription) => (subscription.id === subscriptionId
        ? { ...subscription, apps: subscription.apps.map((app) => (app.appId === appId ? { ...app, status: 'failed', error: message } : app)) }
        : subscription)),
    }, '初始化失败', `${product?.name ?? appId} · ${message}`))

    if (!item) {
      fail('发布清单缺失，无法初始化')
      return
    }
    if (apps.some((app) => app.name === item.name)) {
      fail('当前工作空间已存在同名应用')
      return
    }
    if (!operator.tenants.includes(enterpriseId)) {
      fail('当前账号没有目标企业资格')
      return
    }
    installMarket(item, enterpriseId, { silent: true })
    updateMarket((state) => audit({
      ...state,
      subscriptions: state.subscriptions.map((subscription) => (subscription.id === subscriptionId
        ? { ...subscription, apps: subscription.apps.map((app) => (app.appId === appId ? { ...app, status: 'installed', error: undefined } : app)) }
        : subscription)),
    }, '初始化企业实例', `${product?.name ?? appId} · ${enterpriseName}`))
    showToast(`已为「${enterpriseName}」初始化「${item.name}」`)
  }

  const startCheckout = (draft: CheckoutDraft) => {
    if (!draft.appIds.length) return
    const order: MarketOrder = {
      id: `ORD-${Date.now().toString().slice(-8)}`,
      offeringKey: draft.offeringKey,
      offeringName: draft.name,
      enterpriseId,
      enterpriseName,
      amount: draft.kind === 'trial' || draft.kind === 'convert' ? 0 : draft.amount,
      createdAt: nowStamp(),
      status: 'pending_payment',
      paymentStatus: 'none',
      intent: draft.kind === 'renew' || draft.kind === 'convert' ? draft.kind : draft.kind === 'trial' ? 'trial' : 'new',
      targetSubscriptionId: draft.targetSubscriptionId,
      appIds: draft.appIds,
    }
    updateMarket((state) => audit({ ...state, orders: [order, ...state.orders] }, '创建订单', `${draft.name} · ${enterpriseName}`))
    setOrderId(order.id)
  }

  const settle = (id: string, status: PaymentStatus) => {
    const order = market.orders.find((item) => item.id === id)
    if (!order) return
    const periodDays = Number(market.renewalTerms.periodDays) || 30

    updateMarket((state) => {
      const current = state.orders.find((item) => item.id === id)
      if (!current) return state
      let next: MarketState = {
        ...state,
        orders: state.orders.map((item) => (item.id === id ? { ...item, paymentStatus: status } : item)),
      }
      if (status !== 'succeeded') {
        return audit(next, '支付回执', `${current.id} · ${PAYMENT_STATUS_LABEL[status]}（未发放权益）`)
      }

      const target = current.targetSubscriptionId
        ? state.subscriptions.find((item) => item.id === current.targetSubscriptionId)
        : null
      if (target && current.intent === 'renew') {
        next = {
          ...next,
          subscriptions: state.subscriptions.map((item) => (item.id === target.id
            ? { ...item, kind: item.kind === 'trial' ? 'paid' : item.kind, endsAt: addDays(periodDays, new Date(item.endsAt)), amount: current.amount }
            : item)),
          orders: next.orders.map((item) => (item.id === id ? { ...item, status: 'paid', subscriptionId: target.id } : item)),
        }
        return audit(next, '续费成功', `${target.name} · 延长 ${periodDays} 天`)
      }
      if (target && current.intent === 'convert') {
        next = {
          ...next,
          subscriptions: state.subscriptions.map((item) => (item.id === target.id
            ? { ...item, kind: 'paid', startsAt: addDays(0), endsAt: addDays(periodDays), amount: current.amount }
            : item)),
          orders: next.orders.map((item) => (item.id === id ? { ...item, status: 'paid', subscriptionId: target.id } : item)),
        }
        return audit(next, '试用转正式', `${target.name} · 正式期 ${periodDays} 天`)
      }

      const kind = current.intent === 'trial' ? 'trial' : 'paid'
      const days = kind === 'trial'
        ? Number(state.renewalTerms.trialDays) || 7
        : periodDays
      const subscription: MarketSubscription = {
        id: `SUB-${Date.now().toString().slice(-8)}`,
        name: current.offeringName,
        offeringKey: current.offeringKey,
        kind,
        startsAt: addDays(0),
        endsAt: addDays(days),
        amount: current.amount,
        apps: current.appIds.map((appId) => {
          const product = state.products.find((item) => item.appId === appId)
          return { appId, name: product?.name ?? appId, version: product?.version ?? '—', status: 'pending' as const }
        }),
      }
      next = {
        ...next,
        subscriptions: [subscription, ...state.subscriptions],
        orders: next.orders.map((item) => (item.id === id
          ? { ...item, status: 'paid', subscriptionId: subscription.id }
          : item)),
      }
      return audit(next, '支付成功', `${current.offeringName} · ${money(current.amount)} 测试币`)
    })
  }

  const cancelOrder = (id: string) => {
    updateMarket((state) => audit({
      ...state,
      orders: state.orders.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item)),
    }, '取消订单', id))
  }

  return (
    <div className="content lc-content">
      <div className="tabs lc-mk-area-tabs" role="tablist" aria-label="应用市场分区">
        <button type="button" role="tab" aria-selected={area === 'applications'} className={`tabs-item${area === 'applications' ? ' is-active' : ''}`} onClick={() => setArea('applications')}>应用商品与订阅</button>
        <button type="button" role="tab" aria-selected={area === 'operations'} className={`tabs-item${area === 'operations' ? ' is-active' : ''}`} onClick={() => setArea('operations')}>企业套餐与课时运营</button>
      </div>

      {area === 'applications' ? (
        <div className="lc-mk-root">
          <header className="lc-mk-heading">
            <div>
              <span className="lc-mk-eyebrow">APPLICATION MARKETPLACE</span>
              <h1 className="lc-page-title">应用市场</h1>
              <p className="lc-page-desc">发现成熟应用，组合企业所需能力，跟踪订阅与交付。</p>
            </div>
            <label className="lc-mk-enterprise">
              <span>当前企业</span>
              <Select
                ariaLabel="当前企业"
                value={enterpriseId}
                options={tenants.map((tenant) => ({ label: tenant.name, value: tenant.id }))}
                onChange={(value) => setEnterpriseId(String(value))}
              />
            </label>
          </header>

          <ApplicationsArea
            market={market}
            updateMarket={updateMarket}
            audit={audit}
            enterpriseName={enterpriseName}
            onCheckout={startCheckout}
            onOpenOrder={setOrderId}
            onInstall={install}
          />
        </div>
      ) : (
        <MarketLessons
          market={market}
          updateMarket={updateMarket}
          audit={audit}
          enterpriseId={enterpriseId}
          enterpriseName={enterpriseName}
          tenants={tenants}
          onEnterpriseChange={setEnterpriseId}
        />
      )}

      <OrderDialog
        market={market}
        orderId={orderId}
        onClose={() => setOrderId(null)}
        onSettle={settle}
        onCancel={cancelOrder}
        onInstall={install}
      />
    </div>
  )
}

function OrderDialog({ market, orderId, onClose, onSettle, onCancel, onInstall }: {
  market: MarketState
  orderId: string | null
  onClose: () => void
  onSettle: (orderId: string, status: PaymentStatus) => void
  onCancel: (orderId: string) => void
  onInstall: (subscriptionId: string, appId: string) => void
}) {
  const order = market.orders.find((item) => item.id === orderId) ?? null
  const subscription = order?.subscriptionId
    ? market.subscriptions.find((item) => item.id === order.subscriptionId) ?? null
    : null
  const paymentUnknown = order?.paymentStatus === 'unknown'
  const canCancel = order?.status === 'pending_payment' && (order.paymentStatus === 'none' || order.paymentStatus === 'failed')
  return (
    <Dialog
      open={Boolean(order)}
      width="lg"
      title="订单与交付进度"
      onClose={onClose}
      footer={(
        <>
          {canCancel && (
            <Button type="button" variant="text" onClick={() => { if (order) onCancel(order.id) }}>取消订单</Button>
          )}
          <Button type="button" variant="secondary" onClick={onClose}>关闭</Button>
        </>
      )}
    >
      {order && (
        <>
          <p className="lc-mk-note">支付状态来自下方「模拟回执」按钮；未接真实支付渠道，不发生真实扣款。</p>
          <div className="lc-mk-order-head">
            <div>
              <strong>{order.offeringName}</strong>
              <small>{order.id} · {order.enterpriseName}</small>
            </div>
            <b>{money(order.amount)} 测试币</b>
          </div>
          <div className="lc-mk-steps">
            <div className="is-done"><i>1</i>订单<small>{ORDER_STATUS_LABEL[order.status]}</small></div>
            <span>→</span>
            <div className={order.paymentStatus === 'succeeded' ? 'is-done' : paymentUnknown ? 'is-warn' : ''}><i>2</i>支付<small>{PAYMENT_STATUS_LABEL[order.paymentStatus]}</small></div>
            <span>→</span>
            <div className={subscription ? 'is-done' : ''}><i>3</i>订阅<small>{order.status === 'paid' ? '本单已交付' : subscription ? subscriptionKindLabel(subscription) : '尚未授权'}</small></div>
            <span>→</span>
            <div className={subscription?.apps.every((app) => app.status === 'installed') ? 'is-done' : ''}><i>4</i>企业实例<small>按应用初始化</small></div>
          </div>
          {order.status === 'pending_payment' && (
            <div className="lc-mk-payment">
              <h4>{paymentUnknown ? '支付结果待确认' : '等待支付'}</h4>
              <p>{paymentUnknown
                ? '本次订单尚未增加或延长权益，原订阅按原期限继续判断；回查不会发起新的扣费请求。'
                : '本地模拟支付：选择回执以检查授权与恢复路径，不会发生真实扣款。'}</p>
              <div className="lc-mk-actions">
                <Button type="button" variant="primary" onClick={() => onSettle(order.id, 'succeeded')}>
                  {paymentUnknown ? '模拟回查：已支付' : '模拟成功回执'}
                </Button>
                <Button type="button" variant="secondary" onClick={() => onSettle(order.id, 'failed')}>
                  {paymentUnknown ? '模拟回查：未支付' : '模拟失败回执'}
                </Button>
                <Button type="button" variant="secondary" disabled={paymentUnknown} onClick={() => onSettle(order.id, 'unknown')}>模拟结果未知</Button>
              </div>
            </div>
          )}
          {subscription && (
            <div className="lc-mk-deliver">
              <h4>{order.targetSubscriptionId ? '原企业实例（保留）' : '企业安装'}</h4>
              <p className="lc-mk-note">本单新增期限：{shortDate(subscription.startsAt)} — {shortDate(subscription.endsAt)}；{order.targetSubscriptionId ? '原固定版本不变。' : '固定版本不随市场升级。'}</p>
              {subscription.apps.map((app) => (
                <div className="lc-mk-install-line" key={app.appId}>
                  <div>
                    <strong>{app.name}</strong>
                    <small>{app.version} · {app.status === 'installed' ? '已初始化' : app.status === 'failed' ? '初始化失败' : '待初始化'}</small>
                    {app.error && <span className="lc-mk-inline-error">{app.error}</span>}
                  </div>
                  <Button
                    type="button"
                    variant="primary" size="small"
                    disabled={app.status === 'installed'}
                    onClick={() => onInstall(subscription.id, app.appId)}
                  >
                    {app.status === 'failed' ? '重试安装（不重复支付）' : '初始化企业实例'}
                  </Button>
                </div>
              ))}
              <p className="lc-mk-note">初始化后需绑定本企业角色、数据范围与服务；商品下架不追删已付实例，不改变历史业务数据。</p>
            </div>
          )}
        </>
      )}
    </Dialog>
  )
}

function ApplicationsArea({ market, updateMarket, audit, enterpriseName, onCheckout, onOpenOrder, onInstall }: {
  market: MarketState
  updateMarket: (updater: (state: MarketState) => MarketState) => void
  audit: AuditFn
  enterpriseName: string
  onCheckout: (draft: CheckoutDraft) => void
  onOpenOrder: (id: string) => void
  onInstall: (subscriptionId: string, appId: string) => void
}) {
  const [tab, setTab] = useState<MarketTab>('catalog')
  return (
    <>
      <div className="tabs lc-mk-tabs" role="tablist" aria-label="应用市场视图">
        {TABS.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} className={`tabs-item${tab === item.id ? ' is-active' : ''}`} onClick={() => setTab(item.id)}>{item.name}</button>
        ))}
      </div>

      {tab === 'catalog' && <CatalogPanel market={market} onCheckout={onCheckout} onJumpOperations={() => setTab('operations')} />}
      {tab === 'packages' && <PackagesPanel market={market} onCheckout={onCheckout} />}
      {tab === 'account' && (
        <AccountPanel
          market={market}
          enterpriseName={enterpriseName}
          onOpenOrder={onOpenOrder}
          onInstall={onInstall}
          onCheckout={onCheckout}
        />
      )}
      {tab === 'operations' && <OperationsPanel market={market} updateMarket={updateMarket} audit={audit} />}
    </>
  )
}

function CatalogPanel({ market, onCheckout, onJumpOperations }: {
  market: MarketState
  onCheckout: (draft: CheckoutDraft) => void
  onJumpOperations: () => void
}) {
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('')
  const [detail, setDetail] = useState<MarketProduct | null>(null)
  const navigate = useNavigate()
  const products = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return market.products.filter((product) => product.status === 'listed'
      && (!kind || product.kind === kind)
      && (!keyword || `${product.name}${product.description}${product.category}`.toLowerCase().includes(keyword)))
  }, [kind, market.products, query])

  return (
    <>
      <section className="lc-mk-hero">
        <div className="lc-mk-hero-copy">
          <div className="lc-mk-hero-kicker-row">
            <span className="lc-mk-kicker">ONE MARKET · MULTIPLE DELIVERY FORMS</span>
            <i aria-hidden="true" />
          </div>
          <h2>从应用选择，<em>到企业可用。</em></h2>
          <p>低代码、混合与独立代码应用使用统一发布清单交付。</p>
          <div className="lc-mk-hero-tags">
            <span><i className="lc-mk-hero-chip"><img src={bannerTraceIcon} alt="" /></i>版本可追溯</span>
            <span><i className="lc-mk-hero-chip"><img src={bannerLayersIcon} alt="" /></i>权益不重复累计</span>
            <span><i className="lc-mk-hero-chip"><img src={bannerOrgIcon} alt="" /></i>企业独立初始化</span>
          </div>
        </div>
      </section>

      <div className="lc-mk-toolbar">
        <label className="inp lc-search lc-mk-search">
          <Icon name="search" size={14} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索应用名称与用途" aria-label="搜索应用" />
        </label>
        <div className="lc-mk-select">
          <Select ariaLabel="应用形态" value={kind} options={KIND_FILTERS} onChange={(value) => setKind(String(value))} />
        </div>
        <span className="lc-mk-count">{products.length} 个上架应用</span>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon="grid"
          title={query || kind ? '没有匹配的应用' : '暂时没有上架应用'}
          description={query || kind ? '调整关键词或应用形态后再试。' : '应用发布或独立代码登记后，市场读取发布清单。'}
          action={<Button type="button" variant="secondary" onClick={onJumpOperations}>查看运营管理</Button>}
        />
      ) : (
        <div className="lc-mk-cards">
          {products.map((product) => (
            <article className="lc-mk-card" key={product.appId}>
              <div className="lc-mk-card-top">
                <span className="lc-mk-app-icon">{product.name.slice(0, 1)}</span>
                <span className={`tag is-light ${KIND_TONE[product.kind]}`}>{KIND_LABEL[product.kind]}</span>
              </div>
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <div className="lc-mk-card-tags"><span>{product.version}</span><span>{product.publisher}</span><span>{product.entitlements.length} 项权益</span></div>
              <div className="lc-mk-card-price"><b>{money(product.price)}</b><small>测试币 / 演示 30 天</small></div>
              <div className="lc-mk-card-actions">
                <Button type="button" variant="text" onClick={() => setDetail(product)}>应用详情</Button>
                <Button type="button" variant="text" onClick={() => onCheckout({ offeringKey: `trial:${product.appId}`, name: `${product.name} · 试用`, amount: 0, appIds: [product.appId], kind: 'trial' })}>试用</Button>
                <Button type="button" variant="primary" size="small" onClick={() => onCheckout({ offeringKey: `single:${product.appId}`, name: product.name, amount: product.price, appIds: [product.appId], kind: 'single' })}>选择应用</Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(detail)}
        title={detail ? `${detail.name} · 应用详情` : '应用详情'}
        onClose={() => setDetail(null)}
        width="lg"
        footer={detail ? (
          <>
            {detail.kind !== 'code' && (
              <Button type="button" variant="secondary" onClick={() => navigate(`/lowcode/design?design=${detail.marketItemId}`)}>查看应用设计</Button>
            )}
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                onCheckout({ offeringKey: `single:${detail.appId}`, name: detail.name, amount: detail.price, appIds: [detail.appId], kind: 'single' })
                setDetail(null)
              }}
            >
              选择此应用
            </Button>
          </>
        ) : undefined}
      >
        {detail && (
          <div className="lc-mk-detail">
            <div className="lc-mk-detail-banner">
              <span className="lc-mk-app-icon">{detail.name.slice(0, 1)}</span>
              <div>
                <strong>{detail.name}</strong>
                <small>{KIND_LABEL[detail.kind]} · {detail.version}</small>
              </div>
              <span className="tag is-light">{detail.category}</span>
            </div>
            <p>{detail.description}</p>
            <h4>发布清单</h4>
            <dl className="lc-mk-dl">
              <dt>应用标识</dt><dd>{detail.appId}</dd>
              <dt>交付版本</dt><dd>{detail.version}</dd>
              <dt>服务来源</dt><dd>自营应用 · 使用统一身份与企业授权</dd>
            </dl>
            <h4>交付权益</h4>
            <div className="lc-mk-grants">
              {detail.entitlements.map((entitlement) => <span className="tag is-light" key={entitlement}>{entitlement}</span>)}
            </div>
            <p className="lc-mk-note">购买只提供商业使用资格，不授予全业务数据读取权；实际功能、数据和任务仍按企业身份边界执行。</p>
          </div>
        )}
      </Modal>
    </>
  )
}

/** 三档套餐的图标与底色（与 Figma 方案一一对应：立方体 / 楼宇 / 钻石） */
const PLAN_VISUALS = [
  { icon: 'layers', tone: 'neutral' },
  { icon: 'building', tone: 'brand' },
  { icon: 'star', tone: 'gold' },
] as const

function PackagesPanel({ market, onCheckout }: { market: MarketState; onCheckout: (draft: CheckoutDraft) => void }) {
  return (
    <>
      <div className="lc-mk-section-heading">
        <div>
          <h2>按业务组合应用</h2>
          <p>标准、企业、旗舰是建议套餐；所含应用与计费单位可在运营管理中调整。</p>
        </div>
        <span className="tag is-light">示例方案 · 待业务定稿</span>
      </div>
      <div className="lc-mk-plans">
        {market.packages.map((pack, index) => {
          const names = pack.appIds.map((appId) => market.products.find((product) => product.appId === appId)?.name ?? appId)
          const blocked = pack.status !== 'listed' || names.length === 0
          const recommended = index === 1
          const visual = PLAN_VISUALS[Math.min(index, PLAN_VISUALS.length - 1)]
          return (
            <article
              className={`lc-mk-plan${recommended ? ' is-recommended' : ''}${blocked ? ' is-blocked' : ''}`}
              key={pack.id}
            >
              {recommended && (
                <span className="lc-mk-plan-badge">
                  <Icon name="star" size={16} />
                  推荐选择
                </span>
              )}

              <div className="lc-mk-plan-head">
                <span className={`lc-mk-plan-icon is-${visual.tone}`}>
                  <Icon name={visual.icon} size={28} />
                </span>
                <div className="lc-mk-plan-headline">
                  <h3>{pack.name}</h3>
                  <p>{pack.description}</p>
                </div>
                <span className="lc-mk-plan-index">{String(index + 1).padStart(2, '0')}</span>
              </div>

              <div className="lc-mk-plan-price">
                {money(pack.amount)}
                <small>测试币 / 30 天</small>
              </div>

              <div className="lc-mk-plan-divider" />

              <div className="lc-mk-plan-body">
                <strong className="lc-mk-plan-includes">包含 {pack.appIds.length} 个应用</strong>
                {names.length > 0 ? (
                  <ul className={names.length > 4 ? 'is-two-col' : ''}>
                    {names.map((name) => (
                      <li key={name}>
                        <Icon className="lc-mk-plan-check" name="check" size={14} />
                        {name}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="lc-mk-plan-empty">等待发布清单登记</p>
                )}
              </div>

              <div className="lc-mk-plan-note">
                <Icon name="info" size={16} />
                <p>同一应用的相同权益取并集；同额度不重复相加。购买不扩大业务数据范围。</p>
              </div>

              {blocked && (
                <p className="lc-mk-plan-blocked">
                  {pack.status !== 'listed' ? '该套餐当前未开放新购' : '套餐尚未配置应用'}
                </p>
              )}

              <Button
                variant={recommended ? 'primary' : 'secondary'}
                size="large"
                long
                className={`lc-mk-plan-cta${blocked ? ' is-neutral' : ''}`}
                disabled={blocked}
                onClick={() => onCheckout({ offeringKey: `package:${pack.id}`, name: pack.name, amount: pack.amount, appIds: pack.appIds, kind: 'package' })}
              >
                选择{pack.name}
                {recommended && <Icon name="chevronRight" size={16} />}
              </Button>
            </article>
          )
        })}
      </div>
    </>
  )
}

function AccountPanel({ market, enterpriseName, onOpenOrder, onInstall, onCheckout }: {
  market: MarketState
  enterpriseName: string
  onOpenOrder: (id: string) => void
  onInstall: (subscriptionId: string, appId: string) => void
  onCheckout: (draft: CheckoutDraft) => void
}) {
  const { showToast } = useToast()
  const [accountTab, setAccountTab] = useState<AccountTab>('subscriptions')
  const subscriptions = market.subscriptions
  const grants = distinctGrants(market)
  const bills = billsOf(market)
  const pendingInstall = subscriptions.reduce((total, subscription) => total + subscription.apps.filter((app) => app.status !== 'installed').length, 0)

  const continueSubscription = (subscription: MarketSubscription) => {
    const product = market.products.find((item) => item.appId === subscription.apps[0]?.appId)
    const converting = subscription.kind === 'trial'
    onCheckout({
      offeringKey: `renew:${subscription.id}`,
      name: `${subscription.name.replace(/\s*·\s*试用$/, '')} · ${converting ? '试用转正式' : '续费'}`,
      amount: converting ? 0 : product?.price ?? subscription.amount,
      appIds: subscription.apps.map((app) => app.appId),
      kind: converting ? 'convert' : 'renew',
      targetSubscriptionId: subscription.id,
    })
  }

  const exportBills = () => {
    const rows = ['订单,商品,金额,支付时间,回执', ...bills.map((bill) => `${bill.orderId},${bill.offeringName},${bill.amount},${bill.paidAt},${bill.receipt}`)]
    const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `应用市场对账_${enterpriseName}.csv`
    link.click()
    URL.revokeObjectURL(url)
    showToast('模拟对账已导出')
  }

  return (
    <>
      <div className="lc-mk-stats">
        <div><span>有效商业订阅</span><b>{subscriptions.filter(subscriptionValid).length}</b><small>不等同业务数据授权</small></div>
        <div><span>去重后权益</span><b>{grants.length}</b><small>相同权益不重复累计</small></div>
        <div><span>待初始化应用</span><b>{pendingInstall}</b><small>已支付失败只重试安装</small></div>
        <div><span>模拟已付订单</span><b>{bills.length}</b><small>{enterpriseName}</small></div>
      </div>

      <div className="tabs lc-mk-subtabs">
        {([
          ['subscriptions', '我的订阅'],
          ['orders', '订单记录'],
          ['bills', '对账账单'],
        ] as Array<[AccountTab, string]>).map(([id, label]) => (
          <button key={id} type="button" className={`tabs-item${accountTab === id ? ' is-active' : ''}`} onClick={() => setAccountTab(id)}>{label}</button>
        ))}
      </div>

      {accountTab === 'subscriptions' && (
        <>
          {subscriptions.length === 0 && (
            <EmptyState icon="wallet" title="还没有有效购买记录" description="模拟支付成功后生成订阅，支付结果未知不会发放权益。" />
          )}
          {subscriptions.map((subscription) => (
            <article className="lc-mk-subscription" key={subscription.id}>
              <header>
                <div>
                  <h3>{subscription.name}</h3>
                  <small>{subscription.id} · {shortDate(subscription.startsAt)} — {shortDate(subscription.endsAt)}</small>
                </div>
                <StatusTag status={subscriptionValid(subscription) ? subscriptionKindLabel(subscription) : '已过期'} />
              </header>
              {subscription.apps.map((app) => (
                <div className="lc-mk-sub-app" key={app.appId}>
                  <span className="lc-mk-app-icon is-small">{app.name.slice(0, 1)}</span>
                  <div>
                    <strong>{app.name}</strong>
                    <small>{app.version}</small>
                    {app.error && <span className="lc-mk-inline-error">{app.error}</span>}
                  </div>
                  <StatusTag status={app.status === 'installed' ? '已启用' : app.status === 'failed' ? '待处理' : '待配置'} />
                  <Button
                    type="button"
                    variant="secondary" size="small"
                    disabled={!subscriptionValid(subscription) || app.status === 'installed'}
                    onClick={() => onInstall(subscription.id, app.appId)}
                  >
                    {app.status === 'failed' ? '重试安装' : '初始化企业实例'}
                  </Button>
                </div>
              ))}
              {(subscription.offeringKey.startsWith('single:') || subscription.offeringKey.startsWith('trial:') || subscription.offeringKey.startsWith('renew:')) && (
                <div className="lc-mk-actions">
                  <Button
                    type="button"
                    variant="primary" size="small"
                    disabled={!subscriptionValid(subscription)}
                    onClick={() => continueSubscription(subscription)}
                  >
                    {subscription.kind === 'trial' ? '试用转正式' : '续费原订阅'}
                  </Button>
                  <small className="lc-mk-note">沿用当前固定版本和原企业实例，不自动升级应用。</small>
                </div>
              )}
              <p className="lc-mk-note">初始化后需绑定本企业角色、数据范围与服务；商品下架不追删已付实例，不改变历史业务数据。</p>
            </article>
          ))}
          {grants.length > 0 && (
            <div className="lc-mk-grant-box">
              <h3>当前企业的有效权益</h3>
              <div>
                {grants.map((grant) => (
                  <span className="tag is-light" key={grant.label}>
                    {grant.label}
                    {grant.sources > 1 && <small>{grant.sources} 份来源已合并</small>}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {accountTab === 'orders' && (
        <div className="lc-mk-table">
          <table className="ds-table">
            <thead><tr><th>订单 / 商品</th><th>创建时间</th><th>订单金额</th><th>订单状态</th><th>支付状态</th><th className="is-right">操作</th></tr></thead>
            <tbody>
              {market.orders.length === 0 && (
                <tr><td colSpan={6}><EmptyState icon="file" title="暂无订单" description="从应用目录选择商品后可创建模拟订单。" /></td></tr>
              )}
              {market.orders.map((order) => (
                <tr key={order.id}>
                  <td><div className="lc-mk-table-strong"><strong>{order.offeringName}</strong><small>{order.id}</small></div></td>
                  <td className="ds-table-muted">{order.createdAt}</td>
                  <td className="ds-table-num">{money(order.amount)}</td>
                  <td><StatusTag status={ORDER_STATUS_LABEL[order.status]} /></td>
                  <td className="ds-table-muted">{PAYMENT_STATUS_LABEL[order.paymentStatus]}</td>
                  <td className="is-right"><Button type="button" variant="text" onClick={() => onOpenOrder(order.id)}>查看与处理</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {accountTab === 'bills' && (
        <>
          <div className="lc-mk-toolbar">
            <span className="lc-mk-note">仅记录模拟成功回执，不是现金收款凭证或发票。</span>
            <Button type="button" variant="secondary" size="small" onClick={exportBills} disabled={bills.length === 0}>导出模拟对账</Button>
          </div>
          <div className="lc-mk-table">
            <table className="ds-table">
              <thead><tr><th>订单</th><th>商品</th><th>金额（测试币）</th><th>模拟支付时间</th><th>回执</th></tr></thead>
              <tbody>
                {bills.length === 0 && (
                  <tr><td colSpan={5}><EmptyState icon="file" title="暂无模拟已付账单" description="支付成功后自动生成对账记录。" /></td></tr>
                )}
                {bills.map((bill) => (
                  <tr key={bill.orderId}>
                    <td className="ds-table-muted">{bill.orderId}</td>
                    <td>{bill.offeringName}</td>
                    <td className="ds-table-num">{money(bill.amount)}</td>
                    <td className="ds-table-muted">{bill.paidAt}</td>
                    <td className="ds-table-muted">{bill.receipt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  )
}

function OperationsPanel({ market, updateMarket, audit }: {
  market: MarketState
  updateMarket: (updater: (state: MarketState) => MarketState) => void
  audit: AuditFn
}) {
  const { showToast } = useToast()
  const [prices, setPrices] = useState<Record<string, number>>(() => Object.fromEntries(market.products.map((product) => [product.appId, product.price])))
  const [terms, setTerms] = useState<RenewalTerms>(market.renewalTerms)
  const [packDraft, setPackDraft] = useState<MarketPackage | null>(null)

  const saveTerms = () => {
    if (!terms.trialDays || !terms.periodDays || !terms.conversion || !terms.allowUnlisted) {
      showToast('请完整填写订阅条款', 'error')
      return
    }
    if (!terms.accepted) {
      showToast('请先确认订阅条款', 'error')
      return
    }
    updateMarket((state) => audit({ ...state, renewalTerms: terms }, '保存订阅条款', `试用 ${terms.trialDays} 天 · 续费 ${terms.periodDays} 天`))
    showToast('订阅条款已保存')
  }

  const saveProduct = (product: MarketProduct, patch: Partial<MarketProduct>) => {
    updateMarket((state) => audit({
      ...state,
      products: state.products.map((item) => (item.appId === product.appId ? { ...item, ...patch } : item)),
    }, '商品更新', `${product.name}${patch.price !== undefined ? ` · 价格 ${patch.price}` : ''}${patch.status ? ` · ${patch.status === 'listed' ? '上架' : '下架'}` : ''}`))
  }

  return (
    <>
      <section className="lc-mk-panel">
        <div className="lc-mk-section-heading compact">
          <div>
            <h3>单应用试用与续费</h3>
            <p>正式商业政策未设置；新试用含所选应用当前已发布权益，续费保留原版本。</p>
          </div>
        </div>
        <div className="lc-mk-form-grid">
          <label className="lc-prop-field">
            <span>试用天数<i className="lc-required">*</i></span>
            <label className="inp"><input type="number" min={1} value={terms.trialDays} onChange={(event) => setTerms({ ...terms, trialDays: event.target.value ? Number(event.target.value) : '' })} aria-label="试用天数" /></label>
          </label>
          <label className="lc-prop-field">
            <span>每次续费/转正式天数<i className="lc-required">*</i></span>
            <label className="inp"><input type="number" min={1} value={terms.periodDays} onChange={(event) => setTerms({ ...terms, periodDays: event.target.value ? Number(event.target.value) : '' })} aria-label="续费天数" /></label>
          </label>
          <label className="lc-prop-field">
            <span>转正式生效时点<i className="lc-required">*</i></span>
            <Select
              ariaLabel="转正式生效时点"
              value={terms.conversion}
              options={[{ label: '请选择', value: '' }, { label: '支付成功立即生效', value: 'immediate' }, { label: '试用期满后生效', value: 'after_trial' }]}
              onChange={(value) => setTerms({ ...terms, conversion: String(value) as RenewalTerms['conversion'] })}
            />
          </label>
          <label className="lc-prop-field">
            <span>已下架商品原版本续费<i className="lc-required">*</i></span>
            <Select
              ariaLabel="已下架商品续费"
              value={terms.allowUnlisted}
              options={[{ label: '请选择', value: '' }, { label: '允许原订阅续费', value: 'allow' }, { label: '拒绝，需恢复上架', value: 'block' }]}
              onChange={(value) => setTerms({ ...terms, allowUnlisted: String(value) as RenewalTerms['allowUnlisted'] })}
            />
          </label>
        </div>
        <label className="lc-mk-check">
          <input type="checkbox" checked={terms.accepted} onChange={(event) => setTerms({ ...terms, accepted: event.target.checked })} />
          确认所填订阅条款，后续订单按此规则创建
        </label>
        <Button type="button" variant="primary" onClick={saveTerms}>保存订阅条款</Button>
      </section>

      <div className="lc-mk-section-heading compact">
        <div><h3>商品与交付运营</h3><p>维护自营商品价格、上架状态与交付版本。</p></div>
      </div>
      <div className="lc-mk-table">
        <table className="ds-table">
          <thead><tr><th>应用 / 形态</th><th>发布版本</th><th>权益与校验</th><th>价格（测试币）</th><th>商品状态</th><th className="is-right">操作</th></tr></thead>
          <tbody>
            {market.products.map((product) => (
              <tr key={product.appId}>
                <td><div className="lc-mk-table-strong"><strong>{product.name}</strong><small>{KIND_LABEL[product.kind]}</small></div></td>
                <td className="ds-table-muted">{product.version}</td>
                <td><span className="tag is-light is-green">{product.entitlements.length} 项权益 · 清单可用</span></td>
                <td>
                  <label className="inp is-sm lc-mk-price">
                    <input
                      type="number"
                      min={0}
                      value={prices[product.appId] ?? 0}
                      onChange={(event) => setPrices({ ...prices, [product.appId]: Number(event.target.value) })}
                      aria-label={`${product.name}价格`}
                    />
                  </label>
                </td>
                <td><StatusTag status={product.status === 'listed' ? '已上架' : '已下架'} /></td>
                <td className="is-right">
                  <div className="ds-table-actions">
                    <Button
                      type="button"
                      variant="text"
                      onClick={() => { saveProduct(product, { price: prices[product.appId] ?? product.price }); showToast(`已保存「${product.name}」价格`) }}
                    >
                      保存
                    </Button>
                    {product.status === 'listed'
                      ? <Button type="button" variant="text" onClick={() => saveProduct(product, { status: 'unlisted' })}>下架</Button>
                      : <Button type="button" variant="text" onClick={() => saveProduct(product, { status: 'listed' })}>上架</Button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lc-mk-section-heading compact">
        <div><h3>套餐组合</h3><p>修改只影响新订单，已付订单保留购买时版本与权益。</p></div>
      </div>
      <div className="lc-mk-package-rows">
        {market.packages.map((pack) => (
          <div key={pack.id}>
            <strong>{pack.name}</strong>
            <span>{pack.appIds.map((appId) => market.products.find((product) => product.appId === appId)?.name ?? appId).join(' + ') || '尚未配置应用'}</span>
            <span>{money(pack.amount)} 测试币</span>
            <Button type="button" variant="text" onClick={() => setPackDraft(JSON.parse(JSON.stringify(pack)) as MarketPackage)}>编辑组合</Button>
          </div>
        ))}
      </div>

      <div className="lc-mk-section-heading compact">
        <div><h3>操作记录</h3><p>最近 20 条本地商业链路操作。</p></div>
      </div>
      <div className="lc-mk-audit">
        {market.audit.length === 0 && <p className="lc-mk-note">暂无操作记录。</p>}
        {market.audit.slice(0, 20).map((entry) => (
          <div key={entry.id}><i /><strong>{entry.type}</strong><span>{entry.detail}</span><small>{entry.time}</small></div>
        ))}
      </div>

      <Modal
        open={Boolean(packDraft)}
        title="编辑套餐"
        onClose={() => setPackDraft(null)}
        width="md"
        footer={(
          <>
            <Button type="button" variant="tertiary" onClick={() => setPackDraft(null)}>取消</Button>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                if (!packDraft) return
                updateMarket((state) => audit({
                  ...state,
                  packages: state.packages.map((item) => (item.id === packDraft.id ? packDraft : item)),
                }, '保存套餐', `${packDraft.name} · ${packDraft.appIds.length} 个应用`))
                setPackDraft(null)
                showToast('套餐已保存')
              }}
            >
              保存套餐
            </Button>
          </>
        )}
      >
        {packDraft && (
          <>
            <div className="lc-mk-form-grid">
              <label className="lc-prop-field">
                <span>套餐名称</span>
                <label className="inp"><input value={packDraft.name} onChange={(event) => setPackDraft({ ...packDraft, name: event.target.value })} aria-label="套餐名称" /></label>
              </label>
              <label className="lc-prop-field">
                <span>价格（测试币）</span>
                <label className="inp"><input type="number" min={0} value={packDraft.amount} onChange={(event) => setPackDraft({ ...packDraft, amount: Number(event.target.value) })} aria-label="套餐价格" /></label>
              </label>
            </div>
            <label className="lc-prop-field">
              <span>用途说明</span>
              <label className="inp"><input value={packDraft.description} onChange={(event) => setPackDraft({ ...packDraft, description: event.target.value })} aria-label="套餐说明" /></label>
            </label>
            <h4 className="lc-mk-modal-title">包含应用</h4>
            <div className="lc-mk-package-checks">
              {market.products.map((product) => (
                <label key={product.appId}>
                  <input
                    type="checkbox"
                    checked={packDraft.appIds.includes(product.appId)}
                    onChange={(event) => setPackDraft({
                      ...packDraft,
                      appIds: event.target.checked
                        ? [...packDraft.appIds, product.appId]
                        : packDraft.appIds.filter((appId) => appId !== product.appId),
                    })}
                  />
                  {product.name}<small>{product.version}</small>
                </label>
              ))}
            </div>
            <label className="lc-mk-check">
              <input type="checkbox" checked={packDraft.status === 'listed'} onChange={(event) => setPackDraft({ ...packDraft, status: event.target.checked ? 'listed' : 'unlisted' })} />
              允许新购（所含商品仍须全部上架且清单有效）
            </label>
          </>
        )}
      </Modal>
    </>
  )
}
