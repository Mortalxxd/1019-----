import { useMemo, useState } from 'react'
import { Button, DataTable, Input, Modal, Select, Tag, message } from '../../../components/ds'
import Icon from '../../icons'
import { Card, Empty, Field, Note, PageHead, Section, Status, KeyValue, TableBlock } from '../../components/ui'
import { useData } from '../../data/store'
import { listRegisteredSources } from '../../data/selectors'
import type { Source } from '../../data/types'

const DB_TYPES = ['MySQL', 'PostgreSQL', 'SQL Server', 'KingbaseES', '达梦', 'ClickHouse', 'Doris']

const DEFAULT_PORT: Record<string, string> = {
  MySQL: '3306',
  PostgreSQL: '5432',
  'SQL Server': '1433',
  KingbaseES: '54321',
  达梦: '5236',
  ClickHouse: '8123',
  Doris: '9030',
}

interface DraftSource {
  name: string
  kind: string
  type: string
  host: string
  port: string
  db: string
  user: string
  password: string
  ssl: string
  charset: string
}

const EMPTY_DRAFT: DraftSource = {
  name: '',
  kind: '外部数据库',
  type: 'MySQL',
  host: '',
  port: '3306',
  db: '',
  user: '',
  password: '',
  ssl: '关闭',
  charset: '默认',
}

interface TestResult {
  items: Array<{ name: string; detail: string; pass: boolean }>
  summary: string
}

