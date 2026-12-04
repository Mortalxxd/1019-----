import { useMemo, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import { useLowCode } from '../context'
import { TENANTS } from '../data'
import Icon from '../icons'
import type { LcApp, LcRelease, LcReleaseRequest } from '../types'
import { EmptyState, StatusTag } from '../ui'
import { validateAppForRelease } from '../validation'

type ReleaseTab = 'test' | 'production' | 'addresses'

function timeText(date = new Date()): string {
  return date.toLocaleString('sv-SE', { timeZone: 'Asia/Shanghai' }).slice(0, 16)
}

function releaseId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
}

export default function AppReleaseTab({ app }: { app: LcApp }) {
  const { updateApp, operator, canDesign } = useLowCode()
  const { showToast } = useToast()
  const [tab, setTab] = useState<ReleaseTab>('test')
  const [version, setVersion] = useState('1.0.0')
  const [tenant, setTenant] = useState(operator.tenants[0] ?? TENANTS[0].id)
  const [description, setDescription] = useState('')
  const [testId, setTestId] = useState('')
  const [notes, setNotes] = useState('')
  const [requestReason, setRequestReason] = useState('')
  const [error, setError] = useState('')

  const tests = useMemo(() => app.releases.filter((release) => release.env === '测试环境'), [app.releases])
  const acceptedTests = useMemo(() => tests.filter((release) => release.testAccepted), [tests])
  const productions = useMemo(() => app.releases.filter((release) => release.env === '生产环境'), [app.releases])
  const requests = app.releaseRequests
  const makeSnapshot = (): LcRelease['snapshot'] => JSON.parse(JSON.stringify({
    pages: app.pages,
    models: app.models.map((model) => ({ ...model, records: [] })),
    apis: app.apis,
    portal: app.portal,
    settings: app.settings,
  })) as LcRelease['snapshot']

  const act = (fn: () => void) => {
    setError('')
    if (!canDesign(app)) {
      setError('当前账号不是此应用的应用管理员，不能修改设计或发布版本。')
      return
    }
    try {
      fn()
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : String(exception))
    }
  }

  const deployTest = () => act(() => {
    if (!/^\d+\.\d+\.\d+$/.test(version.trim())) throw new Error('版本号请使用 x.y.z')
    if (!operator.tenants.includes(tenant)) throw new Error('当前账号没有目标企业资格')
    const errors = validateAppForRelease(app)
    if (errors.length) throw new Error(errors.join('；'))
    if (app.releases.some((release) => release.env === '测试环境' && release.tenantId === tenant && release.version === version.trim())) {
      throw new Error('目标环境、企业已存在此版本')
    }
    const release: LcRelease = {
      id: releaseId('deploy'),
      version: version.trim(),
      env: '测试环境',
      status: '已发布',
      time: timeText(),
      note: description.trim() || '测试环境部署',
      tenantId: tenant,
      tenantName: TENANTS.find((item) => item.id === tenant)?.name ?? tenant,
      active: true,
      author: operator.name,
      testAccepted: null,
      sourceTestId: null,
      requestId: null,
      snapshot: makeSnapshot(),
    }
    updateApp(app.id, (current) => ({
      ...current,
      releases: [
        ...current.releases.map((item) => item.env === '测试环境' && item.tenantId === tenant ? { ...item, active: false } : item),
        release,
      ],
    }))
    showToast('测试环境已部署，可打开访问地址验证')
  })

  const acceptTest = (release: LcRelease) => act(() => {
    if (!notes.trim()) throw new Error('请填写实际测试结论')
    updateApp(app.id, (current) => ({
      ...current,
      releases: current.releases.map((item) => item.id === release.id
        ? { ...item, testAccepted: { by: operator.name, at: timeText(), notes: notes.trim() } }
        : item),
    }))
    showToast('测试版本已确认通过')
  })

  const submitRequest = () => act(() => {
    if (!testId) throw new Error('请选择已经确认测试通过的版本')
    const source = app.releases.find((release) => release.id === testId)
    if (!source || source.env !== '测试环境' || !source.testAccepted) throw new Error('请选择已经确认测试通过的测试版本')
    if (!operator.tenants.includes(tenant)) throw new Error('当前账号没有目标企业资格')
    if (!description.trim()) throw new Error('请填写发布说明')
    if (source.tenantId !== tenant) throw new Error('发布范围与测试版本企业不一致')
    if (app.releaseRequests.some((request) => request.testId === testId && request.tenantId === tenant && ['待审批', '已批准'].includes(request.status))) {
      throw new Error('已有未完成的同范围发布申请')
    }
    const request: LcReleaseRequest = {
      id: releaseId('request'),
      testId,
      tenantId: tenant,
      tenantName: source.tenantName,
      version: source.version,
      description: description.trim(),
      status: '待审批',
      requestedBy: operator.id,
      requestedAt: timeText(),
    }
    updateApp(app.id, (current) => ({ ...current, releaseRequests: [...current.releaseRequests, request] }))
    showToast('正式发布申请已提交，等待另一位应用管理员审核')
  })

  const reviewRequest = (request: LcReleaseRequest, approved: boolean) => act(() => {
    if (request.status !== '待审批') throw new Error('发布申请当前不可审批')
    if (request.requestedBy === operator.id) throw new Error('申请人不能批准自己的正式发布申请')
    if (!requestReason.trim()) throw new Error('请填写审核意见')
    updateApp(app.id, (current) => ({
      ...current,
      releaseRequests: current.releaseRequests.map((item) => item.id === request.id
        ? {
            ...item,
            status: approved ? '已批准' : '已驳回',
            approvedBy: operator.id,
            approvedAt: timeText(),
            reason: requestReason.trim(),
          }
        : item),
    }))
    setRequestReason('')
    showToast(approved ? '发布申请已批准' : '发布申请已驳回')
  })

  const publish = (request: LcReleaseRequest) => act(() => {
    if (request.status !== '已批准') throw new Error('需要已批准的发布申请')
    if (request.approvedBy === operator.id) throw new Error('批准人不能执行本次正式部署')
    const source = app.releases.find((release) => release.id === request.testId)
    if (!source || source.env !== '测试环境' || !source.testAccepted) throw new Error('请选择本应用已确认测试通过的固定测试版本')
    if (source.tenantId !== request.tenantId) throw new Error('发布范围与批准内容不一致')
    const release: LcRelease = {
      id: releaseId('deploy'),
      version: source.version,
      env: '生产环境',
      status: '已发布',
      time: timeText(),
      note: request.description,
      tenantId: request.tenantId,
      tenantName: request.tenantName,
      active: true,
      author: operator.name,
      testAccepted: source.testAccepted,
      sourceTestId: source.id,
      requestId: request.id,
      snapshot: source.snapshot ?? makeSnapshot(),
    }
    const instanceId = `${app.id}:${request.tenantId}`
    updateApp(app.id, (current) => {
      const existingInstance = current.instances.find((instance) => instance.enterpriseId === request.tenantId || instance.id === instanceId)
      return {
        ...current,
        status: '已发布',
        version: source.version,
        pages: current.pages.map((page) => ({
          ...page,
          status: '已发布',
          pageVersion: source.version,
          version: source.version,
          flowVersion: page.kind === '流程' ? page.flow.version : page.flowVersion,
        })),
        releases: [
          ...current.releases.map((item) => item.env === '生产环境' && item.tenantId === request.tenantId ? { ...item, active: false } : item),
          release,
        ],
        releaseRequests: current.releaseRequests.map((item) => item.id === request.id ? { ...item, status: '已部署' } : item),
        instances: existingInstance
          ? current.instances.map((instance) => instance.id === existingInstance.id
              ? { ...instance, enterprise: release.tenantName, version: release.version, state: '可用', deploymentId: release.id }
              : instance)
          : [...current.instances, {
              id: instanceId,
              enterpriseId: request.tenantId,
              enterprise: request.tenantName,
              name: `${current.name} · ${request.tenantName}`,
              version: release.version,
              state: '可用',
              deploymentId: release.id,
              source: '自行创建',
            }],
      }
    })
    showToast('正式环境版本已部署，企业入口已生成')
  })

  const rollback = (release: LcRelease) => act(() => {
    if (release.env !== '生产环境') throw new Error('仅正式版本支持回滚')
    const candidates = app.releases.filter((item) => item.env === '生产环境' && item.tenantId === release.tenantId && item.id !== release.id && item.status === '已发布')
    const target = candidates.sort((a, b) => b.time.localeCompare(a.time))[0]
    if (!target) throw new Error('没有可回滚的历史正式版本')
    updateApp(app.id, (current) => ({
      ...current,
      version: target.version,
      releases: current.releases.map((item) => {
        if (item.env !== '生产环境' || item.tenantId !== release.tenantId) return item
        if (item.id === target.id) return { ...item, active: true, status: '已发布' }
        if (item.id === release.id) return { ...item, active: false, status: '已回滚' }
        return { ...item, active: false }
      }),
      instances: current.instances.map((instance) => instance.enterpriseId === release.tenantId
        ? { ...instance, version: target.version, deploymentId: target.id }
        : instance),
    }))
    showToast(`已回滚到 ${target.version}`)
  })

  if (!canDesign(app)) {
    return <EmptyState icon="lock" title="没有发布权限" description="只有应用管理员可以生成测试版本、申请正式发布和执行部署。" />
  }

  return (
    <div className="lc-manage-section">
      <div className="lc-tab-head">
        <div><h2>应用发布</h2><p>开发草稿 → 固定测试版本 → 审核发布 → 企业正式使用；正式发布需要另一位管理员批准。</p></div>
      </div>

      <div className="lc-release-summary">
        <article><span className="tag is-light is-amber">开发</span><strong>{app.pages.length} 个页面草稿</strong><small>保存页面与模型元数据；预览不写入测试、正式数据。</small></article>
        <article><span className="tag is-light is-blue">测试</span><strong>{tests.filter((item) => item.active).length} 个有效部署</strong><small>按企业建立测试数据，完整试填与审批。</small></article>
        <article><span className="tag is-light is-green">正式</span><strong>{productions.filter((item) => item.active).length} 个企业部署</strong><small>使用获批固定版本，数据与测试环境隔离。</small></article>
      </div>

      {error && <div className="lc-inline-error">{error}</div>}

      <div className="tabs lc-drawer-tabs">
        <button type="button" className={`tabs-item${tab === 'test' ? ' is-active' : ''}`} onClick={() => setTab('test')}>部署测试</button>
        <button type="button" className={`tabs-item${tab === 'production' ? ' is-active' : ''}`} onClick={() => setTab('production')}>正式发布</button>
        <button type="button" className={`tabs-item${tab === 'addresses' ? ' is-active' : ''}`} onClick={() => setTab('addresses')}>环境与访问地址</button>
      </div>

      {tab === 'test' && (
        <div className="lc-card">
          <div className="lc-form-grid lc-settings-grid">
            <label className="lc-prop-field"><span>版本号<i className="lc-required">*</i></span><label className="inp"><input value={version} onChange={(event) => setVersion(event.target.value)} placeholder="1.0.0" aria-label="测试版本号" /></label></label>
            <label className="lc-prop-field"><span>测试企业</span><Select ariaLabel="测试企业" value={tenant} options={TENANTS.filter((item) => operator.tenants.includes(item.id)).map((item) => ({ label: item.name, value: item.id }))} onChange={(value) => setTenant(String(value))} /></label>
            <label className="lc-prop-field is-span-2"><span>更新说明</span><label className="inp"><input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="记录本次测试版本包含的改动" aria-label="更新说明" /></label></label>
            <div className="lc-prop-field is-span-2"><span>部署</span><Button type="button" variant="primary" onClick={deployTest}><Icon name="rocket" size={14} />生成测试版本并建表</Button></div>
          </div>

          <h3 className="lc-section-title">测试确认</h3>
          <label className="lc-prop-field"><span>实际测试结论</span><textarea className="mdl-textarea" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="记录试填、审批、权限和环境隔离检查结果" aria-label="测试结论" /></label>
          <div className="ds-table-wrap">
            <table className="ds-table is-mini">
              <thead><tr><th>测试版本</th><th>企业</th><th>测试状态</th><th>部署时间</th><th className="is-right">操作</th></tr></thead>
              <tbody>
                {tests.length === 0 && <tr><td colSpan={5} className="ds-table-muted">暂无测试部署</td></tr>}
                {tests.map((release) => (
                  <tr key={release.id}>
                    <td className="ds-table-strong">{release.version}</td>
                    <td>{release.tenantName}</td>
                    <td><StatusTag status={release.testAccepted ? '已确认测试' : '待测试'} /></td>
                    <td className="ds-table-muted">{release.time}</td>
                    <td className="is-right"><div className="ds-table-actions">
                      <Button type="button" variant="text" onClick={() => acceptTest(release)}>确认测试通过</Button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'production' && (
        <>
          <div className="lc-card">
            <h3 className="lc-section-title">申请正式发布</h3>
            <div className="lc-form-grid lc-settings-grid">
              <label className="lc-prop-field"><span>固定测试版本</span><Select ariaLabel="固定测试版本" value={testId} options={[{ label: '选择已通过测试的版本', value: '' }, ...acceptedTests.map((release) => ({ label: `${release.version} · ${release.tenantName}`, value: release.id }))]} onChange={(value) => {
                setTestId(String(value))
                const source = acceptedTests.find((release) => release.id === value)
                if (source) setTenant(source.tenantId)
              }} /></label>
              <label className="lc-prop-field"><span>使用企业</span><Select ariaLabel="发布企业" value={tenant} options={TENANTS.filter((item) => operator.tenants.includes(item.id)).map((item) => ({ label: item.name, value: item.id }))} onChange={(value) => setTenant(String(value))} /></label>
              <label className="lc-prop-field is-span-2"><span>发布说明<i className="lc-required">*</i></span><label className="inp"><input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="说明本次正式发布范围" aria-label="发布说明" /></label></label>
              <div className="lc-prop-field is-span-2"><Button type="button" variant="primary" onClick={submitRequest}>提交审核</Button></div>
            </div>
          </div>

          <div className="lc-card">
            <h3 className="lc-section-title">发布申请</h3>
            {requests.length === 0 ? <EmptyState icon="rocket" title="暂无发布申请" description="选择测试通过的版本后提交审核。" /> : (
              <div className="ds-table-wrap">
                <table className="ds-table is-mini">
                  <thead><tr><th>版本</th><th>企业</th><th>状态</th><th>申请 / 批准</th><th className="is-right">操作</th></tr></thead>
                  <tbody>
                    {requests.map((request) => (
                      <tr key={request.id}>
                        <td className="ds-table-strong">{request.version}</td>
                        <td>{request.tenantName}</td>
                        <td><StatusTag status={request.status} /></td>
                        <td className="ds-table-muted">{request.requestedAt}{request.approvedAt ? ` / ${request.approvedAt}` : ''}</td>
                        <td className="is-right"><div className="ds-table-actions">
                          {request.status === '待审批' && request.requestedBy === operator.id && <span className="ds-table-muted">等待另一位管理员审核</span>}
                          {request.status === '待审批' && request.requestedBy !== operator.id && <Button type="button" variant="text" onClick={() => reviewRequest(request, true)}>批准</Button>}
                          {request.status === '待审批' && request.requestedBy !== operator.id && <Button type="button" variant="text" tone="danger" onClick={() => reviewRequest(request, false)}>驳回</Button>}
                          {request.status === '已批准' && request.approvedBy !== operator.id && <Button type="button" variant="text" onClick={() => publish(request)}>执行正式部署</Button>}
                          {request.status === '已批准' && request.approvedBy === operator.id && <span className="ds-table-muted">批准人不能执行本次部署</span>}
                        </div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <label className="lc-prop-field"><span>审核意见</span><input className="lc-input" value={requestReason} onChange={(event) => setRequestReason(event.target.value)} placeholder="批准或驳回时必填" aria-label="审核意见" /></label>
          </div>
        </>
      )}

      {tab === 'addresses' && (
        <div className="lc-card">
          <h3 className="lc-section-title">环境与访问地址</h3>
          <div className="ds-table-wrap">
            <table className="ds-table is-mini">
              <thead><tr><th>环境</th><th>版本</th><th>企业</th><th>状态</th><th>访问地址</th><th className="is-right">操作</th></tr></thead>
              <tbody>
                {app.releases.map((release) => (
                  <tr key={release.id}>
                    <td><span className={`tag is-light ${release.env === '生产环境' ? 'is-green' : 'is-blue'}`}>{release.env}</span></td>
                    <td className="ds-table-strong">{release.version}</td>
                    <td>{release.tenantName}</td>
                    <td><StatusTag status={release.active ? release.status : '已停用'} /></td>
                    <td className="mono ds-table-muted">?run={release.id}&amp;app={app.id}&amp;env={release.env === '生产环境' ? 'production' : 'test'}&amp;enterprise={release.tenantId}</td>
                    <td className="is-right"><div className="ds-table-actions">
                      {release.active && <Button type="button" variant="text" onClick={() => { void navigator.clipboard?.writeText(`${location.origin}${location.pathname}?run=${release.id}&app=${app.id}&env=${release.env === '生产环境' ? 'production' : 'test'}&enterprise=${release.tenantId}`); showToast('访问地址已复制') }}>复制地址</Button>}
                      {release.active && release.env === '生产环境' && <Button type="button" variant="text" onClick={() => rollback(release)}>回滚</Button>}
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
