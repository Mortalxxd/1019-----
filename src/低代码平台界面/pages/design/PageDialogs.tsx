import { useState } from 'react'
import { Input, Modal, Tabs, message, Select, Button, Tag } from '../../../components/ds'
import {
  CREATE_TYPES,
  STUDIO_PAGES,
  type StudioPage,
  type StudioPageType,
} from '../../pageDesignData'
import FormPaper from './FormPaper'

/** 02 页面管理涉及的四个弹窗：新建/编辑页面、移除页面、转为流程页面、未保存修改；以及交互预览。 */

export interface PageFormValue {
  id?: string
  name: string
  group: string
  type: StudioPageType
  createPath: 'blank' | 'reuse' | 'standard' | 'excel'
  reuseModelId: string
}

const CREATE_PATHS = [
  { value: 'blank', label: '创建空白' },
  { value: 'reuse', label: '复用本应用数据模型' },
  { value: 'standard', label: '从标准表复制结构' },
  { value: 'excel', label: '从 Excel 创建表单' },
] as const

export function PageFormDialog({
  open,
  value,
  groups,
  onChange,
  onCancel,
  onSubmit,
}: {
  open: boolean
  value: PageFormValue | null
  groups: string[]
  onChange: (next: PageFormValue) => void
  onCancel: () => void
  onSubmit: () => void
}) {
  if (!value) return null
  const editing = Boolean(value.id)
  const paths = CREATE_PATHS.filter(
    (path) => value.type === 'form' || (path.value !== 'standard' && path.value !== 'excel'),
  ).map((path) =>
    path.value === 'blank'
      ? { ...path, label: value.type === 'workflow' ? '创建空白流程' : '创建空白表单' }
      : path,
  )
  const reusableModels = STUDIO_PAGES.map((page) => page.modelName).filter(
    (name, index, list) => list.indexOf(name) === index,
  )

  return (
    <Modal
      open={open}
      title={editing ? '编辑页面' : '新建页面'}
      size={value.createPath === 'standard' ? 'xl' : 'lg'}
      maskClosable={false}
      onClose={onCancel}
      footer={
        <>
          <Button type="button" variant="tertiary" onClick={onCancel}>
            取消
          </Button>
          <Button type="button" variant="primary" onClick={onSubmit} disabled={!value.name.trim()}>
            保存页面草稿
          </Button>
        </>
      }
    >
      <div className="st-dialog-form">
        <label className="st-field">
          <span className="st-field-label is-required">页面名称</span>
          <Input
            value={value.name}
            maxLength={60}
            onChange={(nextValue) => onChange({ ...value, name: nextValue })}
          />
        </label>

        {!editing && (
          <p className="st-dialog-note">
            {value.type === 'screen'
              ? '大屏不套用表单权限模板；请配置页面查看权限、门户和数据范围。'
              : value.createPath === 'reuse'
                ? '首次关联模型须在新页明确授权，不套用默认权限模板。'
                : '新页面默认权限：全体企业成员可提交；成员查看本人提交数据。创建后可在页面权限中调整。'}
          </p>
        )}

        <label className="st-field">
          <span className="st-field-label">所属分组</span>
          <Input
            list="st-page-groups"
            value={value.group}
            onChange={(nextValue) => onChange({ ...value, group: nextValue })}
          />
          <datalist id="st-page-groups">
            {groups.map((group) => (
              <option key={group} value={group} />
            ))}
          </datalist>
        </label>

        <label className="st-field">
          <span className="st-field-label">页面类型</span>
          <Select value={value.type} disabled={editing} onChange={(nextValue) => onChange({ ...value, type: nextValue as StudioPageType, createPath: 'blank' })} options={[...CREATE_TYPES.map((item) => ({ label: item.label, value: item.value }))]} />
        </label>

        {!editing && (value.type === 'form' || value.type === 'workflow') && (
          <label className="st-field">
            <span className="st-field-label">创建方式</span>
            <Select value={value.createPath} onChange={(nextValue) => onChange({ ...value, createPath: nextValue as PageFormValue['createPath'] })} options={[...paths.map((path) => ({ label: path.label, value: path.value }))]} />
          </label>
        )}

        {!editing && value.createPath === 'reuse' && (
          <>
            <label className="st-field">
              <span className="st-field-label is-required">本应用自有模型</span>
              <Select value={value.reuseModelId} onChange={(nextValue) => onChange({ ...value, reuseModelId: nextValue })} options={[{ label: '请选择', value: '' }, ...reusableModels.map((name) => ({ label: name, value: name }))]} />
            </label>
            <p className="st-dialog-note">
              引用相同模型，不复制记录。已有字段生成可搭建控件；实际权限与来源页取交集。原流程不复制。
            </p>
          </>
        )}

        {!editing && value.createPath === 'standard' && (
          <p className="st-dialog-note">只复制字段结构为应用自有模型，不复制原数据，也不直接读写原表；之后的结构调整由本应用维护。</p>
        )}

        {!editing && value.type === 'workflow' && (
          <p className="st-dialog-note">创建页面后，在「流程配置」选择新建或复制流程。空白创建时建立自有模型；复用时使用选定模型，不自动复制原流程。</p>
        )}

        {editing && (
          <p className="st-dialog-note">现有字段、数据模型、流程与历史记录保持关联。普通表单可通过「转为流程页面」入口转换。</p>
        )}
      </div>
    </Modal>
  )
}

