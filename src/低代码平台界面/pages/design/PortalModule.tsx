import { useState } from 'react'
import {
  Button,
  Checkbox,
  Empty,
  IconPicker,
  Input,
  Select,
  Tag,
  message,
} from '../../../components/ds'
import Icon, { resolveIconName } from '../../../低代码平台/icons'
import type { StudioPage } from '../../pageDesignData'
import {
  PORTAL_ICONS,
  PORTAL_DIRECTORY_ICON,
  PORTAL_LAYOUTS,
  PORTAL_PAGE_ICON,
  SETTINGS_ROLES,
  clonePortal,
  portalSeed,
  type Portal,
  type PortalLayout,
  type PortalMenuItem,
} from '../../portalSettingsData'

/** 菜单图标：老草稿里存的是文字符号（▤ / ◈），不是图标名时回退到页面默认图标 */
function MenuIcon({ name, size = 14 }: { name: string; size?: number }) {
  return <Icon name={resolveIconName(name) ?? PORTAL_PAGE_ICON} size={size} />
}

const PREVIEW_USERS = [
  { id: 'u-hrbp', name: '周敏', roles: ['role-hrbp'] },
  { id: 'u-manager', name: '陈立', roles: ['role-manager'] },
  { id: 'u-admin', name: '林悦', roles: ['app-admin'] },
]

const PREVIEW_TENANTS = [
  { id: 'tenant-a', name: '示范运输集团' },
  { id: 'tenant-b', name: 'G 县客货运' },
]

/**
 * 05-应用配置 · 门户管理。对应原型 `资源/workspace-panels.js` 的 `window.PortalPanel`：
 * 基本设置 + 菜单编排 + 按身份的门户预览；保存后写回应用草稿。
 */
