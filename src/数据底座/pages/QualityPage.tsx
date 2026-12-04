import { useMemo, useState } from 'react'
import { Button, Empty } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import Icon from '../../icons'
import { useDataBase } from '../context'
import { formatMoment } from '../data'
import { QUALITY_DIMS } from '../seedBatch3'
import type { QualityRule } from '../types'
import {
  DataEmpty,
  DataPageHead,
  DataStatusTag,
  DataTable,
  Dialog,
  Labelled,
  Modal,
  ReadField,
  SectionCard,
} from '../ui'

const DIM_OPTIONS = QUALITY_DIMS.map((item) => ({ label: item, value: item }))

const EMPTY_RULE = { tableId: '', field: '', rule: '', dim: '完整性', weight: 10, deduct: 0 }

export default function QualityPage() {
  const {
    datasets,
    tables,
    qualityRules,
    qualityResults,
    qualityThreshold,
    qualityHistory,
    canEdit,
    createQualityRule,
    updateQualityRule,
    removeQualityRule,
    evaluateQuality,
    setQualityThreshold,
  } = useDataBase()
  const { showToast } = useToast()

  const [selectedDatasetId, setSelectedDatasetId] = useState(datasets[0]?.id ?? '')
  const [selectedTableId, setSelectedTableId] = useState('')
  const [ruleOpen, setRuleOpen] = useState<null | 'create' | 'edit'>(null)
  const [ruleForm, setRuleForm] = useState(EMPTY_RULE)
  const [thresholdOpen, setThresholdOpen] = useState(false)
  const [thresholdForm, setThresholdForm] = useState(qualityThreshold)
  const [historyOpen, setHistoryOpen] = useState(false)

  const selectedDataset = datasets.find((item) => item.id === selectedDatasetId) ?? datasets[0]
  const datasetTables = tables.filter((item) => item.ds === selectedDataset?.id)
  const activeTable = datasetTables.find((item) => item.id === selectedTableId) ?? datasetTables[0] ?? null
  const activeRules = activeTable ? qualityRules.filter((item) => item.tableId === activeTable.tbl) : []
  const activeResult = activeTable ? qualityResults[activeTable.tbl] : undefined

  const evaluatedTables = tables.filter((item) => qualityResults[item.tbl])
  const averageScore = evaluatedTables.length
    ? Number((evaluatedTables.reduce((acc, item) => acc + qualityResults[item.tbl].score, 0) / evaluatedTables.length).toFixed(1))
    : null
  const passRate = averageScore === null
    ? null
    : Number(((evaluatedTables.filter((item) => qualityResults[item.tbl].score >= qualityThreshold.green).length / evaluatedTables.length) * 100).toFixed(0))
  const ruleCoverage = tables.length
    ? Number(((tables.filter((item) => qualityRules.some((rule) => rule.tableId === item.tbl)).length / tables.length) * 100).toFixed(0))
    : 0

  const dimRows = useMemo(() => QUALITY_DIMS.map((name) => {
    if (activeResult) {
      const row = activeResult.dims.find((item) => item.name === name)
      return {
        name,
        score: row?.score ?? null,
        rules: row?.rules ?? 0,
        evaluated: row?.evaluated ?? 0,
        coverage: row?.coverage ?? '不适用',
        deduct: row?.deduct ?? 0,
        weight: row?.weight ?? 0,
      }
    }
    const inDim = activeRules.filter((item) => item.dim === name)
    return {
      name,
      score: null,
      rules: inDim.length,
      evaluated: 0,
      coverage: inDim.length ? '待评估' : '不适用',
      deduct: 0,
      weight: inDim.reduce((acc, item) => acc + item.weight, 0),
    }
  }), [activeResult, activeRules])

  const guard = () => {
    if (!canEdit) {
      showToast('当前账号只有查看权限', 'error')
      return false
    }
    return true
  }

  const runEvaluation = (tableIds: string[]) => {
    if (!guard()) return
    const result = evaluateQuality(tableIds)
    if (result.evaluated === 0) {
      showToast('所选范围没有可用规则，先新增规则再检测', 'error')
      return
    }
    showToast(`已检测 ${result.evaluated} 张表${result.average === null ? '' : `，平均得分 ${result.average}`}`)
  }

  const openRuleCreate = () => {
    if (!activeTable) {
      showToast('先在左侧选择数据集', 'error')
      return
    }
    setRuleForm({ ...EMPTY_RULE, tableId: activeTable.tbl })
    setRuleOpen('create')
  }

  const submitRule = () => {
    if (!ruleForm.field.trim() || !ruleForm.rule.trim()) {
      showToast('字段与规则必填', 'error')
      return
    }
    if (ruleOpen === 'edit') {
      const target = activeRules.find((item) => item.id === ruleForm.tableId)
      if (target) {
        updateQualityRule(target.id, {
          field: ruleForm.field.trim(),
          rule: ruleForm.rule.trim(),
          dim: ruleForm.dim,
          weight: ruleForm.weight,
          deduct: ruleForm.deduct,
        })
      }
      showToast('规则已更新，重新检测后生效')
    } else {
      createQualityRule({
        tableId: ruleForm.tableId,
        field: ruleForm.field.trim(),
        rule: ruleForm.rule.trim(),
        dim: ruleForm.dim,
        weight: ruleForm.weight,
        deduct: ruleForm.deduct,
      })
      showToast('规则已新增，重新检测后生效')
    }
    setRuleOpen(null)
  }

  const ruleStatus = (rule: QualityRule) => {
    if (rule.hit.includes('未执行')) return '待执行'
    if (!activeResult) return '待执行'
    return rule.deduct > 0 ? '扣分' : '通过'
  }

  return (
    <div className="content db-content">
      <DataPageHead
        title="数据质量"
        description={`数据集 ${datasets.length} 个 · 成员表 ${tables.length} 张 · 规则 ${qualityRules.length} 条`}
      />

      <div className="db-quality">
        <SectionCard title="打分配置" className="db-quality-rail">
          <div className="db-quality-datasets">
            {datasets.map((dataset) => {
              const members = tables.filter((item) => item.ds === dataset.id)
              const evaluated = members.filter((item) => qualityResults[item.tbl]).length
              const scores = members.map((item) => qualityResults[item.tbl]?.score).filter((score): score is number => typeof score === 'number')
              const score = scores.length ? Math.round(scores.reduce((acc, item) => acc + item, 0) / scores.length) : null
              return (
                <button
                  key={dataset.id}
                  type="button"
                  className={`db-quality-dataset${dataset.id === selectedDataset?.id ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedDatasetId(dataset.id)
                    setSelectedTableId('')
                  }}
                >
                  <span className="db-quality-dataset-name">{dataset.n}</span>
                  <span className={`db-quality-score${score === null ? ' is-empty' : ''}`}>
                    {score === null ? '—未评估' : score}
                  </span>
                  <span className="db-quality-dataset-meta">已评估 {evaluated} / {members.length} 张表</span>
                </button>
              )
            })}
          </div>
        </SectionCard>

        <div className="db-quality-main">
          <SectionCard
            title="数据质量总览"
            extra={
              <div className="db-actions">
                <Button type="button" variant="primary" size="small" onClick={() => runEvaluation(tables.map((item) => item.tbl))}>重新检测</Button>
                <Button type="button" variant="secondary" size="small" onClick={() => { setThresholdForm(qualityThreshold); setThresholdOpen(true) }}>配置达标线</Button>
                <Button type="button" variant="secondary" size="small" onClick={() => setHistoryOpen(true)}>检测历史</Button>
              </div>
            }
          >
            <div className="db-quality-kpi">
              <div>
                <span className="db-quality-kpi-label">当前评分</span>
                <strong>{averageScore === null ? '未评估' : averageScore}</strong>
                <small>{evaluatedTables.length} 张已评估表的等权平均</small>
              </div>
              <div>
                <span className="db-quality-kpi-label">达标率</span>
                <strong>{passRate === null ? '不适用' : `${passRate}%`}</strong>
                <small>达标线 ≥ {qualityThreshold.green} 分</small>
              </div>
              <div>
                <span className="db-quality-kpi-label">规则覆盖率</span>
                <strong>{ruleCoverage}%</strong>
                <small>{tables.filter((item) => qualityRules.some((rule) => rule.tableId === item.tbl)).length} / {tables.length} 张表已配置规则</small>
              </div>
            </div>
            <p className="db-hint">
              <Icon name="info-circle" size={14} />
              仅检测已有发布定义或待核验数据；未评估与不适用单列，不用 0 掩盖。
            </p>

            <div className="db-quality-members">
              <span className="db-section-title">数据集与成员表</span>
              <div className="db-quality-member-grid">
                {datasetTables.length === 0 ? (
                  <span className="db-muted">该数据集暂无成员表</span>
                ) : datasetTables.map((table) => {
                  const result = qualityResults[table.tbl]
                  const rules = qualityRules.filter((item) => item.tableId === table.tbl)
                  return (
                    <button
                      key={table.id}
                      type="button"
                      className={`db-quality-member${table.id === activeTable?.id ? ' is-active' : ''}`}
                      onClick={() => setSelectedTableId(table.id)}
                    >
                      <span className="db-quality-member-name">{table.n}</span>
                      <span className={`db-quality-score${result ? '' : ' is-empty'}`}>{result ? result.score : '未评估'}</span>
                      <span className="db-quality-dataset-meta">
                        {result ? `已评估 · 规则 ${rules.length}` : `未评估 · 规则 ${rules.length}`}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </SectionCard>

          {!activeTable ? (
            <SectionCard title="成员表明细">
              <DataEmpty title="尚未选择成员表" description="从上方成员表选一张表查看规则、维度分与隔离明细。" />
            </SectionCard>
          ) : (
            <SectionCard
              title={`${activeTable.n} · ${activeResult ? activeResult.score + ' 分' : '未评估'}`}
              description={`${activeTable.gran} · ${activeTable.tbl}`}
              extra={
                <div className="db-actions">
                  <Button type="button" variant="primary" size="small" onClick={() => runEvaluation([activeTable.tbl])}>检测此表</Button>
                  <Button type="button" variant="secondary" size="small" onClick={openRuleCreate}>
                    <Icon name="plus" size={14} />新增规则
                  </Button>
                </div>
              }
            >
              <div className="db-read-grid db-quality-facts">
                <ReadField label="检测水位">{activeResult ? formatMoment(activeResult.watermark) : '未形成'}</ReadField>
                <ReadField label="规则评估覆盖率">{activeResult ? `${activeResult.coverage}%` : '不适用'}</ReadField>
                <ReadField label="批次">{activeResult?.batch ?? '—'}</ReadField>
                <ReadField label="评价时间">{activeResult ? formatMoment(activeResult.evaluatedAt) : '未评估'}</ReadField>
                <ReadField label="隔离明细">{activeResult ? `${activeResult.isolated} 条待处置` : '—'}</ReadField>
                <ReadField label="已处置">{activeResult ? activeResult.decided : '—'}</ReadField>
              </div>

              <div className="db-block-gap">
                <DataTable
                  columns={[
                    { key: 'rule', title: '规则', className: 'ds-table-strong' },
                    { key: 'field', title: '字段', className: 'ds-table-muted', render: (rule) => rule.field || '—' },
                    { key: 'dim', title: '维度', className: 'ds-table-muted' },
                    { key: 'hit', title: '违反 / 检测', className: 'ds-table-muted', render: (rule) => (activeResult ? rule.hit : '待执行') },
                    { key: 'deduct', title: '扣分 / 上限', align: 'right', maxWidth: 130, render: (rule) => `${rule.deduct} / ${rule.weight}` },
                    { key: 'status', title: '状态', ellipsis: false, render: (rule) => <DataStatusTag status={ruleStatus(rule)} dot={false} /> },
                    {
                      key: 'ops',
                      title: '操作',
                      width: 140,
                      ellipsis: false,
                      render: (rule) => (
                        <div className="ds-table-actions db-cell-actions">
                          <Button
                            type="button"
                            variant="text" className="db-link"
                            onClick={() => {
                              if (!guard()) return
                              setRuleForm({
                                tableId: rule.id,
                                field: rule.field,
                                rule: rule.rule,
                                dim: rule.dim,
                                weight: rule.weight,
                                deduct: rule.deduct,
                              })
                              setRuleOpen('edit')
                            }}
                          >
                            编辑
                          </Button>
                          <Button
                            type="button"
                            variant="text" tone="danger" className="db-link"
                            onClick={() => {
                              if (!guard()) return
                              removeQualityRule(rule.id)
                              showToast('规则已删除')
                            }}
                          >
                            删除
                          </Button>
                        </div>
                      ),
                    },
                  ]}
                  empty={
                    <Empty
                      size="sm"
                      title="该表尚未配置规则"
                      description="先「新增规则」再检测，规则命中后才能给出质量分。"
                    />
                  }
                  rows={activeRules}
                  rowKey={(rule) => rule.id}
                  stickyLast
                />
              </div>

              <div className="ds-table-wrap db-block-gap">
                <table className="ds-table is-mini">
                  <thead>
                    <tr>
                      <th>维度</th><th className="is-right">分值</th><th className="is-right">适用规则</th>
                      <th className="is-right">已评估</th><th className="is-right">覆盖率</th><th className="is-right">实际扣分 / 权重</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dimRows.map((row) => (
                      <tr key={row.name}>
                        <td className="ds-table-strong">{row.name}</td>
                        <td className="is-right ds-table-num">{row.score === null ? '未评估' : row.score}</td>
                        <td className="is-right ds-table-num">{row.rules}</td>
                        <td className="is-right ds-table-num">{row.evaluated}</td>
                        <td className="is-right ds-table-muted">{row.coverage}</td>
                        <td className="is-right ds-table-num">{row.deduct.toFixed(2)} / {row.weight.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="db-hint db-block-gap">
                <Icon name="alert-triangle" size={14} />
                约束检测不能代替外部权威核验真实性；隔离明细为检测口径内的可疑行，处置后需重新校验。
              </p>
            </SectionCard>
          )}
        </div>
      </div>

      <Modal
        open={ruleOpen !== null}
        title={ruleOpen === 'edit' ? '编辑规则' : '新增规则'}
        onClose={() => setRuleOpen(null)}
        width="md"
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setRuleOpen(null)}>取消</Button>
          <Button type="button" variant="primary" onClick={submitRule}>确定</Button>
        </>}
      >
        <div className="db-form-grid">
          <Labelled label="字段">
            <input className="inp" value={ruleForm.field} onChange={(event) => setRuleForm({ ...ruleForm, field: event.target.value })} placeholder="如 plate；表级规则填 —" />
          </Labelled>
          <Labelled label="维度" required>
            <Select value={ruleForm.dim} options={DIM_OPTIONS} onChange={(value) => setRuleForm({ ...ruleForm, dim: String(value) })} />
          </Labelled>
          <Labelled label="规则" required span>
            <input className="inp" value={ruleForm.rule} onChange={(event) => setRuleForm({ ...ruleForm, rule: event.target.value })} placeholder="如 空值率 ≤ 2%" />
          </Labelled>
          <Labelled label="权重">
            <input className="inp" type="number" value={ruleForm.weight} onChange={(event) => setRuleForm({ ...ruleForm, weight: Number(event.target.value) })} />
          </Labelled>
          <Labelled label="检出后扣分">
            <input className="inp" type="number" value={ruleForm.deduct} onChange={(event) => setRuleForm({ ...ruleForm, deduct: Number(event.target.value) })} />
          </Labelled>
        </div>
        <p className="db-hint"><Icon name="info-circle" size={14} />表得分 = 100 − 各规则扣分之和；未标注角色的字段不得发布，规则先保存再检测。</p>
      </Modal>

      <Modal
        open={thresholdOpen}
        title="配置达标线"
        onClose={() => setThresholdOpen(false)}
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setThresholdOpen(false)}>取消</Button>
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              if (!guard()) return
              setQualityThreshold(thresholdForm)
              setThresholdOpen(false)
              showToast(`达标线已更新：绿 ≥ ${thresholdForm.green}，黄 ≥ ${thresholdForm.yellow}`)
            }}
          >
            确定
          </Button>
        </>}
      >
        <div className="db-form-grid">
          <Labelled label="绿色达标线（分）" required>
            <input className="inp" type="number" value={thresholdForm.green} onChange={(event) => setThresholdForm({ ...thresholdForm, green: Number(event.target.value) })} />
          </Labelled>
          <Labelled label="黄色预警线（分）" required>
            <input className="inp" type="number" value={thresholdForm.yellow} onChange={(event) => setThresholdForm({ ...thresholdForm, yellow: Number(event.target.value) })} />
          </Labelled>
        </div>
      </Modal>

      <Dialog
        open={historyOpen}
        title="检测历史"
        onClose={() => setHistoryOpen(false)}
        width="lg"
        footer={<Button type="button" variant="tertiary" onClick={() => setHistoryOpen(false)}>关闭</Button>}
      >
        {qualityHistory.length === 0 ? (
          <DataEmpty title="暂无检测记录" description="点「重新检测」后，每次检测的时间、范围与平均分都会留档。" />
        ) : (
          <div className="ds-table-wrap">
            <table className="ds-table is-mini">
              <thead><tr><th>时间</th><th>范围</th><th className="is-right">已评估表数</th><th className="is-right">平均得分</th></tr></thead>
              <tbody>
                {qualityHistory.map((entry) => (
                  <tr key={entry.id}>
                    <td className="ds-table-muted">{formatMoment(entry.at)}</td>
                    <td className="ds-table-muted">{entry.scope}</td>
                    <td className="is-right ds-table-num">{entry.evaluated}</td>
                    <td className="is-right ds-table-num">{entry.average === null ? '未评估' : entry.average}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Dialog>
    </div>
  )
}
