import PageHeader from '../components/PageHeader'
import { ChartDemo, ChartPreviewProvider, ChartThemeBar } from '../components/charts'
import type { ChartDatum } from '../components/charts'
import { Space, Tag } from '../components/ds'

const HOURLY: ChartDatum[] = [
  { label: '06:00', value: 420 },
  { label: '08:00', value: 1860 },
  { label: '10:00', value: 1240 },
  { label: '12:00', value: 980 },
  { label: '14:00', value: 1100 },
  { label: '17:00', value: 2140 },
  { label: '19:00', value: 1620 },
  { label: '21:00', value: 640 },
]

const TWO_LINES: ChartDatum[] = [
  { label: '周一', value: 1640, series: '工作日均值' },
  { label: '周一', value: 980, series: '周末均值' },
  { label: '周二', value: 1720, series: '工作日均值' },
  { label: '周二', value: 1040, series: '周末均值' },
  { label: '周三', value: 1810, series: '工作日均值' },
  { label: '周三', value: 1260, series: '周末均值' },
  { label: '周四', value: 1760, series: '工作日均值' },
  { label: '周四', value: 1420, series: '周末均值' },
  { label: '周五', value: 1920, series: '工作日均值' },
  { label: '周五', value: 1680, series: '周末均值' },
]

const NOTES = [
  '折线只用于「连续的时间轴」。分类之间没有先后顺序（城市、部门）时用柱形，折线会暗示一种不存在的先后。',
  '点要少而实：超过 30 个点就该按周 / 月聚合，或者改面积图看趋势，别让读者数折点。',
  '平滑曲线会「画出数据里没有的拐弯」，趋势展示可以用，读数要精确时保持折线。',
  '多系列超过 3 条就拆图或改堆叠面积：四条以上的折线交叉后谁也认不出哪条是哪条。',
  '空值不要补 0。某一时段没数据就断开，补 0 会画出一个「流量归零」的假谷底。',
  '面积图的填充只表达「累计感」，不适合并列比较 —— 层叠后下层被完全遮住，读数无从谈起。',
]

export default function LineChartPage() {
  return (
    <ChartPreviewProvider>
      <div className="page">
        <PageHeader
          title="折线图"
          description="用来看趋势：数值随时间怎么涨、怎么落，拐点在哪。"
          extra={<ChartThemeBar />}
        />

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">折线与面积</h2>
            <p className="section-desc">
              折线读的是「点与点之间的变化」，面积读的是「累计的量」。同一批数据，关注点不同就换画法。
            </p>
          </div>
          <div className="demo-stack">
            <div className="chart-preview-grid">
              <ChartDemo title="折线 · 全天车流量" hint="看拐点" type="line" data={HOURLY} />
              <ChartDemo title="面积 · 同一批数据" hint="看累计量级" type="area" data={HOURLY} />
            </div>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">折点与平滑</h2>
            <p className="section-desc">
              折点标出真实采样位置，读数要精确时用它；平滑只用于示意趋势，会让曲线经过数据里没有的点。
            </p>
          </div>
          <div className="demo-stack">
            <div className="chart-preview-grid">
              <ChartDemo title="带折点" hint="能读出每个采样值" type="line" data={HOURLY} />
              <ChartDemo title="平滑" hint="只看走向" type="line" data={HOURLY} smooth />
            </div>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">两条系列</h2>
            <p className="section-desc">
              两条折线可以直接比；三条以上交叉后认不出谁是谁，该拆图或改堆叠面积。
            </p>
          </div>
          <div className="demo-stack">
            <ChartDemo title="工作日与周末均值" hint="两条系列" type="line" data={TWO_LINES} />
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">控件分工</h2>
            <p className="section-desc">都带「走向」，区别在横轴是什么。</p>
          </div>
          <div className="demo-stack">
            <Space size="md">
              <Tag tone="blue">折线图</Tag>
              <span className="demo-hint">连续时间上的走向，如全天车流量</span>
            </Space>
            <Space size="sm">
              <Tag tone="green">面积图</Tag>
              <span className="demo-hint">同一走向 + 累计量级，如全天累计通行量</span>
            </Space>
            <Space size="sm">
              <Tag tone="amber">柱形图</Tag>
              <span className="demo-hint">并列分类比大小，时间不连续或分类要精确比对时用它</span>
            </Space>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">注意事项</h2>
            <p className="section-desc">折线图的坑集中在「空值」和「点太多」上。</p>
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
    </ChartPreviewProvider>
  )
}
