import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Form, FormItem, Space, Tag, TimeRangePicker } from '../components/ds'
import type { TimeRange, TimeRangePreset } from '../components/ds'

const NOTES = [
  '时间段用于「同一天内的起止钟点」：限行时段、营业时间、作业窗口。跨天就换日期时间，别在一个字段里塞两天。',
  '起止两个钟点必须成对出现，不要拆成两个独立字段 —— 拆开后「结束早于开始」只能靠校验兜，用户还得回填两次。',
  '开始时间晚于结束时间时组件自动把结束推到下一档，不弹错；点错顺序是常态，不是异常。',
  '分钟档位按业务定：限行、营业这类用 30 分钟一档够；检修、调度需要更细时给 5 或 15 分钟一档。',
  '时段两端都是闭区间（含起止那一刻）；对外展示写「07:30–20:00」，别只写开始时间。',
  '全天不等于「不限行」：需要「不限制」时把字段留空，不要用 00:00–23:59 顶替。',
]

const QUARTER_PRESETS: TimeRangePreset[] = [
  { label: '凌晨', start: '00:00', end: '06:00' },
  { label: '早高峰', start: '07:00', end: '09:00' },
  { label: '晚高峰', start: '17:00', end: '19:30' },
]

export default function TimeRangePickerPage() {
  const [basic, setBasic] = useState<TimeRange>({ start: '', end: '' })
  const [filled, setFilled] = useState<TimeRange>({ start: '07:30', end: '20:00' })
  const [quarter, setQuarter] = useState<TimeRange>({ start: '', end: '' })
  const [inForm, setInForm] = useState<TimeRange>({ start: '', end: '' })

  return (
    <div className="page">
      <PageHeader
        title="时间段"
        description="取同一天内的起止两个钟点，用于限行时段与营业时间。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">两列点选</h2>
          <p className="section-desc">
            面板左右两列分别是开始与结束，点哪列改哪头；点上方快捷项时两列会各自滚到该档位；点「确定」才回填，点「取消」不改值。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 未选态</span>
              <TimeRangePicker ariaLabel="限行时段" value={basic} onChange={setBasic} />
              <span className="demo-hint">未选时显示占位文案，不默认给 00:00–23:30</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 已选态</span>
              <TimeRangePicker ariaLabel="营业时间" value={filled} onChange={setFilled} />
              <span className="demo-hint">
                当前值 {filled.start ? `${filled.start} - ${filled.end}` : '未设置'}
              </span>
            </div>
            <div className="demo-block">
              <span className="demo-label">③ 禁用态</span>
              <TimeRangePicker
                ariaLabel="系统下发时段"
                value={{ start: '08:00', end: '18:00' }}
                disabled
              />
              <span className="demo-hint">由规则统一下发的时段不给改</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">快捷时段</h2>
          <p className="section-desc">
            常用的整段放在列表上方，点一下即铺满起止；没命中任何快捷项时，那一排都不高亮。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">按业务改写的快捷项</span>
            <TimeRangePicker
              ariaLabel="高峰时段"
              value={quarter}
              onChange={setQuarter}
              step={15}
              presets={QUARTER_PRESETS}
            />
            <span className="demo-hint">
              15 分钟一档；当前值 {quarter.start ? `${quarter.start} - ${quarter.end}` : '未设置'}
            </span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">放进表单</h2>
          <p className="section-desc">时段字段只占一格，触发器内单行省略，不撑破栅格。</p>
        </div>
        <Form layout="horizontal">
          <FormItem label="作业窗口">
            <TimeRangePicker ariaLabel="作业窗口" value={inForm} onChange={setInForm} />
          </FormItem>
          <FormItem label="当前值">
            <Space size="sm">
              <Tag tone="blue">{inForm.start ? `${inForm.start} - ${inForm.end}` : '未设置'}</Tag>
              <span className="demo-hint">起止都是闭区间</span>
            </Space>
          </FormItem>
        </Form>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">四个时间类控件各管一件事，先用业务含义判断，不要用「哪个能选得更细」判断。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">时间选择</Tag>
            <span className="demo-hint">只有一个钟点，如每日 08:30 巡检</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">时间段</Tag>
            <span className="demo-hint">同一天内的起止钟点，如限行 07:30–20:00</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">日期时间</Tag>
            <span className="demo-hint">某天的某个时刻，如发车 2026-11-27 08:30</span>
          </Space>
          <Space size="sm">
            <Tag tone="purple">日期区间</Tag>
            <span className="demo-hint">横跨多天的日期段，如统计周期 11-01 → 11-30</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">时段的坑集中在「顺序」「成对」和「全天」上。</p>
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
