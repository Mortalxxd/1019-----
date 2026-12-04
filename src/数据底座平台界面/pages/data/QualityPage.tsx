import { useMemo, useState } from 'react'
import { Button, DataTable, Input, Modal, Select, Tag, message } from '../../../components/ds'
import { Card, Empty, Field, KeyValue, Note, PageHead, TableBlock } from '../../components/ui'
import { useData } from '../../data/store'
import { evaluateTable, formatDateTime, qualityOverview } from '../../data/selectors'
import type { QualityBatch } from '../../data/types'

type ResultFilter =
  | '全部状态'
  | '已评估'
  | '未达标'
  | '未检测'
  | '需重检'
  | '未评估'
  | '数据不可读'
  | '无可监测表'
  | '有可监测表'
  | '有待处理问题'

const RESULT_OPTIONS: ResultFilter[] = [
  '全部状态',
  '已评估',
  '未达标',
  '未检测',
  '需重检',
  '未评估',
  '数据不可读',
  '无可监测表',
  '有可监测表',
  '有待处理问题',
]

export default function QualityPage() {
  const { state, patch, audit } = useData()
  const quality = state.quality
  const catalog = state.catalog
  const [scope, setScope] = useState('标准数据质量')
  const [keyword, setKeyword] = useState('')
  const [filter, setFilter] = useState<ResultFilter>('全部状态')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [configOpen, setConfigOpen] = useState(false)
  const [memberOpen, setMemberOpen] = useState(false)
  const [threshold, setThreshold] = useState(quality.threshold ?? { green: 90, yellow: 80 })

  const scopeTables = useMemo(
    () =>
      catalog.tables.filter((table) => {
        const group = catalog.groups.find((g) => g.id === table.ds)
        if (!group) return false
        return scope === '原始层规则结果' ? group.layer === '原始数据集' : group.layer !== '原始数据集'
      }),
    [catalog, scope],
  )

  const overview = useMemo(() => qualityOverview(catalog, quality, scopeTables), [catalog, quality, scopeTables])

  const byDataset = useMemo(
    () =>
      catalog.groups
        .filter((g) => (scope === '原始层规则结果' ? g.layer === '原始数据集' : g.layer !== '原始数据集'))
        .map((group) => {
          const allRows = catalog.tables.filter((t) => t.ds === group.id)
          const rows = overview.tables.filter((t) => t.datasetId === group.id)
          const scored = rows.filter((t) => t.score != null)
          const average = scored.length
            ? Math.round((scored.reduce((sum, t) => sum + (t.score as number), 0) / scored.length) * 100) / 100
            : null
          const green = quality.threshold?.green ?? 90
          return {
            id: group.id,
            name: group.n,
            score: average,
            coverage: `${scored.length} / ${rows.length}`,
            below: scored.filter((t) => (t.score as number) < green).length,
            rulesCovered: (() => {
              const total = allRows.reduce(
                (sum, t) => sum + (quality.rules[t.id] ?? []).filter((r) => r.enabled !== false).length,
                0,
              )
              return `${total} / ${total}`
            })(),
            pending: 0,
            hint: rows.length === 0
              ? '无可监测表'
              : scored.length === 0
                ? `未检测 ${rows.length}`
                : average != null && average < (quality.threshold?.yellow ?? 80)
                  ? '不达标'
                  : '当前检测有效',
            tableCount: rows.length,
          }
        }),
    [catalog.groups, catalog.tables, overview.tables, quality.rules, quality.threshold, scope],
  )

  const visible = byDataset.filter((row) => {
    const hitKeyword = !keyword || row.name.includes(keyword) || row.id.toLowerCase().includes(keyword.toLowerCase())
    const hitFilter =
      filter === '全部状态'
        ? true
        : filter === '已评估'
          ? row.score != null
          : filter === '未达标'
            ? row.score != null && row.score < (quality.threshold?.green ?? 90)
            : filter === '未检测'
              ? row.score == null && row.tableCount > 0
              : filter === '需重检'
                ? false
                : filter === '未评估'
                  ? row.score == null
                  : filter === '数据不可读'
                    ? false
                    : filter === '无可监测表'
                      ? row.tableCount === 0
                      : filter === '有可监测表'
                        ? row.tableCount > 0
                        : row.score != null && row.score < (quality.threshold?.green ?? 90)
    return hitKeyword && hitFilter
  })

  const history = quality.history ?? []

  const runDetection = () => {
    const tables = scopeTables.map((table) => {
      const result = evaluateTable(catalog, table, quality.rules[table.id] ?? [], quality.scoreConfig?.weights ?? {})
      return {
        tableId: table.id,
        n: table.n,
        score: result.score,
        rules: result.rules.map((rule) => ({
          id: rule.id,
          name: rule.name,
          type: rule.type,
          status: rule.bad.length ? 'FAIL' : 'PASS',
          measured: rule.measured,
          bad: rule.bad,
        })),
      }
    })
    const batch: QualityBatch = {
      id: `QC-${Date.now().toString(36).slice(-6).toUpperCase()}`,
      at: new Date().toISOString(),
      kind: 'MANUAL',
      ruleRevision: quality.revision ?? 1,
      tables,
    }
    patch('quality', { ...quality, history: [batch, ...history], revision: (quality.revision ?? 1) + 1 })
    audit('数据质量检测', batch.id, { tables: tables.length })
    const scored = tables.filter((t) => t.score != null)
    message.success(
      scored.length
        ? `检测完成：${scored.length} 张表有有效评分，均分 ${(
            scored.reduce((sum, t) => sum + (t.score ?? 0), 0) / scored.length
          ).toFixed(2)}`
        : '检测完成：本次没有可计算的评分，未评估不补零分',
    )
  }

  return (
    <div className="dp-page">
      <PageHead
        crumb="数据底座"
        title="数据质量"
        actions={
          <>
            <Button size="small" onClick={() => setHistoryOpen(true)}>
              检测历史
            </Button>
            <Button
              size="small"
              onClick={() => {
                setThreshold(quality.threshold ?? { green: 90, yellow: 80 })
                setConfigOpen(true)
              }}
            >
              评分配置
            </Button>
            <Button size="small" variant="primary" onClick={runDetection}>
              重新检测
            </Button>
          </>
        }
      />

      <div className="dp-quality-head">
        <h2>质量总览</h2>
        <span className="dp-muted">统计按查看范围与数据集搜索 · 点击卡片筛选下方明细</span>
      </div>

      <div className="dp-quality-scope">
        <span className="dp-muted">查看范围</span>
        <div style={{ width: 200 }}>
          <Select
            value={scope}
            onChange={setScope}
            ariaLabel="查看范围"
            options={[
              { label: '标准数据质量', value: '标准数据质量' },
              { label: '原始层规则结果', value: '原始层规则结果' },
            ]}
          />
        </div>
        <span className="dp-muted">数据集范围：全部数据集；结果状态仅筛选明细，不改变总览统计。</span>
      </div>

      <div className="dp-stat-grid">
        <Kpi label="标准数据集" value={String(overview.datasetCount)} sub="当前管理与搜索范围" onClick={() => setFilter('全部状态')} />
        <Kpi label="可监测成员表" value={String(overview.monitorable)} sub="已发布标准表；待核验单列" onClick={() => setFilter('有可监测表')} />
        <Kpi
          label="有效检测均分"
          value={overview.averageScore == null ? '—' : overview.averageScore.toFixed(2)}
          sub={overview.averageScore == null ? '暂无有效评分，不按零分' : `已评估 ${overview.tables.filter((t) => t.score != null).length} 张表等权平均`}
          onClick={() => setFilter('已评估')}
        />
        <Kpi
          label="已评估覆盖率"
          value={`${overview.coverageRate}%`}
          sub={`${overview.tables.filter((t) => t.score != null).length} / ${overview.monitorable} 张可监测表`}
          onClick={() => setFilter('已评估')}
        />
        <Kpi
          label="未达标成员表"
          value={String(overview.belowTarget)}
          sub={`低于当前绿线 ${quality.threshold?.green ?? 90} 分`}
          onClick={() => setFilter('未达标')}
        />
        <Kpi label="待处理问题" value={String(overview.openIssues)} sub="已分派且尚未关闭的问题" onClick={() => setFilter('有待处理问题')} />
      </div>

      <p className="dp-quality-summary">
        已评估表达标率{' '}
        {overview.passRate == null ? '—' : `${overview.passRate}%`}（
        {overview.tables.filter((t) => t.score != null && (t.score as number) >= (quality.threshold?.green ?? 90)).length} /{' '}
        {overview.tables.filter((t) => t.score != null).length}）；最高 {overview.maxScore?.toFixed(2) ?? '—'} 分，最低{' '}
        {overview.minScore?.toFixed(2) ?? '—'} 分。未检测与无有效评分的表不计入以上分母。
      </p>

      <div className="dp-quality-columns">
        <Card title="最近检测批次" meta="历史评分，不冒充当前评分">
          {history.length ? (
            <div className="dp-quality-batches">
              {history.slice(0, 6).map((batch) => {
                const scored = batch.tables.filter((t) => t.score != null)
                const average = scored.length
                  ? (scored.reduce((sum, t) => sum + (t.score ?? 0), 0) / scored.length).toFixed(2)
                  : '—'
                return (
                  <div key={batch.id} className="dp-quality-batch">
                    <span className="dp-mono">{formatDateTime(batch.at)}</span>
                    <strong>{average}</strong>
                    <span className="dp-muted">{scored.length} 张已评估表</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <Empty text="暂无检测历史" description="点击「重新检测」后，批次与评分会记录在这里" />
          )}
        </Card>

        <Card title="待关注事项">
          <div className="dp-quality-attention">
            <AttentionItem label="未达标" count={overview.belowTarget} onClick={() => setFilter('未达标')} />
            <AttentionItem
              label="未检测"
              count={overview.tables.filter((t) => t.score == null && t.rows > 0).length}
              onClick={() => setFilter('未检测')}
            />
            <AttentionItem label="需重检" count={0} onClick={() => setFilter('需重检')} />
            <AttentionItem
              label="未评估"
              count={overview.tables.filter((t) => t.score == null).length}
              onClick={() => setFilter('未评估')}
            />
            <AttentionItem label="数据不可读" count={0} onClick={() => setFilter('数据不可读')} />
          </div>
          <Note>
            需重检：存在历史检测，但与当前数据或规则不匹配。数据不可读表示获取输入失败，不是质量不达标。未检测、未评估均不补零分或满分。
          </Note>
        </Card>
      </div>

      <Card title="数据集明细" meta="按成员表结果筛选所属数据集；每页 10 条" flush>
        <div className="dp-quality-form">
          <div className="dp-inline-fields">
            <span className="dp-muted">数据集名称或编号</span>
            <Input value={keyword} onChange={setKeyword} placeholder="搜索名称或编号" ariaLabel="数据集名称或编号" />
          </div>
          <div className="dp-inline-fields">
            <span className="dp-muted">结果状态</span>
            <div style={{ width: 160 }}>
              <Select
                value={filter}
                onChange={(v) => setFilter(v as ResultFilter)}
                ariaLabel="结果状态"
                options={RESULT_OPTIONS.map((o) => ({ label: o, value: o }))}
              />
            </div>
          </div>
          <Button variant="primary" size="small" onClick={() => message.success(`已按条件查询：${visible.length} 个数据集`)}>
            查询
          </Button>
          <Button
            size="small"
            onClick={() => {
              setKeyword('')
              setFilter('全部状态')
            }}
          >
            重置
          </Button>
          <span className="dp-muted">卡片与结果状态同步；名称搜索支持回车查询。</span>
        </div>

        <div className="dp-quality-filterbar">
          当前筛选：<strong>{filter}</strong>
          <span className="dp-muted">
            {visible.length} 个数据集 ·{' '}
            {visible.reduce((sum, row) => sum + row.tableCount, 0)} 张匹配成员表
          </span>
          <Button size="small" variant="tertiary" onClick={() => setFilter('全部状态')}>
            清除结果筛选
          </Button>
        </div>

        <TableBlock>
          <DataTable
            columns={[
              {
                key: 'name',
                title: '数据集',
                ellipsis: false,
                render: (row) => (
                  <span className="ds-cell-stack">
                    <strong>{row.name}</strong>
                    <small className="dp-mono">{row.id}</small>
                  </span>
                ),
              },
              {
                key: 'score',
                title: '质量均分',
                width: 100,
                kind: 'stat',
                render: (row) => (row.score == null ? '—' : row.score.toFixed(2)),
              },
              { key: 'coverage', title: '评估覆盖', width: 100, kind: 'stat' },
              { key: 'below', title: '未达标', width: 80, kind: 'stat' },
              { key: 'rulesCovered', title: '启用规则覆盖', width: 120, kind: 'stat' },
              { key: 'pending', title: '待核验', width: 80, kind: 'stat' },
              {
                key: 'hint',
                title: '结果提示',
                width: 140,
                ellipsis: false,
                render: (row) =>
                  row.score == null && row.tableCount > 0 ? (
                    <Tag tone="amber">{row.hint}</Tag>
                  ) : row.below > 0 ? (
                    <Tag tone="red">不达标</Tag>
                  ) : (
                    <Tag tone="green">{row.hint}</Tag>
                  ),
              },
              {
                key: 'actions',
                title: '操作',
                width: 120,
                ellipsis: false,
                render: (row) => (
                  <span className="ds-table-actions">
                    <Button
                      variant="text"
                      size="small"
                      disabled={row.tableCount === 0}
                      onClick={() => setMemberOpen(true)}
                    >
                      查看成员表
                    </Button>
                  </span>
                ),
              },
            ]}
            rows={visible}
            rowKey={(row) => row.id}
            minWidth={900}
            empty={<Empty text="没有匹配的数据集" />}
          />
        </TableBlock>
      </Card>

      <Modal
        open={historyOpen}
        title="检测历史"
        size="xl"
        onClose={() => setHistoryOpen(false)}
        footer={
          <Button variant="primary" onClick={() => setHistoryOpen(false)}>
            关闭
          </Button>
        }
      >
        {history.length ? (
          <DataTable
            columns={[
              { key: 'id', title: '批次', width: 150, render: (batch) => <span className="dp-mono">{batch.id}</span> },
              {
                key: 'at',
                title: '时间',
                width: 170,
                render: (batch) => <span className="dp-mono">{formatDateTime(batch.at)}</span>,
              },
              {
                key: 'kind',
                title: '类型',
                width: 140,
                render: (batch) => (batch.kind === 'MANUAL' ? '手动重新检测' : batch.kind),
              },
              {
                key: 'evaluated',
                title: '评估表数',
                width: 100,
                kind: 'stat',
                render: (batch) => batch.tables.filter((t) => t.score != null).length,
              },
              {
                key: 'avg',
                title: '平均得分',
                width: 100,
                kind: 'stat',
                render: (batch) => {
                  const scored = batch.tables.filter((t) => t.score != null)
                  return scored.length
                    ? (scored.reduce((sum, t) => sum + (t.score ?? 0), 0) / scored.length).toFixed(2)
                    : '未评估'
                },
              },
              { key: 'ruleRevision', title: '规则版本', width: 100, kind: 'stat', render: (batch) => `r${batch.ruleRevision}` },
            ]}
            rows={history}
            rowKey={(batch) => batch.id}
            minWidth={760}
            stickyLast={false}
          />
        ) : (
          <Empty text="暂无检测历史" description="点击「重新检测」后，批次与评分会记录在这里" />
        )}
      </Modal>

      <Modal
        open={configOpen}
        title="评分配置"
        size="lg"
        onClose={() => setConfigOpen(false)}
        footer={
          <>
            <Button onClick={() => setConfigOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (Number(threshold.green) <= Number(threshold.yellow)) {
                  message.warning('绿线须高于黄线')
                  return
                }
                patch('quality', { ...quality, threshold })
                setConfigOpen(false)
                message.success('评分配置已保存')
              }}
            >
              保存评分配置
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="绿线（达标）" required>
            <Input
              type="number"
              value={String(threshold.green)}
              onChange={(v) => setThreshold({ ...threshold, green: Number(v) })}
            />
          </Field>
          <Field label="黄线（观察）" required>
            <Input
              type="number"
              value={String(threshold.yellow)}
              onChange={(v) => setThreshold({ ...threshold, yellow: Number(v) })}
            />
          </Field>
        </div>
        <KeyValue
          items={(Object.entries(quality.scoreConfig?.weights ?? {}) as Array<[string, number]>).map(([dimension, weight]) => [
            dimension,
            `${weight} 分`,
          ])}
        />
        <Note>维度权重之和决定单表得分；未检测与无有效评分的表不计入分母，不补零分或满分。</Note>
      </Modal>

      <Modal
        open={memberOpen}
        title="成员表质量结果"
        size="xl"
        onClose={() => setMemberOpen(false)}
        footer={
          <Button variant="primary" onClick={() => setMemberOpen(false)}>
            关闭
          </Button>
        }
      >
        <DataTable
          columns={[
            {
              key: 'tableName',
              title: '成员表',
              width: 200,
              ellipsis: false,
              render: (table) => (
                <span className="ds-cell-stack">
                  <strong>{table.tableName}</strong>
                  <small className="dp-mono">{table.tableId}</small>
                </span>
              ),
            },
            { key: 'datasetName', title: '所属数据集', width: 180 },
            { key: 'rows', title: '行数', width: 90, kind: 'stat' },
            {
              key: 'coverage',
              title: '规则覆盖',
              width: 100,
              kind: 'stat',
              render: (table) => `${table.coverage.done} / ${table.coverage.total}`,
            },
            {
              key: 'score',
              title: '得分',
              width: 90,
              kind: 'stat',
              render: (table) => (table.score == null ? '—' : table.score.toFixed(2)),
            },
            {
              key: 'rules',
              title: '未通过规则',
              ellipsis: false,
              render: (table) => (
                <span className="dp-muted">
                  {table.rules.filter((r) => r.bad.length).map((r) => `${r.name}（${r.bad.length}）`).join('、') || '—'}
                </span>
              ),
            },
          ]}
          rows={overview.tables}
          rowKey={(table) => table.tableId}
          minWidth={860}
          stickyLast={false}
        />
      </Modal>
    </div>
  )
}

function Kpi({
  label,
  value,
  sub,
  onClick,
}: {
  label: string
  value: string
  sub: string
  onClick: () => void
}) {
  return (
    <button type="button" className="dp-stat dp-quality-kpi" onClick={onClick}>
      <span className="dp-stat-label">{label}</span>
      <strong className="dp-stat-value">{value}</strong>
      <span className="dp-stat-sub">{sub}</span>
      <span className="dp-quality-kpi-link">查看明细 →</span>
    </button>
  )
}

function AttentionItem({ label, count, onClick }: { label: string; count: number; onClick: () => void }) {
  return (
    <button type="button" className="dp-quality-attention-item" onClick={onClick}>
      <span>{label}</span>
      <strong>{count} 张表 →</strong>
    </button>
  )
}
