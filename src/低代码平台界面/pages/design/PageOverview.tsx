import Icon from '../../../低代码平台/icons'
import { Tabs, Steps, Button } from '../../../components/ds'
import { PAGE_TYPE_DESC, PAGE_TYPE_LABEL, type StudioPage } from '../../pageDesignData'
import FormPaper from './FormPaper'

/** 页面预览态：左预览 + 右页面信息/业务链路，对齐原型 `.page-overview`。 */

interface PageOverviewProps {
  page: StudioPage
  device: 'desktop' | 'mobile'
  onDevice: (device: 'desktop' | 'mobile') => void
  onEdit: () => void
  onDelete: () => void
  onConvert: () => void
  onPreview: () => void
  onConfigureFlow: () => void
}

export default function PageOverview({
  page,
  device,
  onDevice,
  onEdit,
  onDelete,
  onConvert,
  onPreview,
  onConfigureFlow,
}: PageOverviewProps) {
  const chain = page.nodes.filter((node) => node.type !== 'start' && node.type !== 'end')
  const editLabel =
    page.type === 'workflow' ? '编辑流程页面' : page.type === 'form' ? '编辑表单' : page.type === 'screen' ? '编辑大屏' : '查看历史配置'

  return (
    <div className="st-page-workspace">
      <div className="st-page-ws-head">
        <div>
          <h2 className="st-page-ws-title">
            {page.name}
            <span className={`tag ${page.type === 'workflow' ? 'is-purple' : 'is-blue'} st-page-type`}>
              {PAGE_TYPE_LABEL[page.type]}
            </span>
          </h2>
          <p className="st-page-ws-desc">{PAGE_TYPE_DESC[page.type]}</p>
        </div>
        <div className="st-head-actions">
          {page.type !== 'system' && (
            <Button type="button" variant="text" tone="danger" onClick={onDelete}>
              删除页面
            </Button>
          )}
          {page.type === 'form' && (
            <Button type="button" variant="tertiary" onClick={onConvert}>
              转为流程页面
            </Button>
          )}
          <Button type="button" variant="primary" onClick={onEdit}>
            <Icon name="edit" size={14} />
            {editLabel}
          </Button>
        </div>
      </div>

      <div className="st-overview">
        <div className="st-overview-preview">
          <div className="st-preview-toolbar">
            <span className="st-preview-label">
              <span className="st-green-dot" aria-hidden="true" />
              页面预览
            </span>
            <Tabs
              variant="segment"
              ariaLabel="预览终端"
              value={device}
              onChange={(key) => onDevice(key as 'desktop' | 'mobile')}
              items={[
                { key: 'desktop', icon: 'device-desktop', ariaLabel: 'PC 预览' },
                { key: 'mobile', icon: 'device-mobile', ariaLabel: '手机预览' },
              ]}
            />
            <Button type="button" variant="text" size="small" onClick={onPreview}>
              <Icon name="eye" size={14} />
              交互预览
            </Button>
          </div>

          <div className="st-preview-stage">
            <FormPaper page={page} mode="preview" device={device} />
          </div>
        </div>

        <aside className="st-page-summary" aria-label="页面信息与业务链路">
          <h3>页面信息</h3>
          <dl>
            <div>
              <dt>页面版本</dt>
              <dd>{page.pageVersion}</dd>
            </div>
            {page.type === 'workflow' && (
              <div>
                <dt>流程版本</dt>
                <dd>{page.flowVersion}</dd>
              </div>
            )}
            <div>
              <dt>绑定模型</dt>
              <dd>{page.modelName}</dd>
            </div>
            <div>
              <dt>目标终端</dt>
              <dd>PC · 移动端</dd>
            </div>
          </dl>

          <div className="st-summary-divider" />

          <h3>业务链路</h3>
          <Steps
            type="dot"
            direction="vertical"
            current={chain.length}
            items={chain.map((node) => ({
              title: node.name,
              description: node.actor || '系统按配置处理',
            }))}
          />
          {page.type === 'workflow' && (
            <button type="button" className="st-link-button" onClick={onConfigureFlow}>
              配置流程 <span aria-hidden="true">→</span>
            </button>
          )}

          <div className="st-summary-tip">
            <Icon name="shield" size={14} />
            <span>页面权限与办理节点共同约束字段和动作。</span>
          </div>
        </aside>
      </div>
    </div>
  )
}
