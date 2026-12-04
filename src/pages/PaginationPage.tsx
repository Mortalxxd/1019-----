import { useState } from 'react'
import Icon from '../icons'
import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import { DataTable, Pagination } from '../components/ds'

type OrderStatus = '待接单' | '运输中' | '已完成' | '异常'

interface OrderRow {
  no: string
  customer: string
  route: string
  status: OrderStatus
  amount: number
}

const STATUS_TONE: Record<OrderStatus, string> = {
  待接单: 'is-amber',
  运输中: 'is-blue',
  已完成: 'is-green',
  异常: 'is-red',
}

const CUSTOMERS = ['宁波远洋物流', '杭州联运供应链', '苏州捷运国际', '温州顺通运输', '嘉兴中远仓配', '金华恒通物流']
const ROUTES = ['宁波 → 上海', '杭州 → 南京', '苏州 → 合肥', '温州 → 杭州', '嘉兴 → 宁波', '金华 → 南昌']
const STATUSES: OrderStatus[] = ['待接单', '运输中', '已完成', '异常', '已完成', '运输中']
const AMOUNTS = [12800, 6450, 23900, 3800, 15600, 9200]

const ALL_ROWS: OrderRow[] = Array.from({ length: 128 }, (_, index) => ({
  no: `TB2026${101900 + index}`,
  customer: CUSTOMERS[index % CUSTOMERS.length],
  route: ROUTES[index % ROUTES.length],
  status: STATUSES[index % STATUSES.length],
  amount: AMOUNTS[index % AMOUNTS.length],
}))

const SCENES = [
  { id: 'few', name: '少量数据 · 2 页', note: '共 18 条，全部页码直接铺开', total: 18, pageSize: 10, jumper: false },
  { id: 'medium', name: '中等数据 · 12 页', note: '共 118 条，中间页码自动省略', total: 118, pageSize: 10, jumper: false },
  { id: 'many', name: '大量数据 · 236 页', note: '共 2,360 条，配合跳页输入直达', total: 2360, pageSize: 10, jumper: true },
  { id: 'empty', name: '无数据 · 0 页', note: '共 0 条，页码与箭头全部禁用', total: 0, pageSize: 10, jumper: false },
]

const SPECS = [
  {
    item: '分页高度',
    value: '28px，小尺寸 24px',
    usage: '与按钮、选择器同高；小尺寸是整组一起压（页码 / 箭头 / 省略号 / 每页条数 / 跳页输入），字号仍为 14px',
  },
  { item: '页码按钮', value: '最小 28 × 28，圆角 4px', usage: '两位数自适应加宽，左右内边距 6px，按钮间距 8px' },
  { item: '默认态', value: '白底 + 1px 中性描边', usage: '描边恒定保留，文字与图标用正文色' },
  { item: '悬停态', value: '底色填充 2 阶（#EFF0F3）', usage: '描边与文字不变，只加浅底反馈' },
  { item: '按下态', value: '底色填充 4 阶（#E0E1E6）', usage: '比悬停再深一阶，描边仍不变' },
  { item: '当前页', value: '白底 + 9 阶描边与文字', usage: '描边与文字同时转主题色 9 阶，不用实色填充' },
  { item: '禁用态', value: '白底 + 辅助色图形', usage: '首末页禁用上一页/下一页，描边保留、不隐藏按钮' },
  {
    item: '省略号',
    value: '28 × 28 描边按钮',
    usage: '默认三点图标，悬停切换为双向箭头图标，点击一次跳 5 页',
  },
  { item: '图标', value: '16 × 16', usage: '三点与双向箭头图标随按钮文字色变化' },
  { item: '总数文案', value: '共 N 条数据', usage: '文字 2，与分页器间距 24px，千位加分隔符' },
  { item: '每页条数', value: '90 × 28（小尺寸 90 × 24）', usage: '10 / 20 / 50 / 100 条/页，切换后回到第 1 页' },
  { item: '跳页输入', value: '40 × 28（小尺寸 40 × 24）', usage: '「跳至 __ 页」三段结构，回车或失焦生效' },
  { item: '位置', value: '表格下方右对齐', usage: '距表格 16px，窄屏换行后仍右对齐' },
]

const NOTES = [
  '分页只在表格或列表底部出现一次，不与「加载更多」混用。',
  '分页按钮统一为 28px 方形描边，不出现无边框文字页码，保证与筛选区控件同一视觉重量。',
  '同一行控件必须同档同高：切到小尺寸时，每页条数选择器与跳页输入一起压到 24px，不能只压页码按钮，否则一行里出现两种高度。',
  '当前页用 9 阶描边 + 9 阶文字表达，不填充实色、不加粗，避免与主按钮争层级。',
  '总数少于两条时保留总数文案，页码区仅显示单页，避免布局跳动。',
  '每页条数切换、筛选条件变化都要回到第 1 页，避免停在越界页码。',
  '跳页输入只接受数字，超出范围时自动夹取到首末页并给出实际页码。',
]

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return <Icon name={direction === 'left' ? 'chevronLeft' : 'chevronRight'} size={14} />
}

/** 省略号：三点图标 */
function DotsIcon() {
  return <Icon name="dots" size={16} />
}

/** 双向箭头：省略号悬停时切换，向左时水平翻转 */
function DoubleArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  return <Icon name="doubleChevronRight" size={16} className={direction === 'left' ? 'is-flip' : undefined} />
}

function StatusTag({ status }: { status: OrderStatus }) {
  return <span className={`tag is-soft ${STATUS_TONE[status]}`}>{status}</span>
}

