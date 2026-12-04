import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Tag, message } from '../../components/ds'
import Icon from '../../低代码平台/icons'
import { APPS } from '../data'
import { STUDIO_PAGES, type StudioPage } from '../pageDesignData'
import { MANAGE_TENANTS, tenantName } from '../appManageData'
import FormPaper from './design/FormPaper'

/**
 * 08-企业应用：应用在企业里的运行态。
 * 两种来源：访问与体验的「门户预览」（`preview=1`，只读示例数据），以及正式/测试入口带企业与环境。
 * 顶栏结构按原型：应用名 + 「企业 · 环境 · 版本」+ 电脑/手机 + 刷新 + 返回应用管理。
 */
export default function RuntimePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const app = useMemo(
    () => APPS.find((item) => item.id === searchParams.get('app')) ?? APPS[0],
    [searchParams],
  )
  /** 门户预览：只读示例数据，不提交、不写业务记录 */
  const isPreview = searchParams.get('preview') === '1'
  const tenantId = searchParams.get('tenant') ?? MANAGE_TENANTS[0].id
  const envParam = searchParams.get('env')
  const isProduction = envParam === 'production'
  const version = searchParams.get('version') ?? (isProduction ? '1.0.0' : '1.0.0-test.1')
  const envText = isPreview
    ? '门户预览 · 只读 · 示例数据'
    : envParam
      ? `${tenantName(tenantId)} · ${isProduction ? '正式环境' : '测试环境'} · ${version}`
      : '本地演示 · 设计草稿'

  const pages = useMemo<StudioPage[]>(
    () => STUDIO_PAGES.filter((page) => page.type === 'workflow' || page.type === 'form'),
    [],
  )
  const [activePageId, setActivePageId] = useState(pages[0]?.id ?? '')
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [values, setValues] = useState<Record<string, string>>({})
  const activePage = pages.find((page) => page.id === activePageId)

  return (
    <div className="st-runtime">
      <header className="st-runtime-bar">
        <div className="st-runtime-identity">
          <strong>{app.title}</strong>
          <span>{envText}</span>
        </div>
        <div className="st-runtime-actions">
          <div className="st-runtime-device" role="group" aria-label="终端">
            <button
              type="button"
              className={`st-icon-btn${device === 'desktop' ? ' is-selected' : ''}`}
              aria-label="电脑"
              aria-pressed={device === 'desktop'}
              onClick={() => setDevice('desktop')}
            >
              <Icon name="grid" />
            </button>
            <button
              type="button"
              className={`st-icon-btn${device === 'mobile' ? ' is-selected' : ''}`}
              aria-label="手机"
              aria-pressed={device === 'mobile'}
              onClick={() => setDevice('mobile')}
            >
              <Icon name="smartphone" />
            </button>
          </div>
          <Button
            type="button"
            variant="tertiary"
            size="small"
            onClick={() => {
              setValues({})
              message.success('已刷新当前页面')
            }}
          >
            刷新
          </Button>
          <Button type="button" variant="tertiary" size="small" onClick={() => navigate('/apps')}>
            返回应用管理
          </Button>
        </div>
      </header>

      <div className="st-runtime-body">
        <nav className="st-runtime-nav" aria-label="应用页面">
          <span className="st-runtime-nav-title">页面</span>
          {pages.map((page) => (
            <button
              key={page.id}
              type="button"
              className={`st-runtime-nav-item${page.id === activePageId ? ' is-active' : ''}`}
              onClick={() => {
                setActivePageId(page.id)
                setValues({})
              }}
            >
              <Icon name={page.type === 'workflow' ? 'sitemap' : 'file-text'} size={14} />
              {page.name}
            </button>
          ))}
        </nav>
        <main className="st-runtime-main">
          {activePage ? (
            <FormPaper
              page={activePage}
              mode={isPreview ? 'preview' : 'runtime'}
              device={device}
              values={values}
              onValueChange={(key, value) => setValues((prev) => ({ ...prev, [key]: value }))}
              onSubmit={() =>
                isPreview
                  ? message.info('只读预览不执行提交流程，也不写入业务记录')
                  : message.success('已提交并进入流程办理（演示环境不写入真实数据）')
              }
              onCancel={() => setValues({})}
              hint={
                isPreview
                  ? '只读预览：可浏览页面与示例记录，不新增、修改或删除业务记录，也不执行流程、外部 API 或通知'
                  : '演示环境不写入真实业务数据'
              }
            />
          ) : (
            <div className="st-runtime-empty">
              <Tag tone="blue">未配置页面</Tag>
              <p>该应用还没有可访问的业务页面。</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
