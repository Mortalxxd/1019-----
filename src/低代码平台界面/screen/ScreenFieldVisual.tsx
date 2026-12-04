/**
 * 大屏里的 22 类表单控件预览。
 *
 * 原型「页面设计 → 大屏设计」的组件库把表单控件与数据展示放在同一套左栏里，
 * 点进画布后控件以只读形态呈现（录入发生在运行时）。这里用中台控件绘制，
 * 不接数据、不提交，保证「点一下就能看到实物」，而不是空白占位。
 */

import Icon from '../../低代码平台/icons'
import {
  CheckboxGroup,
  DatePicker,
  Input,
  RadioGroup,
  Select,
  Tag,
  Textarea,
} from '../../components/ds'
import { screenThemeOf, type ScreenComponent } from './screenData'

const OPTIONS = [
  { label: '选项一', value: 'a' },
  { label: '选项二', value: 'b' },
]

const PEOPLE = [
  { label: '林悦 · 应用管理员', value: 'lin' },
  { label: '孙岚 · 运营专员', value: 'sun' },
]

const DEPARTMENTS = [
  { label: '安全监管科', value: 'safety' },
  { label: '运输管理科', value: 'transport' },
]

function Placeholder({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="sc-fv-placeholder">
      <Icon name={icon} size={20} />
      <span>{text}</span>
    </div>
  )
}

export default function ScreenFieldVisual({
  component,
  themeKey,
}: {
  component: ScreenComponent
  themeKey: string
}) {
  const preset = screenThemeOf(themeKey)
  const placeholder = component.placeholder || '请输入'
  const custom = (component.options ?? []).map((label, index) => ({ label, value: `o${index + 1}` }))
  const options = custom.length >= 2 ? custom : OPTIONS

  const control = (() => {
    switch (component.type) {
      case 'fc-text':
        return <Input placeholder={placeholder} />
      case 'fc-textarea':
        return <Textarea rows={3} placeholder={placeholder} />
      case 'fc-number':
        return <Input placeholder={placeholder} />
      case 'fc-radio':
        return <RadioGroup options={options} defaultValue={options[0]?.value} direction="horizontal" name={`sc-${component.id}`} />
      case 'fc-checkbox':
        return <CheckboxGroup options={options} defaultValue={[options[0]?.value ?? '']} direction="horizontal" />
      case 'fc-select':
        return <Select placeholder={placeholder} options={options} value="" onChange={() => undefined} ariaLabel={component.title} />
      case 'fc-multiselect':
        return (
          <Select
            multiple
            placeholder={placeholder}
            options={options}
            value={[]}
            onChange={() => undefined}
            ariaLabel={component.title}
          />
        )
      case 'fc-person':
        return <Select placeholder="请选择人员" options={PEOPLE} value="" onChange={() => undefined} ariaLabel={component.title} />
      case 'fc-department':
        return (
          <Select placeholder="请选择部门" options={DEPARTMENTS} value="" onChange={() => undefined} ariaLabel={component.title} />
        )
      case 'fc-date':
        return <DatePicker placeholder="选择日期" disabled />
      case 'fc-daterange':
        return (
          <div className="sc-fv-range">
            <DatePicker placeholder="开始日期" disabled />
            <span className="sc-fv-range-sep">至</span>
            <DatePicker placeholder="结束日期" disabled />
          </div>
        )
      case 'fc-image':
        return <Placeholder icon="photo" text="上传图片" />
      case 'fc-upload':
        return <Placeholder icon="upload" text="上传附件" />
      case 'fc-rating':
        return (
          <div className="sc-fv-rating">
            {[0, 1, 2, 3, 4].map((index) => (
              <Icon key={index} name="star" size={18} variant={index < 3 ? 'filled' : 'outline'} />
            ))}
          </div>
        )
      case 'fc-layout':
        return <Placeholder icon="layout-grid" text="布局容器" />
      case 'fc-list':
        return (
          <div className="sc-fv-list">
            <div className="sc-fv-list-head">
              <span>名称</span>
              <span>状态</span>
              <span>操作</span>
            </div>
            {[
              ['示例记录一', '正常'],
              ['示例记录二', '待处理'],
            ].map(([name, status]) => (
              <div className="sc-fv-list-row" key={name}>
                <span>{name}</span>
                <span>
                  <Tag tone={status === '正常' ? 'green' : 'orange'}>{status}</Tag>
                </span>
                <span className="sc-fv-list-action">查看</span>
              </div>
            ))}
          </div>
        )
      case 'fc-cascade':
        return <Select placeholder="请选择（逐级）" options={OPTIONS} value="" onChange={() => undefined} ariaLabel={component.title} />
      case 'fc-location':
        return <Placeholder icon="map-pin" text="选择定位" />
      case 'fc-signature':
        return <Placeholder icon="pencil" text="手写签名区" />
      case 'fc-richtext':
        return (
          <div className="sc-fv-richtext">
            <div className="sc-fv-richtext-bar">
              <b>B</b>
              <i>I</i>
              <span>≡</span>
            </div>
            <Textarea rows={3} placeholder="请输入内容" />
          </div>
        )
      case 'fc-seal':
        return <Placeholder icon="shield-check" text="电子签章" />
      case 'fc-address':
        return <Input placeholder="请选择地址" />
      default:
        return null
    }
  })()

  return (
    <div className="sc-fv" style={{ color: preset.theme.text }}>
      <span className="sc-fv-label">
        {component.title}
        {component.required ? <i className="sc-fv-required">*</i> : null}
      </span>
      <div className="sc-fv-body">{control}</div>
      {component.description ? <small className="sc-fv-desc">{component.description}</small> : null}
    </div>
  )
}
