import Icon from '../../../低代码平台/icons'
import { Input, Select, Textarea, Button } from '../../../components/ds'
import type { StudioField, StudioPage } from '../../pageDesignData'

/**
 * 页面纸张：预览态、画布态、运行态共用同一份字段渲染，
 * 保证「页面预览」看到的就是画布上排的组件，不另写一套。
 */

export type PaperMode = 'preview' | 'canvas' | 'runtime'

/** 数据展示组件在画布上的说明文案 */
const VISUAL_HINTS: Record<string, string> = {
  'visual:text': '展示一段固定或取数的文本',
  'visual:image': '展示图片或图组',
  'visual:clock': '当前时间与时区',
  'visual:panel': '装饰性容器与背景',
  'visual:metric': '单个指标的数值与环比',
  'visual:ranking': '按数值排序的榜单',
  'visual:table': '取数后的明细表格',
  'visual:progress': '进度环或进度条',
  'visual:bar': '柱形对比',
  'visual:line': '趋势折线',
  'visual:donut': '环形占比',
  'visual:pie': '饼图占比',
  'visual:area': '面积趋势',
  'visual:scatter': '散点相关性',
  'visual:stacked': '堆叠柱形',
  'visual:map': '区域分布地图',
}

interface FormPaperProps {
  page: StudioPage
  mode: PaperMode
  device: 'desktop' | 'mobile'
  selectedField?: string
  onFieldAction?: (action: string, fieldId: string) => void
  values?: Record<string, string>
  onValueChange?: (key: string, value: string) => void
  onSubmit?: () => void
  onCancel?: () => void
  /** 页脚提示文案；不传时按模式给默认值 */
  hint?: string
}

function FieldControl({
  field,
  mode,
  values,
  onValueChange,
}: {
  field: StudioField
  mode: PaperMode
  values?: Record<string, string>
  onValueChange?: (key: string, value: string) => void
}) {
  const value = values?.[field.key] ?? ''
  const readOnly = mode !== 'runtime' || field.state === 'readonly'
  const disabled = field.state === 'disabled'

  // 数据展示类组件（visual:*）：画布与预览都按占位呈现，属性面板下一轮接入
  if (field.type.startsWith('visual:')) {
    return (
      <div className="st-visual-placeholder">
        <strong>{field.label}</strong>
        <span>{VISUAL_HINTS[field.type] ?? '数据展示组件'}</span>
      </div>
    )
  }

  if (field.type === 'upload' || field.type === 'image') {
    if (readOnly) {
      return (
        <div className="st-upload-box">
          <Icon name="upload" size={16} />
          <span>{mode === 'canvas' ? '点击上传' : `上传${field.label}`}</span>
          <small>图片 / PDF</small>
        </div>
      )
    }
    return (
      <button type="button" className="st-upload-box">
        <Icon name="upload" size={16} />
        <span>点击上传</span>
        <small>图片 / PDF</small>
      </button>
    )
  }

  if (field.type === 'select' || field.type === 'multiselect') {
    if (readOnly) {
      return <div className="st-input-preview">{`请选择${field.label}`}</div>
    }
    return (
      <Select
        ariaLabel={field.label}
        value={String(value ?? '')}
        placeholder={`请选择${field.label}`}
        onChange={(nextValue) => onValueChange?.(field.key, nextValue)}
        options={[
          { label: `请选择${field.label}`, value: '' },
          ...(field.options ?? []).map((option) => ({ label: option, value: option })),
        ]}
      />
    )
  }

  if (field.type === 'textarea') {
    if (readOnly) {
      return <div className="st-input-preview is-textarea">{field.placeholder || `请输入${field.label}`}</div>
    }
    return (
      <Textarea
        rows={3}
        ariaLabel={field.label}
        placeholder={field.placeholder}
        value={String(value ?? '')}
        onChange={(nextValue) => onValueChange?.(field.key, nextValue)}
      />
    )
  }

  if (readOnly) {
    return <div className="st-input-preview">{field.placeholder || `请输入${field.label}`}</div>
  }

  return (
    <Input
      ariaLabel={field.label}
      type={field.type === 'number' ? 'number' : 'text'}
      placeholder={field.placeholder}
      disabled={disabled || field.state === 'readonly'}
      value={String(value ?? '')}
      onChange={(nextValue) => onValueChange?.(field.key, nextValue)}
    />
  )
}

