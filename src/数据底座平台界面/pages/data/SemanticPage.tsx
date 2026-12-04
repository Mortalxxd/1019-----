import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button, DataTable, Dropdown, Input, Modal, Select, Tag, Tabs, message } from '../../../components/ds'
import { Card, Empty, Field, KeyValue, Note, PageHead, Status, TableBlock } from '../../components/ui'
import { useData } from '../../data/store'
import { fieldsOf } from '../../data/selectors'
import type { Semantic, SemanticMetric, SemanticObject, SemanticRelation, SemanticTerm } from '../../data/types'

const TABS = [
  { key: 'object', label: '业务对象' },
  { key: 'graph', label: '关系图谱' },
  { key: 'issue', label: '待处理问题' },
  { key: 'metric', label: '指标管理' },
  { key: 'term', label: '业务术语' },
  { key: 'table', label: '表关系' },
]

const TAB_INTRO: Record<string, { title: string; desc: string }> = {
  object: { title: '业务对象', desc: '维护业务含义、属性与来源绑定。' },
  graph: { title: '关系图谱', desc: '查看对象之间的业务关系，切换列表维护关联条件。' },
  issue: { title: '待处理问题', desc: '定位未完成的定义和绑定，查看影响并完善对应配置。' },
  metric: { title: '指标管理', desc: '维护 SQL 计算口径、调用授权与结果定义。' },
  term: { title: '业务术语', desc: '维护统一名称、同义词及其指向的业务定义。' },
  table: { title: '表关系', desc: '查看和维护数据表之间的字段关联。' },
}