export default function SourcePage() {
  const { state, patch, audit } = useData()
  const sources = useMemo(() => listRegisteredSources(state), [state])
  const [keyword, setKeyword] = useState('')
  const [typeFilter, setTypeFilter] = useState('全部类型')
  const [activeId, setActiveId] = useState(sources[0]?.id ?? '')
  const [addOpen, setAddOpen] = useState(false)
  const [draft, setDraft] = useState<DraftSource>(EMPTY_DRAFT)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [testOpen, setTestOpen] = useState(false)
  const [testResult, setTestResult] = useState<TestResult | null>(null)
  const [fieldsOf, setFieldsOf] = useState<{ table: string; cols: string[]; types?: Record<string, string> } | null>(
    null,
  )
  const [structureAt, setStructureAt] = useState<Record<string, string>>({})
  const [passwordHelpVisible, setPasswordHelpVisible] = useState(false)

  const filtered = sources.filter((source) => {
    const hitKeyword =
      !keyword ||
      source.n.toLowerCase().includes(keyword.toLowerCase()) ||
      source.host.includes(keyword) ||
      source.k.toLowerCase().includes(keyword.toLowerCase())
    const hitType = typeFilter === '全部类型' || source.scope === 'ext'
    return hitKeyword && hitType
  })

  const active = sources.find((s) => s.id === activeId) ?? filtered[0] ?? sources[0]

  const referencedTasks = state.tasks.filter((task) =>
    (task.graph?.nodes ?? []).some((node) => String(node.config?.sourceId ?? '') === active?.id),
  )

  const tenantName =
    state.iam.tenants.find((t) => t.id === state.iam.context.tenantId)?.name ?? '四川神通教育科技有限公司'

  const updateSource = (id: string, next: Partial<Source>) => {
    patch(
      'sources',
      state.sources.map((s) => (s.id === id ? { ...s, ...next } : s)),
    )
  }

  const runTest = (source: Source) => {
    const credentialFail = source.st === '连接失败'
    const hasObjects = (source.objects ?? []).length > 0
    const items = [
      { name: '网络连通', detail: `${source.host}:${source.port} · RTT 12ms`, pass: true },
      {
        name: '凭据有效',
        detail: credentialFail ? '失败：用户名或密码被拒绝' : `通过（只读账号 ${source.user}）`,
        pass: !credentialFail,
      },
      {
        name: '对象权限',
        detail: hasObjects ? `通过（授权表 ${source.objects.length} 张，未泄露未授权对象）` : '失败：未读取到可访问对象',
        pass: hasObjects,
      },
      {
        name: '结构读取',
        detail: hasObjects ? '通过（已保存结构快照）' : '失败：结构读取被拒绝',
        pass: hasObjects,
      },
      {
        name: '样本读取',
        detail: hasObjects ? '通过（样本已脱敏，仅列授权字段）' : '失败：无可用授权字段',
        pass: hasObjects,
      },
    ]
    const okCount = items.filter((i) => i.pass).length
    setTestResult({
      items,
      summary:
        okCount === items.length
          ? '五项全部通过 —— 连接可用于创建直连数据集或加入数据流。'
          : credentialFail
            ? '失败定位到「凭据有效」一项：请点「编辑」更新密码后重新测试；未通过前不得启用同步。'
            : '失败定位到「对象权限」与后续两项：请确认源库已授权可读对象后重新测试。',
    })
    setTestOpen(true)
  }

  const readStructure = (source: Source) => {
    setStructureAt((prev) => ({ ...prev, [source.id]: new Date().toISOString() }))
    message.success(`已重新读取「${source.n}」的表结构：${source.objects.length} 张授权表`)
  }

  const saveDraft = () => {
    if (!draft.name.trim()) {
      message.warning('请填写连接名称')
      return
    }
    if (!draft.host.trim()) {
      message.warning('请填写主机 / IP')
      return
    }
    if (!draft.db.trim()) {
      message.warning('请填写初始数据库')
      return
    }
    if (!draft.user.trim()) {
      message.warning('请填写用户名')
      return
    }
    if (!draft.password.trim()) {
      message.warning('请填写密码')
      return
    }
    const next: Source = {
      id: `SRC-${String(state.sources.length + 1).padStart(2, '0')}`,
      k: `custom_${state.sources.length + 1}`,
      n: draft.name.trim(),
      scope: 'ext',
      t: draft.kind === 'API' ? 'HTTP API' : draft.type,
      host: draft.host.trim(),
      port: Number(draft.port) || 0,
      db: draft.db.trim(),
      user: draft.user.trim(),
      ssl: draft.ssl,
      st: '待测试',
      allow: '（未选择 · 不开放整库）',
      owner: '产研主管',
      sync: 0,
      last: '—',
      tested: false,
      credentialVersion: 1,
      domain: 'G县评审域',
      objects: [],
    }
    patch('sources', [...state.sources, next])
    setActiveId(next.id)
    setAddOpen(false)
    setDraft(EMPTY_DRAFT)
    audit('登记数据源', next.n, { host: next.host, type: next.t })
    message.success(`已新增「${next.n}」，保存后仍须测试连接才能启用同步`)
  }

  return (
    <div className="dp-page">
      <PageHead crumb="数据底座" title="数据源管理" />

      <div className="dp-toolbar">
        <Input value={keyword} onChange={setKeyword} placeholder="名称 / 地址" ariaLabel="名称或地址" />
        <div style={{ width: 160 }}>
          <Select
            value={typeFilter}
            onChange={setTypeFilter}
            ariaLabel="来源类型"
            options={[
              { label: '全部类型', value: '全部类型' },
              { label: '外部数据库', value: '外部数据库' },
              { label: 'HTTP API', value: 'HTTP API' },
            ]}
          />
        </div>
        <Button variant="primary" onClick={() => message.success(`已按条件查询：${filtered.length} 个数据源`)}>
          查询
        </Button>
        <Button
          onClick={() => {
            setKeyword('')
            setTypeFilter('全部类型')
          }}
        >
          重置
        </Button>
        <div className="dp-toolbar-spacer" />
        <Button variant="primary" icon="plus" onClick={() => setAddOpen(true)}>
          新增数据源
        </Button>
      </div>

      <Card title={`数据源（${filtered.length}）`} flush>
        <TableBlock>
          <DataTable
            columns={[
              {
                key: 'n',
                title: '数据源',
                render: (source) => (
                  <Button
                    variant="text"
                    size="small"
                    aria-pressed={source.id === active?.id}
                    onClick={(event) => {
                      event.stopPropagation()
                      setActiveId(source.id)
                    }}
                  >
                    {source.n}
                  </Button>
                ),
              },
              { key: 't', title: '连接类型', width: 200 },
              {
                key: 'st',
                title: '状态',
                width: 140,
                ellipsis: false,
                render: (source) => <Status value={source.st} />,
              },
            ]}
            rows={filtered}
            rowKey={(source) => source.id}
            minWidth={420}
            rowClassName={(source) => (source.id === active?.id ? 'is-selected' : '')}
            onRowClick={(source) => setActiveId(source.id)}
            stickyLast={false}
            empty={<Empty text="没有匹配的数据源" />}
          />
        </TableBlock>
      </Card>

      {active ? (
        <Card
          title={active.n}
          extra={
            <div className="dp-row-actions">
              <Button size="small" onClick={() => message.info('编辑：变更授权表范围须重新经源负责人授权')}>
                编辑
              </Button>
              <Button size="small" onClick={() => runTest(active)}>
                测试连接
              </Button>
              <Button size="small" onClick={() => readStructure(active)}>
                读取表结构
              </Button>
              <Button
                size="small"
                disabled={active.st === '待测试'}
                onClick={() => {
                  updateSource(active.id, { st: '已停用', tested: false })
                  message.success(`「${active.n}」已停用，断点与历史保留`)
                }}
              >
                停用
              </Button>
              <Button
                size="small"
                tone="danger"
                disabled={referencedTasks.length > 0}
                onClick={() => {
                  patch(
                    'sources',
                    state.sources.filter((s) => s.id !== active.id),
                  )
                  message.success(`已删除「${active.n}」`)
                }}
              >
                删除
              </Button>
            </div>
          }
          flush
        >
          <div className="dp-source-detail">
            <KeyValue
              items={[
                ['所属管理空间', tenantName],
                ['主机 / 地址', active.host],
                ['端口', active.port || '—'],
                ['初始数据库', active.db],
                ['用户名', active.user],
                ['SSL', active.ssl],
                ['字符集', '默认'],
                ['最近测试', active.last],
                ['待生效配置', active.pendingConfig ? '有（测试通过后可应用）' : '无'],
              ]}
            />

            <div className="dp-source-tables">
              <div className="dp-source-tables-head">
                <h4>可用数据表</h4>
                <span className="dp-muted">
                  {structureAt[active.id]
                    ? `已读取 ${new Date(structureAt[active.id]).toLocaleString('zh-CN', { hour12: false })}`
                    : '尚未重新读取 · 读取时间未知'}
                </span>
              </div>
              <DataTable
                columns={[
                  {
                    key: 'schema',
                    title: 'Schema',
                    width: 120,
                    render: () => <span className="dp-muted">未标注</span>,
                  },
                  { key: 'n', title: '表名', render: (object) => <span className="dp-mono">{object.n}</span> },
                  {
                    key: 'cols',
                    title: '字段与类型',
                    width: 160,
                    ellipsis: false,
                    render: (object) => (
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => setFieldsOf({ table: object.n, cols: object.cols, types: object.columnTypes })}
                      >
                        {object.cols.length} 个字段
                      </Button>
                    ),
                  },
                ]}
                rows={active.objects ?? []}
                rowKey={(object) => object.id}
                minWidth={420}
                stickyLast={false}
                empty={<Empty text="尚未读取结构 —— 点右上「读取表结构」" />}
              />
              <Note>
                允许采集的<b>表 / 字段清单</b>由源域数据所有者授权；<b>不因连接成功就开放整个库</b>。范围不因目标域用户权限缩减。
              </Note>
            </div>
          </div>
        </Card>
      ) : null}

      <Modal
        open={testOpen}
        title={`连接及结构测试 · ${active?.n ?? ''}`}
        size="lg"
        onClose={() => setTestOpen(false)}
        footer={
          <Button variant="primary" onClick={() => setTestOpen(false)}>
            关闭
          </Button>
        }
      >
        <DataTable
          columns={[
            { key: 'name', title: '检查项', width: 120, ellipsis: false, render: (item) => <b>{item.name}</b> },
            {
              key: 'detail',
              title: '结论',
              ellipsis: false,
              render: (item) => <span className="dp-muted">{item.detail}</span>,
            },
            {
              key: 'pass',
              title: '结果',
              width: 90,
              align: 'right',
              ellipsis: false,
              render: (item) => <Status value={item.pass ? '通过' : '失败'} />,
            },
          ]}
          rows={testResult?.items ?? []}
          rowKey={(item) => item.name}
          minWidth={480}
        />
        <Note tone={testResult?.items.every((i) => i.pass) ? 'info' : 'warn'}>{testResult?.summary}</Note>
        <div className="dp-note">
          测试结果按五项分别留存并可回看；结果有效期与凭据、授权范围、结构版本绑定：任一变化即失效、须重测。
        </div>
      </Modal>

      <Modal
        open={Boolean(fieldsOf)}
        title={`字段与类型 · ${fieldsOf?.table ?? ''}`}
        size="lg"
        onClose={() => setFieldsOf(null)}
        footer={
          <Button variant="primary" onClick={() => setFieldsOf(null)}>
            关闭
          </Button>
        }
      >
        <DataTable
          columns={[
            { key: 'col', title: '字段', render: (col) => <span className="dp-mono">{col}</span> },
            {
              key: 'type',
              title: '逻辑类型',
              width: 160,
              render: (col) =>
                fieldsOf?.types?.[col] === 'number'
                  ? 'DECIMAL'
                  : fieldsOf?.types?.[col] === 'boolean'
                    ? 'BOOLEAN'
                    : 'VARCHAR(255)',
            },
          ]}
          rows={fieldsOf?.cols ?? []}
          rowKey={(col) => col}
          minWidth={360}
        />
      </Modal>

      <Modal
        open={addOpen}
        title="新增数据源"
        size="lg"
        onClose={() => setAddOpen(false)}
        footer={
          <>
            <Button onClick={() => setAddOpen(false)}>取消</Button>
            <Button variant="primary" onClick={saveDraft}>
              保存连接
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="连接名称" required full>
            <Input value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
          </Field>
          <Field label="来源类别" required>
            <Select
              value={draft.kind}
              onChange={(v) =>
                setDraft({
                  ...draft,
                  kind: v,
                  type: v === 'API' ? 'HTTP API' : draft.type === 'HTTP API' ? 'MySQL' : draft.type,
                })
              }
              options={[
                { label: '外部数据库', value: '外部数据库' },
                { label: 'API', value: 'API' },
              ]}
            />
          </Field>
          <Field label="数据库类型" required>
            <Select
              value={draft.type}
              onChange={(v) => setDraft({ ...draft, type: v, port: DEFAULT_PORT[v] ?? draft.port })}
              options={
                draft.kind === 'API'
                  ? [{ label: 'HTTP API', value: 'HTTP API' }]
                  : DB_TYPES.map((t) => ({ label: t, value: t }))
              }
            />
          </Field>
          <Field label="主机 / IP" required>
            <Input value={draft.host} onChange={(v) => setDraft({ ...draft, host: v })} />
          </Field>
          <Field label="端口" required>
            <Input type="number" value={draft.port} onChange={(v) => setDraft({ ...draft, port: v })} />
          </Field>
          <Field label="初始数据库" required>
            <Input value={draft.db} onChange={(v) => setDraft({ ...draft, db: v })} />
          </Field>
          <Field label="用户名" required>
            <Input value={draft.user} onChange={(v) => setDraft({ ...draft, user: v })} />
          </Field>
          <Field
            label={
              <span className="dp-field-inline">
                密码
                <button
                  type="button"
                  className="dp-help-dot"
                  aria-label="请输入连接密码"
                  onMouseEnter={() => setPasswordHelpVisible(true)}
                  onMouseLeave={() => setPasswordHelpVisible(false)}
                  onFocus={() => setPasswordHelpVisible(true)}
                  onBlur={() => setPasswordHelpVisible(false)}
                >
                  <Icon name="help" size={18} />
                </button>
                {passwordHelpVisible ? (
                  <span className="dp-help-bubble" role="tooltip">
                    密码加密存储，保存后不在界面回显
                  </span>
                ) : null}
              </span>
            }
            required
          >
            <Input type="password" value={draft.password} onChange={(v) => setDraft({ ...draft, password: v })} />
          </Field>
        </div>

        <Section title="高级设置" open={advancedOpen} onToggle={() => setAdvancedOpen((open) => !open)}>
          <div className="dp-form-grid">
            <Field label="SSL">
              <Select
                value={draft.ssl}
                onChange={(v) => setDraft({ ...draft, ssl: v })}
                options={[
                  { label: '关闭', value: '关闭' },
                  { label: '开启', value: '开启' },
                ]}
              />
            </Field>
            <Field label="字符集">
              <Select
                value={draft.charset}
                onChange={(v) => setDraft({ ...draft, charset: v })}
                options={['默认', 'UTF-8', 'GBK', 'GB18030'].map((c) => ({ label: c, value: c }))}
              />
            </Field>
          </div>
        </Section>

        <div className="dp-inline-fields" style={{ marginTop: 12 }}>
          <Button
            onClick={() => {
              if (!draft.host.trim()) {
                message.warning('请先填写主机 / IP')
                return
              }
              message.success(`连接成功：${draft.host}:${draft.port} · 耗时 128ms（只读校验通过，未修改源库）`)
            }}
          >
            测试连接
          </Button>
          <span className="dp-muted">保存后仍须测试通过才能启用同步</span>
        </div>
      </Modal>
    </div>
  )
}
