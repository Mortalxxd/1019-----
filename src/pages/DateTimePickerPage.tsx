import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { todayISO } from '../components/dateShared'
import { DateTimePicker, Form, FormItem, Space, Tag } from '../components/ds'

const NOTES = [
  '日期时间用于「某一天的某一刻」：发车、开工、检修开始。只要日期就用日期选择，只要钟点就用时间选择。',
  '分钟档位按业务定：排班、发车用 5 或 15 分钟一档即可；档位越细，用户滚动越久。',
  '「此刻」会把值写死成打开面板的那一分钟，业务要的是相对时间就别给这个入口。',
  '展示格式统一 YYYY-MM-DD HH:mm，不混用 2026/11/27 08:30、11-27 8:30 这类写法。',
  '跨天的「一段」不要用两个日期时间硬拼：区间用日期区间，同一天内的起止用时间段。',
  '时区按本地时间处理，跨区域业务在字段说明里写清；面板不承担时区换算。',
]

export default function DateTimePickerPage() {
  const [basic, setBasic] = useState('')
  const [filled, setFilled] = useState('2026-11-27 08:30')
  const [step, setStep] = useState('2026-11-27 08:30')
  const [bounded, setBounded] = useState('')
  const [inForm, setInForm] = useState('')

  const today = todayISO()

  return (
    <div className="page">
      <PageHeader
        title="日期时间"
        description="一次取到「哪一天的几点」，用于发车、开工与设备检修这类带时刻的业务。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">日历加时分</h2>
          <p className="section-desc">
            面板左边是月历、右边是时与分两列，选完点「确定」才回填；打开时两列自动滚到当前值，点「此刻」会把月历和两列一起带回来。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 未选态</span>
              <DateTimePicker ariaLabel="发车时间" value={basic} onChange={setBasic} />
              <span className="demo-hint">空值显示占位文案，不默认填此刻</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 已选态</span>
              <DateTimePicker
                ariaLabel="检修开始时间"
                value={filled}
                onChange={setFilled}
              />
              <span className="demo-hint">当前值 {filled || '未设置'}</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">③ 禁用态</span>
              <DateTimePicker ariaLabel="系统记录时间" value="2026-11-01 09:00" disabled />
              <span className="demo-hint">由系统写入的字段不给改</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">分钟档位</h2>
          <p className="section-desc">
            默认 5 分钟一档；排班、发车这类按刻钟计的业务改成 15 分钟一档，减少可选值。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 5 分钟一档（默认）</span>
              <DateTimePicker ariaLabel="开工时间" value={step} onChange={setStep} />
              <span className="demo-hint">当前值 {step || '未设置'}</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 15 分钟一档</span>
              <DateTimePicker
                ariaLabel="班次发车时间"
                value={step}
                onChange={setStep}
                minuteStep={15}
              />
              <span className="demo-hint">班次粒度粗一档，分钟列只剩 4 个候选</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">限制边界</h2>
          <p className="section-desc">
            不能选的日期在月历里置灰。下面这个字段不能选今天之后 —— 事故时间、到货时间这类「已经发生」的记录都属这一类。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">只能选今天及以前</span>
            <DateTimePicker
              ariaLabel="事故发生时间"
              value={bounded}
              onChange={setBounded}
              disabledDate={(iso) => iso > today}
            />
            <span className="demo-hint">今天为 {today}；当前值 {bounded || '未设置'}</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">放进表单</h2>
          <p className="section-desc">与相邻字段同高同宽；值偏长时触发器单行省略，不撑破栅格。</p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <Form layout="vertical">
                <FormItem label="发车时间" hint="本地时间，5 分钟一档">
                  <DateTimePicker ariaLabel="表单发车时间" value={inForm} onChange={setInForm} />
                </FormItem>
              </Form>
            </div>
            <div className="demo-block">
              <span className="demo-label">当前值</span>
              <Space size="sm">
                <Tag tone="blue">{inForm || '未设置'}</Tag>
                <span className="demo-hint">值统一按「年-月-日 时:分」</span>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">四个时间类控件各管一件事，先用业务含义判断，不要用「哪个能选得更细」判断。</p>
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
            <Tag tone="red">时间选择 / 时间段</Tag>
            <span className="demo-hint">只有钟点，如每日 08:30 巡检、限行 07:30–20:00</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">带时刻的字段最容易读错，格式与档位比交互更值得抠。</p>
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
