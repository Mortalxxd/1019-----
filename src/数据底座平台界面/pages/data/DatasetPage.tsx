import { useMemo, useState } from 'react'
import { Button, Checkbox, DataTable, Dropdown, Input, Modal, Select, Tag, Textarea, message } from '../../../components/ds'
import { Card, Empty, Field, KeyValue, Note, PageHead, Status, TableBlock } from '../../components/ui'
import { useData } from '../../data/store'
import { datasetRows, fieldsOf } from '../../data/selectors'
import type { Catalog, DatasetGroup, DatasetTable } from '../../data/types'

const LAYER_ORDER = ['原始数据集', '标准数据集', '分析结果']
const LAYER_LABEL: Record<string, string> = { 分析结果: '其他' }

function tableRowCount(catalog: Catalog, table: DatasetTable) {
  const rows = datasetRows(catalog, table).length
  if (rows) return rows
  const parsed = Number(String(table.rows ?? '').match(/\d+/)?.[0] ?? 0)
  return Number.isFinite(parsed) ? parsed : 0
}

export default function DatasetPage() {
  const { state, patch, audit } = useData()
  const catalog = state.catalog
  const [selectedId, setSelectedId] = useState(catalog.groups.find((g) => g.st === '已发布')?.id ?? catalog.groups[0]?.id ?? '')
  const [keyword, setKeyword] = useState('')
  const [checked, setChecked] = useState<string[]>([])
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [newOpen, setNewOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newLayer, setNewLayer] = useState('标准数据集')
  const [newDesc, setNewDesc] = useState('')
  const [infoOpen, setInfoOpen] = useState(false)
  const [infoDraft, setInfoDraft] = useState({ n: '', desc: '', owner: '' })
  const [grantOpen, setGrantOpen] = useState(false)
  const [draftOpen, setDraftOpen] = useState(false)
  const [tableDetail, setTableDetail] = useState<DatasetTable | null>(null)
  const [addTableOpen, setAddTableOpen] = useState(false)
  const [addTableSource, setAddTableSource] = useState('')
  const [addTableObject, setAddTableObject] = useState('')

  const group = catalog.groups.find((g) => g.id === selectedId) ?? catalog.groups[0]
  const tables = catalog.tables.filter((t) => t.ds === group?.id)

  const grouped = useMemo(() => {
    const visible = catalog.groups.filter(
      (g) => !keyword || g.n.includes(keyword) || g.desc?.includes(keyword) || g.id.includes(keyword),
    )
    const layers = [...LAYER_ORDER, ...Array.from(new Set(catalog.groups.map((g) => g.layer))).filter((l) => !LAYER_ORDER.includes(l))]
    return layers
      .map((layer) => ({ layer, groups: visible.filter((g) => g.layer === layer) }))
      .filter((entry) => entry.groups.length > 0)
  }, [catalog.groups, keyword])

  const updateCatalog = (next: Catalog) => patch('catalog', next)
  const updateGroup = (id: string, next: Partial<DatasetGroup>) => {
    updateCatalog({ ...catalog, groups: catalog.groups.map((g) => (g.id === id ? { ...g, ...next } : g)) })
  }

  const createDataset = () => {
    if (!newName.trim()) {
      message.warning('请填写数据集名称')
      return
    }
    const id = `DS-${newLayer === '原始数据集' ? 'ODS' : newLayer === '分析结果' ? 'ADS' : 'DWD'}-${Date.now()
      .toString(36)
      .slice(-4)
      .toUpperCase()}`
    const next: DatasetGroup = {
      id,
      n: newName.trim(),
      desc: newDesc.trim(),
      layer: newLayer,
      st: '草稿',
      owner: '平台通用',
      ver: 'v1',
      asof: '—',
      vis: '有权限的用户可见',
      dom: '—',
      domain: 'G县评审域',
      tbls: [],
      split: '按业务主题域',
      mode: '抽取投影',
    }
    updateCatalog({ ...catalog, groups: [...catalog.groups, next], releases: { ...catalog.releases } })
    audit('新建数据集', id, { layer: newLayer })
    setSelectedId(id)
    setNewOpen(false)
    setNewName('')
    setNewDesc('')
    message.success(`已新建「${next.n}」（草稿）：补齐说明与成员表后可发布`)
  }

  const saveInfo = () => {
    if (!group) return
    if (!infoDraft.n.trim()) {
      message.warning('请填写数据集名称')
      return
    }
    updateGroup(group.id, { n: infoDraft.n.trim(), desc: infoDraft.desc.trim(), owner: infoDraft.owner })
    setInfoOpen(false)
    message.success('已保存数据集信息')
  }

  const publish = () => {
    if (!group) return
    if (!group.desc?.trim()) {
      message.warning('请先补齐业务说明再发布')
      return
    }
    updateGroup(group.id, { st: '已发布', asof: new Date().toISOString() })
    updateCatalog({
      ...catalog,
      groups: catalog.groups.map((g) => (g.id === group.id ? { ...g, st: '已发布' } : g)),
      releases: {
        ...catalog.releases,
        [group.id]: [{ version: group.ver, at: new Date().toISOString() }, ...(catalog.releases[group.id] ?? [])],
      },
    })
    message.success(`「${group.n}」已发布：原发布数据继续按已有授权服务`)
  }

  const toggleChecked = (id: string, next: boolean) => {
    setChecked((prev) => (next ? [...prev, id] : prev.filter((x) => x !== id)))
  }

  const draftTables = group ? tables : []
  const totalTables = catalog.groups.reduce(
    (sum, g) => sum + catalog.tables.filter((t) => t.ds === g.id).length,
    0,
  )

  return (
    <div className="dp-page">
      <PageHead crumb="数据底座" title="标准数据集" />

      <div className="dp-dataset-layout">
        <Card
          title="数据集"
          meta={`共 ${catalog.groups.length} 个`}
          flush
          className="dp-dataset-tree"
        >
          <div className="dp-dataset-tree-body">
            <div className="dp-dataset-actions">
              <Button variant="primary" size="small" onClick={() => setNewOpen(true)}>
                新建数据集
              </Button>
              <Button size="small" onClick={() => message.info('新增分类：维护数据集分类（原始 / 标准 / 分析）')}>
                新增分类
              </Button>
            </div>
            <div className="dp-dataset-actions">
              <Button
                size="small"
                onClick={() => setChecked(grouped.flatMap((entry) => entry.groups.map((g) => g.id)))}
              >
                选择筛选结果
              </Button>
              <Button size="small" onClick={() => setChecked([])}>
                清空
              </Button>
              <span className="dp-muted">
                已选 {checked.length} / {catalog.groups.length} 个
              </span>
            </div>
            <div className="dp-inline-fields">
              <Input value={keyword} onChange={setKeyword} placeholder="搜索数据集" ariaLabel="搜索数据集" />
              <Button size="small" variant="tertiary" onClick={() => setKeyword('')}>
                清空
              </Button>
            </div>
            <button type="button" className="dp-dataset-filter is-active">
              全部（{catalog.groups.length}）
            </button>

            <div className="dp-dataset-groups">
              {grouped.map((entry) => {
                const isCollapsed = collapsed[entry.layer]
                return (
                  <div key={entry.layer} className="dp-dataset-group">
                    <div className="dp-dataset-group-head">
                      <button
                        type="button"
                        className="dp-dataset-group-toggle"
                        aria-expanded={!isCollapsed}
                        onClick={() => setCollapsed((prev) => ({ ...prev, [entry.layer]: !prev[entry.layer] }))}
                      >
                        {isCollapsed ? '▸' : '▾'}
                      </button>
                      <span>{LAYER_LABEL[entry.layer] ?? entry.layer}</span>
                      <span className="dp-muted">{entry.groups.length}</span>
                      <button
                        type="button"
                        className="dp-link-button dp-dataset-group-edit"
                        onClick={() => message.info('编辑分类：调整分类名称与展示顺序')}
                      >
                        编辑
                      </button>
                    </div>
                    {isCollapsed
                      ? null
                      : entry.groups.map((item) => {
                          const count = catalog.tables.filter((t) => t.ds === item.id).length
                          return (
                            <div
                              key={item.id}
                              className={`dp-dataset-item${item.id === group?.id ? ' is-active' : ''}`}
                            >
                              <Checkbox
                                checked={checked.includes(item.id)}
                                onChange={(next) => toggleChecked(item.id, next)}
                                ariaLabel={`选择数据集 ${item.n}`}
                              />
                              <button type="button" className="dp-dataset-item-name" onClick={() => setSelectedId(item.id)}>
                                {item.n}
                              </button>
                              <Status value={item.st === '草稿' ? '草稿（未发布）' : item.st} />
                              <span className="dp-muted">{count}表</span>
                            </div>
                          )
                        })}
                  </div>
                )
              })}
            </div>
            <div className="dp-dataset-tree-foot">共 {totalTables} 张成员表</div>
          </div>
        </Card>

        {group ? (
          <div className="dp-dataset-detail">
            <Card
              title={
                <span className="dp-dataset-title">
                  {group.n}
                  <Status value={group.st} />
                </span>
              }
              extra={
                <div className="dp-row-actions">
                  <Button
                    size="small"
                    onClick={() => {
                      setInfoDraft({ n: group.n, desc: group.desc ?? '', owner: group.owner })
                      setInfoOpen(true)
                    }}
                  >
                    编辑信息
                  </Button>
                  <Button size="small" onClick={() => setGrantOpen(true)}>
                    授权
                  </Button>
                  <Button size="small" onClick={() => setDraftOpen(true)}>
                    编辑草稿
                  </Button>
                  <Dropdown
                    ariaLabel="更多操作"
                    items={[
                      { key: 'graph', label: '数据图谱', icon: 'sitemap', onSelect: () => message.info('数据图谱：查看成员表之间的字段关系') },
                      { key: 'rel', label: '发布记录', icon: 'history', onSelect: () => message.info(`发布记录：${(catalog.releases[group.id] ?? []).length} 条`) },
                      { key: 'chg', label: '变更记录', icon: 'list', onSelect: () => message.info('变更记录：按时间查看定义与成员表变化') },
                      { key: 'ref', label: '查看引用', icon: 'link', onSelect: () => message.info(`引用：${tables.reduce((sum, t) => sum + (t.refN ?? 0), 0)} 处`) },
                      {
                        key: 'copy',
                        label: '复制',
                        icon: 'copy',
                        onSelect: () => {
                          const id = `${group.id}-COPY`
                          updateCatalog({
                            ...catalog,
                            groups: [...catalog.groups, { ...group, id, n: `${group.n}（副本）`, st: '草稿' }],
                          })
                          setSelectedId(id)
                          message.success('已复制为草稿')
                        },
                      },
                      {
                        key: 'disable',
                        label: '停用',
                        icon: 'ban',
                        onSelect: () => {
                          updateGroup(group.id, { st: '已停用' })
                          message.success('已停用：原发布数据保留')
                        },
                      },
                      { key: 'del', divider: true },
                      {
                        key: 'delete',
                        label: '删除数据集',
                        icon: 'trash',
                        danger: true,
                        disabled: group.st === '已发布',
                        onSelect: () => {
                          updateCatalog({ ...catalog, groups: catalog.groups.filter((g) => g.id !== group.id) })
                          setSelectedId(catalog.groups.find((g) => g.id !== group.id)?.id ?? '')
                          message.success('已删除数据集')
                        },
                      },
                    ]}
                  >
                    <Button size="small">
                      更多 ▾
                    </Button>
                  </Dropdown>
                </div>
              }
              flush
            >
              <div className="dp-dataset-meta">
                <p className="dp-dataset-desc">{group.desc || '尚未填写业务说明'}</p>
                <div className="dp-dataset-facts">
                  <span>
                    <i>分类</i>
                    {group.layer}
                  </span>
                  <span>
                    <i>负责人</i>
                    {group.owner}
                  </span>
                  <span>
                    <i>成员表</i>
                    {tables.length} 张
                  </span>
                  <span>
                    <i>数据截止</i>
                    {group.asof}
                  </span>
                </div>
              </div>
            </Card>

            <Card
              title="成员表"
              meta={`${tables.length} 张`}
              extra={
                <div className="dp-inline-fields">
                  <Button
                    size="small"
                    disabled={group.st === '已发布'}
                    onClick={() => setAddTableOpen(true)}
                  >
                    添加成员表
                  </Button>
                  <span className="dp-muted">
                    {group.st === '已发布' ? '已发布：先编辑草稿，再修改成员表。' : '草稿状态可直接维护成员表。'}
                  </span>
                </div>
              }
              flush
            >
              <TableBlock>
                <DataTable
                  columns={[
                    { key: 'n', title: '表名', width: 140 },
                    { key: 'tbl', title: '物理表', width: 160, render: (table) => <span className="dp-mono">{table.tbl}</span> },
                    { key: 'gran', title: '一行含义', ellipsis: false, render: (table) => table.gran || '—' },
                    {
                      key: 'fields',
                      title: '字段',
                      width: 90,
                      kind: 'stat',
                      ellipsis: false,
                      render: (table) => (
                        <Button variant="text" size="small" onClick={() => setTableDetail(table)}>
                          {fieldsOf(catalog, table.id).length}
                        </Button>
                      ),
                    },
                    {
                      key: 'rows',
                      title: '数据量',
                      width: 110,
                      kind: 'stat',
                      render: (table) => `${tableRowCount(catalog, table)} 行`,
                    },
                    { key: 'freq', title: '更新', width: 140, render: (table) => table.freq || '—' },
                    {
                      key: 'actions',
                      title: '操作',
                      width: 130,
                      ellipsis: false,
                      render: (table) => (
                        <span className="ds-table-actions">
                          <Button variant="text" size="small" onClick={() => setTableDetail(table)}>
                            详情
                          </Button>
                          <Button
                            variant="text"
                            size="small"
                            tone="danger"
                            disabled={group.st === '已发布'}
                            onClick={() => {
                              updateCatalog({
                                ...catalog,
                                tables: catalog.tables.filter((t) => t.id !== table.id),
                                groups: catalog.groups.map((g) =>
                                  g.id === group.id ? { ...g, tbls: g.tbls.filter((t) => t !== table.tbl) } : g,
                                ),
                              })
                              message.success(`已删除成员表「${table.n}」`)
                            }}
                          >
                            删除
                          </Button>
                        </span>
                      ),
                    },
                  ]}
                  rows={tables}
                  rowKey={(table) => table.id}
                  minWidth={880}
                  empty={<Empty text="尚无成员表 —— 点右上「添加成员表」" />}
                />
              </TableBlock>
              <div className="dp-dataset-footnote">
                <Note>
                  成员表是数据集的物理载体：字段、业务说明与更新频率都在这里维护；已发布数据集须先「编辑草稿」再改成员表，原发布数据继续按已有授权服务。
                </Note>
              </div>
            </Card>

            <Card title="发布" meta={group.st === '已发布' ? `当前版本 ${group.ver}` : '草稿未发布'}>
              <div className="dp-inline-fields">
                <Button variant="primary" size="small" onClick={publish} disabled={group.st === '已发布'}>
                  发布数据集
                </Button>
                <span className="dp-muted">
                  发布前置：至少一张成员表、业务说明已填写、报告通过。发布后按已有授权继续服务。
                </span>
              </div>
            </Card>
          </div>
        ) : null}
      </div>

      <Modal
        open={newOpen}
        title="新建数据集"
        size="lg"
        onClose={() => setNewOpen(false)}
        footer={
          <>
            <Button onClick={() => setNewOpen(false)}>取消</Button>
            <Button variant="primary" onClick={createDataset}>
              确定
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="数据集名称" required full>
            <Input value={newName} onChange={setNewName} />
          </Field>
          <Field label="分类" required>
            <Select
              value={newLayer}
              onChange={setNewLayer}
              options={LAYER_ORDER.map((l) => ({ label: l, value: l }))}
            />
          </Field>
          <Field label="负责人">
            <Input value="平台通用" readOnly />
          </Field>
          <Field label="业务说明" full>
            <Textarea
              rows={3}
              value={newDesc}
              onChange={setNewDesc}
              ariaLabel="数据集业务说明"
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={infoOpen}
        title="编辑数据集信息"
        size="lg"
        onClose={() => setInfoOpen(false)}
        footer={
          <>
            <Button onClick={() => setInfoOpen(false)}>取消</Button>
            <Button variant="primary" onClick={saveInfo}>
              保存信息
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="数据集名称" required full>
            <Input value={infoDraft.n} onChange={(v) => setInfoDraft({ ...infoDraft, n: v })} />
          </Field>
          <Field label="负责人">
            <Input value={infoDraft.owner} onChange={(v) => setInfoDraft({ ...infoDraft, owner: v })} />
          </Field>
          <Field label="分类">
            <Input value={group?.layer ?? ''} readOnly />
          </Field>
          <Field label="业务说明" full>
            <Textarea
              rows={3}
              value={infoDraft.desc}
              onChange={(v) => setInfoDraft({ ...infoDraft, desc: v })}
              ariaLabel="数据集业务说明"
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={grantOpen}
        title={`授权使用 · ${group?.n ?? ''}`}
        size="lg"
        onClose={() => setGrantOpen(false)}
        footer={
          <Button variant="primary" onClick={() => setGrantOpen(false)}>
            关闭
          </Button>
        }
      >
        <DataTable
          columns={[
            { key: 'obj', title: '消费方' },
            { key: 'type', title: '类型', width: 110 },
            { key: 'row', title: '范围', width: 160 },
            { key: 'cols', title: '字段', width: 160, render: (grant) => <span className="dp-mono">{grant.cols}</span> },
            {
              key: 'status',
              title: '状态',
              width: 100,
              ellipsis: false,
              render: (grant) => <Status value={grant.status} />,
            },
          ]}
          rows={catalog.grants?.[group?.id ?? ''] ?? []}
          rowKey={(grant) => grant.id}
          minWidth={720}
          stickyLast={false}
          empty={<Empty text="暂无授权记录 —— 发布后按需授权给应用或 MCP 工具" />}
        />
        <Note>
          授权只放开<b>读取</b>：不因引用获得写入权限；出域字段白名单与授权版本绑定，变更后需重新核验。
        </Note>
      </Modal>

      <Modal
        open={draftOpen}
        title={`编辑草稿 · ${group?.n ?? ''}`}
        size="xl"
        onClose={() => setDraftOpen(false)}
        footer={
          <Button variant="primary" onClick={() => setDraftOpen(false)}>
            关闭
          </Button>
        }
      >
        <Note>草稿态可改字段与成员表；发布后原定义继续服务，草稿确认后整体切换。</Note>
        <DataTable
          columns={[
            { key: 'tbl', title: '成员表', width: 150, render: (row) => <span className="dp-mono">{row.tbl}</span> },
            { key: 'name', title: '字段', width: 150, render: (row) => <span className="dp-mono">{row.field.name}</span> },
            { key: 'cn', title: '字段中文名', width: 130, render: (row) => row.field.cn },
            { key: 'type', title: '类型', width: 110, render: (row) => row.field.type },
            { key: 'pk', title: '主键', width: 80, kind: 'check', render: (row) => (row.field.pk ? '是' : '—') },
            { key: 'nul', title: '可空', width: 80, kind: 'check', render: (row) => (row.field.nul === false ? '否' : '是') },
            {
              key: 'desc',
              title: '业务说明',
              ellipsis: false,
              render: (row) => <span className="dp-muted">{row.field.desc}</span>,
            },
          ]}
          rows={tables.flatMap((table) =>
            fieldsOf(catalog, table.id).map((field) => ({ key: `${table.id}:${field.id}`, tbl: table.tbl, field })),
          )}
          rowKey={(row) => row.key}
          minWidth={880}
          stickyLast={false}
          empty={<Empty text="尚无成员表字段" />}
        />
      </Modal>

      <Modal
        open={Boolean(tableDetail)}
        title={`表详情 · ${tableDetail?.n ?? ''}（${tableDetail?.tbl ?? '—'}）`}
        size="xl"
        onClose={() => setTableDetail(null)}
        footer={
          <Button variant="primary" onClick={() => setTableDetail(null)}>
            关闭
          </Button>
        }
      >
        {tableDetail ? (
          <>
            <KeyValue
              items={[
                ['物理表', <span className="dp-mono">{tableDetail.tbl}</span>],
                ['一行含义', tableDetail.gran || '—'],
                ['业务说明', tableDetail.desc || '—'],
                ['稳定业务键', <span className="dp-mono">{tableDetail.key || '—'}</span>],
                ['更新频率', tableDetail.freq || '—'],
                ['数据量', `${tableRowCount(catalog, tableDetail)} 行`],
                ['访问方式', tableDetail.mode],
                ['质量规则', tableDetail.qc || '—'],
              ]}
            />
            <DataTable
              columns={[
                { key: 'name', title: '字段', width: 150, render: (field) => <span className="dp-mono">{field.name}</span> },
                { key: 'cn', title: '中文名', width: 140, render: (field) => field.cn },
                { key: 'type', title: '类型', width: 120, render: (field) => field.type },
                { key: 'pk', title: '主键', width: 80, kind: 'check', render: (field) => (field.pk ? '是' : '—') },
                {
                  key: 'desc',
                  title: '业务说明',
                  ellipsis: false,
                  render: (field) => <span className="dp-muted">{field.desc}</span>,
                },
              ]}
              rows={fieldsOf(catalog, tableDetail.id)}
              rowKey={(field) => field.id}
              minWidth={640}
              stickyLast={false}
            />
            {datasetRows(catalog, tableDetail).length ? (
              <div style={{ marginTop: 12 }}>
                <DataTable
                  columns={fieldsOf(catalog, tableDetail.id)
                    .slice(0, 6)
                    .map((field) => ({
                      key: field.name,
                      title: field.cn,
                      width: 140,
                      render: (item: { i: number; row: Record<string, unknown> }) =>
                        String(item.row[field.name] ?? '—'),
                    }))}
                  rows={datasetRows(catalog, tableDetail)
                    .slice(0, 5)
                    .map((row, index) => ({ i: index, row: row as Record<string, unknown> }))}
                  rowKey={(item) => String(item.i)}
                  minWidth={600}
                  stickyLast={false}
                />
              </div>
            ) : null}
          </>
        ) : null}
      </Modal>

      <Modal
        open={addTableOpen}
        title="添加成员表"
        onClose={() => setAddTableOpen(false)}
        footer={
          <>
            <Button onClick={() => setAddTableOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!group) return
                const source = state.sources.find((s) => s.id === addTableSource)
                const object = source?.objects.find((o) => o.id === addTableObject)
                if (!object) {
                  message.warning('请选择来源表')
                  return
                }
                const id = `${group.id}:${object.id}`.slice(0, 40)
                const table: DatasetTable = {
                  id,
                  n: object.n,
                  tbl: `std_${object.n.replace(/[^a-zA-Z0-9_]/g, '_')}`,
                  ds: group.id,
                  st: '草稿',
                  rows: `${object.rows?.length ?? 0} 行`,
                  mode: '抽取投影',
                  cls: '标准层',
                  ver: 'v1',
                  desc: '新增成员表，请补充业务说明',
                  key: object.cols[0] ?? '',
                  gran: '',
                  freq: '未设置',
                  owner: group.owner,
                  vis: group.vis,
                  refN: 0,
                  asof: new Date().toISOString(),
                  src: source?.n ?? '—',
                  data: object.rows ?? [],
                  dataWatermark: new Date().toISOString(),
                  sourceBinding: { sourceId: source?.id ?? '', object: object.id },
                }
                updateCatalog({
                  ...catalog,
                  tables: [...catalog.tables, table],
                  groups: catalog.groups.map((g) =>
                    g.id === group.id ? { ...g, tbls: [...g.tbls, table.tbl] } : g,
                  ),
                  fields: {
                    ...catalog.fields,
                    [id]: object.cols.map((col) => ({
                      id: `${id}:${col}`,
                      name: col,
                      cn: col,
                      type: object.columnTypes?.[col] === 'number' ? 'DECIMAL' : 'VARCHAR(255)',
                      pk: col === object.cols[0],
                      nul: true,
                      desc: '待补充业务含义',
                      sens: '—',
                    })),
                  },
                })
                setAddTableOpen(false)
                message.success(`已添加成员表「${table.n}」到草稿`)
              }}
            >
              确定
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="来源" required full>
            <Select
              value={addTableSource}
              onChange={(v) => {
                setAddTableSource(v)
                setAddTableObject('')
              }}
              options={state.sources
                .filter((s) => !s.id.startsWith('MANAGED:'))
                .map((s) => ({ label: s.n, value: s.id }))}
            />
          </Field>
          <Field label="来源表" required full>
            <Select
              value={addTableObject}
              onChange={setAddTableObject}
              options={(state.sources.find((s) => s.id === addTableSource)?.objects ?? []).map((o) => ({
                label: o.n,
                value: o.id,
              }))}
            />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
