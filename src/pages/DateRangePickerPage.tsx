import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { addDays, todayISO } from '../components/dateShared'
import { DateRangePicker, Form, FormItem, Space, Tag } from '../components/ds'
import type { DateRange, DateRangePreset } from '../components/ds'

const NOTES = [
  '区间用于「一段连续日期」：统计周期、账期、检修窗口。只要一头就用日期选择，别把区间做成两个独立字段。',
  '起点晚于终点时组件自动对调，不要报错让用户重选 —— 用户点错方向是常态。',
  '区间已完整时再点任意一天，视为重新开始新的区间，而不是把终点挪过去。',
  '不允许跨过业务边界（例如不能选未来）时，用禁用日期置灰，别让用户选了再弹提示。',
  '区间值的两端都是闭区间（含首尾两天）；展示时写清「含当天」，否则统计口径会差一天。',
  '快捷区间按「相对今天」求值，不要写死成某年某月，页面隔天打开就错了。',
]

const QUICK_PRESETS: DateRangePreset[] = [
  { label: '近 7 天', start: () => addDays(todayISO(), -6), end: () => todayISO() },
  { label: '近 30 天', start: () => addDays(todayISO(), -29), end: () => todayISO() },
  { label: '本月', start: () => `${todayISO().slice(0, 7)}-01`, end: () => todayISO() },
]

export default function DateRangePickerPage() {
  const [basic, setBasic] = useState<DateRange>({ start: '', end: '' })
  const [filled, setFilled] = useState<DateRange>({ start: '2026-11-01', end: '2026-11-15' })
  const [quick, setQuick] = useState<DateRange>({ start: '', end: '' })
  const [bounded, setBounded] = useState<DateRange>({ start: '', end: '' })
  const [inForm, setInForm] = useState<DateRange>({ start: '', end: '' })

  const today = todayISO()

  return (
    <div className="page">
      <PageHeader
        title="日期区间"
        description="一次取首尾两天，用于统计周期、账期与检修窗口。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">两次点选</h2>
          <p className="section-desc">
            第一次点选起点，第二次点选终点，中间日期浅底连成一段；点「确定」才回填，点「取消」不改值。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 未选态</span>
              <DateRangePicker ariaLabel="统计周期" value={basic} onChange={setBasic} />
              <span className="demo-hint">未选时占位文案，不默认给区间</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 已选态</span>
              <DateRangePicker
                ariaLabel="账期"
                value={filled}
                onChange={setFilled}
              />
              <span className="demo-hint">
                当前值 {filled.start ? `${filled.start} → ${filled.end}` : '未设置'}
              </span>
            </div>
            <div className="demo-block">
              <span className="demo-label">③ 禁用态</span>
              <DateRangePicker ariaLabel="系统账期" value={{ start: '2026-10-01', end: '2026-10-31' }} disabled />
              <span className="demo-hint">已归档的账期不给改</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">快捷区间</h2>
          <p className="section-desc">
            常用的固定区间放在日历上方，点一下即铺满起止；快捷项按「相对今天」求值，隔天打开仍然正确。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">日历上方快捷项</span>
            <DateRangePicker ariaLabel="报表周期" value={quick} onChange={setQuick} presets={QUICK_PRESETS} />
            <span className="demo-hint">
              当前值 {quick.start ? `${quick.start} → ${quick.end}` : '未设置'}；今天为 {today}
            </span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">限制边界</h2>
          <p className="section-desc">
            不能选的日期置灰。下面这个区间不能选今天之后 —— 结算、对账这类「已经发生」的账期都属这一类。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">只能选今天及以前</span>
            <DateRangePicker
              ariaLabel="对账周期"
              value={bounded}
              onChange={setBounded}
              disabledDate={(iso) => iso > today}
            />
            <span className="demo-hint">
              未来日期置灰；当前值 {bounded.start ? `${bounded.start} → ${bounded.end}` : '未设置'}
            </span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">放进表单</h2>
          <p className="section-desc">
            区间字段同样只占一格；值偏长时触发器内单行省略，不撑破栅格。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <Form layout="vertical">
                <FormItem label="统计周期" hint="含首尾两天">
                  <DateRangePicker ariaLabel="表单统计周期" value={inForm} onChange={setInForm} />
                </FormItem>
              </Form>
            </div>
            <div className="demo-block">
              <span className="demo-label">当前值</span>
              <Space size="sm">
                <Tag tone="blue">{inForm.start || '未设置'}</Tag>
                <Tag tone="green">{inForm.end || '未设置'}</Tag>
                <span className="demo-hint">首尾都是闭区间</span>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">与时间段的分工</h2>
          <p className="section-desc">都表达「一段」，区别在这一段横跨的是日期还是钟点。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">日期区间</Tag>
            <span className="demo-hint">横跨多天的日期段，如 11-01 → 11-30（含首尾）</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">时间段</Tag>
            <span className="demo-hint">同一天内的起止钟点，如 07:30–20:00</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">日期时间</Tag>
            <span className="demo-hint">单点时刻，起止各用一个字段时用它</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">区间的坑集中在「边界」和「顺序」上。</p>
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
