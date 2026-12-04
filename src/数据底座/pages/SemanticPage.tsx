import { useMemo, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import Icon from '../../icons'
import { useDataBase } from '../context'
import { RELATION_VERIFY } from '../seedCatalog'
import type { OntologyObject } from '../types'
import { deriveTableLinks, OntologyGraph, TableGraph } from './SemanticGraph'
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

const TABS = [
  { key: 'ontology', label: '语义图谱' },
  { key: 'graph', label: '数据图谱' },
  { key: 'metrics', label: '指标库' },
  { key: 'terms', label: '术语库' },
  { key: 'combos', label: '多表查询模型' },
]

const DOMAINS = ['全部', '主体', '车辆', '资质', '安全', '运输']
const PROJECTIONS = ['全部', '已投影', '未投影']

const METRIC_FNS = [
  { label: '计数', value: 'COUNT' },
  { label: '去重计数', value: 'COUNT_DISTINCT' },
  { label: '求和', value: 'SUM' },
  { label: '平均值', value: 'AVG' },
  { label: '最小值', value: 'MIN' },
  { label: '最大值', value: 'MAX' },
]

const METRIC_UNITS = ['条', '个', '人', '辆', '家', '次', '元', '万元', '吨', '公里', '%', '小时', '天'].map((item) => ({ label: item, value: item }))

export default function SemanticPage() {
  const {
    tables,
    datasets,
    ontology,
    relations,
    terms,
    metrics,
    combos,
    canEdit,
    updateOntologyObject,
    createOntologyObject,
    removeOntologyObject,
    createRelation,
    removeRelation,
    createTerm,
    updateTerm,
    removeTerm,
    createMetric,
    updateMetric,
    removeMetric,
    trialMetric,
    publishMetric,
    createCombo,
    updateCombo,
    removeCombo,
  } = useDataBase()
  const { showToast } = useToast()

  const [tab, setTab] = useState('ontology')
  const [domain, setDomain] = useState('全部')
  const [projection, setProjection] = useState('全部')
  const [tableFilter, setTableFilter] = useState('全部')
  const [listMode, setListMode] = useState(false)
  const [objectId, setObjectId] = useState(ontology[0]?.id ?? '')
  const [editingId, setEditingId] = useState('')

  const [objectDialog, setObjectDialog] = useState<null | 'create' | 'edit'>(null)
  const [objectForm, setObjectForm] = useState({ name: '', domain: '主体', key: '', tbl: '', evi: '用户提供', note: '' })
  const [propOpen, setPropOpen] = useState(false)
  const [propForm, setPropForm] = useState({ p: '', cn: '', t: '文本', idf: false, note: '' })
  const [relationOpen, setRelationOpen] = useState(false)
  const [relationForm, setRelationForm] = useState({ b: '', v: '属于', card: 'N:1', kind: 'eq', note: '' })

  const [metricOpen, setMetricOpen] = useState<null | 'create' | 'edit'>(null)
  const [metricForm, setMetricForm] = useState({ name: '', tableId: tables[0]?.id ?? '', fn: 'COUNT_DISTINCT', field: '', unit: '台', dims: '' })

  const [termOpen, setTermOpen] = useState<null | 'create' | 'edit' | 'import'>(null)
  const [termForm, setTermForm] = useState({ std: '', syn: '', alias: '', to: '', st: '草稿' })
  const [importText, setImportText] = useState('')

  const [comboOpen, setComboOpen] = useState<null | 'create' | 'edit'>(null)
  const [comboForm, setComboForm] = useState({ name: '', main: datasets[0]?.id ?? '', aux: '', order: 'agg-first', note: '' })

  const [graphLevel, setGraphLevel] = useState('全部')
  const [graphTableId, setGraphTableId] = useState(tables[0]?.tbl ?? '')

  const publishedTables = useMemo(() => {
    const seen = new Set<string>()
    return tables.filter((table) => {
      if (table.st !== '已发布' || !table.tbl || seen.has(table.tbl)) return false
      seen.add(table.tbl)
      return true
    })
  }, [tables])
  const projectable = (object: OntologyObject) => Boolean(object.tbl) && tables.some((table) => table.tbl === object.tbl)

  const filteredObjects = ontology.filter((object) => {
    if (domain !== '全部' && object.dom !== domain) return false
    if (projection === '已投影' && !projectable(object)) return false
    if (projection === '未投影' && projectable(object)) return false
    if (tableFilter !== '全部' && object.tbl !== tableFilter) return false
    return true
  })

  const selectedObject = ontology.find((item) => item.id === objectId) ?? filteredObjects[0] ?? ontology[0]
  const objectRelations = relations.filter((item) => item.a === selectedObject?.id || item.b === selectedObject?.id)
  const pendingRelations = relations.filter((item) => (RELATION_VERIFY[item.kind] ?? '') === '待核验')

  const objectName = (id: string) => ontology.find((item) => item.id === id)?.n ?? id
  const tableOf = (id: string) => tables.find((item) => item.id === id)

  const guard = () => {
    if (!canEdit) {
      showToast('当前账号只有查看权限', 'error')
      return false
    }
    return true
  }

  const openObjectCreate = () => {
    setObjectForm({ name: '', domain: '主体', key: '', tbl: '', evi: '用户提供', note: '' })
    setObjectDialog('create')
  }

  const openObjectEdit = () => {
    if (!selectedObject) return
    setObjectForm({
      name: selectedObject.n,
      domain: selectedObject.dom,
      key: selectedObject.key,
      tbl: selectedObject.tbl,
      evi: selectedObject.evi,
      note: selectedObject.note,
    })
    setObjectDialog('edit')
  }

  const submitObject = () => {
    if (!objectForm.name.trim() || !objectForm.key.trim()) {
      showToast('对象名与稳定键必填', 'error')
      return
    }
    if (objectDialog === 'create') {
      createOntologyObject({
        name: objectForm.name.trim(),
        domain: objectForm.domain,
        key: objectForm.key.trim(),
        tbl: objectForm.tbl,
        evi: objectForm.evi,
      })
      showToast('对象已创建，请补充属性与数据绑定')
    } else if (selectedObject) {
      updateOntologyObject(selectedObject.id, {
        n: objectForm.name.trim(),
        dom: objectForm.domain,
        key: objectForm.key.trim(),
        tbl: objectForm.tbl,
        evi: objectForm.evi,
        note: objectForm.note,
      })
      showToast('对象已更新')
    }
    setObjectDialog(null)
  }

  const submitProp = () => {
    if (!selectedObject) return
    if (!propForm.p.trim() || !propForm.cn.trim()) {
      showToast('属性名与中文名必填', 'error')
      return
    }
    updateOntologyObject(selectedObject.id, {
      props: [...selectedObject.props, {
        p: propForm.p.trim(),
        cn: propForm.cn.trim(),
        t: propForm.t,
        idf: propForm.idf,
        note: propForm.note,
      }],
    })
    setPropForm({ p: '', cn: '', t: '文本', idf: false, note: '' })
    setPropOpen(false)
    showToast('属性已添加')
  }

  const submitRelation = () => {
    if (!selectedObject || !relationForm.b) {
      showToast('请选择目标对象', 'error')
      return
    }
    if (relationForm.b === selectedObject.id) {
      showToast('不能与自身建关系', 'error')
      return
    }
    createRelation({
      a: selectedObject.id,
      b: relationForm.b,
      v: relationForm.v,
      card: relationForm.card,
      kind: relationForm.kind,
      note: relationForm.note || '待补充关联依据',
    })
    setRelationOpen(false)
    showToast('关系已登记，核验通过后才用于关联查询')
  }

  const openMetricCreate = () => {
    setMetricForm({ name: '', tableId: tables[0]?.id ?? '', fn: 'COUNT_DISTINCT', field: '', unit: '台', dims: '' })
    setMetricOpen('create')
  }

  const openMetricEdit = (id: string) => {
    const metric = metrics.find((item) => item.id === id)
    if (!metric) return
    setMetricForm({
      name: metric.n,
      tableId: metric.tableId,
      fn: metric.formula.startsWith('COUNT_DISTINCT') ? 'COUNT_DISTINCT' : metric.formula.startsWith('COUNT') ? 'COUNT' : 'SUM',
      field: metric.formula.replace(/^\w+\(/, '').replace(/\)$/, ''),
      unit: metric.unit,
      dims: metric.dims.join(', '),
    })
    setMetricOpen('edit')
    setEditingId(id)
  }

  const submitMetric = () => {
    if (!metricForm.name.trim()) {
      showToast('指标名称必填', 'error')
      return
    }
    if (metricOpen === 'edit') {
      const target = metrics.find((item) => item.id === editingId)
      if (target) {
        updateMetric(target.id, {
          n: metricForm.name.trim(),
          tableId: metricForm.tableId,
          formula: `${metricForm.fn}(${metricForm.field || '*'})`,
          unit: metricForm.unit,
          dims: metricForm.dims.split(/[,，]/).map((item) => item.trim()).filter(Boolean),
          st: '待试算',
        })
      }
      showToast('指标已更新，需重新试算后发布')
    } else {
      createMetric({
        name: metricForm.name.trim(),
        tableId: metricForm.tableId,
        fn: metricForm.fn,
        field: metricForm.field,
        unit: metricForm.unit,
        dims: metricForm.dims,
      })
      showToast('指标已创建为待试算')
    }
    setMetricOpen(null)
  }

  const runTrial = () => {
    const target = metrics.find((item) => item.st !== '已发布') ?? metrics[0]
    if (!target) return
    showToast(trialMetric(target.id))
  }

  const publishTrials = () => {
    const ready = metrics.filter((item) => item.st !== '已发布' && item.val !== '—')
    if (!ready.length) {
      showToast('没有已试算的指标可发布', 'error')
      return
    }
    ready.forEach((item) => publishMetric(item.id))
    showToast(`已发布 ${ready.length} 个指标`)
  }

  const submitTerm = () => {
    if (!termForm.std.trim() || !termForm.to.trim()) {
      showToast('标准名与口径指向必填', 'error')
      return
    }
    if (termOpen === 'edit') {
      const target = terms.find((item) => item.id === editingId)
      if (target) {
        updateTerm(target.id, {
          std: termForm.std.trim(),
          syn: termForm.syn.split(/[,，]/).map((item) => item.trim()).filter(Boolean),
          alias: termForm.alias.split(/[,，]/).map((item) => item.trim()).filter(Boolean),
          to: termForm.to.trim(),
          st: termForm.st,
        })
      }
      showToast('术语已更新')
    } else {
      createTerm({ std: termForm.std.trim(), syn: termForm.syn, alias: termForm.alias, to: termForm.to.trim() })
      showToast('术语已新增为草稿')
    }
    setTermOpen(null)
  }

  const submitImport = () => {
    const lines = importText.split('\n').map((line) => line.trim()).filter(Boolean)
    if (!lines.length) {
      showToast('请按行粘贴词表', 'error')
      return
    }
    lines.forEach((line) => {
      const [std, syn, alias, to] = line.split(/[,，|]/).map((item) => (item ?? '').trim())
      if (std) createTerm({ std, syn: syn ?? '', alias: alias ?? '', to: to || '待绑定' })
    })
    setImportText('')
    setTermOpen(null)
    showToast(`已导入 ${lines.length} 条术语（草稿态）`)
  }

  const submitCombo = () => {
    if (!comboForm.name.trim() || !comboForm.main) {
      showToast('模型名称与主表必填', 'error')
      return
    }
    if (comboOpen === 'edit') {
      const target = combos.find((item) => item.id === editingId)
      if (target) {
        updateCombo(target.id, {
          n: comboForm.name.trim(),
          main: comboForm.main,
          aux: comboForm.aux ? [comboForm.aux] : [],
          order: comboForm.order,
          note: comboForm.note,
        })
      }
      showToast('查询模型已更新')
    } else {
      createCombo({ name: comboForm.name.trim(), main: comboForm.main, aux: comboForm.aux, order: comboForm.order })
      showToast('查询模型已创建')
    }
    setComboOpen(null)
  }

  const levelFiltered = useMemo(() => {
    const seen = new Set<string>()
    return tables.filter((table) => {
      if (graphLevel !== '全部' && table.cls !== graphLevel) return false
      if (!table.tbl || seen.has(table.tbl)) return false
      seen.add(table.tbl)
      return true
    })
  }, [tables, graphLevel])
  const tableLinks = useMemo(() => deriveTableLinks(levelFiltered, relations, ontology), [levelFiltered, relations, ontology])
  const levelLinks = tableLinks
  const activeTable = levelFiltered.find((table) => table.tbl === graphTableId) ?? levelFiltered[0]
  const counts = useMemo(() => ({
    ontology: ontology.length,
    graph: publishedTables.length,
    metrics: metrics.length,
    terms: terms.length,
    combos: combos.length,
  }), [ontology.length, publishedTables.length, metrics.length, terms.length, combos.length])

  return (
    <div className="content db-content">
      <DataPageHead title="语义与指标" />

      {pendingRelations.length > 0 && (
        <p className="db-hint">
          <Icon name="alert-triangle" size={14} />
          有 {pendingRelations.length} 条关系待完善，暂不用于关联查询。
          <Button type="button" variant="text" className="db-link" onClick={() => { setTab('ontology'); setListMode(true) }}>查看关系</Button>
        </p>
      )}

      <div className="tabs is-segment db-segment" role="tablist" aria-label="语义与指标分区">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            className={`tabs-item${tab === item.key ? ' is-active' : ''}`}
            onClick={() => setTab(item.key)}
          >
            {item.label}<span className="tabs-badge">{counts[item.key as keyof typeof counts]}</span>
          </button>
        ))}
      </div>

      {tab === 'ontology' && (
        <div className="db-semantic">
          <SectionCard title="筛选" className="db-semantic-filter">
            <div className="db-filter-group">
              <span className="db-filter-label">范围</span>
              <span className="db-muted">权限内已发布数据集（{publishedTables.length} 张）· 未投影对象可单独查看</span>
              <span className="db-muted">当前显示 {filteredObjects.length} / {ontology.length} 个对象</span>
            </div>
            <div className="db-filter-group">
              <span className="db-filter-label">分类</span>
              <div className="db-chip-row">
                {DOMAINS.map((item) => (
                  <button key={item} type="button" className={`db-chip${domain === item ? ' is-active' : ''}`} onClick={() => setDomain(item)}>{item}</button>
                ))}
              </div>
            </div>
            <div className="db-filter-group">
              <span className="db-filter-label">数据集</span>
              <div className="db-chip-row">
                <button type="button" className={`db-chip${tableFilter === '全部' ? ' is-active' : ''}`} onClick={() => setTableFilter('全部')}>全部</button>
                {publishedTables.map((table) => (
                  <button key={table.id} type="button" className={`db-chip${tableFilter === table.tbl ? ' is-active' : ''}`} onClick={() => setTableFilter(table.tbl)}>
                    {table.tbl}
                  </button>
                ))}
              </div>
            </div>
            <div className="db-filter-group">
              <span className="db-filter-label">投影</span>
              <div className="db-chip-row">
                {PROJECTIONS.map((item) => (
                  <button key={item} type="button" className={`db-chip${projection === item ? ' is-active' : ''}`} onClick={() => setProjection(item)}>{item}</button>
                ))}
              </div>
            </div>
            <Button
              type="button"
              variant="text" className="db-link"
              onClick={() => { setDomain('全部'); setProjection('全部'); setTableFilter('全部') }}
            >
              清除筛选
            </Button>
          </SectionCard>

          <div className="db-semantic-main">
            <SectionCard
              title="本体关系图"
              extra={
                <div className="db-actions">
                  <div className="tabs is-segment db-mini-segment">
                    <button type="button" className={`tabs-item${listMode ? '' : ' is-active'}`} onClick={() => setListMode(false)}>关系图</button>
                    <button type="button" className={`tabs-item${listMode ? ' is-active' : ''}`} onClick={() => setListMode(true)}>关系清单</button>
                  </div>
                  <span className="db-count">关系 {relations.length} 条</span>
                </div>
              }
            >
              <div className="db-actions db-semantic-toolbar">
                <Button
                  type="button"
                  variant="secondary" size="small"
                  onClick={() => {
                    if (!guard()) return
                    const missing = publishedTables.filter((table) => table.tbl && !ontology.some((object) => object.tbl === table.tbl))
                    if (!missing.length) {
                      showToast('标准表都已登记为对象')
                      return
                    }
                    missing.forEach((table) => createOntologyObject({
                      name: table.n,
                      domain: table.cls === '标准层' ? '主体' : '运输',
                      key: table.key || table.fields[0]?.name || '',
                      tbl: table.tbl,
                      evi: '数据观测',
                    }))
                    showToast(`已按标准数据生成 ${missing.length} 个对象`)
                  }}
                >
                  从标准数据生成
                </Button>
                <Button type="button" variant="secondary" size="small" onClick={() => showToast('评审环境未接入外部语义源，可从标准数据生成')}>从来源导入</Button>
                <Button type="button" variant="primary" size="small" onClick={() => guard() && openObjectCreate()}>
                  <Icon name="plus" size={14} />新建对象
                </Button>
              </div>

              {filteredObjects.length === 0 ? (
                <DataEmpty title="没有匹配的对象" description="是被筛掉的，不代表没有对象；清除筛选后重试。" />
              ) : listMode ? (
                <DataTable
                  columns={[
                    { key: 'a', title: '来源', className: 'ds-table-strong', render: (relation) => objectName(relation.a) },
                    { key: 'v', title: '关系', className: 'ds-table-muted' },
                    { key: 'b', title: '目标', className: 'ds-table-strong', render: (relation) => objectName(relation.b) },
                    {
                      key: 'match',
                      title: '范围',
                      className: 'ds-table-muted',
                      render: (relation) => (relation.match === '全部:全部' ? '同部署域，可核验关联' : '按当前数据绑定'),
                    },
                    {
                      key: 'kind',
                      title: '核验状态',
                      ellipsis: false,
                      render: (relation) => <DataStatusTag status={RELATION_VERIFY[relation.kind] ?? '未固定'} dot={false} />,
                    },
                  ]}
                  rows={relations}
                  rowKey={(relation) => relation.id}
                />
              ) : (
                <>
                  <OntologyGraph
                    objects={filteredObjects}
                    relations={relations}
                    selectedId={selectedObject?.id ?? ''}
                    onSelect={setObjectId}
                  />
                  <ul className="db-relation-list">
                    {relations.map((relation) => (
                      <li key={relation.id}>
                        <strong>{objectName(relation.a)}</strong>
                        <span>{relation.v}</span>
                        <strong>{objectName(relation.b)}</strong>
                        <span className="tag is-light">{relation.card}</span>
                        <span className="db-muted">{RELATION_VERIFY[relation.kind] ?? '未固定'}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <div className="db-use-flow">
                <span className="db-use-title">这套语义怎么用</span>
                <span>用户问「车」</span><span className="db-use-arrow">→</span>
                <span>术语库 车辆</span><span className="db-use-arrow">→</span>
                <span>对象 车辆</span><span className="db-use-arrow">→</span>
                <span>指标 车辆数</span><span className="db-use-arrow">→</span>
                <span>数据 std_vehicle</span>
              </div>
            </SectionCard>
          </div>

          <SectionCard
            title="对象与属性"
            className="db-semantic-side"
            extra={<Button type="button" variant="secondary" size="small" onClick={() => guard() && openObjectEdit()}>编辑对象</Button>}
          >
            {!selectedObject ? (
              <DataEmpty title="尚未选择对象" description="从左侧关系图选一个对象查看属性与数据绑定。" />
            ) : (
              <>
                <div className="db-chip-row db-object-switch">
                  {ontology.map((object) => (
                    <button key={object.id} type="button" className={`db-chip${object.id === selectedObject.id ? ' is-active' : ''}`} onClick={() => setObjectId(object.id)}>
                      {object.n}
                    </button>
                  ))}
                </div>
                <p className="db-muted">
                  稳定键 {selectedObject.key || '—'}　·　主题域 {selectedObject.dom}　·　关系 {objectRelations.length} 条
                </p>
                <p className="db-muted">证据来源 {selectedObject.evi}</p>
                <p className="db-muted">数据绑定 {selectedObject.tbl || '尚未配置当前主记录'}</p>
                <div className="ds-table-wrap db-object-props">
                  <table className="ds-table is-mini">
                    <thead><tr><th>属性</th><th>中文名</th><th>类型</th></tr></thead>
                    <tbody>
                      {selectedObject.props.length === 0 ? (
                        <tr><td colSpan={3} className="ds-table-muted">尚未配置属性</td></tr>
                      ) : selectedObject.props.map((prop) => (
                        <tr key={prop.p}>
                          <td className="ds-table-strong">{prop.p}{prop.idf && <span className="tag is-light is-blue db-prop-key">键</span>}</td>
                          <td>{prop.cn}</td>
                          <td className="ds-table-muted">{prop.t}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="db-actions db-object-actions">
                  <Button type="button" variant="secondary" size="small" onClick={() => guard() && setPropOpen(true)}>添加属性</Button>
                  <Button type="button" variant="secondary" size="small" onClick={() => guard() && setRelationOpen(true)}>从此对象建关系</Button>
                  <Button
                    type="button"
                    variant="secondary" size="small" tone="danger"
                    onClick={() => {
                      if (!guard()) return
                      if (objectRelations.length > 0) {
                        showToast('该对象仍被关系引用，请先删除关系', 'error')
                        return
                      }
                      removeOntologyObject(selectedObject.id)
                      setObjectId(ontology.find((item) => item.id !== selectedObject.id)?.id ?? '')
                      showToast('对象已删除')
                    }}
                  >
                    删除对象
                  </Button>
                </div>
              </>
            )}
          </SectionCard>
        </div>
      )}

      {tab === 'graph' && (
        <SectionCard
          title="标准表关系图"
          extra={<span className="db-count">{levelFiltered.length} 表 / {levelLinks.length} 关联</span>}
        >
          <div className="db-chip-row db-graph-filter">
            {['全部', '标准层', '分析结果', '原始数据集'].map((item) => (
              <button key={item} type="button" className={`db-chip${graphLevel === item ? ' is-active' : ''}`} onClick={() => setGraphLevel(item)}>{item}</button>
            ))}
          </div>
          <p className="db-hint"><Icon name="info-circle" size={14} />表字段关系与本体关系分开维护：本体关系在「语义图谱」，表字段关系按物理外键登记。</p>
          <TableGraph
            tables={levelFiltered}
            links={levelLinks}
            selectedId={activeTable?.tbl ?? ''}
            onSelect={setGraphTableId}
          />
          {activeTable && (
            <div className="db-graph-detail">
              <div className="db-graph-detail-head">
                <div>
                  <strong>{activeTable.n}</strong>
                  <span className="db-muted">{activeTable.tbl} · {activeTable.cls} · 主键 {activeTable.key}</span>
                </div>
                <span className="db-count">{activeTable.fields.length} 字段</span>
              </div>
              <div className="db-graph-detail-body">
                <ul className="db-graph-detail-fields">
                  {activeTable.fields.map((field) => (
                    <li key={field.name}>
                      {field.pk && <span className="db-graph-pk">PK</span>}
                      <span>{field.cn || field.name}</span>
                      <code>{field.name}</code>
                      <small>{field.type}</small>
                    </li>
                  ))}
                </ul>
                <ul className="db-graph-detail-links">
                  {tableLinks.filter((link) => link.from === activeTable.tbl || link.to === activeTable.tbl).length === 0 && (
                    <li className="db-muted">该表暂无登记的表字段关联。</li>
                  )}
                  {tableLinks
                    .filter((link) => link.from === activeTable.tbl || link.to === activeTable.tbl)
                    .map((link) => (
                      <li key={link.id}>
                        <span className={`tag is-light${link.status === '已核验' ? ' is-blue' : ''}`}>{link.status}</span>
                        <span>{link.detail}</span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          )}
        </SectionCard>
      )}

      {tab === 'metrics' && (
        <SectionCard
          title="指标库"
          extra={<span className="db-count">共 {metrics.length} 条</span>}
        >
          <DataToolbar>
            <Button type="button" variant="tertiary" onClick={runTrial}>试算</Button>
            <Button type="button" variant="tertiary" onClick={() => guard() && publishTrials()}>发布已试算指标</Button>
            <span className="db-toolbar-end" />
            <Button type="button" variant="primary" onClick={() => guard() && openMetricCreate()}>
              <Icon name="plus" size={14} />新建指标
            </Button>
          </DataToolbar>
          {metrics.some((item) => item.st === '待试算') && (
            <p className="db-hint"><Icon name="info-circle" size={14} />待试算指标未验证前不对外提供数值，避免用 0 掩盖口径问题。</p>
          )}
          <div className="ds-table-wrap db-block-gap">
            <table className="ds-table is-mini">
              <thead>
                <tr>
                  <th>指标</th><th>粒度</th><th>计算口径</th><th>可切分维度</th><th className="is-center">单位</th>
                  <th className="is-right">当前值</th><th className="is-center">版本</th><th className="is-center">状态</th>
                  <th className="is-fixed-right is-center">操作</th>
                </tr>
              </thead>
              <tbody>
                {metrics.map((metric) => (
                  <tr key={metric.id}>
                    <td>
                      <span className="ds-table-strong">{metric.n}</span>
                      <span className="db-id-sub">{metric.id}</span>
                    </td>
                    <td className="ds-table-muted">{metric.gran}</td>
                    <td className="ds-table-muted">{metric.formula}</td>
                    <td className="ds-table-muted">{metric.dims.length ? metric.dims.join(' · ') : '无（全局指标）'}</td>
                    <td className="is-center ds-table-muted">{metric.unit}</td>
                    <td className="is-right ds-table-num">{metric.st === '待试算' ? '—' : metric.val}</td>
                    <td className="is-center ds-table-muted">{metric.ver}</td>
                    <td className="is-center"><DataStatusTag status={metric.st} /></td>
                    <td className="is-fixed-right is-center db-table-ops">
                      <Button
                        type="button"
                        variant="text" className="db-link"
                        onClick={() => {
                          if (!guard()) return
                          showToast(trialMetric(metric.id))
                        }}
                      >
                        试算
                      </Button>
                      {metric.st === '待发布' && (
                        <Button
                          type="button"
                          variant="text" className="db-link"
                          onClick={() => {
                            if (!guard()) return
                            publishMetric(metric.id)
                            showToast('指标已发布')
                          }}
                        >
                          发布
                        </Button>
                      )}
                      <Button type="button" variant="text" className="db-link" onClick={() => guard() && openMetricEdit(metric.id)}>编辑</Button>
                      <Button
                        type="button"
                        variant="text" tone="danger" className="db-link"
                        onClick={() => {
                          if (!guard()) return
                          removeMetric(metric.id)
                          showToast('指标已删除')
                        }}
                      >
                        删除
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {tab === 'terms' && (
        <SectionCard title="术语库" extra={<span className="db-count">共 {terms.length} 条</span>}>
          <DataToolbar>
            <Button type="button" variant="tertiary" onClick={() => { setImportText(''); setTermOpen('import') }}>导入词表</Button>
            <span className="db-toolbar-end" />
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                if (!guard()) return
                setTermForm({ std: '', syn: '', alias: '', to: '', st: '草稿' })
                setTermOpen('create')
              }}
            >
              <Icon name="plus" size={14} />新增术语
            </Button>
          </DataToolbar>
          <div className="ds-table-wrap db-block-gap">
            <table className="ds-table is-mini">
              <thead>
                <tr>
                  <th>标准名</th><th>同义词（业务口语）</th><th>字段别名（英文）</th><th>口径指向</th>
                  <th className="is-center">状态</th><th className="is-fixed-right is-center">操作</th>
                </tr>
              </thead>
              <tbody>
                {terms.map((term) => (
                  <tr key={term.id}>
                    <td className="ds-table-strong">{term.std}</td>
                    <td className="ds-table-muted">{term.syn.join(' · ') || '—'}</td>
                    <td className="ds-table-muted">{term.alias.join(' · ') || '—'}</td>
                    <td className="ds-table-muted">{term.to}</td>
                    <td className="is-center"><DataStatusTag status={term.st} /></td>
                    <td className="is-fixed-right is-center db-table-ops">
                      <Button
                        type="button"
                        variant="text" className="db-link"
                        onClick={() => {
                          if (!guard()) return
                          setEditingId(term.id)
                          setTermForm({ std: term.std, syn: term.syn.join('，'), alias: term.alias.join('，'), to: term.to, st: term.st })
                          setTermOpen('edit')
                        }}
                      >
                        编辑
                      </Button>
                      <Button
                        type="button"
                        variant="text" tone="danger" className="db-link"
                        onClick={() => {
                          if (!guard()) return
                          removeTerm(term.id)
                          showToast('术语已删除')
                        }}
                      >
                        删除
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {tab === 'combos' && (
        <SectionCard title="多表查询模型" extra={<span className="db-count">共 {combos.length} 条</span>}>
          <DataToolbar>
            <span className="db-muted">如：车辆主表关联已汇总的培训、隐患数量，供查询和指标使用。</span>
            <span className="db-toolbar-end" />
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                if (!guard()) return
                setComboForm({ name: '', main: datasets[0]?.id ?? '', aux: '', order: 'agg-first', note: '' })
                setComboOpen('create')
              }}
            >
              <Icon name="plus" size={14} />新建查询模型
            </Button>
          </DataToolbar>
          <div className="ds-table-wrap db-block-gap">
            <table className="ds-table is-mini">
              <thead>
                <tr>
                  <th>模型</th><th>主表</th><th className="is-center">辅助表数</th><th>关联顺序</th><th className="is-center">引用数</th>
                  <th className="is-center">状态</th>
                  <th className="is-fixed-right is-center">操作</th>
                </tr>
              </thead>
              <tbody>
                {combos.map((combo) => {
                  const main = datasets.find((item) => item.id === combo.main)
                  const ready = Boolean(main)
                  return (
                    <tr key={combo.id}>
                      <td className="ds-table-strong">{combo.n}</td>
                      <td className="ds-table-muted">{main ? main.n : '待配置'}</td>
                      <td className="is-center ds-table-num">{combo.aux.length}</td>
                      <td className="ds-table-muted">{combo.order === 'join-first' ? '先关联后汇总' : '先汇总后关联'}</td>
                      <td className="is-center ds-table-num">{combo.refs}</td>
                      <td className="is-center"><DataStatusTag status={ready ? (combo.aux.length ? '已发布' : '待试算') : '待配置'} /></td>
                      <td className="is-fixed-right is-center db-table-ops">
                        <Button
                          type="button"
                          variant="text" className="db-link"
                          onClick={() => {
                            setEditingId(combo.id)
                            setComboForm({
                              name: combo.n,
                              main: combo.main,
                              aux: combo.aux[0] ?? '',
                              order: combo.order === 'join-first' ? 'join-first' : 'agg-first',
                              note: combo.note,
                            })
                            setComboOpen('edit')
                          }}
                        >
                          编辑
                        </Button>
                        <Button
                          type="button"
                          variant="text" className="db-link"
                          onClick={() => {
                            if (!guard()) return
                            createCombo({ name: `${combo.n} 副本`, main: combo.main, aux: combo.aux[0] ?? '', order: combo.order })
                            showToast('已复制查询模型')
                          }}
                        >
                          复制
                        </Button>
                        <Button
                          type="button"
                          variant="text" tone="danger" className="db-link"
                          onClick={() => {
                            if (!guard()) return
                            removeCombo(combo.id)
                            showToast('查询模型已删除')
                          }}
                        >
                          删除
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="db-hint"><Icon name="info-circle" size={14} />辅助表先按关联键汇总再左连接主表；无匹配保持为空，不补 0。</p>
        </SectionCard>
      )}

      <Modal
        open={objectDialog !== null}
        title={objectDialog === 'create' ? '新建对象' : '编辑对象'}
        onClose={() => setObjectDialog(null)}
        width="lg"
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setObjectDialog(null)}>取消</Button>
          <Button type="button" variant="primary" onClick={submitObject}>确定</Button>
        </>}
      >
        <div className="db-form-grid">
          <Labelled label="对象名" required>
            <input className="inp" value={objectForm.name} onChange={(event) => setObjectForm({ ...objectForm, name: event.target.value })} placeholder="如 维修记录" />
          </Labelled>
          <Labelled label="主题域" required>
            <Select
              value={objectForm.domain}
              options={['主体', '车辆', '资质', '安全', '运输'].map((item) => ({ label: item, value: item }))}
              onChange={(value) => setObjectForm({ ...objectForm, domain: String(value) })}
            />
          </Labelled>
          <Labelled label="稳定键" required>
            <input className="inp" value={objectForm.key} onChange={(event) => setObjectForm({ ...objectForm, key: event.target.value })} placeholder="如 repair_id" />
          </Labelled>
          <Labelled label="数据绑定（标准表）">
            <Select
              value={objectForm.tbl}
              options={[{ label: '不绑定（未投影）', value: '' }, ...tables.map((table) => ({ label: `${table.n}（${table.tbl}）`, value: table.tbl }))]}
              onChange={(value) => setObjectForm({ ...objectForm, tbl: String(value) })}
            />
          </Labelled>
          <Labelled label="证据来源">
            <Select
              value={objectForm.evi}
              options={['用户提供', '数据观测', '模型推断', '责任人确认'].map((item) => ({ label: item, value: item }))}
              onChange={(value) => setObjectForm({ ...objectForm, evi: String(value) })}
            />
          </Labelled>
          <Labelled label="说明" span>
            <textarea className="inp db-textarea" rows={3} value={objectForm.note} onChange={(event) => setObjectForm({ ...objectForm, note: event.target.value })} />
          </Labelled>
        </div>
      </Modal>

      <Modal
        open={propOpen}
        title="添加属性"
        onClose={() => setPropOpen(false)}
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setPropOpen(false)}>取消</Button>
          <Button type="button" variant="primary" onClick={submitProp}>确定</Button>
        </>}
      >
        <div className="db-form-grid">
          <Labelled label="属性名" required>
            <input className="inp" value={propForm.p} onChange={(event) => setPropForm({ ...propForm, p: event.target.value })} placeholder="如 repair_date" />
          </Labelled>
          <Labelled label="中文名" required>
            <input className="inp" value={propForm.cn} onChange={(event) => setPropForm({ ...propForm, cn: event.target.value })} />
          </Labelled>
          <Labelled label="类型">
            <Select
              value={propForm.t}
              options={['标识符', '文本', '枚举', '数值', '日期', '引用'].map((item) => ({ label: item, value: item }))}
              onChange={(value) => setPropForm({ ...propForm, t: String(value) })}
            />
          </Labelled>
          <Labelled label="是否标识符">
            <Select
              value={propForm.idf ? '是' : '否'}
              options={[{ label: '否', value: '否' }, { label: '是', value: '是' }]}
              onChange={(value) => setPropForm({ ...propForm, idf: String(value) === '是' })}
            />
          </Labelled>
          <Labelled label="备注" span>
            <input className="inp" value={propForm.note} onChange={(event) => setPropForm({ ...propForm, note: event.target.value })} />
          </Labelled>
        </div>
      </Modal>

      <Modal
        open={relationOpen}
        title="从此对象建关系"
        onClose={() => setRelationOpen(false)}
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setRelationOpen(false)}>取消</Button>
          <Button type="button" variant="primary" onClick={submitRelation}>确定</Button>
        </>}
      >
        <div className="db-form-grid">
          <Labelled label="来源对象">
            <input className="inp" value={selectedObject?.n ?? ''} readOnly />
          </Labelled>
          <Labelled label="目标对象" required>
            <Select
              value={relationForm.b}
              options={ontology.filter((item) => item.id !== selectedObject?.id).map((item) => ({ label: item.n, value: item.id }))}
              onChange={(value) => setRelationForm({ ...relationForm, b: String(value) })}
            />
          </Labelled>
          <Labelled label="关系词" required>
            <Select
              value={relationForm.v}
              options={['属于', '任职于', '持有', '涉及', '管辖', '组成'].map((item) => ({ label: item, value: item }))}
              onChange={(value) => setRelationForm({ ...relationForm, v: String(value) })}
            />
          </Labelled>
          <Labelled label="基数">
            <Select
              value={relationForm.card}
              options={['N:1', '1:N', 'N:M'].map((item) => ({ label: item, value: item }))}
              onChange={(value) => setRelationForm({ ...relationForm, card: String(value) })}
            />
          </Labelled>
          <Labelled label="关联依据" required>
            <Select
              value={relationForm.kind}
              options={[
                { label: '字段等值关联', value: 'eq' },
                { label: '弱匹配（无外键）', value: 'weak' },
                { label: '管辖（组织层级）', value: 'gov' },
              ]}
              onChange={(value) => setRelationForm({ ...relationForm, kind: String(value) })}
            />
          </Labelled>
          <Labelled label="口径说明" span>
            <textarea className="inp db-textarea" rows={3} value={relationForm.note} onChange={(event) => setRelationForm({ ...relationForm, note: event.target.value })} placeholder="如 按 owner_enterprise 等值关联" />
          </Labelled>
        </div>
      </Modal>

      <Modal
        open={metricOpen !== null}
        title={metricOpen === 'edit' ? '编辑指标' : '新建聚合指标'}
        onClose={() => setMetricOpen(null)}
        width="lg"
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setMetricOpen(null)}>取消</Button>
          <Button type="button" variant="primary" onClick={submitMetric}>确定</Button>
        </>}
      >
        <div className="db-form-grid">
          <Labelled label="指标名称" required>
            <input className="inp" value={metricForm.name} onChange={(event) => setMetricForm({ ...metricForm, name: event.target.value })} />
          </Labelled>
          <Labelled label="来源表" required>
            <Select
              value={metricForm.tableId}
              options={tables.map((table) => ({ label: table.n, value: table.id }))}
              onChange={(value) => setMetricForm({ ...metricForm, tableId: String(value) })}
            />
          </Labelled>
          <Labelled label="统计方式" required>
            <Select
              value={metricForm.fn}
              options={METRIC_FNS}
              onChange={(value) => setMetricForm({ ...metricForm, fn: String(value) })}
            />
          </Labelled>
          <Labelled label="统计字段">
            <Select
              value={metricForm.field}
              options={[
                { label: '记录行数（仅计数）', value: '' },
                ...(tableOf(metricForm.tableId)?.fields ?? []).map((field) => ({ label: `${field.cn}（${field.name}）`, value: field.name })),
              ]}
              onChange={(value) => setMetricForm({ ...metricForm, field: String(value) })}
            />
          </Labelled>
          <Labelled label="单位" required>
            <Select value={metricForm.unit} options={METRIC_UNITS} onChange={(value) => setMetricForm({ ...metricForm, unit: String(value) })} />
          </Labelled>
          <Labelled label="分析维度（逗号分隔，选填）">
            <input className="inp" value={metricForm.dims} onChange={(event) => setMetricForm({ ...metricForm, dims: event.target.value })} placeholder="企业，车辆类型" />
          </Labelled>
        </div>
        <p className="db-hint"><Icon name="info-circle" size={14} />保存后为待试算；试算通过并发布后才能被数据开放服务与 Agent 引用。</p>
      </Modal>

      <Modal
        open={termOpen !== null}
        title={termOpen === 'create' ? '新增术语' : termOpen === 'edit' ? '编辑术语' : '导入词表'}
        onClose={() => setTermOpen(null)}
        width="lg"
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setTermOpen(null)}>取消</Button>
          <Button type="button" variant="primary" onClick={termOpen === 'import' ? submitImport : submitTerm}>确定</Button>
        </>}
      >
        {termOpen === 'import' ? (
          <>
            <p className="db-hint"><Icon name="info-circle" size={14} />每行一条：标准名, 同义词（逗号分隔）, 英文别名, 口径指向。导入后为草稿态。</p>
            <label className="inp db-textarea-wrap">
              <textarea
                className="inp db-textarea"
                rows={8}
                value={importText}
                onChange={(event) => setImportText(event.target.value)}
                placeholder={'维修记录,维修单,repair,本体 · 维修对象'}
              />
            </label>
          </>
        ) : (
          <div className="db-form-grid">
            <Labelled label="标准名" required>
              <input className="inp" value={termForm.std} onChange={(event) => setTermForm({ ...termForm, std: event.target.value })} />
            </Labelled>
            <Labelled label="口径指向" required>
              <Select
                value={termForm.to}
                options={[
                  ...ontology.map((object) => ({ label: `对象 · ${object.n}`, value: `对象 · ${object.n}` })),
                  ...metrics.map((metric) => ({ label: `指标 · ${metric.n}`, value: `指标 · ${metric.n}` })),
                ]}
                onChange={(value) => setTermForm({ ...termForm, to: String(value) })}
              />
            </Labelled>
            <Labelled label="同义词（逗号分隔）">
              <input className="inp" value={termForm.syn} onChange={(event) => setTermForm({ ...termForm, syn: event.target.value })} />
            </Labelled>
            <Labelled label="英文别名（逗号分隔）">
              <input className="inp" value={termForm.alias} onChange={(event) => setTermForm({ ...termForm, alias: event.target.value })} />
            </Labelled>
            {termOpen === 'edit' && (
              <Labelled label="状态">
                <Select
                  value={termForm.st}
                  options={[{ label: '草稿', value: '草稿' }, { label: '已发布', value: '已发布' }]}
                  onChange={(value) => setTermForm({ ...termForm, st: String(value) })}
                />
              </Labelled>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={comboOpen !== null}
        title={comboOpen === 'edit' ? '编辑多表查询模型' : '新建多表查询模型'}
        onClose={() => setComboOpen(null)}
        width="lg"
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setComboOpen(null)}>取消</Button>
          <Button type="button" variant="primary" onClick={submitCombo}>确定</Button>
        </>}
      >
        <div className="db-form-grid">
          <Labelled label="模型名称" required>
            <input className="inp" value={comboForm.name} onChange={(event) => setComboForm({ ...comboForm, name: event.target.value })} />
          </Labelled>
          <Labelled label="主表" required>
            <Select
              value={comboForm.main}
              options={datasets.map((dataset) => ({ label: dataset.n, value: dataset.id }))}
              onChange={(value) => setComboForm({ ...comboForm, main: String(value) })}
            />
          </Labelled>
          <Labelled label="辅助表">
            <Select
              value={comboForm.aux}
              options={[{ label: '不添加辅助表', value: '' }, ...datasets.filter((dataset) => dataset.id !== comboForm.main).map((dataset) => ({ label: dataset.n, value: dataset.id }))]}
              onChange={(value) => setComboForm({ ...comboForm, aux: String(value) })}
            />
          </Labelled>
          <Labelled label="关联顺序">
            <Select
              value={comboForm.order}
              options={[
                { label: '先汇总后关联（推荐）', value: 'agg-first' },
                { label: '先关联后汇总', value: 'join-first' },
              ]}
              onChange={(value) => setComboForm({ ...comboForm, order: String(value) })}
            />
          </Labelled>
          <Labelled label="说明" span>
            <textarea className="inp db-textarea" rows={3} value={comboForm.note} onChange={(event) => setComboForm({ ...comboForm, note: event.target.value })} placeholder="主表为行基准；辅助表先汇总再左连接，无匹配保留为空。" />
          </Labelled>
        </div>
        <div className="db-read-grid db-block-gap">
          <ReadField label="连接顺序">{comboForm.aux ? (comboForm.order === 'join-first' ? '先按关联键连接，再对辅助表明细汇总' : '辅助表先聚合，再左连接主表') : '仅主表'}</ReadField>
          <ReadField label="空值策略">无匹配保留为空，不补 0</ReadField>
        </div>
      </Modal>
    </div>
  )
}
