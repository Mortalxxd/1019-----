import { useMemo, useState, type ReactNode } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import Icon from '../../icons'
import { useDataBase, type SourceDraft } from '../context'
import {
  CHARSET_OPTIONS,
  DATABASE_KINDS,
  SCOPE_OPTIONS,
  SSL_OPTIONS,
  formatMoment,
  scopeLabel,
} from '../data'
import type { ConnectionTest, DataSource } from '../types'
import {
  DataEmpty,
  DataPageHead,
  DataStatusTag,
  DataTable,
  DataToolbar,
  Labelled,
  Modal,
  SectionCard,
} from '../ui'

const EMPTY_DRAFT: SourceDraft = {
  name: '',
  scope: 'ext',
  kind: 'MySQL',
  host: '',
  port: 3306,
  database: '',
  user: '',
  ssl: '关闭',
  charset: '默认',
}

/** 字段清单：`字段名 类型` 用顿号连接，供「字段与类型」列展示（该列允许换行）。 */
function formatFields(columns: Array<{ name: string; type: string }>): string {
  return columns.map((column) => `${column.name} ${column.type}`).join('、')
}

export default function DataSourcePage() {
  const { sources, operator, canEdit, createSource, updateSource, testSource, readStructure, toggleSource } = useDataBase()
  const { showToast } = useToast()
  const [keyword, setKeyword] = useState('')
  const [applied, setApplied] = useState('')
  const [selectedId, setSelectedId] = useState(sources[0]?.id ?? '')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState('')
  const [draft, setDraft] = useState<SourceDraft>(EMPTY_DRAFT)
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [testResult, setTestResult] = useState<ConnectionTest | null>(null)

  const filtered = useMemo(() => {
    const needle = applied.trim().toLowerCase()
    if (!needle) return sources
    return sources.filter((source) => `${source.name}${source.host}${source.database}`.toLowerCase().includes(needle))
  }, [applied, sources])

  const selected = sources.find((source) => source.id === selectedId) ?? filtered[0] ?? sources[0]

  const openCreate = () => {
    if (!canEdit) {
      showToast('当前账号只有查看权限', 'error')
      return
    }
    setEditingId('')
    setDraft(EMPTY_DRAFT)
    setPassword('')
    setFormError('')
    setFormOpen(true)
  }

  const openEdit = (source: DataSource) => {
    if (!canEdit) {
      showToast('当前账号只有查看权限', 'error')
      return
    }
    setEditingId(source.id)
    setDraft({
      name: source.name,
      scope: source.scope,
      kind: source.kind,
      host: source.host,
      port: source.port,
      database: source.database,
      user: source.user,
      ssl: source.ssl,
      charset: source.charset,
    })
    setPassword('')
    setFormError('')
    setFormOpen(true)
  }

  const validate = () => {
    if (!draft.name.trim()) return '请填写连接名称'
    if (!draft.host.trim()) return '请填写主机 / IP'
    if (!Number.isFinite(draft.port) || draft.port <= 0 || draft.port > 65535) return '端口需在 1 - 65535 之间'
    if (!draft.database.trim()) return '请填写初始数据库'
    if (!draft.user.trim()) return '请填写用户名'
    if (!editingId && !password.trim()) return '请填写连接密码'
    return ''
  }

  const submit = () => {
    const message = validate()
    if (message) {
      setFormError(message)
      return
    }
    if (editingId) {
      updateSource(editingId, { ...draft, status: '待测试', pendingConfig: true })
      showToast('数据源配置已保存，待重新测试连接')
    } else {
      const created = createSource(draft)
      setSelectedId(created.id)
      showToast('数据源已登记，请测试连接')
    }
    setFormOpen(false)
  }

  const handleTest = (source: DataSource) => {
    if (!canEdit) {
      showToast('当前账号只有查看权限', 'error')
      return
    }
    const result = testSource(source.id)
    setTestResult(result)
  }

  const handleRead = (source: DataSource) => {
    if (!canEdit) {
      showToast('当前账号只有查看权限', 'error')
      return
    }
    const result = readStructure(source.id)
    if (!result.ok) {
      showToast(result.message ?? '读取失败', 'error')
      return
    }
    showToast(`已读取 ${result.count} 张可用数据表`)
  }

  /** 连接信息两列 KV：走统一 DataTable，避免各页手写 <table> 导致样式与对齐漂移。 */
  const connRows: Array<{ label: string; value: ReactNode }> = selected
    ? [
        { label: '主机 / 地址', value: selected.host || '—' },
        { label: '端口', value: selected.port || '—' },
        { label: '初始数据库', value: selected.database || '—' },
        { label: '用户名', value: selected.user || '—' },
        { label: 'SSL', value: selected.ssl },
        { label: '字符集', value: selected.charset },
        { label: '最近测试', value: formatMoment(selected.lastTested) },
        { label: '待生效配置', value: selected.pendingConfig ? <DataStatusTag status="待测试" /> : '无' },
        { label: '可用数据表', value: selected.objects.length > 0 ? `${selected.objects.length} 张` : '尚未读取' },
      ]
    : []

  /** 表结构行：补一个 `fieldCount` 供「字段数」列直接取值，字段清单交给 render。 */
  const structureRows = (selected?.objects ?? []).map((object) => ({ ...object, fieldCount: object.columns.length }))

  return (
    <div className="content db-content">
      <DataPageHead title="数据源管理" />

      <DataToolbar>
        <label className="inp db-search">
          <Icon name="search" size={14} />
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && setApplied(keyword)}
            placeholder="连接名称 / 地址"
            aria-label="搜索数据源"
          />
        </label>
        <Button type="button" variant="primary" onClick={() => setApplied(keyword)}>查询</Button>
        {applied && (
          <Button
            type="button"
            onClick={() => {
              setKeyword('')
              setApplied('')
            }}
          >
            清除筛选
          </Button>
        )}
        <span className="db-toolbar-end" />
        <Button type="button" variant="primary" onClick={openCreate}>
          <Icon name="plus" size={14} />新增数据源
        </Button>
      </DataToolbar>

      <SectionCard title="数据源" extra={<span className="db-count">共 {filtered.length} 个</span>}>
        {filtered.length === 0 ? (
          <DataEmpty title="没有匹配的数据源" description="换个关键字，或登记一个新的数据源。" />
        ) : (
          <DataTable
            className="db-source-table"
            columns={[
              {
                key: 'name',
                title: '连接名称',
                render: (source) => (
                  <Button type="button" variant="text" className="db-link" onClick={() => setSelectedId(source.id)}>
                    {source.name}
                  </Button>
                ),
              },
              { key: 'kind', title: '类型', className: 'ds-table-muted' },
              { key: 'status', title: '状态', render: (source) => <DataStatusTag status={source.status} /> },
            ]}
            empty={<DataEmpty title="没有匹配的数据源" description="换个关键字，或登记一个新的数据源。" />}
            onRowClick={(source) => setSelectedId(source.id)}
            rowClassName={(source) => (source.id === selected?.id ? 'is-selected db-row' : 'db-row')}
            rowKey={(source) => source.id}
            rows={filtered}
          />
        )}
      </SectionCard>

      {selected && (
        <SectionCard
          title={selected.name}
          description={`${scopeLabel(selected.scope)} · ${selected.kind} · 负责人 ${selected.owner}`}
          extra={
            <div className="db-actions">
              <Button type="button" variant="secondary" size="small" onClick={() => openEdit(selected)}>编辑</Button>
              <Button type="button" variant="secondary" size="small" onClick={() => handleTest(selected)}>测试连接</Button>
              <Button type="button" variant="secondary" size="small" onClick={() => handleRead(selected)}>读取表结构</Button>
              <Button
                variant="secondary"
                size="small"
                tone={selected.status === '已停用' ? undefined : 'danger'}
                onClick={() => {
                  if (!canEdit) {
                    showToast('当前账号只有查看权限', 'error')
                    return
                  }
                  toggleSource(selected.id)
                  showToast(selected.status === '已停用' ? '数据源已启用' : '数据源已停用')
                }}
              >
                {selected.status === '已停用' ? '启用' : '停用'}
              </Button>
            </div>
          }
        >
          <div className="db-detail">
            <div className="db-detail-col">
              <h3 className="db-section-title">连接信息</h3>
              <DataTable
                className="db-conn-table"
                columns={[
                  { key: 'label', title: '连接信息', className: 'ds-table-muted', ellipsis: false },
                  { key: 'value', title: '值', ellipsis: false },
                ]}
                rows={connRows}
                rowKey={(row) => row.label}
                stickyFirst={false}
                pageSize={connRows.length}
              />
            </div>

            <div className="db-detail-col db-detail-wide">
              <h3 className="db-section-title">表结构</h3>
              {selected.objects.length === 0 ? (
                <DataEmpty
                  title="尚未读取表结构"
                  description="完成连接测试后点「读取表结构」，这里会列出可用数据表与字段。"
                  action={<Button type="button" variant="secondary" size="small" onClick={() => handleRead(selected)}>读取表结构</Button>}
                />
              ) : (
                <DataTable
                  className="db-structure"
                  columns={[
                    { key: 'schema', title: 'Schema', className: 'ds-table-muted', width: 90 },
                    { key: 'name', title: '表名', className: 'ds-table-strong', width: 180 },
                    {
                      key: 'fields',
                      title: '字段与类型',
                      className: 'ds-table-muted db-fields',
                      ellipsis: false,
                      render: (object) => formatFields(object.columns),
                    },
                    { key: 'fieldCount', title: '字段数', align: 'right', width: 90, className: 'ds-table-num' },
                  ]}
                  rows={structureRows}
                  rowKey={(object) => object.id}
                  stickyFirst={false}
                  pageSize={Math.max(1, structureRows.length)}
                  minWidth={520}
                />
              )}
            </div>
          </div>
        </SectionCard>
      )}

      <Modal
        open={formOpen}
        title={editingId ? '编辑数据源' : '新增数据源'}
        description="连接凭据只保存在本地评审数据里，生产环境由连接服务托管。"
        onClose={() => setFormOpen(false)}
        width="lg"
        footer={
          <>
            <Button type="button" variant="tertiary" onClick={() => setFormOpen(false)}>取消</Button>
            <Button type="button" variant="primary" onClick={submit}>确定</Button>
          </>
        }
      >
        {formError && <div className="lc-inline-error">{formError}</div>}
        <div className="db-form-grid">
          <Labelled label="连接名称" required>
            <label className="inp"><input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} aria-label="连接名称" /></label>
          </Labelled>
          <Labelled label="来源类别" required>
            <Select ariaLabel="来源类别" value={draft.scope} options={SCOPE_OPTIONS} onChange={(value) => setDraft({ ...draft, scope: String(value) })} />
          </Labelled>
          <Labelled label="数据库类型" required>
            <Select ariaLabel="数据库类型" value={draft.kind} options={DATABASE_KINDS.map((item) => ({ label: item, value: item }))} onChange={(value) => setDraft({ ...draft, kind: String(value) })} />
          </Labelled>
          <Labelled label="主机 / IP" required>
            <label className="inp"><input value={draft.host} onChange={(event) => setDraft({ ...draft, host: event.target.value })} aria-label="主机 / IP" placeholder="10.20.30.40" /></label>
          </Labelled>
          <Labelled label="端口" required>
            <label className="inp"><input type="number" value={draft.port} onChange={(event) => setDraft({ ...draft, port: Number(event.target.value) })} aria-label="端口" /></label>
          </Labelled>
          <Labelled label="初始数据库" required>
            <label className="inp"><input value={draft.database} onChange={(event) => setDraft({ ...draft, database: event.target.value })} aria-label="初始数据库" /></label>
          </Labelled>
          <Labelled label="用户名" required>
            <label className="inp"><input value={draft.user} onChange={(event) => setDraft({ ...draft, user: event.target.value })} aria-label="用户名" /></label>
          </Labelled>
          <Labelled label="密码" required={!editingId} hint={editingId ? '留空表示不修改' : undefined}>
            <label className="inp"><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} aria-label="密码" /></label>
          </Labelled>
          <Labelled label="SSL">
            <Select ariaLabel="SSL" value={draft.ssl} options={SSL_OPTIONS} onChange={(value) => setDraft({ ...draft, ssl: String(value) })} />
          </Labelled>
          <Labelled label="字符集">
            <Select ariaLabel="字符集" value={draft.charset} options={CHARSET_OPTIONS} onChange={(value) => setDraft({ ...draft, charset: String(value) })} />
          </Labelled>
        </div>
        <p className="db-hint">保存后会进入「待测试」状态；测试通过并读取表结构后才能被集成任务引用。</p>
      </Modal>

      <Modal
        open={Boolean(testResult)}
        title="连接测试结果"
        description="逐项校验地址、凭据、数据库与 Schema 读取；测试通过后才可启用。"
        onClose={() => setTestResult(null)}
        width="md"
        footer={<Button type="button" variant="primary" onClick={() => setTestResult(null)}>知道了</Button>}
      >
        {testResult && (
          <div className="db-test">
            <div className="db-test-summary">
              <DataStatusTag status={testResult.pass ? '已连通' : '测试失败'} />
              <span className="db-muted">测试时间 {formatMoment(testResult.at)}</span>
            </div>
            <table className="ds-table is-mini">
              <thead><tr><th>检查项</th><th>结果</th><th>说明</th></tr></thead>
              <tbody>
                {testResult.checks.map((check) => (
                  <tr key={check.key}>
                    <td className="ds-table-strong">{check.label}</td>
                    <td><DataStatusTag status={check.status} dot={false} /></td>
                    <td className="ds-table-muted">{check.error || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="db-hint">当前账号：{operator.name} · {operator.role}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
