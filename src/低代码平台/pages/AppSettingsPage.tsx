import { useEffect, useMemo, useState } from 'react'
import { Button, buttonClass } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import { useNavigate } from 'react-router-dom'
import { useLowCode } from '../context'
import { MARKET_CATEGORIES, STAFF, uid } from '../data'
import Icon from '../icons'
import type { AppComponentRef, AppDictionary, AppLocaleEntry, AppRole, LcApp } from '../types'
import { Modal, StatusTag, Switch } from '../ui'

type SettingsSection = 'basic' | 'international' | 'components' | 'roles' | 'dictionaries' | 'permissions' | 'danger'

const APP_CATEGORIES = MARKET_CATEGORIES.filter((item) => item !== '全部')

const SETTINGS_SECTIONS: Array<{ id: SettingsSection; label: string }> = [
  { id: 'basic', label: '基本信息' },
  { id: 'international', label: '国际化' },
  { id: 'components', label: '组件' },
  { id: 'roles', label: '角色' },
  { id: 'dictionaries', label: '数据字典' },
  { id: 'permissions', label: '权限' },
  { id: 'danger', label: '危险操作' },
]

const FUNCTION_GROUPS: Array<{ name: string; items: Array<[string, string]> }> = [
  { name: '设计与配置', items: [['design.page', '页面设计'], ['design.form', '表单配置'], ['design.flow', '流程设计'], ['design.model', '数据模型'], ['design.api', 'API 管理'], ['design.portal', '门户管理']] },
  { name: '运行与办理', items: [['run.entry', '进入应用'], ['run.submit', '提交表单'], ['run.approve', '流程审批'], ['run.export', '导出数据']] },
  { name: '治理', items: [['gov.release', '发布与回滚'], ['gov.member', '成员与角色绑定'], ['gov.instance', '企业实例管理']] },
]

const DEFAULT_COMPONENTS: AppComponentRef[] = [
  { id: 'material-upload', name: '材料上传组件', version: '1.2.0', enabled: true, description: '支持多文件、压缩与格式校验的业务附件上传。' },
  { id: 'approval-flow', name: '审批流组件', version: '2.0.1', enabled: true, description: '按流程定义渲染审批节点、待办与抄送。' },
  { id: 'e-sign', name: '电子签章组件', version: '1.0.4', enabled: false, description: '对接企业签章服务，需企业开通后启用。' },
]

const DEFAULT_LOCALES: AppLocaleEntry[] = [
  { key: 'app.title', zh: '应用标题', en: 'Application Title' },
  { key: 'common.submit', zh: '提交', en: 'Submit' },
]

function roleUsage(app: LcApp, role: AppRole): string[] {
  const uses = new Set<string>()
  app.pages.forEach((page) => {
    page.flow.nodes.forEach((node) => { if (node.role === role.name) uses.add(`流程「${page.name} / ${node.name}」`) })
    page.settings.accessGroups?.forEach((group) => {
      if (group.roles.includes(role.name)) uses.add(`页面权限组「${page.name} / ${group.name}」`)
    })
  })
  if (app.portal.roles.includes(role.name)) uses.add('门户访问范围')
  return [...uses]
}

