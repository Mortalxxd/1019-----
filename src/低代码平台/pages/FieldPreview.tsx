import { useState } from 'react'
import Select from '../../components/Select'
import Icon from '../icons'
import type { LcField } from '../types'

function Options({ field, multiple }: { field: LcField; multiple: boolean }) {
  const options = field.options?.length ? field.options : ['选项一', '选项二']
  return (
    <div className="ds-check-row">
      {options.map((option, index) => (
        <label className="ds-check-item" key={`${option}-${index}`}>
          <input
            type={multiple ? 'checkbox' : 'radio'}
            name={field.id}
            className={multiple ? 'ds-checkbox' : 'ds-radio'}
            defaultChecked={index === 0}
          />
          <span>{option}</span>
        </label>
      ))}
    </div>
  )
}

function UploadTile({ field, icon, hint }: { field: LcField; icon: string; hint: string }) {
  return (
    <div className="lc-upload-field">
      <Icon name={icon} size={18} />
      <span>{field.placeholder || '点击上传'}</span>
      <small>{hint}</small>
    </div>
  )
}

export function FieldControl({ field, disabled = false }: { field: LcField; disabled?: boolean }) {
  const [text, setText] = useState(field.defaultValue ?? '')
  const [date, setDate] = useState('')
  const [dateEnd, setDateEnd] = useState('')
  const [selectValue, setSelectValue] = useState('')
  const [multiValue, setMultiValue] = useState<string[]>([])
  const [rating, setRating] = useState(0)
  const options = field.options?.length ? field.options : ['选项一', '选项二']

  switch (field.kind) {
    case 'section':
      return (
        <div className="lc-field-section">
          <span />
          <strong>{field.label || '分组标题'}</strong>
        </div>
      )
    case 'divider':
      return <div className="lc-field-divider" />
    case 'description':
      return <p className="lc-field-description">{field.description || '这里是一段说明文字，用于补充填写要求。'}</p>
    case 'layout':
      return (
        <div className="lc-field-layout">
          <span>布局区域<small>拖入的组件按分栏排列</small></span>
          <span>布局区域<small>布局不能嵌套布局</small></span>
        </div>
      )
    case 'list':
      return (
        <div className="lc-subform is-table">
          <div className="lc-subform-head">
            <span>明细项</span>
            <span>数量</span>
            <span>备注</span>
          </div>
          <div className="lc-subform-row">
            <span>示例明细</span>
            <span>1</span>
            <span>—</span>
          </div>
          <button type="button" className="lc-subform-add">
            <Icon name="plus" size={13} />
            添加一行
          </button>
        </div>
      )
    case 'textarea':
      return (
        <textarea
          className="mdl-textarea lc-textarea"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={field.placeholder}
          disabled={disabled}
          aria-label={field.label}
        />
      )
    case 'richtext':
      return (
        <div className="lc-rich">
          <div className="lc-rich-toolbar">
            <span>B</span>
            <span>I</span>
            <span>U</span>
            <span>链接</span>
          </div>
          <textarea className="mdl-textarea lc-textarea" placeholder={field.placeholder} disabled={disabled} aria-label={field.label} />
        </div>
      )
    case 'number':
      return (
        <label className="inp">
          <input
            type="number"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={field.placeholder}
            disabled={disabled}
            aria-label={field.label}
          />
        </label>
      )
    case 'select':
      return (
        <Select
          ariaLabel={field.label}
          value={selectValue}
          placeholder={field.placeholder || '请选择'}
          options={options.map((option) => ({ label: option, value: option }))}
          onChange={(value) => setSelectValue(String(value))}
          disabled={disabled}
        />
      )
    case 'multiselect':
      return (
        <Select
          ariaLabel={field.label}
          multiple
          value={multiValue}
          placeholder={field.placeholder || '请选择（可多选）'}
          options={options.map((option) => ({ label: option, value: option }))}
          onChange={(value) => setMultiValue(Array.isArray(value) ? value : [String(value)])}
          disabled={disabled}
        />
      )
    case 'radio':
      return <Options field={field} multiple={false} />
    case 'checkbox':
      return <Options field={field} multiple />
    case 'date':
      return (
        <label className="inp">
          <Icon name="calendar" size={14} />
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            disabled={disabled}
            aria-label={field.label}
          />
        </label>
      )
    case 'daterange':
      return (
        <div className="lc-field-range">
          <label className="inp">
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} disabled={disabled} aria-label={`${field.label}开始`} />
          </label>
          <span className="lc-field-range-sep">至</span>
          <label className="inp">
            <input type="date" value={dateEnd} onChange={(event) => setDateEnd(event.target.value)} disabled={disabled} aria-label={`${field.label}结束`} />
          </label>
        </div>
      )
    case 'person':
      return (
        <label className="inp">
          <Icon name="person" size={14} />
          <input value={text} onChange={(event) => setText(event.target.value)} placeholder={field.placeholder} disabled={disabled} aria-label={field.label} />
        </label>
      )
    case 'department':
      return (
        <label className="inp">
          <Icon name="building" size={14} />
          <input value={text} onChange={(event) => setText(event.target.value)} placeholder={field.placeholder} disabled={disabled} aria-label={field.label} />
        </label>
      )
    case 'cascade':
      return (
        <label className="inp">
          <input value={text} onChange={(event) => setText(event.target.value)} placeholder={field.placeholder} disabled={disabled} aria-label={field.label} />
          <Icon name="chevrons" size={13} />
        </label>
      )
    case 'location':
      return (
        <label className="inp">
          <Icon name="map-pin" size={14} />
          <input value={text} onChange={(event) => setText(event.target.value)} placeholder={field.placeholder} disabled={disabled} aria-label={field.label} />
          <span className="lc-field-inline-btn">定位</span>
        </label>
      )
    case 'address':
      return (
        <label className="inp">
          <Icon name="address" size={14} />
          <input value={text} onChange={(event) => setText(event.target.value)} placeholder={field.placeholder} disabled={disabled} aria-label={field.label} />
        </label>
      )
    case 'rating':
      return (
        <div className="lc-field-rating" role="group" aria-label={field.label}>
          {[1, 2, 3, 4, 5].map((score) => (
            <button
              key={score}
              type="button"
              className={`lc-field-star${score <= rating ? ' is-on' : ''}`}
              onClick={() => setRating(score)}
              disabled={disabled}
              aria-label={`${score} 分`}
            >
              <Icon name="star" size={16} />
            </button>
          ))}
          <span className="lc-field-rating-value">{rating ? `${rating} 分` : '未评分'}</span>
        </div>
      )
    case 'signature':
      return (
        <div className="lc-field-signature">
          <Icon name="pencil" size={16} />
          <span>点击此处手写签名</span>
          <small>签名保存在本地评审数据里，不接入 CA 证书</small>
        </div>
      )
    case 'seal':
      return (
        <div className="lc-field-seal">
          <Icon name="certificate" size={16} />
          <span>点击盖章</span>
          <small>电子签章需绑定印章服务后才能使用</small>
        </div>
      )
    case 'image':
      return <UploadTile field={field} icon="photo" hint="支持 JPG、PNG，单个不超过 20MB" />
    case 'upload':
      return <UploadTile field={field} icon="upload" hint="支持 PDF、JPG、PNG，单个不超过 50MB" />
    case 'text':
    default:
      return (
        <label className="inp">
          <input value={text} onChange={(event) => setText(event.target.value)} placeholder={field.placeholder} disabled={disabled} aria-label={field.label} />
        </label>
      )
  }
}

export default function FieldPreview({ field }: { field: LcField }) {
  const inline = field.kind === 'section' || field.kind === 'divider' || field.kind === 'description' || field.kind === 'layout'
  if (inline) {
    return (
      <div className={`lc-form-field${field.span === 2 ? ' is-span-2' : ''}`}>
        <FieldControl field={field} />
      </div>
    )
  }
  return (
    <div className={`lc-form-field${field.span === 2 ? ' is-span-2' : ''}`}>
      <span className="lc-form-label">
        {field.label}
        {field.required && <i className="lc-required">*</i>}
      </span>
      <FieldControl field={field} />
      {field.description && <span className="lc-form-hint">{field.description}</span>}
    </div>
  )
}
