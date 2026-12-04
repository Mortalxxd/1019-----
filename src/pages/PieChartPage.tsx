import PageHeader from '../components/PageHeader'
import { ChartDemo, ChartPreviewProvider, ChartThemeBar } from '../components/charts'
import type { ChartDatum } from '../components/charts'
import { Space, Tag } from '../components/ds'

const CATEGORY: ChartDatum[] = [
  { label: '超速', value: 42 },
  { label: '违停', value: 26 },
  { label: '闯红灯', value: 18 },
  { label: '未系安全带', value: 9 },
  { label: '其他', value: 5 },
]

const TOO_MANY: ChartDatum[] = [
  { label: '超速', value: 42 },
  { label: '违停', value: 26 },
  { label: '闯红灯', value: 18 },
  { label: '未系安全带', value: 9 },
  { label: '压线', value: 7 },
  { label: '逆行', value: 5 },
  { label: '占用应急车道', value: 4 },
  { label: '未年检', value: 3 },
  { label: '其他', value: 2 },
]

const NOTES = [
  '饼图只回答「构成」：各部分加起来必须是 100%。能同时大于 100% 的数据（人次、次数）不能用饼图。',
  '分类不超过 5 项。第 6 项起扇区小于自身标签，读者只能靠图例反查，等于白画。',
  '扇区必须排序：从最大扇区起按顺时针递减，读者才能顺着读；乱序的饼图每块都要重新比。',
  '环形图比饼图省中心空间，中心可以放总量读数；但环形本身更难比较面积，占比差异小时改用柱形。',
  '不要用 3D 或分离扇区做强调。透视会改变面积比例，看上去的占比就不是真实占比。',
  '同一屏里别并排放两张饼图做对比：人眼比较扇形面积的能力很差，这种情况用条形图。',
]

export default function PieChartPage() {
  return (
    <ChartPreviewProvider>
      <div className="page">
        <PageHeader
          title="饼图"
          description="用来看构成：一个整体被分成哪几块，每块占多少。"
          extra={<ChartThemeBar />}
        />

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">饼与环形</h2>
            <p className="section-desc">
              饼图只有一种读法 —— 看每块占整体的多少；环形把中心空出来放总量，大屏里更常用。
            </p>
          </div>
          <div className="demo-stack">
            <div className="chart-preview-grid">
              <ChartDemo title="饼图 · 违法类型构成" hint="看占比" type="pie" data={CATEGORY} />
              <ChartDemo title="环形图 · 同一批数据" hint="中心可放总量" type="donut" data={CATEGORY} />
            </div>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">分类过多</h2>
            <p className="section-desc">
              9 项时后面几块小到看不清，而且「其他」和别的项混在一起；并成 5 项以内才读得出构成。
            </p>
          </div>
          <div className="demo-stack">
            <div className="chart-preview-grid">
              <ChartDemo title="9 项 · 太碎" hint="后半段看不出差别" type="pie" data={TOO_MANY} />
              <ChartDemo title="5 项 · 合并后" hint="小项并入「其他」" type="pie" data={CATEGORY} />
            </div>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">扇区标签</h2>
            <p className="section-desc">
              卡片够宽、分类够少时可以标百分比；窄卡片里外置标签会互相压住，交给图例更稳。
            </p>
          </div>
          <div className="demo-stack">
            <ChartDemo title="带百分比标签的环形图" hint="分类少、画布宽时才用" type="donut" data={CATEGORY} label />
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">控件分工</h2>
            <p className="section-desc">都能表达「一份占多少」，区别在总量是否唯一。</p>
          </div>
          <div className="demo-stack">
            <Space size="md">
              <Tag tone="blue">饼图</Tag>
              <span className="demo-hint">总量唯一且各部分互斥，如违法类型构成</span>
            </Space>
            <Space size="sm">
              <Tag tone="green">环形图</Tag>
              <span className="demo-hint">同上，但要在大屏中心补一个总量读数</span>
            </Space>
            <Space size="sm">
              <Tag tone="amber">柱形图</Tag>
              <span className="demo-hint">分类多于 5 项，或要精确比较两块之差</span>
            </Space>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">注意事项</h2>
            <p className="section-desc">饼图是误用率最高的图表，先看这几条再决定用不用。</p>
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
