import { useEffect, useId, useState } from 'react'
import type { ReactNode } from 'react'
import PageHeader from '../components/PageHeader'
import CloseIcon from '../components/CloseIcon'
import { DatePicker, Button } from '../components/ds'
import { Select } from '../components/ds'
import StatusIcon from '../components/StatusIcon'
import SpecTable from '../components/SpecTable'
import { TimeRangePicker } from '../components/ds'
import {
  CARGO_TYPES,
  CITIES,
  PAYMENT_METHODS,
  TRANSPORT_TYPES,
} from '../data/selectOptions'
import { backgroundTokens, borderColorTokens, fillTokens, textTokens } from '../data/variables'
import { useClosingTransition } from '../utils/useClosingTransition'

const SIZE_ROWS = [
  { item: '宽度', spec: '400 / 520 / 640 / 820', usage: '确认类固定 400，单列表单 520，双列表单 640，三列表单 820，不超过视口 90%' },
  { item: '圆角 / 阴影', spec: '8px / shadow-toast', usage: '白底，外边框用填充 3 阶' },
  { item: '顶部标题区', spec: '56px · 0 24px', usage: '标题 17 / 26 中等；确认弹窗改用上下 padding 19 / 11，标题与内容间距缩短到 11；确认弹窗图标与关闭按钮 26×26（叉图标 20×20），其余形态关闭按钮 28×28（叉图标 20×20）' },
  { item: '中间内容区', spec: '0 24px 24px', usage: '区块间距 16，内容超出时内部滚动，标题区与按钮区固定；确认弹窗说明文字左边缘与标题文字对齐，底部留白 8px' },
  { item: '底部按钮区', spec: '56px · 0 24px', usage: '按钮右对齐，间距 8；确认弹窗不加分割线，表单弹窗保留上边框（填充 3 阶）' },
  { item: '遮罩', spec: 'color-mask', usage: '全屏覆盖、自带滚动承接，滚动不传给内容区；打开弹窗不改变页面滚动条，避免布局跳动' },
  { item: '垂直位置', spec: '视口居中', usage: '内容超出时距顶部 48px 并内部滚动' },
  {
    item: '展开 / 收起动效',
    spec: '0.18s ease',
    usage: '上浮淡入、下沉淡出，遮罩 0.24s 同步淡出；收起动画播完才卸载，任一关闭方式（按钮 / Esc / 遮罩）都走同一动效',
  },
]

const TOKEN_ROWS = [
  { name: '弹窗背景', token: 'color-bg-white' },
  { name: '遮罩', token: 'color-mask' },
  { name: '外边框 / 分割线', token: 'color-fill-3' },
  { name: '标题文字', token: 'color-text-1' },
  { name: '内容文字', token: 'color-text-2' },
  { name: '关闭图标', token: 'color-text-2-weak' },
  { name: '关闭按钮悬停底', token: 'color-fill-3' },
  { name: '关闭按钮点击底', token: 'color-border-2' },
  { name: '危险图标', token: 'color-danger-solid' },
]

const NOTES = [
  '居中弹窗用于需要用户明确确认的阻断式任务，不使用弹窗承载可以内联完成的普通编辑。',
  '确认类弹窗标题直接说明动作，例如“删除该运单？”，描述说明影响范围与不可逆后果。',
  '表单弹窗按字段密度选择 1 / 2 / 3 列，宽度分别为 520 / 640 / 820，列宽等分，长文本字段整行占满。',
  '表单弹窗内的日期与时间段使用浮层选择，浮层挂在弹窗之上，不挤压表单布局；内容超过一屏时内容区独立滚动。',
  '主操作放在最右侧，取消在左侧；破坏性操作的主按钮使用危险色，不使用品牌色。',
  '同一时刻只弹出一个居中弹窗，弹窗内不再打开抽屉或第二个弹窗。',
  '点击遮罩默认不关闭破坏性弹窗，必须通过取消或关闭按钮退出，避免误触。',
  '弹窗内容超过 3 行描述时使用左对齐列表，不用居中文本堆叠大段说明。',
  '背景、遮罩、边框与文字全部取中台语义色，危险色只用于图标与主按钮。',
]

const ALL_TOKENS = [...backgroundTokens, ...fillTokens, ...textTokens, ...borderColorTokens]

function tokenValue(token: string): string {
  return ALL_TOKENS.find((item) => item.token === token)?.value ?? ''
}