export default function AppSettingsTab({ app }: { app: LcApp }) {
  const { updateApp, operator, removeApp } = useLowCode()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [section, setSection] = useState<SettingsSection>('basic')
  const [name, setName] = useState(app.settings.basic.name || app.name)
  const [description, setDescription] = useState(app.settings.basic.description || app.description)
  const [logo, setLogo] = useState(app.settings.basic.logo || '')
  const [target, setTarget] = useState<'new' | 'current'>(app.settings.basic.target)
  const [breadcrumbs, setBreadcrumbs] = useState(app.settings.basic.breadcrumbs)
  const [logging, setLogging] = useState(app.settings.basic.logging)
  const [analytics, setAnalytics] = useState(app.settings.basic.analytics)
  const [owner, setOwner] = useState(app.owner)
  const [category, setCategory] = useState(app.category)
  const [locales, setLocales] = useState<AppLocaleEntry[]>(app.settings.locales?.length ? app.settings.locales : DEFAULT_LOCALES)
  const [components, setComponents] = useState<AppComponentRef[]>(app.settings.components?.length ? app.settings.components : DEFAULT_COMPONENTS)
  const [roleDraft, setRoleDraft] = useState<AppRole | null>(null)
  const [roleError, setRoleError] = useState('')
  const [roleUsageTarget, setRoleUsageTarget] = useState<AppRole | null>(null)
  const [dictionaryDraft, setDictionaryDraft] = useState<AppDictionary | null>(null)
  const [dictionaryError, setDictionaryError] = useState('')
  const [selectedDictionary, setSelectedDictionary] = useState(app.settings.dictionaries[0]?.id ?? '')
  const [permissionRole, setPermissionRole] = useState(app.settings.roles[0]?.id ?? '')
  const [deleteOpen, setDeleteOpen] = useState(false)

  useEffect(() => {
    setLocales(app.settings.locales?.length ? app.settings.locales : DEFAULT_LOCALES)
    setComponents(app.settings.components?.length ? app.settings.components : DEFAULT_COMPONENTS)
  }, [app.id, app.settings.components, app.settings.locales])

  const roles = app.settings.roles
  const selectedRole = roles.find((role) => role.id === permissionRole) ?? roles[0]
  const functional = app.settings.permissions.functional[selectedRole?.id ?? ''] ?? []
  const currentDictionary = app.settings.dictionaries.find((item) => item.id === selectedDictionary) ?? app.settings.dictionaries[0]
  const resources = useMemo(() => [
    ...app.pages.map((page) => ({ key: `pages:${page.id}`, kind: '页面', name: page.name })),
    ...app.models.map((model) => ({ key: `models:${model.id}`, kind: '数据模型', name: model.name })),
    ...app.apis.map((api) => ({ key: `apis:${api.id}`, kind: 'API', name: api.name })),
    ...roles.map((role) => ({ key: `roles:${role.id}`, kind: '角色', name: role.name })),
  ], [app.apis, app.models, app.pages, roles])

  const saveBasic = () => {
    if (!name.trim()) {
      showToast('应用名称不能为空', 'error')
      return
    }
    updateApp(app.id, (current) => ({
      ...current,
      name: name.trim(),
      description: description.trim(),
      category,
      owner,
      updated: new Date().toISOString().slice(0, 10),
      settings: {
        ...current.settings,
        basic: {
          name: name.trim(),
          description: description.trim(),
          logo,
          target,
          breadcrumbs,
          logging,
          analytics,
        },
      },
    }))
    showToast('应用基本信息已保存')
  }

  const uploadLogo = (file: File | null) => {
    if (!file) return
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      showToast('仅支持 PNG / JPEG / WebP 图片', 'error')
      return
    }
    if (file.size > 512 * 1024) {
      showToast('图片需小于 512KB', 'error')
      return
    }
    const reader = new FileReader()
    reader.onload = () => setLogo(String(reader.result || ''))
    reader.readAsDataURL(file)
  }

  const saveLocales = () => {
    const keys = locales.map((item) => item.key.trim())
    if (keys.some((key) => !key)) {
      showToast('文案标识不能为空', 'error')
      return
    }
    if (new Set(keys).size !== keys.length) {
      showToast('文案标识不能重复', 'error')
      return
    }
    updateApp(app.id, (current) => ({
      ...current,
      settings: { ...current.settings, locales: locales.map((item) => ({ ...item, key: item.key.trim() })) },
    }))
    showToast('国际化文案已保存')
  }

  const toggleComponent = (component: AppComponentRef) => {
    if (component.id === 'material-upload' && component.enabled) {
      showToast('材料上传组件仍被入职申请使用，不能停用。', 'error')
      return
    }
    const next = components.map((item) => (item.id === component.id ? { ...item, enabled: !item.enabled } : item))
    setComponents(next)
    updateApp(app.id, (current) => ({ ...current, settings: { ...current.settings, components: next } }))
    showToast(component.enabled ? '组件已停用' : '组件已启用')
  }

  const openRole = (role?: AppRole) => {
    setRoleError('')
    setRoleDraft(role ? { ...role } : { id: '', name: '', description: '', kind: '业务角色' })
  }

  const saveRole = () => {
    if (!roleDraft) return
    const nextName = roleDraft.name.trim()
    if (!nextName) {
      setRoleError('请填写角色名称。')
      return
    }
    if (roles.some((role) => role.name === nextName && role.id !== roleDraft.id)) {
      setRoleError('角色名称已存在。')
      return
    }
    if (roleDraft.id) {
      const previous = roles.find((role) => role.id === roleDraft.id)
      if (!previous) {
        setRoleError('角色已不存在，请关闭后重试。')
        return
      }
      const oldName = previous.name
      updateApp(app.id, (current) => ({
        ...current,
        settings: {
          ...current.settings,
          roles: current.settings.roles.map((role) => role.id === roleDraft.id ? { ...roleDraft, name: nextName } : role),
        },
        pages: current.pages.map((page) => ({
          ...page,
          flow: {
            ...page.flow,
            nodes: page.flow.nodes.map((node) => node.role === oldName ? { ...node, role: nextName } : node),
          },
          settings: {
            ...page.settings,
            accessGroups: (page.settings.accessGroups ?? []).map((group) => ({
              ...group,
              roles: group.roles.map((role) => role === oldName ? nextName : role),
            })),
          },
        })),
      }))
      setRoleDraft(null)
      setRoleError('')
      showToast('应用角色已保存；草稿中的同名角色引用已同步')
      return
    }
    const created: AppRole = { ...roleDraft, id: uid('role'), name: nextName }
    updateApp(app.id, (current) => ({
      ...current,
      settings: {
        ...current.settings,
        roles: [...current.settings.roles, created],
        permissions: {
          ...current.settings.permissions,
          functional: { ...current.settings.permissions.functional, [created.id]: [] },
        },
      },
    }))
    setRoleDraft(null)
    setPermissionRole(created.id)
    showToast('应用角色已创建')
  }

  const removeRole = (role: AppRole) => {
    if (role.id === 'app-admin') {
      showToast('应用管理员为内置管理角色，不能删除。', 'error')
      return
    }
    const uses = roleUsage(app, role)
    if (uses.length) {
      showToast(`角色仍被引用：${uses.join('、')}`, 'error')
      return
    }
    updateApp(app.id, (current) => ({
      ...current,
      settings: {
        ...current.settings,
        roles: current.settings.roles.filter((item) => item.id !== role.id),
        permissions: {
          ...current.settings.permissions,
          functional: Object.fromEntries(Object.entries(current.settings.permissions.functional).filter(([id]) => id !== role.id)),
        },
      },
    }))
    showToast('角色已删除')
  }

  const openDictionary = (dictionary?: AppDictionary) => {
    setDictionaryError('')
    setDictionaryDraft(dictionary
      ? JSON.parse(JSON.stringify(dictionary))
      : { id: '', name: '', code: '', items: [{ value: '', label: '', enabled: true }] })
  }

  const patchDictionaryItem = (index: number, patch: Partial<AppDictionary['items'][number]>) => {
    if (!dictionaryDraft) return
    setDictionaryDraft({
      ...dictionaryDraft,
      items: dictionaryDraft.items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    })
  }

  const saveDictionary = () => {
    if (!dictionaryDraft) return
    const nextName = dictionaryDraft.name.trim()
    const nextCode = dictionaryDraft.code.trim()
    if (!nextName || !nextCode) {
      setDictionaryError('请填写字典名称与标识。')
      return
    }
    if (!/^[a-z][a-z0-9_]*$/.test(nextCode)) {
      setDictionaryError('字典标识以小写字母开头，只含小写字母、数字与下划线。')
      return
    }
    if (app.settings.dictionaries.some((item) => item.id !== dictionaryDraft.id && item.code === nextCode)) {
      setDictionaryError('字典标识已存在。')
      return
    }
    if (dictionaryDraft.items.some((item) => !item.value.trim() || !item.label.trim())) {
      setDictionaryError('字典项的值与显示名称不能为空。')
      return
    }
    const saved: AppDictionary = { ...dictionaryDraft, id: dictionaryDraft.id || uid('dict'), name: nextName, code: nextCode }
    updateApp(app.id, (current) => ({
      ...current,
      settings: {
        ...current.settings,
        dictionaries: current.settings.dictionaries.some((item) => item.id === saved.id)
          ? current.settings.dictionaries.map((item) => (item.id === saved.id ? saved : item))
          : [...current.settings.dictionaries, saved],
      },
    }))
    setDictionaryDraft(null)
    setSelectedDictionary(saved.id)
    showToast('数据字典已保存')
  }

  const toggleFunctional = (key: string, checked: boolean) => {
    if (!selectedRole || selectedRole.id === 'app-admin') return
    updateApp(app.id, (current) => {
      const list = current.settings.permissions.functional[selectedRole.id] ?? []
      const next = checked ? [...list, key] : list.filter((item) => item !== key)
      return {
        ...current,
        settings: {
          ...current.settings,
          permissions: {
            ...current.settings.permissions,
            functional: { ...current.settings.permissions.functional, [selectedRole.id]: next },
          },
        },
      }
    })
  }

  const resourcePermission = (key: string) => app.settings.permissions.resources[key]
    ?? { read: [], write: [], delete: [] }

  const toggleResource = (key: string, action: 'read' | 'write' | 'delete', checked: boolean) => {
    if (!selectedRole || selectedRole.id === 'app-admin') return
    updateApp(app.id, (current) => {
      const permission = current.settings.permissions.resources[key] ?? { read: [], write: [], delete: [] }
      const list = permission[action]
      return {
        ...current,
        settings: {
          ...current.settings,
          permissions: {
            ...current.settings.permissions,
            resources: {
              ...current.settings.permissions.resources,
              [key]: {
                ...permission,
                [action]: checked ? [...list, selectedRole.id] : list.filter((id) => id !== selectedRole.id),
              },
            },
          },
        },
      }
    })
  }

  return (
    <div className="lc-set-shell">
      <aside className="lc-set-nav">
        {SETTINGS_SECTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`lc-set-nav-item${section === item.id ? ' is-active' : ''}${item.id === 'danger' ? ' is-danger' : ''}`}
            onClick={() => setSection(item.id)}
          >
            {item.label}
          </button>
        ))}
      </aside>

      <main className="lc-set-main">
        {section === 'basic' && (
          <>
            <header className="lc-set-head">
              <div>
                <h2>基本信息</h2>
                <p>设置应用身份与默认打开方式</p>
              </div>
              <Button type="button" variant="primary" onClick={saveBasic}>保存</Button>
            </header>

            <div className="lc-set-card">
              <div className="lc-set-fields">
                <label className="lc-set-field is-full">
                  <span className="lc-set-label">应用名称<i className="lc-required">*</i></span>
                  <label className="inp"><input value={name} maxLength={60} onChange={(event) => setName(event.target.value)} aria-label="应用名称" /></label>
                </label>

                <div className="lc-set-field is-full">
                  <span className="lc-set-label">应用 Logo</span>
                  <div className="lc-set-logo-row">
                    <span className="lc-set-logo">{logo ? <img src={logo} alt="应用 Logo" /> : name.trim().slice(0, 1) || '应'}</span>
                    <label className={buttonClass({ variant: 'secondary', size: 'small', className: 'lc-set-upload' })}>
                      上传图片
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        aria-label="上传应用 Logo"
                        onChange={(event) => uploadLogo(event.target.files?.[0] ?? null)}
                      />
                    </label>
                    {logo && <Button type="button" variant="text" onClick={() => setLogo('')}>移除</Button>}
                  </div>
                </div>

                <label className="lc-set-field is-full">
                  <span className="lc-set-label">应用描述</span>
                  <textarea className="mdl-textarea" rows={3} maxLength={300} value={description} onChange={(event) => setDescription(event.target.value)} aria-label="应用描述" />
                </label>

                <div className="lc-set-field is-full">
                  <span className="lc-set-label">应用打开在</span>
                  <Select
                    ariaLabel="应用打开在"
                    value={target}
                    options={[{ label: '新窗口', value: 'new' }, { label: '当前窗口', value: 'current' }]}
                    onChange={(value) => setTarget(value as 'new' | 'current')}
                  />
                </div>
              </div>

              <div className="lc-set-rows">
                <div className="lc-set-row">
                  <div><strong>面包屑导航</strong><small>显示当前业务页面所在层级</small></div>
                  <Switch checked={breadcrumbs} onChange={setBreadcrumbs} label="面包屑导航" />
                </div>
                <div className="lc-set-row">
                  <div><strong>应用日志</strong><small>记录应用运行与操作事件</small></div>
                  <Switch checked={logging} onChange={setLogging} label="应用日志" />
                </div>
                <div className="lc-set-row">
                  <div><strong>访问分析</strong><small>启用应用访问埋点</small></div>
                  <Switch checked={analytics} onChange={setAnalytics} label="访问分析" />
                </div>
              </div>
            </div>

            <div className="lc-set-head is-sub">
              <div>
                <h3>应用归属</h3>
                <p>负责人、业务分类与应用管理员只影响本工作空间内的协作</p>
              </div>
            </div>
            <div className="lc-set-card">
              <div className="lc-set-fields is-two">
                <div className="lc-set-field">
                  <span className="lc-set-label">应用负责人</span>
                  <Select ariaLabel="应用负责人" value={owner} options={STAFF.map((user) => ({ label: `${user.name} · ${user.title}`, value: user.name }))} onChange={(value) => setOwner(String(value))} />
                </div>
                <div className="lc-set-field">
                  <span className="lc-set-label">业务分类</span>
                  <Select ariaLabel="业务分类" value={category} options={APP_CATEGORIES.map((item) => ({ label: item, value: item }))} onChange={(value) => setCategory(String(value))} />
                </div>
                <div className="lc-set-field is-full">
                  <span className="lc-set-label">应用状态</span>
                  <div className="lc-inline-status">
                    <StatusTag status={app.status} />
                    <small className="ds-table-muted">状态由正式发布与回滚控制</small>
                  </div>
                </div>
                <div className="lc-set-field is-full">
                  <span className="lc-set-label">应用管理员</span>
                  <div className="lc-chip-list">
                    {app.governance.admins.map((id) => {
                      const user = STAFF.find((item) => item.id === id)
                      return <span className="lc-chip" key={id}>{user?.name ?? id}<em>{user?.title ?? '成员'}</em></span>
                    })}
                  </div>
                  {!operator.system && <div className="lc-prop-tip"><Icon name="info" size={14} />当前账号不是系统管理员，不能修改应用管理员。</div>}
                </div>
              </div>
            </div>
          </>
        )}

        {section === 'international' && (
          <>
            <header className="lc-set-head">
              <div>
                <h2>国际化</h2>
                <p>同一个文案标识供页面与组件引用</p>
              </div>
              <div className="lc-set-head-actions">
                <Button type="button" variant="secondary" onClick={() => setLocales([...locales, { key: '', zh: '', en: '' }])}>添加文案</Button>
                <Button type="button" variant="primary" onClick={saveLocales}>保存文案</Button>
              </div>
            </header>
            <div className="lc-set-table">
              <table className="ds-table">
                <thead><tr><th>文案标识</th><th>简体中文</th><th>English</th><th className="is-right">操作</th></tr></thead>
                <tbody>
                  {locales.length === 0 && <tr><td colSpan={4} className="ds-table-muted">暂无文案，点击「添加文案」开始配置。</td></tr>}
                  {locales.map((row, index) => (
                    <tr key={index}>
                      <td><label className="inp is-sm"><input value={row.key} aria-label={`文案标识${index + 1}`} onChange={(event) => setLocales(locales.map((item, itemIndex) => itemIndex === index ? { ...item, key: event.target.value } : item))} /></label></td>
                      <td><label className="inp is-sm"><input value={row.zh} aria-label={`简体中文${index + 1}`} onChange={(event) => setLocales(locales.map((item, itemIndex) => itemIndex === index ? { ...item, zh: event.target.value } : item))} /></label></td>
                      <td><label className="inp is-sm"><input value={row.en} aria-label={`English${index + 1}`} onChange={(event) => setLocales(locales.map((item, itemIndex) => itemIndex === index ? { ...item, en: event.target.value } : item))} /></label></td>
                      <td className="is-right"><Button type="button" variant="text" onClick={() => setLocales(locales.filter((_, itemIndex) => itemIndex !== index))}>移除</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {section === 'components' && (
          <>
            <header className="lc-set-head">
              <div>
                <h2>组件</h2>
                <p>应用可引用的业务组件与固定版本</p>
              </div>
              <span className="lc-set-pill">{components.length} 个组件</span>
            </header>
            <div className="lc-set-comp-grid">
              {components.map((component) => (
                <article className="lc-set-comp-card" key={component.id}>
                  <span className="lc-set-comp-icon"><Icon name="layers" size={16} /></span>
                  <h4>{component.name}</h4>
                  <div className="lc-set-comp-tags">
                    <span className="tag is-light">v{component.version}</span>
                    <span className={`tag is-light ${component.enabled ? 'is-green' : ''}`}>{component.enabled ? '已启用' : '已停用'}</span>
                  </div>
                  <p>{component.description}</p>
                  <div className="lc-set-comp-actions">
                    <Button type="button" variant="text" onClick={() => showToast(`${component.name} v${component.version}：${component.description}`)}>查看详情</Button>
                    <Button type="button" variant="text" onClick={() => toggleComponent(component)}>{component.enabled ? '停用' : '启用'}</Button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {section === 'roles' && (
          <>
            <header className="lc-set-head">
              <div>
                <h2>角色</h2>
                <p>定义应用角色，企业安装时再绑定实际人员</p>
              </div>
              <Button type="button" variant="primary" onClick={() => openRole()}><Icon name="plus" size={14} />新建角色</Button>
            </header>
            <div className="lc-set-table">
              <table className="ds-table">
                <thead><tr><th>角色名称</th><th>类型</th><th>角色说明</th><th className="is-right">操作</th></tr></thead>
                <tbody>
                  {roles.map((role) => (
                    <tr key={role.id}>
                      <td className="ds-table-strong">{role.name}</td>
                      <td><span className="tag is-light is-blue">{role.kind}</span></td>
                      <td className="ds-table-muted">{role.description || '—'}</td>
                      <td className="is-right">
                        <div className="ds-table-actions">
                          <Button type="button" variant="text" onClick={() => openRole(role)}>编辑</Button>
                          <Button type="button" variant="text" onClick={() => { setPermissionRole(role.id); setSection('permissions') }}>权限</Button>
                          <Button type="button" variant="text" onClick={() => setRoleUsageTarget(role)}>使用情况</Button>
                          <Button type="button" variant="text" tone="danger" disabled={role.id === 'app-admin'} onClick={() => removeRole(role)}>删除</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {section === 'dictionaries' && (
          <>
            <header className="lc-set-head">
              <div>
                <h2>数据字典</h2>
                <p>页面字段与流程条件使用同一组受控值</p>
              </div>
              <Button type="button" variant="primary" onClick={() => openDictionary()}><Icon name="plus" size={14} />新建字典</Button>
            </header>
            <div className="lc-set-dict">
              <div className="lc-set-dict-list">
                {app.settings.dictionaries.length === 0 && <p className="lc-set-empty">暂无数据字典</p>}
                {app.settings.dictionaries.map((dictionary) => (
                  <button
                    key={dictionary.id}
                    type="button"
                    className={`lc-set-dict-item${currentDictionary?.id === dictionary.id ? ' is-active' : ''}`}
                    onClick={() => setSelectedDictionary(dictionary.id)}
                  >
                    <span>{dictionary.name}</span>
                    <small>{dictionary.items.length}</small>
                  </button>
                ))}
              </div>
              <div className="lc-set-dict-main">
                {currentDictionary ? (
                  <>
                    <div className="lc-set-head is-inline">
                      <div>
                        <h3>{currentDictionary.name}</h3>
                        <p>{currentDictionary.code}</p>
                      </div>
                      <Button type="button" variant="secondary" size="small" onClick={() => openDictionary(currentDictionary)}>编辑字典</Button>
                    </div>
                    <div className="lc-set-table">
                      <table className="ds-table is-mini">
                        <thead><tr><th>显示名称</th><th>字典值</th><th>状态</th></tr></thead>
                        <tbody>
                          {currentDictionary.items.map((item) => (
                            <tr key={item.value}>
                              <td>{item.label}</td>
                              <td className="ds-table-muted">{item.value}</td>
                              <td><span className={`tag is-light ${item.enabled ? 'is-green' : ''}`}>{item.enabled ? '启用' : '停用'}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <p className="lc-set-empty">选择左侧字典查看字典项，或新建一个字典。</p>
                )}
              </div>
            </div>
          </>
        )}

        {section === 'permissions' && (
          <>
            <header className="lc-set-head">
              <div>
                <h2>权限</h2>
                <p>功能权限决定角色能进入哪些设计能力；资源权限决定页面、模型与接口的查看、编辑和删除范围</p>
              </div>
              <div className="lc-set-role-pick">
                <Select ariaLabel="权限角色" value={selectedRole?.id ?? ''} options={roles.map((role) => ({ label: role.name, value: role.id }))} onChange={(value) => setPermissionRole(String(value))} />
              </div>
            </header>
            {selectedRole?.id === 'app-admin' && <div className="lc-prop-tip"><Icon name="info" size={14} />应用管理员拥有全部功能与资源权限，不能收紧。</div>}
            <div className="lc-permission-groups">
              {FUNCTION_GROUPS.map((group) => (
                <section className="lc-permission-group" key={group.name}>
                  <h4>{group.name}</h4>
                  <div className="ds-check-row">
                    {group.items.map(([key, label]) => (
                      <label className="ds-check-item" key={key}>
                        <input type="checkbox" className="ds-checkbox" checked={functional.includes(key)} disabled={selectedRole?.id === 'app-admin'} onChange={(event) => toggleFunctional(key, event.target.checked)} />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </section>
              ))}
            </div>
            <h4 className="lc-section-title">资源权限</h4>
            <div className="lc-set-table">
              <table className="ds-table is-mini">
                <thead><tr><th>资源</th><th>类型</th><th>查看</th><th>编辑</th><th>删除</th></tr></thead>
                <tbody>
                  {resources.map((resource) => {
                    const permission = resourcePermission(resource.key)
                    return (
                      <tr key={resource.key}>
                        <td className="ds-table-strong">{resource.name}</td>
                        <td className="ds-table-muted">{resource.kind}</td>
                        {(['read', 'write', 'delete'] as const).map((action) => (
                          <td key={action}>
                            <input
                              type="checkbox"
                              className="ds-checkbox"
                              checked={selectedRole?.id === 'app-admin' || (selectedRole ? permission[action].includes(selectedRole.id) : false)}
                              disabled={selectedRole?.id === 'app-admin'}
                              onChange={(event) => toggleResource(resource.key, action, event.target.checked)}
                              aria-label={`${resource.name}${action}`}
                            />
                          </td>
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {section === 'danger' && (
          <>
            <header className="lc-set-head">
              <div>
                <h2>危险操作</h2>
                <p>删除应用会影响企业内正在使用的实例，操作不可撤销</p>
              </div>
            </header>
            <div className="lc-set-card is-danger">
              <div className="lc-set-row">
                <div><strong>删除应用</strong><small>删除应用与全部页面、模型和发布记录；已部署的企业入口将失效。</small></div>
                <Button type="button" variant="secondary" tone="danger" onClick={() => setDeleteOpen(true)}>删除应用</Button>
              </div>
            </div>
          </>
        )}
      </main>

      <Modal
        open={Boolean(roleDraft)}
        title={roleDraft?.id ? '编辑应用角色' : '新建应用角色'}
        description="角色名称会同步到页面权限组、流程节点与门户访问范围。"
        onClose={() => setRoleDraft(null)}
        width="md"
        footer={<><Button type="button" variant="tertiary" onClick={() => setRoleDraft(null)}>取消</Button><Button type="button" variant="primary" onClick={saveRole}>保存角色</Button></>}
      >
        {roleDraft && (
          <div className="lc-set-fields">
            {roleError && <div className="lc-inline-error">{roleError}</div>}
            <label className="lc-set-field is-full">
              <span className="lc-set-label">角色名称<i className="lc-required">*</i></span>
              <label className="inp"><input maxLength={30} value={roleDraft.name} onChange={(event) => setRoleDraft({ ...roleDraft, name: event.target.value })} aria-label="角色名称" /></label>
            </label>
            <div className="lc-set-field is-full">
              <span className="lc-set-label">角色类型</span>
              <Select ariaLabel="角色类型" value={roleDraft.kind} options={[{ label: '业务角色', value: '业务角色' }, { label: '管理角色', value: '管理角色' }]} onChange={(value) => setRoleDraft({ ...roleDraft, kind: value as AppRole['kind'] })} />
            </div>
            <label className="lc-set-field is-full">
              <span className="lc-set-label">角色说明</span>
              <textarea className="mdl-textarea" rows={3} maxLength={200} value={roleDraft.description} onChange={(event) => setRoleDraft({ ...roleDraft, description: event.target.value })} aria-label="角色说明" />
            </label>
            <p className="lc-mk-note">这里定义角色职责，不复制任何企业的真实成员。</p>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(roleUsageTarget)}
        title="角色使用情况"
        description="被页面权限组、流程节点或门户引用的角色不能删除。"
        onClose={() => setRoleUsageTarget(null)}
        width="md"
        footer={<Button type="button" variant="secondary" onClick={() => setRoleUsageTarget(null)}>关闭</Button>}
      >
        {roleUsageTarget && (
          roleUsage(app, roleUsageTarget).length
            ? <ul className="lc-api-usage">{roleUsage(app, roleUsageTarget).map((item) => <li key={item}>{item}</li>)}</ul>
            : <p className="lc-confirm-text">当前没有引用，可以安全删除。</p>
        )}
      </Modal>

      <Modal
        open={Boolean(dictionaryDraft)}
        title={dictionaryDraft?.id ? '编辑数据字典' : '新建数据字典'}
        description="字典标识用于字段引用，保存后不可与现有字典重复。"
        onClose={() => setDictionaryDraft(null)}
        width="lg"
        footer={<><Button type="button" variant="tertiary" onClick={() => setDictionaryDraft(null)}>取消</Button><Button type="button" variant="primary" onClick={saveDictionary}>保存字典</Button></>}
      >
        {dictionaryDraft && (
          <>
            {dictionaryError && <div className="lc-inline-error">{dictionaryError}</div>}
            <div className="lc-set-fields is-two">
              <label className="lc-set-field">
                <span className="lc-set-label">字典名称<i className="lc-required">*</i></span>
                <label className="inp"><input value={dictionaryDraft.name} onChange={(event) => setDictionaryDraft({ ...dictionaryDraft, name: event.target.value })} aria-label="字典名称" /></label>
              </label>
              <label className="lc-set-field">
                <span className="lc-set-label">字典标识<i className="lc-required">*</i></span>
                <label className="inp"><input value={dictionaryDraft.code} onChange={(event) => setDictionaryDraft({ ...dictionaryDraft, code: event.target.value })} placeholder="personnel_position" aria-label="字典标识" /></label>
              </label>
            </div>
            <div className="lc-manage-block-head"><h4>字典项</h4><Button type="button" variant="secondary" size="small" onClick={() => setDictionaryDraft({ ...dictionaryDraft, items: [...dictionaryDraft.items, { value: '', label: '', enabled: true }] })}><Icon name="plus" size={13} />添加字典项</Button></div>
            <div className="lc-set-table">
              <table className="ds-table is-mini">
                <thead><tr><th>值</th><th>显示名称</th><th>启用</th><th className="is-right">操作</th></tr></thead>
                <tbody>
                  {dictionaryDraft.items.map((item, index) => (
                    <tr key={index}>
                      <td><label className="inp is-sm"><input value={item.value} onChange={(event) => patchDictionaryItem(index, { value: event.target.value })} aria-label="字典项值" /></label></td>
                      <td><label className="inp is-sm"><input value={item.label} onChange={(event) => patchDictionaryItem(index, { label: event.target.value })} aria-label="字典项名称" /></label></td>
                      <td><Switch checked={item.enabled} onChange={(checked) => patchDictionaryItem(index, { enabled: checked })} label={`字典项${index + 1}启用`} /></td>
                      <td className="is-right"><Button type="button" variant="text" tone="danger" disabled={dictionaryDraft.items.length === 1} onClick={() => setDictionaryDraft({ ...dictionaryDraft, items: dictionaryDraft.items.filter((_, itemIndex) => itemIndex !== index) })}>删除</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Modal>

      <Modal
        open={deleteOpen}
        title="删除应用"
        description="删除后页面、模型、API 与发布记录将一并移除。"
        onClose={() => setDeleteOpen(false)}
        width="sm"
        footer={<><Button type="button" variant="tertiary" onClick={() => setDeleteOpen(false)}>取消</Button><Button type="button" variant="primary" tone="danger" onClick={() => {
          removeApp(app.id)
          setDeleteOpen(false)
          showToast(`已删除「${app.name}」`)
          navigate('/lowcode')
        }}>确认删除</Button></>}
      >
        <p className="lc-confirm-text">即将删除「{app.name}」，该应用下有 {app.pages.length} 个页面、{app.instances.length} 个企业实例。操作不可撤销。</p>
      </Modal>
    </div>
  )
}
