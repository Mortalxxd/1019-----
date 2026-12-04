import { useMemo, useRef, useState } from 'react'
import { Button, Checkbox, DataTable, Input, Modal, Select, Tabs, Tag, Textarea, message } from '../../components/ds'
import type { TagTone } from '../../components/ds'
import Icon from '../../低代码平台/icons'
import { appIconOf, type ProtoApp } from '../data'
import {
  ADMIN_NOTE,
  APP_ROLES,
  BOUNDARY_ROWS,
  MANAGE_MEMBERS,
  MANAGE_TABS,
  MANAGE_TENANTS,
  PERMISSION_SECTIONS,
  RELEASE_CAPABILITIES,
  currentVersionText,
  recipientStateText,
  revisionText,
  tenantName,
  uncoveredMembers,
  type ManageMember,
  type ManageState,
  type ManageTab,
  type PermissionSection,
  type RecipientConfig,
} from '../appManageData'

const STATUS_TONE: Record<ProtoApp['status'], TagTone> = {
  设计中: 'amber',
  已发布: 'green',
  仅测试: 'blue',
  部署已停用: 'red',
}

const TENANT_OPTIONS = MANAGE_TENANTS.map((tenant) => ({ label: tenant.name, value: tenant.id }))

/** 接收人配置的「维护角色」只取本应用的业务角色，管理角色不在其列 */
const RECIPIENT_ROLE_OPTIONS = APP_ROLES.map((role) => ({ label: role.name, value: role.name }))
const MEMBER_OPTIONS = MANAGE_MEMBERS.map((member) => ({ label: member.name, value: member.id }))