function ConfirmDialog({
  tone,
  title,
  desc,
  confirmText,
  onClose,
}: {
  tone: 'primary' | 'danger'
  title: string
  desc: string
  confirmText: string
  onClose: () => void
}) {
  return (
    <div className="mdl is-confirm" role="dialog" aria-label={title}>
      <div className="mdl-head">
        <span className={`mdl-icon is-${tone}`}>
          <StatusIcon tone={tone} size={24} />
        </span>
        <h3 className="mdl-title">{title}</h3>
        <button type="button" className="mdl-close is-sm" aria-label="关闭弹窗" onClick={onClose}>
          <CloseIcon size={20} />
        </button>
      </div>
      <div className="mdl-body">
        <p className="mdl-desc">{desc}</p>
      </div>
      <div className="mdl-foot">
        <Button type="button" variant="tertiary" onClick={onClose}>
          取消
        </Button>
        <Button variant="primary" tone={tone === 'danger' ? 'danger' : undefined} onClick={onClose}>
          {confirmText}
        </Button>
      </div>
    </div>
  )
}

function Field({
  label,
  required,
  span,
  children,
}: {
  label: string
  required?: boolean
  span?: 2 | 3
  children: ReactNode
}) {
  return (
    <div className={`mdl-field${span ? ` is-span-${span}` : ''}`}>
      <span className="mdl-label">
        {label}
        {required && (
          <span className="mdl-label-required" aria-hidden="true">
            *
          </span>
        )}
      </span>
      {children}
    </div>
  )
}

function TextInput({
  defaultValue,
  placeholder,
  ariaLabel,
}: {
  defaultValue?: string
  placeholder?: string
  ariaLabel: string
}) {
  return (
    <div className="inp">
      <input type="text" defaultValue={defaultValue} placeholder={placeholder} aria-label={ariaLabel} />
    </div>
  )
}

function FormDialogShell({
  title,
  columns,
  confirmText,
  onClose,
  children,
}: {
  title: string
  columns: 1 | 2 | 3
  confirmText: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div className={`mdl is-form-${columns}`} role="dialog" aria-label={title}>
      <div className="mdl-head">
        <h3 className="mdl-title">{title}</h3>
        <button type="button" className="mdl-close" aria-label="关闭弹窗" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>
      <div className="mdl-body">
        <div className={`mdl-form-grid is-${columns}`}>{children}</div>
      </div>
      <div className="mdl-foot">
        <Button type="button" variant="tertiary" onClick={onClose}>
          取消
        </Button>
        <Button type="button" variant="primary" onClick={onClose}>
          {confirmText}
        </Button>
      </div>
    </div>
  )
}

function SingleColumnForm({ onClose }: { onClose: () => void }) {
  return (
    <FormDialogShell title="新增运单" columns={1} confirmText="提交" onClose={onClose}>
      <Field label="客户名称" required>
        <TextInput defaultValue="杭州云通物流有限公司" ariaLabel="客户名称" />
      </Field>
      <Field label="运输类型" required>
        <Select options={TRANSPORT_TYPES} defaultValue="整车运输" ariaLabel="运输类型" />
      </Field>
      <Field label="提货日期" required>
        <DatePicker defaultValue="2026-10-29" ariaLabel="提货日期" />
      </Field>
      <Field label="提货时间段" required>
        <TimeRangePicker defaultValue={{ start: '08:00', end: '12:00' }} ariaLabel="提货时间段" />
      </Field>
      <Field label="提货地址" required>
        <TextInput placeholder="请输入详细地址" ariaLabel="提货地址" />
      </Field>
      <Field label="备注">
        <textarea className="mdl-textarea" rows={3} placeholder="选填，最多 100 字" aria-label="备注" />
      </Field>
    </FormDialogShell>
  )
}

function DoubleColumnForm({ onClose }: { onClose: () => void }) {
  return (
    <FormDialogShell title="编辑客户信息" columns={2} confirmText="保存" onClose={onClose}>
      <Field label="客户名称" required>
        <TextInput defaultValue="杭州云通物流有限公司" ariaLabel="客户名称" />
      </Field>
      <Field label="联系人" required>
        <TextInput defaultValue="王海" ariaLabel="联系人" />
      </Field>
      <Field label="联系电话" required>
        <TextInput defaultValue="13800138000" ariaLabel="联系电话" />
      </Field>
      <Field label="结算方式" required>
        <Select options={PAYMENT_METHODS} defaultValue="月结" ariaLabel="结算方式" />
      </Field>
      <Field label="常用发货城市" required>
        <Select options={CITIES} defaultValue="杭州市" ariaLabel="常用发货城市" />
      </Field>
      <Field label="常用收货城市" required>
        <Select options={CITIES} defaultValue="宁波市" ariaLabel="常用收货城市" />
      </Field>
      <Field label="首次合作日期">
        <DatePicker defaultValue="2026-10-27" ariaLabel="首次合作日期" />
      </Field>
      <Field label="收货时间段">
        <TimeRangePicker defaultValue={{ start: '09:00', end: '17:30' }} ariaLabel="收货时间段" />
      </Field>
      <Field label="合作备注" span={2}>
        <textarea className="mdl-textarea" rows={3} placeholder="选填，记录账期、装卸等特殊要求" aria-label="合作备注" />
      </Field>
    </FormDialogShell>
  )
}

