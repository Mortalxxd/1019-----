import PageHeader from '../components/PageHeader'
import { ChartDemo, ChartPreviewProvider, ChartThemeBar } from '../components/charts'
import type { ChartDatum } from '../components/charts'
import { Space, Tag } from '../components/ds'

const CROWDING: ChartDatum[] = [
  { label: '一环', value: 38 },
  { label: '二环', value: 52 },
  { label: '三环', value: 61 },
  { label: '绕城', value: 47 },
  { label: '放射线', value: 29 },
  { label: '支路', value: 18 },
]

const TWO_GROUPS: ChartDatum[] = [
  { label: '一环', value: 38, series: '早高峰' },
  { label: '一环', value: 31, series: '晚高峰' },
  { label: '二环', value: 52, series: '早高峰' },
  { label: '二环', value: 58, series: '晚高峰' },
  { label: '三环', value: 61, series: '早高峰' },
  { label: '三环', value: 72, series: '晚高峰' },
  { label: '绕城', value: 47, series: '早高峰' },
  { label: '绕城', value: 44, series: '晚高峰' },
  { label: '放射线', value: 29, series: '早高峰' },
  { label: '放射线', value: 35, series: '晚高峰' },
  { label: '支路', value: 18, series: '早高峰' },
  { label: '支路', value: 21, series: '晚高峰' },
]

const NOTES = [
  '散点图回答「分布」：多数落在哪、有没有离群点、两批数据是不是成团分的。',
  '只看单批数据的散点时，它其实等价于「打点图」；读者会问「为什么不用柱形」，要有明确理由再用。',
  '点要能区分：多系列时靠颜色分，不要靠形状硬撑 —— 大屏分辨率下一米外看不清三角形还是圆形。',
  '点的直径别超过纵轴刻度的 1/10，点一大就会互相盖住，看上去像缺数据。',
  '离群点要能追溯到具体对象（哪条线路、哪个时段），否则它只是一颗让人困惑的点。',
  '样本少于 8 个时改用柱形或直接列数：散点的价值在「多」，点太少看不出分布。',
]

export default function ScatterChartPage() {
  return (
    <ChartPreviewProvider>
      <div className="page">
        <PageHeader
          title="散点图"
          description="用来看分布：数值落在哪个区间、有没有离群的异常。"
          extra={<ChartThemeBar />}
        />

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">单批分布</h2>
            <p className="section-desc">
              一批数据按分类打点，看哪个分类的值明显离开大部队 —— 那就是要追的对象。
            </p>
          </div>
          <div className="demo-stack">
            <ChartDemo title="各环线拥堵值" hint="离群点一眼可见" type="scatter" data={CROWDING} />
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">两批对照</h2>
            <p className="section-desc">
              两条系列落在同一张图上，看两批数据是否成团分开、有没有交叉的区段。
            </p>
          </div>
          <div className="demo-stack">
            <ChartDemo title="早高峰与晚高峰拥堵值" hint="两条系列" type="scatter" data={TWO_GROUPS} />
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">控件分工</h2>
            <p className="section-desc">都能表达「一堆数值」，区别在要不要读出每个分类的量。</p>
          </div>
          <div className="demo-stack">
            <Space size="md">
              <Tag tone="blue">散点图</Tag>
              <span className="demo-hint">看分布与离群，如各环线拥堵值散布在哪</span>
            </Space>
            <Space size="sm">
              <Tag tone="green">柱形图</Tag>
              <span className="demo-hint">要逐个读出分类的量，如各线路车流量排名</span>
            </Space>
            <Space size="sm">
              <Tag tone="amber">折线图</Tag>
              <span className="demo-hint">看连续时间上的走向，不是分布</span>
            </Space>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">注意事项</h2>
            <p className="section-desc">散点的坑集中在「点太少」和「点太大」上。</p>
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
