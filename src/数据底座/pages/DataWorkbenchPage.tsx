import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { buttonClass } from '../../components/ds'
import iconDataset from '../../assets/data-workbench/icon-dataset.svg'
import iconIntegration from '../../assets/data-workbench/icon-integration.svg'
import iconMetric from '../../assets/data-workbench/icon-metric.svg'
import iconQuality from '../../assets/data-workbench/icon-quality.svg'
import iconService from '../../assets/data-workbench/icon-service.svg'
import iconSource from '../../assets/data-workbench/icon-source.svg'
import workbenchHero from '../../assets/data-workbench/workbench-hero.png'
import { useDataBase } from '../context'
import { SEED_APIS, SEED_DATASETS, SEED_METRICS, SEED_TABLES, formatMoment } from '../data'
import { DataEmpty, DataPageHead, DataStatCard, DataStatusTag, DataTable, SectionCard } from '../ui'

function publishedCount(items: Array<{ status: string }>) {
  return items.filter((item) => item.status === '已发布').length
}

export default function DataWorkbenchPage() {
  const { tasks, sources, quality } = useDataBase()

  const stats = useMemo(() => {
    const ext = sources.filter((source) => source.scope === 'ext').length
    const int = sources.filter((source) => source.scope === 'int').length
    const runs = tasks.flatMap((task) => task.runs)
    const failedRuns = runs.filter((run) => run.status === '失败').length
    const enabled = tasks.filter((task) => task.status === '已启用').length
    const datasetPublished = publishedCount(SEED_DATASETS)
    const metricPublished = publishedCount(SEED_METRICS)
    const apiPublished = publishedCount(SEED_APIS)
    const latestQuality = quality[0]
    const averageScore = latestQuality?.average

    return {
      source: { value: String(sources.length), sub: `外部 ${ext} · 内部 ${int}` },
      integration: {
        value: String(tasks.length),
        sub: runs.length ? `启用 ${enabled} · 最近批次失败 ${failedRuns}` : '尚无统计记录',
      },
      quality: {
        value: averageScore === null || averageScore === undefined ? '未评估' : averageScore.toFixed(1),
        sub: latestQuality ? `最近检测 ${formatMoment(latestQuality.at)}` : '暂无检测记录',
        warning: averageScore === null || averageScore === undefined,
      },
      dataset: {
        value: String(SEED_DATASETS.length),
        sub: `已发布 ${datasetPublished} · 草稿 ${SEED_DATASETS.length - datasetPublished}`,
      },
      metric: {
        value: SEED_METRICS.length ? String(SEED_METRICS.length) : '—',
        sub: SEED_METRICS.length ? `已发布 ${metricPublished} · 待试算 ${SEED_METRICS.length - metricPublished}` : '尚无统计记录',
      },
      api: {
        value: SEED_APIS.length ? String(SEED_APIS.length) : '—',
        sub: SEED_APIS.length ? `已发布 ${apiPublished} · 调用记录 0` : '尚无统计记录',
      },
    }
  }, [quality, sources, tasks])

  const pendingTasks = useMemo(
    () => tasks
      .filter((task) => task.runs[0]?.status === '失败')
      .map((task) => ({ id: task.id, name: task.name, detail: '运行失败，修复后可重放' })),
    [tasks],
  )

  const recentRuns = useMemo(
    () => tasks
      .filter((task) => task.runs[0])
      .map((task) => ({ id: task.id, name: task.name, at: task.runs[0].at, status: task.runs[0].status }))
      .slice(0, 7),
    [tasks],
  )

  const assets = [
    { key: 'dataset', label: '标准数据集', total: SEED_DATASETS.length, published: publishedCount(SEED_DATASETS) },
    { key: 'table', label: '数据表', total: SEED_TABLES.length, published: SEED_TABLES.filter((table) => table.status === '已发布').length },
    { key: 'api', label: 'API 服务', total: SEED_APIS.length, published: publishedCount(SEED_APIS) },
  ]

  return (
    <div className="content db-content db-workbench">
      <div className="db-workbench-hero" aria-hidden="true">
        <img src={workbenchHero} alt="" />
      </div>

      <DataPageHead title="数据工作台" />

      <div className="db-stat-row">
        <DataStatCard label="数据源" value={stats.source.value} sub={stats.source.sub} to="/data/sources" icon={<img src={iconSource} alt="" />} />
        <DataStatCard label="数据集成" value={stats.integration.value} sub={stats.integration.sub} to="/data/integration" icon={<img src={iconIntegration} alt="" />} />
        <DataStatCard label="数据质量" value={stats.quality.value} sub={stats.quality.sub} to="/data/quality" warning={stats.quality.warning} icon={<img src={iconQuality} alt="" />} />
        <DataStatCard label="标准数据集" value={stats.dataset.value} sub={stats.dataset.sub} to="/data/datasets" icon={<img src={iconDataset} alt="" />} />
        <DataStatCard label="指标" value={stats.metric.value} sub={stats.metric.sub} to="/data/semantic" icon={<img src={iconMetric} alt="" />} />
        <DataStatCard label="数据开放" value={stats.api.value} sub={stats.api.sub} to="/data/services" icon={<img src={iconService} alt="" />} />
      </div>

      <div className="db-columns">
        <SectionCard title="待处理事项">
          {pendingTasks.length === 0 ? (
            <DataEmpty title="暂无待处理事项" description="集成任务运行失败、批次待核验时会出现在这里。" />
          ) : (
            <DataTable
              columns={[
                {
                  key: 'name',
                  title: '事项',
                  ellipsis: false,
                  render: (item) => (
                    <>
                      <span className="ds-table-strong">{item.name}</span>
                      <span className="ds-table-muted"> · {item.detail}</span>
                    </>
                  ),
                },
                { key: 'status', title: '状态', ellipsis: false, render: () => <DataStatusTag status="失败" /> },
                {
                  key: 'ops',
                  title: '操作',
                  width: 110,
                  ellipsis: false,
                  render: () => <div className="db-cell-actions"><Link className={buttonClass({ variant: 'text' })} to="/data/integration">去处理</Link></div>,
                },
              ]}
              rows={pendingTasks}
              rowKey={(item) => item.id}
            />
          )}
        </SectionCard>

        <SectionCard title="资产概况">
          <DataTable
            columns={[
              { key: 'label', title: '类型', className: 'ds-table-strong' },
              { key: 'total', title: '总数', align: 'right', maxWidth: 90 },
              { key: 'published', title: '已发布', align: 'right', maxWidth: 90 },
            ]}
            rows={assets}
            rowKey={(asset) => asset.key}
          />
        </SectionCard>
      </div>

      <div className="db-columns">
        <SectionCard title="最近质量检测">
          {quality.length === 0 ? (
            <DataEmpty
              title="暂无检测记录"
              description="执行一次质量检测后，这里会显示批次与平均得分。"
              action={<Link className={buttonClass({ variant: 'secondary', size: 'small' })} to="/data/quality">前往检测</Link>}
            />
          ) : (
            <DataTable
              columns={[
                { key: 'at', title: '时间', className: 'ds-table-muted', render: (batch) => formatMoment(batch.at) },
                { key: 'evaluated', title: '已评估表数', align: 'right', maxWidth: 110 },
                {
                  key: 'average',
                  title: '平均得分',
                  align: 'right',
                  maxWidth: 110,
                  render: (batch) => (batch.average === null ? '未评估' : batch.average.toFixed(1)),
                },
              ]}
              rows={quality.slice(0, 7)}
              rowKey={(batch) => String(batch.at)}
            />
          )}
        </SectionCard>

        <SectionCard title="最近任务运行">
          {recentRuns.length === 0 ? (
            <DataEmpty
              title="暂无运行记录"
              description="在数据集成里运行一次任务后，这里会显示批次结果。"
              action={<Link className={buttonClass({ variant: 'secondary', size: 'small' })} to="/data/integration">前往数据集成</Link>}
            />
          ) : (
            <DataTable
              columns={[
                { key: 'name', title: '任务', className: 'ds-table-strong' },
                { key: 'at', title: '最近运行', className: 'ds-table-muted', render: (run) => formatMoment(run.at) },
                { key: 'status', title: '结果', ellipsis: false, render: (run) => <DataStatusTag status={run.status} /> },
              ]}
              rows={recentRuns}
              rowKey={(run) => run.id}
            />
          )}
        </SectionCard>
      </div>
    </div>
  )
}
