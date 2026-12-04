import { useMemo, useState } from 'react'
import Icon from '../../../低代码平台/icons'
import { Button, Checkbox, CheckboxGroup, DataTable, Empty, Select, Tabs, message } from '../../../components/ds'
import type { DataColumn } from '../../../components/ds'
import { MANAGE_TENANTS as TENANTS } from '../../appManageData'
import {
  APP_MEMBERS,
  DATA_SCOPES,
  PAGE_ACTIONS,
  PERMISSION_MATRIX,
  RELEASE_CAPABILITIES,
  USER_GROUPS,
  seedPageAccess,
  type PageAccess,
  type PageActionId,
  type ReleaseCapabilityId,
  type UserGroup,
} from '../../orgPermissionData'

/**
 * 应用设置 · 权限。对应原型 `资源/workspace-panels.js` 的 `window.GovernancePanel`：
 * 8 个配置范围 —— 页面权限 / 新页面默认权限 / 用户组 / 企业角色绑定 / 发布能力授权 /
 * 应用管理权限 / 应用管理员 / 权限边界。表格统一走 DataTable，勾选统一走 Checkbox / CheckboxGroup。
 */

const SCOPES = [
  { id: 'pages', name: '页面权限' },
  { id: 'defaults', name: '新页面默认权限' },
  { id: 'groups', name: '用户组' },
  { id: 'bindings', name: '企业角色绑定' },
  { id: 'release', name: '发布能力授权' },
  { id: 'management', name: '应用管理权限' },
  { id: 'admins', name: '应用管理员' },
  { id: 'matrix', name: '权限边界' },
] as const

type ScopeId = (typeof SCOPES)[number]['id']

interface PageRow {
  id: string
  name: string
}

interface RoleRow {
  id: string
  name: string
}

const toOptions = (list: { id: string; name: string }[]) => list.map((item) => ({ label: item.name, value: item.id }))

