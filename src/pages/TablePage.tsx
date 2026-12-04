import { useMemo, useState } from 'react'
import { Button, Checkbox, DataTable, Empty, type DataColumn } from '../components/ds'
import Icon from '../icons'
import PageHeader from '../components/PageHeader'
import SpecTable from '../components/SpecTable'
import {
  backgroundTokens,
  borderColorTokens,
  fillTokens,
  primarySemanticTokens,
  textTokens,
} from '../data/variables'

type OrderStatus = '待接单' | '运输中' | '已完成' | '异常'

interface OrderRow {
  no: string
  customer: string
  bizType: string
  driver: string
  plate: string
  route: string
  from: string
  to: string
  pieces: number
  weight: number
  status: OrderStatus
  amount: number
  paid: number
  createdAt: string
}

const ORDERS: OrderRow[] = [
  {
    no: 'TB20241019001',
    customer: '宁波远洋物流',
    bizType: '零担',
    driver: '王建国',
    plate: '浙B·8F2K9',
    route: '宁波 → 上海',
    from: '宁波',
    to: '上海',
    pieces: 42,
    weight: 1280,
    status: '运输中',
    amount: 12800,
    paid: 6400,
    createdAt: '2024-10-19 08:42',
  },
  {
    no: 'TB20241019002',
    customer: '杭州联运供应链',
    bizType: '整车',
    driver: '李海涛',
    plate: '浙A·6T3L8',
    route: '杭州 → 南京',
    from: '杭州',
    to: '南京',
    pieces: 18,
    weight: 760,
    status: '待接单',
    amount: 6450,
    paid: 0,
    createdAt: '2024-10-19 09:15',
  },
  {
    no: 'TB20241019003',
    customer: '苏州捷运国际',
    bizType: '冷链',
    driver: '陈立群',
    plate: '苏E·2H7M1',
    route: '苏州 → 合肥',
    from: '苏州',
    to: '合肥',
    pieces: 96,
    weight: 2140,
    status: '已完成',
    amount: 23900,
    paid: 23900,
    createdAt: '2024-10-19 10:03',
  },
  {
    no: 'TB20241019004',
    customer: '上海申通仓储',
    bizType: '大件',
    driver: '赵启明',
    plate: '沪C·9K5D6',
    route: '上海 → 武汉',
    from: '上海',
    to: '武汉',
    pieces: 6,
    weight: 5600,
    status: '异常',
    amount: 18750,
    paid: 9375,
    createdAt: '2024-10-19 11:28',
  },
  {
    no: 'TB20241019005',
    customer: '南京顺达运输',
    bizType: '零担',
    driver: '周文斌',
    plate: '苏A·4P8N2',
    route: '南京 → 徐州',
    from: '南京',
    to: '徐州',
    pieces: 24,
    weight: 640,
    status: '已完成',
    amount: 4300,
    paid: 4300,
    createdAt: '2024-10-19 13:05',
  },
  {
    no: 'TB20241019006',
    customer: '合肥中都物流',
    bizType: '整车',
    driver: '孙志远',
    plate: '皖A·7R1Q5',
    route: '合肥 → 杭州',
    from: '合肥',
    to: '杭州',
    pieces: 36,
    weight: 1520,
    status: '运输中',
    amount: 9850,
    paid: 4925,
    createdAt: '2024-10-19 14:36',
  },
]

const STATUS_TONE: Record<OrderStatus, string> = {
  待接单: 'is-orange',
  运输中: 'is-cyan',
  已完成: 'is-green',
  异常: 'is-red',
}

