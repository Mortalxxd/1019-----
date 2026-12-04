import { Link } from 'react-router-dom'
import { Button, DataTable, Tooltip, buttonClass } from '../../../components/ds'
import iconDataset from '../../../assets/data-workbench/icon-dataset.svg'
import iconIntegration from '../../../assets/data-workbench/icon-integration.svg'
import iconMetric from '../../../assets/data-workbench/icon-metric.svg'
import iconQuality from '../../../assets/data-workbench/icon-quality.svg'
import iconService from '../../../assets/data-workbench/icon-service.svg'
import iconSource from '../../../assets/data-workbench/icon-source.svg'
import workbenchHero from '../../../assets/data-workbench/workbench-hero.png'
import { Card, Empty, PageHead, Status, TableBlock } from '../../components/ui'
import Icon from '../../icons'
import { useData } from '../../data/store'
import {
  assetOverview,
  formatDateTime,
  pendingItems,
  recentRuns,
  workspaceStats,
} from '../../data/selectors'

/** 指标卡的插画图标：与原型同一套 48×48 素材，属于设计稿插图，不入图标库 */
const STAT_ICON: Record<string, string> = {
  sources: iconSource,
  tasks: iconIntegration,
  quality: iconQuality,
  datasets: iconDataset,
  metrics: iconMetric,
  apis: iconService,
}

export default function WorkbenchPage() {
  const { state } = useData()
  const stats = workspaceStats(state)
  const pending = pendingItems(state)
  const assets = assetOverview(state)
  const runs = recentRuns(state, 7)
  const history = (state.quality.history ?? []).filter((b) => b.kind !== 'ISSUE_RECHECK')

  return (
    <div className="dp-page dp-workbench">
      <div className="dp-workbench-hero" aria-hidden="true">
        <img src={workbenchHero} alt="" />
      </div>

      <PageHead crumb="数据底座" title="数据工作台" />

      <div className="dp-stat-grid">
        {stats.map((stat) => (
          <div className="dp-stat" key={stat.key}>
            <Link className="dp-stat-hit" to={stat.to}>
              <span className="dp-stat-head">
                <span className="dp-stat-label">{stat.label}</span>
                {STAT_ICON[stat.key] ? (
                  <span className="dp-stat-icon" aria-hidden="true">
                    <img src={STAT_ICON[stat.key]} alt="" />
                  </span>
                ) : null}
              </span>
              <strong className={`dp-stat-value${stat.tone === 'warning' ? ' is-warning' : ''}`}>{stat.value}</strong>
              <span className="dp-stat-sub">{stat.sub}</span>
            </Link>
            {stat.help ? (
              <Tooltip content={stat.help}>
                <span className="dp-stat-help" role="img" aria-label={`说明：${stat.help}`}>
                  <Icon name="help-circle" size={14} />
                </span>
              </Tooltip>
            ) : null}
          </div>
        ))}
      </div>

      <div className="dp-workbench-columns">
        <Card title={`待处理事项（${pending.length}）`} flush>
          {pending.length ? (
            <TableBlock>
              <DataTable
                columns={[
                  { key: 'title', title: '事项' },
                  { key: 'status', title: '状态', width: 120, ellipsis: false, render: (item) => <Status value={item.status} /> },
                  {
                    key: 'go',
                    title: '',
                    width: 96,
                    ellipsis: false,
                    render: (item) => (
                      <Link className={buttonClass({ variant: 'text', size: 'small' })} to={item.to}>
                        去处理
                      </Link>
                    ),
                  },
                ]}
                rows={pending.slice(0, 8)}
                rowKey={(item) => `${item.title}-${item.status}`}
                minWidth={420}
                stickyLast={false}
              />
            </TableBlock>
          ) : (
            <Empty text="暂无待处理事项" description="运行失败或待核验的任务会出现在这里" />
          )}
        </Card>

        <Card title="资产概况" flush>
          <TableBlock>
            <DataTable
              columns={[
                { key: 'type', title: '类型' },
                { key: 'total', title: '总数', width: 96, kind: 'stat' },
                { key: 'published', title: '发布情况' },
              ]}
              rows={assets}
              rowKey={(row) => row.type}
              minWidth={360}
            />
          </TableBlock>
        </Card>
      </div>

      <div className="dp-workbench-columns">
        <Card title="最近质量检测" flush>
          {history.length ? (
            <TableBlock>
              <DataTable
                columns={[
                  {
                    key: 'id',
                    title: '批次 / 时间',
                    width: 200,
                    ellipsis: false,
                    render: (batch) => (
                      <span className="ds-cell-stack">
                        <Link to="/data/quality">{batch.id}</Link>
                        <small>{formatDateTime(batch.at)}</small>
                      </span>
                    ),
                  },
                  {
                    key: 'tables',
                    title: '检测对象',
                    ellipsis: false,
                    render: (batch) =>
                      batch.tables
                        .slice(0, 3)
                        .map((t) => t.n)
                        .join('、') +
                      (batch.tables.length > 3 ? ` 等 ${batch.tables.length} 张表` : ''),
                  },
                  {
                    key: 'evaluated',
                    title: '已评估表数',
                    width: 110,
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
                        ? (scored.reduce((sum, t) => sum + (t.score ?? 0), 0) / scored.length).toFixed(1)
                        : '未评估'
                    },
                  },
                ]}
                rows={history.slice(0, 7)}
                rowKey={(batch) => batch.id}
                minWidth={640}
              />
            </TableBlock>
          ) : (
            <Empty
              text="暂无检测记录"
              description="数据质量页点「重新检测」后，批次与评分会记录在这里"
              extra={
                <Link className={buttonClass({ variant: 'secondary', size: 'small' })} to="/data/quality">
                  前往检测
                </Link>
              }
            />
          )}
        </Card>

        <Card title="最近任务运行" flush>
          {runs.length ? (
            <TableBlock>
              <DataTable
                columns={[
                  {
                    key: 'taskName',
                    title: '任务 / 批次',
                    ellipsis: false,
                    render: (run) => (
                      <span className="ds-cell-stack">
                        <Link to={`/data/integration/${run.taskId}`}>{run.taskName}</Link>
                        <small>{run.runId}</small>
                      </span>
                    ),
                  },
                  {
                    key: 'at',
                    title: '开始时间',
                    width: 168,
                    render: (run) => <span className="dp-mono">{formatDateTime(run.at)}</span>,
                  },
                  { key: 'st', title: '结果', width: 90, ellipsis: false, render: (run) => <Status value={run.st} /> },
                ]}
                rows={runs}
                rowKey={(run) => `${run.taskId}-${run.runId}`}
                minWidth={520}
              />
            </TableBlock>
          ) : (
            <Empty text="暂无运行记录" description="任务启用并运行后，批次会记录在这里" />
          )}
        </Card>
      </div>

      <div className="dp-workbench-foot">
        <span>统计读取当前共享对象与已记录的运行、质量批次；无记录不绘制虚构趋势。</span>
        <Button size="small" variant="tertiary" onClick={() => window.location.reload()}>
          刷新统计
        </Button>
      </div>
    </div>
  )
}
