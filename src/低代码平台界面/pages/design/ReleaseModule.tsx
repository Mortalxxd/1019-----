import { useState } from 'react'
import {
  Button,
  DataTable,
  Input,
  Modal,
  Select,
  Tabs,
  Tag,
  Textarea,
  buttonClass,
  message,
} from '../../../components/ds'
import Icon from '../../../低代码平台/icons'
import type { ProtoApp } from '../../data'
import {
  MANAGE_MEMBERS,
  MANAGE_TENANTS,
  RELEASE_CAPABILITY,
  memberIdOf,
  releaseCapabilitiesOf,
} from '../../appManageData'
import {
  REQUEST_STATUS_LABEL,
  TEST_RESULT_LABEL,
  deploymentUrl,
  nowText,
  runChecks,
  tenantName,
  testEvidence,
  type CheckItem,
  type Deployment,
  type EnvKind,
} from '../../releaseData'
import { setRelease, useAppState } from '../../studioState'

type Tab = 'test' | 'production' | 'addresses' | 'checks'

const TABS: { key: Tab; label: string }[] = [
  { key: 'test', label: '部署测试' },
  { key: 'production', label: '正式发布' },
  { key: 'addresses', label: '环境与访问地址' },
  { key: 'checks', label: '配置检查' },
]

const TENANT_OPTIONS = MANAGE_TENANTS.map((tenant) => ({ label: tenant.name, value: tenant.id }))

const TEST_RESULT_OPTIONS = [
  { label: '未完成', value: 'incomplete' },
  { label: '未通过', value: 'failed' },
  { label: '通过', value: 'passed' },
]

/**
 * 06-应用发布。对应 2026-11-16 新版原型 `资源/workspace-panels.js` 的 `window.EnvironmentPanel`：
 * 开发草稿 → 固定测试版本 → 审核发布 → 企业正式使用。
 *
 * 硬约束（原型原文）：申请人不能自批；批准人不能执行同次正式部署；
 * 申请、批准、部署三处都检查该固定测试版本的最新结论与两类证据。
 * 四个动作按「应用管理 → 权限绑定 → 发布能力授权」的显式授权开放。
 */
