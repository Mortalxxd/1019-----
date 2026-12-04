import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Button, Calendar, Space, Tag } from '../components/ds'

const NOTES = [
  '日历用于「挑一天」或「看这个月的排布」：排班、巡检计划、发证日期。只填日期且不需要看排布时，用日期选择器更省地方。',
  '周一开头还是周日开头要跟业务习惯走；中文后台一律周一开头，不要一页一个样。',
  '今天、已选日期各给一种标记：今天用主题色文字，选中用实心色块，两者不要用同一种表达。',
  '不可选日期置灰而不是隐藏：整月里挖空几天会让用户怀疑日历渲染错了。',
  '月度统计要跟着面板走：翻到上个月，下面的数字也要换成上个月的，别只换表头。',
  '日历本身不带时间：需要具体钟点时配时间选择，不要在一个格子里塞两个含义。',
]

export default function CalendarPage() {
  const [date, setDate] = useState('2026-11-26')
  const [pick, setPick] = useState('')
  const [panel, setPanel] = useState('2026-11')

  return (
    <div className="page">
      <PageHeader
        title="日历"
        description="按月排开，既能挑某天也能看整月排布。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">挑选日期</h2>
          <p className="section-desc">
            周一开头、每周七列；今天用主题色文字标出，选中日使用实心主题色块。翻月用左右箭头，选中值不受翻月影响。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 默认形态</span>
              <Calendar value={date} onChange={setDate} ariaLabel="核验日期" />
              <span className="demo-hint">已选 {date}</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 周末不可选</span>
              <Calendar
                value={pick}
                onChange={setPick}
                ariaLabel="排班日期"
                disabledDate={(value) => {
                  const day = new Date(`${value}T00:00:00`).getDay()
                  return day === 0 || day === 6
                }}
              />
              <span className="demo-hint">周末置灰保留位置，不是直接删掉</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">与统计联动</h2>
          <p className="section-desc">
            日历常和「本月排班」这类数字并排。翻月时表头、日历、下面的小计必须同步，否则用户会读到上个月的数字。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <Calendar value={date} onChange={setDate} onPanelChange={setPanel} ariaLabel="带统计的日历" />
            </div>
            <div className="demo-block">
              <span className="demo-label">当前面板</span>
              <Space size="sm" wrap>
                <Tag tone="blue">{panel}</Tag>
                <Tag tone="green">已选 {date || '未选'}</Tag>
              </Space>
              <span className="demo-hint">翻月时面板月份跟着变，选中值保持不动</span>
              <div className="calendar-demo-actions">
                <span className="demo-label">常见连同</span>
                <Space size="sm">
                  <Button variant="tertiary" size="small">
                    导出本月
                  </Button>
                  <Button variant="secondary" size="small">
                    批量排班
                  </Button>
                </Space>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">都是选日期，区别在「要不要看见整月」。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">日历</Tag>
            <span className="demo-hint">要看整月排布、有不可选日期、有月度统计</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">日期选择</Tag>
            <span className="demo-hint">只挑某一天，表单里省地方</span>
          </Space>
          <Space size="sm">
            <Tag tone="amber">时间段选择</Tag>
            <span className="demo-hint">一次给起止两个钟点</span>
          </Space>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">日历最容易出的错是「标记混乱」：今天、选中、禁用三种状态分不清。</p>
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
