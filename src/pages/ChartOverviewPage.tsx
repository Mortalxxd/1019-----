import PageHeader from '../components/PageHeader'
import {
  CHART_HEIGHTS,
  ChartDemo,
  ChartPreviewProvider,
  ChartThemeBar,
  chartPalette,
  chartPaletteDark,
} from '../components/charts'
import type { ChartColor, ChartDatum } from '../components/charts'
import { Space, Tag } from '../components/ds'

const TRAFFIC: ChartDatum[] = [
  { label: '1 月', value: 1280 },
  { label: '2 月', value: 960 },
  { label: '3 月', value: 1640 },
  { label: '4 月', value: 1890 },
  { label: '5 月', value: 2120 },
  { label: '6 月', value: 1980 },
]

const VIOLATION: ChartDatum[] = [
  { label: '超速', value: 42 },
  { label: '违停', value: 26 },
  { label: '闯红灯', value: 18 },
  { label: '未系安全带', value: 9 },
  { label: '其他', value: 5 },
]

const SCATTER: ChartDatum[] = [
  { label: '一环', value: 38 },
  { label: '二环', value: 52 },
  { label: '三环', value: 61 },
  { label: '绕城', value: 47 },
  { label: '放射线', value: 29 },
  { label: '支路', value: 18 },
]

const SELECTION: Array<{ tag: string; tone: 'blue' | 'green' | 'amber' | 'red' | 'purple'; question: string; chart: string }> = [
  { tag: '比大小', tone: 'blue', question: '哪个城市、哪条线最多？', chart: '柱形图' },
  { tag: '看趋势', tone: 'green', question: '这半年的车流量怎么走？', chart: '折线图 / 面积图' },
  { tag: '看构成', tone: 'amber', question: '违法类型各占多少？', chart: '饼图 / 环形图' },
  { tag: '看分布', tone: 'purple', question: '各环线的拥堵值散布在哪？', chart: '散点图' },
  { tag: '看进度', tone: 'red', question: '今年目标完成了多少？', chart: '仪表盘' },
]

const NOTES = [
  '一张图只回答一个问题。想同时看「趋势 + 占比」，拆成两张，不要在一张里塞双轴。',
  '分类多于 8 个先聚合：柱形与饼图的第 9 条起就靠颜色区分，读者已经分不清；超出部分并成「其他」。',
  '饼图只在「构成」且分类不超过 5 项时用。环形图比饼图省中心空间，可以放总量读数。',
  '纵轴不从 0 开始会放大差异、误导判断；折线图允许截断，柱形图必须从 0 起。',
  '亮色与暗色各有一套色板，同一个字段在两种底上必须同色序 —— 换底色不能换语义。',
  '大屏上一屏别超过 6 张图。超过之后没有人真的在看，只是在填满画布。',
]

function PaletteSwatch({ colors }: { colors: ChartColor[] }) {
  return (
    <div className="chart-palette">
      {colors.map((color) => (
        <div className="chart-swatch" key={color.index}>
          <span className="chart-swatch-chip" style={{ background: `var(--color-chart-${color.index})` }} />
          <span className="chart-swatch-name">{color.name}</span>
          <span className="chart-swatch-hex">{color.hex}</span>
        </div>
      ))}
    </div>
  )
}

export default function ChartOverviewPage() {
  return (
    <ChartPreviewProvider>
      <div className="page">
        <PageHeader
          title="图表"
          description="把数值画成能一眼看出差别的形状，用于比较、趋势与构成。"
          extra={<ChartThemeBar />}
        />

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">五种基本图</h2>
            <p className="section-desc">
              右上角可切换亮色 / 暗色预览底：亮色用于后台页面，暗色是大屏的真实底色。
            </p>
          </div>
          <div className="demo-stack">
            <div className="chart-preview-grid">
              <ChartDemo title="柱形图 · 各月车流量" hint="比大小" type="bar" data={TRAFFIC} />
              <ChartDemo title="折线图 · 各月车流量" hint="看趋势" type="line" data={TRAFFIC} />
              <ChartDemo title="饼图 · 违法类型构成" hint="看构成" type="pie" data={VIOLATION} height={CHART_HEIGHTS.md} />
              <ChartDemo title="散点图 · 环线拥堵值" hint="看分布" type="scatter" data={SCATTER} height={CHART_HEIGHTS.md} />
            </div>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">色板</h2>
            <p className="section-desc">
              两套色板各 12 位：亮色取中台语义色，暗色取大屏「深蓝科技」色板。同一字段在两种底上保持同一序位。
            </p>
          </div>
          <div className="demo-stack">
            <div className="chart-preview-grid">
              <div className="chart-preview">
                <div className="chart-preview-head">
                  <span className="chart-preview-title">亮色板</span>
                  <span className="chart-preview-hint">后台页面</span>
                </div>
                <PaletteSwatch colors={chartPalette} />
              </div>
              <div className="chart-preview is-dark is-chart-dark-surface">
                <div className="chart-preview-head">
                  <span className="chart-preview-title">暗色板</span>
                  <span className="chart-preview-hint">大屏画布</span>
                </div>
                <PaletteSwatch colors={chartPaletteDark} />
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">无数据</h2>
            <p className="section-desc">
              查询没结果时给中台空态，不要画一条贴在 0 上的假曲线 —— 那会被读成「真的归零了」。
            </p>
          </div>
          <div className="demo-stack">
            <div className="chart-preview-grid">
              <ChartDemo title="无数据 · 空态" hint="查询没结果" type="bar" data={[]} />
              <ChartDemo
                title="无数据 · 自定义文案"
                hint="说清下一步做什么"
                type="line"
                data={[]}
                emptyText="该时段没有通行记录"
              />
            </div>
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">怎么选</h2>
            <p className="section-desc">先用「想回答什么问题」判断，不要用「哪个画出来好看」判断。</p>
          </div>
          <div className="demo-stack">
            {SELECTION.map((item) => (
              <Space size="sm" key={item.tag}>
                <Tag tone={item.tone}>{item.tag}</Tag>
                <span className="demo-hint">
                  {item.question} → {item.chart}
                </span>
              </Space>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="section-head">
            <h2 className="section-title">注意事项</h2>
            <p className="section-desc">图表的坑集中在「坐标轴」和「分类太多」上。</p>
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