function TripleColumnForm({ onClose }: { onClose: () => void }) {
  const receiptGroup = useId()
  return (
    <FormDialogShell title="新建调度计划" columns={3} confirmText="创建计划" onClose={onClose}>
      <Field label="发货城市" required>
        <Select options={CITIES} defaultValue="杭州市" ariaLabel="发货城市" />
      </Field>
      <Field label="收货城市" required>
        <Select options={CITIES} defaultValue="南京市" ariaLabel="收货城市" />
      </Field>
      <Field label="运输类型" required>
        <Select options={TRANSPORT_TYPES} defaultValue="零担运输" ariaLabel="运输类型" />
      </Field>
      <Field label="客户名称" required>
        <TextInput defaultValue="杭州云通物流有限公司" ariaLabel="客户名称" />
      </Field>
      <Field label="联系人" required>
        <TextInput placeholder="请输入联系人" ariaLabel="联系人" />
      </Field>
      <Field label="联系电话" required>
        <TextInput placeholder="请输入手机号" ariaLabel="联系电话" />
      </Field>
      <Field label="提货日期" required>
        <DatePicker defaultValue="2026-10-30" ariaLabel="提货日期" />
      </Field>
      <Field label="提货时间段" required>
        <TimeRangePicker defaultValue={{ start: '07:30', end: '11:30' }} ariaLabel="提货时间段" />
      </Field>
      <Field label="预计到达日期">
        <DatePicker defaultValue="2026-11-01" ariaLabel="预计到达日期" />
      </Field>
      <Field label="货物类型" span={3}>
        <Select options={CARGO_TYPES} multiple placeholder="可多选货物类型" ariaLabel="货物类型" />
      </Field>
      <Field label="回单要求" span={3}>
        <div className="ds-check-row">
          {['无需回单', '纸质回单', '电子回单'].map((option, index) => (
            <label className="ds-check-item" key={option}>
              <input type="radio" name={receiptGroup} className="ds-radio" defaultChecked={index === 2} />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </Field>
      <Field label="备注" span={3}>
        <textarea className="mdl-textarea" rows={2} placeholder="选填，补充装卸、车辆等要求" aria-label="备注" />
      </Field>
    </FormDialogShell>
  )
}

export default function ModalPage() {
  const [modal, setModal] = useState<
    'confirm' | 'danger' | 'form-single' | 'form-double' | 'form-triple' | null
  >(null)
  const { closing, startClosing, cancelClosing, endClosing } = useClosingTransition(() => setModal(null))

  const openModal = (next: NonNullable<typeof modal>) => {
    cancelClosing()
    setModal(next)
  }

  useEffect(() => {
    if (!modal) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') startClosing()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [modal, startClosing])

  return (
    <div className="page">
      <PageHeader
        title="居中弹窗"
        description="在视口中央阻断当前操作，要求用户明确确认。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">确认弹窗演示</h2>
          <p className="section-desc">
            点击按钮打开真实的居中弹窗，遮罩覆盖全屏；关闭按钮、取消、确认、Esc 与点击遮罩都能退出。
          </p>
        </div>
        <div className="demo-panel">
          <div className="fb-action-row">
            <Button type="button" variant="primary" size="small" onClick={() => openModal('confirm')}>
              打开确认弹窗
            </Button>
            <Button
              type="button"
              variant="primary" size="small" tone="danger"
              onClick={() => openModal('danger')}
            >
              打开危险确认
            </Button>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">确认弹窗</h2>
          <p className="section-desc">
            最常用的形态：图标 + 标题 + 一行说明，底部取消与确认。确认按钮使用主按钮，取消使用次级按钮。
          </p>
        </div>
        <div className="demo-panel">
          <div className="mdl-grid">
            <div className="mdl-stage">
              <div className="mdl-mask" />
              <ConfirmDialog
                tone="primary"
                title="将 24 条运单分配至杭州分拨中心？"
                desc="分配后运单将从原网点移除，可在分配记录中撤销。"
                confirmText="确认分配"
                onClose={() => {}}
              />
            </div>

            <div className="mdl-stage">
              <div className="mdl-mask" />
              <ConfirmDialog
                tone="danger"
                title="删除运单 YB202610260001？"
                desc="删除后运单轨迹、对账记录将一并移除，且无法恢复。"
                confirmText="删除"
                onClose={() => {}}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">表单弹窗演示</h2>
          <p className="section-desc">
            三种列数的表单弹窗都可直接操作：文本输入、下拉、日期与时间段选择均在弹窗内完成，不展示聚焦、错误等演示态。
          </p>
        </div>
        <div className="demo-panel">
          <div className="fb-action-row">
            <Button
              type="button"
              variant="primary" size="small"
              onClick={() => openModal('form-single')}
            >
              打开单列表单
            </Button>
            <Button
              type="button"
              variant="primary" size="small"
              onClick={() => openModal('form-double')}
            >
              打开双列表单
            </Button>
            <Button
              type="button"
              variant="primary" size="small"
              onClick={() => openModal('form-triple')}
            >
              打开三列表单
            </Button>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">表单弹窗</h2>
          <p className="section-desc">
            按字段密度分三档：单列 520、双列 640、三列 820。输入框、选择器、日期与时间段沿用数据输入的样式与语义色。
          </p>
        </div>
        <div className="demo-panel">
          <div className="mdl-stage is-form is-form-1">
            <div className="mdl-mask" />
            <SingleColumnForm onClose={() => {}} />
          </div>
          <div className="mdl-stage is-form is-form-2">
            <div className="mdl-mask" />
            <DoubleColumnForm onClose={() => {}} />
          </div>
          <div className="mdl-stage is-form is-form-3">
            <div className="mdl-mask" />
            <TripleColumnForm onClose={() => {}} />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">关闭按钮</h2>
          <p className="section-desc">
            顶部标题区右侧统一使用关闭按钮，叉形状取中性色 10 阶；常规透明底，悬停取填充 3 阶，点击取中性色 6 阶。表单弹窗与抽屉按钮 28×28 搭配 20×20 图标，确认弹窗按钮 26×26 搭配 20×20 图标。
          </p>
        </div>
        <div className="demo-panel">
          <div className="mdl-close-states">
            <div className="mdl-close-state">
              <span className="mdl-close" aria-hidden="true">
                <CloseIcon />
              </span>
              <span className="mdl-close-state-label">常规 28/20</span>
            </div>
            <div className="mdl-close-state">
              <span className="mdl-close is-hover" aria-hidden="true">
                <CloseIcon />
              </span>
              <span className="mdl-close-state-label">悬停 28/20</span>
            </div>
            <div className="mdl-close-state">
              <span className="mdl-close is-active" aria-hidden="true">
                <CloseIcon />
              </span>
              <span className="mdl-close-state-label">点击 28/20</span>
            </div>
            <div className="mdl-close-state">
              <span className="mdl-close is-sm" aria-hidden="true">
                <CloseIcon size={20} />
              </span>
              <span className="mdl-close-state-label">确认 26/20</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">尺寸与结构</h2>
          <p className="section-desc">确认弹窗与三档表单弹窗共用同一套头部、内容与底部结构，圆角与遮罩保持一致。</p>
        </div>
        <SpecTable
          head={['项目', '规格', '说明']}
          cellClass={['td-strong', 'td-strong mono', 'td-muted']}
          rows={SIZE_ROWS.map((row) => ({
            key: row.item,
            cells: [row.item, row.spec, row.usage],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">颜色变量</h2>
          <p className="section-desc">除危险图标与危险主按钮外，弹窗只使用中性色。</p>
        </div>
        <SpecTable
          head={['部位', '变量', '色值']}
          cellClass={['td-strong', 'mono', undefined]}
          rows={TOKEN_ROWS.map((row) => ({
            key: row.name,
            cells: [
              row.name,
              row.token,
              <span className="table-color" key={row.token}>
                <span className="table-swatch" style={{ background: tokenValue(row.token) }} aria-hidden="true" />
              </span>,
            ],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">弹窗打断操作，只在必须确认时出现。</p>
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

      {modal && (
        <div
          className={`mdl-overlay${closing ? ' is-closing' : ''}`}
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) startClosing()
          }}
          onAnimationEnd={(event) => {
            if (closing && event.target === event.currentTarget) endClosing()
          }}
        >
          {modal === 'confirm' && (
            <ConfirmDialog
              tone="primary"
              title="将 24 条运单分配至杭州分拨中心？"
              desc="分配后运单将从原网点移除，可在分配记录中撤销。"
              confirmText="确认分配"
              onClose={startClosing}
            />
          )}
          {modal === 'danger' && (
            <ConfirmDialog
              tone="danger"
              title="删除运单 YB202610260001？"
              desc="删除后运单轨迹、对账记录将一并移除，且无法恢复。"
              confirmText="删除"
              onClose={startClosing}
            />
          )}
          {modal === 'form-single' && <SingleColumnForm onClose={startClosing} />}
          {modal === 'form-double' && <DoubleColumnForm onClose={startClosing} />}
          {modal === 'form-triple' && <TripleColumnForm onClose={startClosing} />}
        </div>
      )}
    </div>
  )
}
