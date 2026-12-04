import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, DataTable, Dropdown, Input, Modal, Select, Textarea, Tooltip, message } from '../../../components/ds'
import { Card, Empty, Field, PageHead, Status, TableBlock } from '../../components/ui'
import { useData } from '../../data/store'
import {
  formatMinute,
  latestRun,
  listManagedSources,
  listRegisteredSources,
  taskEndpoints,
  taskStatusLabel,
} from '../../data/selectors'
import type { FlowNode, IntegrationTask } from '../../data/types'

export default function IntegrationPage() {
  const { state, patch, audit } = useData()
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('全部状态')
  const [sourceFilter, setSourceFilter] = useState('全部来源')
  const [outputFilter, setOutputFilter] = useState('全部输出数据集')
  const [ownerFilter, setOwnerFilter] = useState('全部负责人')
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')

  const sources = [...listRegisteredSources(state), ...listManagedSources(state)]

  const tasks = state.tasks.filter((task) => {
    const hitKeyword =
      !keyword || task.n.includes(keyword) || task.id.toLowerCase().includes(keyword.toLowerCase())
    const hitStatus = statusFilter === '全部状态' || taskStatusLabel(task.st) === statusFilter
    const hitSource = sourceFilter === '全部来源' || task.src.startsWith(sourceFilter)
    const hitOutput = outputFilter === '全部输出数据集' || task.dst.startsWith(outputFilter)
    const hitOwner = ownerFilter === '全部负责人' || task.owner === ownerFilter
    return hitKeyword && hitStatus && hitSource && hitOutput && hitOwner
  })

  const setStatus = (task: IntegrationTask, st: string) => {
    patch(
      'tasks',
      state.tasks.map((t) => (t.id === task.id ? { ...t, st } : t)),
    )
    message.success(`${task.n}：${st === '运行中' ? '已启用' : st === '已暂停' ? '已暂停' : '已转为草稿'}`)
  }

  const duplicateTask = (task: IntegrationTask) => {
    const copy: IntegrationTask = {
      ...task,
      id: `JOB-${String(state.tasks.length + 12).padStart(4, '0')}`,
      n: `${task.n}（副本）`,
      st: '草稿',
      records: [],
      runs: 0,
      last: '—',
      wm: '—',
    }
    patch('tasks', [...state.tasks, copy])
    message.success(`已复制为「${copy.n}」`)
  }

  const removeTask = (task: IntegrationTask) => {
    patch(
      'tasks',
      state.tasks.filter((t) => t.id !== task.id),
    )
    message.success(`已移除「${task.n}」`)
  }

  const createTask = () => {
    if (!newName.trim()) {
      message.warning('请填写任务名称')
      return
    }
    const source = listRegisteredSources(state)[0]
    const object = source?.objects[0]
    const target = state.catalog.groups.find((g) => g.st === '草稿') ?? state.catalog.groups[0]
    const stamp = Date.now().toString(36)
    const nodes: FlowNode[] = [
      {
        id: `n-${stamp}-a`,
        type: 'source',
        t: `来源 · ${object?.n ?? 'car'}`,
        x: 40,
        y: 100,
        config: {
          sourceId: source?.id ?? '',
          object: object?.id ?? '',
          fields: object?.cols ?? [],
          readMode: 'snapshot',
          logic: 'AND',
          conditions: [],
        },
      },
      {
        id: `n-${stamp}-b`,
        type: 'dedup',
        t: '按业务键保留最新',
        x: 310,
        y: 100,
        config: { keys: object?.cols.slice(0, 1) ?? [], nullKey: 'isolate' },
      },
      {
        id: `n-${stamp}-c`,
        type: 'output',
        t: '标准表输出',
        x: 600,
        y: 100,
        config: {
          datasetId: target?.id ?? '',
          table: `review_${(object?.n ?? 'table').replace(/[^a-zA-Z0-9_]/g, '_')}`,
          keyFields: object?.cols.slice(0, 1) ?? [],
          write: 'replace',
        },
      },
    ]
    const task: IntegrationTask = {
      id: `JOB-${String(state.tasks.length + 12).padStart(4, '0')}`,
      n: newName.trim(),
      src: `${source?.n ?? '—'} / ${object?.n ?? '—'}`,
      dst: `${target?.n ?? '—'} / review_${object?.n ?? 'table'}`,
      ver: 'v1',
      st: '草稿',
      trig: '每天 02:00 · Asia/Shanghai',
      last: '—',
      wm: '—',
      owner: '产研主管',
      runs: 0,
      lastOk: null,
      cron: '0 2 * * *',
      trigMode: '定期执行',
      identity: '系统按任务托管',
      tz: 'Asia/Shanghai',
      rmode: '全量（快照）',
      overlap: '跳过（上一批未结束时）',
      onerr: '好行继续并标记部分成功',
      graph: { nodes, edges: [{ from: nodes[0].id, to: nodes[1].id }, { from: nodes[1].id, to: nodes[2].id }] },
      records: [],
      dirty: true,
    }
    patch('tasks', [...state.tasks, task])
    audit('新建集成任务', task.id, { name: task.n })
    setCreateOpen(false)
    setNewName('')
    setNewDesc('')
    navigate(`/data/integration/${task.id}`)
  }

  return (
    <div className="dp-page">
      <PageHead crumb="数据底座" title="数据集成" />

      <div className="dp-toolbar">
        <Input value={keyword} onChange={setKeyword} placeholder="任务名称 / 编号" ariaLabel="任务名称或编号" />
        <div style={{ width: 130 }}>
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            ariaLabel="状态"
            options={['全部状态', '草稿', '已启用', '已暂停'].map((s) => ({ label: s, value: s }))}
          />
        </div>
        <div style={{ width: 160 }}>
          <Select
            value={sourceFilter}
            onChange={setSourceFilter}
            ariaLabel="来源"
            options={[
              { label: '全部来源', value: '全部来源' },
              ...sources.map((s) => ({ label: s.n, value: s.n })),
            ]}
          />
        </div>
        <div style={{ width: 180 }}>
          <Select
            value={outputFilter}
            onChange={setOutputFilter}
            ariaLabel="输出数据集"
            options={[
              { label: '全部输出数据集', value: '全部输出数据集' },
              ...state.catalog.groups.map((g) => ({ label: g.n, value: g.n })),
            ]}
          />
        </div>
        <div style={{ width: 140 }}>
          <Select
            value={ownerFilter}
            onChange={setOwnerFilter}
            ariaLabel="负责人"
            options={[
              { label: '全部负责人', value: '全部负责人' },
              ...Array.from(new Set(state.tasks.map((t) => t.owner))).map((o) => ({ label: o, value: o })),
            ]}
          />
        </div>
        <Button variant="primary" onClick={() => message.success(`已按条件查询：${tasks.length} 个任务`)}>
          查询
        </Button>
        <Button
          onClick={() => {
            setKeyword('')
            setStatusFilter('全部状态')
            setSourceFilter('全部来源')
            setOutputFilter('全部输出数据集')
            setOwnerFilter('全部负责人')
          }}
        >
          重置
        </Button>
        <div className="dp-toolbar-spacer" />
        <Button variant="primary" icon="plus" onClick={() => setCreateOpen(true)}>
          新建任务
        </Button>
      </div>

      <Card flush>
        <TableBlock>
          <DataTable
            columns={[
              {
                key: 'n',
                title: '任务名称',
                ellipsis: false,
                render: (task) => (
                  <span className="ds-cell-stack">
                    <strong>{task.n}</strong>
                    <small className="dp-mono">{task.id}</small>
                  </span>
                ),
              },
              {
                key: 'src',
                title: '来源表',
                width: 168,
                ellipsis: false,
                render: (task) => {
                  const endpoints = taskEndpoints(task, sources, state.catalog)
                  return (
                    <Button
                      variant="text"
                      size="small"
                      className="dp-mono dp-cell-clip"
                      style={{ maxWidth: 132 }}
                      onClick={() => navigate(`/data/integration/${task.id}`)}
                    >
                      {endpoints.sourceLabel}
                    </Button>
                  )
                },
              },
              {
                key: 'dst',
                title: '输出位置',
                width: 196,
                ellipsis: false,
                render: (task) => {
                  const endpoints = taskEndpoints(task, sources, state.catalog)
                  return (
                    <Button variant="text" size="small" onClick={() => navigate(`/data/integration/${task.id}`)}>
                      <span className="ds-cell-stack">
                        <span>配置输出：{endpoints.groupName}</span>
                        <small>成员表：{endpoints.tableName}</small>
                      </span>
                    </Button>
                  )
                },
              },
              {
                key: 'st',
                title: '状态',
                width: 96,
                ellipsis: false,
                render: (task) => <Status value={taskStatusLabel(task.st)} />,
              },
              {
                key: 'mode',
                title: '读取 / 执行方式',
                width: 156,
                ellipsis: false,
                render: (task) => {
                  const endpoints = taskEndpoints(task, sources, state.catalog)
                  return (
                    <span className="ds-cell-stack">
                      <span>
                        读取：{endpoints.readLabel}
                        <Tooltip content={`${endpoints.sourceLabel}：${endpoints.readLabel}读取`}>
                          <span
                            className="dp-muted"
                            style={{ marginLeft: 4 }}
                            role="img"
                            aria-label={`说明：${endpoints.sourceLabel}`}
                          >
                            ?
                          </span>
                        </Tooltip>
                      </span>
                      <small>执行：{endpoints.execLabel}</small>
                    </span>
                  )
                },
              },
              {
                key: 'last',
                title: '最近运行',
                width: 132,
                ellipsis: false,
                render: (task) => {
                  const run = latestRun(task)
                  return (
                    <span className="ds-cell-stack">
                      <span className="dp-mono">{task.last === '—' ? '—' : formatMinute(task.last)}</span>
                      {run ? <small>{run.st}</small> : null}
                    </span>
                  )
                },
              },
              { key: 'owner', title: '负责人', width: 88 },
              {
                key: 'actions',
                title: '操作',
                width: 236,
                ellipsis: false,
                render: (task) => {
                  const enabled = task.st === '运行中'
                  return (
                    <span className="ds-table-actions">
                      <Button variant="text" size="small" onClick={() => navigate(`/data/integration/${task.id}`)}>
                        {enabled ? '查看编排' : '编排任务'}
                      </Button>
                      <Button variant="text" size="small" onClick={() => navigate(`/data/integration/${task.id}`)}>
                        运行设置
                      </Button>
                      <Button variant="text" size="small" onClick={() => navigate(`/data/integration/${task.id}`)}>
                        运行记录
                      </Button>
                      <Dropdown
                        ariaLabel="更多操作"
                        items={[
                          {
                            key: 'run',
                            label: '立即运行',
                            icon: 'play',
                            disabled: !enabled,
                            onSelect: () =>
                              message.success(`已提交「${task.n}」立即运行，请在运行记录查看批次`),
                          },
                          {
                            key: 'replay',
                            label: '历史回算',
                            icon: 'refresh',
                            onSelect: () =>
                              message.info('历史回算：按当前配置重跑指定区间；结果写入新批次，不改历史批次'),
                          },
                          {
                            key: 'pause',
                            label: enabled ? '暂停' : '启用',
                            icon: 'toggle-right',
                            onSelect: () => setStatus(task, enabled ? '已暂停' : '运行中'),
                          },
                          { key: 'copy', label: '复制任务', icon: 'copy', onSelect: () => duplicateTask(task) },
                          {
                            key: 'rename',
                            label: '改名',
                            icon: 'edit',
                            onSelect: () => navigate(`/data/integration/${task.id}`),
                          },
                          { key: 'del', divider: true },
                          {
                            key: 'remove',
                            label: '移除任务',
                            icon: 'trash',
                            danger: true,
                            onSelect: () => removeTask(task),
                          },
                        ]}
                      >
                        <Button variant="text" size="small">
                          更多 ▾
                        </Button>
                      </Dropdown>
                    </span>
                  )
                },
              },
            ]}
            rows={tasks}
            rowKey={(task) => task.id}
            minWidth={1040}
            empty={<Empty text="没有匹配的集成任务" />}
          />
        </TableBlock>
      </Card>

      <Modal
        open={createOpen}
        title="新建数据集成任务"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button onClick={() => setCreateOpen(false)}>取消</Button>
            <Button variant="primary" onClick={createTask}>
              确定
            </Button>
          </>
        }
      >
        <Field label="任务名称" required>
          <Input value={newName} onChange={setNewName} />
        </Field>
        <Field label="任务说明（选填）">
          <Textarea rows={3} value={newDesc} onChange={setNewDesc} ariaLabel="任务说明" />
        </Field>
        <div className="dp-note">
          新建后进入编排工作区：默认给出来源 → 按业务键保留最新 → 标准表输出三个节点，按需增删。
        </div>
      </Modal>
    </div>
  )
}
