import { useEffect, useRef, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import { useLowCode } from '../context'
import { STAFF, TENANTS } from '../data'
import Icon from '../icons'
import type { LcApp, LcInstance } from '../types'
import { Dialog, EmptyState, Labelled, Modal, StatusTag } from '../ui'
import { watchScrollEdges } from '../../utils/scrollEdges'
import type { TabId } from './AppDesignPage'

export const MANAGE_TABS = ['应用概览', '企业实例', '版本部署', '权限绑定', '业务数据', '流程实例'] as const
export type ManageTab = (typeof MANAGE_TABS)[number]

/** 各页签内容始终挂载，非当前页签用 visibility 隐藏，弹窗高度取最高页签的高度，切换页签不再跳动 */
function panelClass(active: boolean) {
  return `lc-manage-section lc-mg-panel${active ? '' : ' is-hidden'}`
}

const PERMISSION_SECTIONS = ['企业角色绑定', '应用管理员', '权限边界'] as const
type PermissionSection = (typeof PERMISSION_SECTIONS)[number]

/** 二级胶囊 tab 的内容同样常驻，保证切换分段时高度不跳动 */
function subPanelClass(active: boolean) {
  return `lc-mg-subpanel${active ? '' : ' is-hidden'}`
}

const BOUNDARY_ROWS: Array<{ action: string; system: string; admin: string; role: string; merged?: boolean }> = [
  { action: '指派应用管理员', system: '允许', admin: '不允许', role: '不允许' },
  { action: '修改本应用设计草稿', system: '须另获应用管理员资格', admin: '允许', role: '不允许' },
  { action: '直接修改已发布版本', system: '不允许', admin: '不允许', role: '不允许' },
  { action: '测试与申请正式发布', system: '须另获资格', admin: '按发布职责分离', role: '不允许' },
  { action: '查看、修改业务数据', system: '按页面权限组、企业资格、数据范围与字段权限，不从管理身份继承', admin: '', role: '', merged: true },
  { action: '流程同意、拒绝', system: '只有当前任务处理人，且节点启用该操作', admin: '', role: '', merged: true },
  { action: '终止、恢复、协助转办', system: '须另获资格', admin: '本应用目标企业与环境，必须记录原因', role: '不允许' },
]

export function ManageDrawer({
  app,
  initialTab = '应用概览',
  onClose,
  onDesign,
  onEnter,
}: {
  app: LcApp
  initialTab?: ManageTab
  onClose: () => void
  onDesign: (tab?: TabId) => void
  onEnter: (instanceId?: string, view?: 'runtime' | 'manage') => void
}) {
  const { updateApp, operator, canDesign } = useLowCode()
  const { showToast } = useToast()
  const [tab, setTab] = useState<ManageTab>(initialTab)
  const [configuring, setConfiguring] = useState<LcInstance | null>(null)
  const [binding, setBinding] = useState('')
  const [resourceScope, setResourceScope] = useState('本企业获权数据')
  const [reviewed, setReviewed] = useState(false)
  const [configError, setConfigError] = useState('')
  const [adminOpen, setAdminOpen] = useState(false)
  const [adminDraft, setAdminDraft] = useState<string[]>(app.governance.admins)
  const [adminError, setAdminError] = useState('')
  const [bindingTenant, setBindingTenant] = useState(app.instances[0]?.enterpriseId ?? TENANTS[0].id)
  const [bindingDraft, setBindingDraft] = useState<Record<string, string[]>>(() => app.governance.bindings[app.instances[0]?.enterpriseId ?? TENANTS[0].id] ?? {})
  const [permissionSection, setPermissionSection] = useState<PermissionSection>('企业角色绑定')
  const instanceTableRef = useRef<HTMLDivElement>(null)

  // 固定列的侧向投影只在中间位置出现：滚动到两端时隐藏
  useEffect(() => {
    const element = instanceTableRef.current
    if (!element) return
    return watchScrollEdges(element)
  }, [])

  const bindableRoles = app.settings.roles.filter((role) => role.id !== 'app-admin')
  const tenantMembers = STAFF.filter((user) => user.tenants.includes(bindingTenant))
  const enterableInstance = app.instances.find((instance) => ['可用', '本地可用'].includes(instance.state) && operator.tenants.includes(instance.enterpriseId))
  const businessRecords = app.models.reduce((total, model) => total + model.records.length, 0)
  const businessPages = app.pages.filter((page) => page.kind !== '系统').length

  const switchBindingTenant = (tenantId: string) => {
    setBindingTenant(tenantId)
    setBindingDraft(app.governance.bindings[tenantId] ?? {})
  }

  const saveBindings = () => {
    updateApp(app.id, (current) => ({
      ...current,
      governance: { ...current.governance, bindings: { ...current.governance.bindings, [bindingTenant]: bindingDraft } },
    }))
    showToast('企业角色绑定已更新')
  }

  const toggleBinding = (userId: string, roleId: string, checked: boolean) => {
    const roles = bindingDraft[userId] ?? []
    setBindingDraft({ ...bindingDraft, [userId]: checked ? [...roles, roleId] : roles.filter((item) => item !== roleId) })
  }

  const openConfig = (instance: LcInstance) => {
    setConfiguring(instance)
    setBinding(instance.binding ?? '')
    setResourceScope(instance.resourceScope ?? '本企业获权数据')
    setReviewed(Boolean(instance.configuredAt))
    setConfigError('')
  }

  const saveConfig = () => {
    if (!configuring) return
    if (!binding.trim() || !reviewed) {
      setConfigError('请填写角色绑定并确认数据范围。')
      return
    }
    const targetId = configuring.id
    updateApp(app.id, (current) => ({
      ...current,
      instances: current.instances.map((instance) => instance.id === targetId
        ? {
            ...instance,
            binding: binding.trim(),
            resourceScope,
            state: '本地可用',
            configuredAt: new Date().toISOString(),
            extra: '本地角色映射已保存；真实 IAM 与服务仍需联调',
          }
        : instance),
    }))
    setConfiguring(null)
    showToast('企业实例配置已保存')
  }

  const enterInstance = (instance: LcInstance, view: 'runtime' | 'manage' = 'runtime') => {
    if (!['可用', '本地可用'].includes(instance.state)) {
      showToast('请先完成企业实例配置', 'error')
      return
    }
    onEnter(instance.id, view)
  }

  const accessPanel = (kind: '业务数据' | '流程实例') => (
    <div className={panelClass(tab === kind)} aria-hidden={tab !== kind}>
      <div className="lc-mg-head">
        <div>
          <h3>按环境与企业打开管理端</h3>
          <p>业务数据与流程实例均归属具体部署；管理端不修改设计定义。</p>
        </div>
        <span className="lc-mg-pill">{kind === '业务数据' ? `${app.models.length} 个模型 · ${businessRecords} 条记录` : `${app.flowRecords.length} 条流程实例`}</span>
      </div>
      {app.instances.length === 0 ? (
        <EmptyState
          icon="building"
          title="尚未部署"
          description="请先从应用设计完成测试发布。"
          action={<Button type="button" variant="secondary" size="small" onClick={() => onDesign('release')}>前往应用发布</Button>}
        />
      ) : (
        <div className="lc-mg-access-list">
          {app.instances.map((instance) => (
            <div className="lc-mg-access" key={instance.id}>
              <div>
                <strong>{instance.enterprise} · {instance.version || '未发布'}</strong>
                <small>{instance.name} · {instance.state}</small>
              </div>
              <Button type="button" variant="secondary" size="small" onClick={() => enterInstance(instance, 'manage')}>打开管理端</Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <>
      <Dialog
        open
        width="lg"
        className="lc-manage-dialog"
        title={`${app.name} · 应用管理`}
        onClose={onClose}
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={onClose}>关闭</Button>
            {enterableInstance && (
              <Button type="button" variant="secondary" onClick={() => onEnter(enterableInstance.id)}>
                <Icon name="play" size={14} />进入应用
              </Button>
            )}
            {canDesign(app) && (
              <Button type="button" variant="primary" onClick={() => onDesign()}>
                <Icon name="edit" size={14} />进入应用设计
              </Button>
            )}
          </>
        }
      >
        <div className="tabs lc-drawer-tabs lc-manage-tabs">
          {MANAGE_TABS.map((item) => (
            <button key={item} type="button" className={`tabs-item${tab === item ? ' is-active' : ''}`} onClick={() => setTab(item)}>{item}</button>
          ))}
        </div>

        <div className="lc-mg-panels">
        <div className={panelClass(tab === '应用概览')} aria-hidden={tab !== '应用概览'}>
            <div className="lc-mg-hero">
              <span className="lc-mg-hero-icon"><Icon name={app.icon} size={20} /></span>
              <div className="lc-mg-hero-text">
                <h3>{app.name}</h3>
                <p>{app.description}</p>
              </div>
              <StatusTag status={app.status} />
            </div>

            <dl className="lc-mg-meta">
              <div><dt>应用来源</dt><dd>{app.source}</dd></div>
              <div><dt>负责人</dt><dd>{app.owner}</dd></div>
              <div><dt>当前版本</dt><dd>{app.version || '未发布'}</dd></div>
              <div><dt>业务页面</dt><dd>{businessPages} 个</dd></div>
              <div><dt>企业实例</dt><dd>{app.instances.length} 个</dd></div>
              <div><dt>最近更新</dt><dd>{app.updated}</dd></div>
            </dl>

            <div className="lc-mg-section">
              <h4>页面清单</h4>
              {businessPages === 0 ? (
                <p className="lc-mg-muted">还没有业务页面，进入应用设计后从第一张页面开始。</p>
              ) : (
                <div className="lc-chip-list">
                  {app.pages.filter((page) => page.kind !== '系统').map((page) => <span className="lc-chip" key={page.id}>{page.name}<em>{page.kind}</em></span>)}
                </div>
              )}
            </div>

            <div className="lc-mg-section">
              <h4>应用管理员</h4>
              <div className="lc-chip-list">
                {app.governance.admins.map((id) => {
                  const user = STAFF.find((item) => item.id === id)
                  return <span className="lc-chip" key={id}>{user?.name ?? id}<em>{user?.title ?? '成员'}</em></span>
                })}
              </div>
            </div>
        </div>

        <div className={panelClass(tab === '企业实例')} aria-hidden={tab !== '企业实例'}>
            <div className="lc-mg-head">
              <div>
                <h3>企业应用实例</h3>
                <p>同一应用，各企业独立绑定角色和资源</p>
              </div>
              <span className="lc-mg-pill">{app.instances.length} 个实例</span>
            </div>
            {app.instances.length === 0 ? (
              <EmptyState icon="building" title="暂无企业实例" description="正式发布后为企业生成实例，或在应用发布中部署到目标企业。" />
            ) : (
              <div className="ds-table-wrap" ref={instanceTableRef}>
                <table className="ds-table is-mini">
                  <thead><tr><th className="is-fixed-left">企业</th><th>实例名称</th><th>安装版本</th><th>状态</th><th>角色绑定</th><th className="is-right is-fixed-right">操作</th></tr></thead>
                  <tbody>
                    {app.instances.map((instance) => (
                      <tr key={instance.id}>
                        <td className="ds-table-strong is-fixed-left">{instance.enterprise}</td>
                        <td className="ds-table-muted">{instance.name}</td>
                        <td className="ds-table-muted">{instance.version || '—'}</td>
                        <td><StatusTag status={instance.state} dot={false} /></td>
                        <td className="ds-table-muted">{instance.binding || instance.extra || '等待配置'}</td>
                        <td className="is-right is-fixed-right">
                          <div className="ds-table-actions">
                            <Button type="button" variant="text" disabled={!canDesign(app)} onClick={() => openConfig(instance)}>配置详情</Button>
                            <Button type="button" variant="text" disabled={!operator.tenants.includes(instance.enterpriseId)} onClick={() => enterInstance(instance)}>进入</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
        </div>

        <div className={panelClass(tab === '版本部署')} aria-hidden={tab !== '版本部署'}>
            <div className="lc-mg-head">
              <div>
                <h3>版本与部署</h3>
                <p>设计草稿不直接改变已发布版本；测试通过并审批后才生成正式部署。</p>
              </div>
              <Button type="button" variant="secondary" size="small" onClick={() => onDesign('release')}>查看发布管理</Button>
            </div>
            <div className="ds-table-wrap">
              <table className="ds-table is-mini">
                <thead><tr><th>版本</th><th>环境</th><th>范围</th><th>结果</th></tr></thead>
                <tbody>
                  <tr>
                    <td className="ds-table-strong">{app.version || '未发布'}</td>
                    <td className="ds-table-muted">本地演示</td>
                    <td className="ds-table-muted">{app.instances.length} 个企业实例</td>
                    <td>{app.status}</td>
                  </tr>
                  <tr>
                    <td className="ds-table-strong">当前设计草稿</td>
                    <td className="ds-table-muted">开发</td>
                    <td className="ds-table-muted">页面、模型、API 等设计资源</td>
                    <td className="ds-table-muted">尚未正式部署</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="lc-mg-section">
              <h4>发布记录</h4>
              <div className="ds-table-wrap">
                <table className="ds-table is-mini">
                  <thead><tr><th>版本</th><th>环境</th><th>企业</th><th>状态</th><th>发布时间</th><th>说明</th></tr></thead>
                  <tbody>
                    {app.releases.length === 0 && <tr><td colSpan={6} className="ds-table-muted">暂无发布记录</td></tr>}
                    {app.releases.map((release) => (
                      <tr key={release.id}>
                        <td className="ds-table-strong">{release.version}</td>
                        <td className="ds-table-muted">{release.env}</td>
                        <td className="ds-table-muted">{release.tenantName}</td>
                        <td><StatusTag status={release.active ? release.status : '已停用'} /></td>
                        <td className="ds-table-muted">{release.time}</td>
                        <td className="ds-table-muted">{release.note || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
        </div>

        <div className={panelClass(tab === '权限绑定')} aria-hidden={tab !== '权限绑定'}>
            <div className="lc-mg-head">
              <div>
                <h3>权限绑定</h3>
                <p>管理员的管理权与应用内角色分别授予；撤销角色后下次读取或提交立即复核。</p>
              </div>
              {permissionSection === '企业角色绑定' && (
                <Button type="button" variant="primary" size="small" onClick={saveBindings}>保存角色绑定</Button>
              )}
              {permissionSection === '应用管理员' && operator.system && (
                <Button type="button" variant="secondary" size="small" onClick={() => { setAdminDraft(app.governance.admins); setAdminError(''); setAdminOpen(true) }}>指派应用管理员</Button>
              )}
            </div>
            <div className="tabs is-segment" role="tablist" aria-label="权限绑定分段">
              {PERMISSION_SECTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={permissionSection === item}
                  className={`tabs-item${permissionSection === item ? ' is-active' : ''}`}
                  onClick={() => setPermissionSection(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="lc-mg-subtabs">
              <div className={subPanelClass(permissionSection === '企业角色绑定')} aria-hidden={permissionSection !== '企业角色绑定'}>
                <div className="lc-mg-filter">
                  <span>企业</span>
                  <Select ariaLabel="绑定企业" value={bindingTenant} options={TENANTS.map((tenant) => ({ label: tenant.name, value: tenant.id }))} onChange={(value) => switchBindingTenant(String(value))} />
                </div>
                <div className="ds-table-wrap">
                  <table className="ds-table is-mini">
                    <thead><tr><th>成员</th><th>应用内角色</th></tr></thead>
                    <tbody>
                      {tenantMembers.length === 0 && <tr><td colSpan={2} className="ds-table-muted">该企业还没有可绑定的成员</td></tr>}
                      {tenantMembers.map((user) => (
                        <tr key={user.id}>
                          <td className="ds-table-strong">{user.name}<span className="ds-table-muted"> · {user.title}</span></td>
                          <td>
                            <div className="ds-check-row">
                              {bindableRoles.map((role) => (
                                <label className="ds-check-item" key={role.id}>
                                  <input
                                    type="checkbox"
                                    className="ds-checkbox"
                                    checked={(bindingDraft[user.id] ?? []).includes(role.id)}
                                    onChange={(event) => toggleBinding(user.id, role.id, event.target.checked)}
                                  />
                                  <span>{role.name}</span>
                                </label>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className={subPanelClass(permissionSection === '应用管理员')} aria-hidden={permissionSection !== '应用管理员'}>
                <p className="lc-mg-muted">负责设计草稿、发布和授权；不能直接更改已发布配置，也不因此获得业务数据权限。</p>
                <div className="lc-chip-list">
                  {app.governance.admins.map((id) => {
                    const user = STAFF.find((item) => item.id === id)
                    return <span className="lc-chip" key={id}>{user?.name ?? id}<em>{user?.title ?? '成员'}</em></span>
                  })}
                </div>
                {!operator.system && <div className="lc-prop-tip"><Icon name="info" size={14} />管理员由系统管理员在应用管理中指派。</div>}
              </div>

              <div className={subPanelClass(permissionSection === '权限边界')} aria-hidden={permissionSection !== '权限边界'}>
              <div className="ds-table-wrap">
                <table className="ds-table is-mini lc-mg-matrix">
                  <thead><tr><th>操作</th><th>系统管理员</th><th>应用管理员</th><th>应用内角色</th></tr></thead>
                  <tbody>
                    {BOUNDARY_ROWS.map((row) => (
                      <tr key={row.action}>
                        <td className="ds-table-strong">{row.action}</td>
                        {row.merged
                          ? <td colSpan={3} className="ds-table-muted">{row.system}</td>
                          : <><td className="ds-table-muted">{row.system}</td><td className="ds-table-muted">{row.admin}</td><td className="ds-table-muted">{row.role}</td></>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </div>
            </div>
        </div>

        {accessPanel('业务数据')}
        {accessPanel('流程实例')}
        </div>
      </Dialog>

      <Modal
        open={Boolean(configuring)}
        title={configuring ? `${configuring.enterprise} · 实例配置` : '实例配置'}
        description="配置企业角色映射和数据范围；保存后该实例才可在本地进入。"
        onClose={() => setConfiguring(null)}
        width="md"
        footer={<><Button type="button" variant="tertiary" onClick={() => setConfiguring(null)}>取消</Button><Button type="button" variant="primary" onClick={saveConfig}>保存配置</Button></>}
      >
        {configError && <div className="lc-inline-error">{configError}</div>}
        <Labelled label="角色绑定" required hint="例如：HRBP → 人力资源部 / 林悦">
          <label className="inp"><input value={binding} onChange={(event) => setBinding(event.target.value)} placeholder="填写角色与成员映射" /></label>
        </Labelled>
        <Labelled label="数据范围">
          <Select ariaLabel="数据范围" value={resourceScope} options={['本企业获权数据', '本部门数据', '仅本人数据'].map((item) => ({ label: item, value: item }))} onChange={(value) => setResourceScope(String(value))} />
        </Labelled>
        <label className="lc-setting-row">
          <div><strong>已确认数据范围</strong><small>确认后才能将实例标记为本地可用；真实 IAM 仍需联调。</small></div>
          <input type="checkbox" className="ds-checkbox" checked={reviewed} onChange={(event) => setReviewed(event.target.checked)} />
        </label>
      </Modal>

      <Modal
        open={adminOpen}
        title="指派应用管理员"
        description="管理员可以修改设计、配置权限和发布版本；至少保留一名管理员。"
        onClose={() => setAdminOpen(false)}
        width="md"
        footer={<><Button type="button" variant="tertiary" onClick={() => setAdminOpen(false)}>取消</Button><Button type="button" variant="primary" onClick={() => {
          if (!adminDraft.length) {
            setAdminError('请至少选择一名应用管理员')
            return
          }
          updateApp(app.id, (current) => ({ ...current, governance: { ...current.governance, admins: adminDraft } }))
          setAdminOpen(false)
          setAdminError('')
          showToast('应用管理员已更新')
        }}>保存指派</Button></>}
      >
        {adminError && <div className="lc-inline-error">{adminError}</div>}
        <div className="ds-check-row">
          {STAFF.filter((user) => !user.system).map((user) => (
            <label className="ds-check-item" key={user.id}>
              <input type="checkbox" className="ds-checkbox" checked={adminDraft.includes(user.id)} onChange={(event) => setAdminDraft(event.target.checked ? [...adminDraft, user.id] : adminDraft.filter((id) => id !== user.id))} />
              <span>{user.name} · {user.title}</span>
            </label>
          ))}
        </div>
      </Modal>
    </>
  )
}
