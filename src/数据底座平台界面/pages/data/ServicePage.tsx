import { useState } from 'react'
import { Button, DataTable, Dropdown, Input, Modal, Select, Tag, Textarea, message } from '../../../components/ds'
import { Card, Empty, Field, KeyValue, Note, PageHead, Status, TableBlock } from '../../components/ui'
import { useData } from '../../data/store'
import type { ApiService } from '../../data/types'

interface DraftApi {
  n: string
  path: string
  tableId: string
  qps: string
  daily: string
  limit: string
  fields: string
  mask: string
  timeout: string
}

export default function ServicePage() {
  const { state, patch, audit } = useData()
  const apis = state.services.APIS
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('全部状态')
  const [detail, setDetail] = useState<ApiService | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<ApiService | null>(null)
  const [whitelist, setWhitelist] = useState<ApiService | null>(null)
  const [openapi, setOpenapi] = useState<ApiService | null>(null)
  const [draft, setDraft] = useState<DraftApi>({
    n: '',
    path: '/openapi/v1/',
    tableId: '',
    qps: '20',
    daily: '50000',
    limit: '500',
    fields: '',
    mask: '',
    timeout: '5000',
  })

  const filtered = apis.filter((api) => {
    const hitKeyword = !keyword || api.n.includes(keyword) || api.path.includes(keyword)
    const hitStatus = statusFilter === '全部状态' || api.st === statusFilter
    return hitKeyword && hitStatus
  })

  const saveApis = (next: ApiService[]) => patch('services', { APIS: next })

  const openCreate = () => {
    setEditTarget(null)
    setDraft({
      n: '',
      path: '/openapi/v1/',
      tableId: state.catalog.tables[0]?.id ?? '',
      qps: '20',
      daily: '50000',
      limit: '500',
      fields: '',
      mask: '',
      timeout: '5000',
    })
    setEditOpen(true)
  }

  const openEdit = (api: ApiService) => {
    setEditTarget(api)
    setDraft({
      n: api.n,
      path: api.path,
      tableId: api.tableId ?? '',
      qps: String(api.qps),
      daily: String(api.daily),
      limit: String(api.limit),
      fields: api.fields,
      mask: api.mask,
      timeout: String(api.timeout ?? 5000),
    })
    setEditOpen(true)
  }

  const submit = () => {
    if (!draft.n.trim()) {
      message.warning('请填写服务名称')
      return
    }
    if (!draft.path.startsWith('/openapi/')) {
      message.warning('路径须以 /openapi/ 开头')
      return
    }
    const table = state.catalog.tables.find((t) => t.id === draft.tableId)
    if (editTarget) {
      saveApis(
        apis.map((api) =>
          api.id === editTarget.id
            ? {
                ...api,
                n: draft.n.trim(),
                path: draft.path.trim(),
                tableId: draft.tableId,
                tables: table ? [table.tbl] : api.tables,
                qps: Number(draft.qps) || api.qps,
                daily: Number(draft.daily) || api.daily,
                limit: Number(draft.limit) || api.limit,
                fields: draft.fields,
                mask: draft.mask,
                timeout: Number(draft.timeout) || api.timeout,
              }
            : api,
        ),
      )
      message.success('已保存 API：重新发布后生效')
    } else {
      const api: ApiService = {
        id: `API-${Date.now().toString(36).slice(-6)}`,
        n: draft.n.trim(),
        path: draft.path.trim(),
        m: 'GET',
        tables: table ? [table.tbl] : [],
        ver: 'v1',
        st: '已停用',
        qps: Number(draft.qps) || 20,
        daily: Number(draft.daily) || 50000,
        limit: Number(draft.limit) || 500,
        fields: draft.fields || (table ? '' : ''),
        mask: draft.mask,
        callers: '—',
        last: '—',
        mcp: false,
        tableId: draft.tableId,
        datasetVersion: state.catalog.groups.find((g) => g.id === table?.ds)?.ver,
        timeout: Number(draft.timeout) || 5000,
        allowedPrincipals: [],
      }
      saveApis([...apis, api])
      audit('从标准表生成 API', api.id, { path: api.path })
      message.success('已生成 API（草稿 · 停用）：发布后可被调用')
    }
    setEditOpen(false)
  }

  return (
    <div className="dp-page">
      <PageHead crumb="数据底座" title="数据服务与 API" />

      <div className="dp-toolbar">
        <Input value={keyword} onChange={setKeyword} placeholder="API 名称 / 路径" ariaLabel="API 名称或路径" />
        <div style={{ width: 140 }}>
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            ariaLabel="状态"
            options={['全部状态', '已发布', '已停用'].map((s) => ({ label: s, value: s }))}
          />
        </div>
        <Button variant="primary" onClick={() => message.success(`已按条件查询：${filtered.length} 个服务`)}>
          查询
        </Button>
        <Button
          onClick={() => {
            setKeyword('')
            setStatusFilter('全部状态')
          }}
        >
          重置
        </Button>
        <div className="dp-toolbar-spacer" />
        <Button variant="primary" icon="plus" onClick={openCreate}>
          从标准表生成 API
        </Button>
      </div>

      <Card flush>
        <TableBlock>
          <DataTable
            columns={[
              {
                key: 'n',
                title: '服务名称',
                width: 180,
                ellipsis: false,
                render: (api) => (
                  <span className="ds-cell-stack">
                    <strong>{api.n}</strong>
                    <small className="dp-mono">{api.id}</small>
                  </span>
                ),
              },
              { key: 'path', title: '路径', width: 200, render: (api) => <span className="dp-mono">{api.path}</span> },
              {
                key: 'tables',
                title: '标准表',
                width: 170,
                render: (api) => <span className="dp-mono">{api.tables.join(', ') || '—'}</span>,
              },
              { key: 'qps', title: '每秒上限', width: 110, kind: 'stat' },
              {
                key: 'st',
                title: '状态',
                width: 110,
                ellipsis: false,
                render: (api) => <Status value={api.st} />,
              },
              {
                key: 'mcp',
                title: 'MCP',
                width: 100,
                ellipsis: false,
                render: (api) =>
                  api.mcp ? <Tag tone="green">已启用</Tag> : <span className="dp-muted">未启用</span>,
              },
              {
                key: 'actions',
                title: '操作',
                width: 220,
                ellipsis: false,
                render: (api) => (
                  <span className="ds-table-actions">
                    <Button variant="text" size="small" onClick={() => setDetail(api)}>
                      详情
                    </Button>
                    <Button variant="text" size="small" onClick={() => openEdit(api)}>
                      编辑
                    </Button>
                    {api.st === '已发布' ? (
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => {
                          saveApis(apis.map((a) => (a.id === api.id ? { ...a, st: '已停用' } : a)))
                          message.success('已停用：调用返回 503，调用记录保留')
                        }}
                      >
                        停用
                      </Button>
                    ) : (
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => {
                          saveApis(apis.map((a) => (a.id === api.id ? { ...a, st: '已发布' } : a)))
                          audit('发布数据服务', api.id, { path: api.path })
                          message.success('已发布：按授权与配额对外提供')
                        }}
                      >
                        发布
                      </Button>
                    )}
                    <Dropdown
                      ariaLabel="更多操作"
                      items={[
                        {
                          key: 'ip',
                          label: 'IP 白名单',
                          icon: 'shield',
                          onSelect: () => setWhitelist(api),
                        },
                        {
                          key: 'openapi',
                          label: 'OpenAPI',
                          icon: 'file-text',
                          onSelect: () => setOpenapi(api),
                        },
                        {
                          key: 'mcp',
                          label: api.mcp ? '关闭 MCP 工具' : '启用为 MCP 工具',
                          icon: 'api',
                          onSelect: () => {
                            saveApis(apis.map((a) => (a.id === api.id ? { ...a, mcp: !a.mcp } : a)))
                            message.success(api.mcp ? '已关闭 MCP 工具' : '已启用为 MCP 只读工具')
                          },
                        },
                        { key: 'div', divider: true },
                        {
                          key: 'delete',
                          label: '删除',
                          icon: 'trash',
                          danger: true,
                          disabled: api.st === '已发布',
                          onSelect: () => {
                            saveApis(apis.filter((a) => a.id !== api.id))
                            message.success('已删除服务')
                          },
                        },
                      ]}
                    >
                      <Button variant="text" size="small">
                        更多 ▾
                      </Button>
                    </Dropdown>
                  </span>
                ),
              },
            ]}
            rows={filtered}
            rowKey={(api) => api.id}
            minWidth={1100}
            empty={<Empty text="没有匹配的服务" />}
          />
        </TableBlock>
      </Card>

      <Note>
        服务只做<b>只读</b>开放：写命令须单独登记拥有者与授权；每条调用记录最多保留最近 1000 条，成功、拒绝与空结果各记一次，不是全量累计成功次数。
      </Note>

      <Modal
        open={Boolean(detail)}
        title={`服务详情 · ${detail?.n ?? ''}`}
        size="lg"
        onClose={() => setDetail(null)}
        footer={
          <Button variant="primary" onClick={() => setDetail(null)}>
            关闭
          </Button>
        }
      >
        {detail ? (
          <KeyValue
            items={[
              ['服务标识', <span className="dp-mono">{detail.id}</span>],
              ['请求方式', detail.m],
              ['路径', <span className="dp-mono">{detail.path}</span>],
              ['标准表', <span className="dp-mono">{detail.tables.join(', ') || '—'}</span>],
              ['版本', detail.ver],
              ['每秒上限', String(detail.qps)],
              ['每日上限', detail.daily?.toLocaleString('en-US') ?? '—'],
              ['单次最大行数', String(detail.limit)],
              ['返回字段', <span className="dp-mono">{detail.fields || '—'}</span>],
              ['脱敏', detail.mask || '—'],
              ['超时', `${detail.timeout ?? 5000} ms`],
              ['状态', detail.st],
              ['最近调用', detail.last],
            ]}
          />
        ) : null}
      </Modal>

      <Modal
        open={editOpen}
        title={editTarget ? `编辑 API · ${editTarget.n}` : '从标准表生成 API'}
        size="lg"
        onClose={() => setEditOpen(false)}
        footer={
          <>
            <Button onClick={() => setEditOpen(false)}>取消</Button>
            <Button variant="primary" onClick={submit}>
              保存 API
            </Button>
          </>
        }
      >
        <div className="dp-form-grid">
          <Field label="服务名称" required>
            <Input value={draft.n} onChange={(v) => setDraft({ ...draft, n: v })} />
          </Field>
          <Field label="路径" required>
            <Input value={draft.path} onChange={(v) => setDraft({ ...draft, path: v })} />
          </Field>
          <Field label="标准表" required>
            <Select
              value={draft.tableId}
              onChange={(v) => {
                const table = state.catalog.tables.find((t) => t.id === v)
                setDraft({ ...draft, tableId: v, fields: table?.key ?? '' })
              }}
              options={state.catalog.tables
                .filter((t) => state.catalog.groups.find((g) => g.id === t.ds)?.st === '已发布')
                .map((t) => ({ label: `${t.n}（${t.tbl}）`, value: t.id }))}
            />
          </Field>
          <Field label="每秒上限">
            <Input type="number" value={draft.qps} onChange={(v) => setDraft({ ...draft, qps: v })} />
          </Field>
          <Field label="每日上限">
            <Input type="number" value={draft.daily} onChange={(v) => setDraft({ ...draft, daily: v })} />
          </Field>
          <Field label="单次最大行数">
            <Input type="number" value={draft.limit} onChange={(v) => setDraft({ ...draft, limit: v })} />
          </Field>
          <Field label="返回字段" full hint="留空表示按标准表全部只读字段返回">
            <Input value={draft.fields} onChange={(v) => setDraft({ ...draft, fields: v })} />
          </Field>
          <Field label="脱敏规则">
            <Input value={draft.mask} onChange={(v) => setDraft({ ...draft, mask: v })} />
          </Field>
          <Field label="超时（毫秒）">
            <Input type="number" value={draft.timeout} onChange={(v) => setDraft({ ...draft, timeout: v })} />
          </Field>
        </div>
      </Modal>

      <Modal
        open={Boolean(whitelist)}
        title={`IP 白名单 · ${whitelist?.n ?? ''}`}
        onClose={() => setWhitelist(null)}
        footer={
          <>
            <Button onClick={() => setWhitelist(null)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                setWhitelist(null)
                message.success('白名单已保存：仅清单内来源可调用')
              }}
            >
              保存白名单
            </Button>
          </>
        }
      >
        <Field label="允许的 IP / 网段" hint="每行一条，支持 CIDR">
          <Textarea rows={5} defaultValue={'10.20.0.0/16\n203.0.113.24'} ariaLabel="IP 白名单" />
        </Field>
      </Modal>

      <Modal
        open={Boolean(openapi)}
        title={`OpenAPI · ${openapi?.n ?? ''}`}
        size="lg"
        onClose={() => setOpenapi(null)}
        footer={
          <Button variant="primary" onClick={() => setOpenapi(null)}>
            关闭
          </Button>
        }
      >
        <pre className="dp-openapi">{`openapi: 3.0.3
info:
  title: ${openapi?.n ?? ''}
  version: ${openapi?.ver ?? 'v1'}
paths:
  ${openapi?.path ?? ''}:
    get:
      summary: 只读查询
      parameters:
        - name: limit
          in: query
          schema: { type: integer, maximum: ${openapi?.limit ?? 500} }
      responses:
        '200': { description: OK }
        '429': { description: 超出每秒上限 ${openapi?.qps ?? 20} }
        '503': { description: 服务已停用 }`}</pre>
      </Modal>
    </div>
  )
}
