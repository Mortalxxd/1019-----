import { useState } from 'react'
import { Button, DataTable, Input, Modal, Select, Textarea, message } from '../../../components/ds'
import { Card, Empty, Field, Note, PageHead, Status, TableBlock } from '../../components/ui'
import { useData } from '../../data/store'
import type { CascadeDef } from '../../data/types'

export default function CascadePage() {
  const { state, patch, audit } = useData()
  const cascade = state.cascade
  const [tab, setTab] = useState<'defs' | 'runs'>('defs')
  const [configTarget, setConfigTarget] = useState<CascadeDef | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newSource, setNewSource] = useState('')
  const [targetApi, setTargetApi] = useState('')
  const [targetMode, setTargetMode] = useState('按业务键增量')

  const saveCascade = (next: Partial<typeof cascade>) => patch('cascade', { ...cascade, ...next })

  const runRows = (cascade.RUNS ?? []) as Array<Record<string, unknown>>
  const facts = (cascade.FACTS ?? []) as Array<Record<string, unknown>>

  return (
    <div className="dp-page">
      <PageHead crumb="数据底座" title="数据级联" />

      <div className="dp-toolbar">
        <div className="dp-segmented" role="group" aria-label="级联视图">
          <button type="button" className={tab === 'defs' ? 'is-active' : ''} onClick={() => setTab('defs')}>
            级联任务
          </button>
          <button type="button" className={tab === 'runs' ? 'is-active' : ''} onClick={() => setTab('runs')}>
            运行记录
          </button>
        </div>
        <div className="dp-toolbar-spacer" />
        <Button variant="primary" icon="plus" onClick={() => setCreateOpen(true)}>
          新建级联任务
        </Button>
      </div>

      {tab === 'defs' ? (
        <Card flush>
          <TableBlock>
            <DataTable
              columns={[
                {
                  key: 'n',
                  title: '任务名称',
                  width: 200,
                  ellipsis: false,
                  render: (def) => (
                    <span className="ds-cell-stack">
                      <strong>{def.n}</strong>
                      <small className="dp-mono">{def.id}</small>
                    </span>
                  ),
                },
                {
                  key: 'source',
                  title: '来源数据集 / 表',
                  ellipsis: false,
                  render: (def) =>
                    def.needsSetup ? (
                      <Button variant="text" size="small" onClick={() => setConfigTarget(def)}>
                        未配置，点击配置添加接收API
                      </Button>
                    ) : (
                      def.sourceDatasetId ?? '—'
                    ),
                },
                { key: 'targets', title: '接收API数', width: 120, kind: 'stat', render: (def) => def.targets.length },
                {
                  key: 'on',
                  title: '状态',
                  width: 110,
                  ellipsis: false,
                  render: (def) => <Status value={def.on ? '已启用' : '待完善'} />,
                },
                {
                  key: 'actions',
                  title: '操作',
                  width: 180,
                  ellipsis: false,
                  render: (def) => (
                    <span className="ds-table-actions">
                      <Button variant="text" size="small" onClick={() => setConfigTarget(def)}>
                        配置
                      </Button>
                      <Button
                        variant="text"
                        size="small"
                        disabled={def.needsSetup}
                        onClick={() => {
                          saveCascade({
                            DEFS: cascade.DEFS.map((d) =>
                              d.id === def.id ? { ...d, on: !d.on, configRevision: (d.configRevision ?? 0) + 1 } : d,
                            ),
                          })
                          audit(def.on ? '停用级联任务' : '启用级联任务', def.id)
                          message.success(def.on ? '已停用级联任务' : '已启用级联任务')
                        }}
                      >
                        {def.on ? '停用' : '启用'}
                      </Button>
                      <Button
                        variant="text"
                        size="small"
                        tone="danger"
                        onClick={() => {
                          saveCascade({ DEFS: cascade.DEFS.filter((d) => d.id !== def.id) })
                          message.success(`已删除「${def.n}」`)
                        }}
                      >
                        删除
                      </Button>
                    </span>
                  ),
                },
              ]}
              rows={cascade.DEFS}
              rowKey={(def) => def.id}
              minWidth={820}
              empty={<Empty text="暂无级联任务" />}
            />
          </TableBlock>
        </Card>
      ) : (
        <Card title="运行记录" flush>
          <TableBlock>
            <DataTable
              columns={[
                {
                  key: 'batch',
                  title: '批次',
                  width: 180,
                  render: (row) => (
                    <span className="dp-mono">{String(row.rcpt ?? row.batch ?? row.key ?? '—')}</span>
                  ),
                },
                { key: 'task', title: '任务', width: 200, render: (row) => String(row.task ?? row.to ?? '—') },
                {
                  key: 'at',
                  title: '时间',
                  width: 170,
                  render: (row) => <span className="dp-mono">{String(row.at ?? '—')}</span>,
                },
                { key: 'n', title: '上行条数', width: 110, kind: 'stat', render: (row) => String(row.n ?? row.rev ?? '—') },
                {
                  key: 'res',
                  title: '结果',
                  width: 100,
                  ellipsis: false,
                  render: (row) => <Status value={String(row.res ?? row.st ?? '—')} />,
                },
                {
                  key: 'dig',
                  title: '说明',
                  ellipsis: false,
                  render: (row) => <span className="dp-muted">{String(row.dig ?? row.note ?? '—')}</span>,
                },
              ]}
              rows={runRows.length ? runRows : facts}
              rowKey={(row) => String(row.key ?? row.rcpt ?? row.batch ?? '—')}
              minWidth={860}
              stickyLast={false}
              empty={<Empty text="暂无运行记录：任务启用并试跑后记录实际批次" />}
            />
          </TableBlock>
        </Card>
      )}

      <Note>
        级联只做<b>按需上行</b>：出域前按授权白名单裁剪字段与企业范围；接收方回执与批次一并留存，不覆盖历史。
      </Note>

      <Modal
        open={Boolean(configTarget)}
        title={`配置级联任务 · ${configTarget?.n ?? ''}`}
        size="lg"
        onClose={() => setConfigTarget(null)}
        footer={
          <>
            <Button onClick={() => setConfigTarget(null)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!configTarget) return
                if (!newSource) {
                  message.warning('请选择来源数据集')
                  return
                }
                if (!targetApi) {
                  message.warning('请选择接收 API')
                  return
                }
                const api = state.services.APIS.find((a) => a.id === targetApi)
                saveCascade({
                  DEFS: cascade.DEFS.map((d) =>
                    d.id === configTarget.id
                      ? {
                          ...d,
                          needsSetup: false,
                          sourceDatasetId: newSource,
                          configRevision: (d.configRevision ?? 0) + 1,
                          targets: [
                            ...d.targets,
                            { apiId: targetApi, apiName: api?.n, path: api?.path, mode: targetMode },
                          ],
                        }
                      : d,
                  ),
                })
                setConfigTarget(null)
                setTargetApi('')
                message.success('已添加接收 API：启用后按配置上行')
              }}
            >
              保存接收 API
            </Button>
          </>
        }
      >
        {configTarget ? (
          <>
            <div className="dp-form-grid">
              <Field label="来源数据集" required full>
                <Select
                  value={newSource}
                  onChange={setNewSource}
                  options={state.catalog.groups
                    .filter((g) => g.st === '已发布')
                    .map((g) => ({ label: g.n, value: g.id }))}
                />
              </Field>
              <Field label="接收 API" required>
                <Select
                  value={targetApi}
                  onChange={setTargetApi}
                  options={state.services.APIS.map((a) => ({ label: `${a.n}（${a.path}）`, value: a.id }))}
                />
              </Field>
              <Field label="上行方式">
                <Select
                  value={targetMode}
                  onChange={setTargetMode}
                  options={['按业务键增量', '全量快照'].map((m) => ({ label: m, value: m }))}
                />
              </Field>
            </div>
            {configTarget.targets.length ? (
              <div style={{ marginTop: 12 }}>
                <DataTable
                  columns={[
                    {
                      key: 'apiName',
                      title: '接收 API',
                      width: 200,
                      render: (target) => target.apiName ?? target.apiId ?? '—',
                    },
                    { key: 'path', title: '路径', render: (target) => <span className="dp-mono">{target.path ?? '—'}</span> },
                    { key: 'mode', title: '上行方式', width: 140, render: (target) => target.mode ?? '—' },
                  ]}
                  rows={configTarget.targets}
                  rowKey={(target) => target.apiId ?? ''}
                  minWidth={560}
                  stickyLast={false}
                />
              </div>
            ) : null}
          </>
        ) : null}
      </Modal>

      <Modal
        open={createOpen}
        title="新建级联任务"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!newName.trim()) {
                  message.warning('请填写任务名称')
                  return
                }
                const def: CascadeDef = {
                  id: `CD-${String(cascade.DEFS.length + 1).padStart(2, '0')}`,
                  n: newName.trim(),
                  desc: '',
                  on: false,
                  configRevision: 1,
                  targets: [],
                  needsSetup: true,
                }
                saveCascade({ DEFS: [...cascade.DEFS, def] })
                setCreateOpen(false)
                setNewName('')
                message.success('已新建级联任务：请配置接收 API 后再启用')
              }}
            >
              保存任务
            </Button>
          </>
        }
      >
        <Field label="任务名称" required>
          <Input value={newName} onChange={setNewName} />
        </Field>
        <Field label="任务说明">
          <Textarea rows={3} placeholder="例如：企业三检记录按日上行至市级平台" ariaLabel="级联任务说明" />
        </Field>
      </Modal>
    </div>
  )
}