function formatMoney(value: number) {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function SceneRow({ name, note, total, pageSize, jumper }: (typeof SCENES)[number]) {
  const [page, setPage] = useState(1)
  return (
    <div className="pg-scene">
      <div className="pg-scene-meta">
        <span className="pg-scene-name">{name}</span>
        <span className="pg-scene-note">{note}</span>
      </div>
      <div className="pg-scene-body">
        <Pagination total={total} page={page} pageSize={pageSize} onChange={setPage} showTotal showJumper={jumper} />
      </div>
    </div>
  )
}

export default function PaginationPage() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const rows = ALL_ROWS.slice((page - 1) * pageSize, page * pageSize)

  const handlePageSize = (size: number) => {
    setPageSize(size)
    setPage(1)
  }

  return (
    <div className="page">
      <PageHeader
        title="分页器"
        description="把长列表切成页，便于定位与逐页查看。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础分页</h2>
          <p className="section-desc">
            28px 方形描边按钮、8px 间距，右侧依次为每页条数、页码组与跳页输入。切换页码、条数或跳页都会实时刷新数据。
          </p>
        </div>
        <div className="demo-panel">
          <DataTable
            stickyFirst={false}
            pager={false}
            columns={[
              { key: 'no', title: '订单编号', className: 'mono ds-table-key' },
              { key: 'customer', title: '客户' },
              { key: 'route', title: '运输线路' },
              {
                key: 'status',
                title: '状态',
                align: 'center',
                ellipsis: false,
                render: (row) => <StatusTag status={row.status} />,
              },
              {
                key: 'amount',
                title: '应付金额（元）',
                align: 'right',
                className: 'ds-table-num',
                ellipsis: false,
                render: (row) => formatMoney(row.amount),
              },
            ]}
            rows={rows}
            rowKey={(row) => row.no}
          />
          <Pagination
            total={ALL_ROWS.length}
            page={page}
            pageSize={pageSize}
            onChange={setPage}
            onPageSizeChange={handlePageSize}
            showTotal
            showSizeChanger
            showJumper
            alignEnd
          />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">数据量场景</h2>
          <p className="section-desc">
            页码窗口随数据量自适应：7 页以内全部铺开，超过 7 页保留首尾并在当前页两侧各留两页，其余折叠为可点击的省略号。
          </p>
        </div>
        <div className="demo-panel">
          <div className="pg-scene-list">
            {SCENES.map((scene) => (
              <SceneRow key={scene.id} {...scene} />
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">状态与形态</h2>
          <p className="section-desc">
            页码与箭头的四种状态，加上省略号悬停切换、简洁模式与小尺寸形态；所有形态共用同一套 28px 描边与圆角，只改变高度与字号。
          </p>
        </div>
        <div className="demo-panel">
          <div className="pg-state-list">
            <div className="pg-state">
              <span className="demo-label">默认</span>
              <div className="pg-items">
                <button type="button" className="pg-item">
                  3
                </button>
              </div>
            </div>
            <div className="pg-state">
              <span className="demo-label">悬停</span>
              <div className="pg-items">
                <button type="button" className="pg-item is-hover">
                  3
                </button>
              </div>
            </div>
            <div className="pg-state">
              <span className="demo-label">按下</span>
              <div className="pg-items">
                <button type="button" className="pg-item is-press">
                  3
                </button>
              </div>
            </div>
            <div className="pg-state">
              <span className="demo-label">当前页</span>
              <div className="pg-items">
                <button type="button" className="pg-item is-active" aria-current="page">
                  3
                </button>
              </div>
            </div>
            <div className="pg-state">
              <span className="demo-label">禁用箭头</span>
              <div className="pg-items">
                <button type="button" className="pg-arrow" disabled aria-label="上一页（禁用）">
                  <ChevronIcon direction="left" />
                </button>
                <button type="button" className="pg-arrow" aria-label="下一页">
                  <ChevronIcon direction="right" />
                </button>
              </div>
            </div>
            <div className="pg-state">
              <span className="demo-label">省略号</span>
              <div className="pg-items">
                <button type="button" className="pg-jump" aria-label="向后 5 页">
                  <span className="pg-jump-dots">
                    <DotsIcon />
                  </span>
                  <span className="pg-jump-arrow">
                    <DoubleArrowIcon direction="right" />
                  </span>
                </button>
              </div>
            </div>
            <div className="pg-state">
              <span className="demo-label">省略号悬停</span>
              <div className="pg-items">
                <button type="button" className="pg-jump is-hover" aria-label="向前 5 页">
                  <span className="pg-jump-dots">
                    <DotsIcon />
                  </span>
                  <span className="pg-jump-arrow">
                    <DoubleArrowIcon direction="left" />
                  </span>
                </button>
              </div>
            </div>
            <div className="pg-state">
              <span className="demo-label">简洁模式</span>
              <Pagination total={2360} page={3} pageSize={10} onChange={() => undefined} simple />
            </div>
            <div className="pg-state">
              <span className="demo-label">小尺寸</span>
              <Pagination
                total={118}
                page={3}
                pageSize={10}
                onChange={() => undefined}
                showSizeChanger
                small
              />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">分页规范</h2>
          <p className="section-desc">尺寸、颜色与交互口径在全站统一，页面不再自定义分页样式。</p>
        </div>
        <SpecTable
          head={['项目', '取值', '说明']}
          cellClass={['td-strong', 'mono', undefined]}
          rows={SPECS.map((row) => ({
            key: row.item,
            cells: [row.item, row.value, row.usage],
          }))}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">使用规则</h2>
          <p className="section-desc">分页行为、边界与数据联动的约定。</p>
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