export default function SettingsPermission({
  pages,
  roles,
  onChange,
}: {
  pages: PageRow[]
  roles: RoleRow[]
  onChange?: () => void
}) {
  const [scope, setScope] = useState<ScopeId>('pages')
  const [pageId, setPageId] = useState(pages[0]?.id ?? '')
  const [access, setAccess] = useState<PageAccess>(() => seedPageAccess(pages.map((page) => page.id)))
  const [defaultSubmit, setDefaultSubmit] = useState(false)
  const [defaultViewOwn, setDefaultViewOwn] = useState(false)
  const [groups, setGroups] = useState<UserGroup[]>(USER_GROUPS)
  const [tenant, setTenant] = useState<string>(TENANTS[0].id)
  const [roleGroups, setRoleGroups] = useState<Record<string, string[]>>({
    'role-hrbp': ['group-hr'],
    'role-manager': ['group-leader'],
    'role-staff': [],
  })
  const [roleMembers, setRoleMembers] = useState<Record<string, string[]>>({ 'role-staff': ['u-han'] })
  const [grants, setGrants] = useState<Record<string, ReleaseCapabilityId[]>>({ 'u-lin': ['test', 'request'] })
  const [previewAllowed, setPreviewAllowed] = useState(true)
  const [admins, setAdmins] = useState<string[]>(['u-lin'])

  const businessRoles = useMemo(() => roles.filter((role) => role.id !== 'app-admin'), [roles])
  const currentPage = pages.find((page) => page.id === pageId)

  const save = (text: string) => {
    onChange?.()
    message.success(text)
  }

  const pageColumns: DataColumn<RoleRow>[] = [
    { key: 'name', title: '应用角色', width: 160 },
    ...PAGE_ACTIONS.map((action) => ({
      key: action.id,
      title: action.name,
      width: 120,
      kind: 'check' as const,
      ellipsis: false,
      render: (row: RoleRow) => (
        <Checkbox
          ariaLabel={`${row.name} ${action.name}`}
          checked={(access.grants[`${pageId}|${row.id}`] ?? []).includes(action.id)}
          onChange={() => {
            const key = `${pageId}|${row.id}`
            const list = access.grants[key] ?? []
            const next: PageActionId[] = list.includes(action.id)
              ? list.filter((item) => item !== action.id)
              : [...list, action.id]
            setAccess({ ...access, grants: { ...access.grants, [key]: next } })
            onChange?.()
          }}
        />
      ),
    })),
  ]

  const groupColumns: DataColumn<UserGroup>[] = [
    { key: 'name', title: '用户组' },
    { key: 'members', title: '成员', width: 100, kind: 'stat', render: (row) => `${row.members.length} 人` },
    { key: 'enabled', title: '状态', width: 100, render: (row) => (row.enabled ? '启用' : '已停用') },
    {
      key: 'actions',
      title: '操作',
      width: 100,
      ellipsis: false,
      render: (row) => (
        <Button
          type="button"
          variant="text"
          size="small"
          tone="danger"
          onClick={() => {
            setGroups(groups.filter((item) => item.id !== row.id))
            onChange?.()
          }}
        >
          删除
        </Button>
      ),
    },
  ]

  const bindingColumns: DataColumn<RoleRow>[] = [
    { key: 'name', title: '应用角色', width: 140 },
    {
      key: 'groups',
      title: '引用用户组',
      ellipsis: false,
      render: (row) => (
        <CheckboxGroup
          direction="horizontal"
          options={groups.map((group) => ({
            label: group.enabled ? group.name : `${group.name}（已停用）`,
            value: group.id,
            disabled: !group.enabled,
          }))}
          value={roleGroups[row.id] ?? []}
          onChange={(next) => {
            setRoleGroups({ ...roleGroups, [row.id]: next })
            onChange?.()
          }}
        />
      ),
    },
    {
      key: 'members',
      title: '直接授予成员',
      ellipsis: false,
      render: (row) => (
        <CheckboxGroup
          direction="horizontal"
          options={toOptions(APP_MEMBERS)}
          value={roleMembers[row.id] ?? []}
          onChange={(next) => {
            setRoleMembers({ ...roleMembers, [row.id]: next })
            onChange?.()
          }}
        />
      ),
    },
  ]

  const releaseColumns: DataColumn<(typeof APP_MEMBERS)[number]>[] = [
    { key: 'name', title: '成员', width: 180, render: (row) => `${row.name} · ${row.title}` },
    ...RELEASE_CAPABILITIES.map((capability) => ({
      key: capability.id,
      title: capability.name,
      width: 110,
      kind: 'check' as const,
      ellipsis: false,
      render: (row: (typeof APP_MEMBERS)[number]) => (
        <Checkbox
          ariaLabel={`${row.name} ${capability.name}`}
          checked={(grants[row.id] ?? []).includes(capability.id)}
          onChange={() => {
            const list = grants[row.id] ?? []
            setGrants({
              ...grants,
              [row.id]: list.includes(capability.id)
                ? list.filter((item) => item !== capability.id)
                : [...list, capability.id],
            })
            onChange?.()
          }}
        />
      ),
    })),
  ]

  const matrixColumns: DataColumn<(typeof PERMISSION_MATRIX)[number]>[] = [
    { key: 'action', title: '操作', width: 220, ellipsis: false },
    {
      key: 'system',
      title: '系统管理员',
      width: 220,
      ellipsis: false,
      render: (row) =>
        row.merged ? <span className="st-perm-rule">{`${row.system}（三类身份一致）`}</span> : row.system,
    },
    {
      key: 'admin',
      title: '应用管理员',
      width: 200,
      ellipsis: false,
      render: (row) => (row.merged ? '' : <span className="st-perm-rule">{row.admin}</span>),
    },
    {
      key: 'role',
      title: '应用内角色',
      ellipsis: false,
      render: (row) => (row.merged ? '' : <span className="st-perm-rule">{row.role}</span>),
    },
  ]

  return (
    <div className="st-settings-stack">
      <Tabs
        ariaLabel="权限配置范围"
        variant="segment"
        items={SCOPES.map((item) => ({ key: item.id, label: item.name }))}
        value={scope}
        onChange={(next) => setScope(next as ScopeId)}
      />

      {scope === 'pages' && (
        <div className="st-dictionary">
          <div className="st-dictionary-list">
            {pages.map((page) => (
              <Button
                key={page.id}
                type="button"
                variant="text"
                className={`st-dictionary-item${page.id === pageId ? ' is-active' : ''}`}
                onClick={() => setPageId(page.id)}
              >
                {page.name}
              </Button>
            ))}
            {pages.length === 0 && (
              <Empty title="还没有业务页面" description="先在页面管理中创建表单、流程或大屏页面。" />
            )}
          </div>
          <div className="st-settings-detail">
            {currentPage ? (
              <>
                <header className="st-portal-head">
                  <div>
                    <h3>{currentPage.name}</h3>
                    <p>进入后能看哪些字段、能做哪些动作由这里决定</p>
                  </div>
                  <Button type="button" variant="primary" onClick={() => save('页面权限已保存到应用草稿。')}>
                    保存页面权限
                  </Button>
                </header>
                <label className="st-field st-field-narrow">
                  <span className="st-field-label">数据范围</span>
                  <Select
                    value={access.scopes[currentPage.id] ?? DATA_SCOPES[0]}
                    onChange={(nextValue) => {
                      setAccess({ ...access, scopes: { ...access.scopes, [currentPage.id]: nextValue } })
                      onChange?.()
                    }}
                    options={DATA_SCOPES.map((item) => ({ label: item, value: item }))}
                    ariaLabel="数据范围"
                  />
                </label>
                <DataTable
                  columns={pageColumns}
                  rows={businessRoles}
                  rowKey={(row) => row.id}
                  pageSize={20}
                  stickyFirst={false}
                />
                <p className="st-dialog-note">
                  页面权限组与流程节点共同约束字段与动作；流程办理人还需节点启用对应操作，两者取交集。
                </p>
              </>
            ) : (
              <Empty title="先创建应用页面" description="没有业务页面时无需配置页面权限。" />
            )}
          </div>
        </div>
      )}

      {scope === 'defaults' && (
        <>
          <header className="st-portal-head">
            <div>
              <h3>新页面默认权限</h3>
              <p>明确选择后，后续新建的表单页面、流程页面将生成独立权限组</p>
            </div>
            <div className="st-head-actions">
              <Button
                type="button"
                variant="tertiary"
                onClick={() => {
                  setDefaultSubmit(false)
                  setDefaultViewOwn(false)
                }}
              >
                取消修改
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => save('新页面默认权限已更新到草稿；已有页面保持原授权。')}
              >
                保存模板到草稿
              </Button>
            </div>
          </header>
          <div className="st-portal-card st-settings-card">
            <Checkbox
              label="全部企业成员可提交"
              checked={defaultSubmit}
              onChange={(next) => {
                setDefaultSubmit(next)
                onChange?.()
              }}
            />
            <p className="st-dialog-note">仅授予提交，字段继承表单状态；不授予他人记录的查看和修改权。</p>
            <Checkbox
              label="成员查看本人提交数据"
              checked={defaultViewOwn}
              onChange={(next) => {
                setDefaultViewOwn(next)
                onChange?.()
              }}
            />
            <p className="st-dialog-note">仅授予查看本人提交记录，不包含编辑、删除、导出或打印。</p>
            <p className="st-dialog-note">
              适用于空白、标准表结构、Excel 和已有权限来源的共享模型新页；共享模型仍受来源页约束。
              首次使用无权限来源的模型须逐页授权。大屏、页面转换和带有明确权限组的复制页面不套用此模板。
              旧页面及已发布版本保持原授权。
            </p>
          </div>
        </>
      )}

      {scope === 'groups' && (
        <>
          <header className="st-portal-head">
            <div>
              <h3>用户组</h3>
              <p>用户组引用企业成员；应用角色再引用用户组，成员变动只改一处</p>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                const index = groups.length + 1
                setGroups([...groups, { id: `group-new-${index}`, name: `新建用户组 ${index}`, enabled: true, members: [] }])
                onChange?.()
              }}
            >
              <Icon name="plus" size={14} />
              新建用户组
            </Button>
          </header>
          <DataTable
            columns={groupColumns}
            rows={groups}
            rowKey={(row) => row.id}
            pageSize={20}
            stickyFirst={false}
            empty={<Empty title="还没有用户组" description="新建用户组后可在企业角色绑定中引用。" />}
          />
          <p className="st-dialog-note">停用的用户组不参与角色解析；删除用户组会同时解除全部引用。</p>
        </>
      )}

      {scope === 'bindings' && (
        <>
          <header className="st-portal-head">
            <div>
              <h3>企业角色绑定</h3>
              <p>应用角色 = 引用的用户组解析结果 ∪ 直接授予成员，取并集</p>
            </div>
            <Button type="button" variant="primary" onClick={() => save('用户组与直授配置已保存。')}>
              保存用户组与直授配置
            </Button>
          </header>
          <label className="st-field st-field-narrow">
            <span className="st-field-label">企业</span>
            <Select
              value={tenant}
              onChange={setTenant}
              options={TENANTS.map((item) => ({ label: item.name, value: item.id }))}
              ariaLabel="绑定企业"
            />
          </label>
          <DataTable
            columns={bindingColumns}
            rows={businessRoles}
            rowKey={(row) => row.id}
            pageSize={20}
            stickyFirst={false}
            minWidth={760}
          />
          <p className="st-dialog-note">
            角色只决定「能否进入本应用」；进入后能看哪些页面与字段由页面权限决定。撤销角色后下次读取或提交立即复核；
            已进入流程的在办任务按任务接收人独立鉴权，仍可办结。
          </p>
        </>
      )}

      {scope === 'release' && (
        <>
          <header className="st-portal-head">
            <div>
              <h3>发布能力授权</h3>
              <p>设计权和发布权分别授予；创建者与旧管理员不会自动取得发布权</p>
            </div>
            <Button type="button" variant="primary" onClick={() => save('发布授权已保存。')}>
              保存发布授权
            </Button>
          </header>
          <label className="st-field st-field-narrow">
            <span className="st-field-label">目标企业</span>
            <Select
              value={tenant}
              onChange={setTenant}
              options={TENANTS.map((item) => ({ label: item.name, value: item.id }))}
              ariaLabel="目标企业"
            />
          </label>
          <DataTable
            columns={releaseColumns}
            rows={APP_MEMBERS}
            rowKey={(row) => row.id}
            pageSize={20}
            stickyFirst={false}
            minWidth={720}
          />
          <p className="st-dialog-note">
            测试部署权包含登记同候选测试结论。申请人不能自批，批准人与执行人须为不同成员。
            发布授权不产生企业业务访问权；撤权不撤销历史部署或批准，后续操作重新核权。
          </p>
        </>
      )}

      {scope === 'management' && (
        <>
          <header className="st-portal-head">
            <div>
              <h3>应用管理权限</h3>
              <p>以下权限只作用于本应用管理员；系统管理员也需具备本应用的管理资格</p>
            </div>
            <Button type="button" variant="primary" onClick={() => save('应用管理权限已保存并生效。')}>
              保存应用管理权限
            </Button>
          </header>
          <div className="st-portal-card st-settings-card">
            <Checkbox
              label="门户只读预览"
              checked={previewAllowed}
              onChange={(next) => {
                setPreviewAllowed(next)
                onChange?.()
              }}
            />
            <p className="st-dialog-note">
              允许本应用管理员在新标签页查看已保存设计或固定版本的门户、页面和示例记录。
              此权限不授予企业业务数据访问、流程办理或发布能力。
            </p>
            <p className="st-dialog-note">
              保存立即生效，无需发布。取消后，已打开的预览在下一次读取或操作时拒绝访问；已发布版本同样使用当前授权。
            </p>
          </div>
        </>
      )}

      {scope === 'admins' && (
        <>
          <header className="st-portal-head">
            <div>
              <h3>应用管理员</h3>
              <p>负责设计草稿和本应用授权；发布四项能力须分别授予，也不因此获得业务数据权限</p>
            </div>
            <Button type="button" variant="primary" onClick={() => save('管理员指派已保存。')}>
              保存管理员指派
            </Button>
          </header>
          <div className="st-portal-card st-settings-card">
            <CheckboxGroup
              direction="horizontal"
              options={toOptions(APP_MEMBERS)}
              value={admins}
              onChange={(next) => {
                setAdmins(next)
                onChange?.()
              }}
            />
            <p className="st-dialog-note">
              管理员不能直接更改已发布配置；管理权与应用内角色分别授予，后续读取或提交重新核验。
            </p>
          </div>
        </>
      )}

      {scope === 'matrix' && (
        <>
          <header className="st-portal-head">
            <div>
              <h3>权限边界</h3>
              <p>固定规则，不随配置变化；管理身份不会自动带来业务数据与发布能力</p>
            </div>
          </header>
          <DataTable
            columns={matrixColumns}
            rows={PERMISSION_MATRIX}
            rowKey={(row) => row.action}
            pageSize={20}
            stickyFirst={false}
            minWidth={760}
          />
        </>
      )}
    </div>
  )
}
