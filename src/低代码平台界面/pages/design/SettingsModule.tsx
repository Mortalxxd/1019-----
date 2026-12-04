import { useRef, useState } from 'react'
import {
  Button,
  Checkbox,
  DataTable,
  Empty,
  Input,
  Modal,
  Select,
  Switch,
  Tabs,
  Tag,
  Textarea,
  message,
  type DataColumn,
} from '../../../components/ds'
import Icon from '../../../低代码平台/icons'
import {
  SETTINGS_TABS,
  cloneSettings,
  settingsSeed,
  type AppComponent,
  type AppDictionary,
  type AppRole,
  type AppSettings,
  type DictionaryItem,
  type LocaleRow,
} from '../../portalSettingsData'
import { STUDIO_PAGES } from '../../pageDesignData'
import SettingsOrg from './SettingsOrg'
import SettingsPermission from './SettingsPermission'

type Section = (typeof SETTINGS_TABS)[number]['id']

type DialogState =
  | { kind: 'role'; role: AppRole | null }
  | { kind: 'dictionary'; dictionary: AppDictionary | null }
  | { kind: 'roleUsage'; role: AppRole }
  | { kind: 'component'; component: AppComponent }
  | null

/**
 * 05-应用配置 · 应用设置。对应原型 `资源/portal-settings.js` 的 `window.SettingsPanel`：
 * 基本信息 / 国际化 / 组件 / 角色 / 数据字典五个分区，外加角色与字典的编辑弹窗。
 */
