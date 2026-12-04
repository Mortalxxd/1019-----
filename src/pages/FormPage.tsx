import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { DatePicker, Button } from '../components/ds'
import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import { FormItem, Input } from '../components/ds'
import { Select } from '../components/ds'
import { TimeRangePicker } from '../components/ds'
import { useToast } from '../components/Toast'
import { CARGO_TYPES, CITIES, FLEETS, TRANSPORT_TYPES, VEHICLE_TYPES } from '../data/selectOptions'

type FormLayout = 'horizontal' | 'vertical'

/** 标签：必填星号一律在文字右侧、距文字 4px，左右结构与上下结构同一口径 */
function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <span className="frm-label">
      {label}
      {required && (
        <span className="frm-req" aria-hidden="true">
          *
        </span>
      )}
    </span>
  )
}

function Field({
  layout,
  label,
  required,
  span,
  children,
}: {
  layout: FormLayout
  label: string
  required?: boolean
  span?: 2
  children: ReactNode
}) {
  const Label = FieldLabel
  return (
    <div className={`frm-field is-${layout}${span ? ` is-span-${span}` : ''}`}>
      <Label label={label} required={required} />
      <div className="frm-control">{children}</div>
    </div>
  )
}

function TextInput({
  defaultValue,
  placeholder,
  ariaLabel,
  suffix,
}: {
  defaultValue?: string
  placeholder?: string
  ariaLabel: string
  suffix?: string
}) {
  return (
    <div className="inp">
      <input type="text" defaultValue={defaultValue} placeholder={placeholder} aria-label={ariaLabel} />
      {suffix && <span className="inp-affix">{suffix}</span>}
    </div>
  )
}

