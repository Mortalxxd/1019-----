import { useMemo, useRef, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import { useLowCode } from '../context'
import Icon from '../icons'
import type { LcApp, PortalLearnerAccess, PortalMenuItem, PortalSettings } from '../types'
import { EmptyState } from '../ui'

const LAYOUTS: Array<{ value: PortalSettings['layout']; label: string }> = [
  { value: 'side', label: '左侧导航' },
  { value: 'top', label: '顶部导航' },
  { value: 'header', label: '顶部与侧栏' },
  { value: 'direct', label: '直接进入首页' },
]

const ICON_CHOICES = ['▤', '◈', '▸', '✓', '◎']

const EMPTY_ACCESS: PortalLearnerAccess = { enabled: false, roleId: '', homePageId: '', statement: '' }

function menuId(): string {
  return `menu_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
}

export function PortalTab({ app }: { app: LcApp }) {
  const { updateApp } = useLowCode()
  const { showToast } = useToast()
  const [draft, setDraft] = useState<PortalSettings>(() => JSON.parse(JSON.stringify(app.portal)) as PortalSettings)
  const [selected, setSelected] = useState('')
  const [dragging, setDragging] = useState('')
  const [dropTarget, setDropTarget] = useState('')
  const [error, setError] = useState('')
  /** 拖拽源用 ref 兜底：dragstart 与 drop 可能落在同一帧，读 state 会拿到旧值 */
  const dragRef = useRef('')

  const pages = useMemo(() => app.pages.filter((page) => page.kind !== '系统'), [app.pages])
  const formPages = useMemo(() => pages.filter((page) => page.kind === '流程'), [pages])
  const roles = app.settings.roles.filter((role) => role.id !== 'app-admin')
  const directories = draft.menuItems.filter((item) => item.kind === 'directory')
  const item = draft.menuItems.find((menu) => menu.id === selected)
  const access = draft.learnerAccess ?? EMPTY_ACCESS
  const ordered = useMemo(() => {
    const rows: PortalMenuItem[] = []
    for (const menu of draft.menuItems.filter((entry) => !entry.parentId)) {
      rows.push(menu)
      rows.push(...draft.menuItems.filter((entry) => entry.parentId === menu.id))
    }
    return rows
  }, [draft.menuItems])

  const patchDraft = (patch: Partial<PortalSettings>) => setDraft((current) => ({ ...current, ...patch }))
  const patchAccess = (patch: Partial<PortalLearnerAccess>) => patchDraft({ learnerAccess: { ...access, ...patch } })
  const patchMenu = (id: string, patch: Partial<PortalMenuItem>) => {
    setDraft((current) => ({
      ...current,
      menuItems: current.menuItems.map((menu) => (menu.id === id ? { ...menu, ...patch } : menu)),
    }))
  }

  const addPage = (pageId: string, label: string) => {
    if (draft.menuItems.some((menu) => menu.kind === 'page' && menu.pageId === pageId)) {
      setError('该页面已在门户菜单中。')
      return
    }
    const menu: PortalMenuItem = { id: menuId(), pageId, label, parentId: '', roles: [], icon: '▤', kind: 'page' }
    patchDraft({ menuItems: [...draft.menuItems, menu] })
    setSelected(menu.id)
    setError('')
  }

  const addDirectory = () => {
    const menu: PortalMenuItem = { id: menuId(), pageId: '', label: '新目录', parentId: '', roles: [], icon: '▸', kind: 'directory' }
    patchDraft({ menuItems: [...draft.menuItems, menu] })
    setSelected(menu.id)
    setError('')
  }

  /** 上移 / 下移：只在同级（同 parentId）内换位 */
  const move = (menu: PortalMenuItem, direction: number) => {
    const peers = draft.menuItems.filter((entry) => entry.parentId === menu.parentId)
    const at = peers.indexOf(menu)
    const other = peers[at + direction]
    if (!other) return
    const list = [...draft.menuItems]
    const from = list.indexOf(menu)
    const to = list.indexOf(other)
    list.splice(from, 1)
    list.splice(to, 0, menu)
    patchDraft({ menuItems: list })
  }

  /** 拖拽落位：被拖项成为目标项的同级项并占据其位置，与原型一致 */
  const drop = (target: PortalMenuItem) => {
    const source = draft.menuItems.find((entry) => entry.id === (dragRef.current || dragging))
    dragRef.current = ''
    setDragging('')
    setDropTarget('')
    if (!source || source.id === target.id) return
    const parentId = source.kind === 'directory' ? '' : target.parentId
    const list = draft.menuItems.map((entry) => (entry.id === source.id ? { ...entry, parentId } : entry))
    const from = list.findIndex((entry) => entry.id === source.id)
    const [moved] = list.splice(from, 1)
    const to = list.findIndex((entry) => entry.id === target.id)
    list.splice(to, 0, moved)
    patchDraft({ menuItems: list })
  }

  const remove = (menu: PortalMenuItem) => {
    patchDraft({ menuItems: draft.menuItems.filter((entry) => entry.id !== menu.id && entry.parentId !== menu.id) })
    if (selected === menu.id) setSelected('')
  }

  const save = () => {
    if (!draft.name.trim()) {
      setError('请填写门户名称。')
      return
    }
    if (!draft.homePageId || !pages.some((page) => page.id === draft.homePageId)) {
      setError('请选择有效首页。')
      return
    }
    if (!draft.roles.length) {
      setError('请选择可访问角色。')
      return
    }
    if (access.enabled) {
      if (!access.roleId || !roles.some((role) => role.id === access.roleId)) {
        setError('学员登录入口请选择独立业务角色。')
        return
      }
      if (!access.homePageId || !formPages.some((page) => page.id === access.homePageId)) {
        setError('学员登录入口请选择表单类页面作为首页。')
        return
      }
      if (!access.statement.trim()) {
        setError('学员登录入口请填写隐私与学习说明。')
        return
      }
      if (!draft.roles.includes(access.roleId)) {
        setError('门户可访问角色须包含学员角色。')
        return
      }
    }
    for (const menu of draft.menuItems) {
      if (!menu.label.trim()) {
        setError('菜单名称不能为空。')
        return
      }
      if (menu.kind === 'page' && !app.pages.some((page) => page.id === menu.pageId)) {
        setError('菜单页面不存在。')
        return
      }
      if (menu.parentId && !directories.some((directory) => directory.id === menu.parentId && !directory.parentId)) {
        setError('目录最多一级，页面最多两级。')
        return
      }
    }
    updateApp(app.id, (current) => ({
      ...current,
      portal: { ...draft, title: draft.name, learnerAccess: { ...access, statement: access.statement.trim() } },
    }))
    setError('')
    showToast('门户已保存到应用草稿')
  }

  return (
    <>
      <div className="lc-tab-head">
        <div>
          <h2>门户管理</h2>
          <p>设置用户进入应用后的首页、菜单与角色范围</p>
        </div>
        <Button type="button" variant="primary" onClick={save}>
          <Icon name="save" size={14} />保存门户
        </Button>
      </div>
      {error && <div className="lc-inline-error">{error}</div>}

      <div className="lc-portal-layout">
        <section className="lc-card lc-portal-basic">
          <h3 className="lc-portal-card-title">基本设置</h3>
          <div className="lc-portal-fields">
            <label className="lc-prop-field">
              <span>门户名称<i className="lc-required">*</i></span>
              <input
                className="lc-input"
                value={draft.name}
                onChange={(event) => patchDraft({ name: event.target.value, title: event.target.value })}
                aria-label="门户名称"
              />
            </label>

            <label className="lc-prop-field">
              <span>布局</span>
              <Select
                ariaLabel="门户布局"
                value={draft.layout}
                options={LAYOUTS.map((entry) => ({ label: entry.label, value: entry.value }))}
                onChange={(value) => patchDraft({ layout: value as PortalSettings['layout'] })}
              />
            </label>

            <label className="lc-prop-field">
              <span>应用首页<i className="lc-required">*</i></span>
              <Select
                ariaLabel="应用首页"
                value={draft.homePageId}
                placeholder="请选择首页"
                options={pages.map((page) => ({ label: page.name, value: page.id }))}
                onChange={(value) => patchDraft({ homePageId: String(value) })}
              />
            </label>

            <label className="ds-check-item">
              <input
                type="checkbox"
                className="ds-checkbox"
                checked={draft.showIcons}
                onChange={(event) => patchDraft({ showIcons: event.target.checked })}
              />
              <span>显示菜单图标</span>
            </label>

            <div className="lc-prop-field">
              <span>可访问角色<i className="lc-required">*</i></span>
              <div className="ds-check-row is-tight">
                {roles.map((role) => (
                  <label className="ds-check-item" key={role.id}>
                    <input
                      type="checkbox"
                      className="ds-checkbox"
                      checked={draft.roles.includes(role.id)}
                      onChange={(event) =>
                        patchDraft({
                          roles: event.target.checked
                            ? [...draft.roles, role.id]
                            : draft.roles.filter((id) => id !== role.id),
                        })
                      }
                    />
                    <span>{role.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="lc-portal-subcard">
              <h4>学员登录入口</h4>
              <label className="ds-check-item">
                <input
                  type="checkbox"
                  className="ds-checkbox"
                  checked={access.enabled}
                  onChange={(event) => patchAccess({ enabled: event.target.checked })}
                />
                <span>开放手机号验证码登录</span>
              </label>
              {access.enabled && (
                <>
                  <label className="lc-prop-field">
                    <span>登录后业务角色<i className="lc-required">*</i></span>
                    <Select
                      ariaLabel="登录后业务角色"
                      value={access.roleId}
                      placeholder="选择独立学员角色"
                      options={roles.map((role) => ({ label: role.name, value: role.id }))}
                      onChange={(value) => patchAccess({ roleId: String(value) })}
                    />
                  </label>
                  <label className="lc-prop-field">
                    <span>学员首页<i className="lc-required">*</i></span>
                    <Select
                      ariaLabel="学员首页"
                      value={access.homePageId}
                      placeholder="请选择表单类页面"
                      options={formPages.map((page) => ({ label: page.name, value: page.id }))}
                      onChange={(value) => patchAccess({ homePageId: String(value) })}
                    />
                  </label>
                  <label className="lc-prop-field">
                    <span>隐私与学习说明<i className="lc-required">*</i></span>
                    <textarea
                      className="mdl-textarea lc-portal-textarea"
                      rows={4}
                      value={access.statement}
                      onChange={(event) => patchAccess({ statement: event.target.value })}
                      aria-label="隐私与学习说明"
                    />
                  </label>
                  <p className="lc-portal-hint">学员身份独立于企业员工，仅获得这里指定的业务角色。</p>
                </>
              )}
            </div>

            <div className="lc-prop-field">
              <span>应用页面</span>
              <div className="lc-portal-page-list">
                {pages.map((page) => (
                  <button type="button" className="lc-portal-page-add" key={page.id} onClick={() => addPage(page.id, page.name)}>
                    <Icon name="plus" size={14} />
                    <span>{page.name}</span>
                  </button>
                ))}
                <button type="button" className="lc-portal-page-add is-directory" onClick={addDirectory}>
                  <Icon name="plus" size={14} />
                  <span>添加目录</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="lc-card lc-portal-menu">
          <h3 className="lc-portal-card-title">
            菜单编排
            <small>拖拽调整同级顺序</small>
          </h3>

          {draft.layout === 'direct' && (
            <div className="lc-portal-tonenote">
              <Icon name="info" size={14} />
              <span>用户直接打开首页；管理员仍从「管理端」查看获权记录与流程。</span>
            </div>
          )}

          {ordered.length === 0 ? (
            <EmptyState icon="portal" title="还没有门户菜单" description="从左侧「应用页面」添加页面，或创建一个一级目录。" />
          ) : (
            <div className="lc-portal-menu-list">
              {ordered.map((menu) => (
                <div
                  className={`lc-portal-menu-item${menu.parentId ? ' is-child' : ''}${selected === menu.id ? ' is-selected' : ''}${
                    dragging === menu.id ? ' is-dragging' : ''
                  }${dropTarget === menu.id && dragging !== menu.id ? ' is-drop-target' : ''}`}
                  key={menu.id}
                  draggable
                  onDragStart={() => {
                    dragRef.current = menu.id
                    setDragging(menu.id)
                  }}
                  onDragEnd={() => {
                    dragRef.current = ''
                    setDragging('')
                    setDropTarget('')
                  }}
                  onDragOver={(event) => {
                    event.preventDefault()
                    setDropTarget(menu.id)
                  }}
                  onDragLeave={() => setDropTarget((current) => (current === menu.id ? '' : current))}
                  onDrop={(event) => {
                    event.preventDefault()
                    drop(menu)
                  }}
                >
                  <span className="lc-portal-grip" aria-hidden="true">
                    <Icon name="drag" size={14} />
                  </span>
                  <button type="button" className="lc-portal-menu-main" onClick={() => setSelected(menu.id)}>
                    {draft.showIcons && <i className="lc-portal-menu-glyph">{menu.icon}</i>}
                    <span>{menu.label}</span>
                    <small>{menu.kind === 'directory' ? '目录' : '页面'}</small>
                  </button>
                  <div className="lc-portal-menu-actions">
                    <button type="button" className="lc-portal-icon-btn" onClick={() => move(menu, -1)} aria-label="上移">
                      <Icon name="arrowUp" size={14} />
                    </button>
                    <button type="button" className="lc-portal-icon-btn" onClick={() => move(menu, 1)} aria-label="下移">
                      <Icon name="arrowDown" size={14} />
                    </button>
                    <button type="button" className="lc-portal-icon-btn is-danger" onClick={() => remove(menu)} aria-label="移除菜单">
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {item && (
            <div className="lc-portal-menu-editor">
              <label className="lc-prop-field">
                <span>菜单名称</span>
                <input
                  className="lc-input"
                  value={item.label}
                  onChange={(event) => patchMenu(item.id, { label: event.target.value })}
                  aria-label="菜单名称"
                />
              </label>
              {item.kind === 'page' && (
                <label className="lc-prop-field">
                  <span>所属目录</span>
                  <Select
                    ariaLabel="所属目录"
                    value={item.parentId}
                    options={[
                      { label: '一级菜单', value: '' },
                      ...directories.filter((entry) => !entry.parentId).map((entry) => ({ label: entry.label, value: entry.id })),
                    ]}
                    onChange={(value) => patchMenu(item.id, { parentId: String(value) })}
                  />
                </label>
              )}
              {draft.showIcons && (
                <label className="lc-prop-field">
                  <span>图标</span>
                  <Select
                    ariaLabel="菜单图标"
                    value={item.icon}
                    options={ICON_CHOICES.map((icon) => ({ label: icon, value: icon }))}
                    onChange={(value) => patchMenu(item.id, { icon: String(value) })}
                  />
                </label>
              )}
              <div className="lc-prop-field is-span-2">
                <span>
                  菜单可见角色 <small className="lc-portal-hint">未单独选择时继承门户范围</small>
                </span>
                <div className="ds-check-row is-tight">
                  {roles.map((role) => (
                    <label className="ds-check-item" key={role.id}>
                      <input
                        type="checkbox"
                        className="ds-checkbox"
                        checked={item.roles.includes(role.id)}
                        onChange={(event) =>
                          patchMenu(item.id, {
                            roles: event.target.checked
                              ? [...item.roles, role.id]
                              : item.roles.filter((id) => id !== role.id),
                          })
                        }
                      />
                      <span>{role.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          <p className="lc-portal-footnote">菜单可见不等于数据授权；页面访问仍检查提交或查看权限。</p>
        </section>
      </div>
    </>
  )
}