export default function SemanticPage() {
  const { state, patch, audit } = useData()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? 'object'
  const semantic = state.semantic
  const catalog = state.catalog

  const [objectQuery, setObjectQuery] = useState('')
  const [objectOpen, setObjectOpen] = useState<SemanticObject | null>(null)
  const [newObjectOpen, setNewObjectOpen] = useState(false)
  const [newObject, setNewObject] = useState({ n: '', dom: '主体', note: '', key: '', tbl: '' })
  const [relationOpen, setRelationOpen] = useState<SemanticRelation | null>(null)
  const [metricOpen, setMetricOpen] = useState<SemanticMetric | null>(null)
  const [termOpen, setTermOpen] = useState<SemanticTerm | null>(null)
  const [newTermOpen, setNewTermOpen] = useState(false)
  const [newTerm, setNewTerm] = useState({ std: '', syn: '', alias: '', to: '' })
  const [graphView, setGraphView] = useState<'graph' | 'list'>('graph')

  const saveSemantic = (next: Partial<Semantic>) => {
    patch('semantic', { ...semantic, ...next })
  }

  const issues = useMemo(() => {
    const list: Array<{ type: string; target: string; impact: string; entry: string }> = []
    semantic.ONTO.filter((o) => !o.tbl || o.tbl === '—' || o.tbl === '').forEach((o) =>
      list.push({
        type: '对象未绑定',
        target: o.n,
        impact: '缺少唯一当前标准表绑定，该对象不能查询',
        entry: '对象详情 → 数据绑定',
      }),
    )
    semantic.RELS.filter((r) => !r.verified).forEach((r) => {
      const from = semantic.ONTO.find((o) => o.id === r.a)?.n ?? r.a
      const to = semantic.ONTO.find((o) => o.id === r.b)?.n ?? r.b
      list.push({
        type: '关系未核验',
        target: `${from} → ${to}`,
        impact: '关系待核验、仅作解释或来源已失效，不能沿该关系查询',
        entry: '关系编辑 → 核验',
      })
    })
    semantic.TERMS.filter((t) => t.st === '待绑定').forEach((t) =>
      list.push({ type: '术语未落地', target: t.std, impact: '目标不存在或待绑定', entry: '业务术语' }),
    )
    return list
  }, [semantic])

  const objectRows = semantic.ONTO.filter(
    (o) =>
      !objectQuery ||
      o.n.includes(objectQuery) ||
      o.note.includes(objectQuery) ||
      o.id.includes(objectQuery),
  )

  const changeTab = (key: string) => {
    const next = new URLSearchParams(params)
    next.set('tab', key)
    setParams(next, { replace: true })
  }

  const scopeChips = (
    <div className="dp-semantic-scope">
      <span className="dp-muted">当前管理范围</span>
      <Tag tone="blue">{semantic.ONTO.length} 个业务对象</Tag>
      <Tag tone="blue">{semantic.RELS.length} 条业务关系</Tag>
      <Tag tone="amber">{issues.length} 项待处理问题</Tag>
      <Tag tone="blue">{semantic.TERMS.length} 条业务术语</Tag>
    </div>
  )

  return (
    <div className="dp-page">
      <PageHead crumb="数据底座" title="语义模型与指标" />

      <div className="dp-semantic-head">
        <Tabs
          items={TABS}
          value={tab}
          onChange={changeTab}
          ariaLabel="语义模型与指标"
          variant="line"
        />
        <Dropdown
          ariaLabel="导入与导出"
          items={[
            { key: 'tpl', label: '导入模板', icon: 'download', onSelect: () => message.info('导入模板：业务对象 / 属性 / 关系三张表') },
            { key: 'exp1', label: '导出语义定义', icon: 'upload', onSelect: () => message.success('已导出语义定义 JSON') },
            { key: 'exp2', label: '导出 Neo4j 定义', icon: 'upload', onSelect: () => message.success('已导出 Neo4j 定义') },
            { key: 'diag', label: '调用授权诊断', icon: 'shield-check', onSelect: () => message.info('调用授权诊断：检查对象 / 关系 / 指标是否在当前授权范围内') },
          ]}
        >
          <Button size="small">导入与导出 ▾</Button>
        </Dropdown>
      </div>

      <div className="dp-semantic-intro">
        <h2>{TAB_INTRO[tab].title}</h2>
        <p>{TAB_INTRO[tab].desc}</p>
      </div>

      {scopeChips}

      {tab === 'object' ? (
        <Card
          title="业务对象列表"
          extra={
            <div className="dp-inline-fields">
              <Input value={objectQuery} onChange={setObjectQuery} placeholder="名称、说明或标识" ariaLabel="业务对象列表" />
              <Button size="small" onClick={() => message.success(`已查询：${objectRows.length} 个对象`)}>
                查询
              </Button>
              <Button size="small" onClick={() => message.info('从标准数据生成：按已发布标准表生成对象与属性草稿')}>
                从标准数据生成
              </Button>
              <Button size="small" variant="primary" onClick={() => setNewObjectOpen(true)}>
                新建对象
              </Button>
            </div>
          }
          flush
        >
          <TableBlock>
            <DataTable
              columns={[
                {
                  key: 'n',
                  title: '业务对象',
                  width: 200,
                  ellipsis: false,
                  render: (object) => (
                    <span className="ds-cell-stack">
                      <strong>{object.n}</strong>
                      <small>{object.dom}</small>
                    </span>
                  ),
                },
                { key: 'note', title: '业务含义', ellipsis: false },
                {
                  key: 'tbl',
                  title: '来源绑定',
                  width: 160,
                  render: (object) => (object.tbl && object.tbl !== '—' ? object.tbl : '尚未绑定'),
                },
                { key: 'props', title: '属性', width: 80, kind: 'stat', render: (object) => object.props.length },
                {
                  key: 'issues',
                  title: '待处理问题',
                  width: 110,
                  kind: 'stat',
                  render: (object) => issues.filter((i) => i.target === object.n).length,
                },
                {
                  key: 'actions',
                  title: '操作',
                  width: 120,
                  ellipsis: false,
                  render: (object) => (
                    <span className="ds-table-actions">
                      <Button variant="text" size="small" onClick={() => setObjectOpen(object)}>
                        查看
                      </Button>
                      <Button variant="text" size="small" onClick={() => setObjectOpen(object)}>
                        编辑
                      </Button>
                    </span>
                  ),
                },
              ]}
              rows={objectRows}
              rowKey={(object) => object.id}
              minWidth={900}
              empty={<Empty text="没有匹配的业务对象" />}
            />
          </TableBlock>
          <p className="dp-semantic-foot">
            共 {objectRows.length} 个对象 · 第 1 / 1 页。对象名称、属性和来源映射可自动带入；业务关系须确认含义并核验。保存定义不会自动放宽数据读取权限。
          </p>
        </Card>
      ) : null}

      {tab === 'graph' ? (
        <>
          <div className="dp-toolbar">
            <div className="dp-segmented" role="group" aria-label="图谱视图">
              <button
                type="button"
                className={graphView === 'graph' ? 'is-active' : ''}
                onClick={() => setGraphView('graph')}
              >
                图谱视图
              </button>
              <button
                type="button"
                className={graphView === 'list' ? 'is-active' : ''}
                onClick={() => setGraphView('list')}
              >
                列表视图
              </button>
            </div>
            <Button size="small" onClick={() => message.info('标准与条款依据：每个关系可挂依据条款')}>
              标准与条款依据
            </Button>
            <Button size="small" onClick={() => message.info('关系模板：常用关系类型（属于 / 持有 / 涉及 / 管辖）')}>
              关系模板
            </Button>
            <div className="dp-toolbar-spacer" />
            <Button
              size="small"
              variant="primary"
              onClick={() =>
                message.info('新建关系：选择源对象、关系、目标对象，并声明基数与可查询性')
              }
            >
              新建关系
            </Button>
          </div>

          {graphView === 'graph' ? (
            <div className="dp-semantic-graph-wrap">
              <div className="dp-semantic-graph">
                <svg viewBox="0 0 640 420" className="dp-semantic-graph-svg" aria-label="对象关系图谱">
                  {semantic.RELS.map((relation) => {
                    const fromIndex = semantic.ONTO.findIndex((o) => o.id === relation.a)
                    const toIndex = semantic.ONTO.findIndex((o) => o.id === relation.b)
                    if (fromIndex < 0 || toIndex < 0) return null
                    const points = graphPoint(fromIndex, semantic.ONTO.length, 320, 210, 160)
                    const target = graphPoint(toIndex, semantic.ONTO.length, 320, 210, 160)
                    return (
                      <g key={relation.id}>
                        <line
                          x1={points.x}
                          y1={points.y}
                          x2={target.x}
                          y2={target.y}
                          stroke={relation.verified ? 'var(--color-primary-border)' : 'var(--color-border-4)'}
                          strokeDasharray={relation.verified ? undefined : '4 4'}
                          strokeWidth="1.5"
                        />
                        <text
                          x={(points.x + target.x) / 2}
                          y={(points.y + target.y) / 2 - 4}
                          textAnchor="middle"
                          className="dp-semantic-edge-label"
                        >
                          {relation.v}
                        </text>
                      </g>
                    )
                  })}
                  {semantic.ONTO.map((object, index) => {
                    const point = graphPoint(index, semantic.ONTO.length, 320, 210, 160)
                    return (
                      <g key={object.id} onClick={() => setObjectOpen(object)} className="dp-semantic-node">
                        <rect
                          x={point.x - 56}
                          y={point.y - 22}
                          width={112}
                          height={44}
                          rx={8}
                          fill="var(--color-surface)"
                          stroke={object.tbl && object.tbl !== '—' ? 'var(--color-primary-border)' : 'var(--color-border-3)'}
                        />
                        <text x={point.x} y={point.y - 2} textAnchor="middle" className="dp-semantic-node-name">
                          {object.n}
                        </text>
                        <text x={point.x} y={point.y + 14} textAnchor="middle" className="dp-semantic-node-meta">
                          {object.props.length} 属性 · {semantic.RELS.filter((r) => r.a === object.id || r.b === object.id).length} 关系
                        </text>
                      </g>
                    )
                  })}
                </svg>
              </div>
              <div className="dp-semantic-graph-side">
                <div className="dp-semantic-graph-legend">
                  <span>
                    <i className="is-solid" />字段等值关联 · 可查询
                  </span>
                  <span>
                    <i className="is-dash" />弱匹配（无外键）· 不可查询
                  </span>
                  <span className="dp-muted">关系范围按当前数据绑定显示</span>
                </div>
              </div>
            </div>
          ) : (
            <Card title="关系范围" meta="按当前数据绑定显示" flush>
              <TableBlock>
                <DataTable
                  columns={[
                    {
                      key: 'a',
                      title: '来源',
                      width: 150,
                      render: (relation) => semantic.ONTO.find((o) => o.id === relation.a)?.n ?? relation.a,
                    },
                    { key: 'v', title: '关系', width: 120 },
                    {
                      key: 'b',
                      title: '目标',
                      width: 150,
                      render: (relation) => semantic.ONTO.find((o) => o.id === relation.b)?.n ?? relation.b,
                    },
                    {
                      key: 'scope',
                      title: '范围',
                      ellipsis: false,
                      render: () => <span className="dp-muted">同一数据管理范围，可核验关联</span>,
                    },
                    {
                      key: 'verified',
                      title: '核验状态',
                      width: 120,
                      ellipsis: false,
                      render: (relation) => <Status value={relation.verified ? '已核验' : '弱匹配'} />,
                    },
                    {
                      key: 'actions',
                      title: '操作',
                      width: 120,
                      ellipsis: false,
                      render: (relation) => (
                        <span className="ds-table-actions">
                          <Button variant="text" size="small" onClick={() => setRelationOpen(relation)}>
                            查看关系
                          </Button>
                        </span>
                      ),
                    },
                  ]}
                  rows={semantic.RELS}
                  rowKey={(relation) => relation.id}
                  minWidth={820}
                  empty={<Empty text="当前数据绑定下没有关系" />}
                />
              </TableBlock>
            </Card>
          )}
        </>
      ) : null}

      {tab === 'issue' ? (
        <Card
          title={`待处理问题（${issues.length}）`}
          extra={<Button size="small" onClick={() => message.success('已随语义定义导出待处理问题')}>随语义定义导出</Button>}
          flush
        >
          <TableBlock>
            <DataTable
              columns={[
                {
                  key: 'type',
                  title: '问题类型',
                  width: 140,
                  ellipsis: false,
                  render: (issue) => <Tag tone="amber">{issue.type}</Tag>,
                },
                { key: 'target', title: '对象／关系', width: 170 },
                {
                  key: 'impact',
                  title: '影响',
                  ellipsis: false,
                  render: (issue) => <span className="dp-muted">{issue.impact}</span>,
                },
                { key: 'entry', title: '完善入口', width: 200 },
                {
                  key: 'actions',
                  title: '处置',
                  width: 120,
                  ellipsis: false,
                  render: (issue) => (
                    <span className="ds-table-actions">
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => {
                          audit('声明接受语义问题', `${issue.type}:${issue.target}`)
                          message.success('已声明接受：该问题不再阻断导出，但查询仍受关系可查询性约束')
                        }}
                      >
                        声明接受
                      </Button>
                    </span>
                  ),
                },
              ]}
              rows={issues}
              rowKey={(issue) => `${issue.type}-${issue.target}`}
              minWidth={820}
              empty={<Empty text="当前没有待处理问题" />}
            />
          </TableBlock>
        </Card>
      ) : null}

      {tab === 'metric' ? (
        <Card
          title="指标列表"
          extra={<Button size="small" variant="primary" onClick={() => message.info('新建指标：声明 SQL 口径、粒度、单位与结果类型')}>新建指标</Button>}
          flush
        >
          <TableBlock>
            <DataTable
              columns={[
                {
                  key: 'n',
                  title: '指标',
                  width: 190,
                  ellipsis: false,
                  render: (metric) => (
                    <span className="ds-cell-stack">
                      <strong>{metric.n}</strong>
                      <small className="dp-mono">{metric.id}</small>
                    </span>
                  ),
                },
                { key: 'resultType', title: '结果类型', width: 110, render: (metric) => metric.resultType ?? '数值型' },
                {
                  key: 'formula',
                  title: '来源与计算',
                  ellipsis: false,
                  render: (metric) => (
                    <span className="ds-cell-stack">
                      <span className="dp-mono">{metric.formula}</span>
                      <small>{metric.gran}</small>
                    </span>
                  ),
                },
                { key: 'unit', title: '单位', width: 80, align: 'right', render: (metric) => metric.unit },
                {
                  key: 'st',
                  title: '状态',
                  width: 150,
                  ellipsis: false,
                  render: (metric) => (
                    <Status
                      value={
                        metric.st === '已发布' ? '已启用' : metric.st === '已停用' ? '已停用' : '历史定义待确认'
                      }
                    />
                  ),
                },
                {
                  key: 'actions',
                  title: '操作',
                  width: 300,
                  ellipsis: false,
                  render: (metric) => (
                    <span className="ds-table-actions">
                      <Button variant="text" size="small" onClick={() => setMetricOpen(metric)}>
                        详情
                      </Button>
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => message.success(`已按当前口径试算「${metric.n}」`)}
                      >
                        调用调试
                      </Button>
                      {metric.st !== '已发布' ? (
                        <Button
                          variant="text"
                          size="small"
                          onClick={() =>
                            saveSemantic({
                              METRICS: semantic.METRICS.map((m) =>
                                m.id === metric.id
                                  ? { ...m, st: '已发布', legacyDefinition163: false, ver: m.ver === 'v1' ? 'v2' : m.ver }
                                  : m,
                              ),
                            })
                          }
                        >
                          确认迁移
                        </Button>
                      ) : (
                        <Button
                          variant="text"
                          size="small"
                          onClick={() =>
                            saveSemantic({
                              METRICS: semantic.METRICS.map((m) => (m.id === metric.id ? { ...m, st: '已停用' } : m)),
                            })
                          }
                        >
                          停用
                        </Button>
                      )}
                      <Button
                        variant="text"
                        size="small"
                        tone="danger"
                        onClick={() => saveSemantic({ METRICS: semantic.METRICS.filter((m) => m.id !== metric.id) })}
                      >
                        删除
                      </Button>
                    </span>
                  ),
                },
              ]}
              rows={semantic.METRICS}
              rowKey={(metric) => metric.id}
              minWidth={980}
              empty={<Empty text="还没有指标 —— 声明 SQL 口径后即可调用" />}
            />
          </TableBlock>
        </Card>
      ) : null}

      {tab === 'term' ? (
        <Card
          title="业务术语"
          meta={`共 ${semantic.TERMS.length} 条`}
          extra={
            <div className="dp-inline-fields">
              <Button size="small" onClick={() => message.info('导入词表：支持 CSV 标准名 / 同义词 / 别名 / 指向')}>
                导入词表
              </Button>
              <Button size="small" variant="primary" onClick={() => setNewTermOpen(true)}>
                新建术语
              </Button>
            </div>
          }
          flush
        >
          <TableBlock>
            <DataTable
              columns={[
                { key: 'std', title: '标准名', width: 160 },
                {
                  key: 'syn',
                  title: '同义词（业务口语）',
                  ellipsis: false,
                  render: (term) => <span className="dp-muted">{term.syn}</span>,
                },
                {
                  key: 'alias',
                  title: '字段别名（英文）',
                  width: 180,
                  render: (term) => <span className="dp-mono">{term.alias}</span>,
                },
                { key: 'to', title: '口径指向', width: 180 },
                {
                  key: 'st',
                  title: '状态',
                  width: 100,
                  ellipsis: false,
                  render: (term) => <Status value={term.st} />,
                },
                {
                  key: 'actions',
                  title: '操作',
                  width: 120,
                  ellipsis: false,
                  render: (term) => (
                    <span className="ds-table-actions">
                      <Button variant="text" size="small" onClick={() => setTermOpen(term)}>
                        编辑
                      </Button>
                      <Button
                        variant="text"
                        size="small"
                        tone="danger"
                        onClick={() => saveSemantic({ TERMS: semantic.TERMS.filter((t) => t.id !== term.id) })}
                      >
                        删除
                      </Button>
                    </span>
                  ),
                },
              ]}
              rows={semantic.TERMS}
              rowKey={(term) => term.id}
              minWidth={900}
              empty={<Empty text="还没有术语 —— 导入词表或新建术语" />}
            />
          </TableBlock>
        </Card>
      ) : null}

      {tab === 'table' ? (
        <>
          <div className="dp-table-relations">
            <Card title="表关系图" meta={`${catalog.tables.length} 表 / ${state.tableRelations157.length} 关系`} flush>
              <div className="dp-table-relations-graph">
                {catalog.tables.slice(0, 11).map((table) => (
                  <div key={table.id} className="dp-table-relations-node">
                    <strong>
                      {table.n} <span className="dp-mono">{table.tbl}</span>
                    </strong>
                    <ul>
                      {fieldsOf(catalog, table.id)
                        .slice(0, 5)
                        .map((field) => (
                          <li key={field.id} className={field.pk ? 'is-pk' : undefined}>
                            {field.pk ? 'PK ' : ''}
                            {field.name}
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Card>
            <Card title="关系清单" meta="与数据集图谱共用的表字段关系" flush>
              <TableBlock>
                <DataTable
                  columns={[
                    {
                      key: 'left',
                      title: '左表 · 字段',
                      width: 210,
                      render: (relation) =>
                        `${catalog.tables.find((t) => t.id === relation.left)?.n ?? relation.left}.${relation.leftKey}`,
                    },
                    {
                      key: 'right',
                      title: '右表 · 字段',
                      width: 210,
                      render: (relation) =>
                        `${catalog.tables.find((t) => t.id === relation.right)?.n ?? relation.right}.${relation.rightKey}`,
                    },
                    { key: 'cardinality', title: '对应关系', width: 100, align: 'right' },
                    { key: 'type', title: '类型', width: 120, render: () => '表字段关系' },
                    {
                      key: 'status',
                      title: '状态',
                      width: 90,
                      ellipsis: false,
                      render: (relation) => (
                        <Status value={relation.status === 'ACTIVE' ? '有效' : '草稿'} />
                      ),
                    },
                    {
                      key: 'actions',
                      title: '操作',
                      width: 120,
                      ellipsis: false,
                      render: (relation) => (
                        <span className="ds-table-actions">
                          <Button variant="text" size="small" onClick={() => message.info('编辑关系：调整字段对应与基数')}>
                            编辑
                          </Button>
                          <Button
                            variant="text"
                            size="small"
                            tone="danger"
                            onClick={() =>
                              patch(
                                'tableRelations157',
                                state.tableRelations157.filter((r) => r.id !== relation.id),
                              )
                            }
                          >
                            删除
                          </Button>
                        </span>
                      ),
                    },
                  ]}
                  rows={state.tableRelations157}
                  rowKey={(relation) => relation.id}
                  minWidth={900}
                  empty={<Empty text="暂无表字段关系" />}
                />
              </TableBlock>
            </Card>
          </div>
        </>
      ) : null}

      <Modal
        open={Boolean(objectOpen)}
        title={`对象详情 · ${objectOpen?.n ?? ''}`}
        size="lg"
        onClose={() => setObjectOpen(null)}
        footer={
          <>
            <Button onClick={() => setObjectOpen(null)}>关闭</Button>
            <Button
              variant="primary"
              onClick={() => {
                setObjectOpen(null)
                message.success('已保存对象定义：属性与绑定写入草稿，不自动放宽读取权限')
              }}
            >
              保存对象
            </Button>
          </>
        }
      >
        {objectOpen ? (
          <>
            <KeyValue
              items={[
                ['对象标识', <span className="dp-mono">{objectOpen.id}</span>],
                ['业务域', objectOpen.dom],
                ['业务含义', objectOpen.note],
                ['来源绑定', objectOpen.tbl && objectOpen.tbl !== '—' ? objectOpen.tbl : '尚未绑定'],
                ['主键', <span className="dp-mono">{objectOpen.key || '—'}</span>],
                ['依据', objectOpen.evi],
              ]}
            />
            <div style={{ marginTop: 12 }}>
              <DataTable
                columns={[
                  {
                    key: 'p',
                    title: '属性',
                    width: 200,
                    ellipsis: false,
                    render: (prop) => (
                      <span className="dp-mono">
                        {prop.p} {prop.idf ? <Tag tone="blue">键</Tag> : null}
                      </span>
                    ),
                  },
                  {
                    key: 'note',
                    title: '说明与类型',
                    ellipsis: false,
                    render: (prop) => (
                      <span className="ds-cell-stack">
                        <span>
                          {prop.cn} · {prop.t}
                        </span>
                        {prop.note ? <small className="dp-muted">{prop.note}</small> : null}
                      </span>
                    ),
                  },
                ]}
                rows={objectOpen.props}
                rowKey={(prop) => prop.p}
                minWidth={480}
                stickyLast={false}
                empty={<Empty text="还没有属性 —— 从标准表带入或手工补充" />}
              />
            </div>
          </>
        ) : null}
      </Modal>

      <Modal
        open={newObjectOpen}
        title="新建对象"
        onClose={() => setNewObjectOpen(false)}
        footer={
          <>
            <Button onClick={() => setNewObjectOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!newObject.n.trim()) {
                  message.warning('请填写对象名称')
                  return
                }
                const next: SemanticObject = {
                  id: `o-${Date.now().toString(36).slice(-5)}`,
                  n: newObject.n.trim(),
                  dom: newObject.dom,
                  key: newObject.key,
                  tbl: newObject.tbl || '—',
                  evi: '用户提供',
                  refs: 0,
                  note: newObject.note,
                  props: [],
                }
                saveSemantic({ ONTO: [...semantic.ONTO, next] })
                setNewObjectOpen(false)
                setNewObject({ n: '', dom: '主体', note: '', key: '', tbl: '' })
                message.success('已新建对象草稿：补齐属性与来源绑定后可查询')
              }}
            >
              保存对象
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="对象名称" required>
            <Input value={newObject.n} onChange={(v) => setNewObject({ ...newObject, n: v })} />
          </Field>
          <Field label="业务域" required>
            <Select
              value={newObject.dom}
              onChange={(v) => setNewObject({ ...newObject, dom: v })}
              options={['主体', '车辆', '资质', '安全', '运输'].map((d) => ({ label: d, value: d }))}
            />
          </Field>
          <Field label="主键字段">
            <Input value={newObject.key} onChange={(v) => setNewObject({ ...newObject, key: v })} />
          </Field>
          <Field label="来源标准表">
            <Select
              value={newObject.tbl}
              onChange={(v) => setNewObject({ ...newObject, tbl: v })}
              options={catalog.tables.map((t) => ({ label: `${t.n}（${t.tbl}）`, value: t.tbl }))}
            />
          </Field>
          <Field label="业务含义" full>
            <Input value={newObject.note} onChange={(v) => setNewObject({ ...newObject, note: v })} />
          </Field>
        </div>
      </Modal>

      <Modal
        open={Boolean(relationOpen)}
        title="编辑关系"
        size="lg"
        onClose={() => setRelationOpen(null)}
        footer={
          <>
            <Button onClick={() => setRelationOpen(null)}>关闭</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!relationOpen) return
                saveSemantic({
                  RELS: semantic.RELS.map((r) => (r.id === relationOpen.id ? { ...r, verified: true } : r)),
                })
                setRelationOpen(null)
                message.success('关系已核验：可沿该关系查询')
              }}
            >
              核验关系
            </Button>
          </>
        }
      >
        {relationOpen ? (
          <KeyValue
            items={[
              ['来源对象', semantic.ONTO.find((o) => o.id === relationOpen.a)?.n ?? relationOpen.a],
              ['关系', relationOpen.v],
              ['目标对象', semantic.ONTO.find((o) => o.id === relationOpen.b)?.n ?? relationOpen.b],
              ['基数', relationOpen.card],
              ['类型', relationOpen.kind],
              ['当前状态', relationOpen.verified ? '已核验' : '弱匹配（待核验）'],
              ['说明', relationOpen.note || '—'],
            ]}
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(metricOpen)}
        title={`指标详情 · ${metricOpen?.n ?? ''}`}
        size="lg"
        onClose={() => setMetricOpen(null)}
        footer={
          <Button variant="primary" onClick={() => setMetricOpen(null)}>
            关闭
          </Button>
        }
      >
        {metricOpen ? (
          <KeyValue
            items={[
              ['指标标识', <span className="dp-mono">{metricOpen.id}</span>],
              ['结果类型', metricOpen.resultType ?? '数值型'],
              ['计算口径', <span className="dp-mono">{metricOpen.formula}</span>],
              ['粒度', metricOpen.gran],
              ['单位', metricOpen.unit],
              ['版本', metricOpen.ver],
              ['状态', metricOpen.st],
              ['说明', metricOpen.note || '—'],
            ]}
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(termOpen)}
        title={`编辑术语 · ${termOpen?.std ?? ''}`}
        onClose={() => setTermOpen(null)}
        footer={
          <>
            <Button onClick={() => setTermOpen(null)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!termOpen) return
                saveSemantic({ TERMS: semantic.TERMS.map((t) => (t.id === termOpen.id ? termOpen : t)) })
                setTermOpen(null)
                message.success('已保存术语')
              }}
            >
              保存术语
            </Button>
          </>
        }
      >
        {termOpen ? (
          <div className="dp-form-grid">
            <Field label="标准名" required>
              <Input value={termOpen.std} onChange={(v) => setTermOpen({ ...termOpen, std: v })} />
            </Field>
            <Field label="同义词">
              <Input value={termOpen.syn} onChange={(v) => setTermOpen({ ...termOpen, syn: v })} />
            </Field>
            <Field label="字段别名">
              <Input value={termOpen.alias} onChange={(v) => setTermOpen({ ...termOpen, alias: v })} />
            </Field>
            <Field label="口径指向">
              <Input value={termOpen.to} onChange={(v) => setTermOpen({ ...termOpen, to: v })} />
            </Field>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={newTermOpen}
        title="新建术语"
        onClose={() => setNewTermOpen(false)}
        footer={
          <>
            <Button onClick={() => setNewTermOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!newTerm.std.trim()) {
                  message.warning('请填写标准名')
                  return
                }
                const term: SemanticTerm = {
                  id: `t-${Date.now().toString(36).slice(-5)}`,
                  std: newTerm.std.trim(),
                  syn: newTerm.syn,
                  alias: newTerm.alias,
                  to: newTerm.to || '—',
                  st: newTerm.to ? '有效' : '待绑定',
                }
                saveSemantic({ TERMS: [...semantic.TERMS, term] })
                setNewTermOpen(false)
                setNewTerm({ std: '', syn: '', alias: '', to: '' })
                message.success('已新建术语')
              }}
            >
              保存术语
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="标准名" required>
            <Input value={newTerm.std} onChange={(v) => setNewTerm({ ...newTerm, std: v })} />
          </Field>
          <Field label="同义词（业务口语）">
            <Input value={newTerm.syn} onChange={(v) => setNewTerm({ ...newTerm, syn: v })} />
          </Field>
          <Field label="字段别名（英文）">
            <Input value={newTerm.alias} onChange={(v) => setNewTerm({ ...newTerm, alias: v })} />
          </Field>
          <Field label="口径指向">
            <Input value={newTerm.to} onChange={(v) => setNewTerm({ ...newTerm, to: v })} />
          </Field>
        </div>
        <Note>未指向具体对象或属性的术语会进入「待处理问题」，不阻断其他配置。</Note>
      </Modal>
    </div>
  )
}

function graphPoint(index: number, total: number, cx: number, cy: number, radius: number) {
  const angle = (Math.PI * 2 * index) / Math.max(total, 1) - Math.PI / 2
  return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius * 0.92 }
}
