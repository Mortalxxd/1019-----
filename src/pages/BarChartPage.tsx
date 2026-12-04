import PageHeader from '../components/PageHeader'
import { ChartDemo, ChartPreviewProvider, ChartThemeBar } from '../components/charts'
import type { ChartDatum } from '../components/charts'
import { Space, Tag } from '../components/ds'

const MONTHLY: ChartDatum[] = [
  { label: '1 月', value: 1280 },
  { label: '2 月', value: 960 },
  { label: '3 月', value: 1640 },
  { label: '4 月', value: 1890 },
  { label: '5 月', value: 2120 },
  { label: '6 月', value: 1980 },
]

const LINES: ChartDatum[] = [
  { label: '机场高速', value: 3260 },
  { label: '三环路西段', value: 2810 },
  { label: '绕城高速东', value: 2450 },
  { label: '人民南路', value: 1970 },
  { label: '二环高架', value: 1680 },
]

const BY_TYPE: ChartDatum[] = [
  { label: '1 月', value: 760, series: '小型车' },
  { label: '1 月', value: 520, series: '大型车' },
  { label: '2 月', value: 580, series: '小型车' },
  { label: '2 月', value: 380, series: '大型车' },
  { label: '3 月', value: 940, series: '小型车' },
  { label: '3 月', value: 700, series: '大型车' },
  { label: '4 月', value: 1120, series: '小型车' },
  { label: '4 月', value: 770, series: '大型车' },
]

const NOTES = [
  '纵轴必须从 0 开始。截断纵轴会把 2% 的差距画成 2 倍的差距，柱形图最容易被这样误用。',
  '分类没有先后顺序时（城市、部门、线路）用柱形；有连续时间顺序时用折线，不要用柱形画趋势。',
  '分类名长、数量多时改横向：横向柱形可以左对齐读标签，竖向只能斜着或省略成「…」。',
  '多系列超过 3 条就改堆叠或拆图：并排柱一多，读者要靠颜色在两块之间来回找。',
  '柱宽不超过间距的 1.5 倍，太宽的柱子会让读者靠面积估数，而面积不等于数值。',
  '数值标签只给「关键几根」或单系列全给；每根都标时省掉纵轴刻度，否则同一信息说两遍。',
]

export default function BarChartPage() {
  return (
    <ChartPreviewProvider>
      <div className="page">
        <PageHeader
          title="柱形图"
          description="用来比大小：几个并列分类谁多谁少，一眼看出高低。"
          extra={<ChartThemeBar />}
        />

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">竖向与横向</h2>
            <p className="section-desc">
              分类少且名字短用竖向；分类名长或多到 8 个以上改横向，标签左对齐才读得清。
            </p>
          </div>
          <div className="demo-stack">
            <div className="chart-preview-grid">
              <ChartDemo title="竖向 · 各月车流量" hint="6 个分类" type="bar" data={MONTHLY} />
              <ChartDemo title="横向 · 各线路车流量" hint="名字长，改横向" type="bar" data={LINES} horizontal />
            </div>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">数值标签</h2>
            <p className="section-desc">
              分类不超过 6 个时可以每根都标；标了读数就省掉纵轴刻度，避免同一信息说两遍。
            </p>
          </div>
          <div className="demo-stack">
            <ChartDemo
              title="带读数的横向柱形"
              hint="读数标在柱端，数值轴省掉"
              type="bar"
              data={LINES}
              horizontal
              label
            />
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">多系列并排</h2>
            <p className="section-desc">
              两条系列能并排比较；三条以上改堆叠柱，否则读者要靠颜色在两块之间来回找。
            </p>
          </div>
          <div className="demo-stack">
            <div className="chart-preview-grid">
              <ChartDemo title="并排 · 小型车与大型车" hint="比较两者之差" type="bar" data={BY_TYPE} />
              <ChartDemo title="堆叠 · 同一批数据" hint="看总量与构成" type="stacked" data={BY_TYPE} />
            </div>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">控件分工</h2>
            <p className="section-desc">三种「柱」各自回答一个问题，不要互相顶替。</p>
          </div>
          <div className="demo-stack">
            <Space size="md">
              <Tag tone="blue">柱形图</Tag>
              <span className="demo-hint">分类之间比大小，如各线路车流量</span>
            </Space>
            <Space size="sm">
              <Tag tone="green">堆叠柱图</Tag>
              <span className="demo-hint">既看总量又看构成，如每月总量里的小型车 / 大型车</span>
            </Space>
            <Space size="sm">
              <Tag tone="amber">折线图</Tag>
              <span className="demo-hint">连续时间上的走向，如半年的流量趋势</span>
            </Space>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">注意事项</h2>
            <p className="section-desc">柱形的坑集中在「纵轴起点」和「分类太多」上。</p>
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