export function RemovePageDialog({
  page,
  onCancel,
  onConfirm,
}: {
  page: StudioPage | null
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <Modal
      open={Boolean(page)}
      title="移除页面"
      size="sm"
      maskClosable={false}
      onClose={onCancel}
      footer={
        <>
          <Button type="button" variant="tertiary" onClick={onCancel}>
            取消
          </Button>
          <Button type="button" variant="primary" tone="danger" onClick={onConfirm}>
            确认移除
          </Button>
        </>
      }
    >
      <p className="st-dialog-text">
        确认从当前草稿移除「{page?.name}」？模型与已发布版本保留。有引用或业务数据的页面不能直接移除。
      </p>
    </Modal>
  )
}

export function ConvertPageDialog({
  page,
  onCancel,
  onConfirm,
}: {
  page: StudioPage | null
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <Modal
      open={Boolean(page)}
      title="转为流程页面"
      size="lg"
      maskClosable={false}
      onClose={onCancel}
      footer={
        <>
          <Button type="button" variant="tertiary" onClick={onCancel}>
            取消
          </Button>
          <Button type="button" variant="primary" onClick={onConfirm}>
            确认转换
          </Button>
        </>
      }
    >
      <div className="st-dialog-form">
        <p className="st-dialog-text">将「{page?.name}」转为流程页面，并创建本页默认流程。</p>
        <dl className="st-dialog-detail">
          <div>
            <dt>页面编号</dt>
            <dd className="mono">{page?.id}</dd>
          </div>
          <div>
            <dt>沿用模型</dt>
            <dd>{page?.modelName}</dd>
          </div>
        </dl>
        <p className="st-dialog-text">尚无环境业务记录。</p>
        <p className="st-dialog-note">
          保留原页面、模型、字段和已有记录。仅改变当前草稿；发布新版本后，新提交才进入流程，旧记录不会自动补发审批。
        </p>
      </div>
    </Modal>
  )
}

export function DiscardDialog({
  open,
  onKeepEditing,
  onDiscard,
  onSave,
}: {
  open: boolean
  onKeepEditing: () => void
  onDiscard: () => void
  onSave: () => void
}) {
  return (
    <Modal
      open={open}
      title="当前应用有未保存修改"
      size="sm"
      maskClosable={false}
      onClose={onKeepEditing}
      footer={
        <>
          <Button type="button" variant="tertiary" onClick={onKeepEditing}>
            继续编辑
          </Button>
          <Button type="button" variant="tertiary" onClick={onDiscard}>
            放弃本次修改
          </Button>
          <Button type="button" variant="primary" onClick={onSave}>
            保存并继续
          </Button>
        </>
      }
    >
      <p className="st-dialog-text">保存当前修改后继续，或放弃本次未保存修改；原已保存草稿仍保留。</p>
    </Modal>
  )
}

export function InteractivePreview({
  page,
  open,
  onClose,
}: {
  page: StudioPage | null
  open: boolean
  onClose: () => void
}) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [values, setValues] = useState<Record<string, string>>({})

  if (!page) return null

  const missing = page.fields.find(
    (field) => field.required && field.state !== 'hidden' && !String(values[field.key] ?? '').trim(),
  )

  const handleSubmit = () => {
    if (missing) {
      message.warning(`请填写「${missing.label}」`)
      return
    }
    message.success('预览提交通过校验；预览不写入业务数据')
  }

  return (
    <Modal
      open={open}
      title={<span className="st-dialog-title">{page.name}<Tag>交互预览</Tag></span>}
      description="按当前草稿检查填写体验；预览不会提交业务数据。"
      size="xl"
      onClose={onClose}
      footer={
        <Button type="button" variant="tertiary" onClick={onClose}>
          关闭预览
        </Button>
      }
    >
      <div className="st-preview-modal">
        <div className="st-preview-modal-bar">
                <Tabs
                  variant="segment"
                  ariaLabel="预览终端"
                  value={device}
                  onChange={(key) => setDevice(key as 'desktop' | 'mobile')}
                  items={[
                    { key: 'desktop', icon: 'device-desktop', ariaLabel: 'PC 预览' },
                    { key: 'mobile', icon: 'device-mobile', ariaLabel: '手机预览' },
                  ]}
                />
        </div>
        <div className="st-preview-modal-stage">
          <FormPaper
            page={page}
            mode="runtime"
            device={device}
            values={values}
            onValueChange={(key, value) => setValues((current) => ({ ...current, [key]: value }))}
            onSubmit={handleSubmit}
            onCancel={onClose}
          />
        </div>
      </div>
    </Modal>
  )
}
