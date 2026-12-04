import { useMemo, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import { emptyLessonAccount, lessonAccount, lessonTotals, money, nowStamp, shortDate, type LessonAccount, type LessonBatch, type LessonConsumption, type LessonLedgerEntry, type MarketState } from '../market'
import Icon from '../icons'
import { Modal, StatusTag } from '../ui'

type LessonTab = 'account' | 'packages' | 'grants' | 'rules'
type AccountSubTab = 'batches' | 'consumptions' | 'recharges' | 'flows'

const TABS: Array<{ id: LessonTab; name: string }> = [
  { id: 'account', name: '课时账户' },
  { id: 'packages', name: '企业功能套餐' },
  { id: 'grants', name: '套餐权益' },
  { id: 'rules', name: '订阅与课时规则' },
]

const SUB_TABS: Array<{ id: AccountSubTab; name: string }> = [
  { id: 'batches', name: '课时批次' },
  { id: 'consumptions', name: '培训消费' },
  { id: 'recharges', name: '充值订单' },
  { id: 'flows', name: '账户流水' },
]

export default function MarketLessons({
  market,
  updateMarket,
  audit,
  enterpriseId,
  enterpriseName,
  tenants,
  onEnterpriseChange,
}: {
  market: MarketState
  updateMarket: (updater: (state: MarketState) => MarketState) => void
  audit: (state: MarketState, type: string, detail: string) => MarketState
  enterpriseId: string
  enterpriseName: string
  tenants: Array<{ id: string; name: string }>
  onEnterpriseChange: (id: string) => void
}) {
  const { showToast } = useToast()
  const [tab, setTab] = useState<LessonTab>('account')
  const [accountTab, setAccountTab] = useState<AccountSubTab>('batches')
  const [rechargeOpen, setRechargeOpen] = useState(false)
  const [amount, setAmount] = useState<number | ''>(100)
  const [gift, setGift] = useState<number | ''>(0)

  const account = lessonAccount(market, enterpriseId)
  const totals = lessonTotals(account)
  const purchased = account.recharges.reduce((total, item) => total + item.amount, 0)
  const gifted = account.recharges.reduce((total, item) => total + item.gift, 0)
  const grants = useMemo(() => [...new Set(market.products.flatMap((product) => product.entitlements))], [market.products])

  const patchAccount = (mutate: (account: LessonAccount) => LessonAccount, type: string, detail: string) => {
    updateMarket((state) => {
      const existing = state.lessons.find((item) => item.enterpriseId === enterpriseId) ?? emptyLessonAccount(enterpriseId)
      const next = mutate(existing)
      const lessons = state.lessons.some((item) => item.enterpriseId === enterpriseId)
        ? state.lessons.map((item) => (item.enterpriseId === enterpriseId ? next : item))
        : [...state.lessons, next]
      return audit({ ...state, lessons }, type, detail)
    })
  }

  const reserveLesson = () => {
    if (totals.available < 1) {
      showToast('可用课时不足，请先充值课时', 'error')
      return
    }
    const businessId = `TASK-${Date.now().toString().slice(-6)}`
    patchAccount((current) => {
      let remaining = 1
      const batches = current.batches.map((batch) => {
        if (remaining <= 0 || batch.available <= 0) return batch
        const take = Math.min(batch.available, remaining)
        remaining -= take
        return { ...batch, available: batch.available - take, reserved: batch.reserved + take }
      })
      const consumption: LessonConsumption = {
        id: `USE-${Date.now().toString().slice(-6)}`,
        enterpriseId,
        businessId,
        title: '合成学习任务',
        quantity: 1,
        status: '已预占',
        createdAt: nowStamp(),
      }
      return {
        ...current,
        batches,
        consumptions: [consumption, ...current.consumptions],
        ledger: [{ id: `LGR-${Date.now().toString().slice(-6)}`, enterpriseId, time: nowStamp(), type: '预占课时', quantity: 1, note: `学习任务 ${businessId}` }, ...current.ledger],
      }
    }, '预占课时', `${enterpriseName} · 学习任务 ${businessId}`)
    setAccountTab('consumptions')
    showToast('已创建合成学习任务并预占 1 课时')
  }

  const settleConsumption = (consumption: LessonConsumption, action: 'complete' | 'release') => {
    patchAccount((current) => {
      const quantity = consumption.quantity
      const batches = current.batches.map((batch) => {
        if (action === 'complete') {
          const take = Math.min(batch.reserved, quantity)
          return take ? { ...batch, reserved: batch.reserved - take, consumed: batch.consumed + take } : batch
        }
        const give = Math.min(batch.reserved, quantity)
        return give ? { ...batch, reserved: batch.reserved - give, available: batch.available + give } : batch
      })
      return {
        ...current,
        batches,
        consumptions: current.consumptions.map((item) => (item.id === consumption.id
          ? { ...item, status: action === 'complete' ? '已完成' : '已撤销' }
          : item)),
        ledger: [{
          id: `LGR-${Date.now().toString().slice(-6)}`,
          enterpriseId,
          time: nowStamp(),
          type: action === 'complete' ? '消费完成' : '撤销预占',
          quantity,
          note: `学习任务 ${consumption.businessId}`,
        }, ...current.ledger],
      }
    }, action === 'complete' ? '培训消费' : '撤销预占', `${enterpriseName} · ${consumption.businessId}`)
    showToast(action === 'complete' ? '已记录学习完成，课时转为消费' : '已撤销预占，课时回到可用')
  }

  const submitRecharge = () => {
    const buy = Number(amount) || 0
    const bonus = Number(gift) || 0
    if (buy <= 0) {
      showToast('请填写充值课时数', 'error')
      return
    }
    updateMarket((state) => {
      const existing = state.lessons.find((item) => item.enterpriseId === enterpriseId)
      const batch: LessonBatch = {
        id: `BATCH-${Date.now().toString().slice(-6)}`,
        source: `充值 ${buy}${bonus ? ` + 赠送 ${bonus}` : ''}`,
        deposit: buy + bonus,
        available: buy + bonus,
        reserved: 0,
        consumed: 0,
        expired: 0,
        validUntil: '2027-12-31',
      }
      const recharge = {
        id: `RCG-${Date.now().toString().slice(-6)}`,
        enterpriseId,
        enterpriseName,
        amount: buy,
        gift: bonus,
        createdAt: nowStamp(),
        status: '已入账' as const,
      }
      const entry: LessonLedgerEntry = {
        id: `LGR-${Date.now().toString().slice(-6)}`,
        enterpriseId,
        time: nowStamp(),
        type: '充值入账',
        quantity: buy + bonus,
        note: `批次 ${batch.id}`,
      }
      const lessons = existing
        ? state.lessons.map((item) => (item.enterpriseId === enterpriseId
          ? { ...item, batches: [batch, ...item.batches], recharges: [recharge, ...item.recharges], ledger: [entry, ...item.ledger] }
          : item))
        : [...state.lessons, { ...emptyLessonAccount(enterpriseId), batches: [batch], recharges: [recharge], ledger: [entry] }]
      return audit({ ...state, lessons }, '课时充值', `${enterpriseName} · ${buy + bonus} 课时`)
    })
    setRechargeOpen(false)
    setAmount(100)
    setGift(0)
    showToast(`已为「${enterpriseName}」入账 ${buy + bonus} 课时`)
  }

  return (
    <div className="lc-mk-root">
      <header className="lc-mk-heading">
        <div>
          <span className="lc-mk-eyebrow">企业功能套餐与培训服务</span>
          <h1 className="lc-page-title">订阅与课时运营</h1>
          <p className="lc-page-desc">功能按订阅开通，培训课时按企业共享账户扣用。</p>
        </div>
        <label className="lc-mk-enterprise">
          <span>当前企业</span>
          <Select
            ariaLabel="当前企业"
            value={enterpriseId}
            options={tenants.map((tenant) => ({ label: tenant.name, value: tenant.id }))}
            onChange={(value) => onEnterpriseChange(String(value))}
          />
        </label>
      </header>

      <div className="tabs lc-mk-tabs" role="tablist" aria-label="课时运营视图">
        {TABS.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} className={`tabs-item${tab === item.id ? ' is-active' : ''}`} onClick={() => setTab(item.id)}>{item.name}</button>
        ))}
      </div>

      {tab === 'account' && (
        <>
          <div className="lc-mk-section-heading">
            <div>
              <h2>企业共享课时账户</h2>
              <p>云课堂资格未失效；应用有效期与课时余额分别管理。</p>
            </div>
            <div className="lc-mk-actions">
              <Button type="button" variant="secondary" onClick={() => showToast('已刷新课时账户')}>
                <Icon name="refresh" size={14} />刷新账户
              </Button>
              <Button type="button" variant="primary" onClick={() => setRechargeOpen(true)}>
                <Icon name="wallet" size={14} />充值课时
              </Button>
            </div>
          </div>

          <div className="lc-mk-stats is-quad">
            <div><span>可用课时</span><b>{money(totals.available)}</b><small>购买 {money(purchased)} · 赠送 {money(gifted)}</small></div>
            <div><span>预占课时</span><b>{money(totals.reserved)}</b><small>等待完成或撤销</small></div>
            <div><span>已消费课时</span><b>{money(totals.consumed)}</b><small>培训商业用量</small></div>
            <div><span>已失效课时</span><b>{money(totals.expired)}</b><small>保留批次及历史凭据</small></div>
          </div>

          <div className="lc-mk-lesson-task">
            <div>
              <strong>用课时完成培训任务</strong>
              <p>本地模拟：创建任务先预占 1 课时，学习完成回执转消费，撤销则回到可用；从同一企业账户扣用。</p>
            </div>
            <Button type="button" variant="secondary" onClick={reserveLesson}>
              <Icon name="play" size={14} />创建合成学习任务
            </Button>
          </div>

          <div className="tabs lc-mk-subtabs">
            {SUB_TABS.map((item) => (
              <button key={item.id} type="button" className={`tabs-item${accountTab === item.id ? ' is-active' : ''}`} onClick={() => setAccountTab(item.id)}>{item.name}</button>
            ))}
          </div>

          {accountTab === 'batches' && (
            <div className="lc-mk-table">
              <table className="ds-table">
                <thead><tr><th>来源 / 批次</th><th>入账</th><th>可用</th><th>预占</th><th>已消费</th><th>失效</th><th>有效截止</th></tr></thead>
                <tbody>
                  {account.batches.length === 0 && (
                    <tr><td colSpan={7}><div className="lc-mk-table-empty">暂无课时批次，充值支付明确成功后，购买与赠送分别入账。</div></td></tr>
                  )}
                  {account.batches.map((batch) => (
                    <tr key={batch.id}>
                      <td><div className="lc-mk-table-strong"><strong>{batch.source}</strong><small>{batch.id}</small></div></td>
                      <td className="ds-table-num">{money(batch.deposit)}</td>
                      <td className="ds-table-num">{money(batch.available)}</td>
                      <td className="ds-table-num">{money(batch.reserved)}</td>
                      <td className="ds-table-num">{money(batch.consumed)}</td>
                      <td className="ds-table-num">{money(batch.expired)}</td>
                      <td className="ds-table-muted">{batch.validUntil}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {accountTab === 'consumptions' && (
            <div className="lc-mk-table">
              <table className="ds-table">
                <thead><tr><th>消费单</th><th>任务 / 业务号</th><th>课时</th><th>创建时间</th><th>状态</th><th className="is-right">操作</th></tr></thead>
                <tbody>
                  {account.consumptions.length === 0 && (
                    <tr><td colSpan={6}><div className="lc-mk-table-empty">暂无培训消费，培训计划消耗课时后，这里按课程与班级记录明细。</div></td></tr>
                  )}
                  {account.consumptions.map((item) => (
                    <tr key={item.id}>
                      <td className="ds-table-muted">{item.id}</td>
                      <td><div className="lc-mk-table-strong"><strong>{item.title}</strong><small>{item.businessId}</small></div></td>
                      <td className="ds-table-num">{money(item.quantity)}</td>
                      <td className="ds-table-muted">{item.createdAt}</td>
                      <td><StatusTag status={item.status} /></td>
                      <td className="is-right">
                        {item.status === '已预占' ? (
                          <div className="lc-mk-row-actions">
                            <Button type="button" variant="text" onClick={() => settleConsumption(item, 'complete')}>完成学习</Button>
                            <Button type="button" variant="text" onClick={() => settleConsumption(item, 'release')}>撤销预占</Button>
                          </div>
                        ) : <span className="ds-table-muted">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {accountTab === 'recharges' && (
            <div className="lc-mk-table">
              <table className="ds-table">
                <thead><tr><th>充值单</th><th>企业</th><th>购买课时</th><th>赠送课时</th><th>创建时间</th><th>状态</th></tr></thead>
                <tbody>
                  {account.recharges.length === 0 && (
                    <tr><td colSpan={6}><div className="lc-mk-table-empty">暂无充值订单，充值成功后自动生成入账批次。</div></td></tr>
                  )}
                  {account.recharges.map((item) => (
                    <tr key={item.id}>
                      <td className="ds-table-muted">{item.id}</td>
                      <td>{item.enterpriseName}</td>
                      <td className="ds-table-num">{money(item.amount)}</td>
                      <td className="ds-table-num">{money(item.gift)}</td>
                      <td className="ds-table-muted">{item.createdAt}</td>
                      <td><StatusTag status={item.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {accountTab === 'flows' && (
            <div className="lc-mk-table">
              <table className="ds-table">
                <thead><tr><th>流水号</th><th>时间</th><th>类型</th><th>课时</th><th>说明</th></tr></thead>
                <tbody>
                  {account.ledger.length === 0 && (
                    <tr><td colSpan={5}><div className="lc-mk-table-empty">暂无账户流水，课时入账、预占、消费与失效都会写入流水，可追溯到批次。</div></td></tr>
                  )}
                  {account.ledger.map((entry) => (
                    <tr key={entry.id}>
                      <td className="ds-table-muted">{entry.id}</td>
                      <td className="ds-table-muted">{entry.time}</td>
                      <td>{entry.type}</td>
                      <td className="ds-table-num">{money(entry.quantity)}</td>
                      <td className="ds-table-muted">{entry.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {tab === 'packages' && (
        <>
          <div className="lc-mk-section-heading">
            <div><h2>企业功能套餐</h2><p>套餐按订阅开通功能，所含应用与权益在市场运营管理中维护。</p></div>
          </div>
          <div className="lc-mk-table">
            <table className="ds-table">
              <thead><tr><th>套餐</th><th>包含应用</th><th>金额（测试币）</th><th>状态</th></tr></thead>
              <tbody>
                {market.packages.map((pack) => (
                  <tr key={pack.id}>
                    <td><div className="lc-mk-table-strong"><strong>{pack.name}</strong><small>{pack.description}</small></div></td>
                    <td className="ds-table-muted">{pack.appIds.map((appId) => market.products.find((product) => product.appId === appId)?.name ?? appId).join('、') || '—'}</td>
                    <td className="ds-table-num">{money(pack.amount)}</td>
                    <td><StatusTag status={pack.status === 'listed' ? '已上架' : '已下架'} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'grants' && (
        <>
          <div className="lc-mk-section-heading">
            <div><h2>套餐权益</h2><p>相同权益在订阅合并时只保留一份，额度不重复累计。</p></div>
          </div>
          <div className="lc-mk-grant-box">
            <div>
              {grants.map((grant) => <span className="tag is-light" key={grant}>{grant}</span>)}
            </div>
          </div>
        </>
      )}

      {tab === 'rules' && (
        <>
          <div className="lc-mk-section-heading">
            <div><h2>订阅与课时规则</h2><p>当前生效的本地商业规则，仅用于原型演示。</p></div>
          </div>
          <div className="lc-mk-rules">
            <div><strong>试用</strong><span>每个企业同一商品可试用一次，试用 {market.renewalTerms.trialDays || '—'} 天，含当前已发布权益，不含课时充值。</span></div>
            <div><strong>续费与转正式</strong><span>每次续费 {market.renewalTerms.periodDays || '—'} 天；{market.renewalTerms.conversion === 'after_trial' ? '试用期满后正式生效' : '支付成功立即生效'}；保留原固定版本。</span></div>
            <div><strong>下架商品</strong><span>{market.renewalTerms.allowUnlisted === 'block' ? '下架后拒绝原订阅续费，需商品恢复上架。' : '允许原订阅续费与试用转正式，不追删已付实例。'}</span></div>
            <div><strong>课时账户</strong><span>课时按企业共享，购买与赠送分别入账；预占在课程完成后转消费，退款回补可用课时。</span></div>
            <div><strong>权益合并</strong><span>同一应用的相同权益取并集，同额度不重复相加；购买不扩大业务数据范围。</span></div>
          </div>
        </>
      )}

      <Modal
        open={rechargeOpen}
        title="充值课时"
        description="本地模拟充值：确认后立即入账，不接真实支付渠道。"
        onClose={() => setRechargeOpen(false)}
        width="sm"
        footer={(
          <>
            <Button type="button" variant="tertiary" onClick={() => setRechargeOpen(false)}>取消</Button>
            <Button type="button" variant="primary" onClick={submitRecharge}>确认充值</Button>
          </>
        )}
      >
        <label className="lc-prop-field">
          <span>购买课时<i className="lc-required">*</i></span>
          <label className="inp"><input type="number" min={1} value={amount} onChange={(event) => setAmount(event.target.value ? Number(event.target.value) : '')} aria-label="购买课时" /></label>
        </label>
        <label className="lc-prop-field">
          <span>赠送课时</span>
          <label className="inp"><input type="number" min={0} value={gift} onChange={(event) => setGift(event.target.value ? Number(event.target.value) : 0)} aria-label="赠送课时" /></label>
        </label>
        <p className="lc-mk-note">入账企业：{enterpriseName} · 有效截止 2027-12-31（{shortDate(nowStamp())} 生效）</p>
      </Modal>
    </div>
  )
}