const TOKEN_ROWS = [
  { token: 'color-bg-4', usage: '表头背景（第 3 阶）' },
  { token: 'color-bg-white', usage: '表体背景' },
  { token: 'color-text-2', usage: '表头文字、次要单元格文字' },
  { token: 'color-text-1', usage: '关键数据、主文本' },
  { token: 'color-text-4', usage: '禁用行文字、空状态图标' },
  { token: 'color-border-1', usage: '表头下边框（第 5 阶）' },
  { token: 'color-border-2', usage: '全边框模式的单元格边框与表格外框（第 6 阶）' },
  { token: 'color-border-1', usage: '行分隔线（边框族最弱一档）' },
  { token: 'color-fill-1', usage: '斑马纹行背景、行悬停背景' },
  { token: 'color-fill-2', usage: '斑马纹行的悬停背景' },
  { token: 'color-primary-bg-subtle', usage: '选中行背景' },
  { token: 'color-primary-bg', usage: '选中行悬停背景' },
  { token: 'color-primary-solid', usage: '操作列链接默认文字（第 9 阶）' },
  { token: 'color-primary-solid-hover', usage: '操作列链接悬停文字（第 10 阶）' },
  { token: 'color-primary-text', usage: '操作列链接按下文字（第 11 阶）' },
]

const NOTES = [
  '表格用于展示结构化数据，列数控制在 8 列以内；超出时将次要列收进「详情」。',
  '表头文字 500、数据行 400；数值列右对齐并使用等宽数字，保证纵向位数对齐。',
  '行高统一：常规列表 48px，弹窗与抽屉内 40px，不逐行调整。',
  '默认只保留横向分隔线、表格不加外框；全边框模式才画单元格四边与整体 1px 外框，用于多列数值需要强隔离的场景。',
  '行悬停使用填充 1（斑马纹行再深一阶取填充 2），选中行使用主题色第 2 阶；斑马纹与选框不同时启用。',
  '超过 20 行必须分页或固定表头，不出现没有边界的长表格。',
  '金额、数量等数字不换行、不省略；文本列超出时单行省略，并通过悬停提示提供完整内容。',
  '行内操作不超过 3 个，超出收进「更多」；删除类操作使用危险色文字按钮。',
  '操作列使用链接式文字操作，字号 14px，默认第 9 阶、悬停第 10 阶、按下第 11 阶；不用带背景填充的按钮，文字才能与表头「操作」左对齐。',
  '列数超过 8 列或容器出现横向滚动时，固定首列与操作列，中间列独立滚动；投影只在滚动到中间位置时出现，两端自动隐藏。',
  '只要有操作列就必须固定：末列是操作列时自动吸附右侧并带投影，不需要逐页配置。',
  '单元格一律不换行：文本超出时单行省略，标题加说明的两行结构每行各自省略，不允许内容挤成多行把行高撑变形。',
  '状态列标签左右内边距 6px，同一列标签统一为最宽标签的宽度，纵向排列更整齐。',
  '统计列（计数、引用数、版本号这类短数字）与复选框列，表头文字与单元格内容水平居中对齐，两者必须同一套对齐；金额、数量等需要按位比对的数值列仍右对齐。',
]

const ALL_TOKENS = [
  ...backgroundTokens,
  ...fillTokens,
  ...textTokens,
  ...borderColorTokens,
  ...primarySemanticTokens,
]

function tokenValue(token: string): string {  return ALL_TOKENS.find((item) => item.token === token)?.value ?? ''
}

function formatMoney(value: number) {
  return value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function SortIcon({ direction }: { direction: 'asc' | 'desc' | null }) {
  return <Icon name={direction === 'desc' ? 'sort-descending' : 'sort-ascending'} size={14} />
}

function FilterIcon() {
  return <Icon name="filter" size={12} />
}

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return <Icon name={direction === 'left' ? 'chevronLeft' : 'chevronRight'} size={12} />
}

function StatusTag({ status }: { status: OrderStatus }) {
  return <span className={`tag is-soft ${STATUS_TONE[status]}`}>{status}</span>
}

/** 列对齐演示里统计列 / 复选框列的示例值（按行序） */
const DEMO_REFS = [3, 0, 7]
const DEMO_REQUIRED = [true, false, true]