/** 校验规则示例：rules + 受控值，FormItem 自己算错误文案，不用外层再传 error */
function RulesDemo() {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  return (
    <div className="frm-demo">
      <div className="frm-grid is-horizontal">
        <FormItem
          layout="horizontal"
          label="联系电话"
          rules={[
            { required: true, message: '请填写联系电话' },
            { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确' },
          ]}
          value={phone}
          touched={Boolean(touched.phone)}
        >
          <Input
            ariaLabel="联系电话"
            placeholder="11 位手机号"
            value={phone}
            onChange={(next) => {
              setPhone(next)
              setTouched((prev) => ({ ...prev, phone: true }))
            }}
          />
        </FormItem>
        <FormItem
          layout="horizontal"
          label="调度单号"
          hint="Z 开头 + 6 位数字"
          rules={[{ required: true, message: '调度单号不能为空' }, { pattern: /^Z\d{6}$/, message: '格式为 Z + 6 位数字' }]}
          value={code}
          touched={Boolean(touched.code)}
        >
          <Input
            ariaLabel="调度单号"
            placeholder="如 Z102938"
            value={code}
            onChange={(next) => {
              setCode(next)
              setTouched((prev) => ({ ...prev, code: true }))
            }}
          />
        </FormItem>
      </div>
    </div>
  )
}

const FORM_SPECS = [
  {
    item: '标签宽度',
    horizontal: '固定 96px，右对齐',
    vertical: '不固定，跟随内容，控件独占一行',
    usage: '左右结构靠固定列宽对齐控件，上下结构的对齐来自内容区左边界',
  },
  {
    item: '必填星号',
    horizontal: '标签文字右侧，距文字 4px',
    vertical: '标签文字右侧，距文字 4px',
    usage: '星号位置与布局无关，一律在文字右侧、间距 4px；颜色统一使用危险色，不随字号缩放',
  },
  {
    item: '标签与控件间距',
    horizontal: '16px（标签列与控件列之间）',
    vertical: '6px（上下间距）',
    usage: '两种结构保持同一条视觉基线，控件顶边对齐',
  },
  {
    item: '字段排布',
    horizontal: '一行两列，列间距 32px、行间距 18px',
    vertical: '一行两列，列间距 24px、行间距 20px',
    usage: '整行字段横跨两列，长文本与多选项不拆行',
  },
  {
    item: '控件高度',
    horizontal: '32px',
    vertical: '32px',
    usage: '与输入框、选择器、日期选择器统一，行内按钮同高',
  },
  {
    item: '操作区',
    horizontal: '整行右对齐，主按钮在最右',
    vertical: '整行右对齐，主按钮在最右',
    usage: '提交在主按钮，重置/取消用次要按钮，间距 8px',
  },
]

const NOTES = [
  '同一张表单只用一种标签结构，左右结构用于字段少、标签短的业务表单，上下结构用于字段多或窄屏场景。',
  '必填星号一律跟在标签文字右侧、间距 4px，左右结构与上下结构同一口径；非必填项不加星号也不留占位。',
  '标签与控件始终左对齐到同一条竖线，标签文字不换行、不截断。',
  '校验失败时在控件下方追加 14px 红色说明文案，并保持控件位置不跳动。',
  '只读视图用描述列表（标签 + 值）表达，不套控件外框、不显示必填星号；空值统一用「—」占位。',
  '只有需要整段复制的编号或长文本才用只读控件；禁用态只表达「当前不可用」，不用于详情展示。',
  '控件默认交互完整可用：文本可输入、下拉可展开、日期与时间段可选择、单选与复选可切换。',
]

const READONLY_SPECS = [
  {
    item: '标签',
    horizontal: '右对齐，固定 96px 列',
    vertical: '左对齐，独占一行',
    usage: '辅助文字色，14px / 22px，单行不换行',
  },
  {
    item: '值',
    horizontal: '左对齐，占满剩余宽度',
    vertical: '左对齐，独占一行',
    usage: '正文色，14px / 22px，长文本换行不省略',
  },
  {
    item: '标签与值的间距',
    horizontal: '16px（标签列与值列之间）',
    vertical: '4px（上下间距）',
    usage: '两种结构都以 22px 行高对齐首行基线',
  },
  {
    item: '字段排布',
    horizontal: '一行两列，列间距 32px、行间距 16px',
    vertical: '一行两列，列间距 24px、行间距 20px',
    usage: '长文本字段（备注）整行跨两列',
  },
  {
    item: '空值',
    horizontal: '「—」占位，最浅文字色',
    vertical: '「—」占位，最浅文字色',
    usage: '不使用空白或「无」，值列保持占位',
  },
  {
    item: '数值',
    horizontal: '金额、数量使用等宽数字',
    vertical: '同左',
    usage: '使用等宽数字，纵向位数对齐',
  },
  {
    item: '分隔线与底色',
    horizontal: '无边框、无底色',
    vertical: '无边框、无底色',
    usage: '需要逐格对齐时才换网格线描述列表',
  },
  {
    item: '操作区',
    horizontal: '标题行右侧，仅保留返回、打印、编辑',
    vertical: '同左',
    usage: '只读视图不出现提交、重置按钮',
  },
]

/** 只读描述列表：标签 + 值，不再套控件外框 */
function RoField({
  layout,
  label,
  span,
  mono,
  num,
  empty,
  children,
}: {
  layout: 'horizontal' | 'vertical'
  label: string
  span?: 2
  mono?: boolean
  num?: boolean
  empty?: boolean
  children?: ReactNode
}) {
  const valueClass = ['frm-ro-value']
  if (mono) valueClass.push('mono')
  if (num) valueClass.push('is-num')
  if (empty) valueClass.push('is-empty')
  return (
    <div className={`frm-ro-field is-${layout}${span ? ` is-span-${span}` : ''}`}>
      <span className="frm-ro-label">{label}</span>
      <div className={valueClass.join(' ')}>{empty ? '—' : children}</div>
    </div>
  )
}

export default function FormPage() {
  const { showToast } = useToast()

  const handleSubmit = (event: FormEvent<HTMLFormElement>, message: string) => {
    event.preventDefault()
    showToast(message)
  }

  return (
    <div className="page">
      <PageHeader
        title="表单"
        description="把标签与控件成组排布，用于录入与提交业务数据。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">左右结构</h2>
          <p className="section-desc">
            标签固定在左侧一列并右对齐，必填星号跟在标签文字右侧、间距 4px；控件占满剩余宽度，适合字段较少、标签较短的业务表单。
          </p>
        </div>
        <div className="demo-panel">
          <div className="frm-demo">
            <div className="frm-head">
              <h3 className="frm-title">新增运单</h3>
              <p className="frm-subtitle">标注 * 的字段为必填项，提交后进入调度队列。</p>
            </div>
            <form
              className="frm"
              onSubmit={(event) => handleSubmit(event, '运单已提交，调度员将在 30 分钟内接单')}
            >
              <div className="frm-grid is-horizontal">
                <Field layout="horizontal" label="客户名称" required>
                  <TextInput defaultValue="杭州云通物流有限公司" ariaLabel="客户名称" />
                </Field>
                <Field layout="horizontal" label="运输类型" required>
                  <Select options={TRANSPORT_TYPES} defaultValue="整车运输" ariaLabel="运输类型" />
                </Field>
                <Field layout="horizontal" label="联系人" required>
                  <TextInput defaultValue="陈立" ariaLabel="联系人" />
                </Field>
                <Field layout="horizontal" label="联系电话" required>
                  <TextInput defaultValue="138 0000 8811" ariaLabel="联系电话" />
                </Field>
                <Field layout="horizontal" label="发货城市" required>
                  <Select options={CITIES} defaultValue="杭州市" ariaLabel="发货城市" />
                </Field>
                <Field layout="horizontal" label="收货城市" required>
                  <Select options={CITIES} defaultValue="南京市" ariaLabel="收货城市" />
                </Field>
                <Field layout="horizontal" label="提货日期" required>
                  <DatePicker defaultValue="2026-10-29" ariaLabel="提货日期" />
                </Field>
                <Field layout="horizontal" label="提货时段" required>
                  <TimeRangePicker defaultValue={{ start: '08:00', end: '12:00' }} ariaLabel="提货时段" />
                </Field>
                <Field layout="horizontal" label="货物类型" required>
                  <Select options={CARGO_TYPES} placeholder="请选择货物类型" ariaLabel="货物类型" />
                </Field>
                <Field layout="horizontal" label="回单要求">
                  <div className="ds-check-row">
                    {['无需回单', '纸质回单', '电子回单'].map((option, index) => (
                      <label className="ds-check-item" key={option}>
                        <input
                          type="radio"
                          name="receipt-horizontal"
                          className="ds-radio"
                          defaultChecked={index === 2}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </Field>
                <Field layout="horizontal" label="增值服务">
                  <div className="ds-check-row">
                    {['保价', '装卸', '等候'].map((option, index) => (
                      <label className="ds-check-item" key={option}>
                        <input
                          type="checkbox"
                          className="ds-checkbox"
                          defaultChecked={index === 1}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </Field>
                <Field layout="horizontal" label="费用说明">
                  <TextInput placeholder="选填，如含装卸费 120 元" ariaLabel="费用说明" />
                </Field>
                <Field layout="horizontal" label="备注" span={2}>
                  <textarea
                    className="mdl-textarea"
                    rows={3}
                    placeholder="选填，补充装货要求、车辆限制等信息"
                    aria-label="备注"
                  />
                </Field>
              </div>
              <div className="frm-actions">
                <Button type="reset" variant="tertiary">
                  重置
                </Button>
                <Button type="submit" variant="primary">
                  提交运单
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">上下结构</h2>
          <p className="section-desc">
            标签独占一行、控件排在标签下方，必填星号同样在文字右侧、间距 4px；适合字段较多、标签较长或需要窄屏适配的表单。
          </p>
        </div>
        <div className="demo-panel">
          <div className="frm-demo">
            <div className="frm-head">
              <h3 className="frm-title">车辆登记</h3>
              <p className="frm-subtitle">车辆信息用于派单匹配，登记后需在运营后台完成审核。</p>
            </div>
            <form
              className="frm"
              onSubmit={(event) => handleSubmit(event, '车辆信息已保存，等待运营审核')}
            >
              <div className="frm-grid is-vertical">
                <Field layout="vertical" label="车牌号" required>
                  <TextInput defaultValue="浙A·8F216" ariaLabel="车牌号" />
                </Field>
                <Field layout="vertical" label="车辆类型" required>
                  <Select options={VEHICLE_TYPES} defaultValue="厢式货车" ariaLabel="车辆类型" />
                </Field>
                <Field layout="vertical" label="所属车队" required>
                  <Select options={FLEETS} defaultValue="自营一队" ariaLabel="所属车队" />
                </Field>
                <Field layout="vertical" label="核载重量" required>
                  <TextInput defaultValue="18" ariaLabel="核载重量" suffix="吨" />
                </Field>
                <Field layout="vertical" label="注册日期" required>
                  <DatePicker defaultValue="2024-03-18" ariaLabel="注册日期" />
                </Field>
                <Field layout="vertical" label="年检到期日">
                  <DatePicker placeholder="请选择年检到期日" ariaLabel="年检到期日" />
                </Field>
                <Field layout="vertical" label="司机姓名" required>
                  <TextInput defaultValue="王海涛" ariaLabel="司机姓名" />
                </Field>
                <Field layout="vertical" label="司机电话" required>
                  <TextInput defaultValue="139 0000 2266" ariaLabel="司机电话" />
                </Field>
                <Field layout="vertical" label="常跑线路">
                  <Select options={CITIES} placeholder="请选择常跑线路的到达城市" ariaLabel="常跑线路" />
                </Field>
                <Field layout="vertical" label="可用时段">
                  <TimeRangePicker defaultValue={{ start: '07:00', end: '19:00' }} ariaLabel="可用时段" />
                </Field>
                <Field layout="vertical" label="备注" span={2}>
                  <textarea
                    className="mdl-textarea"
                    rows={3}
                    placeholder="选填，记录车辆改装、证件有效期等信息"
                    aria-label="备注"
                  />
                </Field>
              </div>
              <div className="frm-actions">
                <Button type="reset" variant="tertiary">
                  重置
                </Button>
                <Button type="submit" variant="primary">
                  保存车辆
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">只读左右结构</h2>
          <p className="section-desc">
            只读不再套控件外框，改用「标签 + 值」的描述列表：标签次要色、值正文色，标签右对齐占固定列，值单行左对齐。适合桌面端详情页。
          </p>
        </div>
        <div className="demo-panel">
          <div className="frm-demo">
            <div className="frm-detail-head">
              <div className="frm-detail-main">
                <div className="frm-detail-title-row">
                  <h3 className="frm-title">运单详情</h3>
                  <span className="tag is-light is-blue">运输中</span>
                </div>
                <p className="frm-subtitle">
                  YD202610280012 · 创建于 2026-10-28 09:14 · 创建人 陈立 · 最后更新 10:02
                </p>
              </div>
              <div className="frm-detail-actions">
                <Button
                  type="button"
                  variant="tertiary"
                  onClick={() => showToast('面单已生成，正在打开打印预览')}
                >
                  打印面单
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => showToast('已进入运单编辑模式，可修改后重新提交')}
                >
                  编辑运单
                </Button>
              </div>
            </div>
            <div className="frm-ro-grid">
              <RoField layout="horizontal" label="运单编号" mono>
                YD202610280012
              </RoField>
              <RoField layout="horizontal" label="运单状态">
                <span className="tag is-light is-blue">运输中</span>
              </RoField>
              <RoField layout="horizontal" label="客户名称">
                杭州云通物流有限公司
              </RoField>
              <RoField layout="horizontal" label="运输类型">
                整车运输
              </RoField>
              <RoField layout="horizontal" label="联系人">
                陈立
              </RoField>
              <RoField layout="horizontal" label="联系电话" num>
                138 0000 8811
              </RoField>
              <RoField layout="horizontal" label="发货城市">
                杭州市
              </RoField>
              <RoField layout="horizontal" label="收货城市">
                南京市
              </RoField>
              <RoField layout="horizontal" label="提货日期" num>
                2026-10-29
              </RoField>
              <RoField layout="horizontal" label="提货时段" num>
                08:00 – 12:00
              </RoField>
              <RoField layout="horizontal" label="货物类型">
                生鲜冷链
              </RoField>
              <RoField layout="horizontal" label="回单要求">
                电子回单
              </RoField>
              <RoField layout="horizontal" label="增值服务">
                <span className="frm-ro-tags">
                  <span className="tag is-soft is-orange">保价</span>
                  <span className="tag is-soft is-green">装卸</span>
                </span>
              </RoField>
              <RoField layout="horizontal" label="费用说明">
                含装卸费 120 元，月结
              </RoField>
              <RoField layout="horizontal" label="签收人" empty />
              <RoField layout="horizontal" label="签收时间" empty />
              <RoField layout="horizontal" label="备注" span={2}>
                需在 10 月 29 日 12:00 前完成装货，车辆限高 3.5 米；司机需携带身份证与驾驶证原件。
              </RoField>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">只读上下结构</h2>
          <p className="section-desc">
            同样的数据改为标签在上、值在下的堆叠排列，标签与值都左对齐；适合窄屏、卡片式详情和字段名较长的场景。
          </p>
        </div>
        <div className="demo-panel">
          <div className="frm-demo">
            <div className="frm-detail-head">
              <div className="frm-detail-main">
                <div className="frm-detail-title-row">
                  <h3 className="frm-title">运单详情</h3>
                  <span className="tag is-light is-blue">运输中</span>
                </div>
                <p className="frm-subtitle">YD202610280012 · 创建于 2026-10-28 09:14 · 创建人 陈立</p>
              </div>
            </div>
            <div className="frm-ro-grid is-vertical">
              <RoField layout="vertical" label="运单编号" mono>
                YD202610280012
              </RoField>
              <RoField layout="vertical" label="运单状态">
                <span className="tag is-light is-blue">运输中</span>
              </RoField>
              <RoField layout="vertical" label="客户名称">
                杭州云通物流有限公司
              </RoField>
              <RoField layout="vertical" label="运输类型">
                整车运输
              </RoField>
              <RoField layout="vertical" label="联系人">
                陈立
              </RoField>
              <RoField layout="vertical" label="联系电话" num>
                138 0000 8811
              </RoField>
              <RoField layout="vertical" label="发货城市">
                杭州市
              </RoField>
              <RoField layout="vertical" label="收货城市">
                南京市
              </RoField>
              <RoField layout="vertical" label="提货日期" num>
                2026-10-29
              </RoField>
              <RoField layout="vertical" label="提货时段" num>
                08:00 – 12:00
              </RoField>
              <RoField layout="vertical" label="货物类型">
                生鲜冷链
              </RoField>
              <RoField layout="vertical" label="回单要求">
                电子回单
              </RoField>
              <RoField layout="vertical" label="增值服务">
                <span className="frm-ro-tags">
                  <span className="tag is-soft is-orange">保价</span>
                  <span className="tag is-soft is-green">装卸</span>
                </span>
              </RoField>
              <RoField layout="vertical" label="费用说明">
                含装卸费 120 元，月结
              </RoField>
              <RoField layout="vertical" label="签收人" empty />
              <RoField layout="vertical" label="签收时间" empty />
              <RoField layout="vertical" label="备注" span={2}>
                需在 10 月 29 日 12:00 前完成装货，车辆限高 3.5 米；司机需携带身份证与驾驶证原件。
              </RoField>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">只读变体</h2>
          <p className="section-desc">
            描述列表是默认方案；数据需要逐格对齐时换成网格线描述列表；只有需要复制或与编辑态保持同一坐标的场景，才保留控件外形。
          </p>
        </div>
        <div className="demo-panel">
          <div className="frm-ro-variant-list">
            <div className="frm-ro-variant">
              <span className="demo-label">描述列表 · 网格线</span>
              <table className="desc-table">
                <tbody>
                  <tr>
                    <th scope="row">运单编号</th>
                    <td>YD202610280012</td>
                  </tr>
                  <tr>
                    <th scope="row">客户名称</th>
                    <td>杭州云通物流有限公司</td>
                  </tr>
                  <tr>
                    <th scope="row">运输类型</th>
                    <td>整车运输</td>
                  </tr>
                  <tr>
                    <th scope="row">签收人</th>
                    <td className="is-empty">—</td>
                  </tr>
                </tbody>
              </table>
              <p className="frm-ro-variant-note">
                标签列浅底 + 1px 网格，整表带外框；数据密集、需要横向逐格比对时使用，未在编辑态出现。
              </p>
            </div>

            <div className="frm-ro-variant">
              <span className="demo-label">只读控件 · 保留外观</span>
              <div className="inp is-readonly">
                <input type="text" value="YD202610280012" readOnly aria-label="运单编号（只读控件）" />
              </div>
              <p className="frm-ro-variant-note">
                浅底、无悬停与聚焦反馈、不可编辑，但保留控件外框；仅用于需要整段复制的编号或长文本。
              </p>
            </div>

            <div className="frm-ro-variant">
              <span className="demo-label">禁用控件 · 不用于详情</span>
              <div className="inp is-disabled">
                <input type="text" value="系统自动生成" disabled aria-label="运单编号（禁用）" />
              </div>
              <p className="frm-ro-variant-note">
                置灰且不可聚焦，表达「当前不具备操作条件」，用于编辑态表单，不用于只读详情。
              </p>
            </div>
          </div>
        </div>
        <SpecTable
          head={['项目', '左右结构', '上下结构', '说明']}
          cellClass={['td-strong', undefined, undefined, 'td-muted']}
          rows={READONLY_SPECS.map((row) => ({
            key: row.item,
            cells: [row.item, row.horizontal, row.vertical, row.usage],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">校验规则</h2>
          <p className="section-desc">
            校验只在用户碰过该字段后才报错，一进页面不会满屏红字；必填、位数与格式的要求写在字段旁。
          </p>
        </div>
        <div className="demo-panel">
          <RulesDemo />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">表单规范</h2>
          <p className="section-desc">两种结构的尺寸与间距口径不同，但控件高度、操作区位置保持一致。</p>
        </div>
        <SpecTable
          head={['项目', '左右结构', '上下结构', '说明']}
          cellClass={['td-strong', undefined, undefined, 'td-muted']}
          rows={FORM_SPECS.map((row) => ({
            key: row.item,
            cells: [row.item, row.horizontal, row.vertical, row.usage],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">表单规则</h2>
          <p className="section-desc">表单结构、必填标记与校验反馈在全站保持一致。</p>
        </div>
        <ul className="note-list">
          {NOTES.map((note) => (
            <li key={note} className="note-item">
              <span className="note-dot" aria-hidden="true" />
              {note}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