export default function FormPaper({
  page,
  mode,
  device,
  selectedField,
  onFieldAction,
  values,
  onValueChange,
  onSubmit,
  onCancel,
  hint,
}: FormPaperProps) {
  const runtime = mode === 'runtime'
  const showSubmit = mode !== 'canvas' && (page.type === 'workflow' || (page.type === 'form' && !page.settings.hideSubmit))

  return (
    <div className="st-paper-wrap">
      <div className={`st-form-paper${device === 'mobile' ? ' is-mobile' : ''}`}>
      <div className="st-paper-head">
        <span className="st-paper-emblem" aria-hidden="true">
          <Icon name="users" />
        </span>
        <h2>{page.name}</h2>
        <p>{page.id === 'page-mvxl38tgopi' ? '请核对您的信息并提交相关材料。' : '请按实际业务情况填写。'}</p>
      </div>

      {page.id === 'page-mvxl38tgopi' && false && (
        <div className="st-identity-note">
          <Icon name="shield" size={16} />
          <span>
            预登记信息匹配＋手机短信验证码
            <small>核验一致性后填写，无需先登录系统账号</small>
          </span>
        </div>
      )}

      <div className="st-form-grid">
        {page.fields.map((field) => {
          const state = field.state ?? 'normal'
          if (state === 'hidden') return null
          const active = mode === 'canvas' && selectedField === field.id
          const control = (
            <>
              <span className={`st-field-label${field.required ? ' is-required' : ''}`}>{field.label}</span>
              <FieldControl field={field} mode={mode} values={values} onValueChange={onValueChange} />
              {active && (
                <span className="st-field-tools">
                  {[
                    { key: 'move-up', label: '上移', icon: 'arrow-up' },
                    { key: 'move-down', label: '下移', icon: 'arrow-down' },
                    { key: 'copy', label: '复制', icon: 'copy' },
                    { key: 'remove', label: '移除', icon: 'trash' },
                  ].map((tool) => (
                    <button
                      key={tool.key}
                      type="button"
                      title={tool.label}
                      aria-label={`${tool.label}${field.label}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        onFieldAction?.(tool.key, field.id)
                      }}
                    >
                      <Icon name={tool.icon} size={12} />
                    </button>
                  ))}
                </span>
              )}
            </>
          )

          if (mode !== 'canvas') {
            return (
              <div key={field.id} className="st-field">
                {control}
              </div>
            )
          }

          return (
            <div
              key={field.id}
              className={`st-field st-canvas-field${active ? ' is-selected' : ''}`}
              role="button"
              tabIndex={0}
              onClick={() => onFieldAction?.('select', field.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onFieldAction?.('select', field.id)
                }
              }}
            >
              {control}
            </div>
          )
        })}
      </div>

      {showSubmit && (
        <div className="st-paper-foot">
          {page.type === 'workflow' && (
            <Button type="button" variant="tertiary" disabled={!runtime} onClick={onCancel}>
              {page.settings.workflowButtons.cancelLabel}
            </Button>
          )}
          <Button type="button" variant="primary" disabled={!runtime} onClick={onSubmit}>
            {page.type === 'workflow' ? page.settings.workflowButtons.submitLabel : '保存数据'}
          </Button>
        </div>
      )}
      </div>
      {showSubmit && (
        <p className="st-paper-hint">{hint ?? (runtime ? '预览中不写入业务数据' : '填写体验请打开预览')}</p>
      )}
    </div>
  )
}
