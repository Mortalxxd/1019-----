import { useRef, useState } from 'react'
import { Button, Modal, Select, Tabs, buttonClass, message } from '../../components/ds'
import type { ProtoApp } from '../data'
import { STUDIO_PAGES } from '../pageDesignData'
import { deploymentUrl, tenantName, type Deployment } from '../releaseData'
import { useAppState } from '../studioState'

const ACCESS_TABS = ['正式应用', '测试应用', '门户预览'] as const
type AccessTab = (typeof ACCESS_TABS)[number]

/** 门户预览地址：原型另开一页只读门户，这里落到本应用的门户预览态 */
const previewUrlOf = (appId: string) =>
  `${window.location.origin}${window.location.pathname}#/runtime?app=${appId}&preview=1`

/** 可访问的业务页面（原型按页面权限过滤，这里取本应用已配置的表单/流程页） */
const ACCESS_PAGES = STUDIO_PAGES.filter((page) => page.type === 'workflow' || page.type === 'form').map((page) => ({
  id: page.id,
  name: page.name,
}))

async function copyText(url: string) {
  try {
    await navigator.clipboard.writeText(url)
    message.success('访问地址已复制')
  } catch {
    message.warning('浏览器未允许写入剪贴板，请手动复制访问地址')
  }
}

/**
 * 访问与体验：卡片「访问与体验」打开，原型是一张 860 宽的弹窗。
 *
 * 三种入口按原型分栏：正式应用 / 测试应用取企业部署；门户预览走「门户只读预览」权限。
 * 三个面板全部常驻叠放（AGENTS.md H1–H6），切换只看可见性，弹窗高度恒为最高页签。
 */
export default function AppAccessDialog({
  app,
  account,
  previewAllowed,
  onClose,
  onRelease,
}: {
  app: ProtoApp
  account: string
  /** 应用管理权限里的「门户只读预览」，由权限绑定页签保存后立即生效 */
  previewAllowed: boolean
  onClose: () => void
  onRelease: () => void
}) {
  const [tab, setTab] = useState<AccessTab>('正式应用')
  const panelsRef = useRef<HTMLDivElement>(null)

  const resetPanelScroll = (target: string) => {
    const panel = panelsRef.current?.querySelector<HTMLElement>(`[data-panel="${target}"]`)
    if (panel) panel.scrollTop = 0
  }
  const isActive = (name: AccessTab) => (tab === name ? ' is-active' : '')

  return (
    <Modal open size="xl" className="st-access-modal" title="访问与体验" footer={null} onClose={onClose}>
      <section className="st-access">
        <p className="st-access-sub">
          {app.title} · 正式与测试入口访问对应企业部署；门户预览使用示例数据，只读查看应用设计。
        </p>

        <Tabs
          ariaLabel="应用访问方式"
          value={tab}
          onChange={(next) => {
            setTab(next as AccessTab)
            resetPanelScroll(next)
          }}
          items={ACCESS_TABS.map((item) => ({ key: item, label: item }))}
        />

        <div className="st-tab-panels" ref={panelsRef}>
          <div className={`st-tab-panel${isActive('正式应用')}`} data-panel="正式应用">
            <DeploymentPane app={app} mode="production" canDesign={app.owner === account} onRelease={onRelease} />
          </div>
          <div className={`st-tab-panel${isActive('测试应用')}`} data-panel="测试应用">
            <DeploymentPane app={app} mode="test" canDesign={app.owner === account} onRelease={onRelease} />
          </div>
          <div className={`st-tab-panel${isActive('门户预览')}`} data-panel="门户预览">
            <PreviewPane app={app} previewAllowed={previewAllowed} />
          </div>
        </div>
      </section>
    </Modal>
  )
}

