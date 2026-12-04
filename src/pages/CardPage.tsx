import PageHeader from '../components/PageHeader'
import { Button, Card, DataTable, Space, Tag } from '../components/ds'
import type { DataColumn } from '../components/ds'
import Icon from '../icons'

const NOTES = [
  '卡片是「一块独立信息」的容器，不是布局格子。只是为了分栏而套卡片，会让一屏出现七八个框，反而看不出主次。',
  '同一屏里卡片不要嵌套卡片：外层卡片已经有背景、描边与圆角，里面再放卡片只会加重边框噪音，用分割线或分组标题就够。',
  '标题栏带分割线时，正文必须留出间距（卡片自身内边距 24px 已包含）。表格、列表这类自带留白的模块用「去内边距」形态，由它们自己管上下间距，别让分割线贴着表头。',
  '标题右侧的操作区只放与本卡直接相关的动作，最多两个；再多收进「更多」下拉。',
  '卡片高度不设死：同一行的卡片由内容撑开、按最高者对齐，缺省内容用空状态占位，不要写「暂无数据」四个字凑高度。',
  '卡片不做可点击容器。整卡可点会让卡内的按钮、链接与整卡点击互相打架，需要点击就放明确的按钮。',
]

interface TaskRow {
  id: string
  name: string
  owner: string
  status: string
}

const ROWS: TaskRow[] = [
  { id: 'T-1042', name: '危化运输企业年度核验', owner: '林悦', status: '进行中' },
  { id: 'T-1043', name: '双流区校车线路复核', owner: '陈舟', status: '待开始' },
  { id: 'T-1044', name: '龙泉驿货运联营资质更新', owner: '周珂', status: '已完成' },
]

const COLUMNS: DataColumn<TaskRow>[] = [
  { key: 'id', title: '任务号', width: '120px' },
  { key: 'name', title: '任务名称' },
  { key: 'owner', title: '负责人', width: '100px' },
  { key: 'status', title: '状态', width: '100px' },
]

export default function CardPage() {
  return (
    <div className="page">
      <PageHeader
        title="卡片"
        description="把一块信息收进统一容器，自带标题栏与操作区。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">头部形态</h2>
          <p className="section-desc">
            标题与说明负责讲清「这块是什么」，右上操作区只放与本卡直接相关的动作。没有标题时不渲染标题栏，正文直接顶到内边距上。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <Card title="待办任务" subtitle="按截止时间排序" extra={<Button size="small" variant="tertiary">查看全部</Button>}>
              <Space size="sm">
                <Icon name="clipboard-list" size={16} />
                <span>今日待办 6 项，其中 2 项已逾期</span>
              </Space>
            </Card>
            <Card title="只有标题">
              <Space size="sm">
                <Icon name="chart-bar" size={16} />
                <span>本周新增企业 18 家，环比 +12%</span>
              </Space>
            </Card>
          </div>
          <Card
            footer={
              <>
                <Button variant="secondary" size="small">
                  取消
                </Button>
                <Button size="small">确定</Button>
              </>
            }
          >
            <span>这张卡没有标题、副标题与右上操作区，标题栏整块不出现：正文直接落在内边距里，底部操作区自带分割线与右对齐。</span>
          </Card>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">标题栏与表格</h2>
          <p className="section-desc">
            标题栏加分割线时，正文与分割线之间必须有间距，否则表头会贴着线。这段间距固定 16px，表格自带的顶部留白不会与之叠加。
          </p>
        </div>
        <div className="demo-stack">
          <Card
            title="核验任务"
            subtitle="数据来自任务中心，每 5 分钟同步"
            divided
            extra={<Button size="small" variant="tertiary" icon="refresh">刷新</Button>}
          >
            <DataTable columns={COLUMNS} rows={ROWS} rowKey={(row) => row.id} />
          </Card>
          <span className="demo-hint">分割线 → 正文之间保留 16px 以上间距；表格模块自带顶部内边距，两者不叠加成一片空白</span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">卡片等高</h2>
          <p className="section-desc">
            同一行的卡片由内容撑开、按最高者对齐；内容少的一张不塌，缺内容时用空状态占位，而不是让它短一截。
          </p>
        </div>
        <div className="demo-stack">
          <div className="demo-grid">
            <Card title="企业风险分布" subtitle="按风险等级统计">
              <Space size="md">
                <Tag tone="green">低风险 62</Tag>
                <Tag tone="amber">一般 21</Tag>
                <Tag tone="orange">较大 9</Tag>
                <Tag tone="red">重大 3</Tag>
              </Space>
            </Card>
            <Card title="教育培训" subtitle="按课程类型统计">
              <span>安全教育 36 · 应急处置 24</span>
            </Card>
          </div>
          <span className="demo-hint">两张卡高度一致，短内容不缩水</span>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">卡片多了就不是卡片，是一堵墙。</p>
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
