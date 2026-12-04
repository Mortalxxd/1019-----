import { useMemo, useState } from 'react'
import Icon from '../../../低代码平台/icons'
import { Button, Checkbox, Select, Textarea } from '../../../components/ds'
import { PAGE_CODE_EXAMPLE, type StudioPage } from '../../pageDesignData'

/**
 * 源码视图（对齐原型 `资源/page-code.js` 的 PageCodeEditor）：
 * 页面 HTML 与可视化配置分别保留；启用后使用端渲染这段 HTML，数据调用必须选自已登记 API。
 */

const MAX_HTML = 300000

interface PageSourceViewProps {
  page: StudioPage
  /** 已登记且启用的 API，供「允许调用的 API」选择 */
  apis: { id: string; name: string }[]
  onUpdate: (updater: (page: StudioPage) => StudioPage) => void
}

export default function PageSourceView({ page, apis, onUpdate }: PageSourceViewProps) {
  const saved = page.frontendCode
  const [enabled, setEnabled] = useState(saved?.enabled ?? false)
  const [apiIds, setApiIds] = useState<string[]>(saved?.apiIds ?? [])
  const [html, setHtml] = useState(saved?.html ?? PAGE_CODE_EXAMPLE)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(false)
  const [savedAt, setSavedAt] = useState('')

  const sizes = useMemo(() => `${html.length} / ${MAX_HTML} 字符`, [html.length])

  const validate = (): string[] => {
    const issues: string[] = []
    if (page.type === 'workflow') issues.push('流程页面保留系统表单与办理操作，专用前端请新建普通表单页面并通过事件关联流程')
    if (!html.trim()) issues.push('请填写页面 HTML 代码')
    if (html.length > MAX_HTML) issues.push(`页面代码最多 ${MAX_HTML} 字符`)
    const missing = apiIds.filter((id) => !apis.some((api) => api.id === id))
    if (missing.length) issues.push(`引用的 API 不存在或已停用：${missing.join('、')}`)
    return issues
  }

  const apply = () => {
    const issues = validate()
    if (issues.length) {
      setError(issues.join('；'))
      return
    }
    setError('')
    onUpdate((current) => ({
      ...current,
      frontendCode: { enabled, html, apiIds },
      // 启用前端代码时隐藏系统提交按钮，避免两套操作并存（与原型一致）
      settings: enabled ? { ...current.settings, hideSubmit: true } : current.settings,
    }))
    setSavedAt(new Date().toLocaleTimeString('zh-CN', { hour12: false }))
  }

  const loadExample = () => {
    if (html.trim() && html !== PAGE_CODE_EXAMPLE && !window.confirm('替换编辑区代码？已保存的版本不受影响。')) return
    setHtml(PAGE_CODE_EXAMPLE)
  }

  const previewDoc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src blob: data:; media-src blob: data:; font-src data:; connect-src 'none'"><script>
window.Platform = {
  context: async () => ({ app: '运输企业人事管理', page: ${JSON.stringify(page.name)}, env: '开发环境', note: '本地演示，未接入真实平台服务' }),
  callApi: async (apiId) => ({ status: 'success', apiId, note: '本地模拟，未发送真实请求' }),
  query: async (operationId) => ({ status: 'unknown', operationId }),
  navigate: async (pageId) => { throw new Error('本地演示不支持页面跳转：' + pageId) },
  file: async () => { throw new Error('本地演示不提供文件服务') },
  downloadText: async () => { throw new Error('本地演示不提供下载服务') },
  downloadFile: async () => { throw new Error('本地演示不提供下载服务') }
};
</script>${html}`

  return (
    <div className="st-page-code">
      <section className="st-code-card">
        <header className="st-code-head">
          <div>
            <h3>页面代码</h3>
            <p>页面代码和可视化配置分别保留；启用后，使用端呈现这里的 HTML。数据调用须选择已登记 API。</p>
          </div>
          <span className="st-code-size">{sizes}</span>
        </header>

        <Checkbox
          label="此页面由前端代码呈现"
          checked={enabled}
          onChange={(next) => setEnabled(next)}
        />

        <label className="st-field is-span">
          <span className="st-field-label">允许调用的 API</span>
          <Select
            ariaLabel="允许调用的 API"
            placeholder="选择已登记的 API"
            value=""
            onChange={(nextValue) => {
              if (nextValue && !apiIds.includes(nextValue)) setApiIds([...apiIds, nextValue])
            }}
            options={[
              { label: '选择已登记的 API', value: '' },
              ...apis.filter((api) => !apiIds.includes(api.id)).map((api) => ({ label: `${api.name} · ${api.id}`, value: api.id })),
            ]}
          />
          <div className="st-code-chips">
            {apiIds.length ? (
              apiIds.map((id) => (
                <span className="st-code-chip" key={id}>
                  {apis.find((api) => api.id === id)?.name ?? id}
                  <button type="button" aria-label={`移除 ${id}`} onClick={() => setApiIds(apiIds.filter((item) => item !== id))}>
                    <Icon name="x" size={12} />
                  </button>
                </span>
              ))
            ) : (
              <span className="st-hint">尚未选择 API；页面里调用未登记的 API 会被拒绝</span>
            )}
          </div>
        </label>

        <label className="st-field is-span">
          <span className="st-field-label">页面 HTML 源码</span>
          <Textarea
            ariaLabel="页面 HTML 源码"
            className="st-code-input"
            rows={18}
            value={html}
            onChange={(nextValue) => {
              setHtml(nextValue)
              setSavedAt('')
            }}
          />
        </label>

        <div className="st-code-actions">
          <Button type="button" variant="tertiary" onClick={loadExample}>
            载入最小示例
          </Button>
          <Button type="button" variant="tertiary" onClick={() => setPreview((prev) => !prev)}>
            {preview ? '收起运行预览' : '运行预览'}
          </Button>
          <Button type="button" variant="primary" onClick={apply}>
            应用页面代码
          </Button>
        </div>

        {error && (
          <p className="st-model-error" role="alert">
            {error}
          </p>
        )}
        {!error && savedAt && <p className="st-hint">已于 {savedAt} 应用到草稿</p>}
      </section>

      {preview && (
        <section className="st-code-card">
          <header className="st-code-head">
            <div>
              <h3>运行预览</h3>
              <p>在沙箱 iframe 中执行这段 HTML；Platform 接口为本地模拟，不会访问真实服务。</p>
            </div>
          </header>
          <iframe className="st-code-frame" title={`${page.name} 运行预览`} sandbox="allow-scripts" srcDoc={previewDoc} />
        </section>
      )}
    </div>
  )
}