/** 正式应用 / 测试应用：有部署就列企业与版本，没有就给原型空态 */
function DeploymentPane({
  app,
  mode,
  canDesign,
  onRelease,
}: {
  app: ProtoApp
  mode: 'production' | 'test'
  canDesign: boolean
  onRelease: () => void
}) {
  const { deployments } = useAppState(app.id)
  const [selected, setSelected] = useState('')
  const [pageId, setPageId] = useState('')

  const isProduction = mode === 'production'
  const rows = deployments.filter((item) => item.env === mode && item.active)
  const current: Deployment | undefined = rows.find((item) => item.id === selected) ?? rows[0]
  const address = current ? deploymentUrl(current, app.id, pageId || undefined) : ''

  return (
    <div className="st-access-pane">
      <p>
        {isProduction
          ? '查看企业当前正在使用的正式版本，未发布的设计修改不会出现在此入口。'
          : '查看已部署的测试版本，用于真实测试提交与流程办理；测试记录与正式环境隔离。'}
      </p>
      {!rows.length ? (
        <div className="st-access-empty">
          <h3>{isProduction ? '尚无可用正式部署' : '尚无可用测试部署'}</h3>
          <p>
            {isProduction
              ? '完成测试、正式发布及企业初始化后，这里显示企业名称、版本、部署状态和访问地址。'
              : '在应用发布中选择企业并部署测试版本后，这里显示企业名称、测试版本和访问地址。'}
          </p>
          <p>应用的历史登记或市场发布记录不代表企业部署已经可用。</p>
          {canDesign ? (
            <Button type="button" variant="primary" onClick={onRelease}>
              管理发布与部署
            </Button>
          ) : (
            <p className="st-access-muted">请联系应用管理员检查部署情况；可切换“门户预览”查看已配置功能。</p>
          )}
        </div>
      ) : (
        current && (
          <>
            <div className="st-access-field">
              <span className="st-field-label">企业与版本</span>
              <Select
                ariaLabel="企业与版本"
                value={current.id}
                onChange={(next) => {
                  setSelected(next)
                  setPageId('')
                }}
                options={rows.map((item) => ({
                  label: `${tenantName(item.tenantId)} · ${item.version} · ${isProduction ? '正式' : '测试'}`,
                  value: item.id,
                }))}
              />
            </div>
            <dl className="st-access-meta">
              <dt>企业</dt>
              <dd>{tenantName(current.tenantId)}</dd>
              <dt>固定版本</dt>
              <dd>{current.version}</dd>
              <dt>部署状态</dt>
              <dd>已部署 · {isProduction ? '正式环境' : '测试环境'}</dd>
              <dt>部署时间</dt>
              <dd>{current.createdAt || '未记录'}</dd>
            </dl>
            <div className="st-access-field">
              <span className="st-field-label">打开位置</span>
              <Select
                ariaLabel="打开位置"
                value={pageId}
                onChange={setPageId}
                options={[
                  { label: '应用门户首页', value: '' },
                  ...ACCESS_PAGES.map((page) => ({ label: page.name, value: page.id })),
                ]}
              />
            </div>
            {!ACCESS_PAGES.length && (
              <p className="st-access-info">账号可进入门户，但没有获权业务页面。请在权限绑定中配置页面访问范围。</p>
            )}
            <div className="st-access-field">
              <span className="st-field-label">访问地址</span>
              <input className="inp" readOnly value={address} onFocus={(event) => event.target.select()} />
            </div>
            <div className="st-access-actions">
              <a className={buttonClass({ variant: 'primary' })} href={address} target="_blank" rel="noopener">
                {isProduction ? '新标签打开正式应用' : '新标签打开测试应用'}
              </a>
              <Button type="button" variant="tertiary" onClick={() => copyText(address)}>
                复制访问地址
              </Button>
            </div>
            <div className="st-access-pages">
              <h3>
                可访问功能 <small>{ACCESS_PAGES.length} 个页面</small>
              </h3>
              {ACCESS_PAGES.map((page) => (
                <div key={page.id}>
                  <span>{page.name}</span>
                  <a
                    href={deploymentUrl(current, app.id, page.id)}
                    target="_blank"
                    rel="noopener"
                    onClick={() => setPageId(page.id)}
                  >
                    打开页面
                  </a>
                </div>
              ))}
            </div>
            {isProduction && canDesign && (
              <div className="st-access-handoff">
                <span>将当前固定版本交给运营配置商品和套餐</span>
                <Button
                  type="button"
                  variant="tertiary"
                  onClick={() => message.info('运营交付包导出未在本演示中恢复')}
                >
                  导出运营交付包
                </Button>
              </div>
            )}
          </>
        )
      )}
    </div>
  )
}

/** 门户预览：只读示例数据，走「门户只读预览」权限 */
function PreviewPane({ app, previewAllowed }: { app: ProtoApp; previewAllowed: boolean }) {
  const [version, setVersion] = useState('design')
  const previewUrl = previewUrlOf(app.id)

  return (
    <div className="st-access-pane">
      <div className="st-access-preview">
        <h3>完整门户 · 只读预览</h3>
        <p>
          在新浏览器标签页查看门户菜单、页面布局、筛选和详情。只读预览不新增、修改或删除业务记录，也不执行流程、外部 API
          或通知。
        </p>
        {previewAllowed ? (
          <>
            <div className="st-access-field">
              <span className="st-field-label">预览版本</span>
              <Select
                ariaLabel="预览版本"
                value={version}
                onChange={setVersion}
                options={[{ label: '当前已保存设计', value: 'design' }]}
              />
            </div>
            <p className="st-access-sub">
              展示最近保存的设计，未保存修改不包含在内。 所有记录为自动生成的示例，不读取企业业务数据。
            </p>
            <div className="st-access-actions">
              <a className={buttonClass({ variant: 'primary' })} href={previewUrl} target="_blank" rel="noopener">
                新标签打开门户预览
              </a>
              <Button type="button" variant="tertiary" onClick={() => copyText(previewUrl)}>
                复制预览地址
              </Button>
            </div>
          </>
        ) : (
          <p className="st-access-error" role="alert">
            当前账号未获“门户只读预览”权限。请由应用管理员在应用设置 → 权限 → 应用管理权限中配置；企业业务角色不会因此取得应用设计访问权。
          </p>
        )}
        <p className="st-access-muted">需要提交表单或办理流程时，请进入已授权的“测试应用”。</p>
      </div>
    </div>
  )
}
