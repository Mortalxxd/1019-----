import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import Icon from '../../icons'
import { watchScrollEdges } from '../../utils/scrollEdges'
import { useDataBase, type TaskDraft } from '../context'
import {
  SEED_DATASETS,
  TASK_ON_ERROR_OPTIONS,
  TASK_OVERLAP_OPTIONS,
  TASK_RUN_MODE_OPTIONS,
  TASK_STATUS_OPTIONS,
  TASK_TRIGGER_OPTIONS,
  formatMoment,
} from '../data'
import type { IntegrationTask } from '../types'
import {
  DataEmpty,
  DataPageHead,
  DataStatusTag,
  DataTable,
  DataToolbar,
  Labelled,
  Modal,
  RowMenu,
  SectionCard,
} from '../ui'

const ALL = '全部'

const EMPTY_DRAFT: TaskDraft = {
  name: '',
  sourceId: '',
  sourceObject: '',
  targetDatasetId: '',
  targetTable: '',
  triggerMode: '定时触发',
  cron: '*/15 * * * *',
  owner: '张数据',
}

export default function DataIntegrationPage() {
  const { tasks, sources, canEdit, createTask, updateTask, toggleTask, removeTask, runTask } = useDataBase()
  const { showToast } = useToast()

  const [name, setName] = useState('')
  const [status, setStatus] = useState(ALL)
  const [sourceId, setSourceId] = useState(ALL)
  const [datasetId, setDatasetId] = useState(ALL)
  const [owner, setOwner] = useState(ALL)

  const [draftOpen, setDraftOpen] = useState(false)
  const [draft, setDraft] = useState<TaskDraft>(EMPTY_DRAFT)
  const [draftError, setDraftError] = useState('')
  const [settingsTarget, setSettingsTarget] = useState<IntegrationTask | null>(null)
  const [settings, setSettings] = useState({
    triggerMode: '定时触发',
    cron: '',
    runMode: '增量（按水位）',
    overlap: '跳过（上一批未结束时）',
    onError: '好行继续并标记部分成功',
    owner: '',
    identity: '',
  })
  const [recordTarget, setRecordTarget] = useState<IntegrationTask | null>(null)
  const [nodeTarget, setNodeTarget] = useState<IntegrationTask | null>(null)
  const tableRef = useRef<HTMLDivElement>(null)

  // 固定列投影只在中间位置出现：滚动到两端时隐藏
  useEffect(() => {
    const element = tableRef.current
    if (!element) return
    return watchScrollEdges(element)
  }, [])

  const owners = useMemo(() => Array.from(new Set(tasks.map((task) => task.owner))), [tasks])
  const sourceOptions = useMemo(() => [{ label: '全部来源', value: ALL }, ...sources.map((source) => ({ label: source.name, value: source.id }))], [sources])
  const datasetOptions = useMemo(() => [{ label: '全部输出数据集', value: ALL }, ...SEED_DATASETS.map((item) => ({ label: item.name, value: item.id }))], [])

  const filtered = useMemo(() => {
    const needle = name.trim().toLowerCase()
    return tasks.filter((task) => {
      if (needle && !`${task.name}${task.id}`.toLowerCase().includes(needle)) return false
      if (status !== ALL && task.status !== status) return false
      if (sourceId !== ALL && task.sourceId !== sourceId) return false
      if (datasetId !== ALL && task.targetDatasetId !== datasetId) return false
      if (owner !== ALL && task.owner !== owner) return false
      return true
    })
  }, [datasetId, name, owner, sourceId, status, tasks])

  const reset = () => {
    setName('')
    setStatus(ALL)
    setSourceId(ALL)
    setDatasetId(ALL)
    setOwner(ALL)
  }

  const sourceName = (id: string) => sources.find((source) => source.id === id)?.name ?? id
  const datasetName = (id: string) => SEED_DATASETS.find((item) => item.id === id)?.name ?? id

  const openDraft = () => {
    if (!canEdit) {
      showToast('当前账号只有查看权限', 'error')
      return
    }
    const firstSource = sources.find((source) => source.objects.length > 0) ?? sources[0]
    setDraft({
      ...EMPTY_DRAFT,
      name: '',
      sourceId: firstSource?.id ?? '',
      sourceObject: firstSource?.objects[0]?.id ?? '',
      targetDatasetId: SEED_DATASETS[0]?.id ?? '',
      targetTable: 'review_new_table',
    })
    setDraftError('')
    setDraftOpen(true)
  }

  const submitDraft = () => {
    if (!draft.name.trim()) {
      setDraftError('请填写任务名称')
      return
    }
    if (!draft.sourceId || !draft.sourceObject) {
      setDraftError('请选择来源表')
      return
    }
    if (!draft.targetDatasetId || !draft.targetTable.trim()) {
      setDraftError('请选择输出数据集并填写输出表')
      return
    }
    createTask(draft)
    setDraftOpen(false)
    showToast('集成任务已创建，处于草稿态')
  }

  const openSettings = (task: IntegrationTask) => {
    setSettingsTarget(task)
    setSettings({
      triggerMode: task.triggerMode,
      cron: task.cron,
      runMode: task.runMode,
      overlap: task.overlap,
      onError: task.onError,
      owner: task.owner,
      identity: task.identity,
    })
  }

  const saveSettings = () => {
    if (!settingsTarget) return
    updateTask(settingsTarget.id, {
      triggerMode: settings.triggerMode,
      cron: settings.cron,
      triggerText: settings.triggerMode === '手动触发' ? '手动运行' : `定时触发 · ${settings.cron}`,
      runMode: settings.runMode,
      overlap: settings.overlap,
      onError: settings.onError,
      owner: settings.owner,
      identity: settings.identity,
    })
    setSettingsTarget(null)
    showToast('运行设置已保存')
  }

  const handleRun = (task: IntegrationTask) => {
    const run = runTask(task.id)
    if (!run) return
    showToast(run.status === '成功' ? `运行成功，写入 ${run.rows} 行` : '运行失败：来源数据源未连通', run.status === '成功' ? 'success' : 'error')
    setRecordTarget((previous) => (previous ? { ...previous, lastRun: run.at, runs: [run, ...previous.runs] } : previous))
    setNodeTarget(null)
  }

  return (
    <div className="content db-content">
      <DataPageHead title="数据集成" />

      <DataToolbar>
        <label className="inp db-search">
          <Icon name="search" size={14} />
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="任务名称 / 编号" aria-label="搜索集成任务" />
        </label>
        <div className="db-filter">
          <Select ariaLabel="任务状态" value={status} options={[{ label: '全部状态', value: ALL }, ...TASK_STATUS_OPTIONS.map((item) => ({ label: item, value: item }))]} onChange={(value) => setStatus(String(value))} />
        </div>
        <div className="db-filter">
          <Select ariaLabel="来源数据源" value={sourceId} options={sourceOptions} onChange={(value) => setSourceId(String(value))} />
        </div>
        <div className="db-filter">
          <Select ariaLabel="输出数据集" value={datasetId} options={datasetOptions} onChange={(value) => setDatasetId(String(value))} />
        </div>
        <div className="db-filter">
          <Select ariaLabel="负责人" value={owner} options={[{ label: '全部负责人', value: ALL }, ...owners.map((item) => ({ label: item, value: item }))]} onChange={(value) => setOwner(String(value))} />
        </div>
        <Button type="button" variant="tertiary" onClick={reset}>重置</Button>
        <span className="db-toolbar-end" />
        <Button type="button" variant="primary" onClick={openDraft}>
          <Icon name="plus" size={14} />新建任务
        </Button>
      </DataToolbar>

      <SectionCard title="集成任务" extra={<span className="db-count">共 {filtered.length} 个</span>}>
        {filtered.length === 0 ? (
          <DataEmpty title="没有匹配的集成任务" description="调整筛选条件，或新建一个集成任务。" />
        ) : (
          <DataTable
            className="db-task-table"
            columns={[
              {
                key: 'name',
                title: '任务名称',
                render: (task) => (
                  <>
                    <span className="ds-table-strong">{task.name}</span>
                    <span className="ds-table-muted"> · {task.id}</span>
                  </>
                ),
                ellipsis: false,
              },
              {
                key: 'sourceId',
                title: '来源表',
                render: (task) => `${sourceName(task.sourceId)} / ${task.sourceObject}`,
                className: 'ds-table-muted',
              },
              {
                key: 'targetTable',
                title: '输出数据集 / 表',
                render: (task) => `${datasetName(task.targetDatasetId)} / ${task.targetTable}`,
                className: 'ds-table-muted',
              },
              { key: 'status', title: '状态', render: (task) => <DataStatusTag status={task.status} /> },
              { key: 'triggerText', title: '触发方式', className: 'ds-table-muted' },
              {
                key: 'lastRun',
                title: '最近运行',
                render: (task) => formatMoment(task.lastRun),
                className: 'ds-table-muted',
              },
              { key: 'owner', title: '负责人' },
              {
                key: 'actions',
                title: '操作',
                width: 300,
                ellipsis: false,
                render: (task) => (
                  <div className="ds-table-actions db-cell-actions">
                    <Button type="button" variant="text" onClick={() => setNodeTarget(task)}>编排任务</Button>
                    <Button type="button" variant="text" onClick={() => openSettings(task)}>运行设置</Button>
                    <Button type="button" variant="text" onClick={() => setRecordTarget(task)}>运行记录</Button>
                    <RowMenu
                      label={`${task.name}更多操作`}
                      items={[
                        { label: '立即运行', onSelect: () => handleRun(task) },
                        {
                          label: task.status === '已启用' ? '暂停任务' : '启用任务',
                          onSelect: () => {
                            toggleTask(task.id)
                            showToast(task.status === '已启用' ? '任务已暂停' : '任务已启用')
                          },
                        },
                        {
                          label: '删除任务',
                          danger: true,
                          onSelect: () => {
                            removeTask(task.id)
                            showToast('任务已删除')
                          },
                        },
                      ]}
                    />
                  </div>
                ),
              },
            ]}
            empty={<DataEmpty title="没有匹配的集成任务" description="调整筛选条件，或新建一个集成任务。" />}
            rows={filtered}
            rowKey={(task) => task.id}
            stickyLast
            wrapRef={tableRef}
          />
        )}
      </SectionCard>

      <Modal
        open={draftOpen}
        title="新建集成任务"
        description="选择来源表与输出数据集，创建后进入草稿态；编排与运行设置可稍后补充。"
        onClose={() => setDraftOpen(false)}
        width="lg"
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setDraftOpen(false)}>取消</Button>
            <Button type="button" variant="primary" onClick={submitDraft}>创建任务</Button>
          </>
        }
      >
        {draftError && <div className="lc-inline-error">{draftError}</div>}
        <div className="db-form-grid">
          <Labelled label="任务名称" required>
            <label className="inp"><input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} aria-label="任务名称" /></label>
          </Labelled>
          <Labelled label="负责人">
            <label className="inp"><input value={draft.owner} onChange={(event) => setDraft({ ...draft, owner: event.target.value })} aria-label="负责人" /></label>
          </Labelled>
          <Labelled label="来源数据源" required>
            <Select
              ariaLabel="来源数据源"
              value={draft.sourceId}
              options={sources.filter((source) => source.objects.length > 0).map((source) => ({ label: `${source.name}（${source.status}）`, value: source.id }))}
              onChange={(value) => {
                const next = sources.find((source) => source.id === String(value))
                setDraft({ ...draft, sourceId: String(value), sourceObject: next?.objects[0]?.id ?? '' })
              }}
            />
          </Labelled>
          <Labelled label="来源表" required>
            <Select
              ariaLabel="来源表"
              value={draft.sourceObject}
              options={(sources.find((source) => source.id === draft.sourceId)?.objects ?? []).map((object) => ({ label: `${object.name}（${object.columns.length} 字段）`, value: object.id }))}
              onChange={(value) => setDraft({ ...draft, sourceObject: String(value) })}
            />
          </Labelled>
          <Labelled label="输出数据集" required>
            <Select ariaLabel="输出数据集" value={draft.targetDatasetId} options={SEED_DATASETS.map((item) => ({ label: `${item.name}（${item.layer}）`, value: item.id }))} onChange={(value) => setDraft({ ...draft, targetDatasetId: String(value) })} />
          </Labelled>
          <Labelled label="输出表" required>
            <label className="inp"><input value={draft.targetTable} onChange={(event) => setDraft({ ...draft, targetTable: event.target.value })} aria-label="输出表" /></label>
          </Labelled>
          <Labelled label="触发方式">
            <Select ariaLabel="触发方式" value={draft.triggerMode} options={TASK_TRIGGER_OPTIONS.map((item) => ({ label: item, value: item }))} onChange={(value) => setDraft({ ...draft, triggerMode: String(value) })} />
          </Labelled>
          <Labelled label="调度表达式" hint="cron，例如 */15 * * * *">
            <label className="inp"><input value={draft.cron} onChange={(event) => setDraft({ ...draft, cron: event.target.value })} aria-label="调度表达式" /></label>
          </Labelled>
        </div>
      </Modal>

      <Modal
        open={Boolean(settingsTarget)}
        title="运行设置"
        description="触发方式、批次策略与执行身份；保存后立即生效。"
        onClose={() => setSettingsTarget(null)}
        width="lg"
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setSettingsTarget(null)}>取消</Button>
            <Button type="button" variant="primary" onClick={saveSettings}>保存设置</Button>
          </>
        }
      >
        {settingsTarget && (
          <div className="db-form-grid">
            <Labelled label="触发方式">
              <Select ariaLabel="触发方式" value={settings.triggerMode} options={TASK_TRIGGER_OPTIONS.map((item) => ({ label: item, value: item }))} onChange={(value) => setSettings({ ...settings, triggerMode: String(value) })} />
            </Labelled>
            <Labelled label="调度表达式">
              <label className="inp"><input value={settings.cron} onChange={(event) => setSettings({ ...settings, cron: event.target.value })} aria-label="调度表达式" /></label>
            </Labelled>
            <Labelled label="批次模式">
              <Select ariaLabel="批次模式" value={settings.runMode} options={TASK_RUN_MODE_OPTIONS.map((item) => ({ label: item, value: item }))} onChange={(value) => setSettings({ ...settings, runMode: String(value) })} />
            </Labelled>
            <Labelled label="重叠策略">
              <Select ariaLabel="重叠策略" value={settings.overlap} options={TASK_OVERLAP_OPTIONS.map((item) => ({ label: item, value: item }))} onChange={(value) => setSettings({ ...settings, overlap: String(value) })} />
            </Labelled>
            <Labelled label="失败处理">
              <Select ariaLabel="失败处理" value={settings.onError} options={TASK_ON_ERROR_OPTIONS.map((item) => ({ label: item, value: item }))} onChange={(value) => setSettings({ ...settings, onError: String(value) })} />
            </Labelled>
            <Labelled label="负责人">
              <label className="inp"><input value={settings.owner} onChange={(event) => setSettings({ ...settings, owner: event.target.value })} aria-label="运行负责人" /></label>
            </Labelled>
            <div className="db-form-full">
              <Labelled label="执行身份">
                <label className="inp"><input value={settings.identity} onChange={(event) => setSettings({ ...settings, identity: event.target.value })} aria-label="执行身份" /></label>
              </Labelled>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(recordTarget)}
        title="运行记录"
        description="每次运行记录批次时间、结果与写入行数；失败批次修复后可重放。"
        onClose={() => setRecordTarget(null)}
        width="lg"
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setRecordTarget(null)}>关闭</Button>
            {recordTarget && <Button type="button" variant="primary" onClick={() => handleRun(recordTarget)}>立即运行</Button>}
          </>
        }
      >
        {recordTarget && (
          recordTarget.runs.length === 0 ? (
            <DataEmpty title="暂无运行记录" description="点「立即运行」生成一次批次，或在运行设置里配置调度。" />
          ) : (
            <div className="ds-table-wrap">
              <table className="ds-table is-mini">
                <thead><tr><th>批次</th><th>开始时间</th><th>结果</th><th className="is-right">写入行数</th><th className="is-right">坏行</th></tr></thead>
                <tbody>
                  {recordTarget.runs.map((run) => (
                    <tr key={run.id}>
                      <td className="ds-table-muted">{run.id}</td>
                      <td className="ds-table-muted">{formatMoment(run.at)}</td>
                      <td><DataStatusTag status={run.status} /></td>
                      <td className="is-right ds-table-num">{run.rows}</td>
                      <td className="is-right ds-table-num">{run.badRows}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </Modal>

      <Modal
        open={Boolean(nodeTarget)}
        title="编排任务"
        description="来源 → 去重 → 输出。当前版本按原型还原编排结果，节点参数只读。"
        onClose={() => setNodeTarget(null)}
        width="lg"
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setNodeTarget(null)}>关闭</Button>
            {nodeTarget && <Button type="button" variant="primary" onClick={() => handleRun(nodeTarget)}>立即运行</Button>}
          </>
        }
      >
        {nodeTarget && (
          <div className="db-flow">
            {nodeTarget.nodes.map((node, index) => (
              <div className="db-flow-node" key={node.id}>
                <div className="db-flow-node-head">
                  <span className="db-flow-step">{index + 1}</span>
                  <strong>{node.label}</strong>
                  <span className="tag is-light is-blue">{node.type}</span>
                </div>
                <p className="db-muted">{node.detail}</p>
              </div>
            ))}
            <p className="db-hint">来源字段：{nodeTarget.sourceFields.join('、') || '—'}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
