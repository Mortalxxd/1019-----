import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { Form, FormItem, Space, Tag, TimePicker } from '../components/ds'

const NOTES = [
  '时间只到某一天里的某一刻：需要跨天请用日期时间或时间段，别在一个字段里塞两个含义。',
  '分钟档位按业务定：排班、班次用 5 或 15 分钟一档就够；确需精确到秒（打卡机、监控回放）时开秒列，并把秒档位定粗一档。',
  '「此刻」这类快捷入口只在真的填「现在」时给；它会把值写死成当时那一秒，业务要的是相对时间就别用。',
  '展示格式统一 HH:mm，不混用「8:00 / 08:00 / 8点」—— 同一列里出现三种写法，排序和比对都会错。',
  '空值与 00:00 不同：空值代表没填，零点是一个真实时刻，别用 00:00 顶替空值。',
  '时间字段要给出时区前提（本地时间），跨区域业务在字段说明里写清，别让用户自己猜。',
]

export default function TimePickerPage() {
  const [start, setStart] = useState('08:30')
  const [shift, setShift] = useState('')
  const [precise, setPrecise] = useState('18:00')
  const [preciseSecond, setPreciseSecond] = useState('06:30:00')

  return (
    <div className="page">
      <PageHeader
        title="时间选择"
        description="只取一天里的钟点，用于班次起止与巡检时点。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">时与分</h2>
          <p className="section-desc">
            面板分两列：左侧选时、右侧选分，分钟档位由字段决定。选完点确定才回填，点取消不改值。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <span className="demo-label">① 5 分钟一档</span>
              <TimePicker ariaLabel="巡检开始时间" value={start} onChange={setStart} minuteStep={5} clearable />
              <span className="demo-hint">排班、巡检最常用的一档：{start || '未设置'}</span>
            </div>
            <div className="demo-block">
              <span className="demo-label">② 15 分钟一档</span>
              <TimePicker ariaLabel="班次交接时间" value={precise} onChange={setPrecise} minuteStep={15} />
              <span className="demo-hint">班次粒度用 15 分钟，减少可选档位</span>
            </div>
          </div>
          <div className="demo-block">
            <span className="demo-label">③ 未选态</span>
            <TimePicker ariaLabel="每日断电时间" value={shift} onChange={setShift} placeholder="未设置" clearable />
            <span className="demo-hint">空值不显示 00:00，显示占位文案</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">精确到秒</h2>
          <p className="section-desc">
            只有打卡机、监控回放这类真要按秒对时的字段才开秒，并把秒档位定粗一档；其余场景开到分就够。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-block">
            <span className="demo-label">开启秒列</span>
            <TimePicker
              ariaLabel="监控回放起点"
              value={preciseSecond}
              onChange={setPreciseSecond}
              showSeconds
              secondStep={5}
            />
            <span className="demo-hint">面板变三列（时 / 分 / 秒），值回填成 {preciseSecond || 'HH:mm:ss'}</span>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">巡检时点</h2>
          <p className="section-desc">
            巡检计划只关心每天几点，不需要日期。字段上方写清时区与档位，用户就不用猜「这里能选到分钟吗」。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <div className="demo-block">
              <Form layout="vertical">
                <FormItem label="每日巡检时点" hint="本地时间，5 分钟一档">
                  <TimePicker ariaLabel="每日巡检时点" value={start} onChange={setStart} minuteStep={5} clearable />
                </FormItem>
              </Form>
            </div>
            <div className="demo-block">
              <span className="demo-label">当前值</span>
              <Space size="sm">
                <Tag tone="blue">{start || '未设置'}</Tag>
                <span className="demo-hint">值统一按「时:分」显示</span>
              </Space>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">控件分工</h2>
          <p className="section-desc">四个时间类控件各管一件事，别互相顶替。</p>
        </div>
        <div className="demo-stack">
          <Space size="md">
            <Tag tone="blue">时间选择</Tag>
            <span className="demo-hint">某一天的某个钟点，如 08:30 开始巡检</span>
          </Space>
          <Space size="sm">
            <Tag tone="green">时间段</Tag>
            <span className="demo-hint">同一天内的起止钟点，如限行时段 07:30–20:00</span>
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
          <p className="section-desc">时间字段的坑集中在「空值」和「格式」上。</p>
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
