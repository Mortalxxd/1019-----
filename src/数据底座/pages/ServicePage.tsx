import { useMemo, useState } from 'react'
import { Button } from '../../components/ds'
import Select from '../../components/Select'
import { useToast } from '../../components/Toast'
import Icon from '../../icons'
import { useDataBase } from '../context'
import { formatMoment } from '../data'
import type { ApiService } from '../types'
import {
  DataEmpty,
  DataPageHead,
  DataStatusTag,
  DataTable,
  DataToolbar,
  Dialog,
  Labelled,
  Modal,
  SectionCard,
} from '../ui'

const STATUS_FILTERS = [
  { label: '全部状态', value: '全部' },
  { label: '已发布', value: '已发布' },
  { label: '已停用', value: '已停用' },
]

const EMPTY_FORM = { name: '', path: '/openapi/v1/', tableId: '', fields: '', qps: 20, daily: 50000, limit: 200, timeout: 5000 }

function openApiDoc(service: ApiService) {
  const fields = service.fields.split(',').map((item) => item.trim()).filter(Boolean)
  return JSON.stringify({
    openapi: '3.0.3',
    info: { title: service.n, version: 'v1' },
    paths: {
      [service.path]: {
        get: {
          operationId: service.id,
          security: [{ apiKey: [] }],
          parameters: [
            { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0, default: 0 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: service.limit, default: service.limit } },
          ],
          responses: {
            200: {
              description: '当前授权范围内数据；空结果返回空数组',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['code', 'data', 'total', 'definitionVersion'],
                    properties: {
                      code: { type: 'string' },
                      data: { type: 'array', items: { type: 'object', properties: Object.fromEntries(fields.map((field) => [field, { type: 'string' }])) } },
                      total: { type: 'integer' },
                      definitionVersion: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  }, null, 2)
}

export default function ServicePage() {
  const { services, tables, canEdit, createService, updateService, toggleService, removeService } = useDataBase()
  const { showToast } = useToast()

  const [status, setStatus] = useState('全部')
  const [applied, setApplied] = useState('全部')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [grantId, setGrantId] = useState<string | null>(null)
  const [ipId, setIpId] = useState<string | null>(null)
  const [ipText, setIpText] = useState('')
  const [docId, setDocId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [grantForm, setGrantForm] = useState({ api: '', tableId: '', exp: '长期' })

  const filtered = services.filter((item) => applied === '全部' || item.st === applied)
  const detail = services.find((item) => item.id === detailId) ?? null
  const docSource = services.find((item) => item.id === docId) ?? null
  const ipSource = services.find((item) => item.id === ipId) ?? null
  const grantSource = services.find((item) => item.id === grantId) ?? null
  const deleteTarget = services.find((item) => item.id === deleteId) ?? null
  const tableOf = (id: string) => tables.find((item) => item.id === id)

  const publishedCount = useMemo(() => services.filter((item) => item.st === '已发布').length, [services])

  const guard = () => {
    if (!canEdit) {
      showToast('当前账号只有查看权限', 'error')
      return false
    }
    return true
  }

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormOpen(true)
  }

  const openEdit = (service: ApiService) => {
    const table = tables.find((item) => item.tbl === service.tables[0])
    setEditingId(service.id)
    setForm({
      name: service.n,
      path: service.path,
      tableId: table?.id ?? '',
      fields: service.fields,
      qps: service.qps,
      daily: service.daily,
      limit: service.limit,
      timeout: service.timeout,
    })
    setFormOpen(true)
  }

  const submitForm = () => {
    if (!form.name.trim()) {
      showToast('服务名称必填', 'error')
      return
    }
    if (!form.path.trim().startsWith('/')) {
      showToast('请求路径须以 / 开头', 'error')
      return
    }
    if (!form.tableId) {
      showToast('请选择来源表与返回字段', 'error')
      return
    }
    const table = tableOf(form.tableId)
    const fields = form.fields.trim() || table?.fields.slice(0, 5).map((field) => field.name).join(', ') || ''
    if (editingId) {
      updateService(editingId, {
        n: form.name.trim(),
        path: form.path.trim(),
        tables: table ? [table.tbl] : [],
        fields,
        qps: Number(form.qps) || 1,
        daily: Number(form.daily) || 1000,
        limit: Number(form.limit) || 100,
        timeout: Number(form.timeout) || 5000,
      })
      showToast('API 已更新')
    } else {
      createService({
        name: form.name.trim(),
        path: form.path.trim(),
        tableId: form.tableId,
        fields,
        qps: Number(form.qps) || 1,
        daily: Number(form.daily) || 1000,
        limit: Number(form.limit) || 100,
        timeout: Number(form.timeout) || 5000,
      })
      showToast('API 已创建为草稿，发布后自动生成 Key')
    }
    setFormOpen(false)
  }

  const openIp = (service: ApiService) => {
    setIpId(service.id)
    setIpText(service.ip.join('\n'))
  }

  return (
    <div className="content db-content">
      <DataPageHead title="数据开放服务" />

      <DataToolbar>
        <div className="db-filter">
          <Select
            ariaLabel="状态筛选"
            value={status}
            options={STATUS_FILTERS}
            onChange={(value) => setStatus(String(value))}
          />
        </div>
        <Button type="button" variant="primary" onClick={() => setApplied(status)}>查询</Button>
        <Button
          type="button"
          onClick={() => { setStatus('全部'); setApplied('全部') }}
        >
          重置
        </Button>
        <span className="db-toolbar-end" />
        <span className="db-count">已发布 {publishedCount} · 共 {services.length} 个</span>
        <Button type="button" variant="primary" onClick={() => guard() && openCreate()}>
          <Icon name="plus" size={14} />从标准表生成 API
        </Button>
      </DataToolbar>

      <SectionCard title="API 服务" extra={<span className="db-count">共 {filtered.length} 个</span>}>
        {filtered.length === 0 ? (
          <DataEmpty
            title="没有匹配的服务"
            description="换个状态筛选，或从标准表生成一个新的 API。"
            action={<Button type="button" variant="secondary" size="small" onClick={() => { setStatus('全部'); setApplied('全部') }}>查看全部</Button>}
          />
        ) : (
          <DataTable
            className="db-service-table"
            columns={[
              { key: 'n', title: '服务名称', className: 'ds-table-strong' },
              { key: 'path', title: '路径', className: 'ds-table-muted' },
              { key: 'tables', title: '标准表', className: 'ds-table-muted', render: (service) => service.tables.join('、') || '—' },
              { key: 'qps', title: '每秒上限', align: 'right', maxWidth: 110 },
              { key: 'st', title: '状态', ellipsis: false, render: (service) => <DataStatusTag status={service.st} /> },
              { key: 'mcp', title: 'MCP', className: 'ds-table-muted', render: (service) => (service.st === '已发布' ? '已启用' : '未启用') },
              {
                key: 'ops',
                title: '操作',
                width: 280,
                ellipsis: false,
                render: (service) => (
                  <div className="ds-table-actions db-cell-actions">
                    <Button type="button" variant="text" className="db-link" onClick={() => setDetailId(service.id)}>详情</Button>
                    <Button
                      type="button"
                      variant="text" className="db-link"
                      onClick={() => {
                        setGrantId(service.id)
                        setGrantForm({ api: service.n, tableId: tables.find((item) => item.tbl === service.tables[0])?.id ?? '', exp: '长期' })
                      }}
                    >
                      数据授权
                    </Button>
                    <Button type="button" variant="text" className="db-link" onClick={() => guard() && openEdit(service)}>编辑</Button>
                    <Button
                      type="button"
                      variant="text" className="db-link"
                      onClick={() => {
                        if (!guard()) return
                        toggleService(service.id)
                        showToast(service.st === '已发布' ? '已停用：Key 立即失效' : '已发布：Key 已生成')
                      }}
                    >
                      {service.st === '已发布' ? '停用' : '发布'}
                    </Button>
                  </div>
                ),
              },
            ]}
            empty={<DataEmpty title="没有匹配的服务" description="换个状态筛选，或从标准表生成一个新的 API。" />}
            rows={filtered}
            rowKey={(service) => service.id}
            stickyLast
          />
        )}
      </SectionCard>

      <Dialog
        open={Boolean(detail)}
        title={`API 详情 · ${detail?.n ?? ''}`}
        onClose={() => setDetailId(null)}
        width="lg"
        footer={detail && (
          <>
            <Button type="button" variant="tertiary" onClick={() => { setDetailId(null); openIp(detail) }}>IP 白名单</Button>
            <Button type="button" variant="tertiary" onClick={() => { setDetailId(null); setDocId(detail.id) }}>OpenAPI</Button>
            <Button
              type="button"
              variant="tertiary" tone="danger"
              onClick={() => { setDetailId(null); if (guard()) setDeleteId(detail.id) }}
            >
              删除
            </Button>
            <Button type="button" variant="primary" onClick={() => setDetailId(null)}>关闭</Button>
          </>
        )}
      >
        {detail && (
          <>
            <div className="ds-table-wrap">
              <table className="ds-table is-mini">
                <thead><tr><th>配置项</th><th>当前值</th></tr></thead>
                <tbody>
                  <tr><td className="ds-table-muted">请求</td><td>{detail.m} {detail.path}</td></tr>
                  <tr><td className="ds-table-muted">标准表</td><td>{detail.tables.join('、') || '—'}</td></tr>
                  <tr><td className="ds-table-muted">返回字段</td><td>{detail.fields || '—'}</td></tr>
                  <tr><td className="ds-table-muted">脱敏规则</td><td>{detail.mask}</td></tr>
                  <tr><td className="ds-table-muted">每秒调用上限</td><td className="ds-table-num">{detail.qps}</td></tr>
                  <tr><td className="ds-table-muted">每日调用上限</td><td className="ds-table-num">{detail.daily}</td></tr>
                  <tr><td className="ds-table-muted">单次返回上限</td><td className="ds-table-num">{detail.limit}</td></tr>
                  <tr><td className="ds-table-muted">超时</td><td className="ds-table-num">{detail.timeout} 毫秒</td></tr>
                  <tr><td className="ds-table-muted">状态</td><td><DataStatusTag status={detail.st} /></td></tr>
                  <tr><td className="ds-table-muted">IP 白名单</td><td>{detail.ip.length ? detail.ip.join('、') : '未限制 IP'}</td></tr>
                  <tr><td className="ds-table-muted">调用方</td><td>{detail.callers}</td></tr>
                  <tr><td className="ds-table-muted">最近调用</td><td>{formatMoment(detail.last)}</td></tr>
                </tbody>
              </table>
            </div>
            <p className="db-muted db-block-gap">发布成功后自动生成 Key；停用后既有 Key 立即失效。</p>
          </>
        )}
      </Dialog>

      <Dialog
        open={Boolean(grantSource)}
        title="授权给 API"
        onClose={() => setGrantId(null)}
        width="lg"
        footer={<Button type="button" variant="tertiary" onClick={() => setGrantId(null)}>关闭</Button>}
      >
        {grantSource && (
          <>
            <div className="db-form-grid">
              <Labelled label="API" required>
                <input className="inp" value={grantForm.api} onChange={(event) => setGrantForm({ ...grantForm, api: event.target.value })} />
              </Labelled>
              <Labelled label="成员表与字段" required>
                <Select
                  value={grantForm.tableId}
                  options={tables.map((table) => ({ label: `${table.n}（${table.fields.length} 列）`, value: table.id }))}
                  onChange={(value) => setGrantForm({ ...grantForm, tableId: String(value) })}
                />
              </Labelled>
              <Labelled label="有效期" required>
                <Select
                  value={grantForm.exp}
                  options={[{ label: '长期', value: '长期' }, { label: '自定义天数（90 天）', value: '90 天' }]}
                  onChange={(value) => setGrantForm({ ...grantForm, exp: String(value) })}
                />
              </Labelled>
            </div>
            <p className="db-hint db-block-gap"><Icon name="info-circle" size={14} />当前企业范围：甲运输企业、乙运输企业。可用行条件进一步筛选；列权限按返回字段裁剪。</p>
          </>
        )}
      </Dialog>

      <Dialog
        open={Boolean(ipSource)}
        title={`IP 白名单 · ${ipSource?.n ?? ''}`}
        onClose={() => setIpId(null)}
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setIpId(null)}>取消</Button>
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              if (!guard() || !ipSource) return
              const ip = ipText.split(/[\n,，\s]+/).map((item) => item.trim()).filter(Boolean)
              updateService(ipSource.id, { ip })
              setIpId(null)
              showToast(ip.length ? `已限制 ${ip.length} 个 IP` : '已取消 IP 限制')
            }}
          >
            确定
          </Button>
        </>}
      >
        <Labelled label="允许访问的 IP（每行一个，留空＝不限制）">
          <textarea className="inp db-textarea" rows={5} value={ipText} onChange={(event) => setIpText(event.target.value)} placeholder={'10.20.30.40\n10.20.30.0/24'} />
        </Labelled>
      </Dialog>

      <Dialog
        open={Boolean(docSource)}
        title="当前服务 OpenAPI"
        onClose={() => setDocId(null)}
        width="xl"
        footer={<Button type="button" variant="tertiary" onClick={() => setDocId(null)}>关闭</Button>}
      >
        <pre className="db-code">{docSource ? openApiDoc(docSource) : ''}</pre>
      </Dialog>

      <Modal
        open={formOpen}
        title={editingId ? '编辑 API' : '从标准表生成 API'}
        onClose={() => setFormOpen(false)}
        width="lg"
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setFormOpen(false)}>取消</Button>
          <Button type="button" variant="primary" onClick={submitForm}>确定</Button>
        </>}
      >
        <div className="db-form-grid">
          <Labelled label="服务名称" required>
            <input className="inp" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="如 车辆维修查询" />
          </Labelled>
          <Labelled label="请求路径" required>
            <input className="inp" value={form.path} onChange={(event) => setForm({ ...form, path: event.target.value })} />
          </Labelled>
          <Labelled label="来源表与返回字段" required span>
            <Select
              value={form.tableId}
              options={tables.map((table) => ({ label: `${table.n}（${table.tbl}）`, value: table.id }))}
              onChange={(value) => {
                const table = tableOf(String(value))
                setForm({
                  ...form,
                  tableId: String(value),
                  fields: table ? table.fields.slice(0, 5).map((field) => field.name).join(', ') : '',
                })
              }}
              placeholder="选择成员表"
            />
          </Labelled>
          <Labelled label="返回字段（逗号分隔）" span>
            <input className="inp" value={form.fields} onChange={(event) => setForm({ ...form, fields: event.target.value })} />
          </Labelled>
          <Labelled label="每秒调用上限" required>
            <input className="inp" type="number" value={form.qps} onChange={(event) => setForm({ ...form, qps: Number(event.target.value) })} />
          </Labelled>
          <Labelled label="每日调用上限" required>
            <input className="inp" type="number" value={form.daily} onChange={(event) => setForm({ ...form, daily: Number(event.target.value) })} />
          </Labelled>
          <Labelled label="单次返回上限" required>
            <input className="inp" type="number" value={form.limit} onChange={(event) => setForm({ ...form, limit: Number(event.target.value) })} />
          </Labelled>
          <Labelled label="超时（毫秒）" required>
            <input className="inp" type="number" value={form.timeout} onChange={(event) => setForm({ ...form, timeout: Number(event.target.value) })} />
          </Labelled>
        </div>
        <p className="db-hint"><Icon name="info-circle" size={14} />只允许从已发布标准表生成 API；保存后为草稿，发布时才生成 Key。</p>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        title={`删除 API「${deleteTarget?.n ?? ''}」？`}
        onClose={() => setDeleteId(null)}
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setDeleteId(null)}>取消</Button>
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              if (!deleteTarget) return
              removeService(deleteTarget.id)
              setDeleteId(null)
              showToast('已删除该 API，调用记录保留在审计日志')
            }}
          >
            确认删除
          </Button>
        </>}
      >
        <p className="db-muted">删除后该路径立即不可用，已发放的 Key 一并作废；历史调用记录按审计要求保留。</p>
      </Modal>
    </div>
  )
}
