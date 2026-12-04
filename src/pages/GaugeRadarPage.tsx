import PageHeader from '../components/PageHeader'
import { CHART_HEIGHTS, ChartDemo, ChartPreviewProvider, ChartThemeBar } from '../components/charts'
import type { ChartDatum } from '../components/charts'
import { Space, Tag } from '../components/ds'

const TARGET: ChartDatum[] = [{ label: '年度目标', value: 72 }]
const OVERLOAD: ChartDatum[] = [{ label: '超载率', value: 18 }]
const MILEAGE: ChartDatum[] = [{ label: '养护里程', value: 1640 }]
const SCORE: ChartDatum[] = [
  { label: '安全', value: 86, series: '本月' },
  { label: '准时', value: 74, series: '本月' },
  { label: '服务', value: 92, series: '本月' },
  { label: '成本', value: 68, series: '本月' },
  { label: '合规', value: 81, series: '本月' },
  { label: '安全', value: 79, series: '上月' },
  { label: '准时', value: 81, series: '上月' },
  { label: '服务', value: 85, series: '上月' },
  { label: '成本', value: 72, series: '上月' },
  { label: '合规', value: 76, series: '上月' },
]

const NOTES = [
  '仪表盘只放「一个数」，而且要有明确上限。没有上限的指标（车流量、里程）不要用仪表盘。',
  '一屏不要超过 3 个仪表盘。多了就变成一排彩色弧线，读者不再读数值。',
  '中心读数必须带单位与上限（72% ／ 上限 100%），只写「72」会被读成 72 次或 72 辆。',
  '雷达图的三到六个维度必须同量纲或已归一化。混着「次数」和「百分比」的雷达图没法比较。',
  '雷达图的面积没有含义：面积会随维度顺序变化，只能比同一条轴上的长度。',
  '维度超过六个就改成分组柱形，雷达多边形会缠成一团；维度少于三个用仪表或直接写数。',
]

export default function GaugeRadarPage() {
  return (
    <ChartPreviewProvider>
      <div className="page">
        <PageHeader
          title="仪表盘与雷达"
          description="一个看单指标完成了多少，一个看多个维度的强弱长短。"
          extra={<ChartThemeBar />}
        />

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">仪表盘</h2>
            <p className="section-desc">
              弧长表示占上限的比例，中心写读数。上限由图决定，不随数据变。
            </p>
          </div>
          <div className="demo-stack">
            <div className="chart-preview-grid">
              <ChartDemo
                title="年度目标完成率"
                hint="上限 100%"
                type="gauge"
                data={TARGET}
                max={100}
                unit="%"
                height={CHART_HEIGHTS.sm}
              />
              <ChartDemo
                title="超载率"
                hint="越低越好"
                type="gauge"
                data={OVERLOAD}
                max={100}
                unit="%"
                height={CHART_HEIGHTS.sm}
              />
            </div>
            <ChartDemo
              title="养护里程"
              hint="上限不是 100，要显式给"
              type="gauge"
              data={MILEAGE}
              max={2000}
              unit="km"
              height={CHART_HEIGHTS.sm}
            />
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">雷达图</h2>
            <p className="section-desc">
              三到六个同量纲的维度合成一个多边形，看哪个维度短、两批数据差在哪。
            </p>
          </div>
          <div className="demo-stack">
            <ChartDemo title="服务质量五维评分" hint="两条系列" type="radar" data={SCORE} height={CHART_HEIGHTS.lg} />
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">控件分工</h2>
            <p className="section-desc">圆形的图很多，区别在「几个数」和「有没有上限」。</p>
          </div>
          <div className="demo-stack">
            <Space size="md">
              <Tag tone="blue">仪表盘</Tag>
              <span className="demo-hint">单指标对有明确上限的目标，如完成率、超载率</span>
            </Space>
            <Space size="sm">
              <Tag tone="green">雷达图</Tag>
              <span className="demo-hint">多个同量纲维度看强弱，如五维服务质量</span>
            </Space>
            <Space size="sm">
              <Tag tone="amber">环形图</Tag>
              <span className="demo-hint">构成占比，各部分加起来是 100%</span>
            </Space>
            <Space size="sm">
              <Tag tone="purple">进度条</Tag>
              <span className="demo-hint">列表里逐条看完成度，比仪表盘省空间</span>
            </Space>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">注意事项</h2>
            <p className="section-desc">这两种图最容易被当成装饰，先看这几条。</p>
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