export default function ReleaseModule({
  app,
  account,
  pages,
  pageCount,
  flowReady,
  apiReady,
  dictOk,
  portalHomeReady,
}: {
  app: ProtoApp
  account: string
  /** 页面清单：环境与访问地址里的「页面地址」按它列 */
  pages: { id: string; name: string }[]
  pageCount: number
  flowReady: boolean
  apiReady: boolean
  dictOk: boolean
  portalHomeReady: boolean
}) {
  const { manage, deployments, requests } = useAppState(app.id)
  const [tab, setTab] = useState<Tab>('test')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const [version, setVersion] = useState('1.0.0-test.1')
  const [tenant, setTenant] = useState<string>(MANAGE_TENANTS[0].id)
  const [description, setDescription] = useState('')

  const [evidenceTarget, setEvidenceTarget] = useState('')
  const [testResult, setTestResult] = useState<'passed' | 'failed' | 'incomplete'>('incomplete')
  const [positiveEvidence, setPositiveEvidence] = useState('')
  const [negativeEvidence, setNegativeEvidence] = useState('')
  const [notes, setNotes] = useState('')

  const [testId, setTestId] = useState('')
  const [productionTenant, setProductionTenant] = useState<string>(MANAGE_TENANTS[0].id)
  const [productionDescription, setProductionDescription] = useState('')
  const [requestReason, setRequestReason] = useState('')

  const [addressDeployment, setAddressDeployment] = useState<Deployment | null>(null)
  const [checks, setChecks] = useState<{ ok: boolean; items: CheckItem[] } | null>(null)

  const memberId = memberIdOf(account)
  const can = (capability: string, tenantId: string) =>
    releaseCapabilitiesOf(manage, tenantId, memberId).includes(capability)
  const canManage = manage.admins.includes(memberId)

  const tests = deployments.filter((item) => item.env === 'test')
  const evidenceOf = (deployment: Deployment | undefined) => testEvidence(deployment)
  const sourceOf = (deploymentId: string) => deployments.find((item) => item.id === deploymentId)
  const operatorName = (id: string) => MANAGE_MEMBERS.find((member) => member.id === id)?.name ?? id
  const isScreen = app.tags[0] === '数据大屏'
  const deployLabel = isScreen ? '生成大屏测试版本' : '生成测试版本并建表'
  const baseUrl = (deployment: Deployment, pageId?: string) => deploymentUrl(deployment, app.id, pageId)

  const run = (action: () => string | null) => {
    setError('')
    setBusy(true)
    // 原型里这些动作要落库建表，演示中只保留极短的等待以体现「处理中」
    window.setTimeout(() => {
      const failure = action()
      setBusy(false)
      if (failure) setError(failure)
    }, 260)
  }

  const deployTest = () =>
    run(() => {
      if (!can(RELEASE_CAPABILITY.test, tenant)) return '缺少本企业「测试部署与测试结论」发布能力'
      if (!version.trim()) return '请填写版本号'
      if (tests.some((item) => item.tenantId === tenant && item.version === version.trim())) {
        return '该企业已存在同名测试版本'
      }
      const created: Deployment = {
        id: `dep-test-${Date.now().toString(36)}`,
        env: 'test',
        tenantId: tenant,
        version: version.trim(),
        active: true,
        description: description.trim() || '测试部署',
        createdAt: nowText(),
        lastTestResult: null,
        testAccepted: false,
        legacyTestResult: null,
      }
      setRelease(app.id, { deployments: [created, ...deployments] })
      setEvidenceTarget(created.id)
      message.success(`已在「${tenantName(tenant)}」生成测试版本 ${created.version}`)
      return null
    })

  const register = () =>
    run(() => {
      const target = deployments.find((item) => item.id === evidenceTarget)
      if (!target) return '请先在下方列表点击「选择此版本」'
      if (!can(RELEASE_CAPABILITY.test, target.tenantId)) return '缺少本企业「测试部署与测试结论」发布能力'
      if (testResult === 'passed' && (!positiveEvidence.trim() || !negativeEvidence.trim())) {
        return '登记「通过」须同时填写完整正向路径证据与必要反例证据'
      }
      if (!notes.trim()) return '请填写实际测试结论'
      const record = {
        result: testResult,
        positive: positiveEvidence.trim(),
        negative: negativeEvidence.trim(),
        notes: notes.trim(),
        by: memberId,
        at: nowText(),
      }
      setRelease(app.id, {
        deployments: deployments.map((item) =>
          item.id === target.id ? { ...item, lastTestResult: record, testAccepted: false } : item,
        ),
      })
      message.success(`已登记 ${target.version} 的测试结论`)
      return null
    })

  const requestRelease = () =>
    run(() => {
      const target = deployments.find((item) => item.id === testId)
      if (!target) return '请选择已通过测试的固定版本'
      if (!can(RELEASE_CAPABILITY.request, productionTenant)) return '缺少本企业「申请正式发布」发布能力'
      const evidence = evidenceOf(target)
      if (!evidence.ready) return `${target.version}：${evidence.reason}`
      const created = {
        id: `req-${Date.now().toString(36)}`,
        deploymentId: target.id,
        tenantId: productionTenant,
        version: target.version,
        status: 'pending' as const,
        requestedBy: memberId,
        requestedAt: nowText(),
        approvedBy: '',
        reason: productionDescription.trim(),
      }
      setRelease(app.id, { requests: [created, ...requests] })
      setTestId('')
      setProductionDescription('')
      message.success('发布申请已提交，等待审核')
      return null
    })

  const approve = (requestId: string, ok: boolean) =>
    run(() => {
      const request = requests.find((item) => item.id === requestId)
      if (!request) return '发布申请不存在'
      if (request.requestedBy === memberId) return '申请人不能自批'
      if (!can(RELEASE_CAPABILITY.approve, request.tenantId)) return '缺少本企业「批准正式发布」发布能力'
      if (!requestReason.trim()) return '请填写审核意见'
      setRelease(app.id, {
        requests: requests.map((item) =>
          item.id === requestId
            ? { ...item, status: ok ? 'approved' : 'rejected', approvedBy: memberId, reason: requestReason.trim() }
            : item,
        ),
      })
      setRequestReason('')
      message.success(ok ? '已批准发布申请' : '已拒绝发布申请')
      return null
    })

  const publish = (requestId: string) =>
    run(() => {
      const request = requests.find((item) => item.id === requestId)
      if (!request) return '发布申请不存在'
      if (request.status !== 'approved') return '只有已批准的申请可以部署正式环境'
      if (request.approvedBy === memberId) return '批准人不能执行同次正式部署'
      if (!can(RELEASE_CAPABILITY.execute, request.tenantId)) return '缺少本企业「执行正式发布」发布能力'
      const source = sourceOf(request.deploymentId)
      const evidence = evidenceOf(source)
      if (!evidence.ready) return `${request.version}：${evidence.reason}`
      const created: Deployment = {
        id: `dep-prod-${Date.now().toString(36)}`,
        env: 'production',
        tenantId: request.tenantId,
        version: request.version,
        active: true,
        description: request.reason || '正式发布',
        createdAt: nowText(),
        lastTestResult: source?.lastTestResult ?? null,
        testAccepted: false,
        legacyTestResult: null,
      }
      // 同企业的旧正式部署转为历史，与原型「当前正式版本」语义一致
      const next = deployments.map((item) =>
        item.env === 'production' && item.tenantId === request.tenantId ? { ...item, active: false } : item,
      )
      setRelease(app.id, {
        deployments: [created, ...next],
        requests: requests.map((item) => (item.id === requestId ? { ...item, status: 'deployed' } : item)),
      })
      message.success(`已在「${tenantName(request.tenantId)}」部署正式环境 ${request.version}`)
      return null
    })

  const copyAddress = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      message.success('访问地址已复制')
    } catch {
      message.warning('浏览器未允许写入剪贴板，请手动复制访问地址')
    }
  }

  const startEvidence = (deployment: Deployment) => {
    setEvidenceTarget(deployment.id)
    setTestResult(deployment.lastTestResult?.result ?? 'incomplete')
    setPositiveEvidence(deployment.lastTestResult?.positive ?? '')
    setNegativeEvidence(deployment.lastTestResult?.negative ?? '')
    setNotes(deployment.lastTestResult?.notes ?? '')
  }

  const runCheck = () => {
    setTab('checks')
    setChecks(
      runChecks({
        pages: pageCount,
        flowReady,
        apiReady,
        dictOk,
        portalHomeReady,
        testsReady: tests.some((item) => evidenceOf(item).ready),
        rolesBound: Object.values(manage.memberRoles).some((roles) => roles.length > 0),
      }),
    )
  }

  const envText = (env: EnvKind) => (env === 'production' ? '正式' : '测试')

  return (
    <section className="st-release">
      <header className="st-portal-head">
        <div>
          <h2>应用发布</h2>
          <p>开发草稿 → 固定测试版本 → 审核发布 → 企业正式使用</p>
        </div>
      </header>

      <div className="st-release-summary">
        <article>
          <Tag>开发</Tag>
          <h3>当前设计草稿</h3>
          <p>保存页面与模型元数据；预览不写入测试、正式数据。</p>
        </article>
        <article>
          <Tag tone="blue">测试</Tag>
          <h3>
            {deployments.filter((item) => item.env === 'test' && item.active).length} 个有效部署
          </h3>
          <p>{isScreen ? '固化大屏配置，验证取数与访问范围。' : '按企业建立测试表，完整试填与审批。'}</p>
        </article>
        <article>
          <Tag tone="green">正式</Tag>
          <h3>
            {deployments.filter((item) => item.env === 'production' && item.active).length} 个企业部署
          </h3>
          <p>使用获批固定版本，数据与测试环境隔离。</p>
        </article>
      </div>

      <div className="st-release-tabs">
        <Tabs
          ariaLabel="发布分区"
          items={TABS.map((item) => ({ key: item.key, label: item.label }))}
          value={tab}
          onChange={(next) => {
            if (next === 'checks') runCheck()
            else setTab(next as Tab)
          }}
        />
      </div>

      {error && (
        <p className="st-error" role="alert">
          {error}
        </p>
      )}
      <p className="st-hint">
        操作按本应用、目标企业的显式发布授权开放。未获权时请具本应用授权管理权的管理员在「应用管理 → 权限绑定 → 发布能力授权」分配权限。
      </p>

      {tab === 'test' && (
        <>
          <div className="st-portal-card">
            <div className="st-api-grid">
              <label className="st-field">
                <span className="st-field-label">版本号</span>
                <Input value={version} onChange={setVersion} />
              </label>
              <label className="st-field">
                <span className="st-field-label">测试企业</span>
                <Select ariaLabel="测试企业" options={TENANT_OPTIONS} value={tenant} onChange={setTenant} />
              </label>
              <label className="st-field">
                <span className="st-field-label">更新说明</span>
                <Input value={description} onChange={setDescription} />
              </label>
              <div className="st-field">
                <span className="st-field-label">部署</span>
                <div>
                  <Button
                    type="button"
                    variant="primary"
                    disabled={busy || !can(RELEASE_CAPABILITY.test, tenant)}
                    onClick={deployTest}
                  >
                    {busy ? '正在处理…' : deployLabel}
                  </Button>
                </div>
                {!can(RELEASE_CAPABILITY.test, tenant) && (
                  <p className="st-release-blocked" role="alert">
                    缺少本企业「测试部署与测试结论」发布能力，请应用管理员在「应用管理 → 权限绑定 → 发布能力授权」中分配
                  </p>
                )}
              </div>
            </div>
          </div>

          <h3 className="st-release-h3">测试结果登记</h3>
          {evidenceTarget ? (
            <p className="st-hint">
              登记对象：
              {deployments.find((item) => item.id === evidenceTarget)?.version} ·{' '}
              {tenantName(deployments.find((item) => item.id === evidenceTarget)?.tenantId ?? '')}
              。证据只提交到此固定版本；切换版本时分别保留本次输入。
            </p>
          ) : null}
          <p className="st-hint">
            申请、批准和执行正式发布前均检查该固定版本的最新结论与两类证据。旧部署及发布历史保留；补证不会改变固定内容。
          </p>
          {!evidenceTarget && <p className="st-hint">先在下方列表点击“选择此版本”，再填写结论与证据。</p>}

          <div className="st-release-evidence">
            <label className="st-field">
              <span className="st-field-label">测试结果</span>
              <Select
                ariaLabel="测试结果"
                options={TEST_RESULT_OPTIONS}
                value={testResult}
                onChange={(next) => setTestResult(next as typeof testResult)}
                disabled={!evidenceTarget}
              />
            </label>
            <label className="st-field">
              <span className="st-field-label">完整正向路径证据</span>
              <Input
                value={positiveEvidence}
                maxLength={1000}
                placeholder="测试记录编号或可访问的证据链接"
                disabled={!evidenceTarget}
                onChange={setPositiveEvidence}
              />
            </label>
            <label className="st-field">
              <span className="st-field-label">必要反例证据</span>
              <Input
                value={negativeEvidence}
                maxLength={1000}
                placeholder="测试记录编号或可访问的证据链接"
                disabled={!evidenceTarget}
                onChange={setNegativeEvidence}
              />
            </label>
            <label className="st-field">
              <span className="st-field-label">实际测试结论</span>
              <Textarea
                value={notes}
                rows={3}
                placeholder="记录试填、审批、权限和环境隔离检查结果"
                onChange={setNotes}
              />
            </label>
            <div>
              <Button
                type="button"
                variant="primary"
                disabled={!evidenceTarget || busy}
                onClick={register}
              >
                登记此版本结果
              </Button>
            </div>
          </div>

          <DataTable
            rows={tests}
            rowKey={(row) => row.id}
            stickyLast={false}
            className="st-release-table"
            empty={<span className="st-hint">尚无测试版本。填好版本号与企业后先生成测试版本。</span>}
            columns={[
              { key: 'version', title: '测试版本', width: 160, kind: 'stat', render: (row) => <span className="mono">{row.version}</span> },
              { key: 'tenant', title: '企业', width: 170, render: (row) => tenantName(row.tenantId) },
              {
                key: 'state',
                title: '测试状态',
                ellipsis: false,
                render: (row) => (
                  <div className="st-release-state">
                    <span>
                      {row.lastTestResult
                        ? TEST_RESULT_LABEL[row.lastTestResult.result]
                        : row.testAccepted
                          ? '历史测试说明'
                          : '待测试'}
                    </span>
                    <small>{evidenceOf(row).reason}</small>
                    {row.lastTestResult && (
                      <details>
                        <summary>结论与证据</summary>
                        <p>{row.lastTestResult.notes}</p>
                        <p>正向：{row.lastTestResult.positive || '未登记'}</p>
                        <p>反例：{row.lastTestResult.negative || '未登记'}</p>
                        <small>
                          登记人：{operatorName(row.lastTestResult.by)} · {row.lastTestResult.at}；证据绑定此固定版本。
                        </small>
                      </details>
                    )}
                  </div>
                ),
              },
              {
                key: 'actions',
                title: '操作',
                width: 250,
                ellipsis: false,
                render: (row) => (
                  <div className="st-release-actions">
                    <a className={buttonClass({ variant: 'text', size: 'small' })} href={baseUrl(row)} target="_blank" rel="noopener">
                      访问测试
                    </a>
                    <Button
                      type="button"
                      variant="text"
                      size="small"
                      onClick={() => window.open(baseUrl(row), '_self')}
                    >
                      当前窗口打开
                    </Button>
                    <Button
                      type="button"
                      variant="text"
                      size="small"
                      disabled={busy || !can(RELEASE_CAPABILITY.test, row.tenantId)}
                      onClick={() => startEvidence(row)}
                    >
                      {evidenceTarget === row.id ? '正在登记' : '选择此版本'}
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </>
      )}

      {tab === 'production' && (
        <>
          <div className="st-portal-card">
            <h3 className="st-release-h3">申请正式发布</h3>
            {tests
              .filter((item) => !evidenceOf(item).ready)
              .map((item) => (
                <p key={item.id} className="st-hint">
                  {item.version} · {tenantName(item.tenantId)}：{evidenceOf(item).reason}。
                  {can(RELEASE_CAPABILITY.test, item.tenantId) ? (
                    <Button type="button" variant="text" size="small" onClick={() => startEvidence(item)}>
                      去登记测试结果
                    </Button>
                  ) : (
                    <span>请具有该测试企业测试部署权限的人员补登记。</span>
                  )}
                </p>
              ))}
            <div className="st-api-grid">
              <label className="st-field">
                <span className="st-field-label">固定测试版本</span>
                <Select
                  ariaLabel="固定测试版本"
                  placeholder="选择已通过测试的版本"
                  value={testId}
                  onChange={setTestId}
                  options={tests.map((item) => ({
                    label: `${item.version} · ${tenantName(item.tenantId)}`,
                    value: item.id,
                    disabled: !evidenceOf(item).ready,
                  }))}
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">使用企业</span>
                <Select
                  ariaLabel="使用企业"
                  options={TENANT_OPTIONS}
                  value={productionTenant}
                  onChange={setProductionTenant}
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">发布说明</span>
                <Input value={productionDescription} onChange={setProductionDescription} />
              </label>
              <div className="st-field">
                <span className="st-field-label">提交审核</span>
                <div>
                  <Button
                    type="button"
                    variant="primary"
                    disabled={busy || !can(RELEASE_CAPABILITY.request, productionTenant)}
                    onClick={requestRelease}
                  >
                    提交发布申请
                  </Button>
                </div>
                {!can(RELEASE_CAPABILITY.request, productionTenant) && (
                  <p className="st-release-blocked" role="alert">
                    缺少本企业「申请正式发布」发布能力，请应用管理员在「应用管理 → 权限绑定 → 发布能力授权」中分配
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="st-portal-card">
            <label className="st-field">
              <span className="st-field-label">审核意见</span>
              <Input value={requestReason} onChange={setRequestReason} />
            </label>
            <DataTable
              rows={requests}
              rowKey={(row) => row.id}
              stickyLast={false}
              className="st-release-table"
              empty={<span className="st-hint">尚无发布申请。</span>}
              columns={[
                {
                  key: 'version',
                  title: '版本 / 企业',
                  width: 210,
                  render: (row) => (
                    <span>
                      {row.version} / {tenantName(row.tenantId)}
                    </span>
                  ),
                },
                { key: 'requestedBy', title: '申请人', width: 110, render: (row) => operatorName(row.requestedBy) },
                {
                  key: 'status',
                  title: '状态',
                  ellipsis: false,
                  render: (row) => {
                    const source = sourceOf(row.deploymentId)
                    const evidence = evidenceOf(source)
                    return (
                      <div className="st-release-state">
                        <span>{REQUEST_STATUS_LABEL[row.status]}</span>
                        {(row.status === 'pending' || row.status === 'approved') && !evidence.ready && (
                          <small>
                            {evidence.reason}
                            {source && can(RELEASE_CAPABILITY.test, source.tenantId) && (
                              <Button type="button" variant="text" size="small" onClick={() => startEvidence(source)}>
                                补登记该版本
                              </Button>
                            )}
                          </small>
                        )}
                      </div>
                    )
                  },
                },
                {
                  key: 'actions',
                  title: '操作',
                  width: 210,
                  ellipsis: false,
                  render: (row) => (
                    <div className="st-release-actions">
                      {row.status === 'pending' && (
                        <>
                          <Button
                            type="button"
                            variant="text"
                            size="small"
                            disabled={
                              busy ||
                              row.requestedBy === memberId ||
                              !can(RELEASE_CAPABILITY.approve, row.tenantId)
                            }
                            onClick={() => approve(row.id, true)}
                          >
                            批准
                          </Button>
                          <Button
                            type="button"
                            variant="text"
                            size="small"
                            disabled={
                              busy ||
                              row.requestedBy === memberId ||
                              !can(RELEASE_CAPABILITY.approve, row.tenantId)
                            }
                            onClick={() => approve(row.id, false)}
                          >
                            拒绝
                          </Button>
                        </>
                      )}
                      {row.status === 'approved' && (
                        <Button
                          type="button"
                          variant="primary"
                          size="small"
                          disabled={
                            busy || row.approvedBy === memberId || !can(RELEASE_CAPABILITY.execute, row.tenantId)
                          }
                          onClick={() => publish(row.id)}
                        >
                          部署正式环境
                        </Button>
                      )}
                    </div>
                  ),
                },
              ]}
            />
            <p className="st-hint">申请人不能自批；批准人不能执行同次正式部署。审核对象始终是固定测试版本。</p>
          </div>
        </>
      )}

      {tab === 'addresses' && (
        <div className="st-portal-card">
          <DataTable
            rows={deployments}
            rowKey={(row) => row.id}
            stickyLast={false}
            className="st-release-table"
            empty={<span className="st-hint">尚未部署。生成测试版本或完成正式发布后，这里显示访问地址。</span>}
            columns={[
              {
                key: 'env',
                title: '环境 / 企业',
                width: 220,
                render: (row) => (
                  <span>
                    {envText(row.env)} · {tenantName(row.tenantId)}
                    {!row.active && <Tag>历史</Tag>}
                  </span>
                ),
              },
              { key: 'version', title: '版本', width: 150, kind: 'stat', render: (row) => <span className="mono">{row.version}</span> },
              {
                key: 'url',
                title: '访问地址',
                ellipsis: false,
                render: (row) => (
                  <a href={baseUrl(row)} target="_blank" rel="noopener">
                    {baseUrl(row)}
                  </a>
                ),
              },
              {
                key: 'actions',
                title: '操作',
                width: 320,
                ellipsis: false,
                render: (row) => (
                  <div className="st-release-actions">
                    <a
                      className={buttonClass({ variant: 'text', size: 'small' })}
                      href={baseUrl(row)}
                      target="_blank"
                      rel="noopener"
                    >
                      访问应用
                    </a>
                    <Button
                      type="button"
                      variant="text"
                      size="small"
                      onClick={() => message.info('业务数据管理端未在本演示中恢复')}
                    >
                      管理端
                    </Button>
                    <Button type="button" variant="text" size="small" onClick={() => copyAddress(baseUrl(row))}>
                      复制地址
                    </Button>
                    {row.active && (
                      <Button type="button" variant="text" size="small" onClick={() => setAddressDeployment(row)}>
                        页面地址
                      </Button>
                    )}
                    {row.env === 'production' && row.active && canManage && (
                      <Button
                        type="button"
                        variant="text"
                        size="small"
                        onClick={() => message.info('上架与运营配置未在本演示中恢复')}
                      >
                        准备上架
                      </Button>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      {tab === 'checks' && (
        <div className="st-portal-card">
          {!checks && (
            <p className="st-hint">点击「配置检查」重新执行。检查项与严重级别按需求 §6.2.1 表19（CHK-01～CHK-10）。</p>
          )}
          {checks && (
            <>
              <p className={checks.ok ? 'st-release-good' : 'st-release-bad'}>
                {checks.ok
                  ? '阻断项全部通过，可生成固定候选并部署测试。'
                  : `存在 ${checks.items.filter((item) => item.level === '阻断' && item.messages.length).length} 项阻断，不得生成固定候选、不得部署测试或正式发布。`}
                {checks.items.some((item) => item.level === '警告' && item.messages.length) && (
                  <span>
                    另有 {checks.items.filter((item) => item.level === '警告' && item.messages.length).length} 项警告，不阻断发布但须逐项确认。
                  </span>
                )}
              </p>
              <DataTable
                rows={checks.items}
                rowKey={(row) => row.id}
                stickyLast={false}
                className="st-release-table"
                columns={[
                  { key: 'id', title: '检查项', width: 300, render: (row) => `${row.id} ${row.name}` },
                  {
                    key: 'level',
                    title: '级别',
                    width: 100,
                    render: (row) => <Tag tone={row.level === '阻断' ? 'red' : 'amber'}>{row.level}</Tag>,
                  },
                  {
                    key: 'result',
                    title: '结果',
                    width: 100,
                    render: (row) => (
                      <Tag tone={row.messages.length ? (row.level === '阻断' ? 'red' : 'blue') : 'green'}>
                        {row.messages.length ? '不通过' : '通过'}
                      </Tag>
                    ),
                  },
                  {
                    key: 'detail',
                    title: '明细',
                    ellipsis: false,
                    render: (row) =>
                      row.messages.length ? (
                        <span className="st-release-detail">
                          {row.messages.map((text) => (
                            <em key={text}>{text}</em>
                          ))}
                        </span>
                      ) : (
                        <span className="st-hint">—</span>
                      ),
                  },
                ]}
              />
              <p className="st-hint">检查结果按检查项 ID 返回；阻断项不得放行，警告项须在结果中列出。修改配置后重新执行。</p>
            </>
          )}
        </div>
      )}

      {addressDeployment && (
        <Modal
          open
          size="lg"
          title="页面访问地址"
          footer={null}
          onClose={() => setAddressDeployment(null)}
        >
          <div className="st-release-pages">
            <p className="st-hint">
              {tenantName(addressDeployment.tenantId)} · {envText(addressDeployment.env)}环境 ·{' '}
              {addressDeployment.version}
            </p>
            {[{ id: '', name: '应用门户首页' }, ...pages].map((page) => (
              <div className="st-release-page" key={page.id || 'home'}>
                <span>{page.name}</span>
                <a href={baseUrl(addressDeployment, page.id || undefined)} target="_blank" rel="noopener">
                  <Icon name="link" size={14} />
                  打开
                </a>
                <Button
                  type="button"
                  variant="text"
                  size="small"
                  onClick={() => copyAddress(baseUrl(addressDeployment, page.id || undefined))}
                >
                  复制
                </Button>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </section>
  )
}