/** 变体演示共用的三列：订单编号 / 客户 / 应付金额 */const MINI_COLUMNS: Array<DataColumn<OrderRow>> = [
  { key: 'no', title: '订单编号', className: 'mono ds-table-key' },
  { key: 'customer', title: '客户' },
  {
    key: 'amount',
    title: '应付金额',
    align: 'right',
    className: 'ds-table-num',
    ellipsis: false,
    render: (row) => formatMoney(row.amount),
  },
]

export default function TablePage() {
  const [selected, setSelected] = useState<string[]>([])
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [onlyAbnormal, setOnlyAbnormal] = useState(false)

  const allChecked = selected.length === ORDERS.length

  const toggleAll = () => {
    setSelected(allChecked ? [] : ORDERS.map((order) => order.no))
  }

  const toggleOne = (no: string) => {
    setSelected((prev) => (prev.includes(no) ? prev.filter((item) => item !== no) : [...prev, no]))
  }

  const sortedOrders = useMemo(() => {
    const source = onlyAbnormal ? ORDERS.filter((order) => order.status === '异常') : ORDERS
    return [...source].sort((a, b) => (sortDirection === 'asc' ? a.amount - b.amount : b.amount - a.amount))
  }, [sortDirection, onlyAbnormal])

  const fixedHeaderRows = [...ORDERS, ...ORDERS.slice(0, 4)].map((order, index) => ({
    ...order,
    rid: `${order.no}-${index}`,
  }))

  return (
    <div className="page">
      <PageHeader
        title="表格"
        description="承载结构化业务数据，统一列宽、行高与分页。"
      />

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">基础表格</h2>
          <p className="section-desc">
            表头用浅灰底，数据行纯白并只留横向分隔线，不加外框与纵向边框。状态列居中，金额列右对齐。
          </p>
        </div>
        <div className="demo-stack">
          <DataTable
            stickyFirst={false}
            stickyLast={false}
            pager={false}
            columns={[
              { key: 'no', title: '订单编号', className: 'mono ds-table-key' },
              { key: 'customer', title: '客户', className: 'ds-table-strong' },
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
              { key: 'createdAt', title: '创建时间', className: 'ds-table-muted' },
              {
                key: 'actions',
                title: '操作',
                render: () => (
                  <>
                    <Button type="button" variant="text">
                      详情
                    </Button>
                    <Button type="button" variant="text">
                      编辑
                    </Button>
                  </>
                ),
              },
            ]}
            rows={ORDERS}
            rowKey={(row) => row.no}
          />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">边框与分隔</h2>
          <p className="section-desc">
            默认只保留横向分隔线；全边框用于列数多、需要强隔离的对照数据，单元格四边加 1px 边框、整体带外框；无边框用于卡片内嵌的轻量信息。默认与无边框不加外框，由最后一行收口。
          </p>
        </div>
        <div className="demo-stack">
          <div className="ds-table-variant-grid">
            <div className="ds-table-variant">
              <span className="demo-label">仅行分隔 · 默认</span>
              <DataTable
                columns={MINI_COLUMNS}
                rows={ORDERS.slice(0, 3)}
                rowKey={(row) => row.no}
                pager={false}
                stickyFirst={false}
                stickyLast={false}
              />
            </div>
            <div className="ds-table-variant">
              <span className="demo-label">全边框</span>
              <DataTable
                columns={MINI_COLUMNS}
                rows={ORDERS.slice(0, 3)}
                rowKey={(row) => row.no}
                pager={false}
                stickyFirst={false}
                stickyLast={false}
                tableClassName="is-bordered"
              />
            </div>
            <div className="ds-table-variant">
              <span className="demo-label">无边框</span>
              <DataTable
                columns={MINI_COLUMNS}
                rows={ORDERS.slice(0, 3)}
                rowKey={(row) => row.no}
                pager={false}
                stickyFirst={false}
                stickyLast={false}
                tableClassName="is-borderless"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">斑马纹与悬停</h2>
          <p className="section-desc">
            行列较多时可用斑马纹辅助横向阅读，斑马纹使用填充 1；行悬停统一使用填充 1，斑马纹行悬停再深一阶，两种方式不叠加使用。
          </p>
        </div>
        <div className="demo-stack">
          <div className="ds-table-variant-grid">
            <div className="ds-table-variant">
              <span className="demo-label">斑马纹</span>
              <DataTable
                columns={MINI_COLUMNS}
                rows={ORDERS.slice(0, 4)}
                rowKey={(row) => row.no}
                pager={false}
                stickyFirst={false}
                stickyLast={false}
                tableClassName="is-stripe"
              />
            </div>
            <div className="ds-table-variant">
              <span className="demo-label">行悬停</span>
              <DataTable
                columns={MINI_COLUMNS}
                rows={ORDERS.slice(0, 4)}
                rowKey={(row) => row.no}
                pager={false}
                stickyFirst={false}
                stickyLast={false}
                rowClassName={(row) => (row.no === ORDERS[1].no ? 'is-hover' : '')}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">表格尺寸</h2>
          <p className="section-desc">
            行高分为紧凑、默认、宽松三档，只按容器场景选择，不在同一张表格内混用。
          </p>
        </div>
        <div className="demo-stack">
          <DataTable
            pager={false}
            stickyFirst={false}
            stickyLast={false}
            columns={[
              { key: 'size', title: '尺寸', className: 'ds-table-strong' },
              { key: 'height', title: '行高', className: 'ds-table-num' },
              { key: 'padding', title: '单元格内边距', className: 'ds-table-num' },
              { key: 'usage', title: '适用场景', className: 'ds-table-muted', ellipsis: false },
            ]}
            rows={[
              {
                key: 'compact',
                size: '紧凑',
                height: '40px',
                padding: '8px 12px',
                usage: '弹窗、抽屉、侧边面板内的密集数据',
                rowClass: 'is-compact',
              },
              {
                key: 'default',
                size: '默认',
                height: '48px',
                padding: '12px 16px',
                usage: '常规中后台列表页',
                rowClass: '',
              },
              {
                key: 'loose',
                size: '宽松',
                height: '56px',
                padding: '16px 20px',
                usage: '数据量少、需要留白的详情列表',
                rowClass: 'is-loose',
              },
            ]}
            rowKey={(row) => row.key}
            rowClassName={(row) => row.rowClass}
          />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">列对齐</h2>
          <p className="section-desc">
            文本左对齐、金额等数值右对齐、状态与图标居中；同一列内所有单元格必须保持同一种对齐方式，表头与内容用同一套对齐。
          </p>
        </div>
        <div className="demo-stack">
          <DataTable
            pager={false}
            stickyFirst={false}
            stickyLast={false}
            columns={[
              { key: 'customer', title: '客户 · 左对齐', kind: 'text' },
              {
                key: 'refs',
                title: '引用数 · 居中',
                kind: 'stat',
                ellipsis: false,
                render: (_row, index) => DEMO_REFS[index] ?? 0,
              },
              {
                key: 'required',
                title: '必填 · 居中',
                kind: 'check',
                width: 88,
                ellipsis: false,
                render: (_row, index) => (
                  <Checkbox
                    checked={DEMO_REQUIRED[index] ?? false}
                    onChange={() => undefined}
                    ariaLabel="必填"
                  />
                ),
              },
              {
                key: 'amount',
                title: '应付金额 · 右对齐',
                kind: 'number',
                className: 'ds-table-num',
                ellipsis: false,
                render: (row) => formatMoney(row.amount),
              },
              {
                key: 'status',
                title: '状态 · 居中',
                align: 'center',
                ellipsis: false,
                render: (row) => <StatusTag status={row.status} />,
              },
            ]}
            rows={ORDERS.slice(0, 3)}
            rowKey={(row) => row.no}
          />
          <p className="ds-table-hint">
            数值列使用等宽数字，保证小数点与位数纵向对齐。<strong>统计列与复选框列居中</strong>
            ：引用数、版本号这类短数字和勾选内容，表头与单元格一起居中，避免「表头居中、内容靠左」的错位。
          </p>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">行状态</h2>
          <p className="section-desc">
            悬停用于指示当前行，选中用于批量操作，禁用表示该行数据不可操作；三种状态互斥，不叠加出现。
          </p>
        </div>
        <div className="demo-stack">
          <DataTable
            pager={false}
            stickyFirst={false}
            stickyLast={false}
            columns={[
              { key: 'label', title: '行状态', className: 'ds-table-strong' },
              { key: 'no', title: '订单编号', className: 'mono ds-table-key' },
              { key: 'customer', title: '客户' },
              {
                key: 'amount',
                title: '应付金额（元）',
                align: 'right',
                className: 'ds-table-num',
                ellipsis: false,
                render: (row) => formatMoney(row.amount),
              },
            ]}
            rows={[
              { key: 'default', label: '默认', ...ORDERS[0], rowClass: '' },
              { key: 'hover', label: '悬停', ...ORDERS[1], rowClass: 'is-hover' },
              { key: 'selected', label: '选中', ...ORDERS[2], rowClass: 'is-selected' },
              { key: 'disabled', label: '禁用', ...ORDERS[3], rowClass: 'is-disabled' },
            ]}
            rowKey={(row) => row.key}
            rowClassName={(row) => row.rowClass}
          />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">行选择</h2>
          <p className="section-desc">
            首列放置复选框，选中行使用主题色第 2 阶背景；选中数量与批量操作在表格上方固定展示。
          </p>
        </div>
        <div className="demo-stack">
          <div className="ds-table-toolbar">
            <span className="ds-table-toolbar-text">已选 {selected.length} 项</span>
            <span className="ds-table-actions">
              <Button type="button" variant="tertiary" size="mini" disabled={selected.length === 0}>
                批量导出
              </Button>
              <Button type="button" variant="tertiary" size="mini" disabled={selected.length === 0}>
                批量取消
              </Button>
            </span>
          </div>
          <DataTable
            pager={false}
            stickyFirst={false}
            stickyLast={false}
            columns={[
              {
                key: 'check',
                title: <Checkbox checked={allChecked} onChange={toggleAll} ariaLabel="全选当前页" />,
                width: 44,
                kind: 'check',
                ellipsis: false,
                render: (row) => (
                  <Checkbox
                    checked={selected.includes(row.no)}
                    onChange={() => toggleOne(row.no)}
                    ariaLabel={`选择 ${row.no}`}
                  />
                ),
              },
              { key: 'no', title: '订单编号', className: 'mono ds-table-key' },
              { key: 'customer', title: '客户' },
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
            rows={ORDERS}
            rowKey={(row) => row.no}
            rowClassName={(row) => (selected.includes(row.no) ? 'is-selected' : '')}
          />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">排序与筛选</h2>
          <p className="section-desc">
            可排序列在表头展示排序图标，当前排序方向使用主题色实色；筛选项激活后表头保持高亮，并同步展示已选条件。
          </p>
        </div>
        <div className="demo-stack">
          <DataTable
            pager={false}
            stickyFirst={false}
            stickyLast={false}
            columns={[
              { key: 'no', title: '订单编号', className: 'mono ds-table-key' },
              { key: 'customer', title: '客户' },
              {
                key: 'status',
                title: (
                  <button
                    type="button"
                    className={`ds-table-filter${onlyAbnormal ? ' is-active' : ''}`}
                    onClick={() => setOnlyAbnormal((prev) => !prev)}
                    aria-pressed={onlyAbnormal}
                  >
                    状态
                    <FilterIcon />
                  </button>
                ),
                align: 'center',
                ellipsis: false,
                render: (row) => <StatusTag status={row.status} />,
              },
              {
                key: 'amount',
                title: (
                  <button
                    type="button"
                    className="ds-table-sort"
                    onClick={() => setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
                  >
                    应付金额（元）
                    <SortIcon direction={sortDirection} />
                  </button>
                ),
                align: 'right',
                className: 'ds-table-num',
                ellipsis: false,
                render: (row) => formatMoney(row.amount),
              },
            ]}
            rows={sortedOrders}
            rowKey={(row) => row.no}
          />
          <p className="ds-table-hint">
            点击「金额」切换升序与降序，点击「状态」的筛选图标仅展示异常订单，再次点击恢复全部。
          </p>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">固定表头</h2>
          <p className="section-desc">
            数据超过容器高度时，表头固定在顶部，仅表体滚动；表格自身不设圆角，圆角由外层卡片提供。
          </p>
        </div>
        <div className="demo-stack">
          <DataTable
            className="ds-table-scroll"
            tableClassName="is-fixed-header"
            pager={false}
            stickyFirst={false}
            stickyLast={false}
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
            rows={fixedHeaderRows}
            rowKey={(row) => row.rid}
          />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">固定列</h2>
          <p className="section-desc">
            列数较多、容器出现横向滚动时，首列与操作列分别吸附在左右两侧，中间列独立滚动；固定列自带背景与侧向投影，滚动时不会与中间列内容重叠，滚动到起始或结束位置时投影自动隐藏。末列是操作列时自动吸附右侧，不需要逐页声明。
          </p>
        </div>
        <div className="demo-stack">
          <DataTable
            className="ds-table-fixed-demo"
            minWidth={1560}
            pager={false}
            stickyFirst={false}
            columns={[
              { key: 'no', title: '订单编号', fixed: 'left', className: 'mono ds-table-key' },
              { key: 'customer', title: '客户名称', className: 'ds-table-strong' },
              { key: 'bizType', title: '业务类型' },
              { key: 'driver', title: '司机' },
              { key: 'plate', title: '车牌号', className: 'mono' },
              { key: 'from', title: '始发地' },
              { key: 'to', title: '目的地' },
              { key: 'pieces', title: '件数', align: 'right', className: 'ds-table-num' },
              {
                key: 'weight',
                title: '重量（kg）',
                align: 'right',
                className: 'ds-table-num',
                ellipsis: false,
                render: (row) => row.weight.toLocaleString('zh-CN'),
              },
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
              {
                key: 'paid',
                title: '已付金额（元）',
                align: 'right',
                className: 'ds-table-num',
                ellipsis: false,
                render: (row) => formatMoney(row.paid),
              },
              { key: 'createdAt', title: '创建时间', className: 'ds-table-muted' },
              {
                key: 'actions',
                title: '操作',
                fixed: 'right',
                render: () => (
                  <>
                    <Button type="button" variant="text">
                      详情
                    </Button>
                    <Button type="button" variant="text">
                      编辑
                    </Button>
                  </>
                ),
              },
            ]}
            rows={ORDERS}
            rowKey={(row) => row.no}
          />
          <p className="ds-table-hint">
            表格宽度铺满容器，列数超出时横向滚动查看吸附效果：首列始终贴左、操作列始终贴右，中间列在固定列投影下方滚动；滚动到起始或结束位置时，对应的侧向投影消失。
          </p>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">展开行</h2>
          <p className="section-desc">
            次要信息不该占满列：把明细收到展开行里，主表只留关键列。行首给展开按钮，展开后明细跟随本行，一次可展开多行。
          </p>
        </div>
        <div className="demo-stack">
          <DataTable
            pager={false}
            stickyFirst={false}
            stickyLast={false}
            columns={[
              { key: 'no', title: '订单编号', className: 'mono ds-table-key' },
              { key: 'customer', title: '客户' },
              { key: 'route', title: '运输线路' },
              {
                key: 'amount',
                title: '应付金额（元）',
                align: 'right',
                className: 'ds-table-num',
                ellipsis: false,
                render: (row) => formatMoney(row.amount),
              },
            ]}
            rows={ORDERS.slice(0, 5)}
            rowKey={(row) => row.no}
            expandable={{
              render: (row) => (
                <span>
                  线路 {row.route}　应付 {formatMoney(row.amount)}
                </span>
              ),
            }}
          />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">空状态与加载</h2>
          <p className="section-desc">
            无数据时保留表头并居中说明原因；加载时在表体上覆盖半透明遮罩，表头与列宽保持稳定，避免布局跳动。
          </p>
        </div>
        <div className="demo-stack">
          <div className="ds-table-state-grid">
            <div className="ds-table-state">
              <span className="demo-label">空状态</span>
              <DataTable
                columns={MINI_COLUMNS}
                rows={[] as OrderRow[]}
                rowKey={(row) => row.no}
                keepHeader
                pager={false}
                stickyFirst={false}
                stickyLast={false}
                tableClassName="is-mini"
                empty={
                  <Empty
                    size="sm"
                    illustration="filter"
                    title="暂无数据"
                    description="调整筛选条件后重试，或新建一条订单"
                  />
                }
              />
            </div>
            <div className="ds-table-state">
              <span className="demo-label">加载中</span>
              <DataTable
                columns={MINI_COLUMNS}
                rows={ORDERS.slice(0, 3)}
                rowKey={(row) => row.no}
                pager={false}
                stickyFirst={false}
                stickyLast={false}
                loading
              />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">分页</h2>
          <p className="section-desc">
            分页固定在表格底部，左侧展示总条数，右侧展示每页条数与页码；每页条数默认 10 条。
          </p>
        </div>
        <div className="demo-stack">
          <DataTable
            columns={MINI_COLUMNS}
            rows={ORDERS.slice(0, 3)}
            rowKey={(row) => row.no}
            pager={false}
            stickyFirst={false}
            stickyLast={false}
            footer={
              <div className="ds-table-pagination">
                <span className="ds-table-pagination-total">共 128 条</span>
                <div className="ds-table-pagination-main">
                  <span className="ds-table-pagination-size">10 条 / 页</span>
                  <button type="button" className="ds-table-page" disabled aria-label="上一页">
                    <ChevronIcon direction="left" />
                  </button>
                  <button type="button" className="ds-table-page is-active" aria-current="page">
                    1
                  </button>
                  <button type="button" className="ds-table-page">
                    2
                  </button>
                  <button type="button" className="ds-table-page">
                    3
                  </button>
                  <span className="ds-table-page-ellipsis" aria-hidden="true">
                    <Icon name="dots" size={16} />
                  </span>
                  <button type="button" className="ds-table-page">
                    13
                  </button>
                  <button type="button" className="ds-table-page" aria-label="下一页">
                    <ChevronIcon direction="right" />
                  </button>
                </div>
              </div>
            }
          />
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">颜色变量</h2>
          <p className="section-desc">表格配色全部引用语义变量，不直接使用 12 阶编号或独立色值。</p>
        </div>
        <SpecTable
          head={['变量名', '色值', '表格中的用途']}
          cellClass={['mono td-strong', undefined, 'td-muted']}
          rows={TOKEN_ROWS.map((row) => {
            const value = tokenValue(row.token)
            return {
              key: row.token,
              cells: [
                row.token,
                <span className="table-color" key="value">
                  <span className="table-swatch" style={{ background: value }} aria-hidden="true" />
                  <span className="mono">{value}</span>
                </span>,
                row.usage,
              ],
            }
          })}
        />
      </section>

      <section className="card">
        <div className="section-head">
          <h2 className="section-title">注意事项</h2>
          <p className="section-desc">表格的信息密度高于其他组件，规则越统一，阅读成本越低。</p>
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