export default function PortalModule({
  pages,
  onChange,
  onSaved,
}: {
  pages: StudioPage[]
  onChange?: () => void
  onSaved?: () => void
}) {
  const [draft, setDraft] = useState<Portal>(() =>
    portalSeed({ onboarding: pages[0]?.id ?? '', departure: pages[1]?.id ?? '' }),
  )
  const [baseline] = useState<Portal>(() => clonePortal(draft))
  const [selected, setSelected] = useState('')
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewUser, setPreviewUser] = useState('u-hrbp')
  const [previewTenant, setPreviewTenant] = useState('tenant-a')
  const [previewDevice, setPreviewDevice] = useState<'pc' | 'mobile'>('pc')
  const [previewPageId, setPreviewPageId] = useState(draft.homePageId)
  const [error, setError] = useState('')

  const patch = (next: Partial<Portal>) => {
    setDraft({ ...draft, ...next })
    onChange?.()
  }

  const ordered = draft.menu
  const item = draft.menu.find((entry) => entry.id === selected)
  const directories = draft.menu.filter((entry) => entry.kind === 'directory')

  const operatorReach = (() => {
    const user = PREVIEW_USERS.find((entry) => entry.id === 'u-admin') ?? PREVIEW_USERS[0]
    // 应用管理员始终可进入应用，门户角色范围只约束业务人员
    const isAdmin = user.roles.includes('app-admin')
    const hit = isAdmin || draft.roles.length === 0 || draft.roles.some((role) => user.roles.includes(role))
    return { name: user.name, hit, roleCount: user.roles.length }
  })()

  const add = (page: StudioPage | null) => {
    const next: PortalMenuItem = page
      ? {
          id: `menu-${Date.now().toString(36)}`,
          label: page.name,
          kind: 'page',
          pageId: page.id,
          parentId: '',
          icon: PORTAL_PAGE_ICON,
          roles: [],
        }
      : {
          id: `dir-${Date.now().toString(36)}`,
          label: '新建目录',
          kind: 'directory',
          pageId: '',
          parentId: '',
          icon: PORTAL_DIRECTORY_ICON,
          roles: [],
        }
    patch({ menu: [...draft.menu, next] })
    setSelected(next.id)
  }

  const move = (entry: PortalMenuItem, delta: number) => {
    const index = draft.menu.findIndex((row) => row.id === entry.id)
    const target = index + delta
    if (target < 0 || target >= draft.menu.length) return
    const list = [...draft.menu]
    const [moved] = list.splice(index, 1)
    list.splice(target, 0, moved)
    patch({ menu: list })
  }

  const drop = (entry: PortalMenuItem) => {
    if (!selected || selected === entry.id) return
    const source = draft.menu.find((row) => row.id === selected)
    if (!source) return
    patch({
      menu: draft.menu.map((row) => (row.id === selected ? { ...row, parentId: entry.kind === 'directory' ? entry.id : '' } : row)),
    })
  }

  const save = () => {
    setError('')
    if (!draft.name.trim()) {
      setError('请填写门户名称。')
      return
    }
    if (!draft.homePageId) {
      setError('请选择应用首页。')
      return
    }
    if (draft.roles.length && !operatorReach.hit) {
      message.warning('当前账号不在所选可访问角色内，保存后自己将无法进入应用。')
    }
    onSaved?.()
    message.success(`门户「${draft.name}」已保存到应用草稿。`)
  }

  const previewPages = pagesscope(draft, pages, PREVIEW_USERS.find((user) => user.id === previewUser)?.roles ?? [])
  const previewPage = pages.find((page) => page.id === previewPageId)

  return (
    <section className="st-portal">
      <header className="st-portal-head">
        <div>
          <h2>门户管理</h2>
          <p>设置用户进入应用后的首页、菜单与角色范围</p>
        </div>
        <div className="st-api-toolbar-group">
          <Button variant="tertiary" onClick={() => setPreviewOpen(!previewOpen)}>
            {previewOpen ? '收起预览' : '预览门户'}
          </Button>
          <Button variant="primary" onClick={save}>
            保存门户
          </Button>
        </div>
      </header>

      {error && <p className="st-error">{error}</p>}

      <div className="st-portal-grid">
        <div className="st-portal-card">
          <h3>基本设置</h3>
          <label className="st-field">
            <span className="st-field-label">门户名称</span>
            <Input value={draft.name} onChange={(next) => patch({ name: next })} />
          </label>
          <label className="st-field">
            <span className="st-field-label">布局</span>
            <Select
              ariaLabel="布局"
              options={PORTAL_LAYOUTS.map((row) => ({ label: row.label, value: row.key }))}
              value={draft.layout}
              onChange={(next) => patch({ layout: next as PortalLayout })}
            />
          </label>
          <label className="st-field">
            <span className="st-field-label">应用首页</span>
            <Select
              ariaLabel="应用首页"
              options={[{ label: '请选择首页', value: '' }, ...pages.map((page) => ({ label: page.name, value: page.id }))]}
              value={draft.homePageId}
              onChange={(next) => {
                patch({ homePageId: next })
                setPreviewPageId(next)
              }}
            />
          </label>
          <label className="st-check-line">
            <Checkbox label="显示菜单图标" checked={draft.showIcons} onChange={(next) => patch({ showIcons: next })} />
          </label>
          <div className="st-field">
            <span className="st-field-label">可访问角色</span>
            <div className="st-check-row">
              {SETTINGS_ROLES.map((role) => (
                <Checkbox
                  key={role.id}
                  label={role.name}
                  checked={draft.roles.includes(role.id)}
                  onChange={(next) =>
                    patch({
                      roles: next ? [...draft.roles, role.id] : draft.roles.filter((id) => id !== role.id),
                    })
                  }
                />
              ))}
            </div>
          </div>
          {draft.roles.length > 0 && !operatorReach.hit && (
            <p className="st-error">
              当前账号「{operatorReach.name}」不在所选可访问角色内（该账号在本应用的角色数：{operatorReach.roleCount}），保存后自己将无法进入应用。可先用右侧预览切换账号确认。
            </p>
          )}
          {draft.roles.length > 0 && operatorReach.hit && (
            <p className="st-hint">当前账号「{operatorReach.name}」可访问本次门户。</p>
          )}
          <label className="st-check-line">
            <Checkbox
              label="开启学员入口（受邀人员免登录填写）"
              checked={draft.learnerAccess.enabled}
              onChange={(next) => patch({ learnerAccess: { ...draft.learnerAccess, enabled: next } })}
            />
          </label>

          <h3>应用页面</h3>
          <div className="st-portal-pages">
            {pages.map((page) => (
              <Button key={page.id} variant="tertiary" size="small" onClick={() => add(page)}>
                <Icon name="plus" size={13} /> {page.name}
              </Button>
            ))}
            <Button variant="tertiary" size="small" onClick={() => add(null)}>
              添加目录
            </Button>
          </div>
        </div>

        <div className="st-portal-card">
          <h3>
            菜单编排 <small className="st-muted">拖拽排序或将页面移入目录</small>
          </h3>
          {draft.layout === 'direct' && (
            <p className="st-hint">用户直接打开首页；管理员仍从「管理端」查看获权记录与流程。</p>
          )}
          <div className="st-portal-menu">
            {ordered.map((entry) => (
              <div
                key={entry.id}
                role="button"
                tabIndex={0}
                className={`st-portal-menu-item${selected === entry.id ? ' is-selected' : ''}${
                  entry.parentId ? ' is-child' : ''
                }`}
                draggable
                onClick={() => setSelected(entry.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setSelected(entry.id)
                  }
                }}
                onDragStart={() => setSelected(entry.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  drop(entry)
                }}
              >
                <span className="st-portal-grip" aria-hidden="true">
                  ⠿
                </span>
                {draft.showIcons && <MenuIcon name={entry.icon} />}
                <strong>{entry.label}</strong>
                <span className="st-muted">{entry.kind === 'directory' ? '目录' : '页面'}</span>
                <span className="st-portal-menu-actions">
                  <Button
                    variant="text"
                    size="small"
                    aria-label="上移"
                    onClick={(event) => {
                      event.stopPropagation()
                      move(entry, -1)
                    }}
                  >
                    <Icon name="arrow-up" size={14} />
                  </Button>
                  <Button
                    variant="text"
                    size="small"
                    aria-label="下移"
                    onClick={(event) => {
                      event.stopPropagation()
                      move(entry, 1)
                    }}
                  >
                    <Icon name="arrow-down" size={14} />
                  </Button>
                  <Button
                    variant="text"
                    size="small"
                    tone="danger"
                    aria-label="移除菜单"
                    onClick={(event) => {
                      event.stopPropagation()
                      patch({ menu: draft.menu.filter((row) => row.id !== entry.id) })
                    }}
                  >
                    <Icon name="x" size={14} strokeWidth={2.4} />
                  </Button>
                </span>
              </div>
            ))}
          </div>

          {item ? (
            <div className="st-portal-item-editor">
              <label className="st-field">
                <span className="st-field-label">菜单名称</span>
                <Input
                  value={item.label}
                  onChange={(next) =>
                    patch({ menu: draft.menu.map((row) => (row.id === item.id ? { ...row, label: next } : row)) })
                  }
                />
              </label>
              {item.kind === 'page' && (
                <label className="st-field">
                  <span className="st-field-label">所属目录</span>
                  <Select
                    ariaLabel="所属目录"
                    options={[
                      { label: '一级菜单', value: '' },
                      ...directories
                        .filter((row) => !row.parentId && row.id !== item.id)
                        .map((row) => ({ label: row.label, value: row.id })),
                    ]}
                    value={item.parentId}
                    onChange={(next) =>
                      patch({ menu: draft.menu.map((row) => (row.id === item.id ? { ...row, parentId: next } : row)) })
                    }
                  />
                </label>
              )}
              {draft.showIcons && (
                <label className="st-field">
                  <span className="st-field-label">图标</span>
                  <IconPicker
                    ariaLabel="图标"
                    options={PORTAL_ICONS}
                    value={item.icon}
                    onChange={(next) =>
                      patch({ menu: draft.menu.map((row) => (row.id === item.id ? { ...row, icon: next } : row)) })
                    }
                  />
                </label>
              )}
              <div className="st-field">
                <span className="st-field-label">
                  菜单可见角色 <small className="st-muted">未单独选择时继承门户范围</small>
                </span>
                <div className="st-check-row">
                  {SETTINGS_ROLES.map((role) => (
                    <Checkbox
                      key={role.id}
                      label={role.name}
                      checked={item.roles.includes(role.id)}
                      onChange={(next) =>
                        patch({
                          menu: draft.menu.map((row) =>
                            row.id === item.id
                              ? {
                                  ...row,
                                  roles: next ? [...row.roles, role.id] : row.roles.filter((id) => id !== role.id),
                                }
                              : row,
                          ),
                        })
                      }
                    />
                  ))}
                </div>
              </div>
              {baseline.menu.length > 0 && (
                <Button
                  variant="text"
                  size="small"
                  onClick={() => {
                    setDraft(clonePortal(baseline))
                    onChange?.()
                  }}
                >
                  恢复为上次保存
                </Button>
              )}
            </div>
          ) : (
            <p className="st-hint">选择左侧任一菜单项后可编辑名称、所属目录、图标与可见角色。</p>
          )}
          <p className="st-hint">菜单可见不等于数据授权；页面访问仍检查提交或查看状态。</p>
        </div>
      </div>

      {previewOpen && (
        <div className="st-portal-card">
          <div className="st-portal-head">
            <div>
              <h3>门户预览</h3>
              <p className="st-hint">按当前草稿检查首页与菜单；预览不会提交业务数据。</p>
            </div>
            <div className="st-api-toolbar-group">
              <label className="st-field">
                <span className="st-field-label">企业</span>
                <Select
                  ariaLabel="预览企业"
                  options={PREVIEW_TENANTS.map((row) => ({ label: row.name, value: row.id }))}
                  value={previewTenant}
                  onChange={(next) => setPreviewTenant(next)}
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">预览身份与角色</span>
                <Select
                  ariaLabel="预览身份与角色"
                  options={PREVIEW_USERS.map((row) => ({
                    label: `${row.name} · ${row.roles
                      .map((id) => SETTINGS_ROLES.find((role) => role.id === id)?.name ?? id)
                      .join(' / ')}`,
                    value: row.id,
                  }))}
                  value={previewUser}
                  onChange={(next) => setPreviewUser(next)}
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">设备</span>
                <Select
                  ariaLabel="预览设备"
                  options={[
                    { label: '电脑', value: 'pc' },
                    { label: '手机', value: 'mobile' },
                  ]}
                  value={previewDevice}
                  onChange={(next) => setPreviewDevice(next as 'pc' | 'mobile')}
                />
              </label>
            </div>
          </div>

          <div className={`st-portal-frame is-${previewDevice}`}>
            <div className="st-portal-brand">{draft.name || '未命名门户'}</div>
            {draft.layout !== 'direct' ? (
              <nav className={`st-portal-nav is-${draft.layout}`} aria-label="门户预览导航">
                {previewPages.length ? (
                  previewPages.map((entry) => (
                    <Button
                      key={entry.id}
                      variant="text"
                      className={`st-portal-nav-item${entry.pageId === previewPageId ? ' is-active' : ''}`}
                      onClick={() => setPreviewPageId(entry.pageId)}
                    >
                      {draft.showIcons && <MenuIcon name={entry.icon} />}
                      {entry.label}
                    </Button>
                  ))
                ) : (
                  <p className="st-hint">当前身份在此门户下没有可见菜单。</p>
                )}
              </nav>
            ) : null}
            <div className="st-portal-frame-body">
              {previewPage ? (
                <article className="st-portal-preview-page">
                  <Tag>
                    {previewPage.type === 'form' ? '表单页面' : previewPage.type === 'workflow' ? '流程页面' : '大屏页面'}
                  </Tag>
                  <h2>{previewPage.name}</h2>
                  <p className="st-hint">页面内容在「页面管理」中预览和测试。</p>
                </article>
              ) : (
                <div className="st-portal-empty">
                  <Empty
                    title="门户预览不可用"
                    description={
                      draft.layout === 'direct'
                        ? '直接进入首页需要先选择应用首页。'
                        : '当前身份在此门户下没有可见页面，请检查可访问角色与菜单可见角色。'
                    }
                  />
                </div>
              )}
            </div>
          </div>
          <p className="st-hint">
            预览企业：{PREVIEW_TENANTS.find((row) => row.id === previewTenant)?.name ?? '—'}；菜单与权限按所选身份计算。
          </p>
        </div>
      )}

      <p className="st-hint">
        <Icon name="info" size={14} /> 门户保存后进入应用草稿，发布后在对应企业的正式版本生效。
      </p>
    </section>
  )
}

/** 预览导航：只保留当前身份可见、且页面存在的菜单项 */
function pagesscope(portal: Portal, pages: StudioPage[], userRoles: string[]): PortalMenuItem[] {
  return portal.menu
    .filter((entry) => {
      if (entry.kind !== 'page' || !pages.some((page) => page.id === entry.pageId)) return false
      const scope = entry.roles.length ? entry.roles : portal.roles
      return scope.length === 0 || scope.some((role) => userRoles.includes(role))
    })
    .sort((left, right) => Number(Boolean(left.parentId)) - Number(Boolean(right.parentId)))
}
