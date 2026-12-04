import { useState } from 'react'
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
  SectionCard,
} from '../ui'

const PROTO_OPTIONS = ['JT/T 808', 'JT/T 809', 'JT/T 1078', 'OAuth 2.0'].map((item) => ({ label: item, value: item }))
const MODE_OPTIONS = [{ label: '协议接入', value: '协议接入' }, { label: '授权接入', value: '授权接入' }]

const EMPTY_CHANNEL = {
  name: '',
  mode: '协议接入',
  proto: 'JT/T 808',
  version: '',
  identity: '',
  tbl: '',
  vendor: '',
  scope: '',
  evidence: '',
  start: '',
  end: '',
}

const EMPTY_RANGE = { terminal: '', vehicle: '', enterprise: '', start: '', end: '', evidence: '' }

export default function AccessPage() {
  const {
    channels,
    receipts,
    landing,
    canEdit,
    createChannel,
    updateChannel,
    reviewChannel,
    toggleChannel,
    removeChannel,
    testChannel,
    addChannelRange,
    removeChannelRange,
    datasets,
    tables,
    services,
  } = useDataBase()
  const { showToast } = useToast()

  const [view, setView] = useState<'channels' | 'receipts' | 'landing'>('channels')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_CHANNEL)
  const [reviewId, setReviewId] = useState<string | null>(null)
  const [reviewForm, setReviewForm] = useState({ keyRef: '', evidence: '' })
  const [rangeId, setRangeId] = useState<string | null>(null)
  const [rangeForm, setRangeForm] = useState(EMPTY_RANGE)

  const reviewTarget = channels.find((item) => item.id === reviewId) ?? null
  const rangeTarget = channels.find((item) => item.id === rangeId) ?? null

  const guard = () => {
    if (!canEdit) {
      showToast('当前账号只有查看权限', 'error')
      return false
    }
    return true
  }

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_CHANNEL)
    setFormOpen(true)
  }

  const openEdit = (id: string) => {
    const channel = channels.find((item) => item.id === id)
    if (!channel) return
    setEditingId(id)
    setForm({
      name: channel.n,
      mode: channel.mode,
      proto: channel.proto,
      version: channel.version,
      identity: channel.identity,
      tbl: channel.tbl,
      vendor: channel.vendor,
      scope: channel.scope,
      evidence: channel.evidence,
      start: channel.start,
      end: channel.end,
    })
    setFormOpen(true)
  }

  const submitForm = () => {
    if (!form.name.trim()) {
      showToast('通道名称必填', 'error')
      return
    }
    if (!form.proto) {
      showToast('协议必填', 'error')
      return
    }
    if (!form.tbl.trim()) {
      showToast('原始落库表名必填', 'error')
      return
    }
    if (editingId) {
      updateChannel(editingId, {
        n: form.name.trim(),
        mode: form.mode,
        proto: form.proto,
        version: form.version.trim() || '年版 / 扩展待配置',
        identity: form.identity.trim(),
        tbl: form.tbl.trim(),
        vendor: form.vendor.trim() || form.name.trim(),
        scope: form.scope.trim(),
        evidence: form.evidence.trim(),
        start: form.start,
        end: form.end,
      })
      showToast('通道配置已保存，待复核凭据引用')
    } else {
      createChannel({
        name: form.name.trim(),
        mode: form.mode,
        proto: form.proto,
        version: form.version.trim(),
        identity: form.identity.trim(),
        tbl: form.tbl.trim(),
        vendor: form.vendor.trim(),
        scope: form.scope.trim(),
        evidence: form.evidence.trim(),
        start: form.start,
        end: form.end,
      })
      showToast('通道已新增，待复核凭据引用')
    }
    setFormOpen(false)
  }

  return (
    <div className="content db-content">
      <DataPageHead title="数据接入" />

      <DataToolbar>
        <div className="tabs is-segment db-segment" role="tablist" aria-label="数据接入视图">
          {([
            ['channels', '接入通道', channels.length],
            ['receipts', '接收批次', receipts.length],
            ['landing', '落库与标准化', landing.length],
          ] as const).map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={view === key}
              className={`tabs-item${view === key ? ' is-active' : ''}`}
              onClick={() => setView(key)}
            >
              {label}<span className="tabs-badge">{count}</span>
            </button>
          ))}
        </div>
        <span className="db-toolbar-end" />
        <Button type="button" variant="primary" onClick={() => guard() && openCreate()}>
          <Icon name="plus" size={14} />新增通道
        </Button>
      </DataToolbar>

      {view === 'channels' && (
        <SectionCard title="接入通道" extra={<span className="db-count">共 {channels.length} 个</span>}>
          {channels.length === 0 ? (
            <DataEmpty title="暂无接入通道" description="新增通道后登记协议、落库表与授权依据，再复核凭据。" />
          ) : (
            <DataTable
              className="db-access-table"
              columns={[
                {
                  key: 'n',
                  title: '通道',
                  ellipsis: false,
                  render: (channel) => (
                    <>
                      <span className="ds-table-strong">{channel.n}</span>
                      <span className="db-id-sub">{channel.mode}{channel.vendor && channel.vendor !== channel.n ? ` · ${channel.vendor}` : ''}</span>
                    </>
                  ),
                },
                {
                  key: 'proto',
                  title: '协议与配置',
                  ellipsis: false,
                  render: (channel) => (
                    <>
                      <span>{channel.proto}</span>
                      <span className="db-id-sub">{channel.version}</span>
                    </>
                  ),
                },
                {
                  key: 'state',
                  title: '认证 / 状态',
                  ellipsis: false,
                  render: (channel) => (
                    <span className="db-access-states">
                      <DataStatusTag status={channel.authState} dot={false} />
                      <span className="db-muted">/</span>
                      <DataStatusTag status={channel.state} dot={false} />
                    </span>
                  ),
                },
                {
                  key: 'ops',
                  title: '操作',
                  width: 320,
                  ellipsis: false,
                  render: (channel) => (
                    <div className="ds-table-actions db-cell-actions">
                      <Button type="button" variant="text" className="db-link" onClick={() => guard() && openEdit(channel.id)}>配置</Button>
                      <Button
                        type="button"
                        variant="text" className="db-link"
                        onClick={() => {
                          if (!guard()) return
                          setReviewId(channel.id)
                          setReviewForm({ keyRef: '', evidence: channel.evidence })
                        }}
                      >
                        复核凭据
                      </Button>
                      <Button
                        type="button"
                        variant="text" className="db-link"
                        onClick={() => {
                          setRangeId(channel.id)
                          setRangeForm(EMPTY_RANGE)
                        }}
                      >
                        归属映射
                      </Button>
                      <Button
                        type="button"
                        variant="text" className="db-link"
                        onClick={() => {
                          if (!guard()) return
                          const result = toggleChannel(channel.id)
                          showToast(result.message, result.ok ? 'success' : 'error')
                        }}
                      >
                        {channel.state === '已启用' ? '停用' : '启用'}
                      </Button>
                    </div>
                  ),
                },
              ]}
              empty={<DataEmpty title="暂无接入通道" description="新增通道后登记协议、落库表与授权依据，再复核凭据。" />}
              rows={channels}
              rowKey={(channel) => channel.id}
              stickyLast
            />
          )}
        </SectionCard>
      )}

      {view === 'receipts' && (
        <SectionCard title="接收批次" extra={<span className="db-count">共 {receipts.length} 条</span>}>
          <DataTable
            columns={[
              { key: 'id', title: '批次', className: 'ds-table-strong' },
              { key: 'ch', title: '来源', className: 'ds-table-muted' },
              { key: 'proto', title: '协议', className: 'ds-table-muted' },
              { key: 'n', title: '记录数', align: 'right', maxWidth: 100 },
              { key: 'st', title: '状态', ellipsis: false, render: (receipt) => <DataStatusTag status={receipt.st} /> },
              { key: 'water', title: '已观察事件时间（非完整源水位）', render: (receipt) => formatMoment(receipt.water), className: 'ds-table-muted', maxWidth: 180 },
              { key: 'note', title: '证据', className: 'ds-table-muted' },
            ]}
            rows={receipts}
            rowKey={(receipt) => receipt.id}
          />
          <p className="db-hint db-block-gap">
            <Icon name="info-circle" size={14} />
            事件时间是已观察到的时间点，不等于完整源水位；待受理 ≠ 已受理。
          </p>
        </SectionCard>
      )}

      {view === 'landing' && (
        <SectionCard title="落库与标准化" extra={<span className="db-count">共 {landing.length} 张原始表</span>}>
          <DataTable
            columns={[
              { key: 'tbl', title: '原始表', className: 'ds-table-strong' },
              { key: 'src', title: '来源', className: 'ds-table-muted' },
              {
                key: 'std',
                title: '标准化状态',
                className: 'ds-table-muted',
                render: (item) => {
                  const linked = tables.find((entry) => entry.id === item.ds)
                  const dataset = datasets.find((entry) => entry.id === linked?.ds)
                  return linked && dataset ? `${dataset.n} · ${linked.n}` : '（待登记数据集）'
                },
              },
              {
                key: 'ops',
                title: '操作',
                width: 200,
                ellipsis: false,
                render: (item) => {
                  const linked = tables.find((entry) => entry.id === item.ds)
                  const dataset = datasets.find((entry) => entry.id === linked?.ds)
                  return (
                    <div className="ds-table-actions db-cell-actions">
                      <Button
                        type="button"
                        variant="text" className="db-link"
                        onClick={() => {
                          if (linked && dataset) {
                            showToast(`已登记到「${dataset.n} / ${linked.n}」，可在标准数据集查看字段`, 'success')
                            return
                          }
                          showToast('该原始表尚未登记成员表，请先到标准数据集新增成员表', 'error')
                        }}
                      >
                        {linked && dataset ? '查看标准化' : '登记到数据底座'}
                      </Button>
                    </div>
                  )
                },
              },
            ]}
            rows={landing}
            rowKey={(item) => item.tbl}
            stickyLast
          />
          <p className="db-hint db-block-gap">
            <Icon name="info-circle" size={14} />
            落库只保证原样保存；标准化映射在标准数据集里完成，未登记的表不得被开放服务引用。
          </p>
        </SectionCard>
      )}

      <Modal
        open={formOpen}
        title={editingId ? '配置接入通道' : '新增接入通道'}
        onClose={() => setFormOpen(false)}
        width="lg"
        footer={
          <>
            {editingId && (
              <>
                <Button
                  type="button"
                  variant="tertiary"
                  onClick={() => {
                    if (!editingId) return
                    const message = testChannel(editingId)
                    showToast(message, message.startsWith('先复核') ? 'error' : 'success')
                  }}
                >
                  测试连通性
                </Button>
                <Button
                  type="button"
                  variant="tertiary" tone="danger"
                  onClick={() => {
                    if (!guard()) return
                    removeChannel(editingId)
                    setFormOpen(false)
                    showToast('通道已删除')
                  }}
                >
                  删除通道
                </Button>
              </>
            )}
            <Button type="button" variant="tertiary" onClick={() => setFormOpen(false)}>取消</Button>
            <Button type="button" variant="primary" onClick={submitForm}>确定</Button>
          </>
        }
      >
        <div className="db-form-grid">
          <Labelled label="通道名称" required>
            <input className="inp" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </Labelled>
          <Labelled label="接入方式（选填）">
            <Select value={form.mode} options={MODE_OPTIONS} onChange={(value) => setForm({ ...form, mode: String(value) })} />
          </Labelled>
          <Labelled label="协议" required>
            <Select value={form.proto} options={PROTO_OPTIONS} onChange={(value) => setForm({ ...form, proto: String(value) })} />
          </Labelled>
          <Labelled label="协议版本 / 扩展配置（选填）">
            <input className="inp" value={form.version} onChange={(event) => setForm({ ...form, version: event.target.value })} placeholder="如 2019 版 · 扩展位待配置" />
          </Labelled>
          <Labelled label="来源身份标识（选填）">
            <input className="inp" value={form.identity} onChange={(event) => setForm({ ...form, identity: event.target.value })} />
          </Labelled>
          <Labelled label="原始落库表名" required>
            <input className="inp" value={form.tbl} onChange={(event) => setForm({ ...form, tbl: event.target.value })} placeholder="如 gw_jt809_position" />
          </Labelled>
          <Labelled label="服务商标识（选填）">
            <input className="inp" value={form.vendor} onChange={(event) => setForm({ ...form, vendor: event.target.value })} />
          </Labelled>
          <Labelled label="企业授权范围（企业ID，逗号分隔）（选填）">
            <input className="inp" value={form.scope} onChange={(event) => setForm({ ...form, scope: event.target.value })} />
          </Labelled>
          <Labelled label="授权核对依据（选填）">
            <input className="inp" value={form.evidence} onChange={(event) => setForm({ ...form, evidence: event.target.value })} />
          </Labelled>
          <Labelled label="授权开始（含，带时区）（选填）">
            <input className="inp" value={form.start} onChange={(event) => setForm({ ...form, start: event.target.value })} placeholder="2026-10-01T00:00+08:00" />
          </Labelled>
          <Labelled label="授权结束（可空，不含）">
            <input className="inp" value={form.end} onChange={(event) => setForm({ ...form, end: event.target.value })} placeholder="2027-10-01T00:00+08:00" />
          </Labelled>
        </div>
        <p className="db-hint"><Icon name="info-circle" size={14} />保存后从归属映射入口维护终端与车辆的历史有效区间；此处为内部登记，真实服务商认证接口仍需联调。</p>
      </Modal>

      <Dialog
        open={Boolean(reviewTarget)}
        title={`凭据复核 · ${reviewTarget?.n ?? ''}`}
        onClose={() => setReviewId(null)}
        width="md"
        footer={<>
          <Button type="button" variant="tertiary" onClick={() => setReviewId(null)}>取消</Button>
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              if (!guard() || !reviewTarget) return
              if (!reviewForm.evidence.trim()) {
                showToast('复核依据必填', 'error')
                return
              }
              reviewChannel(reviewTarget.id, reviewForm.evidence.trim())
              setReviewId(null)
              showToast('凭据引用已复核，可启用通道')
            }}
          >
            确定
          </Button>
        </>}
      >
        <div className="db-form-grid">
          <Labelled label="密钥托管引用（选填）">
            <input className="inp" value={reviewForm.keyRef} onChange={(event) => setReviewForm({ ...reviewForm, keyRef: event.target.value })} placeholder="vault://prod/jt809/a" />
          </Labelled>
          <Labelled label="复核依据" required span>
            <textarea className="inp db-textarea" rows={3} value={reviewForm.evidence} onChange={(event) => setReviewForm({ ...reviewForm, evidence: event.target.value })} placeholder="如 服务商工单号 + 复核人 + 复核时间；不记录密码内容" />
          </Labelled>
        </div>
        <p className="db-hint"><Icon name="info-circle" size={14} />只登记凭据引用与复核依据，不保存密码明文；测试与启用前必须先完成复核。</p>
      </Dialog>

      <Dialog
        open={Boolean(rangeTarget)}
        title={`终端归属区间 · ${rangeTarget?.n ?? ''}`}
        onClose={() => setRangeId(null)}
        width="xl"
        footer={<Button type="button" variant="tertiary" onClick={() => setRangeId(null)}>关闭</Button>}
      >
        {rangeTarget && (
          <>
            {rangeTarget.ranges.length === 0 ? (
              <DataEmpty title="暂无归属区间" description="登记终端、车辆与企业的历史有效区间后，才能判断历史数据归属。" />
            ) : (
              <div className="ds-table-wrap">
                <table className="ds-table is-mini">
                  <thead>
                    <tr>
                      <th>终端</th><th>车辆</th><th>企业</th><th>开始（含）</th><th>结束（不含）</th>
                      <th className="is-center">版本</th><th className="is-fixed-right is-center">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rangeTarget.ranges.map((range) => (
                      <tr key={range.id}>
                        <td className="ds-table-strong">{range.terminal}</td>
                        <td className="ds-table-muted">{range.vehicle}</td>
                        <td className="ds-table-muted">{range.enterprise}</td>
                        <td className="ds-table-muted">{range.start}</td>
                        <td className="ds-table-muted">{range.end}</td>
                        <td className="is-center ds-table-muted">{range.ver}</td>
                        <td className="is-fixed-right is-center">
                          <Button
                            type="button"
                            variant="text" tone="danger" className="db-link"
                            onClick={() => {
                              if (!guard()) return
                              removeChannelRange(rangeTarget.id, range.id)
                              showToast('归属区间已删除')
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

            <div className="db-inline-form">
              <div className="db-form-grid">
                <Labelled label="终端稳定标识（选填）">
                  <input className="inp" value={rangeForm.terminal} onChange={(event) => setRangeForm({ ...rangeForm, terminal: event.target.value })} />
                </Labelled>
                <Labelled label="车辆稳定标识（选填）">
                  <input className="inp" value={rangeForm.vehicle} onChange={(event) => setRangeForm({ ...rangeForm, vehicle: event.target.value })} />
                </Labelled>
                <Labelled label="所属企业（选填）">
                  <input className="inp" value={rangeForm.enterprise} onChange={(event) => setRangeForm({ ...rangeForm, enterprise: event.target.value })} />
                </Labelled>
                <Labelled label="有效开始（含，带时区）（选填）">
                  <input className="inp" value={rangeForm.start} onChange={(event) => setRangeForm({ ...rangeForm, start: event.target.value })} placeholder="2026-01-01T00:00+08:00" />
                </Labelled>
                <Labelled label="有效结束（可空，不含）">
                  <input className="inp" value={rangeForm.end} onChange={(event) => setRangeForm({ ...rangeForm, end: event.target.value })} />
                </Labelled>
                <Labelled label="核对依据" required>
                  <input className="inp" value={rangeForm.evidence} onChange={(event) => setRangeForm({ ...rangeForm, evidence: event.target.value })} placeholder="如 车牌变更回执号" />
                </Labelled>
              </div>
              <div className="db-actions db-dialog-actions">
                <Button type="button" variant="tertiary" size="small" onClick={() => setRangeForm(EMPTY_RANGE)}>清空</Button>
                <Button
                  type="button"
                  variant="primary" size="small"
                  onClick={() => {
                    if (!guard() || !rangeTarget) return
                    if (!rangeForm.evidence.trim()) {
                      showToast('核对依据必填', 'error')
                      return
                    }
                    addChannelRange(rangeTarget.id, rangeForm)
                    setRangeForm(EMPTY_RANGE)
                    showToast('归属区间已新增')
                  }}
                >
                  新增归属区间
                </Button>
              </div>
            </div>
          </>
        )}
      </Dialog>

      {services.length > 0 && view === 'landing' && (
        <p className="db-muted">已发布的开放服务：{services.filter((item) => item.st === '已发布').map((item) => item.n).join('、') || '暂无'}</p>
      )}
      {tables.length === 0 && (
        <p className="db-muted">尚未登记成员表，先去标准数据集创建。</p>
      )}
    </div>
  )
}