export default function SettingsModule({
  onChange,
  onSaved,
}: {
  onChange?: () => void
  onSaved?: () => void
}) {
  const [settings, setSettings] = useState<AppSettings>(() => settingsSeed())
  const [section, setSection] = useState<Section>('basic')
  const [selectedDictionary, setSelectedDictionary] = useState('dict-1')
  const [dialog, setDialog] = useState<DialogState>(null)
  const [form, setForm] = useState<{ name: string; description: string; kind: string; items: DictionaryItem[]; refs: string[] }>({
    name: '',
    description: '',
    kind: '业务角色',
    items: [],
    refs: [],
  })
  const [error, setError] = useState('')
  const logoRef = useRef<HTMLInputElement>(null)

  const patch = (next: Partial<AppSettings>) => {
    setSettings({ ...settings, ...next })
    onChange?.()
  }

  const currentDictionary = settings.dictionaries.find((item) => item.id === selectedDictionary) ?? settings.dictionaries[0]

  const openRole = (role: AppRole | null) => {
    setError('')
    setForm({
      name: role?.name ?? '',
      description: role?.description ?? '',
      kind: role?.kind ?? '业务角色',
      items: [],
      refs: [],
    })
    setDialog({ kind: 'role', role })
  }

  const saveRole = () => {
    setError('')
    if (!form.name.trim()) {
      setError('请填写角色名称。')
      return
    }
    if (dialog?.kind !== 'role') return
    const target = dialog.role
    const next = target
      ? settings.roles.map((role) =>
          role.id === target.id ? { ...role, name: form.name, description: form.description, kind: form.kind } : role,
        )
      : [
          ...settings.roles,
          {
            id: `role-${Date.now().toString(36)}`,
            name: form.name,
            description: form.description,
            kind: form.kind,
          },
        ]
    setDialog(null)
    patch({ roles: next })
    onSaved?.()
    message.success('角色已保存到应用草稿。')
  }

  const removeRole = (role: AppRole) => {
    setDialog({
      kind: 'roleUsage',
      role,
    })
    setForm({ ...form, refs: role.id === 'role-hrbp' ? ['入职流程 / HRBP 核验节点'] : [] })
  }

  const openDictionary = (dictionary: AppDictionary | null) => {
    setError('')
    setForm({
      name: dictionary?.name ?? '',
      description: dictionary?.code ?? `dict_${Date.now().toString(36)}`,
      kind: 'dictionary',
      items: dictionary ? dictionary.items.map((item) => ({ ...item })) : [],
      refs: [],
    })
    setDialog({ kind: 'dictionary', dictionary })
  }

  const saveDictionary = () => {
    setError('')
    if (!form.name.trim()) {
      setError('请填写字典名称。')
      return
    }
    if (dialog?.kind !== 'dictionary') return
    const target = dialog.dictionary
    const next = target
      ? settings.dictionaries.map((item) =>
          item.id === target.id ? { ...item, name: form.name, items: form.items } : item,
        )
      : [
          ...settings.dictionaries,
          {
            id: `dict-${Date.now().toString(36)}`,
            name: form.name,
            code: form.description,
            items: form.items,
          },
        ]
    setDialog(null)
    patch({ dictionaries: next })
    onSaved?.()
    message.success('数据字典已保存到应用草稿。')
  }

  const uploadLogo = (file: File | null) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      patch({ basic: { ...settings.basic, logo: String(reader.result) } })
      message.success('应用 Logo 已更新，保存后生效。')
    }
    reader.readAsDataURL(file)
  }

  const roleColumns: Array<DataColumn<AppRole>> = [
    { key: 'name', title: '角色名称', render: (row) => <strong>{row.name}</strong> },
    { key: 'kind', title: '类型', width: 120, render: (row) => <Tag>{row.kind}</Tag> },
    { key: 'description', title: '角色说明', ellipsis: false },
    {
      key: 'actions',
      title: '操作',
      width: 250,
      ellipsis: false,
      render: (row) => (
        <div className="st-api-actions">
          <Button variant="text" size="small" onClick={() => openRole(row)}>
            编辑
          </Button>
          <Button
            variant="text"
            size="small"
            onClick={() => {
              setSection('roles')
              setDialog({ kind: 'roleUsage', role: row })
              setForm({ ...form, refs: row.id === 'role-hrbp' ? ['入职流程 / HRBP 核验节点'] : [] })
            }}
          >
            权限
          </Button>
          <Button variant="text" size="small" onClick={() => removeRole(row)}>
            使用情况
          </Button>
          <Button variant="text" size="small" tone="danger" onClick={() => removeRole(row)}>
            删除
          </Button>
        </div>
      ),
    },
  ]

  return (
    <section className="st-settings">
      <aside className="st-settings-nav" aria-label="设置分区">
        <Tabs
          vertical
          ariaLabel="设置分区"
          items={SETTINGS_TABS.map((tab) => ({ key: tab.id, label: tab.name }))}
          value={section}
          onChange={(next) => setSection(next as Section)}
        />
      </aside>

      <main className="st-settings-main">
        {section === 'basic' && (
          <>
            <header className="st-portal-head">
              <div>
                <h2>基本信息</h2>
                <p>设置应用身份与默认打开方式</p>
              </div>
              <Button
                variant="primary"
                onClick={() => {
                  onSaved?.()
                  message.success('基本信息已保存到应用草稿。')
                }}
              >
                保存
              </Button>
            </header>
            <div className="st-portal-card st-settings-card">
              <label className="st-field">
                <span className="st-field-label is-required">应用名称</span>
                <Input
                  maxLength={60}
                  value={settings.basic.name}
                  onChange={(next) => patch({ basic: { ...settings.basic, name: next } })}
                />
              </label>
              <div className="st-field">
                <span className="st-field-label">应用 Logo</span>
                <div className="st-logo-row">
                  <span className="st-logo">{settings.basic.logo ? <img src={settings.basic.logo} alt="应用 Logo" /> : '应'}</span>
                  <Button variant="tertiary" size="small" onClick={() => logoRef.current?.click()}>
                    上传图片
                  </Button>
                  <input
                    ref={logoRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    aria-label="上传应用 Logo"
                    hidden
                    onChange={(event) => uploadLogo(event.target.files?.[0] ?? null)}
                  />
                  {settings.basic.logo && (
                    <Button variant="text" size="small" tone="danger" onClick={() => patch({ basic: { ...settings.basic, logo: '' } })}>
                      移除
                    </Button>
                  )}
                </div>
              </div>
              <label className="st-field">
                <span className="st-field-label">应用描述</span>
                <Textarea
                  rows={3}
                  maxLength={300}
                  ariaLabel="应用描述"
                  value={settings.basic.description}
                  onChange={(next) => patch({ basic: { ...settings.basic, description: next } })}
                />
              </label>
              <label className="st-field">
                <span className="st-field-label">应用打开在</span>
                <Select
                  ariaLabel="应用打开在"
                  options={[
                    { label: '新窗口', value: 'new' },
                    { label: '当前窗口', value: 'current' },
                  ]}
                  value={settings.basic.target}
                  onChange={(next) => patch({ basic: { ...settings.basic, target: next as 'new' } })}
                />
              </label>

              {[
                { key: 'breadcrumbs' as const, label: '面包屑导航', hint: '显示当前业务页面所在层级' },
                { key: 'logging' as const, label: '应用日志', hint: '记录应用运行与操作事件' },
                { key: 'analytics' as const, label: '访问分析', hint: '启用应用访问埋点' },
              ].map((row) => (
                <div className="st-switch-line" key={row.key}>
                  <div>
                    {row.label}
                    <small>{row.hint}</small>
                  </div>
                  <Switch
                    label={row.label}
                    size="sm"
                    checked={settings.basic[row.key]}
                    onChange={(next) => patch({ basic: { ...settings.basic, [row.key]: next } })}
                  />
                </div>
              ))}
            </div>
          </>
        )}

        {section === 'international' && (
          <>
            <header className="st-portal-head">
              <div>
                <h2>国际化</h2>
                <p>同一个文案标识供页面与组件引用</p>
              </div>
              <div className="st-api-toolbar-group">
                <Button
                  variant="tertiary"
                  onClick={() => patch({ locales: [...settings.locales, { key: '', zh: '', en: '' }] })}
                >
                  添加文案
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    onSaved?.()
                    message.success('文案已保存到应用草稿。')
                  }}
                >
                  保存文案
                </Button>
              </div>
            </header>
            <DataTable
              columns={[
                {
                  key: 'key',
                  title: '文案标识',
                  width: 240,
                  render: (row, index) => (
                    <Input
                      ariaLabel={`文案标识${index + 1}`}
                      value={row.key}
                      onChange={(next) =>
                        patch({
                          locales: settings.locales.map((item, i) => (i === index ? { ...item, key: next } : item)),
                        })
                      }
                    />
                  ),
                },
                {
                  key: 'zh',
                  title: '简体中文',
                  render: (row, index) => (
                    <Input
                      ariaLabel={`简体中文${index + 1}`}
                      value={row.zh}
                      onChange={(next) =>
                        patch({
                          locales: settings.locales.map((item, i) => (i === index ? { ...item, zh: next } : item)),
                        })
                      }
                    />
                  ),
                },
                {
                  key: 'en',
                  title: 'English',
                  render: (row, index) => (
                    <Input
                      ariaLabel={`English${index + 1}`}
                      value={row.en}
                      onChange={(next) =>
                        patch({
                          locales: settings.locales.map((item, i) => (i === index ? { ...item, en: next } : item)),
                        })
                      }
                    />
                  ),
                },
                {
                  key: 'op',
                  title: '',
                  width: 80,
                  render: (_row, index) => (
                    <Button
                      variant="text"
                      size="small"
                      tone="danger"
                      onClick={() => patch({ locales: settings.locales.filter((_, i) => i !== index) })}
                    >
                      移除
                    </Button>
                  ),
                },
              ]}
              rows={settings.locales as LocaleRow[]}
              rowKey={(row) => row.key || `locale-${settings.locales.indexOf(row)}`}
              pageSize={20}
              stickyFirst={false}
              empty={<Empty title="暂无文案" description="添加文案后可被页面与组件按标识引用。" />}
            />
          </>
        )}

        {section === 'components' && (
          <>
            <header className="st-portal-head">
              <div>
                <h2>组件</h2>
                <p>应用可引用的业务组件与固定版本</p>
              </div>
              <Tag>{settings.components.length} 个组件</Tag>
            </header>
            <div className="st-component-grid">
              {settings.components.map((component) => (
                <article className="st-component-card" key={component.id}>
                  <div className="st-component-icon" aria-hidden="true">
                    <Icon name="box" size={16} />
                  </div>
                  <h4>{component.name}</h4>
                  <div className="st-component-tags">
                    <Tag tone="blue">v{component.version}</Tag>
                    <Tag tone={component.enabled ? 'green' : undefined}>{component.enabled ? '已启用' : '已停用'}</Tag>
                  </div>
                  <p>{component.description}</p>
                  <div className="st-api-actions">
                    <Button variant="text" size="small" onClick={() => setDialog({ kind: 'component', component })}>
                      查看详情
                    </Button>
                    <Button
                      variant="text"
                      size="small"
                      onClick={() =>
                        patch({
                          components: settings.components.map((item) =>
                            item.id === component.id ? { ...item, enabled: !item.enabled } : item,
                          ),
                        })
                      }
                    >
                      {component.enabled ? '停用' : '启用'}
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {section === 'organization' && <SettingsOrg onChange={onChange} />}

        {section === 'permissions' && (
          <SettingsPermission
            pages={STUDIO_PAGES.filter((page) => page.type !== 'system').map((page) => ({
              id: page.id,
              name: page.name,
              type: page.type,
            }))}
            roles={settings.roles.map((role) => ({ id: role.id, name: role.name }))}
            onChange={onChange}
          />
        )}

        {section === 'roles' && (
          <>
            <header className="st-portal-head">
              <div>
                <h2>角色</h2>
                <p>定义应用角色，企业安装时再绑定实际人员</p>
              </div>
              <Button variant="primary" onClick={() => openRole(null)}>
                <Icon name="plus" size={14} />新建角色
              </Button>
            </header>
            <DataTable
              columns={roleColumns}
              rows={settings.roles}
              rowKey={(row) => row.id}
              pageSize={20}
              stickyFirst={false}
              stickyLast
            />
          </>
        )}

        {section === 'dictionaries' && (
          <>
            <header className="st-portal-head">
              <div>
                <h2>数据字典</h2>
                <p>页面字段与流程条件使用同一组受控值</p>
              </div>
              <Button variant="primary" onClick={() => openDictionary(null)}>
                <Icon name="plus" size={14} />新建字典
              </Button>
            </header>
            <div className="st-dictionary">
              <div className="st-dictionary-list">
                {settings.dictionaries.map((dictionary) => (
                  <Button
                    key={dictionary.id}
                    variant="text"
                    className={`st-dictionary-item${selectedDictionary === dictionary.id ? ' is-active' : ''}`}
                    onClick={() => setSelectedDictionary(dictionary.id)}
                  >
                    {dictionary.name}
                    <small>{dictionary.items.length}</small>
                  </Button>
                ))}
              </div>
              <div className="st-dictionary-detail">
                {currentDictionary ? (
                  <>
                    <header className="st-portal-head">
                      <div>
                        <strong>{currentDictionary.name}</strong>
                        <p className="mono">{currentDictionary.code}</p>
                      </div>
                      <Button variant="tertiary" onClick={() => openDictionary(currentDictionary)}>
                        编辑字典
                      </Button>
                    </header>
                    <DataTable
                      columns={[
                        { key: 'label', title: '显示名称' },
                        { key: 'value', title: '字典值' },
                        {
                          key: 'enabled',
                          title: '状态',
                          width: 100,
                          render: (row) => (
                            <Tag tone={row.enabled ? 'green' : undefined}>{row.enabled ? '启用' : '停用'}</Tag>
                          ),
                        },
                      ]}
                      rows={currentDictionary.items}
                      rowKey={(row) => row.id}
                      pageSize={20}
                      stickyFirst={false}
                    />
                  </>
                ) : (
                  <Empty title="还没有数据字典" description="新建字典后可被页面字段与流程条件引用。" />
                )}
              </div>
            </div>
          </>
        )}

        <p className="st-hint st-settings-foot">
          <Icon name="info" size={14} /> 设置项保存后写入应用草稿；发布时随固定版本冻结。
          <Button
            variant="text"
            size="small"
            onClick={() => {
              setSettings(cloneSettings(settingsSeed()))
              onChange?.()
              message.info('已恢复为默认草稿。')
            }}
          >
            恢复默认草稿
          </Button>
        </p>
      </main>

      <Modal
        open={dialog?.kind === 'role'}
        size="lg"
        title={dialog?.kind === 'role' && dialog.role ? `编辑角色 · ${dialog.role.name}` : '新建角色'}
        maskClosable={false}
        footer={
          <>
            <Button variant="tertiary" onClick={() => setDialog(null)}>
              取消
            </Button>
            <Button variant="primary" onClick={saveRole}>
              保存角色
            </Button>
          </>
        }
        onClose={() => setDialog(null)}
      >
        <div className="st-settings-dialog">
          {error && <p className="st-error">{error}</p>}
          <label className="st-field">
            <span className="st-field-label is-required">角色名称</span>
            <Input maxLength={30} value={form.name} onChange={(next) => setForm({ ...form, name: next })} />
          </label>
          <label className="st-field">
            <span className="st-field-label">角色说明</span>
            <Textarea
              rows={2}
              maxLength={200}
              ariaLabel="角色说明"
              value={form.description}
              onChange={(next) => setForm({ ...form, description: next })}
            />
          </label>
          <label className="st-field">
            <span className="st-field-label">角色类型</span>
            <Select
              ariaLabel="角色类型"
              options={[
                { label: '业务角色', value: '业务角色' },
                { label: '管理角色', value: '管理角色' },
              ]}
              value={form.kind}
              onChange={(next) => setForm({ ...form, kind: next })}
            />
          </label>
          <p className="st-hint">这里定义角色职责，不复制任何企业的真实成员。</p>
        </div>
      </Modal>

      <Modal
        open={dialog?.kind === 'dictionary'}
        size="xl"
        title={dialog?.kind === 'dictionary' && dialog.dictionary ? `编辑字典 · ${dialog.dictionary.name}` : '新建字典'}
        maskClosable={false}
        footer={
          <>
            <Button variant="tertiary" onClick={() => setDialog(null)}>
              取消
            </Button>
            <Button variant="primary" onClick={saveDictionary}>
              保存字典
            </Button>
          </>
        }
        onClose={() => setDialog(null)}
      >
        <div className="st-settings-dialog">
          {error && <p className="st-error">{error}</p>}
          <label className="st-field">
            <span className="st-field-label is-required">字典名称</span>
            <Input value={form.name} onChange={(next) => setForm({ ...form, name: next })} />
          </label>
          <label className="st-field">
            <span className="st-field-label">系统标识</span>
            <Input readOnly value={form.description} />
          </label>
          <h4 className="st-sub-title">字典项</h4>
          <DataTable
            columns={[
              {
                key: 'label',
                title: '显示名称',
                render: (row, index) => (
                  <Input
                    ariaLabel={`字典项名称${index + 1}`}
                    value={row.label}
                    onChange={(next) =>
                      setForm({
                        ...form,
                        items: form.items.map((item, i) => (i === index ? { ...item, label: next } : item)),
                      })
                    }
                  />
                ),
              },
              {
                key: 'value',
                title: '字典值',
                width: 140,
                render: () => <span className="st-muted">自动生成</span>,
              },
              {
                key: 'enabled',
                title: '启用',
                width: 80,
                kind: 'check',
                render: (row, index) => (
                  <Checkbox
                    ariaLabel={`字典项启用${index + 1}`}
                    checked={row.enabled}
                    onChange={(next) =>
                      setForm({
                        ...form,
                        items: form.items.map((item, i) => (i === index ? { ...item, enabled: next } : item)),
                      })
                    }
                  />
                ),
              },
              {
                key: 'op',
                title: '',
                width: 80,
                render: (_row, index) => (
                  <Button
                    variant="text"
                    size="small"
                    tone="danger"
                    onClick={() => setForm({ ...form, items: form.items.filter((_, i) => i !== index) })}
                  >
                    移除
                  </Button>
                ),
              },
            ]}
            rows={form.items}
            rowKey={(row) => row.id}
            pageSize={20}
            stickyFirst={false}
            empty={<Empty title="还没有字典项" description="添加字典项后才能被字段与条件使用。" />}
          />
          <Button
            variant="tertiary"
            size="small"
            onClick={() =>
              setForm({
                ...form,
                items: [
                  ...form.items,
                  {
                    id: `item-${Date.now().toString(36)}`,
                    label: '',
                    value: `value_${form.items.length + 1}`,
                    enabled: true,
                  },
                ],
              })
            }
          >
            <Icon name="plus" size={13} />添加字典项
          </Button>
        </div>
      </Modal>

      <Modal
        open={dialog?.kind === 'roleUsage'}
        size="md"
        title={dialog?.kind === 'roleUsage' ? `使用情况 · ${dialog.role.name}` : '使用情况'}
        footer={
          <Button variant="primary" onClick={() => setDialog(null)}>
            关闭
          </Button>
        }
        onClose={() => setDialog(null)}
      >
        <div className="st-settings-dialog">
          <p className="st-hint">
            仅统计当前草稿引用。历史发布版本保留各自快照；应用角色不扩大企业与业务数据授权。
          </p>
          {form.refs.length ? (
            <ul className="st-ref-list">
              {form.refs.map((ref) => (
                <li key={ref}>{ref}</li>
              ))}
            </ul>
          ) : (
            <Empty title="当前草稿未发现引用" description="可删除此角色。" />
          )}
        </div>
      </Modal>

      <Modal
        open={dialog?.kind === 'component'}
        size="md"
        title={dialog?.kind === 'component' ? `组件详情 · ${dialog.component.name}` : '组件详情'}
        footer={
          <Button variant="primary" onClick={() => setDialog(null)}>
            知道了
          </Button>
        }
        onClose={() => setDialog(null)}
      >
        {dialog?.kind === 'component' && (
          <div className="st-settings-dialog">
            <dl className="st-kv">
              <dt>组件名称</dt>
              <dd>{dialog.component.name}</dd>
              <dt>版本</dt>
              <dd>{dialog.component.version}</dd>
              <dt>类型</dt>
              <dd>{dialog.component.type}</dd>
              <dt>输入</dt>
              <dd>{dialog.component.inputs}</dd>
              <dt>使用说明</dt>
              <dd>{dialog.component.description}</dd>
            </dl>
            <p className="st-hint">业务页面通过登记的组件引用固定版本，页面配置不会直接覆盖组件源码。</p>
          </div>
        )}
      </Modal>
    </section>
  )
}
