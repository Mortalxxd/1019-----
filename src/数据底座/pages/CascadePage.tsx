import { useMemo, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import Icon from '../../icons'
import { useDataBase } from '../context'
import { formatMoment } from '../data'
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

const METHOD_OPTIONS = [{ label: 'POST', value: 'POST' }, { label: 'PUT', value: 'PUT' }]
const FREQ_OPTIONS = ['按日', '按周', '按月', '实时'].map((item) => ({ label: item, value: item }))

const EMPTY_TASK = { name: '', desc: '', biz: '', win: '按日' }
const EMPTY_RECEIVER = { apiName: '', datasetId: '', tableId: '', path: '/cascade/v1/', method: 'POST', freq: '按日' }

function taskStatus(task: { receivers: unknown[]; on: boolean }) {
  if (task.receivers.length === 0) return '待完善'
  return task.on ? '已启用' : '待启用'
}

export default function CascadePage() {
  const {
    cascadeTasks,
    cascadeRuns,
    datasets,
    tables,
    canEdit,
    createCascadeTask,
    updateCascadeTask,
    toggleCascadeTask,
    removeCascadeTask,
    addCascadeReceiver,
    removeCascadeReceiver,
    runCascadeTask,
  } = useDataBase()
  const { showToast } = useToast()

  const [view, setView] = useState<'tasks' | 'runs'>('tasks')
  const [newOpen, setNewOpen] = useState(false)
  const [newForm, setNewForm] = useState(EMPTY_TASK)
  const [configId, setConfigId] = useState<string | null>(null)
  const [nameEditing, setNameEditing] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [receiverOpen, setReceiverOpen] = useState(false)
  const [receiverForm, setReceiverForm] = useState(EMPTY_RECEIVER)
  const [runDetailId, setRunDetailId] = useState<string | null>(null)

  const task = cascadeTasks.find((item) => item.id === configId) ?? null
  const runDetail = cascadeRuns.find((item) => item.id === runDetailId) ?? null
  const publishedDatasets = datasets.filter((item) => item.st === '已发布')
  const receiverTables = useMemo(
    () => tables.filter((item) => item.ds === receiverForm.datasetId),
    [tables, receiverForm.datasetId],
  )

  const guard = () => {
    if (!canEdit) {
      showToast('当前账号只有查看权限', 'error')
      return false
    }
    return true
  }

  const submitNew = () => {
    if (!newForm.name.trim()) {
      showToast('任务名称必填', 'error')
      return
    }
    const created = createCascadeTask({
      name: newForm.name.trim(),
      desc: newForm.desc.trim() || '待补充说明',
      biz: newForm.biz.trim(),
      win: newForm.win,
    })
    setNewOpen(false)
    setNewForm(EMPTY_TASK)
    setConfigId(created.id)
    showToast('级联任务已创建，请配置接收 API')
  }

  const submitReceiver = () => {
    if (!task) return
    if (!receiverForm.datasetId || !receiverForm.tableId) {
      showToast('请选择来源数据集与成员表', 'error')
      return
    }
    if (!receiverForm.apiName.trim()) {
      showToast('API 名称必填', 'error')
      return
    }
    if (!receiverForm.path.trim().startsWith('/')) {
      showToast('接收地址须以 / 开头', 'error')
      return
    }
    addCascadeReceiver(task.id, {
      apiName: receiverForm.apiName.trim(),
      datasetId: receiverForm.datasetId,
      tableId: receiverForm.tableId,
      path: receiverForm.path.trim(),
      method: receiverForm.method,
      freq: receiverForm.freq,
    })
    setReceiverOpen(false)
    setReceiverForm(EMPTY_RECEIVER)
    showToast('接收 API 已添加')
  }

  return (
    <div className="content db-content">
      <DataPageHead title="跨域级联" />

      <DataToolbar>
        <div className="tabs is-segment db-segment" role="tablist" aria-label="级联视图">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'tasks'}
            className={`tabs-item${view === 'tasks' ? ' is-active' : ''}`}
            onClick={() => setView('tasks')}
          >
            级联任务<span className="tabs-badge">{cascadeTasks.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'runs'}
            className={`tabs-item${view === 'runs' ? ' is-active' : ''}`}
            onClick={() => setView('runs')}
          >
            运行记录<span className="tabs-badge">{cascadeRuns.length}</span>
          </button>
        </div>
        <span className="db-toolbar-end" />
        <Button type="button" variant="primary" onClick={() => guard() && setNewOpen(true)}>
          <Icon name="plus" size={14} />新建级联任务
        </Button>
      </DataToolbar>

      {view === 'tasks' ? (
        <SectionCard title="级联任务" extra={<span className="db-count">共 {cascadeTasks.length} 个</span>}>
          {cascadeTasks.length === 0 ? (
            <DataEmpty
              title="暂无级联任务"
              description="新建任务后配置接收 API，才能把数据推到上级域。"
              action={<Button type="button" variant="secondary" size="small" onClick={() => guard() && setNewOpen(true)}>新建级联任务</Button>}
            />
          ) : (
            <DataTable
              className="db-cascade-table"
              columns={[
                {
                  key: 'n',
                  title: '任务名称',
                  ellipsis: false,
                  render: (item) => (
                    <>
                      <span className="ds-table-strong">{item.n}</span>
                      <span className="db-id-sub">{item.id} · {item.biz} · {item.win}</span>
                    </>
                  ),
                },
                {
                  key: 'source',
                  title: '来源数据集 / 表',
                  render: (item) => {
                    const first = item.receivers[0]
                    return first
                      ? `${datasets.find((dataset) => dataset.id === first.datasetId)?.n ?? '—'} / ${tables.find((table) => table.id === first.tableId)?.n ?? '—'}`
                      : '未配置，点击配置添加接收 API'
                  },
                },
                { key: 'receivers', title: '接收 API 数', align: 'right', maxWidth: 110, render: (item) => item.receivers.length },
                { key: 'status', title: '状态', ellipsis: false, render: (item) => <DataStatusTag status={taskStatus(item)} /> },
                {
                  key: 'ops',
                  title: '操作',
                  width: 240,
                  ellipsis: false,
                  render: (item) => (
                    <div className="ds-table-actions db-cell-actions">
                      <Button
                        type="button"
                        variant="text" className="db-link"
                        onClick={() => {
                          setConfigId(item.id)
                          setNameEditing(false)
                          setNameDraft(item.n)
                        }}
                      >
                        配置
                      </Button>
                      <Button
                        type="button"
                        variant="text" className="db-link"
                        onClick={() => {
                          if (!guard()) return
                          const result = toggleCascadeTask(item.id)
                          showToast(result.message, result.ok ? 'success' : 'error')
                        }}
                      >
                        {item.on ? '暂停' : '启用'}
                      </Button>
                      <Button
                        type="button"
                        variant="text" tone="danger" className="db-link"
                        onClick={() => {
                          if (!guard()) return
                          removeCascadeTask(item.id)
                          showToast('级联任务已删除')
                        }}
                      >
                        删除
                      </Button>
                    </div>
                  ),
                },
              ]}
              empty={<DataEmpty title="暂无级联任务" description="新建任务后配置接收 API，才能把数据推到上级域。" />}
              rows={cascadeTasks}
              rowKey={(item) => item.id}
              stickyLast
            />
          )}
        </SectionCard>
      ) : (
        <SectionCard title="运行记录" extra={<span className="db-count">共 {cascadeRuns.length} 条</span>}>
          {cascadeRuns.length === 0 ? (
            <DataEmpty title="暂无运行记录" description="启用任务并试跑一次后，这里会记录水位与事实条数。" />
          ) : (
            <div className="ds-table-wrap">
              <table className="ds-table is-mini">
                <thead>
                  <tr>
                    <th>任务</th><th>运行日期</th><th>时间</th><th className="is-center">结果</th>
                    <th className="is-fixed-right is-center">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {cascadeRuns.map((run) => (
                    <tr key={run.id}>
                      <td className="ds-table-strong">{run.taskId} · {run.taskName}</td>
                      <td className="ds-table-muted">{formatMoment(run.at).slice(0, 10)}</td>
                      <td className="ds-table-muted">{formatMoment(run.at).slice(11)}</td>
                      <td className="is-center"><DataStatusTag status={run.status} /></td>
                      <td className="is-fixed-right is-center">
                        <Button type="button" variant="text" className="db-link" onClick={() => setRunDetailId(run.id)}>详情</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      )}

      <Modal
        open={newOpen}
        title="新建级联任务"
        onClose={() => setNewOpen(false)}
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setNewOpen(false)}>取消</Button>
          <Button type="button" variant="primary" onClick={submitNew}>确定</Button>
        </>}
      >
        <div className="db-form-grid">
          <Labelled label="任务名称" required>
            <input className="inp" value={newForm.name} onChange={(event) => setNewForm({ ...newForm, name: event.target.value })} placeholder="如 维修记录上行" />
          </Labelled>
          <Labelled label="业务域">
            <input className="inp" value={newForm.biz} onChange={(event) => setNewForm({ ...newForm, biz: event.target.value })} placeholder="如 二级维护" />
          </Labelled>
          <Labelled label="上送窗口">
            <Select value={newForm.win} options={['按日', '按月'].map((item) => ({ label: item, value: item }))} onChange={(value) => setNewForm({ ...newForm, win: String(value) })} />
          </Labelled>
          <Labelled label="说明" span>
            <textarea className="inp db-textarea" rows={3} value={newForm.desc} onChange={(event) => setNewForm({ ...newForm, desc: event.target.value })} placeholder="上行内容、接收方与口径（选填）" />
          </Labelled>
        </div>
      </Modal>

      <Dialog
        open={Boolean(task)}
        title={`配置级联任务 · ${task?.n ?? ''}`}
        onClose={() => setConfigId(null)}
        width="xl"
        footer={<Button type="button" variant="primary" onClick={() => setConfigId(null)}>完成</Button>}
      >
        {task && (
          <>
            <div className="db-actions db-cascade-config-head">
              <Button
                type="button"
                variant="secondary" size="small"
                onClick={() => {
                  if (!guard()) return
                  setNameDraft(task.n)
                  setNameEditing((previous) => !previous)
                }}
              >
                编辑名称
              </Button>
              <Button
                type="button"
                variant="primary" size="small"
                onClick={() => {
                  if (!guard()) return
                  setReceiverForm({ ...EMPTY_RECEIVER, datasetId: publishedDatasets[0]?.id ?? '', tableId: '' })
                  setReceiverOpen(true)
                }}
              >
                添加接收 API
              </Button>
              <span className="db-toolbar-end" />
              <Button
                type="button"
                variant="secondary" size="small"
                onClick={() => {
                  if (!guard()) return
                  const result = runCascadeTask(task.id)
                  showToast(result.message, result.ok ? 'success' : 'error')
                }}
              >
                试跑一次
              </Button>
            </div>

            {nameEditing && (
              <div className="db-inline-form db-cascade-inline">
                <Labelled label="任务名称" required>
                  <input className="inp" value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} />
                </Labelled>
                <div className="db-actions db-dialog-actions">
                  <Button type="button" variant="tertiary" size="small" onClick={() => setNameEditing(false)}>取消</Button>
                  <Button
                    type="button"
                    variant="primary" size="small"
                    onClick={() => {
                      if (!nameDraft.trim()) {
                        showToast('任务名称必填', 'error')
                        return
                      }
                      updateCascadeTask(task.id, { n: nameDraft.trim() })
                      setNameEditing(false)
                      showToast('任务名称已更新')
                    }}
                  >
                    确定
                  </Button>
                </div>
              </div>
            )}

            {task.receivers.length === 0 ? (
              <DataEmpty title="尚未配置接收 API" description="请点击「添加接收 API」，把本任务的成员表推到上级域的对应接口。" />
            ) : (
              <div className="ds-table-wrap">
                <table className="ds-table is-mini">
                  <thead>
                    <tr>
                      <th>API 名称</th><th>来源数据集</th><th>成员表</th><th>请求</th><th>运行频次</th>
                      <th className="is-fixed-right is-center">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {task.receivers.map((receiver) => (
                      <tr key={receiver.id}>
                        <td className="ds-table-strong">{receiver.apiName}</td>
                        <td className="ds-table-muted">{datasets.find((dataset) => dataset.id === receiver.datasetId)?.n ?? '—'}</td>
                        <td className="ds-table-muted">{tables.find((table) => table.id === receiver.tableId)?.n ?? '—'}</td>
                        <td className="ds-table-muted">{receiver.method} {receiver.path}</td>
                        <td className="ds-table-muted">{receiver.freq}</td>
                        <td className="is-fixed-right is-center">
                          <Button
                            type="button"
                            variant="text" tone="danger" className="db-link"
                            onClick={() => {
                              if (!guard()) return
                              removeCascadeReceiver(task.id, receiver.id)
                              showToast('已移除接收 API')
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

            {receiverOpen && (
              <div className="db-inline-form db-cascade-inline">
                <div className="db-form-grid">
                  <Labelled label="来源数据集" required>
                    <Select
                      value={receiverForm.datasetId}
                      options={publishedDatasets.map((dataset) => ({ label: dataset.n, value: dataset.id }))}
                      onChange={(value) => setReceiverForm({ ...receiverForm, datasetId: String(value), tableId: '' })}
                    />
                  </Labelled>
                  <Labelled label="成员表" required>
                    <Select
                      value={receiverForm.tableId}
                      options={receiverTables.map((table) => ({ label: `${table.n}（${table.tbl}）`, value: table.id }))}
                      onChange={(value) => setReceiverForm({ ...receiverForm, tableId: String(value) })}
                      placeholder="选择成员表"
                    />
                  </Labelled>
                  <Labelled label="API 名称" required>
                    <input className="inp" value={receiverForm.apiName} onChange={(event) => setReceiverForm({ ...receiverForm, apiName: event.target.value })} placeholder="如 三检数据上行接口" />
                  </Labelled>
                  <Labelled label="接收地址" required>
                    <input className="inp" value={receiverForm.path} onChange={(event) => setReceiverForm({ ...receiverForm, path: event.target.value })} />
                  </Labelled>
                  <Labelled label="请求方法" required>
                    <Select value={receiverForm.method} options={METHOD_OPTIONS} onChange={(value) => setReceiverForm({ ...receiverForm, method: String(value) })} />
                  </Labelled>
                  <Labelled label="运行频次">
                    <Select value={receiverForm.freq} options={FREQ_OPTIONS} onChange={(value) => setReceiverForm({ ...receiverForm, freq: String(value) })} />
                  </Labelled>
                </div>
                <p className="db-hint"><Icon name="info-circle" size={14} />只允许选择已发布且包含可用成员表的数据集；接收地址由上级域提供。</p>
                <div className="db-actions db-dialog-actions">
                  <Button type="button" variant="tertiary" size="small" onClick={() => setReceiverOpen(false)}>取消</Button>
                  <Button type="button" variant="primary" size="small" onClick={submitReceiver}>确定</Button>
                </div>
              </div>
            )}
          </>
        )}
      </Dialog>

      <Dialog
        open={Boolean(runDetail)}
        title={`运行详情 · ${runDetail?.id ?? ''}`}
        onClose={() => setRunDetailId(null)}
        width="md"
        footer={<Button type="button" variant="tertiary" onClick={() => setRunDetailId(null)}>关闭</Button>}
      >
        {runDetail && (
          <>
            <p className="db-muted">{runDetail.note}</p>
            <div className="db-read-grid">
              <ReadField label="任务">{runDetail.taskId} · {runDetail.taskName}</ReadField>
              <ReadField label="时间">{formatMoment(runDetail.at)}</ReadField>
              <ReadField label="结果"><DataStatusTag status={runDetail.status} /></ReadField>
              <ReadField label="水位">{formatMoment(runDetail.water)}</ReadField>
              <ReadField label="事实条数">{runDetail.fact}</ReadField>
              <ReadField label="耗时">{runDetail.dur}</ReadField>
            </div>
          </>
        )}
      </Dialog>
    </div>
  )
}
