import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { addDays, parseISO, toISO, todayISO } from '../components/dateShared'
import { DatePicker, Form, FormItem, Space, Tag } from '../components/ds'
import type { DatePreset } from '../components/ds'

const NOTES = [
  '日期只取「哪一天」，不掺钟点：要精确到时刻用日期时间，要一段日期用日期区间。',
  '不能选的日期用禁用态表达，不要从月历里删掉 —— 用户需要知道「这一天存在但选不了」。',
  '快捷项只在真的常用时才给，最多四个；把整年的日期都做成快捷项等于没做。',
  '值统一是 YYYY-MM-DD 字符串，不要传 Date 对象，也不要混用 2026/11/27 与 2026-11-27。',
  '空值与「今天」不同：空值代表没填，别在用户没选时默认填今天，那会把业务字段变成脏数据。',
  '日期字段要写清时区前提（本地日期），跨时区业务在字段说明里标注，不要留给用户猜。',
]

function startOfWeek(iso: string) {
  const parsed = parseISO(iso)
  if (!parsed) return iso
  const weekday = (new Date(parsed.year, parsed.month, parsed.day).getDay() + 6) % 7
  return addDays(iso, -weekday)
}

function startOfMonth(iso: string) {
  const parsed = parseISO(iso)
  return parsed ? toISO(parsed.year, parsed.month, 1) : iso
}

const QUICK_PRESETS: DatePreset[] = [
  { label: '今天', value: () => todayISO() },
  { label: '本周一', value: () => startOfWeek(todayISO()) },
  { label: '本月一', value: () => startOfMonth(todayISO()) },
  { label: '昨天', value: () => addDays(todayISO(), -1) },
]

export default function DatePickerPage() {
  const [basic, setBasic] = useState('')
  const [picked, setPicked] = useState('2026-11-18')
  const [quick, setQuick] = useState('')
  const [noFuture, setNoFuture] = useState('')
  const [inForm, setInForm] = useState('')

  const today = todayISO()

  return (
    <div className="page">
      <PageHeader
        title="日期选择"
        description="取某一天，用于发证日期、到期日与「按天」的筛选条件。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">单选</h2>
          <p className="section-desc">
            点开面板选一天即回填并收起；顶部箭头切月份，底部「今天」一键落到今天，「清除」把字段还原成空值。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 未选态</span>
              <DatePicker ariaLabel="发证日期" value={basic} onChange={setBasic} />
              <span className="demo-hint">空值显示占位文案，不默认填今天</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 已选态</span>
              <DatePicker ariaLabel="年检到期日" value={picked} onChange={setPicked} />
              <span className="demo-hint">当前值 {picked || '未设置'}</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">③ 禁用态</span>
              <DatePicker ariaLabel="系统生成日期" value="2026-10-01" disabled />
              <span className="demo-hint">由系统写入的字段不给改</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">快捷日期</h2>
          <p className="section-desc">
            面板左侧给常用日期，选中的那项会跟着当前值高亮。快捷项按「相对今天」求值，不会因为页面开了一天而偏移。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">左侧快捷列</span>
            <DatePicker ariaLabel="统计日期" value={quick} onChange={setQuick} presets={QUICK_PRESETS} />
            <span className="demo-hint">当前值 {quick || '未设置'}；今天为 {today}</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">禁用日期</h2>
          <p className="section-desc">
            业务上不允许的日期保持可见但置灰。下面这个字段不能选今天之后的日期 —— 事故、检测这类「已经发生」的记录都属这一类。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">只能选今天及以前</span>
            <DatePicker
              ariaLabel="事发日期"
              value={noFuture}
              onChange={setNoFuture}
              disabledDate={(iso) => iso > today}
            />
            <span className="demo-hint">未来日期置灰不可点；当前值 {noFuture || '未设置'}</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">放进表单</h2>
          <p className="section-desc">
            日期字段只占一格，标签在上；与相邻字段保持同一高度与宽度，不单独拉宽。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <Form layout="vertical">
                <FormItem label="发证日期" hint="本地日期，精确到天">
                  <DatePicker ariaLabel="表单发证日期" value={inForm} onChange={setInForm} />
                </FormItem>
              </Form>
            </div>
            <div className="demo-block">
              <span className="demo-label">当前值</span>
              <Space size="sm">
                <Tag tone="blue">{inForm || '未设置'}</Tag>
                <span className="demo-hint">值统一按「年-月-日」字符串</span>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">日期、日期区间、日期时间、时间段各管一件事，不要互相顶替。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">日期选择</Tag>
            <span className="demo-hint">只有某一天，如发证日期 2026-11-18</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">日期区间</Tag>
            <span className="demo-hint">一段连续日期，如统计周期 11-01 → 11-30</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">日期时间</Tag>
            <span className="demo-hint">某天的某个时刻，如发车时间 2026-11-27 08:30</span>
          </Space>
          <Space size="sm">
            <Tag tone="red">时间段</Tag>
            <span className="demo-hint">同一天内的起止钟点，如限行时段 07:30–20:00</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">日期字段的坑集中在「空值」和「格式」上。</p>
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
