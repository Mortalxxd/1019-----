import { useMemo, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import Icon from '../../icons'
import { useDataBase } from '../context'
import { formatMoment } from '../data'
import { RELATION_VERIFY } from '../seedCatalog'
import type { DatasetGroup } from '../types'
import {
  DataEmpty,
  DataPageHead,
  DataStatusTag,
  DataTable,
  DataToolbar,
  Dialog,
  Labelled,
  Modal,
  ReadField,
  SectionCard,
} from '../ui'

const LAYER_CHIPS = [
  { key: '全部', label: '全部' },
  { key: '原始数据集', label: '原始数据集' },
  { key: '标准数据集', label: '标准数据集' },
  { key: '其他', label: '其他（含分析结果与自定义）' },
]

const LAYER_OPTIONS = ['原始数据集', '标准数据集', '分析结果', '自定义数据集'].map((item) => ({ label: item, value: item }))

const ADD_TABLE_PATHS = [
  { key: 'direct', title: '① 直连来源表', tag: '受控直查', desc: '来源已有权威表，按请求读取、不落物理表。', mode: '受控直查', good: '数据源已可信、只需开放' },
  { key: 'flow', title: '② 通过数据流组装', tag: '物化', desc: '需要清洗、关联、聚合后再落标准表，到数据集成搭节点链。', mode: '抽取投影', good: '跨来源合并 / 需要加工口径' },
  { key: 'file', title: '③ 上传文件批次', tag: '离线表单', desc: 'Excel 等离线表单上传，形成文件批次后入表（禁用增量）。', mode: '抽取投影', good: '外部单位只提供表格' },
]

const DETAIL_TABS = [
  { key: 'field', label: '字段定义' },
  { key: 'preview', label: '数据预览' },
  { key: 'ref', label: '引用与血缘' },
  { key: 'version', label: '版本与可见性' },
]

function layerMatches(dataset: DatasetGroup, chip: string) {
  if (chip === '全部') return true
  if (chip === '其他') return !['原始数据集', '标准数据集'].includes(dataset.layer)
  return dataset.layer === chip
}

export default function DatasetPage() {
  const {
    datasets,
    tables,
    releases,
    grants,
    metrics,
    relations,
    ontology,
    canEdit,
    updateDataset,
    setDatasetStatus,
    createDataset,
    copyDataset,
    addDatasetTable,
    addGrant,
    removeGrant,
  } = useDataBase()
  const { showToast } = useToast()

  const [selectedId, setSelectedId] = useState(datasets[0]?.id ?? '')
  const [chip, setChip] = useState('全部')
  const [keyword, setKeyword] = useState('')
  const [applied, setApplied] = useState('')
  const [picked, setPicked] = useState<string[]>([])

  const [infoOpen, setInfoOpen] = useState(false)
  const [infoForm, setInfoForm] = useState({ name: '', desc: '', owner: '' })
  const [copyOpen, setCopyOpen] = useState(false)
  const [copyName, setCopyName] = useState('')
  const [refOpen, setRefOpen] = useState(false)
  const [publishOpen, setPublishOpen] = useState(false)
  const [grantOpen, setGrantOpen] = useState(false)
  const [grantTarget, setGrantTarget] = useState<'应用' | 'API' | '级联'>('应用')
  const [grantFormOpen, setGrantFormOpen] = useState(false)
  const [grantForm, setGrantForm] = useState({ object: '', tableId: '', exp: '长期' })
  const [graphOpen, setGraphOpen] = useState(false)
  const [newOpen, setNewOpen] = useState(false)
  const [newPath, setNewPath] = useState('direct')
  const [newForm, setNewForm] = useState({ name: '', layer: '标准数据集', domain: '', desc: '', owner: '平台通用', srcTableId: '' })
  const [addTableOpen, setAddTableOpen] = useState(false)
  const [addTablePath, setAddTablePath] = useState('direct')
  const [addTableForm, setAddTableForm] = useState({ name: '', tbl: '', gran: '' })
  const [detailTableId, setDetailTableId] = useState<string | null>(null)
  const [detailTab, setDetailTab] = useState('field')

  const selected = datasets.find((item) => item.id === selectedId) ?? datasets[0]
  const memberTables = useMemo(
    () => tables.filter((item) => item.ds === selected?.id),
    [tables, selected?.id],
  )
  const memberIds = memberTables.map((item) => item.id)
  const selectedGrants = grants.filter((item) => memberIds.includes(item.tableId))
  const datasetMetrics = metrics.filter((item) => memberIds.includes(item.tableId))
  const objectIds = ontology.filter((item) => memberTables.some((table) => table.tbl === item.tbl)).map((item) => item.id)
  const datasetRelations = relations.filter((item) => objectIds.includes(item.a) || objectIds.includes(item.b))
  const datasetReleases = selected ? releases[selected.id] ?? [] : []
  const detailTable = tables.find((item) => item.id === detailTableId) ?? null

  const filtered = datasets.filter((item) => {
    if (!layerMatches(item, chip)) return false
    if (!applied) return true
    const text = `${item.n} ${item.id} ${item.dom} ${item.owner}`.toLowerCase()
    return text.includes(applied.toLowerCase())
  })

  const chips = LAYER_CHIPS.map((item) => ({
    ...item,
    count: datasets.filter((dataset) => layerMatches(dataset, item.key)).length,
  }))

  const incompleteFields = memberTables
    .flatMap((table) => table.fields)
    .filter((field) => !field.cn || field.cn.includes('待补')).length

  const guardEdit = () => {
    if (!canEdit) {
      showToast('当前账号只有查看权限', 'error')
      return false
    }
    return true
  }

  const openInfo = (dataset: DatasetGroup) => {
    setInfoForm({ name: dataset.n, desc: dataset.desc, owner: dataset.owner })
    setInfoOpen(true)
  }

  const submitInfo = () => {
    if (!selected) return
    if (!infoForm.name.trim()) {
      showToast('名称必填', 'error')
      return
    }
    if (!infoForm.desc.trim()) {
      showToast('用途说明必填', 'error')
      return
    }
    updateDataset(selected.id, { n: infoForm.name.trim(), desc: infoForm.desc.trim(), owner: infoForm.owner.trim() })
    setInfoOpen(false)
    showToast('数据集信息已更新')
  }

  const submitCopy = () => {
    if (!selected) return
    if (!copyName.trim()) {
      showToast('副本名称必填', 'error')
      return
    }
    const created = copyDataset(selected.id, copyName.trim())
    setCopyOpen(false)
    setCopyName('')
    if (created) {
      setSelectedId(created.id)
      showToast(`已复制为「${created.n}」，副本为草稿态`)
    }
  }

  const publish = () => {
    if (!selected) return
    if (incompleteFields > 0) {
      showToast(`有 ${incompleteFields} 个字段的业务键或说明不完整，只能保存草稿`, 'error')
      return
    }
    setDatasetStatus(selected.id, '已发布')
    showToast(`「${selected.n}」已发布，下游可按新版本引用`)
  }

  const submitNew = () => {
    if (!newForm.name.trim()) {
      showToast('数据集名称必填', 'error')
      return
    }
    if (!newForm.domain.trim()) {
      showToast('主题域必填', 'error')
      return
    }
    const created = createDataset({
      name: newForm.name.trim(),
      layer: newForm.layer,
      domain: newForm.domain.trim(),
      desc: newForm.desc.trim() || '待补充用途说明。',
      owner: newForm.owner.trim() || '平台通用',
      srcTableId: newForm.srcTableId,
    })
    setNewOpen(false)
    setNewForm({ name: '', layer: '标准数据集', domain: '', desc: '', owner: '平台通用', srcTableId: '' })
    setSelectedId(created.id)
    showToast('数据集已创建为草稿，发布后才能被下游引用')
  }

  const submitAddTable = () => {
    if (!selected) return
    if (!addTableForm.name.trim() || !addTableForm.tbl.trim()) {
      showToast('表名与物理表名必填', 'error')
      return
    }
    const path = ADD_TABLE_PATHS.find((item) => item.key === addTablePath)
    addDatasetTable(selected.id, {
      name: addTableForm.name.trim(),
      tbl: addTableForm.tbl.trim(),
      gran: addTableForm.gran.trim() || '待补充行含义',
      mode: path?.mode ?? '抽取投影',
      path: addTablePath,
    })
    setAddTableOpen(false)
    setAddTableForm({ name: '', tbl: '', gran: '' })
    showToast('成员表已加入，处于草稿态')
  }

  const submitGrant = () => {
    if (!grantForm.object.trim() || !grantForm.tableId) {
      showToast('授权对象与成员表必填', 'error')
      return
    }
    addGrant({ target: grantTarget, object: grantForm.object.trim(), tableId: grantForm.tableId, exp: grantForm.exp })
    setGrantForm({ object: '', tableId: '', exp: '长期' })
    setGrantFormOpen(false)
    showToast('授权已添加')
  }

  return (
    <div className="content db-content">
      <DataPageHead title="标准数据集" />

      <DataToolbar>
        <label className="inp db-search">
          <Icon name="search" size={14} />
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && setApplied(keyword)}
            placeholder="搜数据集名称 / 编号 / 主题域 / 负责人"
            aria-label="搜索数据集"
          />
        </label>
        <Button type="button" variant="primary" onClick={() => setApplied(keyword)}>查询</Button>
        {applied && (
          <Button type="button" onClick={() => { setKeyword(''); setApplied('') }}>清除筛选</Button>
        )}
        <span className="db-toolbar-end" />
        <span className="db-count">已选 {picked.length} / {datasets.length} 个</span>
        <Button
          type="button"
          variant="text"
          onClick={() => setPicked(picked.length === filtered.length ? [] : filtered.map((item) => item.id))}
        >
          {picked.length === filtered.length && filtered.length > 0 ? '取消全选' : '选择筛选结果'}
        </Button>
        {picked.length > 0 && (
          <Button type="button" variant="text" onClick={() => setPicked([])}>清空</Button>
        )}
        <Button
          type="button"
          variant="primary"
          onClick={() => {
            if (!guardEdit()) return
            setNewOpen(true)
          }}
        >
          <Icon name="plus" size={14} />新建数据集
        </Button>
      </DataToolbar>

      <div className="db-chips" role="group" aria-label="按分类筛选">
        {chips.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`db-chip${chip === item.key ? ' is-active' : ''}`}
            onClick={() => setChip(item.key)}
          >
            {item.label}<span className="db-chip-count">{item.count}</span>
          </button>
        ))}
      </div>

      <div className="db-master-detail">
        <SectionCard title="数据集" extra={<span className="db-count">共 {filtered.length} 个</span>} className="db-master">
          {filtered.length === 0 ? (
            <DataEmpty
              title={applied || chip !== '全部' ? '没有匹配的数据集' : '暂无数据集'}
              description={applied || chip !== '全部' ? '是被筛掉的，不代表没有数据集。' : '从右上角新建数据集开始登记。'}
              action={applied || chip !== '全部'
                ? <Button type="button" variant="secondary" size="small" onClick={() => { setKeyword(''); setApplied(''); setChip('全部') }}>清除筛选</Button>
                : undefined}
            />
          ) : (
            <div className="db-dataset-list">
              {filtered.map((dataset) => {
                const count = tables.filter((item) => item.ds === dataset.id).length
                const checked = picked.includes(dataset.id)
                return (
                  <div
                    key={dataset.id}
                    className={`db-dataset-item${dataset.id === selected?.id ? ' is-active' : ''}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedId(dataset.id)}
                    onKeyDown={(event) => event.key === 'Enter' && setSelectedId(dataset.id)}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      aria-label={`选择数据集 ${dataset.n}`}
                      onClick={(event) => event.stopPropagation()}
                      onChange={() => setPicked(checked ? picked.filter((id) => id !== dataset.id) : [...picked, dataset.id])}
                    />
                    <span className="db-dataset-body">
                      <span className="db-dataset-name">{dataset.n}</span>
                      <span className="db-dataset-meta">
                        <DataStatusTag status={dataset.st} dot={false} />
                        <span className="db-dataset-count">{count} 表</span>
                      </span>
                    </span>
                    <Button
                      type="button"
                      variant="text" className="db-link"
                      title={`授权使用（${grants.filter((grant) => tables.filter((table) => table.ds === dataset.id).map((table) => table.id).includes(grant.tableId)).length} 个对象）`}
                      onClick={(event) => {
                        event.stopPropagation()
                        setSelectedId(dataset.id)
                        setGrantTarget('应用')
                        setGrantOpen(true)
                      }}
                    >
                      授
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </SectionCard>

        <div className="db-detail-col db-master-main">
          {!selected ? (
            <SectionCard title="数据集详情">
              <DataEmpty title="尚未选择数据集" description="从左侧选一个数据集查看成员表与发布状态。" />
            </SectionCard>
          ) : (
            <>
              <SectionCard
                title={selected.n}
                extra={<DataStatusTag status={selected.st} />}
              >
                <p className="db-dataset-desc">{selected.desc}</p>
                <div className="db-facts">
                  <span><i>分类</i>{selected.layer}</span>
                  <span><i>负责人</i>{selected.owner || '未分配'}</span>
                  <span><i>成员表</i>{memberTables.length} 张</span>
                  <span><i>数据截止</i>{formatMoment(selected.asof)}</span>
                </div>
                <div className="db-actions db-dataset-actions">
                  <Button type="button" variant="secondary" size="small" onClick={() => setGraphOpen(true)}>数据图谱</Button>
                  <Button type="button" variant="secondary" size="small" onClick={() => setPublishOpen(true)}>发布记录</Button>
                  <Button type="button" variant="secondary" size="small" onClick={() => guardEdit() && openInfo(selected)}>编辑信息</Button>
                  <Button type="button" variant="secondary" size="small" onClick={() => setGrantOpen(true)}>授权</Button>
                  <Button type="button" variant="secondary" size="small" onClick={() => setRefOpen(true)}>查看引用</Button>
                  <Button
                    type="button"
                    variant="secondary" size="small"
                    onClick={() => {
                      if (!guardEdit()) return
                      setCopyName(`${selected.n} 副本`)
                      setCopyOpen(true)
                    }}
                  >
                    复制
                  </Button>
                  {selected.st === '草稿' && (
                    <Button type="button" variant="primary" size="small" onClick={() => guardEdit() && publish()}>发布</Button>
                  )}
                  {selected.st === '已发布' && (
                    <>
                      <Button
                        type="button"
                        variant="secondary" size="small"
                        onClick={() => {
                          if (!guardEdit()) return
                          setDatasetStatus(selected.id, '草稿')
                          showToast('已撤回发布，改动期间下游不可新引用')
                        }}
                      >
                        撤回发布
                      </Button>
                      <Button
                        type="button"
                        variant="secondary" size="small" tone="danger"
                        onClick={() => {
                          if (!guardEdit()) return
                          setDatasetStatus(selected.id, '已停用')
                          showToast('已停用：不可被新引用，既有快照仍可读')
                        }}
                      >
                        停用
                      </Button>
                    </>
                  )}
                  {selected.st === '已停用' && (
                    <Button
                      type="button"
                      variant="primary" size="small"
                      onClick={() => {
                        if (!guardEdit()) return
                        setDatasetStatus(selected.id, '草稿')
                        showToast('已恢复为草稿，重新发布后才能被引用')
                      }}
                    >
                      恢复为草稿
                    </Button>
                  )}
                </div>
                {selected.st !== '草稿' && (
                  <p className="db-muted db-dataset-note">已发布状态下结构不可改：要改结构请「撤回发布」，或「复制」另起一个数据集。</p>
                )}
              </SectionCard>

              <SectionCard
                title={`成员表（${memberTables.length} 张）`}
                extra={
                  <Button
                    type="button"
                    variant="secondary" size="small"
                    onClick={() => guardEdit() && setAddTableOpen(true)}
                  >
                    添加成员表
                  </Button>
                }
              >
                {memberTables.length === 0 ? (
                  <DataEmpty
                    title="本数据集暂无成员表"
                    description="表只能在所属数据集内创建，添加第一张成员表后即可登记字段。"
                    action={<Button type="button" variant="secondary" size="small" onClick={() => guardEdit() && setAddTableOpen(true)}>新增第一张表</Button>}
                  />
                ) : (
                  <DataTable
                    className="db-dataset-tables"
                    columns={[
                      { key: 'n', title: '表名', className: 'ds-table-strong' },
                      { key: 'tbl', title: '物理表', className: 'ds-table-muted', render: (table) => table.tbl || '—' },
                      { key: 'gran', title: '粒度（一行＝什么）', className: 'ds-table-muted' },
                      { key: 'st', title: '状态', ellipsis: false, render: (table) => <DataStatusTag status={table.st} /> },
                      { key: 'fields', title: '字段', align: 'right', maxWidth: 90, render: (table) => table.fields.length },
                      { key: 'rows', title: '数据量', align: 'right', maxWidth: 110, render: (table) => table.rows || '0 行' },
                      { key: 'freq', title: '更新', className: 'ds-table-muted' },
                      {
                        key: 'ops',
                        title: '操作',
                        width: 140,
                        ellipsis: false,
                        render: (table) => (
                          <div className="ds-table-actions db-cell-actions">
                            <Button
                              type="button"
                              variant="text" className="db-link"
                              onClick={() => { setDetailTableId(table.id); setDetailTab('field') }}
                            >
                              详情
                            </Button>
                            <Button
                              type="button"
                              variant="text" className="db-link"
                              onClick={() => {
                                if (selected.st !== '草稿') {
                                  showToast('已发布 / 已停用状态下结构不可改，请先撤回发布', 'error')
                                  return
                                }
                                setDetailTableId(table.id)
                                setDetailTab('field')
                              }}
                            >
                              编辑
                            </Button>
                          </div>
                        ),
                      },
                    ]}
                    rows={memberTables}
                    rowKey={(table) => table.id}
                    stickyLast
                  />
                )}
              </SectionCard>
            </>
          )}
        </div>
      </div>

      <Modal
        open={infoOpen}
        title="编辑数据集信息"
        onClose={() => setInfoOpen(false)}
        width="md"
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setInfoOpen(false)}>取消</Button>
          <Button type="button" variant="primary" onClick={submitInfo}>确定</Button>
        </>}
      >
        <div className="db-form-grid">
          <Labelled label="名称" required>
            <input className="inp" value={infoForm.name} onChange={(event) => setInfoForm({ ...infoForm, name: event.target.value })} />
          </Labelled>
          <Labelled label="负责人" required>
            <input className="inp" value={infoForm.owner} onChange={(event) => setInfoForm({ ...infoForm, owner: event.target.value })} />
          </Labelled>
          <Labelled label="用途说明" required span>
            <textarea className="inp db-textarea" rows={3} value={infoForm.desc} onChange={(event) => setInfoForm({ ...infoForm, desc: event.target.value })} />
          </Labelled>
        </div>
      </Modal>

      <Modal
        open={copyOpen}
        title="复制数据集定义"
        description="复制全部成员表定义，分配新数据集、表、字段 ID；不复制数据、批次、发布版本、授权和下游绑定。"
        onClose={() => setCopyOpen(false)}
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setCopyOpen(false)}>取消</Button>
          <Button type="button" variant="primary" onClick={submitCopy}>确定</Button>
        </>}
      >
        <Labelled label="副本名称" required>
          <input className="inp" value={copyName} onChange={(event) => setCopyName(event.target.value)} />
        </Labelled>
      </Modal>

      <Dialog
        open={refOpen}
        title="受影响消费者"
        onClose={() => setRefOpen(false)}
        width="lg"
        footer={<Button type="button" variant="tertiary" onClick={() => setRefOpen(false)}>关闭</Button>}
      >
        {datasetMetrics.length + datasetRelations.length === 0 ? (
          <DataEmpty title="暂无引用" description="指标、关系、应用与 API 引用该数据集后会在这里列出。" />
        ) : (
          <div className="ds-table-wrap">
            <table className="ds-table is-mini">
              <thead><tr><th>类型</th><th>ID</th><th>名称</th><th>绑定版本</th></tr></thead>
              <tbody>
                {datasetMetrics.map((metric) => (
                  <tr key={`m-${metric.id}`}>
                    <td className="ds-table-muted">指标</td>
                    <td className="ds-table-muted">{metric.id}</td>
                    <td className="ds-table-strong">{metric.n}</td>
                    <td className="ds-table-muted">{selected?.ver ?? '—'}</td>
                  </tr>
                ))}
                {datasetRelations.map((relation) => {
                  const from = ontology.find((item) => item.id === relation.a)?.n ?? relation.a
                  const to = ontology.find((item) => item.id === relation.b)?.n ?? relation.b
                  return (
                    <tr key={`r-${relation.id}`}>
                      <td className="ds-table-muted">关系</td>
                      <td className="ds-table-muted">{relation.id}</td>
                      <td className="ds-table-strong">{from} {relation.v} {to}</td>
                      <td className="ds-table-muted">{RELATION_VERIFY[relation.kind] ?? '未固定'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Dialog>

      <Dialog
        open={publishOpen}
        title="版本与消费退出"
        onClose={() => setPublishOpen(false)}
        width="lg"
        footer={<Button type="button" variant="tertiary" onClick={() => setPublishOpen(false)}>关闭</Button>}
      >
        {datasetReleases.length === 0 ? (
          <DataEmpty title="尚无发布记录" description="草稿态数据集发布后，这里会保留每个版本与成员表快照。" />
        ) : (
          <div className="ds-table-wrap">
            <table className="ds-table is-mini">
              <thead><tr><th>版本</th><th>发布时间</th><th>状态</th><th>成员表</th><th className="is-right">活动引用</th></tr></thead>
              <tbody>
                {datasetReleases.map((release) => (
                  <tr key={`${release.version}-${release.at}`}>
                    <td className="ds-table-strong">{release.version}</td>
                    <td className="ds-table-muted">{formatMoment(release.at)}</td>
                    <td className="ds-table-muted">可供已绑定消费者使用</td>
                    <td className="ds-table-muted">{release.tables.join(', ') || '—'}</td>
                    <td className="is-right ds-table-num">{datasetMetrics.length + datasetRelations.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {selected?.st === '已发布' && (
          <div className="db-actions db-dialog-actions">
            <Button
              type="button"
              variant="secondary" size="small"
              onClick={() => {
                setDatasetStatus(selected.id, '草稿')
                showToast('已退出当前版本的消费，数据集回到草稿')
              }}
            >
              退出 {selected.ver} 的消费
            </Button>
          </div>
        )}
      </Dialog>

      <Dialog
        open={grantOpen}
        title={`数据授权 · ${selected?.n ?? ''}`}
        onClose={() => setGrantOpen(false)}
        width="xl"
        footer={<Button type="button" variant="tertiary" onClick={() => setGrantOpen(false)}>关闭</Button>}
      >
        <div className="tabs is-segment db-grant-tabs" role="tablist" aria-label="授权类型">
          {(['应用', 'API', '级联'] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={grantTarget === item}
              className={`tabs-item${grantTarget === item ? ' is-active' : ''}`}
              onClick={() => setGrantTarget(item)}
            >
              授权给{item}
            </button>
          ))}
        </div>
        <div className="db-actions db-grant-toolbar">
          <Button
            type="button"
            variant="primary" size="small"
            onClick={() => {
              if (!guardEdit()) return
              setGrantForm({ object: '', tableId: memberTables[0]?.id ?? '', exp: '长期' })
              setGrantFormOpen(true)
            }}
          >
            添加授权
          </Button>
        </div>
        {selectedGrants.filter((item) => item.target === grantTarget).length === 0 ? (
          <DataEmpty
            title={`暂无${grantTarget}授权`}
            description={`可先保存${grantTarget}配置，再添加数据授权；授权范围按成员表逐表登记。`}
          />
        ) : (
          <div className="ds-table-wrap">
            <table className="ds-table is-mini">
              <thead>
                <tr>
                  <th>{grantTarget}</th><th>成员表</th><th>列权限</th><th>企业范围</th><th>有效期</th>
                  <th className="is-fixed-right is-center">操作</th>
                </tr>
              </thead>
              <tbody>
                {selectedGrants.filter((item) => item.target === grantTarget).map((grant) => (
                  <tr key={grant.id}>
                    <td className="ds-table-strong">{grant.object}</td>
                    <td className="ds-table-muted">{grant.tableName}</td>
                    <td className="ds-table-muted">{grant.cols}</td>
                    <td className="ds-table-muted">{grant.row}</td>
                    <td className="ds-table-muted">{grant.exp}</td>
                    <td className="is-fixed-right is-center">
                      <Button
                        type="button"
                        variant="text" tone="danger" className="db-link"
                        onClick={() => {
                          if (!guardEdit()) return
                          removeGrant(grant.id)
                          showToast('授权已移除')
                        }}
                      >
                        移除
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {grantFormOpen && (
          <div className="db-inline-form">
            <div className="db-form-grid">
              <Labelled label={`${grantTarget}名称`} required>
                <input className="inp" value={grantForm.object} onChange={(event) => setGrantForm({ ...grantForm, object: event.target.value })} />
              </Labelled>
              <Labelled label="成员表" required>
                <Select
                  value={grantForm.tableId}
                  options={memberTables.map((table) => ({ label: `${table.n}（${table.tbl}）`, value: table.id }))}
                  onChange={(value) => setGrantForm({ ...grantForm, tableId: String(value) })}
                  placeholder="选择成员表"
                />
              </Labelled>
              <Labelled label="有效期">
                <Select
                  value={grantForm.exp}
                  options={[{ label: '长期', value: '长期' }, { label: '自定义天数（90 天）', value: '90 天' }]}
                  onChange={(value) => setGrantForm({ ...grantForm, exp: String(value) })}
                />
              </Labelled>
            </div>
            <div className="db-actions db-dialog-actions">
              <Button type="button" variant="tertiary" size="small" onClick={() => setGrantFormOpen(false)}>取消</Button>
              <Button type="button" variant="primary" size="small" onClick={submitGrant}>确定</Button>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog
        open={graphOpen}
        title="标准表关系图谱"
        onClose={() => setGraphOpen(false)}
        width="xl"
        footer={<Button type="button" variant="tertiary" onClick={() => setGraphOpen(false)}>关闭</Button>}
      >
        <p className="db-hint"><Icon name="info-circle" size={14} />表间关系在「语义与指标 › 数据图谱」维护；本视图只读展示本数据集内部已登记的关系。</p>
        <div className="ds-table-wrap">
          <table className="ds-table is-mini">
            <thead><tr><th>关系</th><th>对应关系</th><th>状态</th></tr></thead>
            <tbody>
              {datasetRelations.length === 0 ? (
                <tr><td colSpan={3} className="ds-table-muted">本数据集暂无表字段关系</td></tr>
              ) : datasetRelations.map((relation) => {
                const from = ontology.find((item) => item.id === relation.a)?.n ?? relation.a
                const to = ontology.find((item) => item.id === relation.b)?.n ?? relation.b
                return (
                  <tr key={relation.id}>
                    <td className="ds-table-strong">{from} → {to}</td>
                    <td className="ds-table-muted">{relation.note}</td>
                    <td><DataStatusTag status={RELATION_VERIFY[relation.kind] ?? '未固定'} dot={false} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="db-graph-columns">
          {memberTables.map((table) => (
            <div key={table.id} className="db-graph-table">
              <div className="db-graph-table-head">
                <strong>{table.n}</strong>
                <span className="db-muted">{table.tbl}</span>
              </div>
              <ul className="db-graph-fields">
                {table.fields.map((field) => (
                  <li key={field.name}>
                    {field.pk && <span className="db-graph-pk">PK</span>}
                    {field.cn || field.name}
                    <code>{field.name}</code>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Dialog>

      <Dialog
        open={newOpen}
        title="新建数据集"
        onClose={() => setNewOpen(false)}
        width="lg"
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setNewOpen(false)}>取消</Button>
          <Button type="button" variant="primary" onClick={submitNew}>确定</Button>
        </>}
      >
        <p className="db-hint"><Icon name="info-circle" size={14} />新增表有三条路径，按「数据从哪来」选；三条最终都落在同一个数据集内。</p>
        <div className="db-path-cards">
          {ADD_TABLE_PATHS.map((path) => (
            <button
              key={path.key}
              type="button"
              className={`db-path-card${newPath === path.key ? ' is-active' : ''}`}
              onClick={() => setNewPath(path.key)}
            >
              <span className="db-path-title">{path.title}<span className="tag is-light is-blue">{path.tag}</span></span>
              <span className="db-path-desc">{path.desc}</span>
              <span className="db-path-meta">适合：{path.good}</span>
            </button>
          ))}
        </div>
        <div className="db-form-grid db-form-gap">
          <Labelled label="数据集名称" required>
            <input className="inp" value={newForm.name} onChange={(event) => setNewForm({ ...newForm, name: event.target.value })} placeholder="如 标准·维修域" />
          </Labelled>
          <Labelled label="分类" required>
            <Select
              value={newForm.layer}
              options={LAYER_OPTIONS}
              onChange={(value) => setNewForm({ ...newForm, layer: String(value) })}
            />
          </Labelled>
          <Labelled label="主题域" required>
            <input className="inp" value={newForm.domain} onChange={(event) => setNewForm({ ...newForm, domain: event.target.value })} placeholder="如 维修 / 车辆 / 企业" />
          </Labelled>
          <Labelled label="负责人">
            <input className="inp" value={newForm.owner} onChange={(event) => setNewForm({ ...newForm, owner: event.target.value })} />
          </Labelled>
          {newPath === 'direct' && (
            <Labelled label="来源表（可选，直接带出字段定义）" span>
              <Select
                value={newForm.srcTableId}
                options={tables.map((table) => ({ label: `${table.n}（${table.tbl}）`, value: table.id }))}
                onChange={(value) => setNewForm({ ...newForm, srcTableId: String(value) })}
                placeholder="不选则创建空数据集"
              />
            </Labelled>
          )}
          {newPath !== 'direct' && (
            <Labelled label={newPath === 'flow' ? '组装说明' : '文件批次说明'} span>
              <input className="inp" value={newForm.desc} onChange={(event) => setNewForm({ ...newForm, desc: event.target.value })} placeholder={newPath === 'flow' ? '到数据集成搭节点链，运行后登记物理表' : 'Excel 表单按批次入表，禁用增量'} />
            </Labelled>
          )}
          <Labelled label="用途说明" span>
            <textarea className="inp db-textarea" rows={3} value={newForm.desc} onChange={(event) => setNewForm({ ...newForm, desc: event.target.value })} placeholder="这批数据解决什么问题、一行代表什么" />
          </Labelled>
        </div>
      </Dialog>

      <Dialog
        open={addTableOpen}
        title="添加成员表"
        onClose={() => setAddTableOpen(false)}
        width="lg"
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setAddTableOpen(false)}>取消</Button>
          <Button type="button" variant="primary" onClick={submitAddTable}>确定</Button>
        </>}
      >
        <p className="db-hint"><Icon name="info-circle" size={14} />表的归属由所属数据集决定，不存在无归属的表；新增表一律先进草稿。</p>
        <div className="db-path-cards">
          {ADD_TABLE_PATHS.map((path) => (
            <button
              key={path.key}
              type="button"
              className={`db-path-card${addTablePath === path.key ? ' is-active' : ''}`}
              onClick={() => setAddTablePath(path.key)}
            >
              <span className="db-path-title">{path.title}<span className="tag is-light is-blue">{path.tag}</span></span>
              <span className="db-path-desc">{path.desc}</span>
              <span className="db-path-meta">适合：{path.good}</span>
            </button>
          ))}
        </div>
        <div className="db-form-grid db-form-gap">
          <Labelled label="表名" required>
            <input className="inp" value={addTableForm.name} onChange={(event) => setAddTableForm({ ...addTableForm, name: event.target.value })} placeholder="如 维修记录" />
          </Labelled>
          <Labelled label="物理表名" required>
            <input className="inp" value={addTableForm.tbl} onChange={(event) => setAddTableForm({ ...addTableForm, tbl: event.target.value })} placeholder="如 std_maintenance" />
          </Labelled>
          <Labelled label="粒度（一行＝什么）" span>
            <input className="inp" value={addTableForm.gran} onChange={(event) => setAddTableForm({ ...addTableForm, gran: event.target.value })} placeholder="如 一行＝一次维修（repair_id）" />
          </Labelled>
        </div>
      </Dialog>

      <Dialog
        open={Boolean(detailTable)}
        title={`表详情 · ${detailTable?.n ?? ''}（${detailTable?.tbl ?? '—'}）`}
        onClose={() => setDetailTableId(null)}
        width="2xl"
        footer={<Button type="button" variant="tertiary" onClick={() => setDetailTableId(null)}>关闭</Button>}
      >
        {detailTable && (
          <>
            <p className="db-muted">属数据集 <strong>{selected?.n}</strong>　·　{detailTable.gran}　·　{detailTable.mode}</p>
            <div className="tabs db-detail-tabs" role="tablist" aria-label="表详情页签">
              {DETAIL_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={detailTab === tab.key}
                  className={`tabs-item${detailTab === tab.key ? ' is-active' : ''}`}
                  onClick={() => setDetailTab(tab.key)}
                >
                  {tab.label}
                  {tab.key === 'field' && <span className="tabs-badge">{detailTable.fields.length}</span>}
                  {tab.key === 'ref' && <span className="tabs-badge">{selectedGrants.length + datasetMetrics.length}</span>}
                </button>
              ))}
            </div>

            {detailTab === 'field' && (
              <div className="ds-table-wrap">
                <table className="ds-table is-mini">
                  <thead>
                    <tr>
                      <th>物理名</th><th>类型</th><th>中文名</th><th className="is-center">角色</th>
                      <th className="is-center">默认聚合</th><th>业务描述</th><th className="is-center">可空</th>
                      <th className="is-center">敏感</th><th className="is-center">AI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailTable.fields.map((field) => (
                      <tr key={field.name}>
                        <td className="ds-table-strong">{field.name}</td>
                        <td className="ds-table-muted">{field.type}{field.len ? `(${field.len})` : ''}</td>
                        <td>{field.cn}</td>
                        <td className="is-center">{field.pk ? <span className="tag is-light is-blue">标识</span> : (field.role || '—')}</td>
                        <td className="is-center ds-table-muted">{field.agg || '—'}</td>
                        <td className="ds-table-muted">{field.desc || '—'}</td>
                        <td className="is-center ds-table-muted">{field.nil ? '是' : '否'}</td>
                        <td className="is-center ds-table-muted">{field.sens || '—'}</td>
                        <td className="is-center ds-table-muted">{field.ai ? '可' : '否'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {detailTab === 'preview' && (
              detailTable.sample.length === 0 ? (
                <DataEmpty title="暂无预览样本" description="评审数据里没有该表的样例行；生产环境按授权范围取前 20 行。" />
              ) : (
                <div className="ds-table-wrap">
                  <table className="ds-table is-mini">
                    <thead>
                      <tr>{detailTable.fields.map((field) => <th key={field.name}>{field.name}</th>)}</tr>
                    </thead>
                    <tbody>
                      {detailTable.sample.map((row, index) => (
                        <tr key={index}>
                          {detailTable.fields.map((field) => {
                            const value = row[field.name]
                            return (
                              <td key={field.name} className={field.pk ? 'ds-table-strong' : 'ds-table-muted'}>
                                {value === undefined || value === null || value === '' ? '—' : String(value)}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}

            {detailTab === 'ref' && (
              <div className="ds-table-wrap">
                <table className="ds-table is-mini">
                  <thead><tr><th>类型</th><th>对象</th><th>范围 / 口径</th></tr></thead>
                  <tbody>
                    {selectedGrants.filter((grant) => grant.tableId === detailTable.id).map((grant) => (
                      <tr key={grant.id}>
                        <td className="ds-table-muted">{grant.target}授权</td>
                        <td className="ds-table-strong">{grant.object}</td>
                        <td className="ds-table-muted">{grant.row} · 列 {grant.cols} · {grant.exp}</td>
                      </tr>
                    ))}
                    {datasetMetrics.map((metric) => (
                      <tr key={metric.id}>
                        <td className="ds-table-muted">指标</td>
                        <td className="ds-table-strong">{metric.n}</td>
                        <td className="ds-table-muted">{metric.formula}</td>
                      </tr>
                    ))}
                    {selectedGrants.filter((grant) => grant.tableId === detailTable.id).length === 0 && datasetMetrics.length === 0 && (
                      <tr><td colSpan={3} className="ds-table-muted">暂无引用</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {detailTab === 'version' && (
              <div className="db-read-grid">
                <ReadField label="定义版本">{detailTable.ver}</ReadField>
                <ReadField label="状态"><DataStatusTag status={detailTable.st} /></ReadField>
                <ReadField label="供给方式">{detailTable.mode}</ReadField>
                <ReadField label="权威来源">{detailTable.authority}</ReadField>
                <ReadField label="可见范围">{detailTable.vis}</ReadField>
                <ReadField label="数据水位">{formatMoment(detailTable.dataWatermark)}</ReadField>
                <ReadField label="物理表">{detailTable.tbl || '—'}</ReadField>
                <ReadField label="更新频率">{detailTable.freq}</ReadField>
                <ReadField label="质量规则">{detailTable.qc}</ReadField>
                <ReadField label="数据量">{detailTable.rows || '未形成'} · {detailTable.size}</ReadField>
              </div>
            )}
          </>
        )}
      </Dialog>
    </div>
  )
}