const localInput = (date: Date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

/** 成员单元格：姓名 + 岗位小字，原型里是「林悦 · 应用管理员」 */
const personOf = (member: ManageMember) => (
  <span className="st-manage-person">
    {member.name}
    <small>· {member.title}</small>
  </span>
)

/**
 * 应用管理弹窗：卡片「管理」「管理详情」或「N 个企业实例」打开的同一张抽屉。
 *
 * 结构与文案严格对齐 2026-11-16 新版原型 `01-应用管理.html` 的应用管理抽屉：
 * 6 个顶层页签 + 权限绑定下的接收人配置与 6 个二级页签。
 */
export default function AppManageDialog({
  app,
  initialTab = '应用概览',
  state,
  onStateChange,
  onClose,
  onDesign,
  onOpenRelease,
}: {
  app: ProtoApp
  initialTab?: ManageTab
  /** 权限/接收人配置由外层持有：保存后切页签、重开弹窗、访问与体验都要读到同一份 */
  state: ManageState
  onStateChange: (next: ManageState) => void
  onClose: () => void
  onDesign: () => void
  onOpenRelease: () => void
}) {
  const [tab, setTab] = useState<ManageTab>(initialTab)
  const heroIcon = appIconOf(app)
  /** 面板全部常驻叠放（AGENTS.md 弹窗高度锁定 H1–H6）：切页签只换可见性，高度恒为最高页签 */
  const panelsRef = useRef<HTMLDivElement>(null)
  const resetPanelScroll = (target: string) => {
    const panel = panelsRef.current?.querySelector<HTMLElement>(`[data-panel="${target}"]`)
    if (panel) panel.scrollTop = 0
  }
  const [section, setSection] = useState<PermissionSection>('企业角色绑定')
  /** 接收人配置、用户组、发布授权都按企业分别维护，各自一个企业选择器 */
  const [recipientTenant, setRecipientTenant] = useState<string>(MANAGE_TENANTS[0].id)
  const [bindingTenant, setBindingTenant] = useState<string>(MANAGE_TENANTS[0].id)
  const [groupTenant, setGroupTenant] = useState<string>(MANAGE_TENANTS[0].id)
  const [releaseTenant, setReleaseTenant] = useState<string>(MANAGE_TENANTS[0].id)
  /** 应用管理权限的未保存草稿：原型这里是「改本地 → 保存 / 取消修改」 */
  const [portalDraft, setPortalDraft] = useState(state.portalPreview)

  /** 当前账号是应用管理员林悦；管理员指派只有系统管理员（周宁）能做 */
  const isSystemAdmin = MANAGE_MEMBERS.some((member) => member.title === '系统管理员' && member.name === app.owner)
  const uncovered = useMemo(() => uncoveredMembers(state), [state])

  const patch = (next: Partial<ManageState>) => onStateChange({ ...state, ...next })

  const toggleIn = (map: Record<string, string[]>, key: string, value: string, on: boolean): Record<string, string[]> => {
    const current = map[key] ?? []
    return { ...map, [key]: on ? [...current, value] : current.filter((item) => item !== value) }
  }

  return (
    <>
      <Modal
        open
        size="xl"
        className="st-manage-modal"
        title={`${app.title} · 应用管理`}
        subHeader={
          <Tabs
            ariaLabel="应用管理分区"
            value={tab}
            onChange={(next) => {
              setTab(next as ManageTab)
              resetPanelScroll(next)
            }}
            items={MANAGE_TABS.map((item) => ({ key: item, label: item }))}
          />
        }
        footer={null}
        onClose={onClose}
      >
        <div className="st-tab-panels" ref={panelsRef}>
          {MANAGE_TABS.map((name) => (
            <div key={name} className={`st-tab-panel${tab === name ? ' is-active' : ''}`} data-panel={name}>
        {name === '应用概览' && (
          <div className="st-manage-overview">
            <section className="st-manage-hero">
              <span className={`st-app-icon is-${heroIcon.tone}`} aria-hidden="true">
                <Icon name={heroIcon.icon} size={22} variant="filled" />
              </span>
              <div>
                <h2>{app.title}</h2>
                <p>{app.desc}</p>
              </div>
              <Tag tone={STATUS_TONE[app.status]}>{app.status}</Tag>
            </section>
            <dl className="st-manage-meta">
              <div>
                <dt>应用来源</dt>
                <dd>{app.source}</dd>
              </div>
              <div>
                <dt>负责人</dt>
                <dd>{app.owner}</dd>
              </div>
              <div>
                <dt>当前版本</dt>
                <dd>{currentVersionText(app)}</dd>
              </div>
              <div>
                <dt>业务页面</dt>
                <dd>{app.pages} 个</dd>
              </div>
              <div>
                <dt>企业实例</dt>
                <dd>{app.instances} 个</dd>
              </div>
              <div>
                <dt>最近更新</dt>
                <dd>{app.updated}</dd>
              </div>
            </dl>
            <div className="st-manage-actions">
              <Button type="button" variant="primary" onClick={onDesign}>
                进入应用设计
              </Button>
            </div>
          </div>
        )}

        {name === '企业实例' && (
          <section className="st-manage-section">
            <header>
              <h3>企业应用实例</h3>
              <span className="st-manage-sub">当前正式部署与既有目录登记；版本和权限按企业分别维护</span>
            </header>
            <DataTable
              keepHeader
              rows={[]}
              rowKey={() => ''}
              stickyLast={false}
              columns={[
                { key: 'tenant', title: '企业' },
                { key: 'instance', title: '实例 · 来源' },
                { key: 'version', title: '版本', width: 140 },
                { key: 'state', title: '状态', width: 100 },
                { key: 'actions', title: '操作', width: 120 },
              ]}
              empty={
                <span className="st-manage-empty">
                  当前应用没有正式部署或已登记企业实例；测试部署请看版本部署。
                </span>
              }
            />
          </section>
        )}

        {name === '版本部署' && (
          <section className="st-manage-section">
            <header>
              <div className="st-manage-head-main">
                <h3>版本与部署</h3>
                <p className="st-manage-sub">按实际部署区分环境、企业及当前版本；历史记录保留。</p>
              </div>
              <Button type="button" variant="tertiary" size="small" onClick={() => message.success('已重新读取部署记录')}>
                刷新记录
              </Button>
            </header>
            <DataTable
              keepHeader
              rows={[]}
              rowKey={() => ''}
              stickyLast={false}
              columns={[
                { key: 'version', title: '固定版本 / 部署编号' },
                { key: 'env', title: '环境', width: 90 },
                { key: 'tenant', title: '企业', width: 150 },
                { key: 'state', title: '状态', width: 90 },
                { key: 'result', title: '测试结果', width: 100 },
                { key: 'time', title: '部署时间 / 操作人', width: 160 },
                { key: 'actions', title: '操作', width: 100 },
              ]}
              empty={<span className="st-manage-empty">尚未形成测试或正式部署。</span>}
            />
            <div className="st-manage-draft">
              <div>
                <strong>当前设计草稿</strong>
                <p>开发环境保存页面、模型和流程配置；修改草稿不改变以上固定版本。</p>
              </div>
              <Button type="button" variant="primary" size="small" onClick={onOpenRelease}>
                查看发布管理
              </Button>
            </div>
          </section>
        )}

        {name === '权限绑定' && (
          <section className="st-manage-section">
            <RecipientPanel
              configs={state.recipients}
              tenant={recipientTenant}
              onTenant={setRecipientTenant}
              onChange={(recipients) => patch({ recipients })}
            />

            <Tabs
              ariaLabel="权限绑定分区"
              value={section}
              onChange={(next) => {
                setSection(next as PermissionSection)
                // 子页签共用一个滚动容器（外层面板），切换后回到顶部
                resetPanelScroll('权限绑定')
              }}
              items={PERMISSION_SECTIONS.map((item) => ({ key: item, label: item }))}
            />

            <div className="st-tab-panels is-nested">
              {PERMISSION_SECTIONS.map((name) => (
                <div key={name} className={`st-tab-panel${section === name ? ' is-active' : ''}`} data-subpanel={name}>
            {name === '企业角色绑定' && (
              <div className="st-manage-pane">
                <div className="st-manage-pane-head">
                  <h3>企业角色绑定 · {tenantName(bindingTenant)}</h3>
                  <Button
                    type="button"
                    variant="primary"
                    size="small"
                    onClick={() => message.success(`${tenantName(bindingTenant)} 的用户组与直授配置已保存`)}
                  >
                    保存用户组与直授配置
                  </Button>
                </div>
                <p className="st-manage-sub">
                  应用角色 = 引用的用户组解析结果 ∪ 直接授予成员，取并集。角色只决定“能否进入本应用”；进入后能看哪些页面与字段由页面权限决定。
                </p>
                <p className="st-manage-sub">
                  {uncovered.length
                    ? `未覆盖成员 ${uncovered.length} 人：${uncovered.map((member) => member.name).join('、')}`
                    : '角色已全部映射，企业有效成员均已覆盖。'}
                </p>
                <h4 className="st-manage-h4">角色 → 用户组来源</h4>
                <DataTable
                  rows={APP_ROLES.map((role) => ({ ...role }))}
                  rowKey={(row) => row.id}
                  stickyLast={false}
                  columns={[
                    { key: 'name', title: '应用角色', width: 150, render: (row) => <strong>{row.name}</strong> },
                    {
                      key: 'groups',
                      title: '引用用户组（可多选）',
                      width: 220,
                      ellipsis: false,
                      render: () => <span className="st-manage-muted">尚未创建用户组</span>,
                    },
                    {
                      key: 'members',
                      title: '直接授予成员',
                      ellipsis: false,
                      render: (row) => (
                        <span className="st-manage-checks">
                          {MANAGE_MEMBERS.map((member) => (
                            <Checkbox
                              key={member.id}
                              label={member.name}
                              checked={(state.roleMembers[row.id] ?? []).includes(member.id)}
                              onChange={(checked) =>
                                patch({ roleMembers: toggleIn(state.roleMembers, row.id, member.id, checked) })
                              }
                            />
                          ))}
                        </span>
                      ),
                    },
                  ]}
                />
                <p className="st-manage-note">
                  撤销角色后下次读取或提交立即复核；已进入流程的在办任务按任务接收人独立鉴权，仍可办结。
                </p>

                <hr className="st-manage-hr" />

                <div className="st-manage-pane-head">
                  <h4 className="st-manage-h4">按成员直接绑定（兼容既有）</h4>
                  <Button
                    type="button"
                    variant="primary"
                    size="small"
                    onClick={() => message.success('成员角色绑定已保存')}
                  >
                    保存成员角色绑定
                  </Button>
                </div>
                <div className="st-manage-scope">
                  <span className="st-field-label">企业</span>
                  <Select
                    ariaLabel="成员角色绑定的企业"
                    value={bindingTenant}
                    onChange={setBindingTenant}
                    options={TENANT_OPTIONS}
                  />
                </div>
                <DataTable
                  rows={MANAGE_MEMBERS}
                  rowKey={(row) => row.id}
                  stickyLast={false}
                  columns={[
                    { key: 'name', title: '成员', width: 190, render: personOf },
                    {
                      key: 'roles',
                      title: '应用内角色',
                      ellipsis: false,
                      render: (row) => (
                        <span className="st-manage-checks">
                          {APP_ROLES.map((role) => (
                            <Checkbox
                              key={role.id}
                              label={role.name}
                              checked={(state.memberRoles[row.id] ?? []).includes(role.id)}
                              onChange={(checked) =>
                                patch({ memberRoles: toggleIn(state.memberRoles, row.id, role.id, checked) })
                              }
                            />
                          ))}
                        </span>
                      ),
                    },
                  ]}
                />
                <p className="st-manage-note">
                  两处授权取并集，分别保存；撤权须同时核对用户组、直授与成员绑定来源。管理员的管理权与应用内角色分别授予，后续读取或提交重新核验。
                </p>
              </div>
            )}

            {name === '用户组' && (
              <div className="st-manage-pane">
                <div className="st-manage-pane-head">
                  <h3>用户组</h3>
                  <Button
                    type="button"
                    variant="primary"
                    size="small"
                    onClick={() => message.info('新建用户组：把企业组织（部门 / 岗位）与成员映射成一个可复用的用户组')}
                  >
                    新建用户组
                  </Button>
                </div>
                <p className="st-manage-sub">本企业资产，可被多个应用共同引用；成员按规则实时解析，不落静态名单。</p>
                <div className="st-manage-scope">
                  <span className="st-field-label">企业</span>
                  <Select
                    ariaLabel="用户组的企业"
                    value={groupTenant}
                    onChange={setGroupTenant}
                    options={TENANT_OPTIONS}
                  />
                </div>
                {state.groups.length ? (
                  <div className="st-manage-split">
                    {state.groups.map((group) => (
                      <div className="st-manage-split-cell" key={group.id}>
                        <strong>{group.name}</strong>
                        <p>{group.rule}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="st-manage-split">
                    <div className="st-manage-split-cell">
                      尚未创建用户组。用户组用于把企业组织映射到应用角色，可被多个应用复用。
                    </div>
                    <div className="st-manage-split-cell">选择左侧用户组进行编辑，或新建一个。</div>
                  </div>
                )}
                <p className="st-manage-note">
                  映射链：企业组织（部门 / 岗位）与成员 → 用户组 → 应用角色。用户组只定义“哪些人”，不定义“能做什么”。
                </p>
              </div>
            )}

            {name === '发布能力授权' && (
              <div className="st-manage-pane">
                <div className="st-manage-pane-head">
                  <h3>发布能力授权</h3>
                  <Button
                    type="button"
                    variant="primary"
                    size="small"
                    onClick={() => message.success(`${tenantName(releaseTenant)} 的发布授权已保存`)}
                  >
                    保存发布授权
                  </Button>
                </div>
                <div className="st-manage-scope">
                  <span className="st-field-label">目标企业</span>
                  <Select
                    ariaLabel="发布授权目标企业"
                    value={releaseTenant}
                    onChange={setReleaseTenant}
                    options={TENANT_OPTIONS}
                  />
                </div>
                <p className="st-manage-sub">
                  设计权和发布权分别授予；系统管理员、应用创建者和旧应用管理员不会自动取得发布权。测试部署权包含登记同候选测试结论。
                </p>
                <DataTable
                  rows={MANAGE_MEMBERS}
                  rowKey={(row) => row.id}
                  stickyLast={false}
                  columns={[
                    { key: 'name', title: '成员', width: 180, render: personOf },
                    ...RELEASE_CAPABILITIES.map((capability) => ({
                      key: capability,
                      title: capability,
                      kind: 'check' as const,
                      ellipsis: false,
                      render: (row: ManageMember) => (
                        <Checkbox
                          ariaLabel={`${row.name} · ${capability}`}
                          checked={(state.releaseMembers[releaseTenant]?.[row.id] ?? []).includes(capability)}
                          onChange={(checked) =>
                            patch({
                              releaseMembers: {
                                ...state.releaseMembers,
                                [releaseTenant]: toggleIn(
                                  state.releaseMembers[releaseTenant] ?? {},
                                  row.id,
                                  capability,
                                  checked,
                                ),
                              },
                            })
                          }
                        />
                      ),
                    })),
                  ]}
                />
                <h3>按本应用角色授权</h3>
                <DataTable
                  rows={APP_ROLES.map((role) => ({ ...role }))}
                  rowKey={(row) => row.id}
                  stickyLast={false}
                  columns={[
                    { key: 'name', title: '应用角色', width: 180, render: (row) => <strong>{row.name}</strong> },
                    ...RELEASE_CAPABILITIES.map((capability) => ({
                      key: capability,
                      title: capability,
                      kind: 'check' as const,
                      ellipsis: false,
                      render: (row: { id: string; name: string }) => (
                        <Checkbox
                          ariaLabel={`${row.name} · ${capability}`}
                          checked={(state.releaseRoles[releaseTenant]?.[row.id] ?? []).includes(capability)}
                          onChange={(checked) =>
                            patch({
                              releaseRoles: {
                                ...state.releaseRoles,
                                [releaseTenant]: toggleIn(
                                  state.releaseRoles[releaseTenant] ?? {},
                                  row.id,
                                  capability,
                                  checked,
                                ),
                              },
                            })
                          }
                        />
                      ),
                    })),
                  ]}
                />
                <p className="st-manage-note">
                  发布角色来自当前应用角色定义，不随历史草稿恢复；授权只对目标企业中当前有效的本应用角色成员生效；指定人与角色授权取并集，撤销其中一条不撤销其他有效授权。申请人不能自批，批准人与执行人不同。发布授权不产生企业业务访问权；撤权不撤销历史部署或批准，后续操作重新核权。
                </p>
                <div className="st-manage-actions is-start">
                  <Button
                    type="button"
                    variant="tertiary"
                    size="small"
                    onClick={() => message.success('已重新读取已保存授权')}
                  >
                    重新读取已保存授权
                  </Button>
                </div>
              </div>
            )}

            {name === '应用管理权限' && (
              <div className="st-manage-pane">
                <div className="st-manage-pane-head">
                  <h3>应用管理权限</h3>
                </div>
                <p>以下权限只作用于本应用管理员；系统管理员也需具备本应用的管理资格。</p>
                <Checkbox
                  label="门户只读预览"
                  checked={portalDraft}
                  onChange={setPortalDraft}
                />
                <p className="st-manage-sub">
                  允许本应用管理员在新标签页查看已保存设计或固定版本的门户、页面和示例记录。此权限不授予企业业务数据访问、流程办理或发布能力。
                </p>
                <p className="st-manage-info">
                  保存立即生效，无需发布。取消后，已打开的预览在下一次读取或操作时拒绝访问；已发布版本同样使用当前授权。
                </p>
                <div className="st-manage-actions is-start">
                  <Button
                    type="button"
                    variant="tertiary"
                    size="small"
                    onClick={() => setPortalDraft(state.portalPreview)}
                  >
                    取消修改
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="small"
                    onClick={() => {
                      patch({ portalPreview: portalDraft })
                      message.success('应用管理权限已保存')
                    }}
                  >
                    保存应用管理权限
                  </Button>
                </div>
              </div>
            )}

            {name === '应用管理员' && (
              <div className="st-manage-pane">
                <div className="st-manage-pane-head">
                  <h3>应用管理员</h3>
                </div>
                <p>
                  负责设计草稿和本应用授权；发布四项能力须分别授予，不能直接更改已发布配置，也不因此获得业务数据权限。
                </p>
                <div className="st-manage-checks is-block">
                  {MANAGE_MEMBERS.map((member) => (
                    <Checkbox
                      key={member.id}
                      label={member.name}
                      checked={state.admins.includes(member.id)}
                      // 管理员指派只有系统管理员能做；当前账号是应用管理员，故只读
                      disabled={!isSystemAdmin}
                      onChange={(checked) =>
                        patch({
                          admins: checked
                            ? [...state.admins, member.id]
                            : state.admins.filter((id) => id !== member.id),
                        })
                      }
                    />
                  ))}
                </div>
                {isSystemAdmin ? (
                  <div className="st-manage-actions is-start">
                    <Button
                      type="button"
                      variant="primary"
                      size="small"
                      onClick={() => message.success('管理员指派已保存')}
                    >
                      保存管理员指派
                    </Button>
                  </div>
                ) : (
                  <p className="st-manage-note">{ADMIN_NOTE}</p>
                )}
              </div>
            )}

            {name === '权限边界' && (
              <div className="st-manage-pane">
                <DataTable
                  rows={BOUNDARY_ROWS.map((row, index) => ({ ...row, key: `boundary-${index}` }))}
                  rowKey={(row) => row.key}
                  stickyLast={false}
                  columns={[
                    { key: 'action', title: '操作', width: 210, render: (row) => <strong>{row.action}</strong> },
                    {
                      // 跨三列的行：业务数据与流程办理只按企业权限判定，组织身份不再细分
                      key: 'system',
                      title: '系统管理员',
                      ellipsis: false,
                      colSpan: (row) => (row.merged ? 3 : 1),
                      render: (row) =>
                        row.merged ? <span className="st-manage-merged">{row.system}</span> : row.system,
                    },
                    { key: 'admin', title: '应用管理员', ellipsis: false, render: (row) => row.admin },
                    { key: 'role', title: '应用内角色', ellipsis: false, render: (row) => row.role },
                  ]}
                />
              </div>
            )}
                </div>
              ))}
            </div>
          </section>
        )}

        {(name === '业务数据' || name === '流程实例') && (
          <section className="st-manage-section">
            <header>
              <h3>按环境与企业打开管理端</h3>
            </header>
            <p>业务数据与流程实例均归属具体部署；管理端不修改设计定义。</p>
            <p className="st-manage-sub">尚未部署。请先从应用设计完成测试发布。</p>
          </section>
        )}
            </div>
          ))}
        </div>
      </Modal>

    </>
  )
}

/**
 * 接收人配置：原型是「面板 + 表 + 内联编辑区」，编辑区不是弹窗。
 * 草稿与生效修订分开维护：保存草稿不动 activeRevision，发布才生成新修订。
 */
function RecipientPanel({
  configs,
  tenant,
  onTenant,
  onChange,
}: {
  configs: RecipientConfig[]
  tenant: string
  onTenant: (next: string) => void
  onChange: (next: RecipientConfig[]) => void
}) {
  const [form, setForm] = useState<RecipientConfig | null>(null)
  const [error, setError] = useState('')

  const rows = configs.filter((item) => item.tenantId === tenant)
  const patchForm = (next: Partial<RecipientConfig>) => setForm((prev) => (prev ? { ...prev, ...next } : prev))

  const startNew = () => {
    const now = Date.now()
    setError('')
    setForm({
      id: '',
      tenantId: tenant,
      name: '',
      scene: '',
      ownerRole: '',
      members: [],
      validFrom: localInput(new Date(now - 60000)),
      validTo: localInput(new Date(now + 365 * 86400000)),
      note: '',
      activeRevision: null,
      disabled: false,
      hasDraft: false,
    })
  }

  const startEdit = (config: RecipientConfig) => {
    setError('')
    setForm({ ...config })
  }

  const validate = (target: RecipientConfig) => {
    if (!target.name.trim() || target.name.trim().length > 100) return '配置名称须为 1—100 字'
    if (!target.scene.trim() || target.scene.trim().length > 100) return '业务场景须为 1—100 字'
    if (!target.note.trim() || target.note.trim().length > 2000) return '请填写 1—2000 字操作原因'
    return ''
  }

  const commit = (next: RecipientConfig, notice: string) => {
    const exists = Boolean(next.id) && configs.some((item) => item.id === next.id)
    onChange(exists ? configs.map((item) => (item.id === next.id ? next : item)) : [...configs, next])
    setForm(null)
    setError('')
    message.success(notice)
  }

  const saveDraft = () => {
    if (!form) return
    const problem = validate(form)
    if (problem) {
      setError(problem)
      return
    }
    commit(
      { ...form, id: form.id || `recipient-${Date.now().toString(36)}`, hasDraft: form.activeRevision !== null },
      '草稿已保存，当前生效修订未改变',
    )
  }

  const publish = () => {
    if (!form) return
    const problem = validate(form)
    if (problem) {
      setError(problem)
      return
    }
    if (!form.members.length) {
      setError('接收人不能为空，且须具备本企业当前成员资格')
      return
    }
    if (!form.validFrom || !form.validTo || form.validFrom > form.validTo || Date.parse(form.validTo) <= Date.now()) {
      setError('请选择有效生效期，结束时间须晚于现在且不早于开始时间')
      return
    }
    commit(
      {
        ...form,
        id: form.id || `recipient-${Date.now().toString(36)}`,
        activeRevision: (form.activeRevision ?? 0) + 1,
        hasDraft: false,
        disabled: false,
      },
      '新修订已发布，新进入的节点使用该修订；已有待办保持原人员',
    )
  }

  const disable = () => {
    if (!form?.id) return
    commit({ ...form, disabled: true }, '已停用，已有待办仍按原快照办理')
  }

  return (
    <div className="st-management-block">
      <header>
        <div className="st-manage-head-main">
          <h3>接收人配置</h3>
        </div>
        <div className="st-manage-toolbar">
          <Button type="button" variant="primary" size="small" onClick={startNew}>
            新建接收人配置
          </Button>
          <Button
            type="button"
            variant="tertiary"
            size="small"
            onClick={() => {
              setForm(null)
              setError('')
              message.success('已重新读取接收人配置')
            }}
          >
            重新读取配置
          </Button>
        </div>
      </header>
      <div className="st-manage-scope">
        <span className="st-field-label">企业范围</span>
        <Select
          ariaLabel="接收人配置的企业范围"
          value={tenant}
          onChange={(next) => {
            onTenant(next)
            setForm(null)
          }}
          options={TENANT_OPTIONS}
        />
      </div>
      <p className="st-manage-sub">
        新节点使用当前生效修订；在办任务保留进入时的人员。停用或到期不取消已有待办。
      </p>
      {error && (
        <p className="st-manage-error" role="alert">
          {error}
        </p>
      )}
      <DataTable
        keepHeader
        rows={rows}
        rowKey={(row) => row.id}
        stickyLast={false}
        empty={null}
        columns={[
          { key: 'name', title: '配置名称', render: (row) => <strong>{row.name}</strong> },
          { key: 'scene', title: '场景', width: 220, render: (row) => row.scene },
          { key: 'revision', title: '生效修订', width: 110, kind: 'stat', render: (row) => revisionText(row) },
          { key: 'state', title: '状态', width: 140, render: (row) => recipientStateText(row) },
          {
            key: 'actions',
            title: '操作',
            width: 110,
            render: (row) => (
              <Button type="button" variant="text" size="small" onClick={() => startEdit(row)}>
                编辑配置
              </Button>
            ),
          },
        ]}
      />

      {form && (
        <div className="st-manage-editor">
          <label className="st-field">
            <span className="st-field-label">配置名称</span>
            <Input
              value={form.name}
              maxLength={100}
              placeholder="例如：入职审批负责人"
              onChange={(value) => patchForm({ name: value })}
            />
          </label>
          <label className="st-field">
            <span className="st-field-label">业务场景</span>
            <Input
              value={form.scene}
              maxLength={100}
              placeholder="例如：入职流程 · 部门负责人审批"
              onChange={(value) => patchForm({ scene: value })}
            />
          </label>
          <div className="st-field">
            <span className="st-field-label">接收人</span>
            <Select
              multiple
              ariaLabel="接收人"
              placeholder="搜索本企业成员"
              value={form.members}
              onChange={(next) => patchForm({ members: next as string[] })}
              options={MEMBER_OPTIONS}
            />
          </div>
          <div className="st-field">
            <span className="st-field-label">维护角色</span>
            <Select
              ariaLabel="维护角色"
              value={form.ownerRole}
              placeholder="请选择"
              onChange={(value) => patchForm({ ownerRole: value })}
              options={RECIPIENT_ROLE_OPTIONS}
            />
          </div>
          <div className="st-manage-pair">
            <label className="st-field">
              <span className="st-field-label">生效开始</span>
              <Input value={form.validFrom} type="datetime-local" onChange={(value) => patchForm({ validFrom: value })} />
            </label>
            <label className="st-field">
              <span className="st-field-label">生效结束</span>
              <Input value={form.validTo} type="datetime-local" onChange={(value) => patchForm({ validTo: value })} />
            </label>
          </div>
          <label className="st-field">
            <span className="st-field-label">操作原因</span>
            <Textarea
              value={form.note}
              rows={3}
              placeholder="填写 1—2000 字操作原因"
              onChange={(value) => patchForm({ note: value })}
            />
          </label>
          <div className="st-manage-actions is-start">
            <Button type="button" variant="tertiary" size="small" onClick={saveDraft}>
              保存配置草稿
            </Button>
            <Button type="button" variant="primary" size="small" onClick={publish}>
              发布接收人配置
            </Button>
            {form.id && (
              <Button type="button" variant="tertiary" size="small" onClick={disable}>
                停用接收人配置
              </Button>
            )}
            <Button type="button" variant="tertiary" size="small" onClick={() => { setForm(null); setError('') }}>
              取消
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
